#!/usr/bin/env python3
"""Build or verify a local JamForge material library from the ten intake volumes."""
import argparse
from collections import Counter, defaultdict
from contextlib import contextmanager
import csv
import ctypes as C
from ctypes.util import find_library
import hashlib
from html import escape
from html.parser import HTMLParser
import json
import os
from pathlib import Path, PurePosixPath
import posixpath
import re
import shutil
import stat
import sys
import tempfile
from unicodedata import normalize
from urllib.parse import quote, unquote, urlsplit
import zipfile
import zlib

sys.dont_write_bytecode = True

PACK = "JamForge-ThreeJS-Material-Pack"
LIBRARY = "JamForge-素材库"
TOOL_DIR = Path(__file__).resolve().parent
TABLES = "索引"
TOOLS = "工具"
ASSETS = "素材"
EXPANDED = "展开"
SHARED = "共享依赖"
DOCS = "分卷资料"
DETAILS = "条目"
RANKS = ("主选", "备选", "扩展")
ACQUISITION = {"original-file": "本地原件", "code-only": "本地代码", "reference-only": "仅参考"}
STYLES = {"C": "Cel-Shaded-3D", "D": "HD-2D", "R": "Rounded-Low-Poly"}
STYLE_LABELS = {"Cel-shaded 3D": "卡通描边 3D", "HD-2D": "HD-2D", "Rounded low-poly": "圆润低多边形"}
ARCHIVE_EXTS = (".zip", ".tgz", ".tar.gz", ".7z", ".tar", ".tar.xz", ".tar.bz2", ".unitypackage")
MODEL_EXTS = set(".glb .gltf .fbx .obj .blend .dae .vox .ase .aseprite .max .stl .ply .tscn .tres .unity .prefab".split())
IMAGE_EXTS = set(".png .webp .jpg .jpeg .svg .hdr .exr .ktx2 .dds .tga .psd .kra .gif .bmp".split())
CODE_EXTS = set(".js .ts .mjs .cjs .jsx .tsx .vue .glsl .wgsl .vert .frag .gd .cs .java .py .hlsl .shader".split())
CHUNK = 4 << 20
MIN_FREE = 1 << 30
FILE_COLUMNS = (
    "candidate_id", "kind", "library_path", "bytes", "sha256", "volume", "source_path", "archive_id", "member_path",
)
MEMBER_COLUMNS = ("archive_id", "ordinal", "member_path", "disposition", "library_path", "bytes", "sha256", "note")
SOURCE_COLUMNS = ("volume", "source_path", "disposition", "library_path", "archive_id", "bytes", "sha256")
ARCHIVE_COLUMNS = (
    "archive_id", "candidate_id", "volume", "source_path", "parent_archive", "parent_member", "retained_path",
    "expanded_dir", "compressed_bytes", "sha256", "files", "directories", "bytes", "path_changes",
)
CANDIDATE_COLUMNS = (
    "id", "area", "style", "title", "rank", "acquisition", "source_manifest", "source_volume", "source_dir",
    "detail", "library_dir", "local_readme", "declared_bytes", "upstream_url", "reason", "loose_files",
    "expanded_files", "archives", "license_files", "entry_1", "entry_2", "entry_3",
)


def tsv(path):
    with path.open(encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream, delimiter="\t"))


def input_path(bundled_name, repository_path):
    bundled = TOOL_DIR / bundled_name
    return bundled if bundled.is_file() else TOOL_DIR / repository_path


def write_tsv(path, fields, rows):
    with path.open("w", encoding="utf-8", newline="") as stream:
        writer = csv.DictWriter(stream, fields, delimiter="\t", lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)


def unique(rows, field):
    results = {row[field]: row for row in rows}
    if len(results) != len(rows):
        raise ValueError(f"Duplicate {field}")
    return results


def archive_file(path):
    return path.name.casefold().endswith(ARCHIVE_EXTS)


def mac_metadata(path):
    return path.name == ".DS_Store" or path.name.startswith("._") or "__MACOSX" in path.parts


def workspace_key(path):
    return normalize("NFC", str(path)).casefold()


def bounded_name(name, limit=232):
    if len(name.encode()) <= limit:
        return name
    stem, suffix = os.path.splitext(name)
    digest = hashlib.sha256(name.encode()).hexdigest()[:10]
    suffix = suffix.encode()[:32].decode(errors="ignore")
    stem = stem.encode()[:(limit - len(suffix.encode()) - 12)].decode(errors="ignore")
    return f"{stem}~{digest}{suffix}"


def safe_parts(raw):
    slash = raw.replace("\\", "/")
    if slash.startswith("/") or re.match(r"^[a-zA-Z]:", slash):
        raise ValueError(f"Absolute archive path {raw!r}")
    parts = tuple(part for part in slash.split("/") if part not in {"", "."})
    if ".." in parts:
        raise ValueError(f"Parent traversal in archive path {raw!r}")
    return parts


def portable_part(name):
    cleaned = re.sub(r'[<>:"|?*\x00-\x1f]', lambda m: f"~{ord(m[0]):02x}", name)
    cleaned = re.sub(r"[. ]+$", lambda m: "".join(f"~{ord(c):02x}" for c in m[0]), cleaned)
    if re.fullmatch(r"(?:CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\..*)?", cleaned, re.I):
        cleaned = "~" + cleaned
    return bounded_name(cleaned)


class MemberPaths:
    """Map each archive's paths independently, including case-insensitive collisions."""

    def __init__(self):
        self.directories = {(): PurePosixPath()}
        self.occupied = set()

    def claim(self, parent, name):
        candidate = parent / portable_part(name)
        index = 0
        while workspace_key(candidate) in self.occupied:
            index += 1
            stem, suffix = os.path.splitext(portable_part(name))
            candidate = parent / bounded_name(f"{stem}~{index}{suffix}")
        self.occupied.add(workspace_key(candidate))
        return candidate

    def directory(self, parts):
        if parts not in self.directories:
            self.directories[parts] = self.claim(self.directory(parts[:-1]), parts[-1])
        return self.directories[parts]

    def file(self, parts):
        return self.claim(self.directory(parts[:-1]), parts[-1])


def digest_stream(stream, target=None):
    sha = hashlib.sha256()
    crc = length = 0
    while True:
        block = stream.read(CHUNK)
        if not block:
            break
        sha.update(block)
        crc = zlib.crc32(block, crc)
        length += len(block)
        if target:
            target.write(block)
    return length, sha.hexdigest(), crc


def digest_file(path):
    with path.open("rb") as stream:
        return digest_stream(stream)


class Archive:
    """Read regular file bytes with libarchive while controlling all destination writes."""

    def __init__(self):
        load = find_library("archive")
        if not load:
            raise RuntimeError("libarchive was not found")
        self.lib = C.CDLL(load)
        pointer, string, number = C.c_void_p, C.c_char_p, C.c_int
        signatures = {
            "archive_read_new": (pointer, ()),
            "archive_read_support_filter_all": (number, (pointer,)),
            "archive_read_support_format_all": (number, (pointer,)),
            "archive_read_open_filename": (number, (pointer, string, C.c_size_t)),
            "archive_read_next_header": (number, (pointer, C.POINTER(pointer))),
            "archive_read_data": (C.c_ssize_t, (pointer, pointer, C.c_size_t)),
            "archive_read_data_skip": (number, (pointer,)),
            "archive_read_free": (number, (pointer,)),
            "archive_error_string": (string, (pointer,)),
            "archive_entry_pathname": (string, (pointer,)),
            "archive_entry_pathname_utf8": (string, (pointer,)),
            "archive_entry_filetype": (number, (pointer,)),
            "archive_entry_size": (C.c_longlong, (pointer,)),
            "archive_entry_hardlink": (string, (pointer,)),
            "archive_entry_symlink": (string, (pointer,)),
        }
        for name, (result, args) in signatures.items():
            function = getattr(self.lib, name)
            function.restype = result
            function.argtypes = args
        self.buffer = C.create_string_buffer(CHUNK)

    @contextmanager
    def open(self, path):
        lib = self.lib
        handle = lib.archive_read_new()
        try:
            lib.archive_read_support_filter_all(handle)
            lib.archive_read_support_format_all(handle)
            self.check(handle, lib.archive_read_open_filename(handle, os.fsencode(path), CHUNK), path)
            yield handle
        finally:
            lib.archive_read_free(handle)

    def check(self, handle, result, context):
        if result < 0:
            message = (self.lib.archive_error_string(handle) or b"unknown archive error").decode(errors="replace")
            raise ValueError(f"{context}: {message} ({result})")

    def entries(self, handle, path):
        lib = self.lib
        entry = C.c_void_p()
        while True:
            code = lib.archive_read_next_header(handle, C.byref(entry))
            if code == 1:
                break
            self.check(handle, code, path)
            raw = lib.archive_entry_pathname_utf8(entry) or lib.archive_entry_pathname(entry)
            if not raw:
                raise ValueError(f"{path}: missing member name")
            name = raw.decode("utf-8")
            link = lib.archive_entry_hardlink(entry) or lib.archive_entry_symlink(entry)
            yield name, lib.archive_entry_filetype(entry), lib.archive_entry_size(entry), link

    def write(self, handle, target, context, expected):
        digest = hashlib.sha256()
        size = 0
        with target.open("xb") as stream:
            while True:
                count = self.lib.archive_read_data(handle, self.buffer, CHUNK)
                self.check(handle, count, context)
                if count == 0:
                    break
                size += count
                if size > expected:
                    raise ValueError(f"{context}: member exceeds its declared size")
                if size // (64 << 20) != (size - count) // (64 << 20):
                    verify_space(target.parent)
                block = self.buffer.raw[:count]
                stream.write(block)
                digest.update(block)
        if size != expected:
            raise ValueError(f"{context}: expected {expected} bytes, got {size}")
        return size, digest.hexdigest()


def verify_space(path, planned=0):
    free = shutil.disk_usage(path).free
    if free < MIN_FREE + planned:
        raise OSError(f"{path}: need {MIN_FREE + planned:,} bytes, have {free:,}")


def scan_volume(volume):
    if volume.is_symlink():
        raise ValueError(f"Unexpected source volume link {volume}")
    result = []
    for entry in sorted(volume.rglob("*")):
        if entry.is_symlink():
            raise ValueError(f"Unexpected source link {entry}")
        if entry.is_file():
            result.append(entry.relative_to(volume))
    return result


def volumes(assets):
    """Find each actual source folder by the outer ZIP member set."""
    result = {}
    rows = []
    for group, parent, prefix in (
        ("base", assets, PACK),
        ("supplement", assets / "Assets2", "JamForge-ThreeJS-Supplement"),
    ):
        folder_pattern = re.compile(re.escape(PACK) + r"(?: [2-5])?")
        unused = {
            volume: scan_volume(volume)
            for volume in parent.iterdir()
            if volume.is_dir() and folder_pattern.fullmatch(volume.name)
        }
        for index in range(1, 6):
            key = f"{group}-{index:02d}"
            outer = assets.parent / f"{prefix}-{index:02d}-of-05.zip"
            with zipfile.ZipFile(outer) as zf:
                info = {}
                for item in zf.infolist():
                    if item.is_dir():
                        continue
                    parts = safe_parts(item.filename)
                    if len(parts) < 2 or parts[0] != PACK:
                        raise ValueError(f"{outer}: unexpected ZIP member {item.filename}")
                    name = workspace_key(PurePosixPath(*parts[1:]))
                    if name in info:
                        raise ValueError(f"{outer}: repeated volume member {name}")
                    info[name] = item
            matches = [
                directory for directory, paths in unused.items()
                if {workspace_key(path) for path in paths if not mac_metadata(path) or workspace_key(path) in info}
                == set(info)
            ]
            if len(matches) != 1:
                raise ValueError(f"{outer}: expected one extracted volume, found {matches}")
            volume = matches[0]
            paths = unused.pop(volume)
            result.update({assets / volume.relative_to(assets) / p: (key, info.get(workspace_key(p))) for p in paths})
            length, sha, _ = digest_file(outer)
            rows.append({"volume": key, "zip": outer.name, "extracted_dir": volume.relative_to(assets).as_posix(),
                         "zip_files": len(info), "zip_bytes": length, "zip_sha256": sha})
        if unused:
            raise ValueError(f"Unexpected source volumes under {parent}: {list(unused)}")
    return result, rows


def candidates(assets, intake, source_files):
    original = tsv(assets / PACK / "MANIFEST.tsv")
    supplement = unique(tsv(assets / "Assets2" / f"{PACK} 2" / "补包-清单.tsv"), "ID")
    ranks = unique(original, "ID")
    rows = unique(tsv(intake), "id")
    if rows.keys() != ranks.keys() or len(rows) != 228:
        raise ValueError("The candidate and rank ledgers must agree on 228 IDs")
    answer = {}
    for ident, row in rows.items():
        rank = ranks[ident]["排序"]
        if not re.fullmatch(r"[A-Z][0-9]{2}", ident) or rank not in RANKS or row["acquisition"] not in ACQUISITION:
            raise ValueError(f"Invalid candidate {ident}")
        source_dir = row["local_dir"]
        local = bool(source_dir)
        if local != (row["acquisition"] != "reference-only"):
            raise ValueError(f"Acquisition status disagrees with source path for {ident}")
        if urlsplit(row["upstream_url"]).scheme not in ("https", "http"):
            raise ValueError(f"Invalid upstream URL for {ident}")
        readme = assets.joinpath(*safe_parts(row["local_readme"])) if local else None
        source = assets.joinpath(*safe_parts(source_dir)) if local else None
        section = ranks[ident]["类别"]
        if local:
            if not readme.is_relative_to(source) or readme not in source_files or not readme.stat().st_size:
                raise ValueError(f"Missing source README for {ident}")
            source_rel = PurePosixPath(source_dir)
            if not source_rel.name.startswith(ident + "-") or ASSETS not in source_rel.parts:
                raise ValueError(f"Unexpected source path for {ident}: {source_dir}")
            tail = source_rel.parts[source_rel.parts.index(ASSETS) + 1:-1]
            if not tail or section != tail[0]:
                raise ValueError(f"Source category disagrees with rank ledger for {ident}")
        else:
            tail = (section,) + ((STYLES[ident[0]],) if ident[0] in STYLES else ())
        dest = str(PurePosixPath(ASSETS, *tail, ident)) if local else ""
        answer[ident] = {
            **{name: row[name] for name in ("id", "area", "style", "title", "acquisition", "source_manifest",
                                               "declared_bytes", "upstream_url")},
            "rank": rank, "source_volume": source_files[readme][0] if local else "", "source_dir": source_dir,
            "detail": f"{DETAILS}/{ident}.html", "library_dir": dest,
            "local_readme": f"{dest}/{readme.relative_to(source).as_posix()}" if local else "",
            "reason": supplement.get(ident, {}).get("未补齐说明", ""), "section": section,
            "loose_files": 0, "expanded_files": 0, "archives": 0, "license_files": 0,
            "entry_1": "", "entry_2": "", "entry_3": "",
        }
    return answer


def file_kind(path):
    filename = path.name.casefold()
    ext = path.suffix.casefold()
    if mac_metadata(path):
        return "package-metadata"
    if "licenses" in (part.casefold() for part in path.parts) or re.match(
            r"^(licen[sc]e|copying|copyright|notice|ofl|legal)(?:[^a-z]|$)", filename):
        return "license"
    if re.match(r"^(readme|changelog|read ?me|credits|authors|attribution)(?:[^a-z]|$)", filename):
        return "documentation"
    if filename.startswith("sha256"):
        return "receipt"
    if ext in {".html", ".htm"}:
        return "html"
    if ext in MODEL_EXTS:
        return "model"
    if ext in IMAGE_EXTS:
        return "image"
    if ext in CODE_EXTS:
        return "code"
    if filename == "package.json":
        return "package"
    if archive_file(path):
        return "importable-archive"
    return "support"


class Library:
    def __init__(self, assets, output, input_index, browser_survey):
        self.assets = assets
        self.output = output
        self.input_index = input_index
        self.browser_survey = browser_survey
        self.source_files, self.outer_rows = volumes(assets)
        self.items = candidates(assets, input_index, self.source_files)
        self.files = []
        self.members = []
        self.sources = []
        self.archives = []
        self.reader = Archive()
        self.archive_counts = Counter()

    def run(self):
        folders = {
            self.assets / row["source_dir"]: row
            for row in self.items.values() if row["source_dir"]
        }
        for origin, (volume, zip_item) in self.source_files.items():
            source_path = origin.relative_to(self.assets).as_posix()
            row = next((folders[parent] for parent in origin.parents if parent in folders), None)
            ident = row["id"] if row else ""
            relative = PurePosixPath(source_path)
            volume_root = next(item["extracted_dir"] for item in self.outer_rows if item["volume"] == volume)
            volume_rel = PurePosixPath(source_path).relative_to(volume_root)
            if row:
                base = PurePosixPath(row["library_dir"])
                local = PurePosixPath(origin.relative_to(self.assets / row["source_dir"]).as_posix())
            elif volume_rel.parts[0] == SHARED and volume == "base-01":
                base = PurePosixPath(SHARED)
                local = volume_rel.relative_to(SHARED)
            else:
                base = PurePosixPath(DOCS, volume)
                local = volume_rel
            destination = base / local
            target = self.output / destination
            expand = archive_file(local)
            if expand or mac_metadata(relative):
                length, sha, crc = digest_file(origin)
            else:
                target.parent.mkdir(parents=True, exist_ok=True)
                with origin.open("rb") as inp, target.open("xb") as out:
                    length, sha, crc = digest_stream(inp, out)
                self.log_file(target, length, sha, ident, volume, source_path)
            if zip_item and (length, crc) != (zip_item.file_size, zip_item.CRC):
                raise ValueError(f"Volume member differs from original ZIP: {source_path}")
            archive_id = ""
            if expand:
                archive_id = self.expand(origin, base, local.name, ident, volume, source_path, length, sha)
            self.sources.append({
                "volume": volume, "source_path": source_path, "library_path": "" if expand or mac_metadata(relative) else str(destination),
                "disposition": "expanded" if expand else "desktop-metadata" if mac_metadata(relative) else "copied",
                "archive_id": archive_id, "bytes": length, "sha256": sha,
            })
        self.finish()

    def log_file(self, target, size, sha, ident, volume, source, archive_id="", member=""):
        self.files.append({
            "candidate_id": ident, "kind": file_kind(target.relative_to(self.output)), "library_path": target.relative_to(self.output).as_posix(),
            "bytes": size, "sha256": sha, "volume": volume, "source_path": source, "archive_id": archive_id, "member_path": member,
        })

    def expand(self, path, base, name, ident, volume, source, size, sha, parent="", parent_member="", depth=0):
        if depth > 15:
            raise ValueError(f"{source}: archive nesting exceeds 15 levels")
        key = str(base)
        self.archive_counts[key] += 1
        archive_id = f"{ident or ('shared' if key == SHARED else volume)}-{self.archive_counts[key]:03d}"
        target = base / EXPANDED / f"{archive_id}-{portable_part(name)}"
        root = self.output / target
        root.mkdir(parents=True, exist_ok=False)
        paths = MemberPaths()
        retained = path.relative_to(self.output).as_posix() if parent else ""
        record = dict.fromkeys(ARCHIVE_COLUMNS, "")
        record.update(archive_id=archive_id, candidate_id=ident, volume=volume, source_path=source,
                      parent_archive=parent, parent_member=parent_member, retained_path=retained,
                      expanded_dir=str(target), compressed_bytes=size, sha256=sha,
                      files=0, directories=0, bytes=0, path_changes=0)
        self.archives.append(record)
        print(f"Expanding {archive_id} {name}", flush=True)
        nested = []
        with self.reader.open(path) as handle:
            for ordinal, (member, ftype, expected, link) in enumerate(self.reader.entries(handle, path), 1):
                parts = safe_parts(member)
                if link or ftype not in {stat.S_IFREG, stat.S_IFDIR} or ftype == stat.S_IFREG and (not parts or expected < 0):
                    raise ValueError(f"{path} contains a non-regular member {member!r}")
                if len(parts) > 70:
                    raise ValueError(f"{path}: member nesting exceeds 70 levels")
                is_dir = ftype == stat.S_IFDIR
                relative = paths.directory(parts) if is_dir else paths.file(parts)
                destination = root / relative
                reason = ""
                if str(PurePosixPath(*parts)) != str(relative) or "\\" in member:
                    record["path_changes"] += 1
                    reason = "Normalized path separators or preserved a conflicting/platform-specific name"
                if is_dir:
                    destination.mkdir(parents=True, exist_ok=True)
                    length, digest = 0, ""
                    record["directories"] += 1
                else:
                    destination.parent.mkdir(parents=True, exist_ok=True)
                    if expected >= 64 << 20:
                        verify_space(destination.parent, expected)
                    length, digest = self.reader.write(handle, destination, f"{path} / {member}", expected)
                    self.log_file(destination, length, digest, ident, volume, source, archive_id, member)
                    record["files"] += 1
                    record["bytes"] += length
                    if archive_file(PurePosixPath(member)):
                        nested.append((destination, length, digest, member))
                self.members.append(dict(archive_id=archive_id, ordinal=ordinal, member_path=member,
                                         disposition="directory" if is_dir else "file",
                                         library_path=destination.relative_to(self.output).as_posix(),
                                         bytes=length, sha256=digest, note=reason))
        if not record["files"]:
            raise ValueError(f"{source}: package {name} contains no browsable files")
        for child, length, digest, member in nested:
            self.expand(child, base, child.name, ident, volume, source, length, digest, archive_id, member, depth + 1)
        return archive_id

    def finish(self):
        from library_output import finalize
        finalize(self)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)
    build = sub.add_parser("build", help="Build into a new directory beside the original volumes")
    build.add_argument("assets", type=Path)
    build.add_argument("--intake", type=Path, default=input_path("Assets.tsv", "../Assets.tsv"))
    build.add_argument("--browser-survey", type=Path,
                       default=input_path("Browser-survey.json", "../../visual-survey/browser-runs.json"))
    build.add_argument("--name", default=LIBRARY, help="Name of a new directory inside Assets")
    verify = sub.add_parser("verify", help="Read every indexed file and verify provenance and browse links")
    verify.add_argument("library", type=Path)
    verify.add_argument("--sources", action="store_true", help="Recheck source files and all ten outer ZIP hashes")
    args = parser.parse_args()
    if args.command == "verify":
        from library_output import verify_library
        print(json.dumps(verify_library(args.library.resolve(), args.sources), ensure_ascii=False, indent=2))
        return
    assets = args.assets.resolve()
    if args.name in {".", ".."} or "/" in args.name or "\\" in args.name or not args.name:
        parser.error("--name must be one new directory name")
    target = assets / args.name
    if target.exists() or target.is_symlink():
        raise FileExistsError(f"{target} already exists. Choose a new build name.")
    if not args.intake.is_file() or not args.browser_survey.is_file():
        parser.error("The intake TSV and browser-survey JSON must both exist")
    verify_space(assets)
    with tempfile.TemporaryDirectory(prefix=".jamforge-build-", dir=assets) as scratch:
        stage = Path(scratch) / args.name
        stage.mkdir()
        library = Library(assets, stage, args.intake.resolve(), args.browser_survey.resolve())
        library.run()
        from library_output import verify_library
        summary = verify_library(stage)
        if target.exists() or target.is_symlink():
            raise FileExistsError(target)
        stage.rename(target)
    print(f"Built {target}")
    print(json.dumps(summary, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    # The companion emitter imports constants and helpers from this entry point.
    sys.modules.setdefault("build_library", sys.modules[__name__])
    main()
