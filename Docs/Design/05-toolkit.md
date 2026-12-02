> JamForge design doc · original plan §5 · [Documentation index](../README.md)

# 5. Toolkit and game implementation

## 5.1 Agent entry path

The first screenful of toolkit/README.md links to CATALOG.md by capability and shows how to compose the smallest runnable example. Reference games are consumers of the Toolkit. Each one demonstrates a combination and gives the owner a place to tune behavior with the engineer.

1. Read the GDD or short brief. Identify what the player does, how input maps to actions, what the camera shows and which UI and assets the experience needs. Search the catalog for each capability separately.
2. For a new standalone game, use templates/basic/ for the Three.js renderer, build and browser-test setup. Bring in just the required modules, assets and their declared dependencies. Wire them in the new game's main.ts. Use reference-game call sites to understand wiring and tested parameters. Keep the new level, objectives and design-specific rules in its own project.
3. Reuse compatible implementations across references. For example, a voxel editing module can take a selected cell and face normal from either first-person aiming or a third-person cursor. The game chooses the input source. Omitting the first-person camera must leave block editing usable. Document constraints such as integer cells, axis-aligned faces or exclusive pointer input at the module boundary.
4. Exercise the composed interaction in the browser. Extend or add a module only for a demonstrated gap; keep one-off behavior local. For a change to an existing game, edit its current assembly directly.

**Example short brief:** “做个第三人称的雪地方块世界，可以拆冰搭桥。” If those capabilities have been developed, select third-person camera/movement, ray hit, voxel placement/removal and a slot UI; connect the selected material to the edit action, supply ice visuals and the new level. A reference's first-person camera, bridge objective and inventory policy introduce no dependencies. If only mined ice may be placed, ask the designer and implement that rule in the new game. The same approach can later combine a third-person character, RTS unit commands and voxel building when those entries exist. These combinations illustrate capability composition; they are not additional games in the initial P0–P4 delivery. The owner may select them, or other titles, as later reference games under §7.

**Choose how to reuse each result** after observing a real use case:

| What needs to travel to the next game | Suitable form | What the next Agent actually does |
| --- | --- | --- |
| Behavior with a stable contract, e.g. hotbar slot selection | A small TS module with a usage example and behavior check | Import the module or vendor a few source files when local adaptation is easier. Keep game-specific bindings in the game. |
| A recognizable shape or family of props | Parameterized Three.js asset or composable named parts | Instantiate, rescale, combine or adapt it. Record anchor, proportions, ownership and preview. |
| Judgment across multiple steps, e.g. sculpting by silhouette | A plain Markdown Skill with a worked example | Apply the sequence to a different object: assemble parts, render, inspect, revise weak proportions and render again. The new object can have completely different source. |
| A repeatable mechanical operation, e.g. capturing fixed views | A small script, optionally linked by a Skill | Run it with the game's scene or URL; check actual images and record findings. |
| A pattern whose interface is still unclear | A runnable example in the reference game | Read, adapt and name the difference. Extract code after a common boundary appears. |

**Keep one maintained implementation per capability.** During v1, maintain the module and its behavior checks under toolkit/components/ (or the asset under toolkit/assets/). For an independently delivered game, include only the selected sources and declared dependencies, preserve notices, and record the source path/revision in its README. Apply a fix intended for all consumers to that maintained source first and refresh the affected in-repo consumers. A local fork gets a short explanation of its divergence. Ordinary TS files are sufficient at this scale.

**Make assembly easy to reproduce.** For a combination already exercised, put a short, copyable wiring example next to the catalog entry or link directly to a small function in the reference. Include actual tuning values, expected input/output and the run command. For voxel editing show the whole path in one place: camera produces a hit → current slot supplies a material → editing returns the changed cell → scene refreshes it. Keep level layout, story and victory rules in the consumer. Reproduce the example once from the minimal template at A6 and fill any missing steps before marking it tested.

Index the capability, canonical path, dependencies, assumptions and real consumer call sites in CATALOG.md. A component must be usable without importing reference-games/. Link Skills to their demonstrated method and result. Mark a capability as proven across games after a second playable uses it. Avoid extracting generic wrappers around a single Three.js call unless a real consumer benefits.

## 5.2 Runtime and component conventions

- Template owns index.html, src/main.ts, CSS, package/lock, tsconfig, a small browser spec and a README. main.ts creates the renderer, scene, camera, resize handling, input bindings and application loop. There is no JamForge base Game class.
- Put numbers and rules a player would notice in game-owned configuration. Keep rules such as reaching the objective testable as plain functions. Interaction translates keyboard/pointer events into actions. Rendering reads game state and updates scene objects. DOM HUD displays objective, current progress and restart when meaningful. Split source files when a real responsibility emerges.
- Choose a simple update model per game. For the voxel slice, clamp background-tab delta, clear held input on blur or pointer unlock, and prevent moving through occupied cells. Use fixed-step simulation only when mechanics need it. Resizing must update projection and drawing buffer. Document world axes, units, camera and controls. The game owns physical input and the active interaction mode. A UI control may own events inside its own element. A world-editing or selection module receives an action or hit supplied by the game. When a game combines command and build modes, the same pointer action must not both issue a command and place a block. Use an ordinary handler and mode variable in the game that needs them. The standalone block demo needs no mode system. Clear input/listeners on blur, unlock or disposal as applicable.
- Use Three.js APIs openly. In the first-person slice cast a short ray through the screen center, resolve the nearest solid block and its hit face, including immutable foundation. Allow a legal placement on its face; reject removal of foundation. Apply the reach and occupancy rules in §11.7. Keep the level-specific rules in the game. At K3 expose the reusable edit operation separately from input and camera. A reusable unit takes its dependencies and releases any listeners it owns. [Raycaster](https://threejs.org/docs/pages/Raycaster.html)
- Design for a recent desktop Chromium browser with working WebGL 2 and mouse/keyboard. Use another common desktop browser on real hardware at release to check portability. Show a readable unsupported-renderer message when renderer creation fails. On context loss stop gameplay and offer reload/restart. A fallback screen is useful diagnosis and does not pass the playable gate. [WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html)
- Every promoted unit includes source, defaults and units, input/output and resource ownership, dependencies, a reproducible example, limits and a behavior check. A compact isolated scene in an existing example project is sufficient. Example topics such as third-person controls, selection rectangle, hotbar and ability cooldown become units only when used. Shared CSS is scoped to its HUD root.

## 5.3 Capability extraction, lifecycle and cross-game validation

Reference games are both playable deliverables and real consumers of the Toolkit. They are also the primary source of evidence for deciding what should become reusable.

Do not design a universal framework in advance. Let actual implementations reveal stable responsibilities and useful interfaces.

### Capability lifecycle

A capability can take several forms:

- Runtime behavior: TypeScript modules for input, movement, camera, selection, interaction, UI logic and gameplay mechanics.
- Editable assets: procedural Three.js objects, composable geometry, reusable character parts, sprites and textures.
- Skills: repeatable instructions for modeling, visual inspection, animation setup and other multi-step engineering practices.
- Utilities and examples: capture scripts, preview scenes, test helpers and minimal runnable examples.

Use the following lifecycle:

1. **Game-local implementation.** Build the required behavior in its reference game. Do not abstract it merely because it looks potentially reusable.
2. **Extraction candidate.** During playtesting or reference closeout, identify behavior, assets or working methods that could reduce work in another game. Record the reason and the observed implementation.
3. **Extracted capability.** When a stable responsibility and useful boundary emerge, extract it into Toolkit. Give it an explicit interface, dependencies, resource ownership, usage example and behavior check. The original reference must consume the extracted implementation rather than maintain a separate duplicate.
4. **Proven across games.** Promote a capability to proven across games only after a different playable uses the same canonical implementation or independently applies the same documented Skill successfully. Record both consumers and observable results.
5. **Maintained and evolved.** Revisit existing capabilities as new games expose better boundaries, overlapping implementations or missing functionality. Merge, split or revise modules when real use cases justify the change.
6. **Deprecated.** When a capability is superseded, document its replacement and migration path. Do not silently break existing consumers.

A single reference implementation is allowed to remain a useful extracted capability before cross-game proof. Its status must remain explicit; do not advertise an unverified abstraction as proven.

### Continuous architecture review

At the closeout of every reference game, perform a short review of the existing Toolkit and the new implementation.

1. Compare the new implementation against existing catalog entries and other reference-game implementations.
2. Identify duplicated behavior, overlapping responsibilities, excessive coupling and interfaces that prevent useful composition.
3. Merge modules when they implement the same stable responsibility and can share a meaningful contract.
4. Split modules when one module has unrelated responsibilities, independent change requirements or unnecessary dependencies.
5. Introduce adapters or game-specific variants when superficially similar behaviors have genuinely different semantics. Do not force them into one universal interface.
6. Re-run relevant checks in every active consumer affected by a shared change.
7. Update the catalog, examples, dependencies and compatibility notes.

A review may legitimately conclude that no refactoring is necessary. Record that conclusion briefly. Refactoring is evidence-driven, not a mandatory source of changes for every game.

### Cross-game reuse rules

- Keep shared capabilities independent of reference-game directories. A Toolkit module must not import a reference game's level, scene or game-specific state.
- Keep objectives, balance, level layouts, game-specific rules and other local decisions inside their respective games unless a real second use case establishes a shared responsibility.
- Prefer small composable modules over a universal Game base class or a monolithic framework.
- Different games may provide different input, camera, data and UI adapters to the same underlying behavior.
- A module may depend on other documented capabilities or pinned third-party packages. Record its dependency closure.
- Assets and Skills have their own reuse evidence; do not treat them as interchangeable with runtime code modules.
- Copying code or reskinning an existing game does not establish meaningful cross-game reuse.

### Catalog requirements

CATALOG.md is the human- and Agent-readable index of the evolving Toolkit.

For each promoted capability, record:

- Capability name and category.
- Lifecycle status.
- Canonical source path and revision.
- Responsibility and intended use.
- Inputs, outputs, defaults, units and interface.
- Dependencies and resource ownership.
- Compatibility constraints and known limitations.
- Minimal usage example and behavior check.
- Actual consumer games and their call sites.
- Evidence of cross-game use, when proven.
- Replacement or migration notes, when applicable.

Keep the reference games as playable integration examples. Keep isolated examples for capabilities that need to be independently understood.

When a shared implementation changes, update its consumers and verify them before treating the new revision as stable.
