# Tidewatch world track

Worktree `.worktrees.local/tidewatch-world`, branch `codex/tidewatch-world`, base `f213d4e`. The first implementation is `ef860a7`. The final pass extends the southern coast into a ridge behind the town. The [work index](Index.md) owns integration and release evidence.

## Runtime

[world.js](../../../Gamedevelop/examples/tidewatch/world.js) exports `createWorld(scene)`. It returns `heightAt(x,z)`, `canStand(x,z,radius)`, `setViewDistance(metres)`, `updateView(x,z)` and `dispose()`. The consumer calls `updateView` with the player position each frame. The same call advances the surface ripples. The game owns the light rig, shadow refresh, camera range and fog.

- [world-ground.js](../../../Gamedevelop/examples/tidewatch/world-ground.js) uses one triangulated heightfield for terrain rendering and movement. A separate plank datum carries the walkable pier across the shoreline. The paved quay lane bends around the fish market to meet the deck.
- [world-town.js](../../../Gamedevelop/examples/tidewatch/world-town.js) builds the double-sided gate, lighthouse, thirteen half-timbered houses, striped market booths, guild belfry and rigged pilot cutter. The two differently sized gate towers frame the wild field from the square and the guild hall on the way home.
- [world-moor.js](../../../Gamedevelop/examples/tidewatch/world-moor.js) carries the stone street into a rutted trail between eroded amber seams. Wind-pruned pines, heather, an old signal ruin, sea stacks and distant ridgelines surround the shared combat clearing.
- [world-art.js](../../../Gamedevelop/examples/tidewatch/world-art.js) bakes rigid forms and vertex colors into 16 m spatial batches. Offshore water uses 48 m batches. Distance is measured to each batch's horizontal bounds. The ground inlays, paving, surf and track marks receive shadows without casting them. Geometry, pigment and water are generated locally.

## Verification

Run `node --test world-route.test.js` in `Gamedevelop/examples/tidewatch` after installing the example dependencies. Its three tests pass on Three.js r185. The [regression](../../../Gamedevelop/examples/tidewatch/world-route.test.js) samples the route from spawn to the Warden, gate and all three enemy homes in both directions. It also exercises the pier, obstacles and spatial culling.

| Independent world probe | Result |
| --- | --- |
| Quest walk | All 3,504 samples passed at 0.50 m body radius, including center and ±0.60 m lateral offsets. The largest rise between consecutive 0.13 m samples was 0.0194 m. |
| Surface alignment | Vertical rays against the rendered terrain differed from movement height by under 0.000001 m. |
| Gate and quay | At 0.50 m radius the gate centerline sweep had 5.55 m of usable width. The square-to-pier lane passed a 0.65 m radius test every 0.05 m. |
| Distance settings | At the plaza, 55 / 95 / 145 m enabled 105 / 171 / 185 batches before frustum culling. At the field, the same settings enabled 113 / 175 / 186. |
| Browser | Chrome with SwiftShader at 1000 × 620. With cached shadows the 95 m plaza frame submitted 107 calls and 108,396 triangles. The field frame submitted 55 calls and 44,095 triangles. These counts include the sky and world. |
| Visual changes | Ground-level and overhead comparisons revealed slates hidden beneath straight roof backing and a self-shadow pattern on the plaza compass. Following the real roof curvature exposed the staggered courses. Isolating the surface batch cleared the compass while preserving building shadows. A dock-side view confirmed the cutter's sails and partial submersion of the coastal rocks. |

Local review files for the coordinator are in `/tmp/tidewatch-world-preview.g4oaSI/`. The rendered variants include `plaza-before.png`, `plaza.png`, `overview.png`, `gate.png`, `return.png`, `moor.png`, and `harbor.png`. The public example's `npm run review -- <new-directory>` captures the assembled actor, controls and HUD.
