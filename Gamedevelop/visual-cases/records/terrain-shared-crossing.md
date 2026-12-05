# Carry a route through a biome boundary

`terrain-shared-crossing` · world · reproduced in the standalone lab

Two terrain meshes can agree at every sampled edge vertex while a straight visual boundary divides one place into compartments. In MiniMax Task 20 the saved report recorded 12 crossings, zero sampled gaps and a largest sampled step of 6.3 mm. The overview still showed rectilinear yards and widely spaced props. The brief prescribed a grid. This case isolates the treatment across one crossing.

| Local alternative | What it supplied |
| --- | --- |
| T15 Three.js terrain | One continuous field for the mesh and its shading. The browser showed how a whole slope reads with distance fog. |
| T03 THREE.Terrain | Height/slope/GLSL material weights and separate scatter filters. A weight can change surface and planting over a measurable distance. |
| I11 Roamwright | The valley mesh and scenery placements call one height function. Land ownership can continue across separate assembly roots. |

Give both patches the same elevations and normals. Keep the track centreline and width continuous. In the control each patch chooses its own habitat. In the treatment one world-space weight rises smoothly across eight metres and controls both ground tint and the chance of finding pale rubble among the shrubs. Both conditions reuse seed 734, candidate positions and cameras. For independently transformed chunks, evaluate the field after converting local positions to the common world frame. [Source and rights](../Sources.md#ground-and-material-studies) · [Implementation](../lab/terrain.js)

**Observed.** All 73 pairs of edge vertices met at the same height in both conditions. Across 1 cm the habitat weight jumped by 1.00000 in the control and 0.00187 in the treatment. Within the two four-metre bands beside the seam, shrub counts changed from 59/6 to 49/14. The bank view shows the diagonal hard color line softening and both kinds of cover crossing it. From eye height the path stays legible in each direction. This fixture tests one decorated strip. It measures boundary geometry and appearance, with whole-map navigation reserved for the consuming game. [Outbound](../evidence/terrain-shared-crossing-outbound.webp) · [Return](../evidence/terrain-shared-crossing-return.webp) · [Whole-map consumer](../../examples/ochre-fold/Review.md) · [Run this case](../Index.md#run-one-comparison)

**Companion route.** For the whole playable map, enter `Gamedevelop/examples/ochre-fold/` in the JamForge checkout, or extract `ochre-fold.zip` and enter `ochre-fold/`. Run `npm ci` and `npm start`, then open [the local game](http://127.0.0.1:8146/). The two-patch comparison above runs in the `visual-cases/` directory from `visual-cases.zip`.

![Two adjacent surfaces, before and after allowing their ground tint and vegetation to overlap](../evidence/terrain-shared-crossing-bank.webp)
