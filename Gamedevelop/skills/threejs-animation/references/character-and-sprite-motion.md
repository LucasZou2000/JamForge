# Character and sprite motion

## Imported characters

Inspect the scene hierarchy, bind pose, skin, clip names and target paths on the actual import. Confirm the forward axis with a real stride and the scale with a ground marker. A matching clip name alone says little about proportions, bone orientation or achieved travel. Remap or retarget from the bind poses if the source and target rigs differ, then check the feet and hands on the target.

Resolve the actual clip target paths on the shipping asset. Count unbound channels and check equipment sockets separately from the gait. Compare local rest transforms and inverse bind matrices before reusing an accessory or a weighted garment. The same joint and parent names can coexist with different binds. Animate a rigid part around its named transform even when the asset has no skin. The optional case library records the measured assets under `motion-rig-compatibility`.

Give each independently animated skinned instance its own bones and skeleton bindings. In Three.js, `clone` from `three/addons/utils/SkeletonUtils.js` clones the rig hierarchy when the source root includes the meshes and their bones. Geometry and materials can still be shared. Keep each instance's mixer/actions and morph weights local. For overlays, identify which bone or morph channels each layer writes and normalize the transition weights. Check a transition halfway through as well as at its boundaries. On a one-shot completion, match the finishing action to the live state before restoring the base pose. Remove listeners on interruption or despawn.

## Who moves the actor

- **In-place locomotion.** The controller moves the placement root. Pick a cycle whose cadence fits actual distance travelled. If a stride covers 1 m and lasts 0.8 s, a 1.25 m/s walk uses its authored speed. Check a planted foot's world-space drift on an unobstructed step, then decelerate or hit a wall and inspect the speed transition.
- **Clip-driven travel.** Identify the designated track and convert its sampled transforms into the game's movement frame, including the rig's parent transforms and unit scale. Choose the channels the game consumes, often planar translation and yaw. Compute the relative transform from the previous sample to the current sample. Across a loop, compose the remaining travel to the last pose with the first-to-current travel for the new cycle. Include complete cycles if a step spans more than one. Rebase on state changes or teleports.
- **Apply each movement once.** Let collision or navigation resolve the proposed delta and place the visible rig under that resolved game root. Recenter the consumed channels in the visual pose while preserving the authored vertical motion and lean that the game assigns to the rig. Inspect the pelvis, planted foot and ground together as travel starts, wraps and stops. Record any blend policy for clips with different speeds or headings.

In the local Quaternius Standard files the same `Walk_Loop` supplies either 0 or 1.30 authored units of forward root translation in 1.333 s. The KayKit Medium `Walking_A` root has matching endpoints in 1.067 s. Read the payload before choosing the movement contract. [Pinned source observations](source-comparison.md)

## Sprite animation

Record each frame's atlas rectangle, duration and pivot in untrimmed source pixels. Align the sprite's ground pivot with the collision root across directional rows, held frames and trimmed rectangles. Check the heel at a direction change against a ground mark in the gameplay camera. For asymmetric equipment, review both the original and flipped facing.

Use an instance clock and frame index. When several sprites share an atlas image, give each its own UV rectangle or per-instance shader/geometry data. Mutating one shared texture's `offset` and `repeat` changes every material that samples that texture object. Trigger a one-shot on one of two visible copies, turn the other, and remove the first while the second continues. Keep atlas image lifetime with its shared owner.

When the display rate varies, select the sprite frame from elapsed action seconds and the authored timeline. In the V13 18-frame fire strip, 0.2 s at 15 fps selected frame four at both 30 and 60 simulated updates per second. Advancing on each update selected frames seven and thirteen at the same elapsed time. Capture the same timestamp under two step schedules before using that animation for contact or attack cues.
