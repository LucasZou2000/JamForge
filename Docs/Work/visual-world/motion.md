# Animation track

Branch `codex/visual-motion`, worktree `.worktrees.local/motion`, base `1837b438c41bef811dfea8a19526f36af60e33db`. The [work index](Index.md) owns integration. This track supplies [threejs-animation](../../../Gamedevelop/skills/threejs-animation/SKILL.md), its portable ticket-press example and this checkpoint.

Delivered Skill and evidence revision `b1099a7eb9233bdb1e16e9cc47f8bbb77111fe44`. Next step is the coordinator's combined review and PR integration.

## Independent interface

The game owns placement, collision and interaction consequences. The rigid rig owns the local stamp slide, lever angle, clock and event crossings. Separate instances borrow the same clip, geometry and materials. The specialist also documents imported skeleton bindings, in-place and extracted root travel, and sprite anchors and atlas state. Its source comparison checks intake A09, A10 and A12 against their packaged r186 release and eight verified SHA-256 entries. A01 and A02 archive hashes and walk-root channel endpoint measurements are recorded in the same [source comparison](../../../Gamedevelop/skills/threejs-animation/references/source-comparison.md).

The case library owns `motion-press-contact`. Its editable source and the [timed evidence](../../../Gamedevelop/skills/threejs-animation/references/ticket-press.md) remain in the Skill. No downloaded source code, GLBs or animation archives enter this track.

## Verified on 2026-12-05

- The skill-creator validator returned `Skill is valid!`. All ten local Markdown links resolved inside the copied Skill.
- Copied the Skill into a fresh temporary directory without dependencies or repository siblings. From its `assets/ticket-press/` directory, `npm ci --offline --ignore-scripts --no-audit --no-fund` installed the locked runtime and test tooling from the local cache. `npm test` passed both behavioral tests with Node 25.2.1 and Three.js r185.
- Sampled the rendered meshes' contact faces at 10 ms intervals across the full 1.08 s stroke under a translated, tilted parent. The test allows 0.001 mm of floating-point tolerance. A busy retrigger, a step spanning the whole interaction, and removing one active copy while the other finishes and replays all passed. Shared geometry and material disposal events fired on kit teardown after both copies left.
- `CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" npm run capture -- /private/tmp` exercised the live interaction button and rendered the admitted action at seven simulation times. Chrome 158.0.8127.108, ANGLE SwiftShader, 456 × 292 drawing buffer, DPR 1, 42° vertical FOV, eye 1.62 m. No browser errors. The first pass cropped the resting grip. The revised play view kept the full grip visible throughout the stroke.
- The moving face entered contact at 0.44 s, stayed against the tile through 0.56 s and returned to its 220 mm opening at 1.08 s. The second press stayed at its 220 mm opening in all seven samples. The final in-tree and isolated browser runs produced identical sample arrays and identical 70,498-byte JPEGs (SHA-256 `5f1cb3e66f14b3539dbb79d1188878b90ea325eaeb0caccd1237f4f354bbcdb0`). [Checked-in measurements](../../../Gamedevelop/skills/threejs-animation/assets/ticket-press/evidence/measurements.json) · [Four matched captures](../../../Gamedevelop/skills/threejs-animation/assets/ticket-press/evidence/poses.jpg)

The demonstrated motion is a rigid mechanism on a fixed contact plane. The imported walk comparison measures root-channel data. A character retarget or sprite atlas still requires an appropriate consuming scene and its own visual verification. Integration and independent combined review belong to the coordinator.
