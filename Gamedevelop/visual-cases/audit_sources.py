"""Verify the optional external research inputs against sources.json. Python 3.8+."""
import argparse
import csv
import hashlib
import json
import sys
import zipfile
from pathlib import Path


def sha(stream):
    value = hashlib.sha256()
    for chunk in iter(lambda: stream.read(1024 * 1024), b""):
        value.update(chunk)
    return value.hexdigest()


def digest_file(root, path):
    outer, _, member = path.partition("!")
    if member:
        with zipfile.ZipFile(root / outer) as archive, archive.open(member) as stream:
            return sha(stream)
    with (root / outer).open("rb") as stream:
        return sha(stream)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("intake", type=Path, help="JamForge's Assets.tsv from the scouting intake")
    parser.add_argument("assets", type=Path, help="root containing the split Downloads source packs")
    parser.add_argument("--trials", type=Path, help="optional MiniMax Gamedevelop/test directory")
    args = parser.parse_args()
    manifest = json.loads(Path(__file__).with_name("sources.json").read_text(encoding="utf-8"))
    with args.intake.open(encoding="utf-8") as src:
        locations = {r["id"]: args.assets / r["local_dir"] for r in csv.DictReader(src, delimiter="\t")}
    checks = [(locations.get(item["id"]), key, val) for item in manifest["intake"] for key, val in item["files"].items()]
    if args.trials:
        checks.extend((args.trials, key, val) for key, val in manifest["trial_files"].items())
    failed = 0
    for root, key, expected in checks:
        try:
            if root is None or digest_file(root, key) != expected:
                raise ValueError("digest or intake entry differs")
        except (OSError, KeyError, ValueError, zipfile.BadZipFile) as error:
            failed += 1
            print(key, error, sep=" | ", file=sys.stderr)
    print(f"{len(checks)} pinned files or ZIP members checked, {failed} failures")
    return int(bool(failed))


if __name__ == "__main__":
    sys.exit(main())
