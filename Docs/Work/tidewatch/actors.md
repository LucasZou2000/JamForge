# Tidewatch character track

Branch `codex/tidewatch-actors` in `.worktrees.local/tidewatch-actors` started at `f213d4e`. The coordinator owns integration and the public game.

## Sculpt and bind

The [actor factory](../../../Gamedevelop/examples/tidewatch/actors.js) creates the sea courier, harbour warden and six-legged amberback. The [humanoid sculpt](../../../Gamedevelop/examples/tidewatch/actor-humanoid.js) builds layered coats, shoulder plates, face, hair, a sabre and a tide staff. The [amberback sculpt](../../../Gamedevelop/examples/tidewatch/actor-beast.js) builds six hinged legs, a jaw, tail and overlapping amber sails. The [mesh builder](../../../Gamedevelop/examples/tidewatch/actor-mesh.js) packs the surfaces, rigid gear and weighted joints into one indexed skinned draw per actor in the main colour pass.

Feet use metres with +Y up and −Z forward. Each actor accepts `update(seconds, state)` with `idle`, `walk`, `attack`, `cast`, `hit` and `dead`. The consumer owns placement and facing. State entry restarts the visual action, and a held death state keeps its final pose. The humanoid attachment frames are `HandSocket.R` and `HandSocket.L`. Gear points along the local sculpt axes in bind pose. Each actor owns and disposes its geometry, material and skeleton. External attachments retain their own resource ownership.

## Verified milestone

`node actor-check.mjs` in the example checked weight normalization and index bounds, finite deformed samples in each state under translated and rotated placement, socket movement, independent poses and repeated disposal. The player has 20 bones and 587 mixed-weight vertices, the warden 19 and 562, and the beast 24 and 622. A native four-view browser render exposed a split at the courier's upper back. The revised cape bridges the seam, and the lower trim follows the hem of each tail. The front and follow views use the same actor factory as the game.

The remaining track work is the independent elbow study, its measurements and the portable character Skill.
