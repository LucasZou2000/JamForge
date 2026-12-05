# Browser sweep of locally supplied Three.js pages

The local collection contains 63 straight-to-browser example pages across 61 IDs. We tried every entry matching `source/examples/*.html` using the provided r186 runtime, candidate-specific assets and a 480 × 300 desktop browser. All 63 yielded a screenshot after bounded retries. 56 pages across 56 IDs also produced verifiable WebGL draws, WebGPU submissions or rendered CSS 3D objects. Of those 56, 43 loaded without a missing file or external request, ten lacked only a stylesheet, and three had missing scene assets. Seven pages showed no scene signal. Two of these have separate packaged offline companions that did draw. These counts describe this browser subset of the corpus.

[Per-page source and screenshot digests, diagnostics and environment](browser-runs.json) · [Executable harness](tools/browser-sweep.mjs)

## What the frames showed

- The unmodified F06 CDN page stopped at its caption, while the supplied offline form showed its colored, repeated geometry. L15's offline form showed the colored moving spheres. Its CDN form displayed the headings. Both forms keep their own source hashes.
- A04 and F15 retained a caption against a black background. Missing inputs include Xbot and the environment map respectively. M05 submitted work but its image was dark and lacked the cubemap. K08 drew stars without the five planet maps. V01 showed sky and reflected light while its water-normal texture returned 404. Counting calls alone would overstate the visual result.
- The R02 view showed the delivered multilevel Little Tokyo asset. The independent target-and-orbit examples K02, K04 and K06 rendered similar geometric markers. K10 placed an oblique view beside two aligned cameras. K15 displayed 118 CSS 3D elements and needs a DOM-based observation. X11's desktop room displayed a VR-unavailable control, so headset teleport remains untested.
- Switching on the explicit WebGPU adapter produced queue submissions for V05 and F08. The small default captures were mostly covered by the inspector, so they establish backend execution; the default frame alone cannot establish particle readability. In the separate SWEEP_CANVAS=1 diagnostic we moved the pointer and isolated the canvas. V05 showed blue connections and 1,028 nonblack pixels. F08 produced only 65 nonwhite pixels out of 144,000, all channels at least 252. Its reference effect remained visually inconclusive on this backend. F02 uses the WEBGL_multi_draw extension; the separate counter hook captured its work. A zero on the ordinary GL methods alone would miss that path. V06 and L01 received longer navigational or screenshot timeouts on retry. Raw sources and media were kept in the external collection.

## Reproduce

Install Playwright from the scene's lockfile and set PLAYWRIGHT_MODULE to its installed index.mjs. Set CHROME_PATH to Chrome or Chromium. From the repo root run the command below. Pass candidate IDs after NEW_DIRECTORY to select a subset. SWEEP_WEBGPU=1 opts into the software WebGPU adapter used for V05 and F08. Local HTTP is bound to loopback; off-origin requests are recorded and suppressed so missing inputs remain visible. The timings of this short visit are unrelated to comparative GPU benchmarks.

```sh
node Docs/Work/visual-survey/tools/browser-sweep.mjs Docs/Work/visual-asset-scouting/Assets.tsv /path/to/Assets NEW_DIRECTORY
```

The raw PNGs and individual run reports are under `/Users/lucas/Downloads/JamForge-Visual-20261205/upstream-*`. Contact sheets of the original page images stay there. The machine was an Apple M2 running Chrome 158. Some code-only, archived, non-Three and upstream-reference candidates require different checks. See the [three track reports](Index.md) for their source and runtime evidence.

| ID | Supplied entry | Observed backend signal | Incomplete input or capability |
| --- | --- | --- | --- |
| P16 | `webgl_geometry_extrude_shapes.html` | WebGL draw | — |
| T05 | `webgl_interactive_voxelpainter.html` | WebGL draw | — |
| T15 | `webgl_geometry_terrain.html` | WebGL draw | — |
| M05 | `webgl_materials_physical_clearcoat.html` | WebGL draw | six missing Pisa HDR faces |
| C01 | `webgl_materials_toon.html` | WebGL draw | — |
| R02 | `webgl_animation_keyframes.html` | WebGL draw | — |
| A04 | `webgl_animation_skinning_additive_blending.html` | No scene signal | models/gltf/Xbot.glb |
| A09 | `misc_animation_groups.html` | WebGL draw | — |
| A10 | `misc_animation_keys.html` | WebGL draw | — |
| A11 | `webgl_morphtargets.html` | WebGL draw | — |
| A12 | `webgl_animation_skinning_morph.html` | WebGL draw | — |
| L01 | `webgl_postprocessing_unreal_bloom_selective.html` | WebGL draw | — |
| L02 | `webgl_shadowmap_csm.html` | WebGL draw | — |
| L03 | `webgl_postprocessing_gtao.html` | WebGL draw | — |
| L04 | `webgl_postprocessing_dof.html` | WebGL draw | — |
| L06 | `webgl_lights_rectarealight.html` | WebGL draw | — |
| L07 | `webgl_shadowmap_vsm.html` | WebGL draw | — |
| L08 | `webgl_shadowmap_pcss.html` | WebGL draw | — |
| L09 | `webgl_shadowmap_pointlight.html` | WebGL draw | — |
| L10 | `webgl_postprocessing_sobel.html` | WebGL draw | — |
| L11 | `webgl_postprocessing_fxaa.html` | WebGL draw | — |
| L12 | `webgl_lights_sunlight.html` | WebGL draw | — |
| L13 | `webgpu_postprocessing_ca.html` | WebGL draw | example.css |
| L15 | `webgpu_postprocessing_ssgi_ballpool-offline.html` | WebGL draw | example.css |
| L15 | `webgpu_postprocessing_ssgi_ballpool.html` | No scene signal | example.css, bounce.js (external) |
| V01 | `webgl_shaders_ocean.html` | WebGL draw | textures/waternormals.jpg |
| V02 | `webgl_gpgpu_water.html` | No scene signal | textures/equirectangular/blouberg_sunrise_2_1k.hdr, models/gltf/duck.glb |
| V05 | `webgpu_tsl_vfx_linkedparticles.html` | WebGPU submission | example.css |
| V06 | `webgpu_compute_particles_snow.html` | WebGL draw | example.css |
| V07 | `webgpu_tsl_galaxy.html` | WebGL draw | example.css |
| V08 | `webgl_points_waves.html` | WebGL draw | — |
| V09 | `webgpu_tsl_raging_sea.html` | WebGL draw | example.css |
| V10 | `webgl_postprocessing_afterimage.html` | WebGL draw | — |
| V11 | `webgpu_postprocessing_radial_blur.html` | WebGL draw | example.css |
| V15 | `webgpu_tsl_vfx_flames.html` | WebGL draw | example.css |
| K02 | `misc_controls_orbit.html` | WebGL draw | — |
| K04 | `misc_controls_trackball.html` | WebGL draw | — |
| K05 | `webgl_camera.html` | WebGL draw | — |
| K06 | `misc_controls_map.html` | WebGL draw | — |
| K07 | `misc_controls_arcball.html` | No scene signal | models/obj/cerberus/Cerberus.obj |
| K08 | `misc_controls_fly.html` | WebGL draw | five missing Earth, Moon and cloud maps |
| K09 | `webgl_camera_array.html` | WebGL draw | — |
| K10 | `webgl_multiple_views.html` | WebGL draw | — |
| K11 | `webgl_camera_logarithmicdepthbuffer.html` | WebGL draw | — |
| K14 | `webgl_camera_cinematic.html` | WebGL draw | — |
| K15 | `css3d_periodictable.html` | CSS 3D | — |
| X01 | `games_fps.html` | WebGL draw | — |
| X02 | `misc_controls_pointerlock.html` | WebGL draw | — |
| X11 | `webxr_vr_teleport.html` | WebGL draw | XR session unavailable on desktop |
| F01 | `webgl_instancing_performance.html` | WebGL draw | — |
| F02 | `webgl_mesh_batch.html` | WebGL draw | — |
| F03 | `webgl_lod.html` | WebGL draw | — |
| F06 | `webgl_batch_lod_bvh-offline.html` | WebGL draw | — |
| F06 | `webgl_batch_lod_bvh.html` | No scene signal | index.module.js (external), webgl.js (external), index.js (external) |
| F07 | `webgpu_occlusion.html` | WebGL draw | example.css |
| F08 | `webgpu_compute_points.html` | WebGPU submission | example.css |
| F09 | `webgl_buffergeometry_points_interleaved.html` | WebGL draw | — |
| F10 | `webgl_instancing_raycast.html` | WebGL draw | — |
| F11 | `webgl_texture3d_partialupdate.html` | WebGL draw | — |
| F12 | `webgl_instancing_scatter.html` | WebGL draw | — |
| F13 | `webgl_loader_gltf_progressive_lod.html` | No scene signal | gltf-progressive.min.js (external) |
| F14 | `webgl_loader_texture_ktx2.html` | WebGL draw | — |
| F15 | `webgl_loader_gltf_instancing.html` | No scene signal | textures/equirectangular/royal_esplanade_2k.hdr.jpg |
