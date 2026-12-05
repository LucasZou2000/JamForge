# Batch repeat placements without changing their shape

`render-repeated-posts` · rendering · reproduced in the standalone lab

Use this when many copies share geometry and material but each has a distinct transform. MiniMax Task 17's saved grove comparison reduced shadow submissions on a fixed view. A forest still needs separate decisions about geometry repetition, shadow refresh and how much of each region is visible.

| Local alternative | Practical use |
| --- | --- |
| F01 Three.js instancing | The same mesh can use individual objects, merged geometry or instance matrices. The default original page showed 1 draw call for 1,000 copies. |
| F02 Three.js BatchedMesh | Its default batch mixes three different source geometries and supports independently sorted instances. Use that distinction when a prop collection shares material but has different meshes. |
| F12 instanced scatter | Samples a surface distribution first and uses separate instance batches for the flower's stem and petals. Placement probabilities and material batches can be chosen independently. |

Create 96 original five-sided posts with the same deterministic transforms. Submit each as a regular mesh, then group the same geometry and material in one `InstancedMesh`. Compute the batch bounds. Hold the grass-colored base, path, camera, resolution and light rig fixed. Measure at a view in which the intended instances are submitted. [Source and rights](../Sources.md#camera-style-light-and-submissions) · [Implementation](../lab/studies.js)

**Observed.** Both conditions submitted 1,944 triangles. Calls fell from 98 to 3 including the base and path. One pixel out of 230,400 changed by more than 3 on any RGB channel. The instance-matrix array occupies 6,144 bytes. Warm median / p95 was 4.2 / 4.6 ms for individual meshes and 4.1 / 4.6 ms for instancing on this software renderer. These timings show no material frame-time gain for this yard. For a larger map, test spatially split batches where many objects fall outside the view. [Settings and results](../evidence/results.json) · [Run this case](../Index.md#run-one-comparison)

The tide station repeats boards within each editable part. Its same-camera expanded control measures the effect when a roof or wall still needs separate visibility. [Matched whole-building counts](model-interior-sightlines.md#measured-rendering-work)

![The same distribution of survey posts rendered with individual draws and one instance batch](../evidence/render-repeated-posts.webp)
