# Land a one-shot press on its ticket and recover independently

`motion-press-contact` · animation · companion reproduction in the animation Skill

Two independently operated presses can share a mesh, palette and clip. Each press needs its own transform bindings, clock and completion handling so the other worker's press stays ready.

| Local comparison | Binding and transfer decision |
| --- | --- |
| A09 Three.js Animation Groups | One mixer and an AnimationObjectGroup synchronize 25 objects including material tracks. This fits a synchronized array. |
| A10 Three.js Animation Keys | One mixer binds tracks relative to an individual mesh. A separate local root per press gives each instance its own timing. |
| A12 RobotExpressive | A finished one-shot returns its actor to a base action. When actions overlap, associate the completion with the right actor and live action. |

Use the game placement as parent and bind the ram and lever to named joints inside the instance. Share the authored action, geometry and unanimated materials. Trigger one press, measure its ram face against the tile top through a complete cycle and watch its neighbour during the same samples. Remove the first instance, then trigger and replay the second. [Source and rights](../Sources.md#companion-sources) · [Animation Skill](../../skills/threejs-animation/SKILL.md)

**Observed.** In the Chrome 158/r185 companion capture the active press gap was 0.220, 0.071867, 0, 0, 0, 0.137867 and 0.220 m at 0.00, 0.32, 0.44, 0.50, 0.56, 0.82 and 1.08 s. The other press held at 0.220 m. Contact began at 0.44 s and the action returned to ready at 1.08 s. The remaining press completed and replayed after its neighbour was removed. This is a rigid one-shot workflow. A skinned walk with movement in the clip should first inspect its root channel. [Timed poses and replay instructions](../../skills/threejs-animation/references/ticket-press.md) · [Root displacement case](motion-root-ownership.md)

**Companion replay.** In a JamForge checkout, enter `Gamedevelop/skills/threejs-animation/assets/ticket-press/`. For the standalone replay, extract `threejs-animation.zip` and enter `threejs-animation/assets/ticket-press/`. Run `npm ci` and `npm test` there. Install Chromium with `npx playwright install chromium` or set `CHROME_PATH` to an installed Chrome executable, then run `npm run capture`. The capture prints the path to its timed images and measurements. Frozen companion source `b1099a7eb9233bdb1e16e9cc47f8bbb77111fe44`, `press.js` SHA-256 `cb228cbcad63fed63db4879b492b5832534e0496ba2ebb1fa35e678aac498025`. The seven-pose sheet SHA-256 is `5f1cb3e66f14b3539dbb79d1188878b90ea325eaeb0caccd1237f4f354bbcdb0`.
