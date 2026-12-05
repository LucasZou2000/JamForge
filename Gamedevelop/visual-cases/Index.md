# Portable visual case library

Choose a symptom below or search in English or Chinese. Read the case before opening a source pack. Six original browser experiments run from this folder. A seventh experiment measures original asset files with Python. Companion records point to the independent animation, building and spatial-batch fixtures.

| Case | Use when |
| --- | --- |
| [terrain-shared-crossing](records/terrain-shared-crossing.md) | Joined terrain reads as two compartments at play distance. |
| [surface-world-phase](records/surface-world-phase.md) | A stripe or mortar joint breaks across adjacent panels. |
| [camera-return-sightline](records/camera-return-sightline.md) | A landmark disappears when walking back along the same route. |
| [style-toon-bands](records/style-toon-bands.md) | A rounded silhouette looks flat or the shading obscures its profile. |
| [lighting-signal-bloom](records/lighting-signal-bloom.md) | A bright halo obscures the fixture or the approach remains dark. |
| [render-repeated-posts](records/render-repeated-posts.md) | Many copies of one mesh each cost a draw call. |
| [render-spatial-batches](records/render-spatial-batches.md) | An empty view submits every instance because the global bound remains visible. |
| [kit-open-threshold](records/kit-open-threshold.md) | A modular opening needs proof at body scale after assembly. |
| [motion-press-contact](records/motion-press-contact.md) | Interacting with one prop moves its neighbour or misses contact. |
| [motion-rig-compatibility](records/motion-rig-compatibility.md) | The feet move correctly but an attached prop or garment fails on another actor. |
| [model-export-anchors](records/model-export-anchors.md) | An optimized car loses wheel sockets or reverses the chase camera. |
| [motion-root-ownership](records/motion-root-ownership.md) | A character slips or gains the walk distance twice. |

## Search by symptom

Python 3.8+ is sufficient. Run the commands from this folder. The default search builds an in-memory BM25 index from the [editable catalog](catalog.json). Titles, symptoms, areas, IDs and aliases contribute terms. Latin terms use normalized, case-folded words. Unsegmented Chinese uses overlapping character bigrams. Use an area filter when terms such as “instances” describe different problems in rendering and animation.

```sh
python3 search.py "走回去时地标被遮挡"
python3 search.py --area rendering "many identical shapes draw calls"
python3 search.py --list
python3 search.py --build /tmp/visual-cases.bm25.json
python3 search.py --index /tmp/visual-cases.bm25.json --check
```

The first two queries retrieve the return-sightline and repeated-post cases. The [Regression queries](queries.json) cover both languages, overlapping vocabulary, explicit IDs and two empty results. The cached index includes the catalog digest. Rebuild it after editing the catalog. To add a case, retain a stable ID, supply fit, limits, comparison and evidence, add its symptoms and aliases, then add an independent phrasing to the queries.

## Run one comparison

Use the working directory for the replay you need. ZIP paths are relative to the folder where you extract the named archive.

| Replay | From the JamForge checkout | From an exported ZIP |
| --- | --- | --- |
| Case search, browser lab and root-motion probe | `Gamedevelop/visual-cases/` | Extract `visual-cases.zip` and enter `visual-cases/`. The root-motion probe also reads the two original animation ZIPs named in its case. |
| Building kit and whole-map route | `Gamedevelop/examples/ochre-fold/` | Extract `ochre-fold.zip` and enter `ochre-fold/`. The kit inspector and game share this directory. |
| Independent ticket press | `Gamedevelop/skills/threejs-animation/assets/ticket-press/` | Extract `threejs-animation.zip` and enter `threejs-animation/assets/ticket-press/`. The Skill guidance is under `threejs-animation/references/`. |

For the six browser comparisons, use the first row. With Node 18+ and npm, install the locked dependencies. For the interactive viewer, run a local server from this folder and open [the lab](http://127.0.0.1:8148/lab/). Choose a case, condition and camera. The nav refreshes the scene with an independent pose on each selection.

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

The root-motion probe reads the two original CC0 packages named in its case. The press and building replays require their named companion package or the JamForge checkout. All case measurements, search data, browser reproductions and compact comparison images here remain readable after copying this folder alone.

## Source coverage

The [source ledger](Sources.md) compares the exact local alternatives, identifies media-specific terms and points to a [hash manifest](sources.json) and optional [audit script](audit_sources.py). Six original r186 browser pages were run locally at 560 × 320 before building the lab. Other source studies inspected code, original textures or model data as their records describe. The supplied MiniMax trials contributed requirements and failure examples. The separate lab runs establish what these reproductions actually do. This collection has yet to undergo a controlled downstream-model trial.
