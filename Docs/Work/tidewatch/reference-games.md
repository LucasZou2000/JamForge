# Three.js reference-game shortlist

Each proposal isolates a playable loop and uses original characters, maps and art. The ordering reflects JamForge's current needs and the parts that can be exercised in a browser. The linked publisher pages describe the references. The proposed slices and reuse targets are our engineering judgement.

| Reference | Proposed first playable | What it tests and why Three.js fits |
| --- | --- | --- |
| **World of Warcraft** | One small city with a quest giver and an adjoining hunting ground. Track a quest, walk to a target, fight, loot, gain a level and return. Selected for Tidewatch. | A third-person camera continuously exercises skeletal poses, look distance, land transitions and a screen-space RPG interface. The same game can test the handoff from sculpted character to animated combatant. [Blizzard newcomer guide](https://worldofwarcraft.blizzard.com/en-us/news/24315280) |
| **Minecraft Dungeons** | A camp and a single three-room cellar with two enemy types, one drop and an exit. | A bounded isometric camera makes target selection, enemy silhouettes, telegraphs and loot labels easy to compare across different densities. Carry forward the combat intents and HUD presenter. [Publisher overview](https://www.minecraft.net/en-us/about-dungeons) |
| **Valheim** | A shore camp and forest clearing. Gather wood, place a shelter and survive one dusk encounter. | A continuous ground surface, many static placements and a changing light rig exercise batching, placement previews, collisions and the cost of longer sightlines. [Developer overview](https://www.valheimgame.com/) |
| **RuneScape** | A river settlement and quarry. Gather ore, refine it, equip the reward and unlock a second worksite. | A compact point-and-click world offers a second consumer for target interactions, inventory, XP and skill unlocks. Much of the gameplay can be checked with deterministic state transitions alongside the rendered game. [Official skill guide](https://www.runescape.com/game-guide/skills) |

For the next independent reuse check, the Minecraft Dungeons slice would keep combat, targets, loot and action slots while changing the camera and encounter structure. The RuneScape slice would instead test whether the progression and interface modules remain useful with gathering as the principal action.
