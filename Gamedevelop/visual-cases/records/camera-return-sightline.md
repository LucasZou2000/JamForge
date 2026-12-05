# Check the destination on both legs of a walking route

`camera-return-sightline` · camera · reproduced in the standalone lab

A good outbound frame can conceal a blocked homeward view. MiniMax Task 18 reported that its two sign faces read from the west and go edge-on from the east. Task 17 had to move a capture to the opposite side to see a sign's printed face. Choose the camera from the actor's path and the target separately for each leg.

| Local alternative | Practical use |
| --- | --- |
| K02 OrbitControls | Rotating around the subject helps inspect form. Use a play-height pose placed on the approach to evaluate a bend. |
| K10 multiple views | Three distinct camera records and scissor rectangles allow simultaneous inspection. Use independent eye poses for route decisions. |

This test fixes the outward yellow target and homeward red target. Take a 1.62 m eye pose at each approach. Cast five rays from the eye to the centre and four points on the target cap, limit ray length to the cap, and test the actual drying rack geometry. Move the rack laterally from x=2.14 m to 5.20 m. The eye, target, track and all other objects retain the same transforms. At a rotated sign, also test the printed face normal against the incident viewing angle. [Source and rights](../Sources.md#camera-style-light-and-submissions) · [Implementation](../lab/studies.js)

**Observed.** Homeward clearance rose from 0/5 rays to 5/5. The red cap emerges beside the rack. Outbound the yellow cap had 5/5 in both scenes and the full frames had zero pixels exceeding the comparison threshold. The ray test models obstruction by one rack. A player recognition test would establish whether someone unfamiliar with the level chooses the right turn. [Outbound check](../evidence/camera-return-sightline-outbound.webp) · [Run this case](../Index.md#run-one-comparison)

![The same return pose with the roadside rack occluding and clearing the red-capped marker](../evidence/camera-return-sightline-return.webp)
