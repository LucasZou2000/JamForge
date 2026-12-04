> JamForge design supplement · [Documentation index](../Index.md)

# 12. Visual assets and case library

Develop reusable visual practices through the reference-game cycle. Use [§5](05-toolkit.md) for the capability lifecycle, [§6](06-assets.md) for asset authoring and browser review, and [§11](11-implementation-contract.md) for the initial delivery contract. The current modeling Skill and its tide station are starting evidence for this work. [Modeling Skill](../../Gamedevelop/skills/threejs-asset-modeling/SKILL.md) · [Worked example](../../Gamedevelop/skills/threejs-asset-modeling/references/tide-station.md)

## 12.1 Visual brief and responsibilities

Put the intended look in a short, game-owned visual brief. Record the desired shapes, palette, material and light cues, playable view distances, and any important motion. Give each serious style candidate a repeatable view at gameplay scale. Show the interaction target and surroundings from the intended viewpoint and include the player character when visible in play. Use that view to discuss silhouette, contrast, occlusion, and attention with the owner. Cel-shaded 3D, HD-2D studies with pixel characters in a 3D scene, and rounded low-poly art are candidates for original small scenes.

| Responsibility | Handoff and evidence |
| --- | --- |
| Art direction | The visual brief and calibration view. State which cues carry the intended look across assets, animation, and lighting. Record which cues survived at gameplay distance. |
| Modeling and visual assets | Editable geometry or layered source, named parts, scale, axes, origin, and required sockets. Inspect independent views including hidden joins, room interiors, or undersides where relevant. Assemble the asset in a consumer scene and verify contacts and readability. |
| Animation | Use a separate workflow for rigid parts, sprites, or skeletal motion. Share the relevant pivots or bind pose, clip meanings, timing, and movement ownership. Show a loop, transition, or interaction in the actual view. Use timed captures or a short recording to expose changes in pose and contact. |
| Lighting and postprocessing | Define the scene's light rig and output pipeline in the consumer. Provide a readable baseline and a controlled comparison of a material, light, or pass where it changes the result. Hold settings outside the change under review fixed, including camera, exposure, and drawing buffer. Check effects at the intended gameplay distance. |

The consuming game owns the renderer and world movement. Assets expose local anchors, material properties, and light sockets as needed. Animation owns playback and the declared transforms on its instance. When a clip supplies root motion, the game consumes the deltas through its movement logic. Use the consumer's coordinate and timing conventions for these exchanges.

Treat borrowed geometry, textures, rig definitions, and shared materials as read-only unless their interface grants write ownership. Use instance-specific state for playback and appearance changes. Release the bindings, resources, and passes a module owns. When reuse involves multiple live instances, check that animating, recoloring, or removing one keeps the other working.

Use performance evidence wherever a visual change affects the playable. Compare matching views and settings, and measure warmed frame times along a representative route when evaluating interactive cost. Record browser, device, viewport, and renderer counters. Extract a dedicated optimization Skill when recurring results support its own workflow. Camera, control, and UI capabilities can use the same extraction process as their real consumers appear.

## 12.2 Portable Skills and searchable cases

- A Skill carries the decision process, the checks that establish completion, and a short demonstrated example. It can guide an Agent from its Markdown entry point and required resources. A new independent Skill earns its scope through a repeatable workflow and observable results.
- A case describes one transferable problem or technique. Give it a stable ID, symptoms or use case, bilingual terms where useful, fit and limits, source revision, and a link to the evidence. Include the run command and observed result when the case has a runnable example. Use the same case ID when multiple disciplines refer to it. The Toolkit catalog from §5 links to the maintained Skills and cases.
- Keep the case text and metadata readable on disk and browseable through the catalog. When worked cases justify search, add an optional, locally rebuildable BM25 index using titles, symptoms, and aliases to help short queries. Let the Agent select an area and inspect a few results before opening code or media. Package the cases and redistributable examples separately from the Skills so specialists can load the slice relevant to their assignment.
- Pin upstream references to a revision. Record provenance and redistribution terms for code and for bundled assets such as models, textures, fonts, and audio. Carry required notices with excerpts. Use links and original observations for visual studies whose materials are kept upstream.

## 12.3 Evidence and iteration

Start from concrete observations. The tide station already offers separate cases for interior sightlines, bloom, and batch placement from one maintained example. Add cases after a trial shows a reusable technique, a missing reference, or a repeatable failure. A visual study can be recorded as such. A reproduced case links to the actual run, settings, and evidence. Use the existing §5.3 standard to claim cross-game reuse.

Use the [modeling trials](../../Gamedevelop/test/Index.md) to separate workflow gaps, search misses, and problems porting a retrieved example. Compare the same brief, model, inputs, and tools when attributing gains to a Skill or case library. Record which cases the Agent used and what changed in the output. Let repeated results determine which cases, style studies, and Skills merit further investment.
