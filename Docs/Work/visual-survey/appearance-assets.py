"""Measure the external appearance samples and replay the model packing comparison."""
import argparse
import csv
import hashlib
import io
import json
import struct
import subprocess
import tarfile
import tempfile
import urllib.request
import zipfile
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent


def read_payload(folder, sample):
    path = folder / sample["local_file_or_upstream_permalink"]
    member = sample["archive_member"]
    if not member:
        return path.read_bytes()
    if path.suffix == ".zip":
        with zipfile.ZipFile(path) as archive:
            return archive.read(member)
    with tarfile.open(path) as archive:
        return archive.extractfile(member).read()


def roughness_range(image):
    hist = image.convert("L").histogram()
    total = sum(hist)
    cumulative = 0
    points = []
    for value, count in enumerate(hist):
        cumulative += count
        while len(points) < 3 and cumulative >= total * (0.05, 0.5, 0.95)[len(points)]:
            points.append(value)
    return points


def surface(folder, sample):
    candidate = sample["id"]
    if candidate == "M01":
        color_file = next((folder / "files/textures").glob("*_diff_*.jpg"))
        with Image.open(color_file) as image:
            return {"colorSize": image.size, "model": "sphere_gltf"}
    if candidate == "M03":
        with Image.open(io.BytesIO(read_payload(folder, sample))) as image:
            return {"colorSize": image.size, "alphaRange": image.getchannel("A").getextrema()}
    with zipfile.ZipFile(folder / sample["local_file_or_upstream_permalink"]) as archive:
        name = sample["archive_member"]
        with Image.open(io.BytesIO(archive.read(name))) as image:
            item = {"colorSize": image.size}
        if candidate == "M04":
            item["swatchCount"] = sum(n.startswith("PNG/") and n.endswith(".png") for n in archive.namelist())
            return item
        rough = name.replace("_Color.jpg", "_Roughness.jpg")
        with Image.open(io.BytesIO(archive.read(rough))) as image:
            item["roughnessP05P50P95"] = roughness_range(image)
        maps = [n for n in archive.namelist() if "_1K-JPG_" in n and n.endswith(".jpg")]
        item["channels"] = [Path(n).stem.split("_")[-1] for n in sorted(maps)]
        if candidate == "M08":
            with Image.open(io.BytesIO(archive.read(name.replace("_Color.jpg", "_Metalness.jpg")))) as image:
                item["metalnessRange"] = image.getextrema()
        if candidate == "M13":
            with Image.open(io.BytesIO(archive.read(name.replace("_Color.jpg", "_Opacity.jpg")))) as image:
                item["opacityPixelsBelow128"] = sum(image.convert("L").histogram()[:128])
        return item


def model_stats(path):
    data = path.read_bytes()
    json_size = struct.unpack_from("<I", data, 12)[0]
    root = json.loads(data[20:20 + json_size])
    meshes = root["meshes"]
    triangles = sum(root["accessors"][primitive["indices"]]["count"] // 3
                    for mesh in meshes for primitive in mesh["primitives"])
    nodes = root["nodes"]
    def descendant_meshes(index):
        node = nodes[index]
        meshes = [node["mesh"]] if "mesh" in node else []
        for child in node.get("children", []):
            meshes.extend(descendant_meshes(child))
        return meshes

    named_meshes = {node["name"]: sorted(descendant_meshes(i)) for i, node in enumerate(nodes) if node.get("name")}
    scene = root["scenes"][root.get("scene", 0)]
    return {"glbBytes": len(data), "sha256": hashlib.sha256(data).hexdigest(),
            "sceneName": scene.get("name"), "reachableMeshIdsByNamedNode": named_meshes,
            "meshCount": len(meshes), "nodeCount": len(root["nodes"]), "triangles": triangles,
            "namedNodes": [n["name"] for n in root["nodes"] if n.get("name")],
            "images": [im.get("uri", "embedded") for im in root.get("images", [])]}


def pack_car(folders, samples):
    def run(args):
        subprocess.run(args, check=True, stdout=subprocess.DEVNULL)
    with tempfile.TemporaryDirectory() as temp:
        base = Path(temp)
        with zipfile.ZipFile(folders["F05"] / samples["F05"]["local_file_or_upstream_permalink"]) as archive:
            sources = base / "sources"
            for entry in archive.namelist():
                if Path(entry).is_absolute() or ".." in Path(entry).parts:
                    raise ValueError(f"Invalid archive path {entry}")
            archive.extractall(sources)
        project = next(sources.glob("*/CMakeLists.txt")).parent
        build = base / "build"
        run(["cmake", "-S", project, "-B", build, "-DMESHOPT_BUILD_GLTFPACK=ON", "-DCMAKE_BUILD_TYPE=Release"])
        run(["cmake", "--build", build, "--target", "gltfpack", "--parallel", "4"])
        binary = build / "gltfpack"
        car = samples["R08"]
        with zipfile.ZipFile(folders["R08"] / car["local_file_or_upstream_permalink"]) as archive:
            member = Path(car["archive_member"])
            src = base / "car.glb"
            src.write_bytes(archive.read(member.as_posix()))
            texture = base / "Textures" / "colormap.png"
            texture.parent.mkdir()
            texture.write_bytes(archive.read((member.parent / "Textures/colormap.png").as_posix()))
        result = {"input": model_stats(src), "externalImageBytes": texture.stat().st_size}
        for name, flags in [("default", []), ("keepNamed", ["-kn"])]:
            destination = base / (name + ".glb")
            run([binary, "-i", src, "-o", destination, *flags])
            result[name] = model_stats(destination)
        assert result["input"]["namedNodes"] == result["keepNamed"]["namedNodes"]
        assert len(result["default"]["namedNodes"]) == 0
        wanted = result["input"]["reachableMeshIdsByNamedNode"]
        actual = result["keepNamed"]["reachableMeshIdsByNamedNode"]
        assert actual == wanted
        wheels = [meshes for name, meshes in actual.items() if name.startswith("wheel-")]
        assert len(wheels) == 4 and all(len(meshes) == 1 for meshes in wheels)
        assert len({meshes[0] for meshes in wheels}) == 4
        assert result["input"]["triangles"] == result["default"]["triangles"] == result["keepNamed"]["triangles"]
        return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("assets", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--verify-upstream", action="store_true", help="Also verify the 15 publisher sources.")
    args = parser.parse_args()
    if args.output.exists():
        parser.error("Choose a new output path.")
    with (HERE / "../visual-asset-scouting/Assets.tsv").open() as f:
        folders = {r["id"]: args.assets / r["local_dir"] for r in csv.DictReader(f, delimiter="\t") if r["local_dir"]}
    with (HERE / "appearance-sources.tsv").open() as f:
        samples = {r["id"]: r for r in csv.DictReader(f, delimiter="\t")}
    verified = []
    materials = {}
    for candidate, sample in samples.items():
        if candidate in folders:
            data = read_payload(folders[candidate], sample)
        elif args.verify_upstream:
            with urllib.request.urlopen(sample["local_file_or_upstream_permalink"], timeout=30) as response:
                data = response.read()
        else:
            continue
        if len(data) != int(sample["bytes_inspected"]) or hashlib.sha256(data).hexdigest() != sample["sha256_inspected"]:
            raise ValueError(f"Source changed for {candidate}")
        verified.append(candidate)
        if candidate.startswith("M") and candidate != "M05":
            materials[candidate] = surface(folders[candidate], sample)
    report = {"verifiedIDs": verified, "materials": materials, "packing": pack_car(folders, samples)}
    with args.output.open("x") as f:
        json.dump(report, f, indent=2)
        f.write("\n")


if __name__ == "__main__":
    main()
