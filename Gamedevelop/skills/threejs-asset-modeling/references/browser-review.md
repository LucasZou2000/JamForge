# Browser review for 3D assets

## Choose poses by what they reveal

| Pose | Questions to answer in the actual image |
| --- | --- |
| Front, side, three-quarter | Are proportions, depth changes, negative spaces and the identifying shapes legible at the intended zoom? |
| Rear and opposite corner | Do trim, edges, and materials carry around the object? Are bare backs or flipped faces visible? |
| High, low, underside | Do roof caps, footings, underside supports, wheel/wing joints, and contact seams close? For the underside of an isolated asset, move the preview ground out of the line of sight. Check actual grounding with it restored. |
| Gameplay approach and nearest reachable view | Does the placed object fit the scene? Are openings and controls legible at walking distance? |
| Room eye height and reverse sightline | Are thresholds, room-facing trim, visible undersides, furniture contacts, and the sightline back outside coherent? |
| Section, isolated part, or exploded view | Can you see the exact seam or fitting after the shell opens? A remaining beam or fascia may still block it. Adjust the camera or isolate the part. |
| Diagnostic close-up | Can you identify a gap, overlap, reversed face, depth flicker, shading seam, or transparency issue? |

Choose the subset relevant to the asset. Record scene landmarks and view directions, since two attractive three-quarter shots can cover the same geometry. Specific interiors and seams deserve their own applied camera position, target, FOV, and near plane. Place room eye views over usable floor away from furnishings and measure eye height from the actual walking surface. For controlled sweeps start each pose from its own camera transform. With existing pages that expose orbit controls, reset or reload between runs or start from a known preset. Inspect the resulting framing because orbit clamps, damping and zoom limits affect the final pose.

## Render and capture

1. Run the project's normal build/dev entry or serve its static modules over HTTP. For a local preview, bind a loopback listener and serve the directory needed for the project. Respect its chosen Three.js revision and keep its addons on the same revision. If listener binding or browser launch fails, recover with the local development and browser surfaces available in that environment. If the page loads blank, inspect the console, missing requests, and WebGL context before judging the artwork.
2. Open the rendered URL in the available browser. In Codex with the in-app browser, use the available browser tool for navigation, the scene's view controls or drag/orbit, and screenshots. Look at the pixels with the visual tool. A DOM tree can establish control state, viewport and readiness. The screenshot establishes what the model looks like. Use a working headed browser when headless WebGL fails.
3. For a repeatable preview, set a stable viewport, device scale, light, seed, and scene time. Fit the rendered subject while leaving ambient props and ground out of the single-asset bounds. Update transforms before measuring. For perspective, project the bounds corners using vertical and horizontal FOV, including each corner's camera depth. For elongated objects inspect the actual frame because an AABB can include large empty corners. Keep interior and game-camera views explicit.
4. Expose a visible canvas or container with a ready attribute set after required assets, current pose, and a complete render. Reset it when switching pose. If the viewer interpolates cameras, wait for settling or expose deterministic capture poses. On-demand scenes can draw once after applying a view, then queue redraws on control and resize events. Keep screenshot automation outside the shipping game loop.
5. Capture and inspect each selected view at full size or with targeted crops. Compare before/after at the same camera and exposure. Use a neutral material pass to expose the geometry, and toggle back for material, glass, and lighting checks. An instance color or a transparent pane can survive a naïve clay override, so verify the diagnostic really isolates shape.

For a repeatable URL-driven sweep, give each pose an independent query and set the canvas's ready marker after rendering. Adapt this `views.json` to the project's URL, pose names and data attributes.

```json
{
  "url": "http://127.0.0.1:8000/",
  "readySelector": "canvas[data-ready='true']",
  "views": [
    { "name": "front", "query": { "view": "front" }, "expect": { "view": "front" } },
    { "name": "rear", "query": { "view": "rear" }, "expect": { "view": "rear" } }
  ]
}
```

Start the preview, then run `node /path/to/threejs-asset-modeling/scripts/capture.mjs views.json NEW_OUTPUT_DIRECTORY` from a package with Playwright and its Chromium installed. Set `CAPTURE_CHANNEL=chrome` to use installed Chrome. The [capture helper](../scripts/capture.mjs) opens a fresh page per view, checks the selector and expected dataset values, and writes one PNG per view and a JSON report. Open the images and judge the surfaces.

Record evidence as *view → visible symptom → source edit → repeat view and result*. When a screenshot is blank, cropped, stuck during a camera move, or too far away to see the claimed feature, recover the capture and keep the result open until visible.
