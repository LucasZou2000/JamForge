# Estuary beacons and spatial batches

Four beds each contain 64 six-sided survey beacons. Immutable geometry, paint, positions and camera are shared between three modes. The water plane contributes one draw and two triangles. Switch between independent objects, one global instance batch and a batch per bed. West and east frame one bed, overview frames four and channel frames water between them. [Editable fixture](../assets/beacons/scene.js) · [Capture and checks](../assets/beacons/capture.mjs)

| Pose | Individual calls / triangles | Global batch | Four spatial batches |
| --- | ---: | ---: | ---: |
| West or east bed | 65 / 1,538 | 2 / 6,146 | 2 / 1,538 |
| Overview | 257 / 6,146 | 2 / 6,146 | 5 / 6,146 |
| Empty channel | 1 / 2 | 2 / 6,146 | 1 / 2 |

The global sphere intersects the channel camera's frustum even when all 256 beacons are outside it. With spatial bounds the renderer culls all four beds. The overview instead rewards the single batch. In the close views one RGB pixel out of 230,400 exceeded a 3/255 channel tolerance between separate meshes and each instanced variant. The overview and channel matched exactly. Watch the beacon silhouettes at the near and far margins. Chrome 158, ANGLE SwiftShader, 640 × 360 and fixed orthographic poses were used. The fixture measures submissions and projected appearance. Hardware frame-time gains and dynamic update overhead require a real consumer. [Measured data and source hashes](measurements.json) · [Four views](views.webp)

From assets/beacons, run `npm ci` and `npx playwright install chromium`, or set CHROME_PATH to installed Chrome. Run `npm run capture -- NEW_DIRECTORY` to reproduce the PNGs and report on a private loopback server. For interactive controls serve that directory with `python3 -m http.server 8179 --bind 127.0.0.1` and open the local root. The fixture geometry and captures are original. Three.js and Playwright retain the terms of their npm distributions.
