---
name: threejs-character-sculpting
description: Sculpt, rig and pose editable Three.js characters and creatures. Use for faces, hair and costume shapes, bone placement and skin weights, gait and action blending, and equipment that follows a moving character.
---

# Three.js Character Sculpting

Work from the character's role, body plan, gameplay camera and largest required poses. Agree on metres, forward, ground contact and the placement root with the scene owner. A rig that looks convincing in a front portrait can hide the player's identity or lose a sleeve in the follow camera.

For illustrated faces, costume families or moving casts, read [Illustrated characters at play distance](references/illustrated-characters.md). Use the relevant sections for the requested asset.

## Shape the moving surface

- Block out the pelvis or body core, rib cage, head and limb chains in their weight-bearing stance. Give each silhouette a feature the camera can resolve. A high collar can frame a face, a split mantle can identify the player from behind, and a creature's shoulder line can expose the direction of a bite. Inspect front, side and gameplay views at the actor's actual screen height before refining eyes, seams or insignia.
- Sculpt cross-sections through the volumes. Change their width, depth and centre through a shoulder, knee or hock. Place intermediate sections on both sides of a flexion axis so there are vertices available to carry the bend. Check the negative space between limbs and torso at maximum reach. A cape or overlapping shell needs clearance throughout that motion.
- Decide what is soft. Blend a continuous sleeve, hide or skirt across the joints that pull it. A metal plate can ride one bone with room to overlap its neighbour. A handheld prop takes one attachment frame at the grip. Keep its pivot, long axis and orientation inspectable with a distinct marker or a real prop.

## Bind and stress the rig

- Place each joint at its anatomical rotation centre and parent from the body outwards. Author bones and vertices in a common bind space. For a procedural `SkinnedMesh`, the values in `skinIndex` address the ordered `Skeleton.bones` array. Store up to four valid integer indices and four nonnegative `skinWeight` values summing to one per vertex. Update the hierarchy's world matrices and bind at rest. Rotating the neutral actor in the game should carry its whole skin and sockets together.
- Start with rigid cores on either side and grade the intervening rings. Check which anatomical chain a vertex belongs to before using spatial distance to assign weights. A hand beside the hip can be nearer the thigh than the forearm. On a flexed joint, inspect both the outside contour and the inside fold. Broaden or reshape the transition when one edge takes most of the stretch. Check cross-section thickness too. Linear blends can round the contour while shrinking the joint.
- Pose a named joint through the intended extremes with nearby joints held fixed. Render matched views of the bind and flexed surfaces. For a suspected weight defect, hold the geometry, camera and bone transforms fixed while changing only the weights. Follow the same vertex pair using `SkinnedMesh.getVertexPosition` after updating matrices and compare its posed distance to its bind distance. Repeat on a rigid detail or socket to check that it keeps its fit.
- Exercise two actors under different parent placements. Each independently posed actor needs its own bones, binding and mutable playback state. Immutable geometry and materials can share a lifetime owner. Return the named sockets, pose limits, observed deformation and ownership to the animation or gameplay consumer. Check whether the stride continues during a moving action. Start the new pose from the displayed pose, including any interrupted blend, and verify the hand socket and stance across entry and recovery.

The optional visual case library has a runnable elbow comparison under `character-joint-weights`. Search `motion-rig-compatibility` when binding existing garments or clips across different rigs.
