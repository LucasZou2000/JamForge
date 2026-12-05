"""Export the visual Skills, cases and scene from committed Git objects.

Usage: python3 Gamedevelop/package_visuals.py NEW_DIRECTORY [REVISION]
"""

import argparse
import hashlib
from pathlib import Path
import subprocess
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
SOURCES = [
    "Gamedevelop/skills/threejs-world-composition",
    "Gamedevelop/skills/threejs-asset-modeling",
    "Gamedevelop/skills/threejs-animation",
    "Gamedevelop/visual-cases",
    "Gamedevelop/examples/ochre-fold",
]


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path)
    parser.add_argument("revision", nargs="?", default="HEAD")
    args = parser.parse_args()
    revision = git("rev-parse", "--verify", "--end-of-options", args.revision + "^{commit}").decode().strip()
    files = {}
    for source in SOURCES:
        entries = git("ls-tree", "-r", "-z", revision + ":" + source).split(b"\0")
        files[source] = [entry.split(b"\t", 1) for entry in entries if entry]
    args.destination.mkdir(parents=True, exist_ok=False)
    for source, entries in files.items():
        name = Path(source).name
        output = args.destination / (name + ".zip")
        with ZipFile(output, "x") as archive:
            for header, relative in entries:
                mode, kind, blob = header.decode().split()
                if kind != "blob" or mode not in {"100644", "100755"}:
                    raise ValueError(f"Unexpected Git entry in {source}: {relative!r}")
                item = ZipInfo(name + "/" + relative.decode(), (1980, 1, 1, 0, 0, 0))
                item.create_system = 3
                item.external_attr = int(mode, 8) << 16
                archive.writestr(item, git("cat-file", "blob", blob), compress_type=ZIP_DEFLATED)
        print(f"{hashlib.sha256(output.read_bytes()).hexdigest()}  {output.name}")
    print("Revision", revision)


if __name__ == "__main__":
    main()
