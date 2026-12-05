# Consolidated visual asset intake

Snapshot on 2026-12-05. The original and supplemental downloads span ten extracted folders under `/Users/lucas/Downloads/Assets` and occupy about 2.3 GiB on disk. [Assets.tsv](Assets.tsv) joins the two manifests by candidate ID and resolves each local item to its actual extracted volume. The index uses paths relative to the Downloads root so the working copy of JamForge can be in a separate worktree.

## Files and acquisition status

| Source | Location relative to the Downloads root | Use |
| --- | --- | --- |
| Base pack | `JamForge-ThreeJS-Material-Pack/` | `MANIFEST.tsv`, `素材清单.md`, `LICENSES.md` and `首轮扩展索引-81项.md`. Files are distributed across this folder and four numbered siblings. The 81-item index is an earlier reading list. |
| Supplement | `Assets2/JamForge-ThreeJS-Material-Pack 2/` | `补包-清单.tsv`, `补包-素材清单.md`, `补包-LICENSES.md` and `补包-分卷对照.md`. Files are distributed across the five siblings under `Assets2/`. Use the TSV's resolved paths since the folder suffixes differ from the release volume numbers. |

- **175 `original-file`**. The base pack provides 142 and the supplement provides 33. The pack records a downloaded upstream release, a selected release artifact, or original example source for these items.
- **14 `code-only`**. The supplement provides source or a library release with an incomplete original demo. Examples include `A04` without the original character asset, `V01` without its original water normal map, and `X13` as a controller library and API reference.
- **39 `reference-only`**. Use `upstream_url` and the supplement's explanation for each item. These rows have empty local path fields.

All 189 local entries resolved to one candidate directory with a nonempty payload and its intake README. `local_readme` points to version, format, dependencies, and provenance notes. `declared_bytes` is the source manifest's figure. Acquisition status reflects the collector's record. Runtime reproduction and the right to redistribute specific files still need review.

## What is unpacked and what was reviewed

The outer ten distribution ZIPs remain in Downloads. Their extracted volumes are the ten directories described above. The combined TSV makes the candidates discoverable across them. A separate browsable tree with the nested source packages expanded has yet to be assembled. At the December 5 inventory, the extracted volumes still contained 95 ZIPs, 13 TGZs and one 7z across 103 candidate directories. Another 86 candidates have only loose payloads. The F01 instancing example is among the latter.

All 228 candidates have a review entry, including 140 backups and 18 expansions. Reviewers opened relevant files and archive members, sampled model geometry and ran the supplied browser examples where possible. For example, B03 measures selected doorway and floor components from the dungeon release. X06 follows the foot IK source through the controller's source map. Some reference-only rows point to code at a fixed upstream revision. The records contain no file-by-file audit of every project. The 1,058 intake file checks establish file identity. The [three review ledgers](../visual-survey/Index.md) and [browser results](../visual-survey/browser.md) describe the evidence for individual findings.

## Comparison starting points

Counts cover all 228 manifest IDs. The examples in the last column give comparable starting points for a first review. Their IDs resolve to source locations in the TSV.

| Area | Candidates | Original | Code only | Reference only | Compare |
| --- | ---: | ---: | ---: | ---: | --- |
| Modular buildings and interiors | 18 | 16 | 0 | 2 | `B01`, `B02`, `B16` for wall, corner, opening, origin and kit variation. `B03` for an inhabitable room with vertical circulation. |
| Sculpted props | 16 | 14 | 0 | 2 | `P02`, `P06` for skiff silhouette and thickness. `P07`, `P08` for grounded rock outlines and reuse. |
| Character art | 15 | 10 | 0 | 5 | `H01` and `H02` for mesh, rig, and material conventions. `H05` for pixel layers. |
| Terrain and map assembly | 15 | 13 | 0 | 2 | `T03` for heightfields and scatter, `T10` and `T12` for woodland density and margins, and `T14` for repeatable waterfront segments. Use `I03` to study how these transitions read as a whole place. |
| Art direction and style | 24 | 9 | 0 | 15 | Cel-shaded 3D has `C01`, `C02` and `C08`. HD-2D has `D02` as a local source and `D01` as a visual reference. Rounded low-poly has `R02`, `R04` and `R07` for silhouette, bevels, and scene-scale cues. |
| Materials and textures | 15 | 14 | 1 | 0 | `M01` and `M07` for tiling and texel scale, with `M05` as clearcoat source to study. |
| Animation | 15 | 13 | 2 | 0 | `A01` and `A02` for in-place or movement clips, `A06` for a minimal skinning case, and `A04` for additive-layer code. |
| Lighting and postprocessing | 16 | 16 | 0 | 0 | `L01`, `L03`, and `L05` for selective bloom, contact shading, and tone mapping. `L16` gives scene-level lighting comparisons. |
| Visual effects | 17 | 14 | 3 | 0 | `V03` and `V12` for particle design and authored sprites, and `V01` for the water implementation with separate dependency checks. |
| Game UI | 15 | 14 | 0 | 1 | `U01` and `U14` for editable UI assets and `U04` for composable UI source. Compare viewport, space and states. |
| Camera design | 15 | 11 | 3 | 1 | `K01` for interpolation APIs, `K03` for a follow-camera implementation, and `K06` for map inspection. |
| Character controls | 15 | 5 | 3 | 7 | `X02` for input and view controls, `X06` for player-controller source, and `X13` for slopes, steps and ground snap. |
| Rendering performance | 15 | 13 | 2 | 0 | `F01` for naive, merged and instanced placement under the same view. `F06` and `F15` for batching, LOD and glTF instancing with distinct dependencies. |
| Integrated reference scenes | 17 | 13 | 0 | 4 | `I03`, `I07` and `I17` for waterfront transitions, guided traversal, and water-to-settlement composition. Extract individual techniques. |

The style subgroup counts are eight each. The local original-file counts are three cel-shaded, one HD-2D, and five rounded low-poly. For a fair comparison, keep the player scale, camera distance, route and key interaction targets comparable across styles.

## Review a local example

1. Find its ID in `Assets.tsv`, open the resolved `local_readme`, and check the original notes and licenses, including per-file exceptions. Some whole projects blend code, models, fonts, audio, and textures with different terms.
2. Find the smallest relevant scene, package entry point, or technique. The base pack's `共享依赖/three-r186/` contains the shared Three.js runtime. Its preview script serves the directory containing the script. A case in a sibling volume may need a temporary staging tree or its own documented build to resolve imports. Check the import map first. Pack examples can depend on WebGPU, CDN modules, or external media, and the MiniMax trials use the separate r185 runtime.
3. Keep the collection external. For the distributable case library, record a pinned source and notices for selected files. Use a small original reproduction or an upstream link and an observation when that is the appropriate license or packaging boundary.
