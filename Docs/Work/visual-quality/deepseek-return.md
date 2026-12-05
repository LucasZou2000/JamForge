# Switchback Mail — DeepSeek return

Reviewed 2026-12-05 against the issued four briefs, shared interface, and all 18 frozen review rows. **14 pass, 4 partial.** The game completes using keyboard input. The strongest issues concern the signal's mounting convention, kit height metadata, and readability from a player's camera.

The owner identified the entrant as DeepSeek. The return gives no exact model version and reports about 61 minutes, Node 22.23.2, Three r185 and Playwright 1.58.2. It contains 60 PNGs across W/K/A/I. Reviewer used a fresh copy of the issued bundle, its pinned libraries, Node 25.2.1, Chrome 158.0.8127.108, ANGLE Metal on Apple M2, 1100 × 640 at DPR 1. The original ZIPs were kept intact.

| Archive | SHA-256 |
| --- | --- |
| Issued Switchback Mail | d8d19f3ebcc8fffe96307f951f8a6626bfff07333c59d5d8f65ccca769cd1ea8 |
| Returned result | a95f49c9302c11c87b7a77187b0abc410c1cac574d59599ce2411533d6c5c308 |

## Acceptance

| ID | Verdict | Evidence | Reviewer observation |
| --- | --- | --- | --- |
| W1 | pass | replayed | Independently loaded views `overview` and `opposite`. Proxies face 0° and −90°. The production assumes a static relay. The return documents that moving it would require changing signal attachment. |
| W2 | pass | replayed | Capsule radius 0.30 m, height 1.80 m. Both route directions measured 103.09 m, peak sampled grade 10.83%, minimum side clearance 0.32 m. Both thresholds gave 0.06 m sill error. |
| W3 | partial | replayed | The gate flag and skyline roof aid the uphill return. Salt-stair piers mark the crossing. In the reverse stair view the bend, terrace lip and route share similar tan values. Following the route ribbon works, but the four eye-level views give little specific guidance for recovering after leaving it. |
| W4 | pass | replayed | Toggled `beforeHedge` at `gateHome`. Both renders used eye (−21.283, 6.082, −4.906), identical quaternion, FOV 66°. The low hedge reveals the right post, flag and doorway. This demonstrates a sightline fix. |
| K1 | pass | replayed | `makeMailBuilding` returns the floor-centered +Z-front kit. Standalone placements used 0.38 and −0.72 radians. The sort/relay fixtures export 52/43 local boxes, world-transformed service anchors and distinct floor footprints. |
| K2 | pass | replayed | Local sweeps clear both sills. Sampled player-centre corridor is 1.02 m with a 0.60 m body. Sampled kit overhead is 2.25 m. Integrated passage and actual token/lever interaction corroborate reachability. The inspector separately hardcodes its nominal 1.50 m opening. |
| K3 | pass | replayed | Closed-roof rooms contain a sorting carousel and relay desk/crank. `carouselUse`, `carouselUnder` and `sortRoofJoint` show tray rim, underside brackets, pedestal and lifted roof joint. A detached rooftop detail is visible in the exterior, described below. |
| K4 | partial | replayed | Two buildings use 21 distinct geometries, 3 materials and 14,192 triangles. Kit overview reports 39 calls. Floor-relative top vertices from precise Three.js bounds are 7.325/5.925 m including roof trim. Exported footprint.height gives 6.95/5.75 m. |
| A1 | partial | replayed | Second instance remains ready and its tip stays still. The physical hinge tracks its bearing on translated/yawed mounts. The shared interface puts the root origin at the fixed pivot, but `signal-arm.js` puts that hinge at local (0,1.18,0). `inspect-motion.mjs` defines its expected pivot using the same 1.18 m offset, so its reported zero separation coexists with this contract discrepancy. |
| A2 | pass | replayed | Independently called `update` with elapsed increments 0.549999, 0.000002, 0.000001 s. Returns were 0, 1, 0 with one cumulative release. |
| A3 | pass | replayed | One 10 s update crossed the 3.85 s cycle. One release and final phase ready. |
| A4 | pass | replayed | Busy trigger returned false. Reset returned the device to ready and replay emitted one release. |
| A5 | partial | replayed | Eight fixed poses cover ready, latch travel, release, swing, hold and recovery. Bearing separation 0 m. The raised silhouette and recovery read from this camera. At 0.35 and 0.55 s the blade is still at 113.45° and the distinguishing motion is a small latch next to a dark bearing, making release hard to distinguish visually. |
| I1 | pass | replayed | Regular entry loads actual world, kit and signal modules. The relay sits at −90° with signal base/plinth top at y=5.47 m. The mechanism sits in world space on the static relay. The 1.18 m hinge offset is covered in A1. |
| I2 | pass | replayed | Public page E takes the token and R resets. Separate full route used actual Playwright W, arrow and E/R key events. The review hook only advanced the clock and exposed read-only positions for steering. No teleport, direct pose writes or direct interaction calls. Stages 0→1→2→3→4, return path total 204.1 m, R→0. This is a deterministic input replay with position feedback for steering. |
| I3 | pass | replayed | Distant attempt at 38.07 m leaves stage 1. SW/NW lever attempts at 1.49/1.50 m each give stage 1→2. These isolated checks use review-positioned starts. I2 independently reached the lever by walking. |
| I4 | pass | replayed | Full-body crossing probes pass both directions. Door-to-door sampled route 98.51 m per direction, grade 10.83%. Gate/stair widths 1.56/1.98 m. Doors 1.60 m wide, 2.23 m overhead, 0.43 m clearance. Furnished rooms, overview and gate-framed return landmark visible. |
| I5 | pass | replayed | Matched native exterior frames at (−26,6.48,−6.8), FOV 58°. Shadows on/off change calls 92→30 and triangles 57,850→40,386. Cast shade visible on ground and facade. All five served-source SHA-256 values match the game manifest via separate HTTP reads. Timing is a CPU submission loop. |

## Case observations

- **Art and assembly.** The sort hall cupola gives the return trip a useful skyline cue. In both native exterior frames a lone brass dash hangs to the right of the pole. The kit places the accent at x=0.55 m beside the pole at x=0, with no connecting arm. The shadow comparison leaves it visible in both variants. The close lever view also places a dark handle over dark trim, even though the interaction is reachable.
- **World composition.** The raised gate flag and framed return building are effective. The large similarly coloured slopes and repeated parallel retaining segments make the two stair-side views less informative about a wrong turn. The matched hedge intervention is a positive example of revising a single occluder at the same pose.
- **Code reuse and evidence.** The real W/K/A factories and collision model support a full shift. The return openly documents that its 14-check game capture directly sets facing and calls interaction. Independent keyboard replay and the root-to-hinge measurement show why behaviour and coordinate conventions deserve separate evidence in this particular case.

## Inputs and interpretation

The entrant reports consulting world composition, asset modeling and animation Skills and nine cases: `terrain-shared-crossing`, `surface-world-phase`, `camera-return-sightline`, `style-toon-bands`, `lighting-signal-bloom`, `render-repeated-posts`, `kit-open-threshold`, `motion-press-contact`, `motion-root-ownership`. The gate return sightline can be traced to the paired camera frames. The case list is self-reported. Retrieval ranking and misses are unverified. This single run supplies no controlled comparison of model or Skill quality. Keep these examples with the trial record.

## Reproduction

Unpack the original issued ZIP in a new directory. Place the returned `result/` next to `setup.py`. From that folder run the commands below. The motion and game captures overwrite evidence in the working copy. World and kit accept explicit output directories.

```sh
python3 setup.py
export CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
node result/kit/inspect-kit.mjs
node result/motion/inspect-motion.mjs
node result/world/capture.mjs "$PWD/review-world"
node result/kit/capture.mjs "$PWD/review-kit"
node result/motion/capture.mjs
node result/game/capture.mjs
python3 -m http.server 8178 --bind 127.0.0.1
```

Use `/result/game/index.html` for the public entry. Reviewer-added scripts `review-dom.mjs` and `review-cameras.mjs` in the temporary extracted root take the server origin as their sole argument. The standalone world before/after URLs use `/result/world/index.html?review&beforeHedge` and `?review`, then `window.review.view('gateHome')`.

Native integrated evidence from the new run includes `result/game/evidence/04-sort-counter.png`, `10-relay-lever.png`, `15-overview.png`, `16-return-landmark.png` and `18-shadows-on.png`. The reviewer captured W4 in `review-world/before.png` and `after.png` under the review workspace.
