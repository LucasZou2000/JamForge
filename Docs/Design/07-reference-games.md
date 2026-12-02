> JamForge design doc · original plan §7 · [Documentation index](../README.md)

# 7. Reference-game development route

**P0 — two separate vertical slices.** In Studio, select keywords, answer the world and tag-specific opening prompts, then receive a model question grounded in those answers. Review and download Markdown. Separately build a small Three.js page containing an editable prop and one player input with an observable outcome. Close Studio and run the page.

**P1 — Minecraft, first-person block editing.** The owner knows Minecraft and chose it as the first reference. The proposed learning slice is a short bridge-building exercise. Use original art and a small finite authored map. The player should immediately recognize the rhythm of aiming at a block face, placing the next block and correcting a mistake.

| Aspect | Implementable first slice |
| --- | --- |
| World | Start on a ledge facing a short gap and a marked destination at the same height. Bound the sides so walking around is impossible. Give the player unlimited building blocks. A simple original waymarker supplies a recognizable destination and a modeling exercise. |
| Controls | Click Play to capture the pointer, mouse to look, WASD to walk, left click to remove an editable block, right click to attach a block to the targeted face. Keys 1/2 select two visually distinct block types. Escape releases the pointer. Entering play by clicking must not also edit a block. |
| Play loop | Aim at a visible support face, place blocks across the gap, remove or replace a misplaced block, walk over the bridge and reach the marker. The HUD shows selected material and completion. Falling respawns the player at the start; Restart restores the initial world. |
| Implementation | Finite integer grid with immutable foundation and editable blocks. Use centered aiming, bounded reach, hit-face normal for placement, reject occupied cells and player overlap. Use simple axis-aligned player collision and gravity. One shared cube geometry and a small material set suffice for a small map. Infinite terrain, chunk streaming, crafting, mobs, multiplayer and survival progression are outside this slice. |
| Playtest | Designer builds, breaks, replaces and crosses under ordinary first-person controls. After crossing, restart and let the owner choose another legal position and build an unprompted shape. This distinguishes a working block interaction from a scripted bridge solution. Ask about reach, placement predictability and movement. Save an actual frame before and after editing from a comparable viewpoint. |

Keep block types and editable-world rules game-local until another use emerges. Test correct face adjacency and removal separately from pointer lock. Browser tests should enter via the same Play button gesture as the player and verify that Escape suspends input. Run a headed desktop check when automation cannot exercise pointer lock reliably. [Three.js first-person example](https://threejs.org/examples/games_fps.html) · [voxel terrain example](https://threejs.org/examples/webgl_geometry_minecraft.html)

**Close P1 with independently usable capabilities.** Play the reference with the owner and compare it against the exported GDD. Move the reusable behavior behind small tested boundaries and make block-bridge consume those implementations. For the specified slice, useful seams are camera/input, a ray hit mapped to a cell/face, voxel editing and the material slot UI. The bridge layout, supported materials and finish condition belong to block-bridge. Choose the final module boundaries from the actual code. Catalog each extracted unit, its call site, a minimal use example and compatibility limits. Retain the whole reference for playtesting and as an integration example.

**P2 — second reference chosen after the first playtest.** Choose a representative experience with a natural point of reuse. For example, reuse the slot-selection module for an RPG skill bar, changing its items, bindings and activation callback; or feed a third-person picker into the existing build action. Wire the reused implementation to another capability required by the new reference. Run the real interaction in both games. New code assets and independently applied Skills also accumulate, and have their own evidence. The second genre and exact combination depend on the owner's choice.

**P3 — curate what worked.** Improve the catalog, examples and Skills used in practice. For each new capability-backed preset, record the proven module or combination and its running example. For instance, offer a block-building preset once the reference demonstrates placement and removal. Translate that into designer-facing wording. The basic genre and viewpoint choices already ship in P0. Studio can interview a design with no corresponding Toolkit feature. Verify correction, resume, long-document fidelity and offline export.

**P4 — unseen design.** The owner supplies a real brief that was not used to design the catalog. A familiar combination is a valid brief. Capture the defining player action and expected result in the GDD, hand only GDD.md and Toolkit to a fresh external Agent session, and allow genuine clarification with the owner. Build outside the JamForge tree and have the owner perform that action and request a normal iteration. Record which existing implementations did the work, what glue or new behavior was needed, and where the engineer had to intervene. A useful outcome is also learning that the missing piece was documentation or input wiring. Use that evidence to choose the next Toolkit improvement.

## Long-running reference-game programme

P0–P4 establish the initial workflow. After that, reference-game development becomes an ongoing engineering and capability-building programme.

The owner will select additional classic games and representative gameplay experiences to reproduce. Examples may include RTS games such as StarCraft, MMO/RPG experiences such as World of Warcraft, and other classic 2D, 2.5D and 3D games.

Minecraft remains the first reference because the owner explicitly selected it to establish the initial development chain.

These are reference implementations, not commitments to recreate entire commercial games. Each reference should have a bounded, recognizable playable slice that exercises meaningful gameplay, interaction, camera, UI or asset-production capabilities.

The purpose is not simply to accumulate game demos. Each implementation should improve the reusable development capabilities available to future Agents.

### Recurring development cycle

For every owner-selected reference:

1. **Select and scope.** Choose a game and define a recognizable player experience, its core interaction loop and the specific capabilities worth exploring.
2. **Inspect existing capabilities.** Review CATALOG.md, previous reference games, assets, examples and Skills before implementing. Identify what can be reused directly and what does not fit.
3. **Implement a playable reference.** Build the selected slice in an independently runnable Three.js project. Compose existing capabilities where appropriate. Implement new game-specific behavior locally when no suitable capability exists.
4. **Playtest and inspect.** The owner plays the actual implementation. Record functional issues, visual defects, control differences and missing capabilities.
5. **Extract and evolve.** Identify reusable behavior, assets, modeling methods and utilities. Compare new implementations against existing ones. Extract, merge, split or refactor capabilities according to the lifecycle in §5.3.
6. **Cross-validate.** Exercise changed shared capabilities in their existing consumers and, where appropriate, compose them into the new game. Record actual results rather than relying on source inspection alone.
7. **Curate and hand off.** Update CATALOG.md, Skills, runnable examples, tests and compatibility notes. Preserve the reference game as an integration example.
8. **Select the next reference.** Use the remaining capability gaps and the owner's interests to choose the next game.

Choose subsequent references to broaden coverage and expose new combinations. For example, a first-person voxel game, an RTS and a third-person RPG can exercise substantially different combinations of input, camera, selection, movement, UI, assets and gameplay logic.

Do not require every game to use every existing module. Reuse only where the capability fits the actual requirements. New games should reveal useful abstractions, not become demonstrations of an artificially fixed component list.

There is no predetermined game count or requirement to finish a full remake. Continue this cycle through future Game Jams and deliberately selected reference games until the owner decides the Toolkit has reached the desired maturity.
