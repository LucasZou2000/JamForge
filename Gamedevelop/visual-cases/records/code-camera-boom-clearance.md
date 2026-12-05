# Keep a third-person camera clear of a thin door frame

`code-camera-boom-clearance` · camera · Python geometry replay and optional Rapier WASM comparison

A chase camera looks through a doorway. Its pivot-to-eye ray passes through the opening while part of the image clips a bracket. The collision query needs a footprint. This case measures which obstacles each footprint detects and the boom length available before first contact.

## Choosing the query

- A center ray is sufficient for a point sightline. It is the cheapest of the four queries here in ray count. For a gameplay camera, the projected near plane also occupies space.
- K12 takes the closest of five parallel rays, one at the pivot and one at each cardinal offset. Its rig shortens the boom immediately on approach and damps the return. K01 offsets four perspective rays by the near-plane corners derived from field of view, aspect and near distance. Both patterns let a game using mesh raycasts budget a fixed number of samples. Inspect the spaces between samples on the smallest obstructing geometry. [K12 occlusion code](https://github.com/m2-md/third-person-camera-rig-threejs/blob/344746e2ccbf7c698e66b5c99f38e943c701fed8/src/occlusion.ts#L25-L82) · [K12 MIT license](https://github.com/m2-md/third-person-camera-rig-threejs/blob/344746e2ccbf7c698e66b5c99f38e943c701fed8/LICENSE) · [K01 corner construction](https://github.com/yomotsu/camera-controls/blob/e541737375d12851358bda940611872ec796fcf0/src/CameraControls.ts#L3082-L3102) · [K01 query](https://github.com/yomotsu/camera-controls/blob/e541737375d12851358bda940611872ec796fcf0/src/CameraControls.ts#L3231-L3262) · [K01 MIT license](https://github.com/yomotsu/camera-controls/blob/e541737375d12851358bda940611872ec796fcf0/LICENSE)
- An engine with shape queries can sweep a ball from the pivot to the desired eye. Use a unit direction and cap travel at the desired boom. Choose the nearest blocking collider, exclude the followed actor and subtract a small skin before placing the eye. If the sweep starts overlapping, zero travel signals that the pivot or shot needs to move. A hard minimum boom can put the eye through a close wall. [Rapier shape-cast arguments](https://rapier.rs/docs/user_guides/javascript/scene_queries/#shape-casting)

## Measured clearance

The original fixture sweeps along +Z for 4 m. At a 0.15 m near distance, 90° vertical field of view and 4∶3 aspect, the near rectangle extends 0.20 m horizontally and 0.15 m vertically from its center. The eye-to-corner distance is about 0.292 m, so a 0.30 m ball encloses the near plane at this lens setting. The cross uses 0.30 m offsets. The final column subtracts 0.05 m of skin from a ball hit.

For these axis-aligned boxes, let `d` be the shortest lateral distance from the boom axis to the box's XY rectangle. When `d ≤ radius`, the ball reaches the front Z face early by `sqrt(radius² − d²)`. Intersect that expanded Z interval with the finite boom segment. This provides an analytic reference for the engine query. The numbers below are meters of travel from the pivot. [Boxes and expected distances](../lab/code-camera-boom-clearance/obstacles.json) · [Python implementation](../lab/code-camera-boom-clearance/probe.py)

| Obstacle | Center ray | Five-ray cross | Four corners | Swept ball | Allowed boom |
| --- | ---: | ---: | ---: | ---: | ---: |
| Full wall | 2.400 | 2.400 | 2.400 | 2.100 | 2.050 |
| Offset post | Miss | 2.400 | Miss | 2.269 | 2.219 |
| Lip at a near-plane corner | Miss | Miss | 2.400 | 2.163 | 2.113 |
| Bracket between samples | Miss | Miss | Miss | 2.135 | 2.085 |
| Box diagonally outside the radius | Miss | Miss | Miss | Miss | 4.000 |
| Box beyond the boom | Miss | Miss | Miss | Miss | 4.000 |
| Close wall | 0.620 | 0.620 | 0.620 | 0.320 | 0.270 |
| Ball already overlapping | 0.100 | 0.100 | 0.100 | 0.000 | 0.000 |

The bracket occupies X and Y from 0.10 to 0.13 m. Every ray misses its front face. The diagonally outside box starts at (0.24, 0.24) m in XY. Simply expanding a box by 0.30 m on each axis would give that box a false hit. The close-wall result also shows where a 1.20 m minimum would place the eye beyond the wall.

Run the primary comparison from the case-library root with Python 3.8+.

```sh
python3 lab/code-camera-boom-clearance/probe.py
```

An independent run of X13's `@dimforge/rapier3d-compat` 0.21.0 WASM used the same eight shapes. All hit classifications agreed. The largest distance difference was 1.82 mm at the bracket (2.137248 m from Rapier). The optional replay accepts the published ES module extracted from the X13 archive and checks each hit within 2 mm. It ran under Node 25.2.1. [Rapier replay](../lab/code-camera-boom-clearance/rapier.mjs) · [Published Apache-2.0 package](https://registry.npmjs.org/@dimforge/rapier3d-compat/0.21.0)

```sh
case_tmp=$(mktemp -d)
tar -xOzf /path/to/rapier3d-compat-0.21.0.tgz package/dist/rapier.mjs > "$case_tmp/rapier.mjs"
node lab/code-camera-boom-clearance/rapier.mjs "$case_tmp/rapier.mjs"
```

The Python fixture, obstacles and optional caller are original. K12's prior test run and the K01 3.1.2 source inspection are recorded in the survey. K01 and K12 supply code references, and their demo media stay with their publishers. For a moving pivot, rotating camera, changed lens or tight interior, test the full gameplay trajectory against the colliders actually used. The ball can shorten the shot earlier than a tightly fitted near-plane shape. [K12 mesh test](https://github.com/m2-md/third-person-camera-rig-threejs/blob/344746e2ccbf7c698e66b5c99f38e943c701fed8/test/occlusion.test.ts#L35-L52) · [Survey evidence ledger for K01, K12 and X13](../../../Docs/Work/visual-survey/interaction-evidence.tsv)
