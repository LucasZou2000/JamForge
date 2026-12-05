# JamForge asset and example scouting brief for Dot

## Return and handoff

The owner supplied the downloaded collection and the MiniMax M4 trial checkout on 2026-12-05. Intake is ready for the Astra Ultra session the owner will start. Keep the original scouting brief below as the record of the requested coverage.

- The [material library and source-review coverage](Assets.md) give the offline browse entry and the evidence for the expanded files. The [intake ledger](Assets.tsv) resolves the 228 IDs to their original collection records.
- [MiniMax M4 spot-check](MiniMax-Intake.md) records the 20 delivered trials and the map continuity issue visible despite the reported geometric fit.
- [Astra Ultra prompt](prompt.md) records the owner's implementation, design authority, worktree, commit and reviewed PR instructions for the next session.

## Original request

Collect one broad batch of assets and runnable references for JamForge's Three.js game Toolkit. Aim for roughly **70–90 distinct candidates** with several credible alternatives for each use. We will use the catalog to download available source files for side-by-side review and selection. A strong candidate has a clear use, an identifiable source, and evidence a reviewer can inspect.

## Coverage and comparison targets

| Area | Target | Comparable candidates and evidence |
| --- | ---: | --- |
| Modular buildings and interiors | 5–7 | Small buildings, rooms, or environment kits with editable floors, walls, roofs, and furnishings. Look for true openings, interior and reverse views, and documented attachment points or dimensions. |
| Sculpted props | 4–6 | Skiffs, rocks, turned fixtures, and other small props with useful curved profiles. Prefer examples with visible sections, thickness, backs, or undersides. |
| Character art | 4–6 | Editable character models or layered sprites at similar screen sizes. Compare silhouettes, proportions, material or pixel treatment, and usable rig or layer structure. |
| Terrain and map assembly | 5–6 | Terrain or scene chunks, coastlines, foliage, and modular paths. Look for repeatable joining, grade changes, grounded placement, and a view across the seam. |
| Materials and textures | 4–6 | Reusable painted or tiled surface sets, stylized materials, atlases, or material studies. Compare readability at game distance, texture size, and required maps. |
| Art direction and style | 4–5 per style | Find separate groups for **cel-shaded 3D**, **HD-2D with pixel characters in a 3D scene**, and **rounded low-poly art**. Prefer gameplay-scale examples that expose how shape, palette, texture, light, and depth work together. |
| Animation | 6–8 | Cover skeletal clips and transitions, sprite animation, and articulated or moving props. Compare loops, contact, root motion or in-place behavior, available source frames or clips, and playback evidence. |
| Lighting and postprocessing | 5–6 | Compare lighting setups, shadow treatments, color pipelines, and passes such as selective bloom, outlines, or depth of field. Find the code path for the effect and matched views with relevant settings changed when available. |
| Visual effects | 3–4 | Small particles, water, trails, or environmental effects with editable parameters and a preview. Look for layering and transparency at oblique angles and for effects that preserve scene readability. |
| Game UI | 4–5 | HUD, inventory, dialogue, or menu examples with inspectable source or editable assets. Compare similar interfaces at matching viewport sizes, including readable interaction states and how the UI sits over gameplay. |
| Camera design | 4–5 | Gameplay cameras or shot sequences with clear examples of framing, transitions, collision or occlusion handling, and attention. Capture timestamps or camera settings when the source provides them. |
| Character controls | 4–5 | First-person, third-person, or top-down movement examples with source and a live play view. Group like control modes and compare input, acceleration, turning, collision, and animation handoff. |
| Rendering performance | 4–5 | Reproducible examples of batching, LOD, texture optimization, or pass cost. Prefer an actual A/B with draw submissions, frame times, or a trace and the device, browser, and resolution used. |
| Integrated reference scenes | 3–4 | Small playable or explorable projects that show how multiple techniques fit together. Identify the exact scenes and source modules we could study or extract and their runtime dependencies. |

Start with modular assets and visual style references, then cover the remaining directions in the same batch. Give each candidate one stable ID and tag it under every relevant area. For a large project, point to the specific scene, asset, or code path that carries the useful example. Prefer local reproduction from ordinary files or a public preview. For 3D use, editable source or glTF/GLB with its dependent textures is especially useful.

## Side-by-side catalog

Return one Markdown catalog grouped by area and comparable use. Seek alternatives from different creators or projects within each group. Show the options side by side in compact tables using the same fields. Useful comparisons include several cottage kits with inspectable interiors, multiple toon treatments at gameplay scale, or follow cameras that handle the same kind of occlusion. Preserve the full candidate set and note what makes each option distinctive and where evidence quality differs.

```markdown
### Name or stable short ID

- Area, comparable use, and distinguishing feature
- Original author and source URL, revision or release, and specific asset or code path
- Deliverable files, format, approximate download size, and runtime dependencies where known
- License and attribution link, covering the specific code and assets that would travel with the example
- Preview or evidence link, comparable view or timestamp, and how it was checked
- Reuse status and known limits
```

Use **Bundle candidate** when the original terms support the proposed redistribution and the relevant files are identifiable. Use **Reference** for a visual or technical study that can be reviewed through its source links. Use **License unresolved** when rights for a particular file or excerpt need confirmation. Record differences between the terms for source code, meshes, animations, textures, fonts, and audio when they matter.

For a runnable candidate, include the upstream run command or demo URL and the renderer or engine version if documented. Indicate whether the evidence is an upstream preview, your own browser run, or a source observation. A comparable second angle, pose, or render setting makes it easier to review the claimed technique.

## Download handover

Include a download list keyed by candidate ID. Give the official download or release page, the exact archive or files to fetch, the version, and the approximate size where published. List prerequisite asset packs and any notice files that belong with the download. Flag sign-in or payment requirements and large downloads for planning. Keep visual references that are reviewed upstream linked in the catalog.

Return the catalog and download list to the requester. Highlight two or three leading options per area and the trade-off among them. The owner will use the list for the subsequent download pass. The review will compare visual fit, editability, runtime cost, reproducibility, and redistribution before selecting cases for the library.
