---
name: threejs-animation
description: Author and verify Three.js animation for articulated props, skinned characters and sprites. Use when a game needs an interaction, locomotion cycle or transition with readable poses, timed contacts and independent instance playback.
---

# Three.js Animation

Start with the action as the player will see it. A kiln stamp must meet the clay, a runner must plant a foot at resolved travel speed, and a directional sprite must retain its ground pivot as it turns. Use the game's view and the asset's units, orientation and named parts.

1. **Define the action.** Name the trigger, entry and exit pose, loop or one-shot duration, interruption behavior, and any event the game consumes. Identify the point of contact on each surface. Set a readable anticipation, contact and recovery where the action calls for them. Estimate the time available at the actual play distance.
2. **Bind the smallest useful rig.** For rigid parts, place a pivot at each actual hinge or slide, then animate its local axis. For skinning, inspect the bind pose, bone paths and authored movement of the imported clip. For a sprite, identify its untrimmed frame pivot, facing and frame durations. Read [Character and sprite motion](references/character-and-sprite-motion.md) when either representation applies.
3. **Agree on movement and time.** Give the consumer a placement root and a playback interface. With in-place motion, use resolved movement to choose gait and playback rate. When a clip supplies travel, agree on the root track, axes, units and delta convention, pass each delta through the game's movement logic, and remove the consumed channels from the visual pose. Advance playback once per simulation step in seconds. Detect event times crossed by the step so a short dwell can survive a long frame.
4. **Bind mutable state per instance.** Share immutable geometry, textures and compatible clips. Keep per-instance clocks, blend weights, animated nodes and mutable appearance on their owner. A one-shot needs a defined finish or interrupt path back to the consuming state. When removing an instance, stop its playback and release its bindings and listeners. Release shared render resources when their owner has finished using them.
5. **Play and inspect.** Trigger the action from the consuming view. Render matched timestamps across the approach, contact and release, or both sides of a loop or transition. Inspect the pixels and measure the visible surfaces or planted foot in the same coordinate frame. Run two copies with different timing and remove one mid-action. Check the other's pose, event delivery and replay. Return the trigger, timings, rig interface, evidence and observed limits to the game owner.

The [ticket press](references/ticket-press.md) is a standalone, editable rigid example with an interactive browser view, per-step verification and a timed contact sheet. Its independent case-library ID is `motion-press-contact`.
