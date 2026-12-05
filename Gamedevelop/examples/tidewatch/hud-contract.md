# Reuse the Tidewatch RPG interface

Copy `hud.js` and `hud.css` together, load the stylesheet and mount the HUD on an empty element over a game viewport. The presenter is plain browser JavaScript. A game supplies snapshots and handles action IDs. The packaged artwork is inline. Its interface copy is Chinese.

```js
import { createHUD } from './hud.js';

const ui = createHUD(document.getElementById('hud'), (action) => game.act(action));
const renderHud = () => ui.render(game.snapshot(cameraYaw));
renderHud();
// Call renderHud after an action or from the game's presentation tick.
// In a component, call ui.destroy() when its viewport is removed.
window.addEventListener('pagehide', (event) => {
  if (!event.persisted) ui.destroy();
});
```

| Snapshot fields | Meaning |
| --- | --- |
| `level, xp, xpNext, hp, maxHp` | Current character level, progress within this level and health. |
| `zone, quest, progress, goal, loot` | Region name, quest stage (`available`, `active`, `ready`, `complete`), collected objective count, required count, inventory count. |
| `target` | Null or an object with `name, hp, maxHp, hostile`. |
| `skills` | Slots with `id, name, key, cooldown, total, locked`. Times are seconds. The supplied actions are `strike`, `burst` and `heal`. |
| `hint, message` | Nearby interaction prompt and latest event text. Use an empty string to clear each one. |
| `viewDistance, bearing, destination, distance` | View range in metres. Destination label and distance in metres. Bearing is camera-relative degrees, positive to the right. |
| `journal, dead, dialog` | Journal and defeat state. Dialog is null or `{title, text, action, label}`. |

The game validates range, resources and cooldowns when it receives an intent. Keep quest rewards, attack results and save writes in that owner. The UI can display the same snapshots for a live game or a replay. The current presenter includes one tracked quest, one target and three ability slots. A different inventory or multiple simultaneous quests needs a different presentation model.

Tidewatch uses `interact, target, strike, burst, heal, journal, view, restart, dismiss`. The game binds keyboard controls and the UI emits the same IDs from its buttons. A mouse click and a key press on the same frame can both reach the game. Guard reward issuance with a state transition and drops with a consumed state.

## Sunny harbor print

The player wears a scalloped lighthouse stamp next to the vitals ticket. A short indigo cloth sign identifies the current place. The airmail edge identifies the tracked commission and repeats on its open ledger. The existing state snapshot supplies every value. Each technique has an original cutout silhouette against its own ink circle. Numbers, lock labels and cooldown arcs occupy separate layers.

The desk-sized ledger adds a coastal drawing alongside the heading. The sheet still scrolls on short viewports. On touch, the place and direction move above the commission while the central view stays available for steering. To review the skin, capture both offline builds from this directory with Node and the installed Playwright Chrome.

```sh
CHROME_PATH="/path/to/chrome" node hud-capture.mjs BEFORE.html AFTER.html NEW_DIRECTORY
```

The replay records the same opening and combat save, checks distinct HUD areas at four viewport sizes, and opens the journal, help and view control using normal clicks or taps. It also exercises focus transfer to the modal's primary button.
