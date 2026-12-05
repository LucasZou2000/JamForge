# Harbor courier character

The courier now wears an asymmetric mail cap, sailor collar, neckerchief, cropped jacket, culottes and a sealed mailbag. The back-facing seal identifies the carrier during play. The Warden keeps a separate armored silhouette. The sunny courier uses one indexed skinned mesh and one opaque material. The player has 5,003 vertices, 8,910 triangles and 20 bones. 804 vertices blend influences. Gear uses a hand socket, hair uses the head and braid pivots, and the cheek is a continuous surface. The finished [actor sculpt](../../../Gamedevelop/examples/tidewatch/actor-courier.js) stores the cheek vertex range and bind-space bounds in geometry.userData.facePatch. Local forward is −Z, up is +Y, and the right-hand bone chain is on +X.

At the first portrait review, the corners of a convex eye plate stayed visible while its middle entered the cheek. Projecting the eye strips over the local cheek profile restored the sclera, upper lash, iris and catchlight in three-quarter view. Later revisions placed the collar on open strips following the torso and built the mail flap over a level gusset. A proportional close-up is available from the [actor study script](../../../Gamedevelop/examples/tidewatch/actor-study.mjs).

The [player motion](../../../Gamedevelop/examples/tidewatch/actors.js) accepts optional resolved planar travel in metres. The older two-argument API provides an in-place gait for preview and existing consumers. The upper body can cut or cast within the game's 0.42 s action while the legs continue the travelled phase. At a state change, blending starts at the displayed local bone rotations. Foot-ground checks sample the actual skin. The largest sampled sole-height error during the revised courier walk was 0.29 mm. This measures vertical ground contact, with no claim of horizontal foot locking.

From the Tidewatch source folder:

```sh
node actor-check.mjs
node --test actor-motion.test.js
CHROME_PATH="/path/to/chrome" node actor-study.mjs /new/output
```

The study captures front, side and follow views, matched portraits, and eight action poses. Pass a second actor source directory with installed dependencies to reproduce the same frames for an earlier revision. The motion tests cover interruption without time advancement, moving versus planted casts, consistent 30/120 Hz stride phase and a teleport. Test independent rigs, actual sockets and disposal with the existing actor check.

**Source study.** Arc System Works technical artist Junya Motomura compares the consequences of editing normals in a paired face image on slide 21. The choice of solid hair masses and cheek-conforming eye strokes here is an original implementation for a freely moving camera. The source describes a fighting-game pipeline with authored normals and per-character lighting. [Guilty Gear Xrd art direction, slides 16–21 and 26–29](https://media.gdcvault.com/gdc2015/presentations/Motomura_Junya_GuiltyGearXrd.pdf)


## Next trial — prototype hands at the gameplay camera

The owner prioritizes fast early asset iteration. The [lantern apprentice](../../../Gamedevelop/visual-cases/records/character-lantern-connections.md) provides a checked close-up grip and a comparison model. Its individually shaped fingers are fixed to the wrist.

Try a rounded palm with a separate thumb silhouette and a single curved mass for the four fingers. Build a relaxed pose and a grip pose on the existing wrist. For the grip, leave a small opening for the prop and place its socket in that opening. The same wrist can drive both hand shapes. No individual finger animation is needed for this trial.

Use the same lantern, lighting and lift as the existing study. First compare the silhouettes at the actual game camera. Turn the actor and pause halfway up and at full lift to see if the handle reads as held and stays clear of the cuff. Record authoring time, triangle count and whether the extra finger detail is visible at that distance. If an interaction depends on a particular finger, such as pointing, try a dedicated silhouette for that gesture. This comparison remains open.
