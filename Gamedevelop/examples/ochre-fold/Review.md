# Ochre Fold · a survey run

Collect a route card from the dispatch desk. Follow the cart track to the yellow signal in the chalk hollow and bring the signed card home. The level takes its shape from the collection point, the kiln yard, a climbing bend and the return sightline. It is a visual workflow trial in the Toolkit research collection.

## Run

From this directory, install the locked dependencies with `npm ci` and run `npm start`. Open [the local game](http://127.0.0.1:8146). WASD walks, left/right arrows or dragging turns, E uses the desk or signal, and R restarts. The desktop keyboard is the verified input. Browser dependencies are loaded locally through the import map.

Append `?blockout` for the still-playable envelope study, `?expanded` for individual grass meshes, or `?noShadows` for the light comparison. For verification, install a Playwright Chromium build with `npx playwright install chromium`, or set `CHROME_PATH` to the executable of an installed Chrome. Each capture starts its own loopback server on a free port and serves a snapshot of the source files it hashes. Each output directory must be new.

```sh
npm run capture -- /tmp/fold-game final
npm run capture -- /tmp/fold-meshes expanded
npm run capture -- /tmp/fold-light noShadows
npm run capture -- /tmp/fold-blockout blockout
```

Each run writes PNGs, source hashes, the surveyed cameras, collision results, browser and GPU information. The final and expanded modes warm the same 15 route poses and measure three passes with a synchronous one-pixel readback. The final run also opens the regular game and exercises pickup/reset using the keyboard. Use a local browser for the capture flags in the script.

## Brief to production

| Input or decision | Implementation and review |
| --- | --- |
| A first-person walk begins and ends indoors. | Adult eye 1.62 m, 0.30 m body radius, 1.80 m clearance, walking speed 4 m/s. Camera and interaction belong to the game. Confirmed in a roofed dispatch office, where the wall map previews the route. |
| Depart through a working yard, follow a readable curve, sign the card and return. | Five yawed lots grouped at one settlement root. Chimneys, drying pots, a cart and fence posts explain the turn. Outbound, a forked yellow signal rises above the pale quarry bank. In reverse the iron-red kilns and dark roofs lead back to the desk. |
| Ground changes land use over distance. | One sampled elevation field and one route supply grades, wear and placements. The paths to individual doors are in the same material field. Fence runs end before exposed strata and stone chips increase along the ruts. A sparse ridge encloses the distant view. |
| Buildings share construction but serve different tasks. | One kit supplies wall panels, roof, furnished room and local colliders. Two workshops, two stores and the dispatch office share kit resources. The consumer mounts each complete building at its finished floor, transforms local occupied boxes and places its own card at the dispatch socket. |
| A specific uncertainty could change production. | The brief left transport open. Choose a single walker who can turn inside the office. A controllable cart would require new width and turning tests. Both direction cues stay visible at eye height before adding decorative details. |

[Land and route source](land.js) · [Settlement assembly](settlement.js) · [Building kit](kit.js) · [Dressing](landscape.js) · [Player and review cameras](main.js)

## Visual revisions

The first blockout passed on its centreline while the 0.32 m lateral offset grazed a door jamb. A straight threshold segment now carries the body clear before the bend. In the blockout, the approach leads to a small cone and the return is bare. The finished quarry has two high pennants, irregular bedding and a lighter surface that starts in the worn track. The red kiln group is visible from the other approach. These observations cover the chosen views and route.

The first assembled cutaway exposed triangular soil patches through the floor. The consumer now clips the ground inside each rotated foundation. Stone joints and uninterrupted tile faces are visible in the matching cutaway. The desk card lies at its local surface socket. The ridge extends past the playable ground to close the corner exposed by the first overview.

## Provenance

The world, placement recipe, building geometry, plant silhouettes, textures, props and browser captures were authored for JamForge. The example ships source and compact evidence. Three.js r185 and Playwright 1.58.2 come from npm under their own licenses, with no third-party meshes, textures, fonts or audio in the scene. Background mountains, off-route banks and scenery are visual context. The verified paths cover the cart track, dispatch passage and five links between rooms and road. Broad exploration and target-device frame rate need their own checks.

## Browser evidence

| Check | Observed result | Captures |
| --- | --- | --- |
| Default player entry and interior | The printed card sits on the desk below the route map. The open side of the arch frames the yard from inside. Regular E/R input changes and resets the quest prompt. | [Starting game with HUD](evidence/gameplay.webp), [toward the desk](evidence/interior.webp), [looking out](evidence/outward.webp) |
| Foundation and hidden roof joint | Soil was visible through the floor in the earlier build. The matched final cutaway shows continuous flagstone faces and an independent roof group. | [Earlier floor](evidence/before-floor.webp), [final cutaway](evidence/cutaway.webp), [finished threshold](evidence/threshold.webp) |
| Kiln yard in both directions | The outbound fence stops beside the cart and kiln flame opening. On return, shutters, hanging signs and the dispatch gable line the curve. The doors open onto short aprons. | [Outbound](evidence/yardOut.webp), [inbound](evidence/yardHome.webp), [dispatch approach](evidence/returnYard.webp) |
| Workshop path | The original diagonal led through a wall fitting and a fence. The revised path clears the fitting by going straight out of the door, then bends through a fence opening to the road. | [Before](evidence/before-workshop-path.webp), [same camera after](evidence/workshopPath.webp) |
| Chalk crossing in both directions | Chips and ruts lead between exposed beds toward the yellow signal. On the return, the same curve frames clustered chimneys and red roofs past the last pale stones. | [Outbound](evidence/hollowOut.webp), [inbound](evidence/hollowHome.webp), [signal approach](evidence/signal.webp) |
| Composition at map scale | The roofs group beside the first bend and the quarry opens beyond the second. The alternate angle shows the flag above the bank and the return descent. | [Blockout](evidence/blockout-overview.webp), [blockout approach](evidence/blockout-hollowOut.webp), [overview](evidence/overview.webp), [opposite](evidence/opposite.webp) |

The route is **73.24 m each way** with an 11.50% maximum sampled grade. At 180 stations per direction, the capsule clears the centreline and both 0.32 m offset lines. All five door-to-room corridors passed with zero measured sill displacement. Each full room-to-road connection also passed in both directions. An independent sweep checked 914 positions along these five connections at the centre and at ±0.16 m, with all 2,742 body checks clear. Two approaches reached the visible signal desk and signed successfully. The central pole blocked the body, and a remote point 4.40 m from the pole could not sign. W/E/R key events exercised the full 1 → 2 → 3 delivery state sequence using the consumer's movement update and deterministic per-segment heading and time. This checks collision and objective wiring. Route-finding and enjoyment still need a human playthrough.

## Matched comparisons

Chrome 158.0.8127.108, Apple M2 / macOS arm64, WebGL2 ANGLE SwiftShader, 1100 × 640, DPR 1. Camera, viewport, seed, terrain, materials, exposure and shadow policy match within each A/B. Each capture records its source SHA-256s. Full-run data includes camera transforms and counts. [Raw measurements](evidence/runs.json)

| Comparison | Fixed view | Measured result |
| --- | --- | --- |
| Grass meshes → one instanced grass batch | [Individual draws](evidence/expanded-hollowOut.webp) and [batched](evidence/hollowOut.webp) | 1,180 → 16 submissions, 128,322 triangles in both frames. At native resolution 114 of 704,000 RGB pixels differed. The chip edge, tree silhouettes and ruts read alike. |
| Directional shadows off → cached shadows on | [Off](evidence/noShadows-yardHome.webp) and [on](evidence/yardHome.webp) | 51,640 pixels changed. Contact under the fence and roof edge makes the depth of the yard clearer. The static caster set updates when the cutaway changes. A moving caster would need its own invalidation. |

Over 45 synchronized route samples after 15 warm-up poses, individual grass meshes measured **142.5 ms median / 221.1 ms p95**, and the instanced variant **127.3 / 291.7 ms**. The lower median came with a higher p95. In an earlier pre-review run the individual meshes had the lower median (116.9 / 182.0 ms individual, 139.6 / 232.2 ms instanced). The final run includes the corrected signal desk and all five room-to-road connections. Other jobs shared the host. The reduction in draw submissions reproduces across both runs. Hardware frame rate and the magnitude of an interactive speed change remain open.

## Kit footprint

The factory is 34,345 bytes of source (10,941 bytes gzipped). In a four-building audit, sharing produced 14 distinct geometries and one material. Deeply independent copies used 39 of each. Three.js scene JSON occupied 6,382,884 versus 10,875,777 bytes. The shipped example uses the procedural source. A separate roof-only toggle at 900 × 560 submitted 21 versus 503 calls with the same 60,380 triangles. Nineteen of 504,000 pixels differed. Run the [kit audit](inspect-kit.mjs) with `node inspect-kit.mjs NEW_OUTPUT_DIRECTORY` to reproduce the door probes, ownership checks and browser comparison.
