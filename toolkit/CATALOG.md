# Toolkit capability catalog

Read the GDD and identify the player action, camera and nearest useful viewing distance. For a new map start with world composition. For a standalone building, prop or motion problem, open the corresponding entry directly.

| Need | Entry | Demonstrated use |
| --- | --- | --- |
| Turn a game brief into a route, art direction and region contracts | [World composition](../Gamedevelop/skills/threejs-world-composition/SKILL.md) | [Ochre Fold](../Gamedevelop/examples/ochre-fold/Review.md), one settlement, an inhabited dispatch room and a signposted chalk hollow |
| Build and place an editable shell or prop | [Asset modeling](../Gamedevelop/skills/threejs-asset-modeling/SKILL.md) | [Tide station](../Gamedevelop/visual-cases/records/model-interior-sightlines.md) and [rotated pottery buildings](../Gamedevelop/examples/ochre-fold/kit.js) |
| Give instances independent playback and bind motion to a consumer | [Animation](../Gamedevelop/skills/threejs-animation/SKILL.md) | [Two independently timed ticket presses](../Gamedevelop/visual-cases/records/motion-press-contact.md) |
| Decide when to split batches, change visibility or measure a GPU pass | [Render profiling](../Gamedevelop/skills/threejs-render-profiling/SKILL.md) | [Four estuary views](../Gamedevelop/visual-cases/records/render-spatial-batches.md) compare individual, global and spatially grouped submissions |
| Find a reproduced crossing, material, light or render technique | [Visual cases](../Gamedevelop/visual-cases/Index.md) | Browse the catalog or query the local BM25 index, then open the case's evidence and limits |
| Author a game character with a working deforming rig | [Character sculpting](../Gamedevelop/skills/threejs-character-sculpting/SKILL.md) | [Measured joint deformation](../Gamedevelop/visual-cases/records/character-joint-weights.md), [courier sculpt and motion handoff](../Gamedevelop/visual-cases/records/character-courier-handoff.md) and [Tidewatch character factory](../Gamedevelop/examples/tidewatch/actors.js) |
| Give HUD and menus a coherent illustrated identity | [Illustrated game UI](../Gamedevelop/skills/illustrated-game-ui/SKILL.md) | [Courier HUD and quest ledger](../Gamedevelop/visual-cases/records/ui-illustrated-courier.md) |
| Mount an RPG action bar, target display and quest journal | [HUD integration contract](../Gamedevelop/examples/tidewatch/hud-contract.md) | [Tidewatch single-player reference](../Gamedevelop/examples/tidewatch/Review.md) |
| Art-direct an illustrated scene and compare screen-space finishes | [Stylized rendering](../Gamedevelop/skills/threejs-stylized-rendering/SKILL.md) | [Six sunny harbor assets](../Gamedevelop/visual-cases/styles/japanese-sunny/Index.md) in Tidewatch and the [matched finish comparison](../Gamedevelop/visual-cases/records/render-coastal-garden-looks.md) in Hanashio |

Build portable ZIPs from a committed revision with `python3 Gamedevelop/package_visuals.py NEW_DIRECTORY` at the repository root. This produces the Skill folders present in the selected revision, a case library, and the available runnable examples. Each ZIP extracts under its own name. Install the chosen Skill folder in the consuming agent or read its Markdown directly. Each example declares its own dependencies. Use the case library alongside any Skill.

To compare original candidates and alternatives, use the [full 228-item research review](../Docs/Work/visual-survey/Index.md). Its three specialist tracks distinguish direct source inspection, published references and browser experiments. The case search indexes the smaller set of demonstrated techniques.
