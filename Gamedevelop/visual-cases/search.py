"""Search visual cases or surveyed materials with BM25. Python 3.8+, standard library."""
import argparse
import collections
import csv
import io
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
MATERIALS = ROOT / "materials.tsv"
STYLE_TERMS = {
    "Cel-shaded 3D": "卡通渲染 赛璐璐 日系卡通 描边",
    "HD-2D": "高清像素 像素立体 像素场景",
    "Rounded low-poly": "圆润低模 圆角低面数 玩具风",
}
AREA_TERMS = {
    "Modular buildings and interiors": "模块化建筑 拼装室内",
    "Sculpted props": "道具建模 雕刻",
    "Character art": "角色造型 角色美术",
    "Terrain and map assembly": "地形 地图拼接",
    "Materials and textures": "材质 贴图",
    "Art direction and style": "美术风格",
    "Animation": "角色动画 动作",
    "Lighting and postprocessing": "光照 后处理 后渲染",
    "Visual effects": "视觉特效 粒子",
    "Game UI": "游戏界面 用户界面",
    "Camera design": "游戏镜头 相机",
    "Character controls": "角色控制 操作",
    "Rendering performance": "渲染性能 优化",
    "Integrated reference scenes": "完整场景 综合案例",
}
TECHNIQUE_TERMS = {
    "rowboat": "木艇 划艇 船身 船桨",
    "wooden pier": "木栈桥 码头",
    "root motion": "根运动 根位移",
    "instancing": "实例化 批绘制",
    "signed distance": "有符号距离场",
    "screen-space": "屏幕空间",
}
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


def read_materials(raw):
    records = list(csv.DictReader(io.StringIO(raw.decode("utf-8")), delimiter="\t"))
    for row in records:
        row["symptoms"] = row["observation"] + " " + row["handoff"]
        words = (row["title"] + " " + row["symptoms"]).casefold()
        row["aliases"] = [
            row["rank"], row["acquisition"], row["style"], STYLE_TERMS.get(row["style"], ""),
            AREA_TERMS.get(row["area"], ""),
            *(alias for phrase, alias in TECHNIQUE_TERMS.items() if phrase in words),
        ]
    return records


def verify(index, by_id, materials):
    fixture = "materials-queries.json" if materials else "queries.json"
    queries = json.loads((ROOT / fixture).read_text(encoding="utf-8"))
    failures = []
    for query, area, expected in queries:
        hits = rank(query, index, area, by_id)
        first = hits[0][0] if hits else None
        if first != expected:
            failures.append((query, first, expected))
    for name, row in by_id.items():
        if materials:
            fields = ("area", "title", "rank", "acquisition", "observation", "report", "line", "upstream_url")
            if any(not row.get(field) for field in fields):
                failures.append((name, "incomplete material", "intake and survey evidence"))
        elif not (ROOT / "records" / (name + ".md")).is_file():
            failures.append((name, "missing record", "Markdown case"))
    for row in failures:
        print("FAIL", *row, sep=" | ", file=sys.stderr)
    noun = "materials" if materials else "records"
    print(f"{len(queries)} retrieval checks, {len(by_id)} {noun}, {len(failures)} failures")
    return int(bool(failures))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("query", nargs="*")
    parser.add_argument("--materials", action="store_true", help="search the surveyed intake by title, ID or technique")
    parser.add_argument("--area", help="exact area label from --list")
    parser.add_argument("--style", choices=STYLE_TERMS, help="find materials with this intake style tag")
    parser.add_argument("--rank", choices=("primary", "backup", "expansion"), help="filter materials by intake rank")
    parser.add_argument("--limit", type=int, default=3)
    parser.add_argument("--build", type=Path, metavar="NEW_INDEX", help="write a disposable local index")
    parser.add_argument("--index", type=Path, help="use a previously built matching index")
    parser.add_argument("--check", action="store_true", help="verify the bilingual query fixtures")
    parser.add_argument("--list", action="store_true", help="browse entries by area")
    args = parser.parse_args()
    if (args.style or args.rank) and not args.materials:
        parser.error("--style and --rank require --materials.")

    path = MATERIALS if args.materials else ROOT / "catalog.json"
    raw = path.read_bytes()
    records = read_materials(raw) if args.materials else json.loads(raw)
    by_id = {row["id"]: row for row in records}
    if len(by_id) != len(records):
        raise ValueError(f"Duplicate IDs in {path.name}")
    areas = {row["area"] for row in records}
    if args.area and args.area not in areas:
        parser.error("Unknown area. Choose from " + ", ".join(sorted(areas)) + ".")
    if args.materials:
        raw = json.dumps(records, ensure_ascii=False, sort_keys=True).encode("utf-8")
    digest = hashlib.sha256(raw).hexdigest()
    noun = "materials" if args.materials else "cases"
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
        inputs = {Path(__file__).resolve(), MATERIALS, ROOT / "build_materials.py", ROOT / "catalog.json",
                  ROOT / "materials-queries.json", ROOT / "queries.json"}
        inputs.update((ROOT / "records").glob("*.md"))
        if args.build.resolve() in inputs:
            parser.error("--build needs a cache path separate from the search script, catalog, queries and records.")
        try:
            save_index(index, args.build)
        except OSError as issue:
            parser.error(str(issue))
        print(f"Indexed {len(records)} {noun} in {args.build}")
    if args.check:
        return verify(index, by_id, args.materials)

    eligible = {
        row["id"] for row in records if (not args.style or row.get("style") == args.style)
        and (not args.rank or row.get("rank") == args.rank)
    }
    if args.list:
        hits = [(r["id"], None) for r in records if r["id"] in eligible and (not args.area or args.area == r["area"])]
    elif args.query:
        query = " ".join(args.query)
        if args.materials and query.upper() in by_id:
            query = query.upper()
        hits = [(name, score) for name, score in rank(query, index, args.area, by_id) if name in eligible][:args.limit]
        if not hits:
            print("No matching " + ("material." if args.materials else "case."))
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
        if args.materials:
            report = ROOT.parents[1] / r["report"]
            evidence = (f"{report}:{r['line']}" if report.is_file() else
                        f"https://github.com/LucasZou2000/JamForge/blob/main/{r['report']}#L{r['line']}")
            style = " · " + r["style"] if r["style"] else ""
            print(f'{name}  [{r["area"]}{style}]  {r["title"]}  ({r["rank"]}, {r["acquisition"]})')
            if not args.list:
                print(f'  {r["observation"]}')
            print(f'  {evidence}\n  {r["upstream_url"]}')
        else:
            record = library / "records" / (name + ".md")
            print(f'{name}  [{r["area"]}]  {r["title"]}\n  {record}')
    return 0


if __name__ == "__main__":
    sys.exit(main())
