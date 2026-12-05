# Ochre Fold pottery building kit

The source milestone is `8b0b4bd` on `codex/visual-kit`, based on the coordinator contract at `1837b43`. The worktree is `.worktrees.local/kit`. The [production index](Index.md) owns settlement placements and the final gameplay review. [Building source](../../../Gamedevelop/examples/ochre-fold/kit.js) · [Independent inspector](../../../Gamedevelop/examples/ochre-fold/inspect-kit.mjs)

## Building and interaction contract

`createBuildingKit()` owns the geometry and material pool. Call `makeBuilding('dispatch' | 'workshop' | 'store')` for each placement. Each result contains its own `root`, removable `roof`, local `anchors` and occupied local `colliders` with `min` and `max` corners. Mount and turn the root as a unit. Release the kit with `dispose()` when the consuming scene retires its placements.

- The 6 × 4 m shell has a finished floor at local y = 0 and a centered front opening at z = +2. All three variants share the paired window bay, floor, entrance, rear gable, roof boards and pantile geometry. The dispatch bell, potter's drying ledge and store's hoist and delivery crate distinguish the street fronts.
- The dispatch map, stamp box and pencil crock frame the game-owned route card. `pickup = [0, 0.96, -1.34]` places its lower reference point 0.010 m above the measured tabletop. All variants expose `inside = [0, 0, 0]`, `door = [0, 0, 2]` and `outside = [0, 0, 2.65]`. The factory supplies the sockets and furnishings. The consumer handles the interaction, terrain cut and route.
- The kit has 64 occupied boxes in dispatch and 66 each in workshop and store. Shell, floor, arch shoulders, low rafters, shelving, tables and street fittings contribute occupied volumes. These conservative local boxes serve the standing and walking route. Roof removal is a visual inspection mode.

## Walkability and views

Four independent placements used three variants, yaw angles of 0, 0.41, 0.82 and 1.23 radians, and translated roots. The script tested a 0.30 m radius, 1.80 m high body at 1,239 stations per placement across x = −0.49…+0.49 and z = 0…2.90. All 4,956 stations clear the occupied boxes. Rays against the visible mesh measured a 1.600 m opening at y = 1.00, with straight jambs through y = 2.20 and a center crown at y = 2.497. The eye ray from `[0, 1.62, 0]` faces outside through the open front and intersects the map fittings when turned toward the dispatch room.

The first room render gave both route endpoints the same symbol. The revised board names the pottery and hollow and repeats the kiln stacks and survey mark. The repeat center view shows these against the cream paper. The reverse view shows both room-side jambs and the clear exterior. In the cutaway, vessels rest on the shelf boards and the desk legs meet the flagstones. The workshop's kick wheel and drying row and the store's loading crates are visible in their own roofed views. The consuming scene verifies floor contact and pickup after placement. [World review](../../../Gamedevelop/examples/ochre-fold/Review.md)

## Modular source comparison

The comparison used the archive bytes resolved by candidate ID in the [intake manifest](../visual-asset-scouting/Assets.tsv). Both pieces were inspected at their original transforms. The aperture probe projects each source triangle along the wall normal and samples jamb and lintel intersections at 1 mm intervals.

| Check | B01 · Kenney Fantasy Town Kit 2.0 | B02 · Quaternius Medieval Village MegaKit Standard |
| --- | --- | --- |
| Archive pin, SHA-256 | `kenney-fantasy-town-kit.zip` · `1a7530c09f4d2fa2cdee259876f089334f8b1f27fa86a0c4f54ef86cdd8676ef` | `Medieval Village MegaKit[Standard].zip` · `e60dea67c10f30dccccfbff92a7933f5ea5cfe99be0e2a0fa5118cceabeec5c4` |
| Selected member and pin | `Models/GLB format/wall-doorway-square-wide.glb` · `74bd794d5b0b45902541da75555d60cc690359390d05f5cf364606347a0dd9ba` | Under the archive's top-level folder, `glTF/Wall_Plaster_Door_Flat.gltf` · `d2bf9bd8bb88068c79ec6c2bcb0915b0dfc94341f02d9612a4d97da9583e75b3` |
| Shape in authored units | The face runs along Z. At y = 0.40, one jamb intersects at z ≈ −0.20. The opening runs to the positive edge and the center lintel starts at y = 0.750. Assembly needs its opposing bay. | The face runs along X. At y = 1.62, jambs intersect at x ≈ ±0.648. Its centered opening is about 1.296 m across and its lintel starts at y ≈ 2.152. |
| Mesh and asset dependencies | One primitive, 46 triangles. The 5,864 B GLB references an 11,143 B shared palette image. | Three primitives, 92 triangles. The 5,942 B glTF references a BIN and nine material images totaling 25,148,889 B across those ten resolved files. |
| Included license and publisher | `License.txt` credits Kenney and declares CC0 1.0. [Publisher page](https://kenney.nl/assets/fantasy-town-kit) | `License_Standard.txt` credits Quaternius and declares CC0 1.0 for the Standard package. [Publisher page](https://quaternius.com/packs/medievalvillagemegakit.html) |

The paired bay informed the check for missing jambs. The centered aperture informed the check for body width after trimming. The new house uses its own dimensioned arch, plaster panels, slip-painted vessels, graphics and roof geometry. Both upstream packages stay in the external corpus.

## Resource and file footprint

The four-place control duplicates geometry and material for each mesh in the same mixed hierarchy. Placement transforms, vertex data, renderer-visible meshes, roof instance counts and shading are identical. Buffer bytes below sum vertex attributes and indices. JSON bytes come from Three.js `Object3D.toJSON()` with compact serialization.

| Measurement | Shared kit | Independent copies |
| --- | ---: | ---: |
| Meshes / roof tile instances | 39 / 968 | 39 / 968 |
| Unique geometries / materials | 14 / 1 | 39 / 39 |
| Geometry buffers | 1,692,141 B | 3,085,938 B |
| Instance matrix and color buffers | 73,568 B | 73,568 B |
| Serialized scene JSON | 6,382,884 B | 10,875,777 B |

Sharing saves 1,393,797 geometry bytes (45.2%) and 4,492,893 serialized bytes (41.3%) in this placement set. The original procedural file delivered to the browser is 34,345 B, or 10,941 B with default Node gzip. The model has no external geometry, texture or font payload. Calling `dispose()` twice raised one disposal event on each of the 19 renderer-facing geometry, material and instance objects in this placement set.

## Matched roof render

Chrome 158.0.8127.108, Three.js r185 and ANGLE Vulkan SwiftShader rendered at 900 × 560, DPR 1, with one refreshed 2,048² directional shadow map. The roof batch contains 242 tiles. The control draws 242 individual meshes using the original geometry and the same matrices and colors. Both passes use the front camera at `[7.3, 4.2, 9.4]` aimed at `[0, 1.9, 0]`, vertical FOV 46°, the same ground, fixtures and exposure.

The instanced rendering used 21 calls and the expanded rendering used 503, including shadow submissions. Both drew 60,380 triangles. The two PNGs differed at 19 of 504,000 pixels, with a largest RGB channel difference of 20/255. The counters quantify submission cost on this fixture. Device frame time needs a target-hardware run. The coordinator independently reran the shipped inspector and retained the [report and full-size frames](</Users/lucas/Downloads/JamForge-Visual-20261205/evidence/tracks/ochre-kit-inspection-final/report.json>).

## Reproduce

From `Gamedevelop/examples/ochre-fold/` in the integrated package, install its locked dependencies and run the inspector. The first command after installation exercises the kit in Node. Providing a fresh output directory also renders both sides of the comparison and writes the frames and report. The browser fixture serves its import map and installed modules locally inside Playwright.

```sh
npm ci
node inspect-kit.mjs
npx playwright install chromium
node inspect-kit.mjs /tmp/ochre-kit-review
```

An existing Chrome executable can be selected with `CHROME_PATH`. Full gameplay capture uses the separate command in the [world review](../../../Gamedevelop/examples/ochre-fold/Review.md).

The portable [modeling Skill](../../../Gamedevelop/skills/threejs-asset-modeling/SKILL.md) now routes families of assets to the [kit checks](../../../Gamedevelop/skills/threejs-asset-modeling/references/form-and-assembly.md#check-a-kit-in-use). The skill-creator validator passed. All 30 file entries in the [existing portable archive](../../../Gamedevelop/skills/threejs-asset-modeling.zip) matched their working-tree bytes after updating its two modified Markdown members. The coordinator owns the final integrated review.
