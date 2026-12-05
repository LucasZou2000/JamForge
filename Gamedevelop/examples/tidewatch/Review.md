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

## Reuse and production findings

- The [game rules](game.js) own targets, combat, cooldowns and receipts for drops and quest rewards. An injected collision query makes these rules executable in Node. The [HUD contract](hud-contract.md) explains how to mount the same presenter over another game and route its action IDs.
- The [actor factory](actors.js) owns independently posed humanoid and creature rigs. The same art can run under another scene root. The [character Skill](../../skills/threejs-character-sculpting/SKILL.md) describes shaping and binding a character. The [joint-weight case](../../visual-cases/records/character-joint-weights.md) holds the editable comparison and measured deformations.
- Check both directions of a crossing. The towers initially left the top of the frame. Checking the actual follow camera led to a shallower default pitch. A shoulder offset eases outward in combat so that the courier leaves the target visible. A narrow viewport widens the field of view and limits shoulder travel to a fraction of the visible width. The camera tests clearance along its shoulder and trailing arm in narrow streets.
- Cache the shadow of static architecture and update it as the player travels or changes view range. Give animated actors their own contact shadows. Water, path inlays and thin decoration receive light without casting stripes onto the stones beneath them. Clipping distance, fog and scenery-cell visibility change together.
- A defeated creature with an outstanding drop persists until pickup. Saving the drop receipt, earned XP, ability cooldown and quest transition prevents reloads or repeated inputs from issuing the same reward twice.

## Reproduce the checks

```sh
npm test
node actor-check.mjs
CHROME_PATH="/path/to/chrome" npm run review -- /new/capture/directory /absolute/path/to/Tidewatch.html
```

The browser replay uses regular player controls and a read-only probe on the review URL. The ordinary game entry has no review global. The second path enables an additional disconnected file replay in a 390 × 844 touch viewport. Supply a Chrome executable or install the project's matching Playwright Chromium browser with `npx playwright install chromium`. The [world](../../../Docs/Work/tidewatch/world.md), [actors](../../../Docs/Work/tidewatch/actors.md) and [interface](../../../Docs/Work/tidewatch/interface.md) checkpoints document the specialist checks.

## Recorded playthrough

The desktop run starts with 77 HP at level one. The courier crossed the gate, recovered both fragments, reached level two, turned in the quest and reloaded with 39 of 68 XP. Back in the moor the courier took damage, healed, fell and revived in the city with the completed quest. A second tab closing preserved the active tab's newer save.

The disconnected portrait run opened the exported file, used the journal, moved through the gate with touch input and selected a creature. The initial stick sample moved 2.09 m. Chrome requested only the local file. These checks used Chrome 158 with software WebGL. The portrait view used emulated touch. Draw counts in the [run record](evidence/run.json) describe the sampled frames.

| Opening in the square | Combat in the moor |
| --- | --- |
| ![City, courier, Warden and the northern gate](evidence/city.jpg) | ![The courier and selected amberback in the moor](evidence/field.jpg) |

[Gate from the return approach](evidence/gate-return.jpg) · [Portrait opening](evidence/phone.jpg) · [Portrait combat](evidence/phone-combat.jpg)
