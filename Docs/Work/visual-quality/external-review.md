# Switchback Mail return review

Use one fresh extraction of the issued ZIP for each model, verified against SHA-256 `d8d19f3ebcc8fffe96307f951f8a6626bfff07333c59d5d8f65ccca769cd1ea8`. Record the returned ZIP hash and the run's stated model, tools, elapsed time and deviations. Read the returned `result/Review.md`, overlay the returned files, run the supplied setup, start the documented local server, and open the public entry. Use the same browser, viewport, controls and machine for both reviews when available. Keep the original archives.

For each model enter a verdict and an evidence level separately. Use **pass**, **partial**, **fail** or **unassessed** for the verdict. Use **replayed**, **submitted only** or **unavailable** for the evidence. Record the command, camera, observed value or frame path under the check ID. Record an environment blocker as unassessed/unavailable and an observed game failure as fail/replayed. Record all IDs for both runs, including unavailable checks. The [shared interface and four briefs](../../../Gamedevelop/test/visual-suite-v2/tasks/Index.md) define the acceptance conditions.

| ID | What the reviewer checks | MiniMax verdict / evidence | DeepSeek verdict / evidence |
| --- | --- | --- | --- |
| W1 | Open the independent greybox. Locate both proxy yaws, the production assumption, whole-map and opposite views. | pending | pass / replayed |
| W2 | Walk room-to-route connections both ways with the specified body. Record clearance, grade and grounded thresholds. | pending | pass / replayed |
| W3 | At both critical crossings in both directions identify the next-turn cue, the change of land use and how to recover from a wrong turn. | pending | partial / replayed |
| W4 | Inspect the same camera before and after the submitted fix for a weak cue or obstructed route. | pending | pass / replayed |
| K1 | Load two rotated buildings. Check the factory, local axes/origin, footprints, anchors and local collision boxes against the shared interface. | pending | pass / replayed |
| K2 | Traverse the doorways with the specified body. Measure usable width, height and reachable service points after rotation. | pending | pass / replayed |
| K3 | Inspect a furnished interior under its closed roof, the removable roof joint, and the curved fitting at use distance and in reverse. | pending | pass / replayed |
| K4 | Verify resource sharing across kits and the stated sizes and renderer cost. | pending | partial / replayed |
| A1 | Trigger one instance and observe the idle one. Check the local pivot on a translated and rotated mount. | pending | partial / replayed |
| A2 | Advance a single update from immediately before release to immediately after release. Record event count, then check an adjacent update for a duplicate. | pending | pass / replayed |
| A3 | Advance across the complete cycle in one large update. Record total releases and the final ready state. | pending | pass / replayed |
| A4 | Try repeated input during playback, then reset and replay. Compare observed behavior to the declared policy. | pending | pass / replayed |
| A5 | Inspect at least five fixed-camera timestamps and measure pivot separation. Record whether the latch, release, raised hold and recovery are readable. | pending | partial / replayed |
| I1 | Enter the public game. Trace the actual building and signal modules into the rotated placements, including the mount. | pending | pass / replayed |
| I2 | With regular controls take the token, leave the room, release the signal, return the receipt and restart. Record input and any intervention. | pending | pass / replayed |
| I3 | Try a distant interaction and two reachable approaches. Record objective state before and after each input. | pending | pass / replayed |
| I4 | Walk the visible paths, through doorways and fence openings with the full body. Check both directions, the return landmark, occupied interior and overview. Record the delivered route length, grade, clearance and headroom. | pending | pass / replayed |
| I5 | Inspect the matched rendering comparison at native size. Verify the single switch, camera, resolution, settings and served source hashes. Record the relevant counter or timing and visible trade-off. | pending | pass / replayed |

When several checks share a cause, attach the same defect reference to the affected rows. Report results by check ID so a missing capture can be distinguished from a broken interaction.

Record the Skills and case IDs each run says it consulted. Trace one reported use to the submitted code or visible result when evidence permits. Record top retrieval misses separately from model execution errors and reviewer environment failures. Compare both runs row by row with their conditions attached. A claim about the effect of a Skill requires a same-model comparison on the same brief with that input varied. This pair can establish which requirements each delivered game meets.

The [DeepSeek acceptance record](deepseek-return.md) gives the evidence and qualifications for each row. MiniMax is pending.
