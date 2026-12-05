# Illustrated HUD

Track branch `codex/courier-hud` from `501d51c`. The implementation lives in [hud.js](../../../Gamedevelop/examples/tidewatch/hud.js) and [hud.css](../../../Gamedevelop/examples/tidewatch/hud.css). The standalone [illustrated game UI Skill](../../../Gamedevelop/skills/illustrated-game-ui/SKILL.md) contains a conditional harbor print profile. The [presenter contract](../../../Gamedevelop/examples/tidewatch/hud-contract.md) describes its ordinary game entry points.

## Reference reading

- In Nintendo's *The Wind Waker HD* manual, the main-screen image places the life gauge beside the upper-left edge. The equipped items and action symbols occupy the opposite upper corner. The nearby actor and horizon occupy the middle. This informed the separation of persistent status, current objective and contextual actions on the Tidewatch field. [Nintendo manual, Main Screen, PDF page 12](https://www.nintendo.com/eu/media/downloads/games_8/emanuals/wii_u_6/thelegendofzelda_windwaker_hd/ElectronicManual_WiiU_TLOZWWHD_EN.pdf#page=12)
- Nintendo's *Paper Mario* booklet shows a battle command as a large pictured choice beside the party and a separate status strip above it. The party and spirits pages are denser reading surfaces. Grayed spirit slots carry availability. Tidewatch carries its chosen ability silhouettes from play into their disabled and cooling states. Its longer instructions move to a dispatch that the player opens. [Nintendo manual, printed pages 14–15, PDF page 8](https://www.nintendo.com/eu/media/downloads/games_8/emanuals/nintendo_8/Manual_Nintendo64_PaperMario_EN.pdf#page=8)

The original drawings use a lighthouse stamp, a vermilion-and-sea-green mail edge and a small boat approaching the coast. The existing journal, vital status, target, compass, interactions, skills, game storage and action IDs retain their owners. The presenter makes no network request for artwork or type. The lettered forms use locally available Chinese fonts.

## Replay

Run the [capture](../../../Gamedevelop/examples/tidewatch/hud-capture.mjs) against the earlier and revised offline entries. It captures the square, menu, combat and cooldown states, checks the field controls for intersections at 1152 × 720, 390 × 844, 320 × 640 and 844 × 390, and exercises focus, taps and a change in view distance. The phone set uses an emulated touch browser.

The first small-screen pass exposed a collision between the vitals and the region heading at 320 px. A narrower identity ticket and a narrower place column fixed the collision. Compact tool text also keeps the action seals clear of the view-distance button at this width.
