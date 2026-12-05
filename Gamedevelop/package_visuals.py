"""Export the visual Skills, cases and scene from committed Git objects.

Usage: python3 Gamedevelop/package_visuals.py NEW_DIRECTORY [REVISION]
"""

import argparse
import hashlib
import os
import posixpath
import re
import subprocess
import tempfile
from pathlib import Path
from urllib.parse import quote, unquote, urlsplit
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
SOURCES = [
    "Gamedevelop/skills/threejs-world-composition",
    "Gamedevelop/skills/threejs-asset-modeling",
    "Gamedevelop/skills/threejs-animation",
    "Gamedevelop/visual-cases",
    "Gamedevelop/examples/ochre-fold",
]
OPTIONAL_SOURCES = [
    "Gamedevelop/skills/threejs-render-profiling",
    "Gamedevelop/skills/threejs-character-sculpting",
    "Gamedevelop/examples/tidewatch",
    "Gamedevelop/skills/threejs-stylized-rendering",
    "Gamedevelop/skills/illustrated-game-ui",
    "Gamedevelop/examples/hanashio",
]
CASE_LIBRARY = "Gamedevelop/visual-cases"
SUNNY_FAMILY = "styles/japanese-sunny"
GAME_SOURCE = "Gamedevelop/examples/tidewatch"
# The gallery imports the same editable files as the game. Ship them inside the
# standalone library too, without keeping a second set of model sources in Git.
GALLERY_FILES = (
    "gallery.html", "gallery.css", "gallery.js", "gallery-review.mjs", "offline.mjs",
    "sunny-market.js", "sunny-flora.js", "sunny-post.js", "sunny-light.js", "world-art.js",
    "package.json", "package-lock.json",
)
PORTRAIT_FILES = (
    "portrait/index.html", "portrait/portrait.css", "portrait/portrait.js", "portrait/face-shadow.js",
    "portrait/apprentice/index.html", "portrait/apprentice/apprentice.css",
    "portrait/apprentice/viewer.js", "portrait/apprentice/apprentice.js", "portrait/apprentice/garment-fit.js",
    "portrait/apprentice/fit.test.js", "portrait/review.mjs", "actors.js", "actor-courier.js", "actor-humanoid.js", "actor-beast.js", "actor-mesh.js",
)
HAND_STUDY_FILES = ("prototype-hand.js", "portrait/apprentice/hand-study.mjs")


def family_files(tree):
    gallery = GALLERY_FILES
    if posixpath.join(GAME_SOURCE, "sunny-wharf.js") in tree:
        gallery += ("sunny-wharf.js",)
    if posixpath.join(GAME_SOURCE, "portrait/index.html") in tree:
        hands = HAND_STUDY_FILES if posixpath.join(GAME_SOURCE, "prototype-hand.js") in tree else ()
        return gallery + PORTRAIT_FILES + hands
    return gallery


LINK_OR_CODE = re.compile(
    r"""
      ^[ ]{0,3} (?P<fence>(?P<marker>[`~])(?P=marker){2,}) [^\n]*\n
      .*? (?: ^[ ]{0,3} (?P=fence)(?P=marker)* [ \t]*\r?$ | \Z )  # fenced block
    | ^(?:[ ]{4}|\t) [^\n]*                                         # indented code
    | (?<!`) (?P<ticks>`+) (?!`) .*? (?<!`) (?P=ticks) (?!`)        # code span
    | (?P<opening> (?<!\\)\]\( | ^[ ]{0,3}\[(?!\^)[^\]\n]+\]:[ \t]* )
      (?P<destination> <[^>\n]+> | (?: [^()\s] | \([^()\n]*\) )+ ) (?=[)\s]|$)
    """,
    re.VERBOSE | re.MULTILINE | re.DOTALL,
)


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT)


def read_tree(revision):
    tree = {}
    for entry in git("ls-tree", "-r", "-t", "-z", revision).split(b"\0"):
        if entry:
            header, path = entry.split(b"\t", 1)
            tree[path.decode("utf-8", "surrogateescape")] = header.decode("ascii").split()
    return tree


def relocate_links(content, source, relative, revision, exported, tree):
    """Map cross-package Markdown links to sibling exports and pin repository-only evidence."""
    if not relative.endswith(".md"):
        return content
    origin = posixpath.join(source, posixpath.dirname(relative))
    packaged_origin = posixpath.join(posixpath.basename(source), posixpath.dirname(relative))

    def relocate(match):
        destination = match.group("destination")
        if destination is None:
            return match.group(0)
        angled = destination.startswith("<")
        href = destination[1:-1] if angled else destination
        url = urlsplit(href)
        if url.scheme or url.netloc or not url.path or url.path.startswith("/"):
            return match.group(0)
        target = posixpath.normpath(posixpath.join(origin, unquote(url.path)))
        if target not in tree:
            raise ValueError(f"{source}/{relative} links to {href!r}, missing at {revision}")
        if (source == CASE_LIBRARY
                and posixpath.join(CASE_LIBRARY, SUNNY_FAMILY, "Index.md") in tree
                and posixpath.relpath(target, GAME_SOURCE) in family_files(tree)):
            gallery_target = posixpath.join(posixpath.basename(source), SUNNY_FAMILY, "source", posixpath.relpath(target, GAME_SOURCE))
            link = quote(posixpath.relpath(gallery_target, packaged_origin))
        else:
            for directory in exported:
                if target == directory or target.startswith(directory + "/"):
                    if directory == source:
                        return match.group(0)
                    packaged_target = posixpath.join(posixpath.basename(directory), posixpath.relpath(target, directory))
                    link = quote(posixpath.relpath(packaged_target, packaged_origin))
                    break
            else:
                page = "tree" if tree[target][1] == "tree" else "blob"
                link = f"https://github.com/LucasZou2000/JamForge/{page}/{revision}/{quote(target)}"
        href = link + href[len(url.path):]
        if angled:
            href = f"<{href}>"
        return match.group("opening") + href

    return LINK_OR_CODE.sub(relocate, content.decode()).encode()


def write_package(output, source, revision, sources, tree):
    if source not in tree or tree[source][1] != "tree":
        raise ValueError(f"Missing package source at {revision}: {source}")
    prefix = source + "/"
    with ZipFile(output, "x") as archive:
        for path, (mode, kind, blob) in tree.items():
            if kind == "tree" or not path.startswith(prefix):
                continue
            if kind != "blob" or mode not in {"100644", "100755"}:
                raise ValueError(f"Unexpected Git entry in {source}: {path}")
            relative = path[len(prefix):]
            item = ZipInfo(output.stem + "/" + relative, (1980, 1, 1, 0, 0, 0))
            item.create_system = 3
            item.external_attr = int(mode, 8) << 16
            content = relocate_links(git("cat-file", "blob", blob), source, relative, revision, sources, tree)
            archive.writestr(item, content, compress_type=ZIP_DEFLATED)

        if source == CASE_LIBRARY and posixpath.join(source, SUNNY_FAMILY, "Index.md") in tree:
            for filename in family_files(tree):
                path = posixpath.join(GAME_SOURCE, filename)
                if path not in tree or tree[path][1] != "blob":
                    raise ValueError(f"Missing sunny gallery source at {revision}: {path}")
                destination = posixpath.join(posixpath.basename(source), SUNNY_FAMILY, "source", filename)
                item = ZipInfo(destination)
                item.external_attr = 0o100644 << 16
                archive.writestr(item, git("cat-file", "blob", tree[path][2]), compress_type=ZIP_DEFLATED)


def export_packages(destination, revision):
    if os.path.lexists(destination):
        raise FileExistsError(f"Destination already exists: {destination}")
    tree = read_tree(revision)
    sources = list(SOURCES)
    sources.extend(source for source in OPTIONAL_SOURCES if source in tree)
    destination.parent.mkdir(parents=True, exist_ok=True)
    checksums = []
    with tempfile.TemporaryDirectory(dir=destination.parent) as temporary:
        staging = Path(temporary) / "packages"
        staging.mkdir()
        for source in sources:
            output = staging / (posixpath.basename(source) + ".zip")
            write_package(output, source, revision, sources, tree)
            checksums.append((hashlib.sha256(output.read_bytes()).hexdigest(), output.name))
        if os.path.lexists(destination):
            raise FileExistsError(f"Destination already exists: {destination}")
        staging.rename(destination)
    return checksums


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path)
    parser.add_argument("revision", nargs="?", default="HEAD")
    args = parser.parse_args()
    try:
        revision = git("rev-parse", "--verify", "--end-of-options", args.revision + "^{commit}").decode().strip()
        checksums = export_packages(args.destination, revision)
    except (OSError, ValueError, subprocess.CalledProcessError) as issue:
        parser.exit(1, f"{parser.prog}: {issue}\n")
    for digest, name in checksums:
        print(f"{digest}  {name}")
    print("Revision", revision)


if __name__ == "__main__":
    main()
