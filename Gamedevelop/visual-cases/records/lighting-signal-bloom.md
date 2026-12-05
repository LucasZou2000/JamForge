# Keep a lamp halo separate from light on the floor

`lighting-signal-bloom` · lighting · reproduced in the standalone lab

MiniMax Task 16 used window and lantern emissives, fill and real point lights in a dusk alley. Its saved on/off pair added fourteen draw calls. For a new environment, inspect the signal and the nearby walking surface with the camera, exposure and direct light fixed.

| Local alternative | Practical use |
| --- | --- |
| L01 Three.js selective bloom | The original page lets a sphere join or leave the bloom layer. An object mask can exclude other bright objects regardless of luminance. |
| L05 pmndrs BloomEffect | The luminance stage selects bright input before mipmap blur. This is simpler when only intended fixtures exceed the cutoff. |

Here two emissive cores and two point lights illuminate an original footway. Use a shared HDR composer with one render pass and one output pass in both modes. Toggle only `UnrealBloomPass`, with threshold 1.0. The pilot at strength 0.70 and radius 0.28 spread the near glow across the sky. Strength 0.16 and radius 0.08 keep the near post and direction of travel readable. The cap still merges with the core in the halo, a cost if that cap is an interaction cue. A scene with a sun disk or bright water may need the L01 mask. [Source and rights](../Sources.md#camera-style-light-and-submissions) · [Implementation](../lab/studies.js)

**Observed.** At 640 × 360 the full-frame counters went from 31 calls / 393 triangles to 44 / 406. Over 48 warmed camera samples, median and p95 rose from 9.5 / 10.6 ms to 20.7 / 22.9 ms on SwiftShader with a synchronous pixel readback. The floor remains lit in the baseline. The treatment adds halos around both fixtures and changes even distant background pixels. These are measurements of a small software-rendered comparison. [Settings and results](../evidence/results.json) · [Run this case](../Index.md#run-one-comparison)

For a doorway fixture, the tide station keeps the day model and night exposure fixed while a pass switch changes the halo around the lamp cage. [Matched night views](model-interior-sightlines.md#observed-iteration)

![The same footway is directly lit in both frames, with a halo added to the lamps on the right](../evidence/lighting-signal-bloom.webp)
