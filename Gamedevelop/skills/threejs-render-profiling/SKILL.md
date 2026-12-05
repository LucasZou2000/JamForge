---
name: threejs-render-profiling
description: Choose and verify render-cost changes in a Three.js playable scene. Use for expensive repeated meshes, oversized instance batches, visibility, LOD, extra passes, or disagreement between low draw counts and observed frame time.
---

# Three.js Render Profiling

Start from a specific player action and the cost that threatens it. Identify what a successful change must preserve at play distance. Keep scene placement and the choice of visual compromise with the game owner.

1. Freeze the actual served source, Three.js revision, device and GPU, drawing buffer, DPR, camera, seed, materials and passes. Choose a representative narrow view, an open view and a control where the objects or effect should disappear. A map-wide overview can produce the opposite batching decision from the player's route.
2. Identify the work that could shrink. For CPU submissions compare draw calls. For coarse visibility or LOD inspect submitted triangles at each pose. For large textures inspect decoded dimensions, GPU format, mip levels and counts. For postprocessing include all passes and render-target sizes. A compressed download and a decoded/GPU allocation measure different resources.
3. Change one factor. For repeated identical geometry and materials, compare individual meshes with a shared instance batch. If a single bound spans large empty intervals, try spatial batches with computed bounds. For mixed geometry or moving objects account for per-instance edits, material groups, data uploads and culling cost. Recalculate invalidated bounds after editing transforms. Check the visible object, shadow and interaction path together.
4. Record renderer counters for a complete frame, including extra cameras and shadow or post passes. For interactive latency, warm the same route and compare repeated distributions on target hardware. Name any synchronous readback, software renderer or concurrent load. If only counters are available, state what changed in submitted work and leave frame-time impact open.
5. Compare image pairs at native resolution under a stated pixel tolerance and inspect both the play view and the largest discrepancy. A visibility optimization needs a control that could reveal premature culling. Choose the change that fits the actual mix of views, then hand the consumer the switch, source, measurements and remaining limits.

[Reproduce the estuary beacon study](references/spatial-batches.md) for a case where two approaches both make two submissions and differ fourfold in submitted beacon geometry.
