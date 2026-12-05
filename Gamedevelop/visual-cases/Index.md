# Portable visual case library

Choose a symptom below or search in English or Chinese. The library contains six small browser comparisons, a Python root-motion probe, and editable studies of a tide station, a ticket press, spatially batched beacons and a flexing character joint. Each record identifies its source, evidence and replay requirements. The whole-map game has its own package.

| Case | Use when |
| --- | --- |
| [terrain-shared-crossing](records/terrain-shared-crossing.md) | Joined terrain reads as two compartments at play distance. |
| [surface-world-phase](records/surface-world-phase.md) | A stripe or mortar joint breaks across adjacent panels. |
| [camera-return-sightline](records/camera-return-sightline.md) | A landmark disappears when walking back along the same route. |
| [camera-module-framing](records/camera-module-framing.md) | A building turns on its lot and its inspection camera now shows the wrong face. |
| [code-camera-boom-clearance](records/code-camera-boom-clearance.md) | The centre ray misses a narrow post beside a follow camera. |
| [code-fixed-step-jump](records/code-fixed-step-jump.md) | A jump at a ledge or just before landing succeeds at only one display rate. |
| [code-atlas-action-clock](records/code-atlas-action-clock.md) | An atlas animation changes duration when presentation rate changes. |
| [model-faceted-markings](records/model-faceted-markings.md) | A painted marking on a tapered or low-poly shell floats or becomes buried. |
| [style-toon-bands](records/style-toon-bands.md) | A rounded silhouette looks flat or the shading obscures its profile. |
| [lighting-signal-bloom](records/lighting-signal-bloom.md) | A bright halo obscures the fixture or the approach remains dark. |
| [render-repeated-posts](records/render-repeated-posts.md) | Many copies of one mesh each cost a draw call. |
| [render-spatial-batches](records/render-spatial-batches.md) | An empty view submits every instance because the global bound remains visible. |
| [kit-open-threshold](records/kit-open-threshold.md) | A modular opening needs proof at body scale after assembly. |
| [model-interior-sightlines](records/model-interior-sightlines.md) | A roofed room hides its fittings or exit, or an isolated building loses contact after placement. |
| [model-cutaway-occlusion](records/model-cutaway-occlusion.md) | A cutaway beam conceals the bench or label being inspected. This field trial keeps its final image. |
| [world-gdd-route](records/world-gdd-route.md) | A delivery brief needs a blockout, a return landmark and a contract for the building kit. |
| [motion-press-contact](records/motion-press-contact.md) | Interacting with one prop moves its neighbour or misses contact. |
| [motion-rig-compatibility](records/motion-rig-compatibility.md) | The feet move correctly but an attached prop or garment fails on another actor. |
| [model-export-anchors](records/model-export-anchors.md) | An optimized car loses wheel sockets or reverses the chase camera. |
| [motion-root-ownership](records/motion-root-ownership.md) | A character slips or gains the walk distance twice. |
| [character-joint-weights](records/character-joint-weights.md) | A sculpted joint deforms poorly when its rig bends. |
| [render-coastal-garden-looks](records/render-coastal-garden-looks.md) | A stylized finish washes out the scene or fails to match the unprocessed view at the split. |

## Courier character and illustrated UI

| Intent | Study |
| --- | --- |
| Build a HUD and quest journal in a shared illustrated style | [Postal stationery in the playable HUD](records/ui-illustrated-courier.md) |
| Refine the back silhouette, face and action handoffs on an articulated courier | [Courier sculpt and locomotion](records/character-courier-handoff.md) |
| Decide whether a directional face shadow map helps at this camera | [Same-mesh face lighting comparison](records/render-face-threshold.md) |
| Repair a floating cape stripe, buried sling or disconnected lantern handle | [Lantern apprentice connections](records/character-lantern-connections.md) |
| Choose a quick cartoon hand for a prop at the gameplay camera | [Round fist and short thumb](records/character-round-grip.md) |
| Try the Skills on a separate brief | [Fishing commission and lantern apprentice](records/production-sunny-transfer.md) |
| Study the user-supplied films, games and open renderers | [Valley flight and reference audit](records/style-valley-flight.md) |
| Leave construction space inside a rounded toy landscape | [Choo-Choo World and its art breakdown](records/style-wooden-railway.md) |

## Japanese sunny cartoon assets

The [harbor street style collection](styles/japanese-sunny/Index.md) groups nine original Tidewatch models, with close portraits, paired revision captures, editable source and an orbit gallery. Search for the asset, its style, or a visible problem.

| Market | Street fixtures | Planting |
| --- | --- | --- |
| [Indigo fish stall](records/style-sunny-fish-stall.md) | [Pillar mailbox](records/style-sunny-pillar-mailbox.md) | [Mikan tree](records/style-sunny-mikan-tree.md) |
| [Iced fish crate](records/style-sunny-ice-crate.md) | [Harbor lantern](records/style-sunny-harbor-lantern.md) | [Hydrangea](records/style-sunny-hydrangea.md) |

[Working wharf, with the fishing skiff, drying net and carp windsocks](records/style-sunny-working-wharf.md)

## Search by symptom

Python 3.8+ is sufficient. Run the commands from this folder. The default search builds an in-memory BM25 index from the [editable catalog](catalog.json). Titles, symptoms, areas, IDs and aliases contribute terms. Latin terms use normalized, case-folded words. Unsegmented Chinese uses overlapping character bigrams. Use an area filter when terms such as “instances” describe different problems in rendering and animation.

```sh
python3 search.py "走回去时地标被遮挡"
python3 search.py --area rendering "many identical shapes draw calls"
python3 search.py --list
python3 search.py --build /tmp/visual-cases.bm25.json
python3 search.py --index /tmp/visual-cases.bm25.json --check
```

The first two queries retrieve the return-sightline and repeated-post cases. The [Regression queries](queries.json) cover both languages, overlapping vocabulary, explicit IDs and expected empty results. The cached index includes the catalog digest. Rebuild it after editing the catalog. To add a case, retain a stable ID, supply fit, limits, comparison and evidence, add its symptoms and aliases, then add an independent phrasing to the queries.

## Search the surveyed materials

The [material catalog](materials.tsv) includes all 228 intake IDs, with 70 primary, 140 backup and 18 expansion entries. Searches match the source title, the observed technique and the survey handoff. Results give the evidence row and publisher link. Evidence from a local file, code-only delivery or upstream reference remains visible on each result.

```sh
python3 search.py --materials '划艇 船桨'
python3 search.py --materials --rank backup '木栈桥'
python3 search.py --materials --style HD-2D --list
python3 search.py --materials --check
```

Tidewatch's active production family is Japanese sunny cartoon. The source catalog retains the other style tags for visual research. A query can combine results from several source families when comparing a particular model, material or camera technique. The worked cases use the default search. To refresh the material catalog from the checkout, run `python3 build_materials.py`. The export includes the catalog and searches without the downloaded assets.

## Run one comparison

Start in `Gamedevelop/visual-cases/` in the checkout or extract `visual-cases.zip` and enter `visual-cases/`. Choose the directory for the study. Each browser study installs its own locked dependencies with `npm ci`.

| Replay | Working directory | Entry point |
| --- | --- | --- |
| Six browser comparisons | Library root | Interactive viewer and capture commands below |
| [Character joint weights](records/character-joint-weights.md) | Library root | Run `node studies/character-joint-weights/capture.mjs` to capture the posed sleeve and measure its vertex edges and joint diameter. |
| [Tide station](records/model-interior-sightlines.md) | `studies/tide-station/` | Start `npm run preview`, then run `npm run capture -- NEW_DIRECTORY` in another shell in the same directory. |
| [Ticket press](records/motion-press-contact.md) | `studies/ticket-press/` | Run `npm test` for contacts and independent playback, or `npm run capture` for the timed browser study. |
| [Spatially batched beacons](records/render-spatial-batches.md) | `studies/beacons/` | Run `npm run capture -- NEW_DIRECTORY` for four cameras and three submission modes. |
| [Root-motion probe](records/motion-root-ownership.md) | Library root | Pass the two original animation archives to `python3 lab/root_travel.py`. |
| [Building kit and whole-map route](records/world-gdd-route.md) | `Gamedevelop/examples/ochre-fold/` in the checkout, or `ochre-fold/` from the separate `ochre-fold.zip` | Run `node inspect-kit.mjs` for the kit or `npm start` for the playable route after `npm ci`. |

For the six browser comparisons, use Node 18+ and npm. For the interactive viewer, run a local server from the library root and open the lab. Choose a case, condition and camera. The viewer refreshes the scene with an independent pose on each selection. [Local lab](http://127.0.0.1:8148/lab/)

```sh
npm ci
python3 -m http.server 8148 --bind 127.0.0.1
```

For automated replay, install Chromium once with `npx playwright install chromium`, or select an installed Chrome using `CAPTURE_CHANNEL=chrome`. The capture command starts its own short-lived loopback server. Supply a new output directory. Omit the case ID to run every browser comparison.

```sh
npm run capture -- /tmp/visual-paving-run surface-world-phase
npm run capture -- /tmp/visual-all-cases
```

The [capture runner](lab/capture.mjs) saves full-size matched PNGs, a smaller labeled pair and measurements. Assertions verify the camera match, 640 × 360 drawing buffer, behaviors of each experiment, observed pixel changes and browser errors. The [nine captured pairs](evidence/results.json) include both directions on terrain and sightlines. The report pins the render-source hashes. The first lab milestone was `cbde81206c0890f5c523d1b4bda188d2541dc978`. The final sightline pair sets the eye exactly 1.62 m above the surface. Timings for lights and repeated geometry use a warmed 24-pose lateral traverse, 48 samples and a synchronous one-pixel readback. The stored result identifies the browser and software renderer. Re-run on the target machine to obtain its costs.

## Source coverage

The [source ledger](Sources.md) compares the exact local alternatives, identifies media-specific terms and points to a [hash manifest](sources.json) and optional [audit script](audit_sources.py). Six original r186 browser pages were run locally at 560 × 320 before building the lab. Other source studies inspected code, original textures or model data as their records describe. The supplied MiniMax trials contributed requirements and failure examples. The separate lab runs establish what these reproductions actually do. This collection has yet to undergo a controlled downstream-model trial.
