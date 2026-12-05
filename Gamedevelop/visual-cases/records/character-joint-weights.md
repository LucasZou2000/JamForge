# Keep a flexing sleeve continuous across the elbow

`character-joint-weights` · character sculpting · reproduced in Three.js r185

A sleeve can fit at rest and grow a flat diagonal panel when the arm bends. Inspect the distance between neighbouring vertices along the outside of the elbow. A single stretched triangle strip can carry almost the entire bend even when every vertex has a legal, normalized weight.

![The cutoff produces a long straight facet across the outside of the elbow. The graded assignment rounds the contour and compresses the inside stripe.](../studies/character-joint-weights/evidence/elbow-86.png)

## Isolate the assignment

The original sleeve has 49 elliptical rings with 24 vertices each. The forearm rotates 86° about local +Z. Both panels render identical positions, topology, colours, bone hierarchy, inverse binds and camera framing. The cutoff assigns every ring below the pivot to the forearm and every ring at or above it to the upper arm. The graded assignment smoothly transfers influence between those same bones across 0.315 m of this fixture. The surrounding cuffs stay rigid. [Editable sleeve, weights and vertex probes](../studies/character-joint-weights/sleeve.js)

The program compares each pair of successive vertices on the −X outside seam using `SkinnedMesh.getVertexPosition` after updating the posed world matrices. Each reported edge is the one with the highest posed-to-bind length ratio in its own variant. The diameter is the distance across the centre ring in the bend plane.

| Measurement at 86° | Single-bone cutoff | Graded weights |
| --- | ---: | ---: |
| Mixed rings | 0 | 21 |
| Largest change in forearm weight between adjacent rings | 1.000 | 0.071 |
| Bind length of worst outside edge | 15.00 mm | 15.09 mm |
| Posed length of that edge | 163.81 mm | 22.79 mm |
| Peak outside edge stretch | 10.92× | 1.51× |
| Centre ring diameter after bending (223.62 mm at rest) | 223.62 mm | 163.55 mm |

The graded curve spreads the stretch over several rings. Its centre ring also loses about 27% of its diameter at this bend. The converging ochre stripes mark the compression on the inside. A fitted metal cuff spanning this pivot would visibly change shape. Mount a cuff on one bone with clearance for its neighbour, or reshape the soft joint and test the required bend again. The two variants match at rest to within 0.000005 mm, and their end rings coincide at every sampled angle. The measurements also cover 45° and 105°. [Recorded vertex measurements](../studies/character-joint-weights/evidence/measurements.json)

## Run the comparison

From the visual-case library directory, install its pinned dependencies. The capture starts a loopback server, exercises the angle slider at 0° and 86°, checks the deformed vertices and writes its PNG and JSON to a new temporary directory. Node 20 or later and a local Chrome or Playwright Chromium installation support the capture.

```sh
npm ci
CHROME_PATH="/path/to/chrome" node studies/character-joint-weights/capture.mjs
```

For bundled Chromium, run `npx playwright install chromium` once and omit `CHROME_PATH`. To inspect intermediate angles, run `python3 -m http.server 8136 --bind 127.0.0.1` from the same directory and open the [interactive elbow study](http://127.0.0.1:8136/studies/character-joint-weights/). The [capture program](../studies/character-joint-weights/capture.mjs) verifies matching bind positions, colours, topology and rigid endpoints.

## Apply it to an actor

The Tidewatch courier and harbour warden use overlapping shoulder plates above a continuous weighted sleeve. Each hand-held item binds rigidly to a named socket. The amberback transfers influence through its six leg hinges and tail. The four views below use the shipping actor factory. The isolated sleeve above uses its own measured topology and influence span. [Humanoid source](../../examples/tidewatch/actor-humanoid.js) · [Creature source](../../examples/tidewatch/actor-beast.js) · [Actor checks and capture](../../examples/tidewatch/actor-check.mjs)

![Courier front and follow views, warden with tide staff, and six-legged amberback with shell and amber sails.](../studies/character-joint-weights/evidence/tidewatch-actors.png)

The character and fixture geometry, colours, poses and images were authored for JamForge. Three.js 0.185.0 supplies the MIT-licensed skinning implementation as a package dependency. For a garment that deforms before the first action, compare its own rest hierarchy and inverse binds with the destination rig. [Garment and attachment compatibility case](motion-rig-compatibility.md)
