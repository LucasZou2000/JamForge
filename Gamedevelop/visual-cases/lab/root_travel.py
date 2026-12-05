"""Report the endpoint travel of the three pinned walk clips in the A01 and A02 ZIPs."""
import argparse
import json
import struct
from pathlib import Path
from zipfile import ZipFile


def read_glb(data):
    magic, version, size = struct.unpack_from("<4sII", data)
    if (magic, version, size) != (b"glTF", 2, len(data)):
        raise ValueError("Expected a complete glTF 2.0 GLB")
    chunks = {}
    cursor = 12
    while cursor < len(data):
        length, kind = struct.unpack_from("<I4s", data, cursor)
        cursor += 8
        chunks[kind] = memoryview(data)[cursor:cursor + length]
        cursor += length
    return json.loads(bytes(chunks[b"JSON"])), chunks[b"BIN\0"]


def endpoints(doc, binary, accessor_id, kind):
    accessor = doc["accessors"][accessor_id]
    if accessor["componentType"] != 5126 or accessor["type"] != kind or "sparse" in accessor:
        raise ValueError("Expected a dense float accessor of type " + kind)
    view = doc["bufferViews"][accessor["bufferView"]]
    if view["buffer"] != 0:
        raise ValueError("Expected an embedded binary buffer")
    fmt = "<f" if kind == "SCALAR" else "<3f"
    offset = accessor.get("byteOffset", 0) + view.get("byteOffset", 0)
    last = offset + (accessor["count"] - 1) * view.get("byteStride", struct.calcsize(fmt))
    return struct.unpack_from(fmt, binary, offset), struct.unpack_from(fmt, binary, last), accessor["count"]


def sample(path, suffix, clip, joint):
    with ZipFile(path) as archive:
        names = [n for n in archive.namelist() if n.endswith("/" + suffix) or n == suffix]
        if len(names) != 1:
            raise ValueError("Expected exactly one archive member " + suffix)
        doc, buffer = read_glb(archive.read(names[0]))
    anim = next(a for a in doc["animations"] if a["name"] == clip)
    channel = next(c for c in anim["channels"] if c["target"]["path"] == "translation"
                   and doc["nodes"][c["target"]["node"]].get("name") == joint)
    sampler = anim["samplers"][channel["sampler"]]
    if sampler.get("interpolation", "LINEAR") not in ("LINEAR", "STEP"):
        raise ValueError("This endpoint probe expects LINEAR or STEP samples")
    start, end, frames = endpoints(doc, buffer, sampler["input"], "SCALAR")
    first, last, count = endpoints(doc, buffer, sampler["output"], "VEC3")
    if frames != count:
        raise ValueError("Input and output accessor counts disagree")
    return {"member": suffix, "clip": clip, "joint": joint, "keys": frames,
            "seconds": round(end[0] - start[0], 4),
            "parentDelta": [round(b - a, 5) for a, b in zip(first, last)]}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("quaternius_standard_zip", type=Path)
    parser.add_argument("kaykit_1_1_zip", type=Path)
    args = parser.parse_args()
    for suffix in ["UAL1_Standard.glb", "UAL1_Standard_RM.glb"]:
        print(json.dumps(sample(args.quaternius_standard_zip, "Unreal-Godot/" + suffix, "Walk_Loop", "root")))
    for joint in ["root", "hips"]:
        print(json.dumps(sample(args.kaykit_1_1_zip, "Animations/gltf/Rig_Medium/Rig_Medium_MovementBasic.glb", "Walking_A", joint)))


if __name__ == "__main__":
    main()
