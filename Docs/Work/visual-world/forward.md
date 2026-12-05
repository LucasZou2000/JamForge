# Last Ferry · forward transfer trial

A fresh worker used the dusk courier brief and the `threejs-world-composition` Skill at `9b46c04` on 2026-12-05. The only example consulted was the survey inside the package. The playable result takes a crate from a weighing shed through 57 orchard trees to a moored canal ferry, then back to the shed ledger. [Six browser views](/Users/lucas/Downloads/JamForge-Visual-20261205/forward/route-proof.jpg)

## Decisions carried into the blockout

| Skill prompt | Decision from the brief | When to revisit |
| --- | --- | --- |
| Trace actions, wrong turns and the return bearing | The doorway frames a gravel dogleg. A narrow orchard aisle ends at an irrigation stop and returns to the junction. At the outer bend the ferry pennant appears. From the returning headland the shed's wheel and three lit panes rise above the track. | Observe whether newcomers recognize the wheel or continue down the aisle. |
| Calibrate cues at play distance | First person, 1.59 m eye, 1.78 m height, 0.34 m radius, 3.05 m/s and 2.18 m reach. Olive crowns and warm timber frame mint route posts, delivery slips and ferry pennant against a mauve sky. | A rideable cart changes turn radius and clearance. A moving ferry changes the boarding joint. |
| Choose reusable parts after tracing the route | One metre per unit, +Y up. The furnished 8.2 × 7.2 m shed rotates its local +Z front 90° east. Its floor is at 0.645 m, its door is 2.24 × 2.63 m, and its roof lifts for inspection. Trees share stock geometry at individual ground roots. Crates sit at scale and deck-tray anchors. | The landing is a single fixed assembly. Repeating or moving it calls for a new assembly contract. |

The consuming world owns the shed sill, bank, gangway, deck and collisions. The gravel and its collision surface use one land field. The 2.22 m gangway runs from X 25.60 to 31.72 and overlaps the deck by 0.36 m. [Terrain and route](/Users/lucas/Downloads/JamForge-Visual-20261205/forward/terrain.mjs) · [Assembly and placement source](/Users/lucas/Downloads/JamForge-Visual-20261205/forward/world.mjs)

## Two corrections from the player's eye

- The first lamp washed the apples and scale pan into a yellow patch. At the same eye, lowering its intensity from 58 to 11 cd restored the individual fruit faces. The scale dial spans 128 px at 1200 × 750. [First lamp](/Users/lucas/Downloads/JamForge-Visual-20261205/forward/frames/01a-lamp-first.png) · [Final lamp](/Users/lucas/Downloads/JamForge-Visual-20261205/forward/frames/01-weigh-in.png)
- The mast overlapped a poplar across the water. Shifting the tree 5.4 m along the opposite bank cleared the mast against the sky at the same pose. The pennant spans 49 px and the 1.76 m keeper spans 51 px. The return wheel spans 42 px from the headland. [First bearing](/Users/lucas/Downloads/JamForge-Visual-20261205/forward/frames/04a-pennant-first.png) · [Corrected bearing](/Users/lucas/Downloads/JamForge-Visual-20261205/forward/frames/04-ferry-reveal.png) · [Home bearing](/Users/lucas/Downloads/JamForge-Visual-20261205/forward/frames/08-home-bearing.png)

## Crossing and delivery proof

The 158.12 m browser trip includes the irrigation-aisle detour. It used E at all three handoffs and the game's collision routine in steps of at most 0.10 m. Each crossing passed in both directions on the centreline and at ±0.66 m. The +0.92 m control hit the jamb or rail from both approaches. [Checks, poses and counters](/Users/lucas/Downloads/JamForge-Visual-20261205/forward/proof.json)

| Crossing | Traversal | Visible connection |
| --- | --- | --- |
| Shed threshold | 43/43 samples per passing line, 1 mm maximum sampled step and 0.85 m overhead clearance. | Ruts meet the sill squarely. On return the sign, bench and warm interior share the opening. [Outbound](/Users/lucas/Downloads/JamForge-Visual-20261205/forward/frames/02b-shed-out.png) · [Return](/Users/lucas/Downloads/JamForge-Visual-20261205/forward/frames/09b-shed-home.png) |
| Ferry gangway | 77/77 samples per passing line, 5.4 mm maximum sampled step. Three open-water probes rejected the body. | Rails and plank seams lead aboard. Looking back, the rails frame the gap in the orchard bank. [Outbound](/Users/lucas/Downloads/JamForge-Visual-20261205/forward/frames/05b-gangway-out.png) · [Return](/Users/lucas/Downloads/JamForge-Visual-20261205/forward/frames/07b-gangway-home.png) |

The 21 original frames include matched structural and dressed crossing views, two independent overviews, a reverse room view and a roof-open check with an adult proxy. [Land overview](/Users/lucas/Downloads/JamForge-Visual-20261205/forward/frames/11-land-overview.png) · [Canal overview](/Users/lucas/Downloads/JamForge-Visual-20261205/forward/frames/12-canal-overview.png) · [Room](/Users/lucas/Downloads/JamForge-Visual-20261205/forward/frames/10-weigh-home.png) · [Open roof](/Users/lucas/Downloads/JamForge-Visual-20261205/forward/frames/13-shed-cutaway.png)

## Run and limits

```sh
cd /Users/lucas/Downloads/JamForge-Visual-20261205/forward
node serve.mjs
```

Open the [local game](http://127.0.0.1:4793). WASD walks, dragging or arrow keys turn the camera, E interacts, and M opens the map. The slice includes Three.js 0.185.0 and its license. Run `node proof.mjs` with Playwright 1.58.2 and Chrome. `PLAYWRIGHT_MODULE` and `CHROME_BIN` can point to another installation. [Controller](/Users/lucas/Downloads/JamForge-Visual-20261205/forward/game.mjs) · [Proof script](/Users/lucas/Downloads/JamForge-Visual-20261205/forward/proof.mjs)

The Skill supplied the sequence from brief through crossings and acceptance. The worker supplied the body, layout, landmark shapes, fixed water level and palette. Chrome 158 on SwiftShader reported 54 draws and 172,990 triangles at the dressed ferry reveal and logged screenshot readback stalls. Human wayfinding, hardware frame timing and comparative quality remain unmeasured.
