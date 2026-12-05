# render-spatial-batches · Split a visible bound when the route passes empty space

**Symptom.** A large field still submits all its triangles while the player looks into an empty channel. One map-wide instance batch has a sphere that overlaps several sightlines. Split static placements into spatial groups, compute the bounds for each group and compare both the open view and a representative close approach.

Four beds each contain 64 six-sided survey beacons. Immutable geometry, paint, positions and camera are shared between three modes. The water plane contributes one draw and two triangles. Switch between independent objects, one global instance batch and a batch per bed. West and east frame one bed, overview frames four and channel frames water between them. [Editable fixture](../studies/beacons/scene.js) · [Capture and checks](../studies/beacons/capture.mjs)

| Pose | Individual calls / triangles | Global batch | Four spatial batches |
| --- | ---: | ---: | ---: |
| West or east bed | 65 / 1,538 | 2 / 6,146 | 2 / 1,538 |
| Overview | 257 / 6,146 | 2 / 6,146 | 5 / 6,146 |
| Empty channel | 1 / 2 | 2 / 6,146 | 1 / 2 |

The global sphere intersects the channel camera's frustum even when all 256 beacons are outside it. With spatial bounds the renderer culls all four beds. The overview instead rewards the single batch. In the close views one RGB pixel out of 230,400 exceeded a 3/255 channel tolerance between separate meshes and each instanced variant. The overview and channel matched exactly. Watch the beacon silhouettes at the near and far margins. Chrome 158, ANGLE SwiftShader, 640 × 360 and fixed orthographic poses were used. Each of the twelve full-size PNGs is listed below. Coordinates in the JSON have their origin at the top left. The highlighted pixel in the west view sits on a beacon edge. [11 × 11 native-pixel crop, enlarged](../studies/beacons/evidence/west-tolerance.png)

| Native frame | Individual | Global | Spatial |
| --- | --- | --- | --- |
| West | [objects](../studies/beacons/evidence/west-objects.png) | [global](../studies/beacons/evidence/west-global.png) | [cells](../studies/beacons/evidence/west-cells.png) |
| East | [objects](../studies/beacons/evidence/east-objects.png) | [global](../studies/beacons/evidence/east-global.png) | [cells](../studies/beacons/evidence/east-cells.png) |
| Overview | [objects](../studies/beacons/evidence/overview-objects.png) | [global](../studies/beacons/evidence/overview-global.png) | [cells](../studies/beacons/evidence/overview-cells.png) |
| Channel | [objects](../studies/beacons/evidence/channel-objects.png) | [global](../studies/beacons/evidence/channel-global.png) | [cells](../studies/beacons/evidence/channel-cells.png) |

The fixture measures submissions and projected appearance. Hardware frame-time gains and dynamic update overhead require a real consumer. [Measured data and source hashes](../studies/beacons/evidence/measurements.json) · [Four views](../studies/beacons/evidence/views.webp)

## Replay

Enter `studies/beacons/` from the case-library root. Run `npm ci`, then `npx playwright install chromium` or set `CHROME_PATH` to an installed Chrome executable. Run `npm run capture -- NEW_DIRECTORY` to reproduce the PNGs and report on a private loopback server. For interactive controls, run `python3 -m http.server 8179 --bind 127.0.0.1` in the same directory and open [the local scene](http://127.0.0.1:8179/).

The original JamForge fixture, frames and measurements were recorded at revision `309b8c52486234f5721a7e33eb158953e29d2e9b`. The report fingerprints the source bytes served to the browser and all twelve native PNGs. The Three.js runtime and Playwright use the licenses in their npm distributions.
