# Japanese cartoon character, interface and lighting references

These notes accompany the [sunny harbor collection](Index.md). Each entry identifies what was inspected and a design decision that can be tried with original assets.

## Two valleys, two different lessons

**Number Five Over the Valley.** In the live flight, a red biplane and a patchwork cat retain a strong profile against groups of pink, orange and green trees. Distant mountains are pale blue and lavender. After the control hint fades, a bell counter and clock occupy a small corner, leaving the route open. In a keyboard replay, changing camera and flying forward advanced the displayed count from 0 to 1 of 26. The delivered shader code paints coat patches in the cat's local coordinates and treats shore foam, wheel wakes and roof ribs separately. For a courier, try one readable back silhouette, an accent that survives a turn and a destination that stays visible beyond it. Nyxera publicly credited an early-access MiniMax M4 run. The original prompt, iteration history and asset provenance are unverified. [Live game](https://cat-over-the-valley.vercel.app/) · [Delivered renderer](https://cat-over-the-valley.vercel.app/game.js) · [Creator's account](https://x.com/Nyxera0x/status/2128490792872292373)

**Painted Valley.** This repository presents a walking, cloaked traveler. Its meadow drops fine marks with distance, its far terrain uses painted layers and its character receives borders derived from part IDs. The final pass tests occlusion to preserve the edge of grass crossing the figure. This gives three useful controls for a batch of assets: decide which details survive at gameplay scale, choose lit and shaded colors together, and check that outlines respect other objects. The repository has its own entry point. Its relationship to the cat flight game's production is unverified. [Author's overview at the inspected revision](https://github.com/lucienlmy/painted-valley/tree/e523a37e6c86df433a960a46702b09776e73a0e2) · [Frame shader](https://github.com/lucienlmy/painted-valley/blob/e523a37e6c86df433a960a46702b09776e73a0e2/src/lib/frame.js)

## Interfaces with a vocabulary

- **The Wind Waker HD.** The main-screen diagram places assigned items beside their input glyphs, shows an action verb for the current context and reserves an icon for unread bottles. Test a courier interface by walking to a quest giver and then a drop. The same key can acquire a new verb in the same location. [Nintendo manual, Main Screen](https://www.nintendo.com/eu/media/downloads/games_8/emanuals/wii_u_6/thelegendofzelda_windwaker_hd/ElectronicManual_WiiU_TLOZWWHD_EN.pdf#page=12)
- **Ōkami.** Sun symbols communicate remaining health and ink vessels measure brush use. Their shapes carry both fiction and state. A Tidewatch seal, stamp impression or folded letter can do this work when its changing fill or mark really conveys information. Check empty, partly used and unavailable states at actual HUD size. [Capcom manual, Game Screen](https://static.capcom.com/okami/manuals/Wii_Okami_Manual.pdf#page=8)
- **Kitsune: The Journey of Adashino.** Rias's official key art holds most of the island in darkness. A green reflection, an amber gate and the brightest pink tower lead the eye upward. The Steam description ties light to exploring and opening routes. For a daylight harbor, test the same hierarchy with a warm mailbox and an open foreground. This observation comes from official promotional art and the store description. [Developer site](https://www.foxandfrog.net/) · [Steam listing](https://store.steampowered.com/app/2065580/Kitsune_The_Journey_of_Adashino/)

## Shape, paint and motion

The timestamps below come from the authors' public chapters and descriptions.

| Source | What to open | Transfer to a character batch |
| --- | --- | --- |
| Natsumori Katsu's face lesson | Front of face 02:12, back of head and neck 10:39, face UVs 32:38, face paint 40:20, blink 48:18. [Original](https://www.youtube.com/watch?v=uUqQw6VpFP8) · [Chinese-subtitled edition](https://www.bilibili.com/video/BV1zk4y1u7cK/) | Keep the nose, jaw and forehead profile in geometry. Inspect the eye opening both open and shut. Use the UV layout for cheek color or another mark that stays on the skin. |
| Natsumori Katsu's hair lesson | Curve cross-section around 13:47, fringe 18:49, side locks 21:50, back 25:04, hair paint 52:51. [Original](https://www.youtube.com/watch?v=Ng8FbOHvsLQ) | Author a few directional locks around the skull. Vary width, taper and gaps where they change the head outline. Check the back view with the collar and satchel present. |
| Markus Art's low-poly series | The supplied first part builds torso, legs and arms before the head at 15:40. The author's description links the separate [UV](https://www.youtube.com/watch?v=3u8mvytyCT4) and [texture-painting lessons](https://www.youtube.com/watch?v=YrW_Q_12HUY). [Body and head](https://www.youtube.com/watch?v=PIi6-5Kg2SU) | Retain edges needed by bending joints or an exposed silhouette. Try an atlas for flat insignia or cloth decoration, then inspect the moving character for blur and seams. |
| Nauval Studio's Charlotte | Public making-of of an original Blender character. The description points separately to the full real-time process and model. [Making-of](https://www.youtube.com/watch?v=jNsmrnphvbI) | Use it as a finished-character comparison for proportions and costume grouping. The public description does not establish a specific shader, bone layout or transition technique. |

For a clip-based rig, Three.js supports blending outgoing and incoming weights over an interval. An interrupted one-shot has different semantics from a naturally completed action. Test a planted step, an interrupted cast and the first recovery pose in sequence. [Three.js AnimationAction](https://threejs.org/docs/pages/AnimationAction.html)

## Which distance field?

A signed distance field for a flat emblem stores distance to the nearest shape boundary, with the sign identifying the side. The edge can be reconstructed at different display sizes. MSDF uses several channels to preserve sharp corners. Sample those channels as linear data. Compare an ordinary vector or raster icon at the actual display sizes before adding an atlas renderer. [msdfgen author documentation](https://github.com/Chlumsky/msdfgen)

For an anime face, a common runtime texture stores the **light angle at which a texel changes between lit and shadow**. Hi-Fi RUSH's artists retouched angle-specific face masks and blended their boundaries during the bake. The shader compares the texture against horizontal light direction in head-bone space and flips the map for the opposite side. This controls cheek and nose-shadow shapes when normals alone produce distracting fragments. Test a turning head under a stationary light, front and rear lighting, and camera distances at which the eye is still legible. The mask changes shading while silhouette and deformation still depend on the mesh. [Hi-Fi RUSH rendering team, face shadow slides](https://media.gdcvault.com/gdc2024/Slides/GDC%2Bslide%2Bpresentations/Tanaka_Kosuke_3D_Toon_Rendering.pdf#page=124) · [Anime Shading Plus author's bake workflow](https://erichu33.github.io/ASPDocs/en/articles/face-shadow-map-creation-and-baking-workflow.html)

## Open implementations to study

GitHub star counts were read on 2026-12-05. The examples address different parts of production.

| Project | Focus for inspection |
| --- | --- |
| [NiloCat URP toon example](https://github.com/ColinLeung-NiloCat/UnityURPToonLitShaderExample) · 7,891 stars | In the [lighting function](https://github.com/ColinLeung-NiloCat/UnityURPToonLitShaderExample/blob/master/SimpleURPToonLitOutlineExample_LightingEquation.hlsl), a controllable midpoint and transition width act on the surface-normal/light dot product. Use that as a low-cost comparison for any face mask. |
| [msdfgen](https://github.com/Chlumsky/msdfgen) · 4,979 stars | The shader example reconstructs the edge with the median of three channels and a pixel-range estimate. Compare a square stamp corner, curved lettering and reverse contrast on the same atlas. |
| [pixiv three-vrm](https://github.com/pixiv/three-vrm) · 2,331 stars | The Three.js ecosystem exposes MToon separately from avatar loading. The [MToon specification](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_materials_mtoon-1.0/README.md) distinguishes shade color, shading shift, transition hardness and outline width. A shared character palette can expose those few controls across several outfits. |
