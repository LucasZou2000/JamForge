# Land a one-shot press on its ticket and recover independently

`motion-press-contact` · animation · reproduced in the ticket-press study

Two independently operated presses can share a mesh, palette and clip. Each press needs its own transform bindings, clock and completion handling so the other worker's press stays ready.

The original rack-and-pinion rig stamps a tile at a 1.62 m standing eye height. Its ram and lever bind to named joints inside each instance. Two copies share the authored action, geometry and unanimated materials. The pinned source comparisons cover synchronized groups, per-object bindings and one-shot completion. [Editable model](../studies/ticket-press/press.js) · [Source comparisons and rights](../studies/animation-sources.md)

## Run the example

From the [ticket-press directory](../studies/ticket-press/), use Node 18 or later with npm. Python 3 serves the interactive preview.

```sh
npm ci
npm test
npm run preview
```

Open the [local preview](http://127.0.0.1:8134/) and choose **Stamp clay tile**. The button becomes available again when the lever returns. For the timed capture, run one of these commands from the same directory with the preview running or stopped. The capture opens its own loopback server on a free port.

```sh
# Use an installed Chrome executable.
CHROME_PATH="/path/to/chrome" npm run capture

# Or install Playwright Chromium once and use its default executable.
npx playwright install chromium
npm run capture
```

Each capture prints a newly reserved temporary directory containing the sheet and JSON measurements. To choose the parent directory use `npm run capture -- <output-parent>`. The [capture script](../studies/ticket-press/capture.js) first exercises the interactive button, then advances the same action and render path at known simulation times.

## Rig and consumer

The placement root uses metres, local +Y up and +Z toward the operator. The bench feet meet its y=0 plane. `Ram.position.y` moves the stamp straight down and `Lever.rotation.z` rotates around the local axle. The shared clip advances these channels together, with a 0.22 m stroke and a 0.132 m pitch radius. The rack height and lever angle are functions of the same key fractions. The clay tile and the consumer's placement root stay fixed during the stroke.

```js
import { createPressKit } from './press.js';

const kit = createPressKit();
const press = kit.createPress();
scene.add(press.root);

// At the game interaction:
press.start();  // true when accepted, false while busy or removed

// Once per simulation step:
const events = press.update(dtSeconds);
if (events.includes('contact')) markTicket();

// When this station leaves the scene:
press.dispose();
// At shutdown, after removing every press:
kit.dispose();
```

The interaction takes 1.08 s. The stamp contacts the tile at 0.44 s, holds through 0.56 s, then lifts. A long step can return both `contact` and `ready` in order. A second trigger during playback is ignored. Removing a press stops the one-shot, uncaches its mixer bindings and detaches its root. The kit owns the shared geometry and materials.

## Observed run

![Player-eye view of the two pottery benches. The near lever lowers the stamp to the tile and lifts it again while the rear press remains ready.](../studies/ticket-press/evidence/poses.jpg)

At 0.32 s, a visible strip of background remains between the moving jaw and the clay. At 0.50 s, the brass face meets the warm tile with its side edges still visible. By 0.82 s, the gap has reopened. The first render cut off the resting handle tip. Raising the aim and widening the field of view kept the entire grip visible at each captured pose. [Recorded measurements](../studies/ticket-press/evidence/measurements.json)

| Time | Face-to-tile gap | Consumer event |
| --- | --- | --- |
| 0.00 s | 220 mm | |
| 0.32 s | 71.867 mm | |
| 0.44 s | 0 mm | contact |
| 0.50 s | 0 mm | |
| 0.56 s | 0 mm | |
| 0.82 s | 137.867 mm | |
| 1.08 s | 220 mm | ready |

The rear station stayed open at 220 mm in all seven samples. The [instance tests](../studies/ticket-press/press.test.js) measure the centres of the meshes' physical faces through the hierarchy, including a translated and tilted parent. They sample the full stroke every 10 ms, remove a running copy, then finish and replay its peer. The timed sheet covers the rigid interaction in this workshop view. Imported-character root channels were inspected separately. [Source comparisons and redistribution notes](../studies/animation-sources.md)

Original JamForge revision `b1099a7eb9233bdb1e16e9cc47f8bbb77111fe44`. The `press.js` SHA-256 is `cb228cbcad63fed63db4879b492b5832534e0496ba2ebb1fa35e678aac498025` and the seven-sample run's four-pose sheet SHA-256 is `5f1cb3e66f14b3539dbb79d1188878b90ea325eaeb0caccd1237f4f354bbcdb0`. [Measured clip-driven travel](motion-root-ownership.md)
