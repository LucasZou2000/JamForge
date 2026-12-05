# Source comparisons

For an interaction with two independently triggered copies, examine how each source binds the same animation channels. These Three.js examples were read from the local r186 intake. The original ticket press uses the r185 runtime recorded in its package lock.

| Intake and question | Observation and transfer limit | Pinned source |
| --- | --- | --- |
| A09, synchronized objects | One `AnimationObjectGroup` receives 25 meshes and one mixer drives the common action. Their shared material receives the common color and opacity tracks. This fits synchronized scene dressing. A second independently triggered interaction needs its own playback state. | [r186 Animation Groups](https://github.com/mrdoob/three.js/blob/r186/examples/misc_animation_groups.html), HTML SHA-256 `a65fa58c35b12839a883c0ed4394b34ea255cd6962a06a75debdcf19ba0170c3` |
| A10, individual binding | One mesh is the mixer's root and the tracks address its position, scale, orientation and material. The press uses a separate root and mixer per instance with tracks bound to two named child joints. It leaves shared material channels untouched. | [r186 Animation Keys](https://github.com/mrdoob/three.js/blob/r186/examples/misc_animation_keys.html), HTML SHA-256 `f5c336c2ca9413918acffa8eaf58a0726a1f139d0fbea72e10c88189ddf1a981` |
| A12, returning from an action | Its GUI fades from a base clip into a one-shot and listens for a mixer finish to restore the chosen state. The example has a single actor. Consumers with overlapping actions must identify which finish event belongs to the current transition. | [r186 RobotExpressive example](https://github.com/mrdoob/three.js/blob/r186/examples/webgl_animation_skinning_morph.html), HTML SHA-256 `f91f205125aba93ca5c248415c96f68366a410e68a41b0aa601e8cb89de46e1a` |

These HTML files carry the Three.js authors' MIT license. The A12 GLB credits Tomás Laulhé and modifications by Don McCurdy under CC0 1.0, SHA-256 `047f5e5fb3bb6d378bd1df16ca6137f2a596c99b3a1b5690b4020c05aaf6f319`. All example geometry, the clip and the captured press images here are original. The Three.js runtime and Playwright are obtained through the example's lockfile. [Three.js license](https://github.com/mrdoob/three.js/blob/r186/LICENSE) · [RobotExpressive model notice](https://github.com/mrdoob/three.js/blob/r186/examples/models/gltf/RobotExpressive/README.md)

## Imported walk clips and sprite timing

The Quaternius Standard and KayKit Medium walk clips were sampled in their root's authored parent frame using the last and first VEC3 samples. The source-measurement case includes the GLB members, endpoint table, license ledger and a Python probe for both original archives. [Root motion measurements and replay](../records/motion-root-ownership.md)

For V13's 18-frame FireBlast, a 15 fps timeline selected frame four at 0.2 s for both 30 and 60 simulation updates per second. Advancing once per update selected frames seven and thirteen at the same elapsed time. This was a timing comparison on one fire strip. The full source collection contains the third-party frames. The survey records the named members, permissions, harness and matched 0.2 s render. [Appearance source and replay](../../../Docs/Work/visual-survey/appearance.md) · [Capture script](../../../Docs/Work/visual-survey/appearance-probe.mjs)
