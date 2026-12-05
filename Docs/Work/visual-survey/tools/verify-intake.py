"""Check rank, local receipts, payload coverage, and the independent research tracks."""
import argparse
import csv
import hashlib
import re
from collections import Counter
from pathlib import Path

work = Path(__file__).resolve().parents[1]
intake = work.parent / 'visual-asset-scouting' / 'Assets.tsv'
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('assets', type=Path)
parser.add_argument('--tracks', action='store_true', help='also verify one primary review entry per ID')
args = parser.parse_args()
def records(path, key):
    with path.open(encoding='utf-8-sig') as src:
        rows = list(csv.DictReader(src, delimiter='\t'))
    result = {row[key]: row for row in rows}
    if len(result) != len(rows):
        raise ValueError(f'Duplicate IDs in {path}')
    return result
def sha(path):
    digest = hashlib.sha256()
    with path.open('rb') as src:
        for block in iter(lambda: src.read(1 << 20), b''):
            digest.update(block)
    return digest.hexdigest()

manifest = records(intake, 'id')
ranks = records(args.assets / 'JamForge-ThreeJS-Material-Pack' / 'MANIFEST.tsv', 'ID')
if manifest.keys() != ranks.keys():
    raise ValueError('The acquisition and rank ledgers disagree on IDs')
counts = Counter()
rank_counts = Counter()
failures = []
for ident, row in manifest.items():
    counts[row['acquisition']] += 1
    rank_counts[ranks[ident]['排序']] += 1
    if not row['local_dir']:
        if row['acquisition'] != 'reference-only' or not row['upstream_url']:
            failures.append(f'{ident} has neither local data nor a reference URL')
        continue
    directory = args.assets / row['local_dir']
    receipts = list(directory.glob('SHA256*.txt'))
    if len(receipts) != 1:
        failures.append(f'{ident} expected one intake receipt, found {len(receipts)}')
        continue
    paths = set()
    for line in receipts[0].read_text().splitlines():
        if not line.strip():
            continue
        match = re.fullmatch(r'([a-fA-F0-9]{64})\s+\*?(.+)', line)
        if not match:
            failures.append(f'{ident} invalid receipt line')
            continue
        expected, name = match.groups()
        path = directory / name
        if path == receipts[0]:
            counts['receipt self-references'] += 1
            continue
        if path.resolve().is_relative_to(directory.resolve()) and path.is_file() and sha(path) == expected.lower():
            paths.add(path)
            counts['receipt files'] += 1
        else:
            failures.append(f'{ident} missing or changed {name}')
    payloads = {p for folder in ('source','files') for p in (directory/folder).rglob('*')
                if p.is_file() and not p.name.startswith('.')}
    if payloads - paths:
        failures.extend(f'{ident} payload without receipt {p.relative_to(directory)}' for p in sorted(payloads - paths))
    if not payloads:
        other = [p for p in paths if p.parts[len(directory.parts)] not in {'licenses'} and not p.name.startswith('README')]
        if not other:
            failures.append(f'{ident} has no verified upstream payload')
    counts['local entries'] += 1
if args.tracks:
    reviewed = set()
    for group,prefixes in [('environments','BPHTI'),('appearance','CDRMLVF'),('interaction','AUKX')]:
        text = (work / (group+'.md')).read_text()
        primary_rows = re.findall(
            r'^\| ([A-Z]\d{2})(?: \| (?:[^|\n]+ \| )?(Primary|Backup|Alternate|Expansion)\b| · ([PAE])/)',
            text, re.MULTILINE)
        rank_labels = {'Primary':'主选', 'Backup':'备选', 'Alternate':'备选', 'Expansion':'扩展',
                       'P':'主选', 'A':'备选', 'E':'扩展'}
        found = {ident for ident, _, _ in primary_rows}
        if len(found) != len(primary_rows):
            failures.append(f'{group} has duplicate primary entries')
        for ident, label, short in primary_rows:
            if ident not in ranks or rank_labels[label or short] != ranks[ident]['排序']:
                failures.append(f'{group} rank differs for {ident}')
        expected = {i for i in manifest if i[0] in prefixes}
        if found != expected:
            failures.append(f'{group} primary IDs missing {sorted(expected-found)}, extra {sorted(found-expected)}')
        reviewed.update(found)
    counts['primary entries'] = len(reviewed)
print(dict(counts))
print(dict(rank_counts))
for failure in failures:
    print(failure)
raise SystemExit(int(bool(failures)))
