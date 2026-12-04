# Task 20 · Coastal settlement map

Follow the [shared handoff](../Index.md#shared-handoff) and [scene tile contract](../Index.md#scene-tile-contract). Use the accepted results for [01–19](../Index.md#task-list). Build one navigable-looking 96 × 96 m coastal settlement with a readable waterfront, village, and higher terraces.

## Assemble the map

1. Mount the nine scene tiles from tasks 11–19 as one root per tile at the grid coordinates. Keep the small assets 01–10 present through the imported scenes. Record the source revisions, roots, and small assets used by each tile in an assembly table. Put terrain transitions or other integration edits in map-local adapters so the individual tiles can still be tested on their own.
2. Fit all 12 shared edges. Match path width and height, guard against a visible terrain gap or doubled face, and continue material marks and vegetation density through the edge bands. Preserve the real rises at steps and sills. Inspect both coast joins along the beach as well as at their path crossings. Use a common sea at `y = 0` and a shared lighting setup. Carry a coherent view from shore to the woodland while retaining each tile's character.
3. Provide a continuous eye-height route through all nine tiles. A guided camera path through public passages is sufficient. For example, take 11 → 12 → 13 → 16 → 19 → 18 → 17 → 14 → 15 → 12, then inspect the remaining crossings separately. Measure eye height from the walking surface along the route. Give the player recognizable landmarks or signs before each change of direction.
4. Choose an expensive view during the route. Measure an equivalent before/after frame for one rendering improvement with matching camera and settings. Record draw calls and triangles, and include warmed route frame times if available. Preserve readable shapes and keyed landmarks across the comparison.

## Browser evidence

- A map overview and an opposite view showing how the nine scenes read as one place.
- Eye-height frames across the route from the coast to the heights. Include one low crossing inspection at each coastal join and an approach in the village at the actual scale.
- A 12-row join table with the two tile IDs, measured height match and clear width, and a linked browser view of each join. One frame may cover multiple joins when all of them are visible at inspection scale.
- Matched captures and renderer counts for the performance comparison. Include any remaining fit or rendering issues in `Review.md` with their locations.
