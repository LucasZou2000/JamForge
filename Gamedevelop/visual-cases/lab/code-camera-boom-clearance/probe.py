"""Compare camera boom queries along +Z against stationary axis-aligned boxes."""
import json
from math import hypot, isclose, sqrt
from pathlib import Path
from typing import NamedTuple, Sequence


class Box(NamedTuple):
    x: Sequence[float]
    y: Sequence[float]
    z: Sequence[float]


CENTER = [(0, 0)]
CORNERS = [(x, y) for x in (-0.20, 0.20) for y in (-0.15, 0.15)]


def ray_hit(box, offsets, boom):
    if box.z[1] < 0 or box.z[0] > boom:
        return None
    for x, y in offsets:
        if box.x[0] <= x <= box.x[1] and box.y[0] <= y <= box.y[1]:
            return max(0, box.z[0])
    return None


def sphere_hit(box, radius, boom):
    # The center stays at x=y=0. Its sideways distance to the box is constant.
    dx = max(0, box.x[0], -box.x[1])
    dy = max(0, box.y[0], -box.y[1])
    sideways = hypot(dx, dy)
    if sideways > radius:
        return None
    depth = sqrt((radius - sideways) * (radius + sideways))
    entry = max(0, box.z[0] - depth)
    exit_distance = min(boom, box.z[1] + depth)
    return entry if entry <= exit_distance else None


def main():
    scene = json.loads(Path(__file__).with_name("obstacles.json").read_text(encoding="utf-8"))
    radius, boom = scene["radius_m"], scene["boom_m"]
    cross = CENTER + [(radius, 0), (-radius, 0), (0, radius), (0, -radius)]
    print("obstacle       center   cross corners  sphere    boom")
    for name, bounds, expected in scene["trials"]:
        box = Box(*bounds)
        sphere = sphere_hit(box, radius, boom)
        hits = [ray_hit(box, offsets, boom) for offsets in (CENTER, cross, CORNERS)] + [sphere]
        for hit, target in zip(hits, expected):
            if target is None:
                assert hit is None, (name, hits)
            else:
                assert hit is not None and isclose(hit, target, abs_tol=1e-6), (name, hits)
        allowed = boom if sphere is None else max(0, sphere - scene["skin_m"])
        values = ["miss" if hit is None else f"{hit:.3f}" for hit in (*hits, allowed)]
        print(f"{name:12}", *(f"{value:>7}" for value in values))


if __name__ == "__main__":
    main()
