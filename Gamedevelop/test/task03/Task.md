# Task 03 · Pocket beach

Follow the [shared handoff](../Index.md#shared-handoff). Model a 12 × 16 m beach patch with a dry backshore, wet sand, and a few coastal details at different scales. Let +Z face the sea. Use `x ∈ [-6, 6]` and `z ∈ [-8, 8]`. In the outer 1 m of the patch, set the terrain surface to `y = 1 - max(0, z + 4) / 6`. The nominal waterline is at `y = 0`, with `shoreline` at `[0, 0, 2]`. The surrounding tile will graft onto that boundary. Leave the exported root at the patch origin.

Make the dry-to-wet transition read at eye height as well as from above. Preview water at sea level. Expose the actual depth of the slope where a low view or transparent water reveals it. Task 11 will install the patch in a larger tile and supply its water.

## Browser evidence

- High diagonal showing the land-to-water profile and placement of beach details.
- Low oblique across the waterline, including wet sand and a grounded detail.
- Reverse view from the backshore downhill. Include a perimeter or clay view if the edge height is hard to judge in the finished look.
