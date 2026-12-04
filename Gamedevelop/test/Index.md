# Three.js modeling trials

Build a stylized coastal settlement in three rounds. Each task has its own brief and browser evidence. The owner assigns and runs the trials.

## Task list

| Task | Brief | Required earlier builds | What the owner can check |
| --- | --- | --- | --- |
| [01](task01/Task.md) | Net mender's cottage | — | Shell assembly, a real doorway, and furnished interior |
| [02](task02/Task.md) | Windbreak courtyard | — | Two passages, wall thickness, and paved ground contacts |
| [03](task03/Task.md) | Pocket beach | — | Sloping land, wet sand, waterline, and terrain graft |
| [04](task04/Task.md) | Boardwalk span | — | Snap fit of repeated pieces and underside supports |
| [05](task05/Task.md) | Stone garden steps | — | Two mating elevations and a continuous route |
| [06](task06/Task.md) | Coastal rock cluster | — | Sculpted profiles, contact, and repeated appearances |
| [07](task07/Task.md) | Open skiff | — | Bow and stern shape, hull thickness, and flotation datum |
| [08](task08/Task.md) | Pier lantern | — | Small curved parts, glazing, and a light socket |
| [09](task09/Task.md) | Fish market stall | — | Canopy assembly, counter scale, and one-sided graphics |
| [10](task10/Task.md) | Trail waymarker | — | Transformable arms and readable signs from the approach |
| [11](task11/Task.md) | Beach cottage | 01, 03 | Building placement, beach graft, and approach |
| [12](task12/Task.md) | Working pier | 04, 07, 08 | Repeat assembly, mooring, and land-to-dock contact |
| [13](task13/Task.md) | Fish market frontage | 08, 09 | Reused stalls, a clear aisle, and visible fronts and backs |
| [14](task14/Task.md) | Dune stair trail | 05, 06 | Fit at terraces and a route through changing elevation |
| [15](task15/Task.md) | Village lane | 01, 02, 10 | Rotated buildings and a lane-to-courtyard connection |
| [16](task16/Task.md) | Lantern alley | 08, 09 | Night readability and a controlled bloom comparison |
| [17](task17/Task.md) | Windbreak grove | 06, 10 | Dense repetition with measurable render work |
| [18](task18/Task.md) | Hill overlook | 05, 10 | Sightlines and a landmark readable at two scales |
| [19](task19/Task.md) | Upper workshop yard | 02, 09 | An original furnished bay integrated into a reused court |
| [20](task20/Task.md) | Coastal settlement map | 11–19, incorporating 01–10 | All tiles, 12 joins, a continuous route, and whole-map cost |

Assign 01–10 independently. Hand their accepted `result/` folders to 11–19 as the named inputs. Assign 11–19 in parallel once their inputs are ready. Start 20 with all nine scene results and the small assets they import. Keep the input revisions available with each result. If an input is still arriving, mark any stand-in in the review and replace it before accepting the integration.

## Run a trial

Give the agent one brief, the shared handoff, and the tile contract when applicable. For a skill trial, provide [threejs-asset-modeling](../skills/threejs-asset-modeling/SKILL.md) or its [installable ZIP](../skills/threejs-asset-modeling.zip). Give each run the same named inputs and a fresh output folder. Record the model, reasoning effort, skill revision, input revisions, time allowance, and browser access. For a paired baseline, use a clean workspace containing the same brief, shared contracts, and frozen inputs, with modeling skills absent. Match model, effort, time, and tools across both runs. Score the results before revealing the trial condition when practical.

## Shared handoff

- Use metres, +Y up, +X east, and +Z forward for standalone assets and south on the map. Place an asset's root at ground contact and centered on its main footprint unless the brief defines a deck, water, or terrain datum. Use the task's required anchor coordinates and creative direction. Across the suite, aim for readable stylized forms, weathered timber, stone, muted greens, and restrained painted accents.
- Keep editable source and a browser preview under `taskNN/result/`. Provide `piece.js` as a browser ES module exporting `createPiece()`. It may return a promise. The resolved object has `root` as one identity-transform `THREE.Group`, `anchors` as a map of named local `[x, y, z]` points, and an idempotent `dispose()` for resources created by the factory. Use named child parts where the brief needs isolation or editing. Resolve `three` to one Three.js r185 runtime in the consumer and keep additional imports or assets relative to the source.
- Make the piece importable without running its preview. Keep cameras, preview lights, postprocessing, and any display-only ground or shared sea in the preview entry. Model emissive fixtures and expose their sockets as part of the piece. Scene tasks import the specified piece factories and transform their assembly roots. Record imported paths, revisions, and any local adapter in `Review.md`.
- Include a runnable preview with its launch command, screenshots under `evidence/`, and `Review.md` under `result/`. Use real browser captures at 1280×720 and DPR 1 where available. State the actual viewport, browser, and scene settings. Provide the brief's views, including an independent angle on the least visible detail. Use 1.62 m above a clear walking surface for standing views. Inspect the screenshots at useful scale.
- In `Review.md`, link each view and state what it reveals. For a visual fix, record the visible issue, the source change, and a matching recapture. For details that pass on the first render, record the observable checks. Include placement dimensions, any open checks, and tool blockers. Record renderer draw calls and triangles for a representative frame when available. For requested A/B comparisons, hold camera, drawing-buffer size, and shadow refresh conditions fixed and report the change along with the matched images.

## Scene tile contract

Tasks 11–19 each produce a **32 × 32 m** tile. The factory root stays at local `(0, 0, 0)` and the tile footprint is `x, z ∈ [-16, 16]`. Use the grid below for task 20. Each cell gives a task number; the row and column coordinates are world tile-center coordinates in metres. Tile roots are translated to `(x, 0, z)`.

| World Z | West x = −32 | Center x = 0 | East x = +32 |
| --- | --- | --- | --- |
| −32 · heights | 17 Windbreak grove | 18 Hill overlook | 19 Upper workshop yard |
| 0 · village | 14 Dune stair trail | 15 Village lane | 16 Lantern alley |
| +32 · coast | 11 Beach cottage | 12 Working pier | 13 Fish market |

Use the following terrain heights in the outermost 2 m of each tile. In the expressions, `z` is **tile-local** and positive to the south. The formulas meet at the north–south joins and give identical profiles at the east–west joins. Include the change in slope at `z = +2` on the coastal side boundaries.

| Row | Walking or terrain surface `y` in the edge band |
| --- | --- |
| Heights, 17–19 | `3` |
| Village, 14–16 | `2 - z / 16` |
| Coast, 11–13 | `1 - max(0, z - 2) / 6` |

- At the middle of each edge shared with another tile, leave a 2 m clear path centered on that edge. The walking surface follows the edge height and meets the next tile within 0.02 m. Connect each of those paths through the tile. Give each shared edge an anchor named `north`, `south`, `west`, or `east` at its midpoint on the walking surface. North is `z = -16`; west is `x = -16`. Keep props and rail ends clear of the path. An edge on the map perimeter needs a scene-appropriate finish.
- Use `#8e9b75` for edge land and `#b6a080` for edge paths. On the coast, blend the edge land color toward `#d5ba8b` between local `z = 0` and `z = 4`, keeping the path color at the marked crossings. Shape, plant, pave, and light the tile interior for the local brief. Bring detailed surfaces into the edge band with a gradual transition.
- The coast meets the shared sea at `y = 0`, around local `z = +8` on the east and west edges. Coast previews can show their own water for inspection. Export the terrain and structures from each tile; task 20 supplies the common water surface and scene lighting. Connect piers, thresholds, and stairs at the specific local levels in your layout.

## Review the results

Score each dimension from 0 to 2. Give 0 for missing evidence, 1 for a partial result, and 2 when the task's observable checks pass. Record a task-specific example for each score and flag browser or input blockers in the review.

| Dimension | Evidence for a 2 |
| --- | --- |
| Form and finish | The brief's silhouette, materials, thickness, and functional details read at the required distance. |
| Assembly and reuse | The editable piece imports, has clear contacts and passages, and fits its declared anchors and source inputs. |
| View coverage and iteration | The actual browser frames show the critical surfaces from the stated poses, with visible checks and any revisions documented. |
| Rendering | The lighting preserves form and readable materials. Required pass or batch comparisons use matched conditions with observed results. |

For task 20, use its join table and crossing views when scoring assembly. For timing comparisons, warm the route and record median and 95th-percentile frame times for the same traversal on the same browser and hardware.
