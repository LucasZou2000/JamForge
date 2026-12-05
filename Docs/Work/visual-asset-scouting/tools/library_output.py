"""Write the offline catalog and independently check its inventories."""
from collections import Counter, defaultdict
from html import escape
from html.parser import HTMLParser
import json
from pathlib import Path, PurePosixPath
import posixpath
import re
import shutil
from urllib.parse import quote, unquote, urlsplit

from build_library import (
    ACQUISITION, ARCHIVE_COLUMNS, ASSETS, CANDIDATE_COLUMNS, DETAILS, DOCS, EXPANDED, FILE_COLUMNS, MEMBER_COLUMNS,
    RANKS, SHARED, SOURCE_COLUMNS, STYLE_LABELS, TABLES, TOOLS, digest_file, input_path, tsv, unique, volumes, write_tsv,
)

ROOT = Path(__file__).parent
VOLUME_FIELDS = ("volume", "zip", "extracted_dir", "zip_files", "zip_bytes", "zip_sha256")
PACKAGE_FIELDS = ("candidate_id", "path", "name", "version", "scripts", "local_entries", "workspace")
HTML_FIELDS = ("candidate_id", "path", "status", "missing_direct", "external_direct", "survey_run", "survey_missing", "survey_external")
DUP_FIELDS = ("sha256", "bytes", "count", "library_path")
MANIFEST_FIELDS = ("path", "bytes", "sha256")
KIND_LABELS = {"html": "HTML", "model": "模型 / 工程", "image": "图片 / 贴图", "code": "源码",
               "package": "package.json", "documentation": "说明", "support": "文件"}
HTML_STATUS = {"survey-rendered": "已有渲染证据", "survey-partial": "已有渲染，部分依赖缺失",
               "survey-no-draw": "已有测试，未出现画面", "declared-missing": "静态入口依赖待补齐",
               "declared-external": "声明了外部资源", "project-html": "项目 HTML，按项目说明运行",
               "unverified": "HTML 已收录，未验证运行"}
PAGE = """<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title><link rel="stylesheet" href="{css}"></head><body>{body}</body></html>
"""


def write_json(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def href(target, origin=""):
    value = str(target)
    if urlsplit(value).scheme in ("https", "http"):
        return escape(value, quote=True)
    relative = posixpath.relpath(value, posixpath.dirname(origin) or ".")
    return quote(relative, safe="/") + ("/" if value.endswith("/") else "")


def link(target, label, origin=""):
    return f'<a href="{href(target, origin)}">{escape(str(label))}</a>'


def page(root, path, title, body):
    text = PAGE.format(title=escape(title), css=href(f"{TOOLS}/catalog.css", path), body=body)
    (root / path).write_text(text, encoding="utf-8")


def origin_link(root, path, label):
    return link(PurePosixPath("..", path), label, root)


def portable_files(root):
    for path in sorted(root.rglob("*")):
        if path.is_symlink():
            raise ValueError(f"Unexpected output link {path}")
        if path.is_file() and path.name != ".DS_Store":
            yield path


def previewable(paths, package_targets):
    kinds = {"html": 0, "model": 1, "image": 2, "code": 3, "package": 4, "documentation": 5, "support": 6}
    by_kind = defaultdict(list)
    for entry in paths:
        if entry["kind"] not in kinds or not int(entry["bytes"]):
            continue
        relative = PurePosixPath(entry["library_path"])
        if any(part.startswith(".") or part == "__MACOSX" for part in relative.parts):
            continue
        suffix = relative.suffix.casefold()
        format_value = {
            ".glb": 0, ".gltf": 1, ".blend": 2, ".fbx": 3, ".aseprite": 4, ".obj": 5, ".png": 0, ".jpg": 1,
        }.get(suffix, 6)
        filename = relative.name.casefold()
        is_entry = (str(relative) in package_targets or "-offline." in filename
                    or re.match(r"^(index|main|app|preview|demo)(?:[.-]|$)", filename))
        is_thumbnail = entry["kind"] == "image" and bool(re.search(r"preview|sheet|overview|sample", filename))
        is_output = any(part in ("dist", "build", "vendor", "node_modules") for part in relative.parts)
        key = (-bool(is_entry), -is_thumbnail, is_output, format_value, len(relative.parts), len(filename), str(relative))
        by_kind[entry["kind"]].append((key, entry))
    return {kind: [entry for _, entry in sorted(by_kind[kind], key=lambda x: x[0])] for kind in kinds if by_kind[kind]}


def exported_strings(value):
    if isinstance(value, str):
        yield value
    if isinstance(value, list):
        for item in value:
            yield from exported_strings(item)
    if isinstance(value, dict):
        for item in value.values():
            yield from exported_strings(item)


def local_reference(context, raw):
    parts = urlsplit(raw)
    if parts.scheme or parts.netloc or raw.startswith("//"):
        return "external", raw
    request = unquote(parts.path)
    if not request or request.startswith(("#", "?")):
        return "ignored", ""
    if request.startswith("/"):
        return "project-root", request
    return "relative", posixpath.normpath(posixpath.join(posixpath.dirname(context), request))


def find_package_rows(root, files):
    results = []
    for entry in files:
        if entry["kind"] != "package":
            continue
        path = entry["library_path"]
        try:
            pkg = json.loads((root / path).read_text(encoding="utf-8-sig"))
        except (ValueError, UnicodeError):
            continue
        if not isinstance(pkg, dict):
            continue
        targets = set()
        for raw in exported_strings([pkg.get("main"), pkg.get("module"), pkg.get("types"),
                                     pkg.get("exports"), pkg.get("browser")]):
            kind, translated = local_reference(path, raw)
            if kind == "relative" and (root / translated).is_relative_to(root):
                for candidate in (translated, f"{translated}.js", f"{translated}.ts", f"{translated}/index.js"):
                    if (root / candidate).is_file():
                        targets.add(candidate)
        scripts = pkg["scripts"].keys() if isinstance(pkg.get("scripts"), dict) else ()
        results.append(dict(candidate_id=entry["candidate_id"], path=path, name=pkg.get("name", ""),
                            version=pkg.get("version", ""), scripts=json.dumps(sorted(scripts)),
                            local_entries=json.dumps(sorted(targets), ensure_ascii=False),
                            workspace="yes" if "workspaces" in pkg or (root / path).with_name("pnpm-workspace.yaml").is_file() else ""))
    return results


class HTMLLinks(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.links = []
        self.importmaps = []
        self.in_map = False

    def handle_starttag(self, tag, properties):
        values = dict(properties)
        self.in_map = tag == "script" and values.get("type") == "importmap"
        self.links.extend((tag, name, values[name]) for name in ("href", "src", "poster")
                          if name in values and values[name])

    def handle_endtag(self, tag):
        if tag == "script":
            self.in_map = False

    def handle_data(self, data):
        if self.in_map:
            try:
                cfg = json.loads(data)
                self.importmaps.extend(exported_strings([cfg.get("imports"), cfg.get("scopes")]))
            except (ValueError, TypeError, AttributeError):
                pass


def read_links(path):
    parser = HTMLLinks()
    parser.feed(path.read_text(encoding="utf-8-sig", errors="replace"))
    return parser


def shared_fallback(root, parts):
    if "source" not in parts or not parts or parts[0] != ASSETS:
        return None
    relative = parts[parts.index("source") + 1:]
    if relative[:1] == ("build",) or relative[:2] in (("examples", "jsm"), ("examples", "main.css")):
        shared = root.joinpath(SHARED, "three-r186", *relative)
        if shared.exists():
            return shared
    return None


def html_evidence(root, files, packages, reference):
    results = []
    by_hash = {(row["id"], row["filename"], row["sha256"]): row for row in reference["results"]}
    package_dirs = {PurePosixPath(row["path"]).parent for row in packages}
    for entry in files:
        ident, name = entry["candidate_id"], entry["library_path"]
        if not ident or entry["kind"] != "html":
            continue
        relative = PurePosixPath(name)
        in_project = any(parent in package_dirs for parent in relative.parents)
        parsed = read_links(root / name)
        candidates = [address for tag, _, address in parsed.links if tag in ("script", "link", "img", "source", "video")]
        candidates.extend(parsed.importmaps)
        missing = set()
        remote = set()
        for raw in candidates:
            kind, target = local_reference(name, raw)
            if kind == "relative":
                parts = PurePosixPath(target).parts
                if ".." in parts or not ((root / target).exists() or shared_fallback(root, parts)):
                    missing.add(raw)
            elif kind == "project-root":
                if not (root / target.lstrip("/")).exists():
                    missing.add(raw)
            elif kind == "external" and urlsplit(raw).scheme not in ("data", "mailto", "javascript", "blob"):
                remote.add(raw)
        report = by_hash.get((ident, relative.name, entry["sha256"]))
        if report:
            rendered = any(report["calls"].values()) or report["cssObjects"]
            status = ("survey-partial" if report["missing"] or report["external"] else "survey-rendered") if rendered else "survey-no-draw"
        elif in_project:
            status = "project-html"
        elif missing:
            status = "declared-missing"
        elif remote:
            status = "declared-external"
        else:
            status = "unverified"
        results.append(dict(candidate_id=ident, path=name, status=status,
                            missing_direct=json.dumps(sorted(missing), ensure_ascii=False),
                            external_direct=json.dumps(sorted(remote), ensure_ascii=False),
                            survey_run=report["run"] if report else "",
                            survey_missing=json.dumps(report["missing"] if report else [], ensure_ascii=False),
                            survey_external=json.dumps(report["external"] if report else [], ensure_ascii=False)))
    return results


def volume_section(library):
    lines = []
    for row in library.outer_rows:
        code = row["volume"]
        label = ("首包" if code.startswith("base-") else "补包") + f' {code[-2:]}'
        docs = (library.output / DOCS / code).exists()
        room = link(f"{DOCS}/{code}/", "随卷资料") if docs else ""
        lines.append(f'<li>{label} · {origin_link("", row["extracted_dir"] + "/", "分卷目录")} · '
                     f'{origin_link("", "../" + row["zip"], "原始 ZIP")} {room}</li>')
    return "<ul class=volumes>" + "".join(lines) + "</ul>"


def candidate_page(library, row, files, groups, archives, packages, samples):
    detail = row["detail"]
    ident = row["id"]
    kn = lambda path, label: link(path, label, detail)
    source = row["source_manifest"]
    subtitle = " · ".join([row["section"][3:], STYLE_LABELS.get(row["style"], ""), row["rank"], ACQUISITION[row["acquisition"]],
                           "首包" if source == "base" else "补包"]).replace(" ·  · ", " · ")
    navigation = [kn("Index.html", "返回素材库"), kn(row["upstream_url"], "上游来源")]
    extras = ""
    if row["library_dir"]:
        navigation.extend([kn(row["library_dir"] + "/", "浏览文件夹"), kn(row["local_readme"], "原始收录说明")])
        navigation.append(origin_link(detail, row["source_dir"] + "/", "原分卷路径"))
        if archives:
            navigation.append(kn(row["library_dir"] + f"/{EXPANDED}/", "展开目录"))
        readme = (library.output / row["local_readme"]).read_text(encoding="utf-8-sig", errors="replace").strip()
        extras += f'<details><summary>原始收录说明</summary><pre>{escape(readme)}</pre></details>'
        favorites = []
        if groups:
            for kind, entries in groups.items():
                if kind in ("documentation", "support"):
                    continue
                favorites.append(f'<h3>{KIND_LABELS[kind]} · {len(entries)}</h3><ul>' + "".join(
                    f'<li>{kn(entry["library_path"], PurePosixPath(entry["library_path"]).name)}</li>' for entry in entries[:12]
                ) + "</ul>")
        if favorites:
            extras += '<section><h2>可打开的文件</h2><div class=columns>' + "".join(favorites) + "</div></section>"
        if archives:
            extras += '<section><h2>已展开的上游包</h2><ul>' + "".join(
                f'<li>{kn(arc["expanded_dir"] + "/", PurePosixPath(arc["expanded_dir"]).name.split("-", 2)[-1])} · {arc["files"]} 文件'
                + (f' · {kn(arc["retained_path"], "保留的导入文件")}' if arc["retained_path"] else "") + "</li>"
                for arc in archives
            ) + "</ul></section>"
        licenses = [entry for entry in files if entry["kind"] == "license"]
        if licenses:
            extras += f'<details><summary>许可和署名 · {len(licenses)}</summary><ul>' + "".join(
                f'<li>{kn(e["library_path"], str(PurePosixPath(e["library_path"]).relative_to(row["library_dir"])))}</li>'
                for e in licenses
            ) + "</ul></details>"
        if samples:
            extras += '<details open id=html><summary>HTML 入口与运行记录</summary><ul>' + "".join(
                html_report(e, kn) for e in samples
            ) + '</ul><p>历史渲染记录按源 HTML 的 SHA-256 匹配。其他状态来自静态入口扫描。Three.js 示例可通过本库的本地预览服务打开。</p></details>'
        if packages:
            extras += f'<details><summary>npm 项目与包 · {len(packages)}</summary><ul>' + "".join(
                package_report(pkg, kn) for pkg in packages
            ) + "</ul><p>安装依赖和启动方式见项目收录说明与 package.json。这里列出实际存在的入口文件。</p></details>"
    hint = f'<p class=reason>{escape(row["reason"])}</p>' if row["reason"] else ""
    breadcrumb = "<nav>" + "".join(navigation) + "</nav>"
    page(library.output, detail, f"{ident} · {row['title']}", f'<main class=detail>{breadcrumb}'
         f'<header><p class=eyebrow>{escape(subtitle)}</p><h1><span>{ident}</span> {escape(row["title"])}</h1></header>{hint}{extras}</main>')


def html_report(entry, kn):
    files = sorted(set(json.loads(entry["missing_direct"]) + json.loads(entry["survey_missing"])))
    external = sorted(set(json.loads(entry["external_direct"]) + json.loads(entry["survey_external"])))
    evidence = ""
    if files:
        evidence += "<br>缺失或依赖构建后的地址 · " + escape(" · ".join(files))
    if external:
        evidence += "<br>外部地址 · " + escape(" · ".join(external))
    return (f'<li>{kn(entry["path"], PurePosixPath(entry["path"]).name)} · '
            f'{HTML_STATUS[entry["status"]]}{evidence}</li>')


def package_report(pkg, kn):
    paths = json.loads(pkg["local_entries"])
    label = pkg["name"] or PurePosixPath(pkg["path"]).parent.name
    scripts = ", ".join(json.loads(pkg["scripts"]))
    return (f'<li>{kn(pkg["path"], label + (" " + pkg["version"] if pkg["version"] else ""))} · '
            f'{kn(str(PurePosixPath(pkg["path"]).parent) + "/", "项目目录")}'
            + (f' · {escape(scripts)}' if scripts else "")
            + (" · " + "、".join(kn(path, PurePosixPath(path).name) for path in paths[:8]) if paths else "") + "</li>")


def filters(options, name, label):
    choices = "".join(f'<option value="{escape(str(value), quote=True)}">{escape(text)}</option>' for value, text in options)
    return f'<label>{label}<select id="{name}"><option value="">全部</option>{choices}</select></label>'


def catalog(library, sample_by_path, summary):
    rows = []
    areas = {}
    for item in library.items.values():
        ident = item["id"]
        section = item["section"]
        areas[item["area"]] = section[3:]
        status = ACQUISITION[item["acquisition"]]
        path = item["library_dir"]
        direct = link(path + "/", "文件夹") if path else link(item["upstream_url"], "上游")
        data = " ".join((ident, item["title"], item["area"], section, item["style"], STYLE_LABELS.get(item["style"], ""),
                         item["rank"], status, item["source_manifest"]))
        en = item["entry_1"]
        name = PurePosixPath(en).name if en else ""
        if en in sample_by_path:
            entry_text = f'<small>{link(item["detail"], HTML_STATUS[sample_by_path[en]["status"]])}</small>'
        else:
            entry_text = ""
        title = link(item["detail"], item["title"])
        rows.append(f'<tr data-area="{escape(item["area"], quote=True)}" data-rank="{item["rank"]}" '
                    f'data-status="{item["acquisition"]}" data-origin="{item["source_manifest"]}" data-search="{escape(data, quote=True)}">'
                    f'<th scope=row>{link(item["detail"], ident)}</th><td>{title}</td><td>{escape(section[3:])}'
                    + (f'<small>{escape(STYLE_LABELS[item["style"]])}</small>' if item["style"] else "")
                    + f'</td><td>{item["rank"]}</td><td>{status}</td><td>{direct}'
                    + (f'<small class=first-entry>{link(en, name)}</small>{entry_text}' if en else "") + "</td></tr>")
    rank = filters(((x, x) for x in RANKS), "rank", "排序")
    status = filters(ACQUISITION.items(), "status", "收录状态")
    area = filters(sorted(areas.items(), key=lambda x: x[1]), "area", "领域")
    origin = filters((("base", "首包"), ("supplement", "补包")), "origin", "分卷来源")
    nav = "".join([link(f"{ASSETS}/", "打开素材目录"), link(f"{SHARED}/", "共享依赖"),
                   link(f"{TABLES}/Candidates.tsv", "候选索引 TSV"), link(f"{TABLES}/Candidates.json", "候选索引 JSON"),
                   link("Guide.md", "使用与复核说明")])
    volume_docs = volume_section(library)
    local_files = summary["loose_files"] + summary["expanded_files"]
    script = (ROOT / "catalog.js").read_text(encoding="utf-8")
    table = "".join(rows)
    page(library.output, "Index.html", "JamForge 素材库", f"""<main>
<header><p class=eyebrow>JamForge · 视觉开发</p><h1>素材库</h1>
<p>{summary["candidates"]} 个候选 · {summary["local_candidates"]} 个本地条目 · {summary["reference_candidates"]} 个仅参考 · {local_files:,} 个可浏览文件</p>
<nav>{nav}</nav></header>
<div class=filters><label class=search>搜索 <input id=query type=search placeholder="输入 B03、ground、卡通描边…" autocomplete=off></label>
{area}{rank}{status}{origin}</div>
<p class=result id=results aria-live=polite>{summary["candidates"]} 项</p>
<div class=table-wrap><table><thead><tr><th scope=col>ID</th><th scope=col>候选</th><th scope=col>领域</th>
<th scope=col>排序</th><th scope=col>收录</th><th scope=col>打开</th></tr></thead><tbody>{table}</tbody></table></div>
<details><summary>原始十分卷与随卷资料</summary>{volume_docs}</details>
<footer><a href="{href(f'{TABLES}/Summary.json')}">盘点结果</a><a href="{href(f'{TABLES}/Files.tsv')}">逐文件索引</a>
<a href="{href(f'{TABLES}/Archive-members.tsv')}">包内成员索引</a><a href="{href(f'{TABLES}/HTML-entrypoints.tsv')}">HTML 入口记录</a>
<a href="{href(f'{TABLES}/Npm-packages.tsv')}">npm 包与项目</a></footer>
</main><script>{script}</script>""")


def summarize(library, files, archives, sources, members, package_rows, html_rows, duplicates):
    arch_kind = Counter("unitypackage" if row["expanded_dir"].endswith(".unitypackage") else row["expanded_dir"].rsplit(".", 1)[-1]
                        for row in archives)
    return {
        "candidates": len(library.items),
        "local_candidates": sum(bool(row["library_dir"]) for row in library.items.values()),
        "reference_candidates": sum(not row["library_dir"] for row in library.items.values()),
        "by_rank": dict(Counter(row["rank"] for row in library.items.values())),
        "by_acquisition": dict(Counter(row["acquisition"] for row in library.items.values())),
        "by_source_manifest": dict(Counter(row["source_manifest"] for row in library.items.values())),
        "distribution_volumes": len(library.outer_rows),
        "original_zip_files": sum(row["zip_files"] for row in library.outer_rows),
        "source_files": len(sources),
        "loose_files": sum(not row["archive_id"] for row in files),
        "expanded_files": sum(bool(row["archive_id"]) for row in files),
        "candidate_archives": sum(bool(row["candidate_id"]) for row in archives),
        "all_archives": len(archives),
        "by_archive_type": dict(arch_kind),
        "nested_archives": sum(bool(row["parent_archive"]) for row in archives),
        "archive_member_entries": len(members),
        "archive_directory_entries": sum(row["disposition"] == "directory" for row in members),
        "path_normalizations": sum(row["path_changes"] for row in archives),
        "desktop_metadata_excluded": sum(row["disposition"] == "desktop-metadata" for row in sources),
        "identified_license_files": sum(row["kind"] == "license" for row in files),
        "payload_bytes": sum(row["bytes"] for row in files),
        "duplicate_nonempty_hashes": len({entry["sha256"] for entry in duplicates}),
        "duplicate_nonempty_paths": len(duplicates),
        "zero_byte_files": sum(row["bytes"] == 0 for row in files),
        "html_entries": len(html_rows),
        "html_by_evidence": dict(Counter(row["status"] for row in html_rows)),
        "npm_manifests": len(package_rows),
        "npm_candidate_count": len({row["candidate_id"] for row in package_rows if row["candidate_id"]}),
    }


def finalize(library):
    root = library.output
    for directory in (TABLES, TOOLS, DETAILS):
        (root / directory).mkdir()
    for filename in ("build-library.py", "catalog.css", "catalog.js", "preview.py"):
        shutil.copyfile(ROOT / filename, root / TOOLS / filename)
    shutil.copyfile(__file__, root / TOOLS / "library_output.py")
    shutil.copyfile(input_path("Guide.md", "../Guide.md"), root / "Guide.md")
    shutil.copyfile(library.input_index, root / TOOLS / "Assets.tsv")
    files = sorted(library.files, key=lambda row: row["library_path"])
    shutil.copyfile(library.browser_survey, root / TOOLS / "Browser-survey.json")
    reference = json.loads(library.browser_survey.read_text(encoding="utf-8"))
    package_rows = find_package_rows(root, files)
    html_rows = html_evidence(root, files, package_rows, reference)
    sample_by_path = unique(html_rows, "path")
    files_by_candidate = defaultdict(list)
    package_by_candidate = defaultdict(list)
    html_by_candidate = defaultdict(list)
    archive_by_candidate = defaultdict(list)
    hashes = defaultdict(list)
    for record in files:
        files_by_candidate[record["candidate_id"]].append(record)
        if record["bytes"]:
            hashes[record["sha256"]].append(record)
    for rows, mapping in ((package_rows, package_by_candidate), (html_rows, html_by_candidate), (library.archives, archive_by_candidate)):
        for record in rows:
            mapping[record["candidate_id"]].append(record)
    duplicates = [
        {"sha256": sha, "bytes": record["bytes"], "count": len(group), "library_path": record["library_path"]}
        for sha, group in sorted(hashes.items()) if len(group) > 1 for record in group
    ]
    for ident, row in library.items.items():
        candidate_files = files_by_candidate[ident]
        archives = archive_by_candidate[ident]
        packages = package_by_candidate[ident]
        samples = html_by_candidate[ident]
        package_targets = {x for entry in packages for x in json.loads(entry["local_entries"])}
        groups = previewable(candidate_files, package_targets)
        if "html" in groups:
            order = {path: index for index, path in enumerate(("survey-rendered", "survey-partial", "unverified", "project-html",
                                                              "declared-external", "declared-missing", "survey-no-draw"))}
            groups["html"].sort(key=lambda entry: order[sample_by_path[entry["library_path"]]["status"]])
        selected = [entries[0]["library_path"] for entries in groups.values()]
        if not selected and row["library_dir"]:
            raise ValueError(f"No browsable payload for {ident}")
        if not row["library_dir"] and not row["reason"]:
            raise ValueError(f"No reference-only disposition detail for {ident}")
        row.update(loose_files=sum(not file["archive_id"] for file in candidate_files),
                   expanded_files=sum(bool(file["archive_id"]) for file in candidate_files), archives=len(archives),
                   license_files=sum(file["kind"] == "license" for file in candidate_files))
        for index, path in enumerate(selected[:3], 1):
            row[f"entry_{index}"] = path
        candidate_page(library, row, candidate_files, groups, archives, packages, samples)
    sources = sorted(library.sources, key=lambda row: (row["volume"], row["source_path"]))
    out = root / TABLES
    candidate_rows = [{key: row[key] for key in CANDIDATE_COLUMNS} for row in library.items.values()]
    for filename, columns, rows in (
        ("Candidates", CANDIDATE_COLUMNS, candidate_rows), ("Files", FILE_COLUMNS, files),
        ("Archives", ARCHIVE_COLUMNS, library.archives), ("Archive-members", MEMBER_COLUMNS, library.members),
        ("Source-files", SOURCE_COLUMNS, sources), ("Volumes", VOLUME_FIELDS, library.outer_rows),
        ("Duplicates", DUP_FIELDS, duplicates), ("Npm-packages", PACKAGE_FIELDS, package_rows),
        ("HTML-entrypoints", HTML_FIELDS, html_rows),
    ):
        write_tsv(out / f"{filename}.tsv", columns, rows)
    write_json(out / "Candidates.json", [dict(row, library_section=library.items[row["id"]]["section"]) for row in candidate_rows])
    summary = summarize(library, files, library.archives, sources, library.members, package_rows, html_rows, duplicates)
    write_json(out / "Summary.json", summary)
    catalog(library, sample_by_path, summary)
    source_summary = [path for path in portable_files(root) if path.relative_to(root).parts[0] not in (ASSETS, DOCS, SHARED)]
    manifest = []
    for path in source_summary:
        length, sha, _ = digest_file(path)
        manifest.append({"path": path.relative_to(root).as_posix(), "bytes": length, "sha256": sha})
    write_tsv(out / "Catalog-files.tsv", MANIFEST_FIELDS, manifest)


def verify_library(root, originals=False):
    index = root / TABLES
    summary = json.loads((index / "Summary.json").read_text(encoding="utf-8"))
    expected = unique(tsv(index / "Files.tsv"), "library_path")
    own_files = unique(tsv(index / "Catalog-files.tsv"), "path")
    actual = {path.relative_to(root).as_posix(): path for path in portable_files(root)}
    manifest_name = f"{TABLES}/Catalog-files.tsv"
    if set(expected) & set(own_files):
        raise ValueError("Catalog/payload inventory overlap")
    listed = set(expected) | set(own_files) | {manifest_name}
    missing, extra = listed - actual.keys(), actual.keys() - listed
    if missing or extra:
        raise ValueError(f"Unaccounted paths: missing {sorted(missing)[:20]}, extra {sorted(extra)[:20]}")
    for name, row in (expected | own_files).items():
        size, sha, _ = digest_file(actual[name])
        if size != int(row["bytes"]) or sha != row["sha256"]:
            raise ValueError(f"Size or SHA-256 changed: {name}")
    sources = unique(tsv(index / "Source-files.tsv"), "source_path")
    archives = unique(tsv(index / "Archives.tsv"), "archive_id")
    members = tsv(index / "Archive-members.tsv")
    items = unique(tsv(index / "Candidates.tsv"), "id")
    intake = unique(tsv(root / TOOLS / "Assets.tsv"), "id")
    volumes_in_index = tsv(index / "Volumes.tsv")
    if items.keys() != intake.keys() or len(items) != 228 or len(sources) != summary["source_files"]:
        raise ValueError("Coverage differs from the input inventory")
    origins = root.parent.parent if root.parent.name.startswith(".jamforge-build-") else root.parent
    rank_rows = unique(tsv(origins / "JamForge-ThreeJS-Material-Pack" / "MANIFEST.tsv"), "ID")
    types = Counter()
    for ident, row in items.items():
        origin = intake[ident]
        if row["rank"] != rank_rows[ident]["排序"] or row["acquisition"] != origin["acquisition"] or row["upstream_url"] != origin["upstream_url"]:
            raise ValueError(f"Candidate status changed: {ident}")
        local = bool(row["library_dir"])
        if local != (row["acquisition"] != "reference-only") or bool(row["source_dir"]) != local:
            raise ValueError(f"Candidate location mismatch: {ident}")
        if local and (not (root / row["library_dir"]).is_dir() or row["local_readme"] not in expected or not row["entry_1"]):
            raise ValueError(f"Candidate missing browsable inputs: {ident}")
        for key in ("entry_1", "entry_2", "entry_3"):
            if row[key] and (row[key] not in expected or expected[row[key]]["candidate_id"] != ident):
                raise ValueError(f"Candidate points to an unrelated or missing file: {ident}")
        types[row["acquisition"]] += 1
    if dict(types) != summary["by_acquisition"]:
        raise ValueError("Acquisition totals mismatch")
    indexed_members = set()
    file_counts = Counter()
    for row in members:
        archive = archives[row["archive_id"]]
        name = row["library_path"]
        if not PurePosixPath(name).is_relative_to(archive["expanded_dir"]):
            raise ValueError(f"Member outside its assigned archive root: {name}")
        if row["disposition"] == "directory":
            if not (root / name).is_dir():
                raise ValueError(f"Archive directory missing: {name}")
            continue
        matched = expected.get(name)
        if name in indexed_members or not matched or any(matched[key] != row[key] for key in ("sha256", "bytes", "archive_id", "member_path")):
            raise ValueError(f"Archive file mapping changed: {name}")
        indexed_members.add(name)
        file_counts[row["archive_id"]] += 1
    for ident, archive in archives.items():
        if file_counts[ident] != int(archive["files"]):
            raise ValueError(f"Archive membership mismatch: {ident}")
        parent = archive["parent_archive"]
        if parent:
            match = expected[archive["retained_path"]]
            if match["archive_id"] != parent or match["member_path"] != archive["parent_member"] or match["sha256"] != archive["sha256"]:
                raise ValueError(f"Nested package provenance mismatch: {ident}")
    linked = set()
    for source, row in sources.items():
        if row["disposition"] == "copied":
            name = row["library_path"]
            file = expected[name]
            if file["source_path"] != source or row["sha256"] != file["sha256"] or name in linked:
                raise ValueError(f"Loose file source mapping changed: {source}")
            linked.add(name)
        if row["disposition"] == "expanded":
            archive = archives[row["archive_id"]]
            if archive["source_path"] != source or row["sha256"] != archive["sha256"]:
                raise ValueError(f"Top-level archive source mapping changed: {source}")
    if linked | indexed_members != expected.keys():
        raise ValueError("Unaccounted file provenance")
    duplicates = Counter(row["sha256"] for row in expected.values() if int(row["bytes"]) > 0)
    duplicate_rows = unique(tsv(index / "Duplicates.tsv"), "library_path")
    wanted = {path for path, row in expected.items() if duplicates[row["sha256"]] > 1}
    if duplicate_rows.keys() != wanted:
        raise ValueError("Duplicate catalog mismatch")
    for path, row in duplicate_rows.items():
        if row["sha256"] != expected[path]["sha256"] or int(row["count"]) != duplicates[row["sha256"]]:
            raise ValueError(f"Duplicate hash changed at {path}")
    if originals:
        input_paths, replay = volumes(origins)
        if [{key: str(value) for key, value in row.items()} for row in replay] != volumes_in_index:
            raise ValueError("Outer ZIP mapping or digests changed")
        if {path.relative_to(origins).as_posix() for path in input_paths} != sources.keys():
            raise ValueError("Source file set changed")
        for path, (volume, _zip_item) in input_paths.items():
            source = sources[path.relative_to(origins).as_posix()]
            length, sha, _ = digest_file(path)
            if source["volume"] != volume or (length, sha) != (int(source["bytes"]), source["sha256"]):
                raise ValueError(f"Source file changed: {path}")
    return {"files_hashed": len(expected), "catalog_files_hashed": len(own_files),
            "browse_links_checked": verify_links(root, origins, actual, own_files), "candidates": len(items),
            "unindexed_files": len(extra), "source_files_hashed": len(sources) if originals else 0,
            "original_zips_hashed": len(volumes_in_index) if originals else 0}


def verify_links(root, originals, actual, catalog):
    count = 0
    for rel in catalog:
        if not rel.endswith(".html"):
            continue
        for _, _, url in read_links(actual[rel]).links:
            kind, path = local_reference(rel, url)
            if kind != "relative":
                continue
            if path.startswith("../../"):
                candidate = (originals.parent / path[6:]).resolve()
            elif path.startswith("../"):
                candidate = (originals / path[3:]).resolve()
            else:
                candidate = root / path
            if not candidate.exists():
                raise ValueError(f"Browse link is missing: {rel} → {url}")
            count += 1
    return count
