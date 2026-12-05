# Pottery ticket press

A player presses a clay dispatch tile from a standing eye height of 1.62 m. The nearer rack-and-pinion press stamps on demand while the second station remains ready for another worker. The [editable model and controller](../assets/ticket-press/press.js) share one clip, three unit geometries and a material palette across the two rigs.

## Run the example

From the [ticket-press directory](../assets/ticket-press/), use Node 18 or later with npm. Python 3 serves the interactive preview.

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

Each capture prints a newly reserved temporary directory containing the sheet and JSON measurements. To choose the parent directory use `npm run capture -- <output-parent>`. The [capture script](../assets/ticket-press/capture.js) first exercises the interactive button, then advances the same action and render path at known simulation times.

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

![Player-eye view of the two pottery benches. The near lever lowers the stamp to the tile and lifts it again while the rear press remains ready.](../assets/ticket-press/evidence/poses.jpg)

At 0.32 s, a visible strip of background remains between the moving jaw and the clay. At 0.50 s, the brass face meets the warm tile with its side edges still visible. By 0.82 s, the gap has reopened. The first render cut off the resting handle tip. Raising the aim and widening the field of view kept the entire grip visible at each captured pose. [Recorded measurements](../assets/ticket-press/evidence/measurements.json)

| Time | Face-to-tile gap | Consumer event |
| --- | --- | --- |
| 0.00 s | 220 mm | |
| 0.32 s | 71.867 mm | |
| 0.44 s | 0 mm | contact |
| 0.50 s | 0 mm | |
| 0.56 s | 0 mm | |
| 0.82 s | 137.867 mm | |
| 1.08 s | 220 mm | ready |

The rear station stayed open at 220 mm in all seven samples. The [instance tests](../assets/ticket-press/press.test.js) measure the centres of the meshes' physical faces through the hierarchy, including a translated and tilted parent. They sample the full stroke every 10 ms, remove a running copy, then finish and replay its peer. The timed sheet covers the rigid interaction in this workshop view. Imported-character root channels were inspected separately. [Source comparisons and redistribution notes](source-comparison.md)
