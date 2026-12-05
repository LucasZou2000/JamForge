# Source comparisons

For an interaction with two independently triggered copies, examine how each source binds the same animation channels. These Three.js examples were read from the local r186 intake. The original press uses the r185 runtime recorded in its package lock.

| Intake and question | Observation and transfer limit | Pinned source |
| --- | --- | --- |
| A09, synchronized objects | One `AnimationObjectGroup` receives 25 meshes and one mixer drives the common action. Their shared material receives the common color and opacity tracks. This fits synchronized scene dressing. A second independently triggered interaction needs its own playback state. | [r186 Animation Groups](https://github.com/mrdoob/three.js/blob/r186/examples/misc_animation_groups.html), HTML SHA-256 `a65fa58c35b12839a883c0ed4394b34ea255cd6962a06a75debdcf19ba0170c3` |
| A10, individual binding | One mesh is the mixer's root and the tracks address its position, scale, orientation and material. The press uses a separate root and mixer per instance with tracks bound to two named child joints. It leaves shared material channels untouched. | [r186 Animation Keys](https://github.com/mrdoob/three.js/blob/r186/examples/misc_animation_keys.html), HTML SHA-256 `f5c336c2ca9413918acffa8eaf58a0726a1f139d0fbea72e10c88189ddf1a981` |
| A12, returning from an action | Its GUI fades from a base clip into a one-shot and listens for a mixer finish to restore the chosen state. The example has a single actor. Consumers with overlapping actions must identify which finish event belongs to the current transition. | [r186 RobotExpressive example](https://github.com/mrdoob/three.js/blob/r186/examples/webgl_animation_skinning_morph.html), HTML SHA-256 `f91f205125aba93ca5c248415c96f68366a410e68a41b0aa601e8cb89de46e1a` |

These HTML files carry the Three.js authors' MIT license. The A12 GLB credits Tomás Laulhé and modifications by Don McCurdy under CC0 1.0, SHA-256 `047f5e5fb3bb6d378bd1df16ca6137f2a596c99b3a1b5690b4020c05aaf6f319`. All example geometry, the clip and the captured press images here are original. The Three.js runtime and Playwright are obtained through the example's lockfile. [Three.js license](https://github.com/mrdoob/three.js/blob/r186/LICENSE) · [RobotExpressive model notice](https://github.com/mrdoob/three.js/blob/r186/examples/models/gltf/RobotExpressive/README.md)

## Comparing imported walk clips

The local comparison read the first and last VEC3 samples from the glTF `translation` channel on the node named `root` and the last input timestamp. Deltas below are in that node's authored parent coordinates. A bind-pose and contact check on the target character still determines retargeting fit.

| Intake | GLB and walk clip | Observed root track |
| --- | --- | --- |
| A01, Quaternius Universal Animation Library Standard | `Unreal-Godot/UAL1_Standard.glb`, `Walk_Loop` | 41 keys, 1.333 s, endpoint delta (0, 0, 0). |
| A01, same archive and clip | `Unreal-Godot/UAL1_Standard_RM.glb`, `Walk_Loop` | 41 keys, 1.333 s, endpoint delta (0, 0, +1.30). |
| A02, KayKit Character Animations Free 1.1 | `Animations/gltf/Rig_Medium/Rig_Medium_MovementBasic.glb`, `Walking_A` | 2 root keys, 1.067 s, endpoint delta (0, 0, 0). Its hips use a separate 33-key translation track. |

The original A01 ZIP has SHA-256 `cc73fc4e495b82958207316596317a3f40b9fa38065bde1027937452da537724` and the original A02 ZIP has SHA-256 `65882f31f905ad2e953819648a59287cdeab8f623908d5ef701971d3758be20f`. The respective archive licenses credit Quaternius and Kay Lousberg and identify CC0 1.0. The Skill ships these observations and source links. [Quaternius Standard release](https://quaternius.itch.io/universal-animation-library) · [KayKit Free 1.1 release](https://kaylousberg.itch.io/kaykit-character-animations)
