# A round cartoon fist at play distance

The owner preferred the upper “Original” row of the lantern comparison. The archived prototype uses the original palm and thumb dimensions, both bound to the wrist. The handle passes through the closed grip and meets a hinge on each side of the cap. Its slight incline keeps the sleeve clear at full lift. The viewer opens with this grip and can switch to the [individually shaped fingers](../../examples/tidewatch/portrait/apprentice/index.html?hand=detailed) at the same angle and phase.

![Original hand above, fitted version below, across five stages of the lift](../styles/japanese-sunny/transfer/lantern-round-fit.jpg)

The gripping hand uses 336 triangles. The fingered comparison uses 472. In the opening Tidewatch square, the raised round hand covers 18 × 16 pixels at 1152 × 720 and 16 × 15 at 390 × 844, at one device pixel per CSS pixel. Both versions use the same seven bones and produced the same scene draw count in each viewport. The test placed the study bust at the player's position for the comparison. The shipped player uses the courier model. [Two-camera measurements](../styles/japanese-sunny/transfer/lantern-round-play.json)

The posed-mesh test checks contact from hand to sleeve and hand to handle, and clearance between lantern and sleeve, at every integer percentage of the lift. Both hinge ears touch the cap and the handle. The next hand study is on hold until a tutorial or a specific gesture gives it a new brief.

From Tidewatch, run `npm test` for the fit checks. To repeat the camera comparison, serve the Tidewatch directory locally and run `node portrait/apprentice/hand-study.mjs NEW_DIRECTORY GAME_URL` from the source folder with installed dependencies. Use the serving URL ending in `/`. [Round hand geometry](../../examples/tidewatch/prototype-hand.js) · [Camera comparison](../../examples/tidewatch/portrait/apprentice/hand-study.mjs) · [Character viewer](../../examples/tidewatch/portrait/apprentice/index.html)
