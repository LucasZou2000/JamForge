# A sling, cape edging and lantern handle in motion

The owner selected the first round-eyed apprentice as the harbor style reference, then saw open joins and clipping when inspecting the model. The front view hid three different construction problems.

- The copper sling crossed the chest but ended at the front shoulder and waist. Part of its upper section sank into the green collar and part stood clear of the tunic.
- The pale cape edging and dark cuff decoration had independent profiles. A side view showed daylight between the stripe and the cape. The changing sleeve radius hid portions of its gold stripe.
- The lantern followed the hand throughout the signal, yet the loop ended above the lid and the uprights ended short of the cap. Moving the whole lantern together preserved those gaps through the entire motion.

The rebuilt sling wraps around the dressed torso. Its fitted outer surface clears the underlying garment at 59,136 triangle samples. Median radial clearance is 3.92 mm, p95 is 7.67 mm and the widest measured span is 16.53 mm where the strap bridges a change of contour. Those measurements use horizontal rays from the torso axis. The rear stripes now share the cape surface, and two hinge ears seat the handle at the lid. Lowering the lamp body, bringing the grip forward and curling three fingers around the bail preserved a clear view of the handle as the forearm turns.

![Matching original and repaired views of the cape, sleeve, lamp and strap](../styles/japanese-sunny/transfer/lantern-joins-before-after.jpg)

The [geometry test](../../examples/tidewatch/portrait/apprentice/fit.test.js) evaluates the posed mesh at each whole percentage of the lift. At all 101 sampled poses the hand touches the handle and the lantern clears the sleeve. The fall follows the same joint angles in reverse. Rotate the preview and pause near the top of the lift to inspect the inside of the wrist. The model has 7 bones and 12,472 triangles. The standalone study renders one actor. A crowd of these characters has not been profiled.

The sculpt stores the fitted sling offsets to avoid solving the fit each time the preview opens. After changing the coat, run `node --input-type=module -e "import { apprentice } from './portrait/apprentice/apprentice.js'; console.log(JSON.stringify(apprentice({ refitStrap: true }).strapFit))"` from Tidewatch, update the `wovenFit` table in [the fitting module](../../examples/tidewatch/portrait/apprentice/garment-fit.js) and rerun the geometry test. Use the stored fit when only the animation changes.

[Recorded signal cycle](../styles/japanese-sunny/transfer/lantern-signal.mp4) · [Five matched grip views](../styles/japanese-sunny/transfer/lantern-grip-before-after.jpg) · [Reproduce the fingered repair](../../examples/tidewatch/portrait/apprentice/index.html?hand=detailed) · [Owner-selected round grip](character-round-grip.md) · [Editable character](../../examples/tidewatch/portrait/apprentice/apprentice.js) · [Harbor family brief](../styles/japanese-sunny/courier-brief.md)
