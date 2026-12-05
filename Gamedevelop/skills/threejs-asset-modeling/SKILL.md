---
name: threejs-asset-modeling
description: Build and refine editable Three.js models such as props, buildings, interiors, and dioramas. Use for procedural sculpting, modular assembly, or multi-angle browser review of an asset's geometry, materials, and lighting.
---

# Three.js Asset Modeling

Work from the asset brief, its reference images, and the consuming scene's axes, units, camera, and style. Identify the silhouette cues, contact surfaces, openings, and nearest expected viewing distance before choosing geometry. Keep the modeling source editable.

## Model, view, and revise

1. Block out the silhouette and negative spaces. Check the primary masses at intended screen size, then add structural transitions and a few details that explain the material or function. Sculpt by changing section profiles, thickness, bevels, and junctions in the source. Read [Form and assembly](references/form-and-assembly.md) for geometry choices.
2. Give a compound asset one placement root and named local parts. A building with a modeled interior typically has a foundation or floor, wall panels, roof, and furnishings. Set an origin and forward axis, align mating dimensions from shared measurements, and retain the parts for isolated review. When the brief calls for a family of assets, build two variants from the same mating dimensions. Choose the smallest parts that change independently, then share their geometry or materials across placements. Specify what the game can attach, where a person can pass, and which owner releases each shared resource. Mount a translated and turned example in the map and check its ground contact and approach. Read the [placement and reuse checks](references/form-and-assembly.md#check-a-kit-in-use) when producing a kit.
3. Render the actual asset in a browser and inspect the screenshot pixels. Pick independent poses that cover the surfaces and seams at risk, including the opposite side of the hero shot. Use high, low, and feature close-ups where they expose different geometry. For inhabited rooms, look both into and out from the room with the shell assembled, then open or isolate the shell for an additional check. Read [Browser review](references/browser-review.md) for view selection and capture.
4. Link a visible symptom to a source change. For a dark gap, test neutral light and inspect adjacent surfaces at a grazing angle. For glare or sorting, hold the camera fixed and toggle the suspected effect. Rerender the affected view and an adjacent view after the edit. Record what the pixels actually show and identify any required view still awaiting a render.
5. Tune the finished look from a readable light and material baseline. When diagnosing slowness, measure a representative interactive view and isolate geometry, shadows, drawing-buffer size, and postprocessing one change at a time. Read [Lighting and performance](references/lighting-and-performance.md).

## Examples

- For an editable building with a true doorway, viewable interior, separate roof, map placement, and day/clay/night modes, run the [tide station](references/tide-station.md). The example links to the source, camera fitter, and reproducible capture job.
- When the JamForge sample corpus is available, choose a relevant precedent for curved cross-sections, subject-local camera poses, or night lighting. Use the [corpus notes](references/corpus-notes.md).
