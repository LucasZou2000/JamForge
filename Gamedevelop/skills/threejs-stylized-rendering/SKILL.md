---
name: threejs-stylized-rendering
description: Art-direct and finish a real-time Three.js scene when a user wants a consistent illustrated look, related style variants, or a visual comparison of postprocessing. Align shape, palette, light, materials and screen-space finishing across multiple assets and cameras.
---

# Three.js stylized rendering

Choose an intended viewing distance and use complementary references for form, assembly, materials, light and composition. Carry the observed techniques into the chosen visual family using its shapes, palette and value range. Identify a surface or silhouette that would look wrong under the proposed treatment. A credible look needs a hero subject, a supporting material and a quiet region around them. If the family is a bright Japanese garden or seaside miniature, read [the garden profile](references/coastal-garden.md).

Set up one camera where the asset meets its surroundings and a closer angle where its construction is visible. Compare a finished frame with the same scene resolved through the ordinary display transform. Share geometry, lighting, lens, time, water state, pixel ratio and output transform between the two frames. A central split of one color attachment is a convenient live control. Switch off the comparison divider for numeric checks.

Diagnose the first stage where the image loses its intent. If foliage reads as a pile of balls, change the branch openings and broken flower silhouette. When warm windows and cool roofs land on the same value, adjust material or light in the scene. When silhouettes against foliage or sky merge at player distance, a colored, depth-aware edge can restore separation. Examine the near and far cameras as depth contrast depends on projection and range.

Keep a linear scene buffer for HDR highlights. Give the display transform one owner. Apply a threshold to the bright source before blur and inspect its falloff beside an unlit surface. Inspect a flat color patch in the bypass and direct renderer output before judging a look. Flat-color scene backgrounds can take a different conversion path from lit geometry. Check the closest viewing distance, a distant edge and a resized viewport for line width, shimmer and clipped highlights.

Store related variants as profiles when they share the same art and pipeline. Give a distinct production method its own Skill once a second asset or scene shows that different authoring decisions and acceptance tests recur. Keep reusable family decisions in the profile. Put runnable presets, worked examples, measured comparisons and source code in the case library or scene package. Preserve the calibrated camera and representative unprocessed frame so a future asset can be judged beside the original.
