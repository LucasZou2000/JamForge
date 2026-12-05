# Calibrate a toon ramp on a rounded form

`style-toon-bands` · style · reproduced in the standalone lab

At shelf distance a clay jar needs a visible lip, shoulder and lower belly. Choose how a rounded form turns away from the light before increasing its geometric detail.

| Local alternative | Practical use |
| --- | --- |
| C01 Three.js Toon Material | The browser showed a systematic array of colors and shade counts with contours. The example varies a one-dimensional gradient texture. |
| C02 three-anime-style | The material adapter preserves source channels and can apply painted or banded shading. A separate screen-space pass detects object and depth edges. Borrow the larger workflow when a model set needs consistent treatments. |

This case revolves a single original profile into three jars with 48 radial segments. Lock the shelf, camera, palette, key light and fill. Set a nearest-filtered monochrome `DataTexture` as the diffuse toon ramp. Compare two samples (48, 250) with five (48, 95, 146, 202, 250). Both ramps share endpoints. Inspect the silhouette and the face of each jar at the intended shelf size. [Source and rights](../Sources.md#camera-style-light-and-submissions) · [Implementation](../lab/studies.js)

**Observed.** The two-level jar has one large dark wedge. The five-level version shows the turn of the belly and changes around the neck while retaining the silhouette of all three vessels. Both submitted 6 calls and 3,492 triangles. The preferred band count depends on the desired graphic style and play distance. These stills cover one light direction and palette. [Run this case](../Index.md#run-one-comparison)

![The same three pots show broad two-tone facets and a five-tone transition](../evidence/style-toon-bands.webp)
