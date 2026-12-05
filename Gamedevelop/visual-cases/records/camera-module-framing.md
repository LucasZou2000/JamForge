# camera-module-framing · Keep an inspection shot attached to a placed module

A bench fitting is framed correctly in its editor. After the building rotates onto its lot, the same camera preset shows the side panel. The focus can still sit exactly at screen centre while the face under inspection disappears. Use this case when the shot is supposed to follow the part across placements.

Store the eye and focus as two points in the module's local frame. At capture time transform both through the placed root, including its parents. For a diagnostic shot that must follow a tilted fitting, rotate the camera's up direction too. A player camera can keep its own horizon. An overview can keep an authored world pose. If the eye is on a moving platform but the subject is a fixed landmark, give each endpoint its actual owner.

## Source study

Two implementations of the autumn observatory brief illustrate different camera contracts. Astra's `world.js` places each building with a site transform. Its `viewer.js/placeView` places the focus through that transform, rotates and scales the eye offset, and uses a separate garden focus for the doorway view. Opus's `js/camera.js` stores a tour in scene coordinates and shortens the camera arm on obstruction. A world-space tour is suited to that fixed scene. The original replay below exercises relocation with an upright lot and a tilted instrument. The source study used local copies from revision `55dcc2c7`. The case ships original code and measurements. [Astra submission](https://github.com/Wendystar0628/AI-All-Round-Bench/tree/55dcc2c7d2692c341ca971e430054d5fb9349cfc/archives/aesthetics/GPT/6.2Astra/%E7%A7%8B%E5%BA%AD%E8%A7%82%E6%98%9F%E7%94%BB%E5%AE%A4/submission) · [Opus submission](https://github.com/Wendystar0628/AI-All-Round-Bench/tree/55dcc2c7d2692c341ca971e430054d5fb9349cfc/archives/aesthetics/Claude/Opus5.5/%E7%A7%8B%E5%BA%AD%E8%A7%82%E6%98%9F%E7%94%BB%E5%AE%A4/submission)

## Replay

From the case library run `npm ci` and `node lab/module-framing.mjs`. The CPU projection uses Three.js r185, an 800 × 450 viewport, a 42° vertical field of view and three identifiable non-collinear points at different depths. The table gives the largest screen displacement of those points from the identity shot, in pixels. The rotated lot also translates the parent and scales the fitting uniformly by 1.4. The last row adds local roll. [Executable comparison](../lab/module-framing.mjs)

| Placement | Fixed world pose | Follow focus only | Transform both points, world up | Transform both points and up |
| --- | ---: | ---: | ---: | ---: |
| Identity | 0 | 0 | 0 | 0 |
| Rotated lot | 287.67 | 92.56 | 0 | 0 |
| Tilted mount | 275.60 | 110.66 | 64.23 | 0 |

The matched condition stays within `1e-8` projected pixels in all three poses. This measures framing under rigid placement and uniform scale. Inspect an actual frame to check whether the roof, a wall or another part blocks the camera, and verify clipping planes at the installed scale.
