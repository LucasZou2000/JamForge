"""Serve the material library on loopback with the pack's Three.js runtime fallback."""
import argparse
import csv
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

class Preview(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".glb": "model/gltf-binary", ".gltf": "model/gltf+json"}

    def __init__(self, *args, root, original_folders, zip_names, **kwargs):
        self.root = root
        self.originals = root.parent
        self.original_folders = original_folders
        self.zip_names = zip_names
        super().__init__(*args, directory=str(root), **kwargs)

    def translate_path(self, path):
        root = self.root
        parsed = urlsplit(path)
        parts = tuple(part for part in unquote(parsed.path).split("/") if part)
        if any(part in {"..", "."} or "\\" in part or "\0" in part for part in parts):
            return str(root / ".invalid-path")
        if not parts:
            return str(root / "Index.html")
        candidate = root.joinpath(*parts).resolve()
        if candidate.is_relative_to(root) and candidate.exists():
            return str(candidate)
        if parts[:1] == ("素材",) and "source" in parts:
            tail = parts[parts.index("source") + 1:]
            if tail[:1] == ("build",) or tail[:2] in (("examples", "jsm"), ("examples", "main.css")):
                shared = root.joinpath("共享依赖", "three-r186", *tail).resolve()
                if shared.is_relative_to(root) and shared.exists():
                    return str(shared)
        if len(parts) == 1 and parts[0] in self.zip_names:
            original_zip = self.originals.parent / parts[0]
            if not original_zip.is_symlink():
                return str(original_zip)
        for folder in self.original_folders:
            if parts[:len(folder)] == folder:
                base = self.originals.joinpath(*folder).resolve()
                candidate = self.originals.joinpath(*parts).resolve()
                if base.is_relative_to(self.originals) and candidate.is_relative_to(base):
                    return str(candidate)
        return str(root / ".invalid-path")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("library", nargs="?", type=Path, default=Path(__file__).resolve().parent.parent)
    parser.add_argument("--port", default=8766, type=int)
    args = parser.parse_args()
    root = args.library.resolve()
    volume_index = root / "索引" / "Volumes.tsv"
    if not volume_index.is_file() or not (root / "Index.html").is_file():
        parser.error("Pass the root of a generated material library")
    with volume_index.open(encoding="utf-8", newline="") as manifest:
        volumes = list(csv.DictReader(manifest, delimiter="\t"))
    handler = partial(Preview, root=root,
                      original_folders=[tuple(Path(row["extracted_dir"]).parts) for row in volumes],
                      zip_names={row["zip"] for row in volumes})
    with ThreadingHTTPServer(("127.0.0.1", args.port), handler) as server:
        print(f"http://127.0.0.1:{server.server_port}/Index.html", flush=True)
        server.serve_forever()


if __name__ == "__main__":
    main()
