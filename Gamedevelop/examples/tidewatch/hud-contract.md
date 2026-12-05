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
