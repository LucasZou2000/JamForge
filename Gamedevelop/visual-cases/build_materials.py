"""Generate the portable BM25 material catalog from the JamForge intake and surveys."""
import argparse
import csv
import io
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
CATALOG = ROOT / "materials.tsv"
REPORTS = ("environments", "appearance", "interaction")
ROW = re.compile(r"^\| ([A-Z]\d{2})(?: · [^|]+)? \|")
FIELDS = (
    "id", "area", "style", "title", "rank", "acquisition",
    "observation", "handoff", "report", "line", "upstream_url",
)


def tsv(path):
    with path.open(encoding="utf-8", newline="") as stream:
        return list(csv.DictReader(stream, delimiter="\t"))


def catalog(repo):
    intake = tsv(repo / "Docs/Work/visual-asset-scouting/Assets.tsv")
    path = Path("Docs/Work/visual-survey")
    interaction = {row["id"]: row["intake_rank"] for row in tsv(repo / path / "interaction-evidence.tsv")}
    notes = {}
    for name in REPORTS:
        report = path / (name + ".md")
        for number, line in enumerate((repo / report).read_text(encoding="utf-8").splitlines(), 1):
            found = ROW.match(line)
            if not found:
                continue
            item = found[1]
            cells = [cell.strip() for cell in re.split(r"(?<!\\)\|", line)[1:-1]]
            if name == "interaction":
                rank = interaction[item]
            else:
                rank_cell = cells[1] if name == "environments" else cells[2]
                rank = rank_cell.split(" ·")[0].casefold()
            if rank == "alternate":
                rank = "backup"
            if item in notes or rank not in {"primary", "backup", "expansion"}:
                raise ValueError(f"Invalid survey entry at {report}:{number}: {item}, {rank}")
            notes[item] = dict(rank=rank, report=report.as_posix(), line=number,
                               observation=cells[-2], handoff=cells[-1])
    ids = {row["id"] for row in intake}
    if len(ids) != len(intake) or notes.keys() != ids:
        raise ValueError(f"Intake and survey differ: {sorted(ids ^ notes.keys())}")

    output = io.StringIO(newline="")
    writer = csv.DictWriter(output, FIELDS, delimiter="\t", lineterminator="\n", extrasaction="ignore")
    writer.writeheader()
    for row in intake:
        writer.writerow({**row, **notes[row["id"]]})
    return output.getvalue().encode("utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo", type=Path, default=ROOT.parents[1], help="JamForge checkout")
    parser.add_argument("--check", action="store_true", help="compare with the checked-in catalog")
    args = parser.parse_args()
    try:
        data = catalog(args.repo)
        if args.check:
            if CATALOG.read_bytes() != data:
                parser.error("The portable catalog is out of date. Run build_materials.py in the checkout.")
        else:
            CATALOG.write_bytes(data)
    except (OSError, ValueError) as issue:
        parser.error(str(issue))
    print(f"{len(data.splitlines()) - 1} material records")


if __name__ == "__main__":
    main()
