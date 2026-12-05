"""Replay the three specialist fingerprint ledgers against the candidate collection."""
import argparse
import csv
import hashlib
import html
import re
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import tarfile
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
from zipfile import ZipFile

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('assets', type=Path)
parser.add_argument('--online', action='store_true', help='include inspected primary-source URLs')
args = parser.parse_args()
work = Path(__file__).resolve().parents[1]
def rows(path):
    with path.open(encoding='utf-8-sig') as src:
        return list(csv.DictReader(src, delimiter='\t'))
def digest(stream):
    value = hashlib.sha256()
    for block in iter(lambda: stream.read(1 << 20), b''):
        value.update(block)
    return value.hexdigest()
def raw_url(link):
    uri=urlsplit(link)
    if uri.hostname=='github.com' and '/blob/' in uri.path:
        return 'https://raw.githubusercontent.com'+uri.path.replace('/blob/','/',1)
    return link
intake={row['id']:row for row in rows(work.parent/'visual-asset-scouting'/'Assets.tsv')}
checks=[]
page_markers={}
for row in rows(work/'environments-evidence.tsv'):
    outer, member = row['archive'],row['member_or_file']
    checks.append((row['id'],outer or member, member if outer else '',row['sha256_of_member']))
for row in rows(work/'environments-upstream.tsv'):
    checks.append((row['id'],row['observed_url'],'',row['response_sha256']))
    if not row['git_commit']:
        page_markers[row['id']]=row['content_markers'].split(' | ')
for row in rows(work/'appearance-sources.tsv'):
    checks.append((row['id'],row['local_file_or_upstream_permalink'],row['archive_member'],row['sha256_inspected']))
for row in rows(work/'interaction-evidence.tsv'):
    is_web=row['acquisition']=='reference-only'
    checks.append((row['id'],raw_url(row['upstream']) if is_web else row['hashed_file'],'',row['sha256']))
covered={ident for ident, _, _, _ in checks}
if covered != intake.keys():
    raise ValueError(f'Ledger IDs missing {sorted(intake.keys()-covered)}, extra {sorted(covered-intake.keys())}')
def check(item):
    ident,outer,member,expected=item
    try:
        if outer.startswith('https://'):
            if not args.online:
                return 'skipped',ident
            with urlopen(Request(outer,headers={'User-Agent':'JamForge evidence reader'}),timeout=30) as src:
                if ident in page_markers:
                    data=src.read()
                    actual=hashlib.sha256(data).hexdigest()
                    if actual != expected:
                        visible=' '.join(re.sub(r'<[^>]*>', ' ', html.unescape(data.decode(errors='replace'))).split()).casefold()
                        if all(mark.casefold() in visible for mark in page_markers[ident]):
                            return 'publisher markers match; HTML changed',ident
                else:
                    actual=digest(src)
        else:
            path=args.assets/intake[ident]['local_dir']/outer
            if not member:
                with path.open('rb') as src:
                    actual=digest(src)
            elif path.suffix=='.zip':
                with ZipFile(path) as archive, archive.open(member) as src:
                    actual=digest(src)
            else:
                with tarfile.open(path) as archive, archive.extractfile(member) as src:
                    actual=digest(src)
        if actual!=expected:
            raise ValueError('fingerprint differs')
        return 'verified',ident
    except Exception as error:
        return 'failed',f'{ident}: {outer} {member} ({error})'
with ThreadPoolExecutor(max_workers=6) as pool:
    results=list(pool.map(check,checks))
for state in ('verified','publisher markers match; HTML changed','skipped','failed'):
    entries=[label for status,label in results if status==state]
    print(f'{state}: {len(entries)} fingerprints, {len(set(entries))} distinct entries')
    if state in {'failed','publisher markers match; HTML changed'}:
        for entry in entries:
            print(entry)
raise SystemExit(int(any(state=='failed' for state,_ in results)))
