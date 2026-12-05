"""Exercise the search and export CLIs from a consumer's working directory."""

import importlib.util
import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from zipfile import ZipFile

GAMEDEVELOP = Path(__file__).resolve().parents[1]


def run(*command, cwd, check=True):
    return subprocess.run(command, cwd=cwd, check=check, text=True, capture_output=True)


class SearchTests(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.work = Path(temporary.name)
        self.library = self.work / "reference" / "visual-cases"
        self.library.mkdir(parents=True)
        source = GAMEDEVELOP / "visual-cases"
        for name in ("search.py", "catalog.json", "queries.json"):
            shutil.copyfile(source / name, self.library / name)
        shutil.copytree(source / "records", self.library / "records")

    def search(self, *args, check=True):
        return run(sys.executable, self.library / "search.py", *args, cwd=self.work, check=check)

    def test_delivered_query_opens_the_same_record_with_or_without_cache(self):
        cache = self.work / "cases.json"
        self.search("--build", cache)
        for query in ("走回去时地标被遮挡", "first person return trip wayfinding"):
            fresh = self.search(query).stdout
            self.assertEqual(self.search("--index", cache, query).stdout, fresh)
            record = self.work / fresh.splitlines()[1].strip()
            self.assertEqual(record, self.library / "records" / "camera-return-sightline.md")
            self.assertTrue(record.is_file())
        conflict = self.search("--area", "modeling", "camera-return-sightline", check=False)
        self.assertEqual((conflict.returncode, conflict.stdout.strip()), (1, "No matching case."))

    def test_cache_damage_and_catalog_edits_require_a_rebuild(self):
        cache = self.work / "cases.json"
        catalog = self.library / "catalog.json"
        original = catalog.read_bytes()
        conflict = self.search("--build", catalog, check=False)
        self.assertEqual(conflict.returncode, 2)
        self.assertEqual(catalog.read_bytes(), original)
        self.search("--build", cache)
        saved = json.loads(cache.read_text(encoding="utf-8"))
        saved["postings"] = {}
        cache.write_text(json.dumps(saved), encoding="utf-8")
        damaged = self.search("--index", cache, "landmark", check=False)
        self.assertEqual(damaged.returncode, 2)
        self.assertIn("Rebuild", damaged.stderr)
        self.search("--build", cache)
        catalog.write_text("[]", encoding="utf-8")
        stale = self.search("--index", cache, "landmark", check=False)
        self.assertEqual(stale.returncode, 2)
        self.assertIn("Rebuild", stale.stderr)
        self.search("--build", cache)
        for args in ([], ["--index", cache]):
            empty = self.search(*args, "landmark", check=False)
            self.assertEqual((empty.returncode, empty.stdout.strip()), (1, "No matching case."))


class ExportTests(unittest.TestCase):
    def test_case_library_links_use_its_own_gallery_and_preserve_camera_parameters(self):
        spec = importlib.util.spec_from_file_location("package_visuals", GAMEDEVELOP / "package_visuals.py")
        exporter = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(exporter)
        family_index = exporter.CASE_LIBRARY + "/" + exporter.SUNNY_FAMILY + "/Index.md"
        gallery = exporter.GAME_SOURCE + "/gallery.html"
        tree = {family_index: ("100644", "blob", ""), gallery: ("100644", "blob", "")}
        source = b"[Open tree](../../../examples/tidewatch/gallery.html?asset=mikan#piece)"
        result = exporter.relocate_links(source, exporter.CASE_LIBRARY, exporter.SUNNY_FAMILY + "/Index.md",
                                         "fixture", [exporter.CASE_LIBRARY, exporter.GAME_SOURCE], tree)
        self.assertEqual(result, b"[Open tree](source/gallery.html?asset=mikan#piece)")

    def test_a_failed_export_can_be_retried_from_the_selected_commit(self):
        with tempfile.TemporaryDirectory() as temporary:
            work = Path(temporary)
            repo = work / "repo"
            run("git", "init", "-q", repo, cwd=work)
            game = repo / "Gamedevelop"
            for source in ("skills/threejs-animation", "skills/threejs-asset-modeling",
                           "skills/threejs-world-composition", "examples/ochre-fold", "visual-cases"):
                directory = game / source
                directory.mkdir(parents=True)
                (directory / "Index.md").write_text("Committed content\n", encoding="utf-8")
            script = game / "package_visuals.py"
            shutil.copyfile(GAMEDEVELOP / script.name, script)
            destination = work / "packages"
            doc = game / "visual-cases" / "Index.md"

            def commit():
                run("git", "add", ".", cwd=repo)
                run("git", "-c", "user.name=Test", "-c", "user.email=test@example.invalid",
                    "-c", "core.hooksPath=unused-hooks", "commit", "--no-gpg-sign", "-qm", "fixture", cwd=repo)
                return run("git", "rev-parse", "HEAD", cwd=repo).stdout.strip()

            for target in ("records/missing.md", "./missing.png", "../skills/threejs-animation/missing.md"):
                doc.write_text(f"![missing]({target})\n", encoding="utf-8")
                revision = commit()
                failed = run(sys.executable, script, destination, revision, cwd=work, check=False)
                self.assertNotEqual(failed.returncode, 0)
                self.assertIn(target, failed.stderr)
                self.assertFalse(destination.exists())
                self.assertEqual(failed.stdout, "")

            proof = repo / "Docs" / "Decision notes.md"
            proof.parent.mkdir()
            proof.write_text("Evidence\n", encoding="utf-8")
            examples = ("[web](https://example.com/guide) [heading](#try) `[sample](absent)`\n"
                        "```md\n![sample](absent.png)\n```\n\n    [sample](absent.md)\n")
            doc.write_text("[sibling](../skills/threejs-animation/Index.md#try)\n"
                           "[animation]: ../skills/threejs-animation/Index.md\n"
                           "[proof](<../../Docs/Decision notes.md?raw=1#proof>)\n" + examples, encoding="utf-8")
            revision = commit()
            proof.unlink()
            doc.write_text("[different revision](./absent.md)\n", encoding="utf-8")
            commit()
            run(sys.executable, script, destination, revision, cwd=work)
            with ZipFile(destination / "visual-cases.zip") as archive:
                result = archive.read("visual-cases/Index.md").decode("utf-8")
            self.assertEqual(result, "[sibling](../threejs-animation/Index.md#try)\n"
                             "[animation]: ../threejs-animation/Index.md\n"
                             f"[proof](<https://github.com/LucasZou2000/JamForge/blob/{revision}/"
                             "Docs/Decision%20notes.md?raw=1#proof>)\n" + examples)
            again = run(sys.executable, script, destination, cwd=work, check=False)
            self.assertNotEqual(again.returncode, 0)
            self.assertIn("already exists", again.stderr)


if __name__ == "__main__":
    unittest.main()
