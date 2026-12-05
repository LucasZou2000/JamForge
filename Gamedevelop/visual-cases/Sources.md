# Research sources and redistribution boundaries

The lab geometry, paint, plant placements, animation-free scenes and comparison images were authored for JamForge. The viewer installs Three.js 0.185.0 (MIT) and the optional capture runner installs Playwright 1.58.2 (Apache-2.0). Their published packages retain their notices. Source files, renderings of upstream originals, fonts, GLBs and textures from the intake stay in the external research collection. The release checkout contains no project license file specifying redistribution terms for the original JamForge examples or comparison images.

The [source manifest](sources.json) pins upstream revisions and SHA-256 hashes of the inspected files, including individual archive members and asset notices. Intake IDs resolve through the scouting `Assets.tsv`. For Three.js examples the upstream revision is `9b4a2ac29c63ccb43fd51c5661f2f873ac2c39b8` (tag r186). The intake's local example runtime is 0.186.1. The new lab uses r185 to match the consuming world. [Three.js release](https://github.com/mrdoob/three.js/releases/tag/r186)

## Full-corpus follow-up

The original release pinned 21 intake IDs in sources.json. Three later case records draw on the [environment member fingerprints](../../Docs/Work/visual-survey/environments-evidence.tsv), [appearance source ledger](../../Docs/Work/visual-survey/appearance-sources.tsv), [interaction source ledger](../../Docs/Work/visual-survey/interaction-evidence.tsv) and the original estuary fixture. The wheel and rig studies use separate research inputs from the external corpus. The case library ships the original [estuary geometry and measurements](records/render-spatial-batches.md). Check the per-item source evidence when selecting upstream media.

## Ground and material studies

| Intake | Local source inspected | Technique and license scope |
| --- | --- | --- |
| T15 | [Three.js terrain example](https://github.com/mrdoob/three.js/blob/9b4a2ac29c63ccb43fd51c5661f2f873ac2c39b8/examples/webgl_geometry_terrain.html) | MIT code. Builds a single height grid and shades a procedural texture from neighbouring height samples. The browser view showed a continuous, fogged slope. |
| T03 | [THREE.Terrain material blending](https://github.com/IceCreamYou/THREE.Terrain/blob/8d0be9120fe994e48c59a6cef71e5e6b30718b84/src/materials.js) | MIT library. The blend material combines layers by height, slope or supplied GLSL. The scatter module accepts a distribution callback and slope filters. Demo JPEGs and vendored code have separate provenance and were excluded. |
| I11 | [Roamwright land](https://github.com/enestaylan/roamwright/blob/3774a9c8ebdfbee843d0bc082cb1ce51c0cfc974/examples/small-world-land.js) · [town](https://github.com/enestaylan/roamwright/blob/3774a9c8ebdfbee843d0bc082cb1ce51c0cfc974/examples/small-world-town.js) | MIT project code. The valley mesh samples `groundAt`. Town props and lamp placement query the same ground. The archive records individual Three.js, Baking Lab and FidelityFX notices in `licenses/`. |
| M04 | [Kenney Prototype Textures 1.0](https://kenney.nl/assets/prototype-textures) | CC0-1.0 texture pack. Verified the pack's License.txt and inspected the orange 1024 × 1024 diagonal calibration grid in `PNG/Orange/texture_05.png`. |
| M02 | [ambientCG Paving Stones 149](https://ambientcg.com/view?id=PavingStones149) · [publisher's asset license](https://docs.ambientcg.com/license/) | CC0-1.0 photographic surface. The inspected 1K JPG color and OpenGL normal maps are **1024 × 512**. The archive also contains DirectX normals, roughness, displacement and AO. Preserve the authored aspect and choose physical coverage from the scene. |

## Camera, style, light and submissions

| Intake | Local source inspected | Technique and license scope |
| --- | --- | --- |
| K02 / K10 | [OrbitControls example](https://github.com/mrdoob/three.js/blob/9b4a2ac29c63ccb43fd51c5661f2f873ac2c39b8/examples/misc_controls_orbit.html) · [multiple cameras](https://github.com/mrdoob/three.js/blob/9b4a2ac29c63ccb43fd51c5661f2f873ac2c39b8/examples/webgl_multiple_views.html) | MIT code with generated geometry. K02 allows orbit, pan and damping around a target. K10 defines three views, each with its own camera, viewport and scissor. The local run showed a large oblique and two small views of the same objects. |
| C01 / C02 | [Three.js toon material](https://github.com/mrdoob/three.js/blob/9b4a2ac29c63ccb43fd51c5661f2f873ac2c39b8/examples/webgl_materials_toon.html) · [three-anime-style adapter](https://github.com/xymeow/three-anime-style/blob/a451104310330afb0bb98e04c84503ec77248db1/src/material.ts) | C01 combines toon ramps and an OutlineEffect. Its code is MIT and the Gentilis font carries SIL OFL-1.1. C02's MIT adapter replaces materials on an existing hierarchy and its pass adds contours. Its Cesium Man GLB is CC BY 4.0 with separate trademark terms, Character Animated and Robot Expressive are CC0. See the archive's model credits. |
| L01 / L05 | [Selective UnrealBloomPass](https://github.com/mrdoob/three.js/blob/9b4a2ac29c63ccb43fd51c5661f2f873ac2c39b8/examples/webgl_postprocessing_unreal_bloom_selective.html) · [pmndrs BloomEffect](https://github.com/pmndrs/postprocessing/blob/a1f103559d15cf56cbcbb15d4373711b09418f3f/src/effects/BloomEffect.js) | L01 has MIT code and generated spheres. The selected spheres showed halos beside unselected spheres in the original page. L05's Zlib code uses luminance and mipmap blur. Manual media include CC BY 4.0 for lens dirt, Apache-2.0 for Material Design icons and several downloaded LUTs with unspecified rights. |
| F01 / F02 / F12 | [same-geometry instancing](https://github.com/mrdoob/three.js/blob/9b4a2ac29c63ccb43fd51c5661f2f873ac2c39b8/examples/webgl_instancing_performance.html) · [multi-geometry batches](https://github.com/mrdoob/three.js/blob/9b4a2ac29c63ccb43fd51c5661f2f873ac2c39b8/examples/webgl_mesh_batch.html) · [Flower credits](https://github.com/mrdoob/three.js/blob/9b4a2ac29c63ccb43fd51c5661f2f873ac2c39b8/examples/models/gltf/Flower/README.md) | MIT example code. F01's Suzanne JSON has no individual license statement in the item. Its default browser run displayed 1 GPU draw call for 1,000 submitted instances. F02 generated cones, boxes and spheres in a 256-instance batch. F12 samples a surface and batches stem and blossom separately. The actual Flower README credits Kenney (CC0-1.0) and Don McCurdy's changes. |

## Companion sources

| Intake | Pinned study | Rights and actual inputs |
| --- | --- | --- |
| B01 / B02 | [Kenney Fantasy Town Kit 2.0](https://kenney.nl/assets/fantasy-town-kit) · [Quaternius Medieval Village MegaKit Standard](https://quaternius.itch.io/medieval-village-megakit) | Both item licenses grant CC0-1.0. The Kenney square-wide wall GLB references an external colormap. The selected Quaternius glTF references one BIN and nine images. The manifest fingerprints both original archives and the exact wall entries. |
| A01 / A02 | [Quaternius Universal Animation Library Standard](https://quaternius.itch.io/universal-animation-library) · [KayKit Character Animations Free 1.1](https://kaylousberg.itch.io/kaykit-character-animations) | Both archive notices declare CC0-1.0 for the supplied assets. The paired Quaternius in-place and root-motion members and KayKit Medium MovementBasic member were read directly from their fingerprinted ZIPs. |
| A09 / A10 / A12 | [grouped keys](https://github.com/mrdoob/three.js/blob/9b4a2ac29c63ccb43fd51c5661f2f873ac2c39b8/examples/misc_animation_groups.html) · [single-mesh keys](https://github.com/mrdoob/three.js/blob/9b4a2ac29c63ccb43fd51c5661f2f873ac2c39b8/examples/misc_animation_keys.html) · [RobotExpressive credits](https://github.com/mrdoob/three.js/blob/9b4a2ac29c63ccb43fd51c5661f2f873ac2c39b8/examples/models/gltf/RobotExpressive/README.md) | MIT example code. A09/A10 use procedural meshes. In A12 the RobotExpressive GLB by Quaternius is CC0-1.0 with conversion and morph work by Don McCurdy. The original press uses its own geometry and keyframes. |

## Trial evidence and source replay

The owner supplied 20 MiniMax studies. Task 01's roof-on reverse frame showed the open door. Task 16 recorded a matched night pair. Task 17 compared static shadow refresh costs. Task 18 reported unreadable edge-on sign faces on the east approach. Task 20's saved join report and images motivated the terrain case. These are observations of the returned work. The lab measurements come from a separate fresh browser run. The [fingerprints](sources.json) identify the exact local review records and selected original frames.

For a local audit, run the following from this library and point the last argument at the returned `Gamedevelop/test` directory. The source checks have no role in the standalone browser or search commands.

```sh
python3 audit_sources.py /path/to/Assets.tsv /path/to/Downloads/Assets --trials /path/to/Gamedevelop/test
```
