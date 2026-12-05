"""Inspect selected external intake members without extracting or executing them."""

import argparse
import base64
import csv
import hashlib
import json
import posixpath
import struct
import sys
from collections import Counter
from contextlib import contextmanager
from pathlib import Path
from urllib.parse import unquote
from zipfile import ZipFile


INDEX = Path(__file__).resolve().parents[1] / "visual-asset-scouting" / "Assets.tsv"
# Each suffix resolves to exactly one original. Source markers locate relevant code.
SAMPLES = {
    "B01": ["wall-doorway-square.glb"],
    "B02": ["Wall_Plaster_Door_Flat.gltf"],
    "B03": ["wall_doorway.glb", "floor_tile_small.gltf.glb"],
    "B04": ["corridor.glb"], "B06": ["Door_Frame_SquareTall.gltf"],
    "B07": ["bridge-draw.glb"], "B08": ["door-double-half.glb"],
    "B09": ["kitchenCabinetDrawer.glb"], "B10": ["building-type-a.glb"],
    "B11": ["building-a.glb", "low-detail-building-a.glb"],
    "B12": ["boat-row-small.glb"], "B13": ["corridor.glb"],
    "B15": ["Floor_2x2.gltf", "Floor_4x4.gltf"], "B16": ["bridge_roofed.gltf.glb"],
    "B17": ["astra/max/source/scene/chassis.js"], "B18": ["astra/xhigh/source/art.js"],
    "P02": ["boat-row-small.glb", "boat-row-large.glb"],
    "P04": ["LatheGeometry.js"], "P05": ["Workbench_Drawers.gltf"], "P06": ["Boat-Quaternius.glb"],
    "P07": ["boulder_01_1k.gltf"], "P08": ["coast_rocks_05_1k.gltf"], "P09": ["rock_07_1k.gltf"],
    "P10": ["ceramic_vase_01_1k.gltf"], "P11": ["jug_01_1k.gltf"],
    "P12": ["planter_pot_clay_1k.gltf"], "P13": ["metal_jug_1k.gltf"],
    "P14": ["apple-half.glb"], "P15": ["Wood_Planks_Stack_Large.gltf"],
    "P16": ["webgl_geometry_extrude_shapes.html"],
    "H01": ["Knight.glb"], "H02": ["Superhero_Male_FullBody.gltf"], "H03": ["character-knight.glb"],
    "H04": ["spritesheets/body/bodies/zombie/walk/zombie.png", "sheet_definitions/body/body.json"],
    "H05": ["Actor/Character/Boy/SpriteSheet.png", "Actor/Character/Boy/Faceset.png"],
    "H06": ["Skeleton_Warrior.glb"], "H11": ["Male_Peasant_Body.gltf"],
    "H13": ["character-a.glb"], "H14": ["Model/characterMedium.fbx", "Animations/idle.fbx", "Skins/humanMaleA.png"],
    "H15": ["character-medium.glb", "idle.glb"],
    "T01": ["bridge_center_wood.glb", "bridge_side_wood.glb"],
    "T02": ["grass.glb"], "T03": ["src/scatter.js"], "T05": ["webgl_interactive_voxelpainter.html"],
    "T06": ["road-straight.glb"], "T07": ["roadTile_075.gltf", "roadTile_001.gltf"], "T08": ["railroad-straight-hill-beginning.glb"],
    "T09": ["block-grass-corner-overhang.glb"], "T10": ["CommonTree_1.gltf"],
    "T12": ["Tree_1_A_Color1.gltf"], "T13": ["hex_grass.gltf"], "T14": ["modular_wooden_pier_1k.gltf"],
    "T15": ["webgl_geometry_terrain.html"],
    "I01": ["index.html"], "I03": ["src/world/Heightfield.ts"], "I04": ["src/terrain/grid.ts"],
    "I05": ["src/physics.ts"], "I06": ["src/world/bridges.js"], "I07": ["src/world/path.js"],
    "I08": ["game/game.js"], "I09": ["src/world/layout.js", "src/world/colliders.js"], "I10": ["index.html"],
    "I11": ["geometry/house-kit-openings.js"], "I12": ["src/world/roadgraph.js"],
    "I16": ["astra/max/source/scene/causeways.js"], "I17": ["astra/xhigh/source/harbor-passage.js"],
}
MARKERS = {
    "chassis.js": ["legStations[s] ="], "art.js": ["function board(s)", "function mapArt(s)"],
    "LatheGeometry.js": ["const phi =", "indices.push( a, b, d )"],
    "webgl_geometry_extrude_shapes.html": ["steps: 100", "steps: 200", "bevelSize: 4"],
    "body.json": ['"credits"', '"walk"'],
    "scatter.js": ["faceNormal.angleTo(up)", "new THREE.InstancedMesh"],
    "webgl_interactive_voxelpainter.html": ["rollOverMesh.position.divideScalar", "voxel.position.divideScalar"],
    "webgl_geometry_terrain.html": ["new THREE.PlaneGeometry", "window.Math.random ="],
    "I01": ["function heightAt(", "const groundY = heightAt("],
    "Heightfield.ts": ["mask0.bin.gz", "private maskAt("], "grid.ts": ["GRID_N = 192", "GRID_PAD = 6"],
    "physics.ts": ["function floorAt(", "function stepPlayer("], "bridges.js": ["const plankCount", "new THREE.TubeGeometry"],
    "path.js": ["PATH_END_Z", "widthAt(t)"], "game.js": ["stepsPerSecond: 60", "lastWin = {"],
    "layout.js": ["WORLD_HALF =", "CAUSEWAYS ="], "colliders.js": ["c.enabled &&", "const push = r - d"],
    "I10": ["new THREE.FogExp2", "let seed = 1337"],
    "house-kit-openings.js": ["function litAt(", "function kitDoor("],
    "roadgraph.js": ["addEdge(a, b", "const lanes = opts.lanes"],
    "causeways.js": ["function spanFrame(", "const curve=t=>"],
    "harbor-passage.js": ["const passageKeys=", "angle:interpolate(3)", "speed>.085"],
}


@contextmanager
def open_payload(root, row):
    directory = root / row["local_dir"]
    archives = list(directory.rglob("*.zip"))
    if archives:
        if len(archives) != 1:
            raise ValueError(f"Expected one archive under {directory}, found {archives}")
        with ZipFile(archives[0]) as archive:
            names = {n for n in archive.namelist() if not n.endswith("/") and not n.startswith("__MACOSX/")}
            yield str(archives[0].relative_to(directory)), names, archive.read
    else:
        names = {p.relative_to(directory).as_posix() for p in directory.rglob("*") if p.is_file()}
        yield "", names, lambda name: (directory / name).read_bytes()


def resolve(names, suffix):
    matches = [n for n in names if n == suffix or n.endswith("/" + suffix)]
    if len(matches) != 1:
        raise ValueError(f"{suffix} resolved to {matches}")
    return matches[0]


def parse_gltf(data):
    if data[:4] != b"glTF":
        return json.loads(data), None
    _, version, size = struct.unpack_from("<4sII", data)
    length, kind = struct.unpack_from("<I4s", data, 12)
    if version != 2 or size != len(data) or kind != b"JSON":
        raise ValueError("Invalid GLB header")
    end = 20 + length
    return json.loads(data[20:end]), data[end + 8:] if end < size else None


def external_path(name, uri):
    return posixpath.normpath(posixpath.join(posixpath.dirname(name), unquote(uri)))


def image_size(data):
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return struct.unpack_from(">II", data, 16)
    if data.startswith(b"\xff\xd8"):
        cursor = 2
        while cursor < len(data) and data[cursor] == 0xff:
            while data[cursor] == 0xff:
                cursor += 1
            marker = data[cursor]
            cursor += 1
            length = struct.unpack_from(">H", data, cursor)[0]
            if marker in (0xc0, 0xc1, 0xc2):
                height, width = struct.unpack_from(">HH", data, cursor+3)
                return width, height
            cursor += length
    return None


def gltf_facts(g, name, names, read):
    primitives = [p for mesh in g.get("meshes", []) for p in mesh["primitives"]]
    triangles = 0
    for p in primitives:
        if p.get("mode", 4) != 4:
            raise ValueError(f"Unexpected primitive mode in {name}")
        index = p.get("indices", p["attributes"]["POSITION"])
        count = g["accessors"][index]["count"]
        if count % 3:
            raise ValueError(f"Invalid triangle count in {name}")
        triangles += count // 3
    uris = [a["uri"] for kind in ("images", "buffers") for a in g.get(kind, [])
            if "uri" in a and not a["uri"].startswith("data:")]
    missing = sorted({u for u in uris if external_path(name, u) not in names})
    dimensions = set()
    for image in g.get("images", []):
        uri = image.get("uri")
        if uri and not uri.startswith("data:") and external_path(name, uri) in names:
            size = image_size(read(external_path(name, uri)))
            if size:
                dimensions.add(size)
    clips = g.get("animations", [])
    return dict(meshes=len(g.get("meshes", [])), primitives=len(primitives), triangles=triangles,
                materials=len(g.get("materials", [])), images=len(g.get("images", [])),
                external=len(uris), missing=missing, external_image_sizes=sorted(dimensions),
                material_names=[m.get("name") for m in g.get("materials", [])],
                alpha_modes=[m.get("alphaMode", "OPAQUE") for m in g.get("materials", [])],
                occlusion_slots=sum("occlusionTexture" in m for m in g.get("materials", [])),
                mesh_nodes=[n.get("name") for n in g.get("nodes", []) if "mesh" in n][:16],
                skin_joints=[len(s["joints"]) for s in g.get("skins", [])],
                clips=len(clips), sample_clips=[a.get("name") for a in clips[:3]])


def inventory(root, rows):
    out = csv.writer(sys.stdout, delimiter="\t", lineterminator="\n", quoting=csv.QUOTE_MINIMAL)
    out.writerow(["id", "archive", "member_or_file", "sha256_of_member", "facts"])
    expected = {r["id"] for r in rows.values() if r["id"][0] in "BPHIT" and r["acquisition"] == "original-file"}
    if expected != set(SAMPLES):
        raise ValueError(f"Samples differ from local intake by {expected ^ set(SAMPLES)}")
    for cid, suffixes in SAMPLES.items():
        with open_payload(root, rows[cid]) as (archive, names, read):
            extensions = Counter(Path(n).suffix.lower() for n in names)
            for suffix in suffixes:
                name = resolve(names, suffix)
                data = read(name)
                ext = Path(name).suffix.lower()
                if ext in (".glb", ".gltf"):
                    g, _ = parse_gltf(data)
                    facts = gltf_facts(g, name, names, read)
                    facts["pack_gltf_files"] = extensions[".gltf"] + extensions[".glb"]
                elif ext == ".png":
                    if data[:8] != b"\x89PNG\r\n\x1a\n":
                        raise ValueError(name)
                    facts = dict(dimensions=struct.unpack_from(">II", data, 16))
                elif ext == ".fbx":
                    if not data.startswith(b"Kaydara FBX Binary"):
                        raise ValueError(name)
                    facts = dict(binary_fbx_version=struct.unpack_from("<I", data, 23)[0], bytes=len(data))
                else:
                    lines = data.decode("utf-8-sig").splitlines()
                    marks = MARKERS.get(cid, MARKERS.get(Path(name).name))
                    hits = {m: next(i for i, line in enumerate(lines, 1) if m in line) for m in marks}
                    facts = dict(lines=len(lines), markers=hits)
                out.writerow([cid, archive, name, hashlib.sha256(data).hexdigest(),
                              json.dumps(facts, separators=(",", ":"), ensure_ascii=False)])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("asset_root", type=Path, help="Directory containing the external intake packs")
    parser.add_argument("--compare", action="store_true", help="Run geometry and animation comparisons (NumPy)")
    args = parser.parse_args()
    with INDEX.open(encoding="utf-8", newline="") as handle:
        rows = {r["id"]: r for r in csv.DictReader(handle, delimiter="\t")}
    if args.compare:
        compare(args.asset_root, rows)
    else:
        inventory(args.asset_root, rows)


def read_model(root, row, suffix):
    with open_payload(root, row) as (_, names, read):
        name = resolve(names, suffix)
        g, chunk = parse_gltf(read(name))
        buffers = []
        for entry in g["buffers"]:
            uri = entry.get("uri")
            if uri is None:
                data = chunk
            elif uri.startswith("data:"):
                data = base64.b64decode(uri.split(",", 1)[1], validate=True)
            else:
                data = read(external_path(name, uri))
            if data is None or len(data) < entry["byteLength"]:
                raise ValueError(f"Incomplete buffer for {suffix}")
            buffers.append(data)
        return g, buffers


def accessor(g, buffers, index):
    import numpy as np
    item = g["accessors"][index]
    if "sparse" in item:
        raise ValueError("Comparison expects dense accessors")
    view = g["bufferViews"][item["bufferView"]]
    dtype = np.dtype({5121: "u1", 5123: "<u2", 5125: "<u4", 5126: "<f4"}[item["componentType"]])
    width = {"SCALAR": 1, "VEC3": 3, "VEC4": 4, "MAT4": 16}[item["type"]]
    offset = view.get("byteOffset", 0) + item.get("byteOffset", 0)
    stride = view.get("byteStride", width * dtype.itemsize)
    return np.ndarray((item["count"], width), dtype=dtype, buffer=buffers[view["buffer"]],
                      offset=offset, strides=(stride, dtype.itemsize))


def node_matrix(node):
    import numpy as np
    if "matrix" in node:
        return np.array(node["matrix"]).reshape((4, 4), order="F")
    x, y, z, w = node.get("rotation", (0, 0, 0, 1))
    rot = np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)],
                    [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)],
                    [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]])
    matrix = np.eye(4)
    matrix[:3, :3] = rot @ np.diag(node.get("scale", (1, 1, 1)))
    matrix[:3, 3] = node.get("translation", (0, 0, 0))
    return matrix


def scene_points(g, buffers):
    """Original static geometry in the default scene, including every instance transform."""
    import numpy as np
    parts = []

    def walk(index, parent):
        node = g["nodes"][index]
        world = parent @ node_matrix(node)
        if "skin" in node:
            raise ValueError("A posed mesh needs a skinning pass")
        if "mesh" in node:
            for p in g["meshes"][node["mesh"]]["primitives"]:
                if "targets" in p:
                    raise ValueError("Expected a static mesh")
                points = accessor(g, buffers, p["attributes"]["POSITION"])
                if "indices" in p:
                    points = points[accessor(g, buffers, p["indices"]).ravel()]
                parts.append(points @ world[:3, :3].T + world[:3, 3])
        for child in node.get("children", []):
            walk(child, world)

    for root in g["scenes"][g["scene"]]["nodes"]:
        walk(root, np.eye(4))
    return np.concatenate(parts)


def rig_info(model):
    g, buffers = model
    nodes = g["nodes"]
    parents = {child: i for i, node in enumerate(nodes) for child in node.get("children", [])}
    skin = g["skins"][0]
    bind = accessor(g, buffers, skin["inverseBindMatrices"])
    joints = {}
    for offset, index in enumerate(skin["joints"]):
        node = nodes[index]
        name = node["name"]
        if name in joints:
            raise ValueError(f"Ambiguous joint name {name}")
        parent_name = nodes[parents[index]].get("name") if index in parents else None
        joints[name] = (parent_name, node_matrix(node), bind[offset])
    return joints


def rig_match(source, target):
    import numpy as np
    a, b = rig_info(source), rig_info(target)
    common = a.keys() & b.keys()
    return dict(source_joints=len(a), target_joints=len(b), common=len(common),
                missing_from_target=sorted(a.keys() - b.keys()),
                parent_matches=sum(a[n][0] == b[n][0] for n in common),
                local_matrix_matches=sum(np.allclose(a[n][1], b[n][1], atol=1e-5, rtol=0) for n in common),
                inverse_bind_matches=sum(np.allclose(a[n][2], b[n][2], atol=1e-5, rtol=0) for n in common))


def garment_rebind(garment, body):
    """Compare the same weighted vertices under their own rig and an unadjusted name-based swap."""
    import numpy as np

    def rest_world(g):
        matrices = {}

        def walk(i, parent):
            node = g["nodes"][i]
            world = parent @ node_matrix(node)
            matrices[i] = world
            for child in node.get("children", []):
                walk(child, world)

        for i in g["scenes"][g["scene"]]["nodes"]:
            walk(i, np.eye(4))
        skin = g["skins"][0]
        return {g["nodes"][i]["name"]: matrices[i] for i in skin["joints"]}

    g, buffers = garment
    skin = g["skins"][0]
    binding = accessor(g, buffers, skin["inverseBindMatrices"]).reshape(-1, 4, 4).transpose(0, 2, 1)
    names = [g["nodes"][i]["name"] for i in skin["joints"]]
    prim = g["meshes"][0]["primitives"][0]
    attr = prim["attributes"]
    positions = accessor(g, buffers, attr["POSITION"])
    joint_ix = accessor(g, buffers, attr["JOINTS_0"])
    weights = accessor(g, buffers, attr["WEIGHTS_0"])
    if g["accessors"][attr["WEIGHTS_0"]]["componentType"] != 5126 or not np.allclose(weights.sum(axis=1), 1):
        raise ValueError("Expected floating-point, normalized weights")
    homogeneous = np.column_stack((positions, np.ones(len(positions))))

    def pose(rig):
        skin_matrices = np.stack([rig[n] for n in names]) @ binding
        per_joint = np.einsum("vbij,vj->vbi", skin_matrices[joint_ix], homogeneous)
        return (per_joint * weights[:, :, None]).sum(axis=1)[:, :3]

    own = pose(rest_world(g))
    swapped = pose(rest_world(body[0]))
    delta = np.linalg.norm(own - swapped, axis=1)
    return dict(vertices=len(own), own_height=round(float(np.ptp(own[:, 1])), 6),
                own_bind_max_error=round(float(np.linalg.norm(own-positions, axis=1).max()), 8),
                median_delta=round(float(np.median(delta)), 6),
                p95_delta=round(float(np.percentile(delta, 95)), 6), max_delta=round(float(delta.max()), 6))


def clear_intervals(points, horizontal_axis, height):
    """Slice projected triangles horizontally. Return clear spans through the whole wall."""
    import numpy as np
    triangles = points.reshape(-1, 3, 3)[:, :, [horizontal_axis, 1]]
    occupied = []
    for tri in triangles:
        a, b, c = tri
        cross = (b[0]-a[0])*(c[1]-a[1]) - (c[0]-a[0])*(b[1]-a[1])
        if abs(cross) < 1e-10:
            continue
        cuts = []
        for start, end in zip(tri, np.roll(tri, -1, axis=0)):
            if (start[1] > height) != (end[1] > height):
                t = (height - start[1]) / (end[1] - start[1])
                cuts.append(start[0] + t * (end[0] - start[0]))
        if cuts:
            occupied.append((min(cuts), max(cuts)))
    cursor = points[:, horizontal_axis].min()
    end = points[:, horizontal_axis].max()
    clear = []
    for left, right in sorted(occupied):
        if left - cursor > 1e-5:
            clear.append([round(float(cursor), 5), round(float(left), 5)])
        cursor = max(cursor, right)
    if end - cursor > 1e-5:
        clear.append([round(float(cursor), 5), round(float(end), 5)])
    return clear


def outline_xz(points):
    """Convex plan outline of the referenced vertices, including bevels and side walls."""
    xy = sorted({(round(x, 8), round(z, 8)) for x, _, z in points})

    def chain(ordered):
        result = []
        for point in ordered:
            while len(result) >= 2:
                a, b = result[-2:]
                cross = (b[0]-a[0])*(point[1]-a[1]) - (b[1]-a[1])*(point[0]-a[0])
                if cross > 1e-5:
                    break
                result.pop()
            result.append(point)
        return result[:-1]

    return chain(xy) + chain(reversed(xy))


def top_at(points, x, z):
    """Highest triangle intersection on a world-space vertical line."""
    import numpy as np
    tri = points.reshape(-1, 3, 3)
    a, b, c = tri[:, 0], tri[:, 1], tri[:, 2]
    u, v = b-a, c-a
    det = u[:, 0]*v[:, 2] - v[:, 0]*u[:, 2]
    denom = np.where(abs(det) > 1e-10, det, 1)
    dx, dz = x-a[:, 0], z-a[:, 2]
    s = (dx*v[:, 2] - dz*v[:, 0]) / denom
    t = (dz*u[:, 0] - dx*u[:, 2]) / denom
    hit = (abs(det) > 1e-10) & (s >= -1e-8) & (t >= -1e-8) & (s+t <= 1+1e-8)
    if not hit.any():
        raise ValueError(f"No surface at {(x, z)}")
    return round(float((a[:, 1] + s*u[:, 1] + t*v[:, 1])[hit].max()), 5)


def compare(root, rows):
    import numpy as np
    static = {
        "B01": SAMPLES["B01"], "B02": SAMPLES["B02"], "B03": SAMPLES["B03"][:1],
        "B04": ["corridor.glb"], "B13": ["corridor.glb"], "B11": SAMPLES["B11"],
        "B12": ["boat-row-small.glb"], "P02": SAMPLES["P02"], "P06": SAMPLES["P06"],
        "T02": SAMPLES["T02"], "T13": SAMPLES["T13"], "T06": SAMPLES["T06"], "T07": SAMPLES["T07"],
        "T10": SAMPLES["T10"], "T12": SAMPLES["T12"],
        "T01": SAMPLES["T01"], "T08": SAMPLES["T08"], "T09": SAMPLES["T09"],
        "P07": SAMPLES["P07"], "P08": SAMPLES["P08"], "P09": SAMPLES["P09"],
        "P10": SAMPLES["P10"], "P11": SAMPLES["P11"], "P12": SAMPLES["P12"], "P13": SAMPLES["P13"],
    }
    devices = {}
    geometry = []
    for cid, members in static.items():
        for suffix in members:
            g, buffers = read_model(root, rows[cid], suffix)
            pts = scene_points(g, buffers)
            devices[(cid, suffix)] = pts
            lo, hi = pts.min(axis=0), pts.max(axis=0)
            geometry.append(dict(id=cid, member=suffix, triangles=len(pts)//3,
                                 min_xyz=lo.round(5).tolist(), max_xyz=hi.round(5).tolist(),
                                 span_xyz=(hi-lo).round(5).tolist()))

    def normalized_cloud(points):
        # Round exporter noise, ignore vertex ordering and seam-duplicated positions.
        return np.unique(np.round(points, 5), axis=0)

    a = normalized_cloud(devices["B12", "boat-row-small.glb"])
    b = normalized_cloud(devices["P02", "boat-row-small.glb"])
    boat_match = dict(pirate_unique_xyz=len(a), watercraft_unique_xyz=len(b),
                      same_scene_xyz=np.array_equal(a, b))
    for cid in ("B12", "P02"):
        with open_payload(root, rows[cid]) as (_, names, read):
            palette = resolve(names, "GLB format/Textures/colormap.png")
            boat_match[cid + "_palette_sha256"] = hashlib.sha256(read(palette)).hexdigest()
    door_tests = {}
    for cid, axis, y in [("B01", 2, 0.5), ("B02", 0, 1.3), ("B03", 0, 1.5)]:
        door_tests[cid] = dict(lateral_axis="XYZ"[axis], height=y,
                               clear_intervals=clear_intervals(devices[cid, SAMPLES[cid][0]], axis, y))
    g, buffers = read_model(root, rows["B03"], SAMPLES["B03"][0])
    leaf = next(n for n in g["nodes"] if n.get("name") == "wall_doorway_door")
    if "rotation" in leaf or "matrix" in leaf:
        raise ValueError("Expected the unrotated hinge from the inspected archive")
    leaf["rotation"] = [0, 2**-0.5, 0, 2**-0.5]
    door_tests["B03 leaf +90 degrees"] = dict(lateral_axis="X", height=1.5,
        clear_intervals=clear_intervals(scene_points(g, buffers), 0, 1.5))
    kenney_hex = devices["T02", "grass.glb"]
    kaykit_hex = devices["T13", "hex_grass.gltf"]
    outline_a = outline_xz(kenney_hex)
    outline_b = outline_xz(kaykit_hex * 0.5)
    hex_test = dict(T02_outline=outline_a, T13_half_size_outline=outline_b,
                    same_outline=bool(len(outline_a) == len(outline_b) and np.allclose(outline_a, outline_b, atol=1e-5, rtol=0)),
                    center_top_T02=top_at(kenney_hex, 0, 0), center_top_T13=top_at(kaykit_hex, 0, 0))
    road_tops = {"T06": top_at(devices["T06", "road-straight.glb"], 0, 0),
                 "T07": top_at(devices["T07", "roadTile_075.gltf"], 1.5, -1.5)}
    rigs = {cid: read_model(root, rows[cid], member) for cid, member in
            [("A02", "Rig_Medium_MovementBasic.glb"), ("H01", "Knight.glb"), ("H06", "Skeleton_Warrior.glb"),
             ("H02", "Superhero_Male_FullBody.gltf"), ("H11", "Male_Peasant_Body.gltf")]}
    mannequin = read_model(root, rows["A02"], "Mannequin_Medium.glb")
    pair_results = {"A02 movement to A02 mannequin": rig_match(rigs["A02"], mannequin)}
    for a, b in [("A02", "H01"), ("A02", "H06"), ("H01", "H06"), ("H02", "H11")]:
        pair_results[f"{a} to {b}"] = rig_match(rigs[a], rigs[b])
    source = rigs["A02"][0]
    walk = next(a for a in source["animations"] if a["name"] == "Walking_A")
    target_names = Counter(source["nodes"][c["target"]["node"]]["name"] for c in walk["channels"])
    bindings = {}
    for label, model in [("A02 mannequin", mannequin), ("H01 Knight", rigs["H01"]), ("H06 Warrior", rigs["H06"])]:
        # Tracks bind to nodes. Skin joint tables alone can omit useful attachment nodes.
        names = Counter(n.get("name") for n in model[0]["nodes"])
        bindings[label] = dict(unique=sum(count for n, count in target_names.items() if names[n] == 1),
                               missing=sum(count for n, count in target_names.items() if names[n] == 0),
                               ambiguous=sum(count for n, count in target_names.items() if names[n] > 1))
    print(json.dumps(dict(geometry=geometry, rowboat_vertices=boat_match,
                          door_sections=door_tests, hex_tiles=hex_test, road_center_top=road_tops,
                          rig_comparisons=pair_results, walking_a_channels=bindings,
                          H11_garment_on_H02=garment_rebind(rigs["H11"], rigs["H02"])), indent=2))


if __name__ == "__main__":
    main()
