# Sample a sprite atlas at the elapsed time of the action

`code-atlas-action-clock` · animation · variable-duration flipbook replay

A signal lamp should hold its lit pose while the game waits for a response. It flashes past on a fast display if drawing advances the atlas by one cell. Even a stable nominal frame rate can shorten the lit pose when an artist gave each cell a different duration.

## Source and implementation

In A05, Wolfger Schramm's `@spearwolf/twopoint5d` 0.25.0 reads Aseprite frame durations in milliseconds and converts them to seconds. Its animation table stores cumulative end times. Its sprite shader uses the shared time uniform plus an instance offset, selects the playback mode and searches those end times for unequal holds. The source implements the return leg of ping-pong by reflecting time. These observations come from the published JS package at git revision `d070c3e`. [Aseprite import](https://github.com/spearwolf/twopoint5d/blob/d070c3e78dcac7a5f6065f1792236eca7cb27aba/packages/twopoint5d/src/texture/AsepriteJson.ts#L473-L489) · [Timing table](https://github.com/spearwolf/twopoint5d/blob/d070c3e78dcac7a5f6065f1792236eca7cb27aba/packages/twopoint5d/src/texture/FrameBasedAnimations.ts#L329-L350) · [Shader lookup](https://github.com/spearwolf/twopoint5d/blob/d070c3e78dcac7a5f6065f1792236eca7cb27aba/packages/twopoint5d/src/sprites/features/AnimatedFrames.ts#L70-L109)

For a small CPU-side clip, the following representation makes boundaries easy to inspect. Store the cells in playback order and build cumulative ends once. Given the action's elapsed time, find the first end strictly greater than the sample time using binary search. An exact boundary enters the next cell. Looping uses elapsed time modulo the cycle duration. A one-shot clamps to the last cell. For ping-pong, append the interior cells in reverse order so each endpoint receives its authored hold once per cycle. A one-cell clip keeps its single hold. [Original Python sampler](../lab/code_atlas_action_clock.py)

For equal-length frames, `floor(elapsedSeconds × authoredFPS)` gives the cell directly, followed by wrap or clamp. The V13 survey tested this on Reactorcore's 18-cell FireBlast strip at a chosen 15 fps. At 0.2 s, simulated 30 and 60 Hz both rendered the fourth frame. Advancing once per draw produced the seventh and thirteenth frames. The recorded browser comparison used one-based labels. The replay below uses zero-based indices and a newly authored variable-duration sequence. [V13 comparison program](../../../Docs/Work/visual-survey/appearance-probe.mjs) · [Recorded renders and measurements](../../../Docs/Work/visual-survey/appearance-render.json)

## Measured playback

The four cells hold for 80, 40, 180 and 100 ms respectively. Cell 2 is the long lit pose. Each schedule starts on cell 0 at action onset. The short schedule issues just three draws at 16, 52 and 200 ms.

| Draw schedule to 200 ms | Draws | Elapsed-time cell | One cell per draw |
| --- | ---: | ---: | ---: |
| 30 Hz | 6 | 2 | 2 |
| 60 Hz | 12 | 2 | 0 |
| Long frame | 3 | 2 | 3 |

The regular loop starts cells at 0, 80, 120 and 300 ms. At 130 ms, averaging the four holds would show cell 1 while the authored timing calls for cell 2. The ping-pong sequence is `0, 1, 2, 3, 2, 1` with a 620 ms cycle. At 399, 400, 579, 580, 619 and 620 ms it selects `3, 2, 2, 1, 1, 0`. The one-shot still holds cell 3 at 620 ms. The numerical replay checks those boundaries, a time before onset and a single-cell ping-pong.

```sh
python3 lab/code_atlas_action_clock.py
```

Run from the case-library root. Share a clip table across actors and give each triggered action its own start time on the gameplay clock. A delayed draw can skip cells. If a cell crossing triggers sound, damage or a state transition, process the crossed markers in the simulation and let drawing sample its current pose. This replay measures timing and frame selection. Atlas UV rotation, trim offsets, pivots and texture filtering need their own image or mesh checks.

A05's library code is Apache-2.0. The package was inspected as source, including its GPU lookup. The Python replay executes independently using original integer cell IDs and durations. V13's publisher marks the sprite pack CC0. Its archive and the A05 demo media are external to this replay. [A05 license](https://github.com/spearwolf/twopoint5d/blob/d070c3e78dcac7a5f6065f1792236eca7cb27aba/LICENSE) · [V13 author and asset license](https://opengameart.org/content/fire-smoke-animations) · [A05 archive fingerprint](../../../Docs/Work/visual-survey/interaction-evidence.tsv) · [V13 source ledger](../../../Docs/Work/visual-survey/appearance-sources.tsv)
