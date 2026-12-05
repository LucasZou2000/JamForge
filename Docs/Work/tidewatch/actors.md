# Tidewatch character track

Branch `codex/tidewatch-actors` in `.worktrees.local/tidewatch-actors` started at `f213d4e`. The first complete actor runtime landed at `7d3bfd3`. The coordinator owns integration and the public game.

## Runtime and art

The [actor factory](../../../Gamedevelop/examples/tidewatch/actors.js) creates the sea courier, harbour warden and six-legged amberback. The [humanoid sculpt](../../../Gamedevelop/examples/tidewatch/actor-humanoid.js) builds layered coats, shoulder plates, face, hair, a sabre and a tide staff. The [amberback sculpt](../../../Gamedevelop/examples/tidewatch/actor-beast.js) builds six hinged legs, a jaw, tail and overlapping amber sails. The [mesh builder](../../../Gamedevelop/examples/tidewatch/actor-mesh.js) packs the surfaces, gear and weighted joints into one indexed skinned mesh per actor.

Feet use metres with +Y up and −Z forward. Each actor accepts `update(seconds, state)` with `idle`, `walk`, `attack`, `cast`, `hit` and `dead`. The consumer owns placement and facing. State entry restarts the visual action, and a held death state keeps its final pose. The humanoid attachment frames are `HandSocket.R` and `HandSocket.L`. Their local axes match the sculpt axes in bind pose. Each actor owns and disposes its geometry, material and skeleton. External attachments retain their own resource ownership.

## Checks

The [actor check](../../../Gamedevelop/examples/tidewatch/actor-check.mjs) uses the public factory. Run `node actor-check.mjs` from the example with its pinned dependencies installed. It checks weight sums and index bounds, deformed samples in all six states under rotated and translated placement, socket travel, independent poses, culling bounds and repeated disposal of geometry, material and skeleton texture.

| Actor | Bones | Vertices | Mixed-weight vertices | Triangles |
| --- | ---: | ---: | ---: | ---: |
| Courier | 20 | 3,618 | 587 | 6,864 |
| Warden | 19 | 3,572 | 594 | 6,740 |
| Amberback | 24 | 2,552 | 622 | 4,736 |

With Playwright Chromium available, `node actor-check.mjs /tmp/tidewatch-actors.png` reproduces the native four-view sheet. An installed Chrome can be selected with `CHROME_PATH`. For the 18 action samples, use `node actor-check.mjs /tmp/tidewatch-actions.jpg --poses`. The first render exposed a split at the courier's upper back. The revised cape bridges the seam, its lower trim follows the separate tails, and the warden has longer officer's coat panels that follow the hips. [Final actor views](../../../Gamedevelop/visual-cases/studies/character-joint-weights/evidence/tidewatch-actors.png)

Walk initially raised both boots by up to 0.14 m. The current pose uses sole or claw samples to set the body's visual height while preserving the placement root. Across 32 walk samples, the lowest skinned foot vertex was within 0.01 mm of the ground for either humanoid and within 7.32 mm for the amberback. Humanoids fall onto their backs, and the amberback folds the legs and rolls onto its side. A held death state reproduced the same rotations and position across a subsequent half-second. [Action samples](../../../Gamedevelop/visual-cases/studies/character-joint-weights/evidence/tidewatch-actions.jpg)

The [standalone Skill](../../../Gamedevelop/skills/threejs-character-sculpting/SKILL.md) covers character massing, topology, bind space, joint weights, socket fit and pose stress tests. The [independent elbow case](../../../Gamedevelop/visual-cases/records/character-joint-weights.md) contains the original fixture, reproduction commands, matched native panel and vertex measurements. At 86° the peak outside-edge stretch fell from 10.92× to 1.51×. The graded centre ring also shrank from 223.62 mm to 163.55 mm. The Skill passed the skill-creator frontmatter validator.

The track is ready for coordinator integration and whole-game camera and combat checks.
