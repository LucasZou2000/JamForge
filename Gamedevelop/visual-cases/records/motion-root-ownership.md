# Choose who moves an actor from the actual root channel

`motion-root-ownership` · animation · source measurement with a portable Python reproducer

Walk clips with the same label may contain different travel. Applying both the game's intended distance and the animated root's full translation can move a character twice. Inspect the named root in the actual file before deciding how the controller consumes motion.

| Local archive and member | Clip / joint | Keys | Duration | Last minus first in parent space |
| --- | --- | ---: | ---: | --- |
| A01 Quaternius Standard, `Unreal-Godot/UAL1_Standard.glb` | Walk_Loop / root | 41 | 1.3333 s | (0, 0, 0) |
| A01 same release, `Unreal-Godot/UAL1_Standard_RM.glb` | Walk_Loop / root | 41 | 1.3333 s | (0, 0, +1.30) |
| A02 KayKit 1.1, `Rig_Medium_MovementBasic.glb` | Walking_A / root | 2 | 1.0667 s | (0, 0, 0) |
| A02 same member and clip | Walking_A / hips | 33 | 1.0667 s | (0, 0, 0) |

The [local probe](../lab/root_travel.py) reads each named GLB directly from the ZIP, selects the named node's translation channel and samples the first and last accessor values. It accounts for accessor and buffer-view offsets and stride. Both exact packages, selected members and CC0-1.0 archive notices are fingerprinted. [Source and rights](../Sources.md#companion-sources)

In a JamForge checkout, run the probe from `Gamedevelop/visual-cases/`. For the standalone probe, extract `visual-cases.zip` and enter `visual-cases/`. Pass the original Quaternius and KayKit ZIPs directly.

```sh
python3 lab/root_travel.py "/path/to/Universal Animation Library[Standard].zip" "/path/to/KayKit_Character_Animations_1.1.zip"
```

Use the in-place file when the controller owns displacement. For the travelling file, convert successive root deltas through its parent transform and scale, resolve collision once in the controller and remove the consumed channels from the visible rig. At a loop wrap, include the segment to the old cycle's end and then the segment from the new cycle's start. Rotation, scale, intermediate motion and planted-foot drift require additional pose checks. Sample intermediate poses even when the two endpoints coincide. The included probe is scoped to these embedded float LINEAR/STEP translation tracks. The companion guidance is available in `threejs-animation.zip` at `threejs-animation/references/character-and-sprite-motion.md`. [Consumer guidance](../../skills/threejs-animation/references/character-and-sprite-motion.md)
