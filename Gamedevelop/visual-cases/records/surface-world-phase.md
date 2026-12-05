# Keep paving marks aligned across modular slabs

`surface-world-phase` · materials · reproduced in the standalone lab

Flush geometry can still break a yellow road stripe or mortar joint. Inspect a discontinuity with a directional pattern whose spacing is known. Then restore the finish and its physical scale.

| Local alternative | What the comparison showed |
| --- | --- |
| M04 Kenney prototype grid | The inspected square orange grid has long diagonals. A shifted diagonal reveals the seam immediately. |
| M02 ambientCG Paving Stones 149 | The inspected color and NormalGL maps are 1024 × 512. The photograph has multiscale stones and irregular outlines that can hide a phase or aspect-ratio error. |

Make two 5.4 m panels and a repeating 1.6 m original paint pattern. In the control each panel begins its V coordinate at zero. In the treatment the shared world Z coordinate in metres determines V on both panels. Keep positions, draw order, texel coverage and lighting fixed. The pale side pins mark the join. If a moving platform must carry its own paint, anchor UVs to the common moving assembly's coordinate system. [Source and rights](../Sources.md#ground-and-material-studies) · [Implementation](../lab/terrain.js)

**Observed.** The control missed the adjoining stripe by 0.375 of a cycle, or 0.60 m. The treatment matched phase on both sides to the probe's precision. Both frames had 6 calls and 52 triangles. The diagonal stripe connects between the two pins in the right frame. The probe covers a coplanar straight join. Curved strips also require a consistent longitudinal distance and tangent convention. [Run this case](../Index.md#run-one-comparison)

![Yellow diagonal lines break at the panel join on the left and run through on the right](../evidence/surface-world-phase.webp)
