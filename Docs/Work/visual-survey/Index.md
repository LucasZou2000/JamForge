# Full visual candidate review and external Skill trial

The owner requested a review of all 228 candidates, including alternatives and expansions, with cross-Skill findings and separable execution. The external MiniMax test runs with the frozen Skills from 096398a while independent catalog work continues. The owner receives the test ZIP and runs MiniMax. The coordinator reviews the specialist pull requests and integrates to main.

## Ownership and evidence

Use the 228 IDs and acquisition paths from [the consolidated intake](../visual-asset-scouting/Assets.tsv) and ranking from the original MANIFEST.tsv under /Users/lucas/Downloads/Assets. Inspect concrete payloads for local candidates, using archive members, code, dimensions, tracks, pixels or a browser as appropriate. For a reference-only entry inspect the primary upstream page or a publisher preview, specify evidence and access limits and keep it separate from local reproduction. Record per candidate the technique observed, fit, limits, cross-Skill uses, source and evidence level. Keep downloaded originals external. The three groups own disjoint IDs and each submits a PR. The coordinator checks coverage, evidence and cross-group conclusions.

| Track and worktree | ID prefixes | Exclusive output |
| --- | --- | --- |
| Environment, codex/survey-environments, .worktrees.local/survey-env | B, P, H, T, I | environments.md and any environments-prefixed evidence under this directory |
| Appearance, codex/survey-appearance, .worktrees.local/survey-look | C, D, R, M, L, V, F | appearance.md and any appearance-prefixed evidence under this directory |
| Interaction, codex/survey-interaction, .worktrees.local/survey-play | A, U, K, X | interaction.md and any interaction-prefixed evidence under this directory |
| Coordinator, codex/visual-survey, .worktrees.local/survey | Test package, independent source verification, cross-track synthesis | Suite briefs, reproducible package, coverage and integration record |

The earlier case release contains nine runnable records and 21 pinned intake IDs. The new inventory is broader. Local source inspection, upstream-only observation and runtime reproduction carry different evidence. Independent tasks in the external suite also test the three Skills in isolation before testing their interfaces together.

## External test delivery

The owner received MiniMax-Switchback-Mail.zip (11,108,515 bytes, SHA-256 d8d19f3ebcc8fffe96307f951f8a6626bfff07333c59d5d8f65ccca769cd1ea8). From a checkout at suite revision 3a39c0a, run `python3 Gamedevelop/test/visual-suite-v2/build.py NEW_ZIP`. It fixes all supplied Skills, nine cases and worked references at 096398a. Runtime tarballs match the pinned npm SHA-512 values. A fresh extraction passed all 134 relative Markdown links, an offline dependency setup, a real Chrome 158 one-draw green-pixel smoke test and 23 case retrieval checks. The [assignment](../../../Gamedevelop/test/visual-suite-v2/prompt.md) has independent W, K and A fixtures followed by I, which exercises the three implemented interfaces. Completion by the external model is a separate result.

## Candidate coverage

| Group | Direct local inputs | Publisher or upstream-only inputs | Total | Evidence |
| --- | ---: | ---: | ---: | --- |
| Buildings, props, characters, terrain and whole scenes | 66 | 15 | 81 | [Environment decisions](environments.md) |
| Style, materials, lighting, effects and rendering | 72 | 15 | 87 | [Appearance decisions](appearance.md) |
| Animation, UI, camera and controls | 51 | 9 | 60 | [Interaction decisions](interaction.md) |
| All candidates | 189 | 39 | 228 | [Intake status and local paths](../visual-asset-scouting/Assets.tsv) |

The 228 primary review entries cover 70 primaries, 140 alternates and 18 expansions. The 189 local items contain 175 original-file and 14 code-only deliveries. A local receipt replay verified 1,058 non-self file entries. Forty-six supplemental manifests include their own filenames in their hash lists. The verifier counts those self-references separately and checks all upstream payloads against the supplied digests. Code-only and upstream-only studies identify what is missing for a run or redistribution.

The [browser sweep](browser.md) covers all 63 eligible local HTML entries. Its screenshots distinguish a transferred model, a partially loaded scene, a CSS 3D view and a working backend with an unreadable effect. The other candidates include geometry, textures, sprite sets, source libraries and publisher references. Their individual records state how they were inspected.

## Cross-Skill decisions

| Observation from the tracks | Consumer decision and test |
| --- | --- |
| A02 walking channels bind to H01 and H06. The same-named Medium mannequin lacks two hand slots. H02 and H11 share 65 joint names but the H11 garment's original bind data produces a measurable rest-pose deformation on H02. | Modeling exposes the shipping skeleton, animation measures bindings, and the game checks the actual equipment as well as a gait. [Rig compatibility](../../../Gamedevelop/visual-cases/records/motion-rig-compatibility.md) |
| R08 can lose four named wheels during F05 export. K13 also assumes a different chassis forward axis. | Keep the required socket names in the optimized GLB, then test the chase camera on the exported rig. [Exported anchors](../../../Gamedevelop/visual-cases/records/model-export-anchors.md) |
| The source called 1K can be wide or tall. M02's DirectX and OpenGL normals differ in their green axis. | The world integrator sets metres per axis using decoded image dimensions. The material author checks both map conventions at the same light angle. [Material measurements](appearance.md) |
| F01 reduces submissions in an open view. Spatially separated beacon beds reach a different result in an empty channel. | The renderer owner samples open, close and empty views, records submitted geometry and checks pixels. This warranted the fourth [render profiling Skill](../../../Gamedevelop/skills/threejs-render-profiling/SKILL.md), developed independently of the frozen external test. [Batch visibility case](../../../Gamedevelop/visual-cases/records/render-spatial-batches.md) |
| V13’s fire strip reached the same fourth frame at 0.2 s under two simulated update schedules when indexed by seconds. Indexing by render updates split the result into frames seven and thirteen. | Animation chooses the pose from elapsed action time. VFX and UI can share the release event while rendering on their own schedules. [Frame comparison](appearance.md) |
| U07's pressed art is shorter than its released art. Two U10 controller glyphs are pixel-identical across different device families. | UI preserves the hit rectangle and queries the actual binding. Input code and localized prompts own the button meaning. [UI and controller evidence](interaction.md) |
| The V17 intake title suggests jellyfish. The actual source simulates jelly impact and a wave tank. An HD-2D entry (D07) uses Godot and D08 is a camera-directed film. | Use candidate contents to route a study to effects, composition or a renderer port. Keep the original source ID so the material stays discoverable. [Appearance review](appearance.md) |

Run `python3 Docs/Work/visual-survey/tools/verify-intake.py /path/to/Assets --tracks` to validate rank, ID uniqueness and the local receipts. Run `python3 Docs/Work/visual-survey/tools/verify-evidence.py /path/to/Assets --online` to compare the inspected files, members and upstream source fingerprints with the specialist ledgers. Use the individual track commands to reproduce geometry and runtime measurements.


## Integration and replay

[Interaction PR #6](https://github.com/LucasZou2000/JamForge/pull/6) delivered fdec063 and merged at 1eb8262. [Appearance PR #7](https://github.com/LucasZou2000/JamForge/pull/7) delivered 81fe7dc and merged at 303a675. [Environment PR #8](https://github.com/LucasZou2000/JamForge/pull/8) delivered 863cb4d and merged at 70603c9. GitHub showed zero configured hosted checks on all three. The coordinator merged that history at 2ccee7f and reviewed the combined outputs locally.

The merged ledgers contain 240 study fingerprints spanning all 228 IDs. An independent replay reproduced 238 byte-for-byte. The HTML responses for P01 and P03 differed by client or page revision while all six recorded publisher content markers, including boat dimensions, model filename and triangle count, remained present. The tool reports these two as stable observations with changed page bytes. It never upgrades a publisher description to a measured mesh.

The current export has four standalone Skills, twelve searchable cases and the runnable Ochre Fold example. The three frozen Skills and nine cases issued to MiniMax stay at their original revision. Build the updated six ZIPs using [the capability catalog](../../../toolkit/CATALOG.md); the local export is in `/Users/lucas/Downloads/JamForge-Visual-20261205/packages-survey`. The external test result will be available only after the owner returns the new model output.

Independent verification used fresh extractions of the frozen MiniMax ZIP and the new profiling Skill. The external prompt, four briefs, offline setup and WebGL smoke passed. The profiler's first capture kept only one image per view. Revision 309b8c5 ships every variant, its PNG fingerprint and maximum-difference coordinates. An independent PNG decode and replay matched all 12 full-resolution frames and all eight comparisons byte for byte. West and east each had a single pixel above the threshold. The reviewer also rechecked the two changed publisher responses using visible page text, the 228 primary rows, 1,058 intake receipt entries, all six current packages, 149 local release links and 29 bilingual case queries. No outstanding content findings remain. Target-device frame timing and the external MiniMax result remain separate from the desktop smoke and software-renderer checks.
