"""Search the portable case catalog with BM25. Python 3.8+, standard library."""
import argparse
import collections
import hashlib
import json
import math
import re
import sys
import tempfile
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent
VERSION = 1
WORDS = re.compile(r"[a-z0-9]+|[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]+")
STOP = set("a an and are as at be by for from in is of on or the their to with".split())


def tokenize(text):
    for word in WORDS.findall(unicodedata.normalize("NFKC", text).casefold()):
        if ord(word[0]) < 128:
            if word not in STOP:
                yield word
        else:
            # Overlapping bigrams work without a dictionary for unsegmented Chinese symptoms.
            if len(word) == 1:
                yield word
            else:
                yield from (word[i:i + 2] for i in range(len(word) - 1))


def build(records, digest):
    lengths = {}
    postings = collections.defaultdict(dict)
    for record in records:
        name = record["id"]
        fields = [name, record["area"], record["title"], record["symptoms"], *record["aliases"]]
        terms = collections.Counter(tokenize(" ".join(fields)))
        lengths[name] = sum(terms.values())
        for term, count in terms.items():
            postings[term][name] = count
    return {"version": VERSION, "catalog_sha256": digest, "lengths": lengths, "postings": postings}


def rank(query, index, area, by_id):
    query = query.strip()
    if query in by_id:
        if area is not None and by_id[query]["area"] != area:
            return []
        return [(query, float("inf"))]
    lengths = index["lengths"]
    count = len(lengths)
    if not count:
        return []
    mean = sum(lengths.values()) / count
    scores = collections.Counter()
    for term in sorted(set(tokenize(query))):
        matches = index["postings"].get(term, {})
        idf = math.log1p((count - len(matches) + 0.5) / (len(matches) + 0.5))
        for name, frequency in matches.items():
            if area is None or by_id[name]["area"] == area:
                norm = 1.2 * (1 - 0.75 + 0.75 * lengths[name] / mean)
                scores[name] += idf * frequency * 2.2 / (frequency + norm)
    return sorted(scores.items(), key=lambda item: (-item[1], item[0]))


def load_index(path, digest, by_id):
    try:
        index = json.loads(path.read_text(encoding="utf-8"))
    except ValueError as issue:
        raise ValueError(f"Unreadable index at {path}. Rebuild it with --build.") from issue
    if not isinstance(index, dict) or index.get("version") != VERSION or index.get("catalog_sha256") != digest:
        raise ValueError("Index does not match this catalog. Rebuild it with --build.")
    lengths = index.get("lengths")
    postings = index.get("postings")
    malformed = "Index contains incomplete or invalid postings. Rebuild it with --build."
    if not isinstance(lengths, dict) or lengths.keys() != by_id.keys() or not isinstance(postings, dict):
        raise ValueError(malformed)
    totals = dict.fromkeys(by_id, 0)
    for matches in postings.values():
        if not isinstance(matches, dict):
            raise ValueError(malformed)
        for name, frequency in matches.items():
            if name not in totals or type(frequency) is not int or frequency <= 0:
                raise ValueError(malformed)
            totals[name] += frequency
    if totals != lengths or any(type(length) is not int for length in lengths.values()):
        raise ValueError(malformed)
    return index


def save_index(index, path):
    stream = tempfile.NamedTemporaryFile("w", encoding="utf-8", dir=path.parent, delete=False)
    temp = Path(stream.name)
    try:
        with stream:
            json.dump(index, stream, ensure_ascii=False, sort_keys=True)
            stream.write("\n")
        temp.replace(path)
    finally:
        temp.unlink(missing_ok=True)


def verify(index, by_id):
    queries = json.loads((ROOT / "queries.json").read_text(encoding="utf-8"))
    failures = []
    for query, area, expected in queries:
        hits = rank(query, index, area, by_id)
        first = hits[0][0] if hits else None
        if first != expected:
            failures.append((query, first, expected))
    for name in by_id:
        if not (ROOT / "records" / (name + ".md")).is_file():
            failures.append((name, "missing record", "Markdown case"))
    for row in failures:
        print("FAIL", *row, sep=" | ", file=sys.stderr)
    print(f"{len(queries)} retrieval checks, {len(by_id)} records, {len(failures)} failures")
    return int(bool(failures))


def main():
    raw = (ROOT / "catalog.json").read_bytes()
    records = json.loads(raw)
    by_id = {row["id"]: row for row in records}
    if len(by_id) != len(records):
        raise ValueError("Duplicate case IDs")
    digest = hashlib.sha256(raw).hexdigest()
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("query", nargs="*")
    parser.add_argument("--area", choices=sorted({r["area"] for r in records}))
    parser.add_argument("--limit", type=int, default=3)
    parser.add_argument("--build", type=Path, metavar="NEW_INDEX", help="write a disposable local index")
    parser.add_argument("--index", type=Path, help="use a previously built matching index")
    parser.add_argument("--check", action="store_true", help="verify the bilingual query fixtures")
    parser.add_argument("--list", action="store_true", help="browse cases by area")
    args = parser.parse_args()
    if args.limit < 1:
        parser.error("--limit must be positive")
    if args.index:
        try:
            index = load_index(args.index, digest, by_id)
        except (OSError, ValueError) as issue:
            parser.error(str(issue))
    else:
        index = build(records, digest)
    if args.build:
        inputs = {Path(__file__).resolve(), ROOT / "catalog.json", ROOT / "queries.json"}
        inputs.update(ROOT / "records" / (name + ".md") for name in by_id)
        if args.build.resolve() in inputs:
            parser.error("--build needs a cache path separate from the search script, catalog, queries and records.")
        try:
            save_index(index, args.build)
        except OSError as issue:
            parser.error(str(issue))
        print(f"Indexed {len(records)} cases in {args.build}")
    if args.check:
        return verify(index, by_id)
    if args.list:
        hits = [(r["id"], None) for r in records if not args.area or args.area == r["area"]]
    elif args.query:
        hits = rank(" ".join(args.query), index, args.area, by_id)[:args.limit]
        if not hits:
            print("No matching case.")
            return 1
    elif args.build:
        return 0
    else:
        parser.print_help()
        return 0
    try:
        library = ROOT.relative_to(Path.cwd())
    except ValueError:
        library = ROOT
    for name, _ in hits:
        r = by_id[name]
        record = library / "records" / (name + ".md")
        print(f'{name}  [{r["area"]}]  {r["title"]}\n  {record}')
    return 0


if __name__ == "__main__":
    sys.exit(main())
