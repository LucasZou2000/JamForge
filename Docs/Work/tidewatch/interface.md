# Tidewatch interface checkpoint

Branch `codex/tidewatch-interface`, worktree `.worktrees.local/tidewatch-interface`, base `f213d4e`.

## Deliverables

- [hud.js](../../../Gamedevelop/examples/tidewatch/hud.js) exports `createHUD(host, onAction)`. The returned instance exposes `render(snapshot)` and `destroy()` as specified in the [work index](Index.md). It builds the player and target frames, objective bearing, quest tracker, ability bar, control guide, journal, conversation and revival surfaces. The shield and ability artwork are original inline vectors.
- [hud.css](../../../Gamedevelop/examples/tidewatch/hud.css) scopes presentation to the mount and adapts to its size. Load it alongside the module. Only controls and the open modal accept pointer input. The modal restores focus, cycles Tab within its buttons and covers the touch stick.
- The game supplies the camera-relative bearing, destination and distance in metres. Completion hides the pointer. The journal tracks collected objectives separately from inventory after turn-in. Optional `playerName`, `questName` and skill `level` supply display names and the unlock requirement.

## Verification

Local Chrome `158.0.8127.108` with Playwright `1.58.2` ran the following checks on 2026-12-05. The temporary scripts and captures are in `/tmp/tidewatch-hud-check.bDReVQ/` on the review host.

| Check | Result |
| --- | --- |
| `node check.mjs` against the coordinator's `game.js` | Clicks and native keyboard activation emitted all nine intents. Checked quest acceptance and turn-in, target health, cooldowns, level-gated healing, revival, dialogue dismissal and journal focus. Forty repeated idle snapshots produced zero DOM mutations. |
| Browser bounds and hit tests | Passed at 1366×768, 1024×768, 768×420, 640×360, 620×780, 390×844 and 320×568. Controls stayed inside the viewport, the measured groups had no overlap and the game's canvas received the centre hit. The 390×844 touch run also exercised the guide, journal and stick layering. |
| `node scene.mjs` against the four worktrees' browser sources | Inspected `scene-desktop.jpg` and `scene-phone.jpg` from the running Three.js city. Desktop drag rotated the camera, the view button selected 145 m and desktop and touch interactions opened and closed the journal. Both browser checks recorded zero console or page errors. |

The coordinator owns the combined game review and permanent release evidence.
