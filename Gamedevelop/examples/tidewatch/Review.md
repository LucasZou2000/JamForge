# Tidewatch · one city and its hunting ground

Tidewatch is an original Chinese-language, single-player Three.js RPG. Start as a courier in the coastal city of 潮望城. Walk to the brass quest marker above the Warden on the right of the square. Accept 北门巡查, follow the north road into 琥珀荒原, defeat two amberbacks and collect their glowing fragments. Return to the Warden and confirm the handover. At level two, 回春 becomes available. The same world stays active on both sides of the gate.

## Play and build

Open the exported `Tidewatch.html` in a WebGL 2 browser. The file includes Three.js, the original geometries, character rigs, interface, styles and license. For an editable build, use Node 20 or later and Python 3 from this example's directory.

```sh
npm ci
npm start
```

Open [the local game](http://127.0.0.1:8191/). To create a single-file build, run `npm run offline -- /absolute/path/to/Tidewatch.html` with an unused output filename. The game saves to browser local storage under `jamforge.tidewatch.v1`. Reopen the same location in the same browser profile to resume. If another tab changes that slot, the older page displays a reload prompt and yields the save to the newer checkpoint. Deleting that entry starts a new character.

| Intent | Desktop | Touch |
| --- | --- | --- |
| Move and look | WASD to move, arrow left/right or drag to turn, wheel to zoom | Left stick to move, drag the open scene to turn |
| Talk or loot | E at close range, or click a nearby Warden or fragment | Tap the interaction button or the nearby actor or drop |
| Target and fight | Tab or click to select, 1 for 潮刃, 2 for 星火, 3 for 回春 | Tap a target and use the action slots |
| Journal, view range and revive | J opens the journal, V cycles 55/95/145 m, R revives at the square | Use the journal, distance and revival controls |

The playable slice has one quest, one enemy species with three lairs, three skills, and a city with exterior streets and harbor landmarks. Progress survives defeat and page reload. Ranged attacks require both reach and an unobstructed line to the target.

## Illustrated courier

The courier carries a sealed bag, a pale mail cap and a red neckerchief. The interface uses a lighthouse postage stamp for vitals, individual skill seals and a fold-out commission ledger. Open J in the square, then compare an unavailable skill to a skill on cooldown in combat. The [HUD comparison](../../visual-cases/records/ui-illustrated-courier.md) holds the underlying character and scene steady. The [actor study](../../visual-cases/records/character-courier-handoff.md) isolates silhouette and motion.

For a matched face-light study open [the portrait viewer](portrait/index.html) or build it with `node offline.mjs /new/path/Courier-Light.html portrait`. Switch among face, whole body and rear. Rotate the lamp or the actor. The two halves share one live pose, one shadow palette and one camera; the left follows normals and the right uses an authored head-relative threshold. The game follows the courier from behind and uses its existing material. [Face study and measurements](../../visual-cases/records/render-face-threshold.md)

The [recorded playthrough](evidence/courier/playthrough.json) covers the north-gate quest, two drops, level-up, reload, interrupted combat, healing and revival with the revised art. The opening submitted 125 draws and 182,617 triangles, versus 125 and 180,571 in the previous sunny release. This counts geometry on one camera. The physical phone frame rate was not measured. The [opening](evidence/courier/square.jpg), [handheld layout](evidence/courier/phone.jpg) and [journal](evidence/courier/journal.jpg) were captured in the shipped build. The replay accepts `REVIEW_GPU=native` to exercise the browser's default renderer.

## Sunny harbor street

From the opening compass rose, turn left toward the bream over the indigo awning. Look under the canopy for trays of fish and a smaller ice crate. Across the square the coral mailbox sits by the Warden. Follow the fruit trees, hydrangeas and teal-roofed lanterns toward the north gate. The [six-asset collection](../../visual-cases/styles/japanese-sunny/Index.md) uses the same model factories as the game. Open the [gallery](gallery.html) to orbit a specimen or step back eight metres.

| Earlier square | Sunny square |
| --- | --- |
| ![Original market and gate](evidence/sunny/square-baseline.jpg) | ![Indigo fish stall, coral mailbox and trees flanking the gate](evidence/sunny/square-sunny.jpg) |

The sunny finish shifts opaque highlights toward warm daylight and shadow toward blue in the existing material pass. The sky, water, effects and HUD keep their individual treatments. Geometry and procedural pigment supply the detail. Static props share the existing scenery batches. Repeated plants instance one detailed and one simplified mesh per species. The player leaving a tree switches it to the distant form beyond 24 m and restores its full canopy within 22 m. The two thresholds keep it stable if the player hovers between them. [Market camera](evidence/sunny/market-sunny.jpg) · [Portrait camera](evidence/sunny/portrait-sunny.jpg)

### Performance on the playable route

Chrome 158 on an Apple M2 used ANGLE Metal and DPR 1. At 1152 × 720 the opening square went from 121 draw submissions and 132,404 triangles to 125 and 180,571. Median synchronized render time went from 2.4 to 2.7 ms, and p95 from 5.7 to 7.2 ms. Against the sunny full-detail control, the two plant levels removed 9,619 triangles at this camera and added two submissions. The measurements cover the opening, market, return approach and a 390 × 844 viewport emulated on the same Mac. Time includes a GPU readback. [Stationary samples, build hashes and poses](evidence/sunny/stationary.json)

During normal keyboard movement, each build crossed the gate and both plant thresholds twice in each direction. Each 80 m round trip supplied two walking segments. Across 1,572 animation-frame intervals per build, both medians were 16.7 ms. The earlier build reached 16.8 ms at p95 and the sunny build reached 16.7 ms. Neither had a walking interval above 33 ms. Loading and the camera turn are outside those intervals. Physical handset performance remains unmeasured. [Walking intervals and positions](evidence/sunny/walking.json)

To repeat the comparison, build the original entry from commit `cb60113` and the current entry into separate offline files. Run each command with an unused output directory.

```sh
node sunny-benchmark.mjs /path/to/baseline.html /path/to/sunny.html /new/stationary
node sunny-walk-profile.mjs /path/to/baseline.html /path/to/sunny.html /new/walking
```

## Reuse and production findings

- The [game rules](game.js) own targets, combat, cooldowns and receipts for drops and quest rewards. An injected collision query makes these rules executable in Node. The [HUD contract](hud-contract.md) explains how to mount the same presenter over another game and route its action IDs.
- The [actor factory](actors.js) owns independently posed humanoid and creature rigs. The same art can run under another scene root. The [character Skill](../../skills/threejs-character-sculpting/SKILL.md) describes shaping and binding a character. The [joint-weight case](../../visual-cases/records/character-joint-weights.md) holds the editable comparison and measured deformations.
- Check both directions of a crossing. The towers initially left the top of the frame. Checking the actual follow camera led to a shallower default pitch. A shoulder offset eases outward in combat so that the courier leaves the target visible. A narrow viewport widens the field of view and limits shoulder travel to a fraction of the visible width. The camera tests clearance along its shoulder and trailing arm in narrow streets.
- Cache the shadow of static architecture and update it as the player travels or changes view range. Give animated actors their own contact shadows. Water, path inlays and thin decoration receive light without casting stripes onto the stones beneath them. Clipping distance, fog and scenery-cell visibility change together.
- A defeated creature with an outstanding drop persists until pickup. Saving the drop receipt, earned XP, ability cooldown and quest transition prevents reloads or repeated inputs from issuing the same reward twice.

The [lantern apprentice](portrait/apprentice/index.html) is a separate editable character study. Drag to turn the model and scrub the lift. Its [construction case](../../visual-cases/records/character-lantern-connections.md) compares the original costume and prop joints with the repaired mesh. To export it, run `node offline.mjs /new/path/Lantern-Apprentice.html apprentice`.

## Reproduce the checks

```sh
npm test
node actor-check.mjs
CHROME_PATH="/path/to/chrome" npm run review -- /new/capture/directory /absolute/path/to/Tidewatch.html
```

The browser replay uses regular player controls and a read-only probe on the review URL. The ordinary game entry has no review global. The second path enables an additional disconnected file replay in a 390 × 844 touch viewport. Supply a Chrome executable or install the project's matching Playwright Chromium browser with `npx playwright install chromium`. The [world](../../../Docs/Work/tidewatch/world.md), [actors](../../../Docs/Work/tidewatch/actors.md) and [interface](../../../Docs/Work/tidewatch/interface.md) checkpoints document the specialist checks.

The [sunny playthrough](evidence/sunny/playthrough.json) verifies the same quest, rewards, reload, defeat and revival with the new scenery. The disconnected portrait replay used touch controls in the shipped sunny HTML.

## Original recorded playthrough

The desktop run starts with 77 HP at level one. The courier crossed the gate, recovered both fragments, reached level two, turned in the quest and reloaded with 39 of 68 XP. Back in the moor the courier took damage, healed, fell and revived in the city with the completed quest. A second tab closing preserved the active tab's newer save.

The disconnected portrait run opened the exported file, used the journal, moved through the gate with touch input and selected a creature. The initial stick sample moved 2.09 m. Chrome requested only the local file. These checks used Chrome 158 with software WebGL. The portrait view used emulated touch. Draw counts in the [run record](evidence/run.json) describe the sampled frames.

| Opening in the square | Combat in the moor |
| --- | --- |
| ![City, courier, Warden and the northern gate](evidence/city.jpg) | ![The courier and selected amberback in the moor](evidence/field.jpg) |

[Gate from the return approach](evidence/gate-return.jpg) · [Portrait opening](evidence/phone.jpg) · [Portrait combat](evidence/phone-combat.jpg)

## West wharf

On a fresh save, walk west from the square, through the fish market and along the quay to the boardwalk. Drag to look toward the fishing skiff or turn back toward the town. Serve the game and use [the west wharf entry](index.html?start=wharf) to start on the pier. In the game folder, `npm run offline -- /absolute/path/to/Tidewatch-Wharf.html wharf` builds the same entry for direct use from disk. The pier entry has its own save slot.

The [matched screenshots and source study](../../visual-cases/records/style-sunny-working-wharf.md) show the stalls, pier, new carp pennants and the boat amid normal game HUD and movement. For the route test, supply normal offline builds of the earlier and current game to `node sunny-walk-profile.mjs BEFORE.html AFTER.html NEW_OUTPUT_DIRECTORY --wharf`. The driver walks along the centre of the boardwalk, turns the real follow camera and returns through the same opening.
