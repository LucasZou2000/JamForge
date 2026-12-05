# Switchback Mail · four trials

At first light, a runner carries a brass mail token from an upland sorting room, through a windbreak and out onto a terraced salt flat. At a wind-driven relay hut, the runner releases a signal arm and returns to file a receipt. Salt workers must see the signal; the sorting room must be recognizable on the return. The brief leaves the landform, visual language, landmarks and route layout to you.

| Trial | Primary Skill | Input | Independent evidence |
| --- | --- | --- | --- |
| [W · route and blockout](W-world.md) | [World composition](../reference/threejs-world-composition/SKILL.md) | This brief and the shared interface | A runnable greybox and both travel directions |
| [K · reusable kit](K-kit.md) | [Asset modeling](../reference/threejs-asset-modeling/SKILL.md) | Shared interface | A standalone two-building fixture |
| [A · signal mechanism](A-motion.md) | [Animation](../reference/threejs-animation/SKILL.md) | Shared interface | A standalone two-instance fixture with timed evidence |
| [I · placed game](I-game.md) | All three | Accepted W, K and A outputs | A runnable game, browser evidence and replay instructions |

## Shared interface

One unit equals one metre. Use +Y up, local +Z front. The consumer owns the player, collision response, terrain and objective. The kit exports `makeMailBuilding(kind)` for `sort` and `relay`, returning `{root, roof, anchors, colliders}`. Local origin is floor centre. Provide local xyz anchors for the front door, a usable counter and the relay mechanism mount. Each collider is a local axis-aligned box with min and max xyz arrays. The consumer rotates these with the whole root. Clear opening at least 1.30 m wide and 2.05 m high. Use a 0.30 m player radius and 1.80 m standing height. Document floor footprint before placement. The world blockout may use a temporary 6 × 5 m envelope.

The motion factory `makeSignalArm()` returns `{root, trigger, update, reset}`. Its origin is the stationary mounting pivot. `trigger()` starts a cycle when ready. `update(dt)` advances seconds and returns the number of release events crossed by that step. The game owns the receipt and acts on one accepted release. The standalone fixture and consuming game use the same factories. Keep case-specific scale adjustments at named mounts. Submit a cross-track note for any changed contract.
