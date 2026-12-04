# Worked example · Tide station

The station is a small coastal building with an open door, wall-mounted tide gauge, standing-seam roof, and chart desk. The original example is static and uses Three.js r185. Its silhouette should read at a 1.62 m eye height. The doorway, threshold, stair contacts, window depth, and furniture should read at close range.

## Preview

Install the pinned packages and start the preview from the example directory with Node.js and Python 3 available. [Example directory](../assets/tide-station/)

```sh
npm ci --ignore-scripts
npm run preview
```

Open the preview at `http://127.0.0.1:8427/`. Choose a pose and light from the controls. Drag to orbit the outside views and scroll to zoom. The approach and interior views use fixed positions. `?view=section` opens the roof and east wall, `?view=exploded` offsets the actual modules, and `?view=map` places two instances of the same factory. `?view=map-approach` looks from the dock using a camera transformed with the rotated station. `?view=interior` and `?view=reverse` keep the roof and walls assembled and place the camera 1.62 m above the finished floor.

With Chrome installed, run the screenshot job from the same directory.

```sh
capture_dir="$(mktemp -d "${TMPDIR:-/tmp}/tide-station-review.XXXXXX")"
CAPTURE_CHANNEL=chrome npm run capture -- "$capture_dir"
```

With Playwright Chromium installed, omit `CAPTURE_CHANNEL`. Choose another port with `npm run preview -- --port 8431` and set `CAPTURE_BASE_URL` to its address including `?capture=1` to hide the controls in captures. Set `CAPTURE_HEADED=1` when the headless context cannot render the model. The job captures 16 frames at 1280×720, including a same-camera comparison for instancing and a separate pair for bloom. The command prints the path of the completed `report.json`. [Capture job](../assets/tide-station/views.json)

## Reuse the asset

`createTideStation()` returns the assembly root, `parts`, `panels`, the finished `floorY`, lamp sockets under the model, and an idempotent `dispose()`. It owns the materials, textures, geometries and instance buffers it creates. The anchor is the center of the 4.8 × 3.65 m main floor footprint at foundation bottom. +Y is up and +Z faces the stairs. Keep the stair projection in mind when placing the root. The factory is browser-side because the signs render into canvas textures. [Model source](../assets/tide-station/model.js)

Use `createQuay` and `arrange` as an example of placement and temporary presentation poses. `framePerspective` fits the bounding corners with camera-depth compensation. `light` and `requestDraw` show a neutral look, static shadow invalidation and a night pass toggle at a fixed camera. These functions sit in the preview, leaving the model factory usable in another scene. [Preview source](../assets/tide-station/preview.js), [Camera fitter](../assets/tide-station/camera.js)

## Observed iteration

- The isolated model looked grounded. The map view exposed the lower step beyond the quay edge and the studio ground hiding the water. Repositioning the root, extending the landing to meet the top stair, and lowering the ground for the map restored visible contact and water clearance. [Map before](../assets/tide-station/evidence/map-before.png), [Map after](../assets/tide-station/evidence/map.png), [Dock approach at eye height](../assets/tide-station/evidence/map-approach.png)
- The interior cameras revealed a bright line through the floorboard seams and large dark walls. A continuous subfloor closed the seams, and pine paneling gave the room a readable value range. The final desk and reverse cameras stand on clear floor and show the threshold and hanging sample line with the roof and walls assembled. The open section shows the same fittings. [Desk](../assets/tide-station/evidence/interior.png), [Reverse view](../assets/tide-station/evidence/interior-reverse.png), [Section](../assets/tide-station/evidence/section.png), [Exploded modules](../assets/tide-station/evidence/exploded.png)
- The first neutral render still showed green cladding because instance colors multiplied the override material. The final clay view detaches those color buffers for diagnosis, hides glazing, and restores both on return. The underside shows the stone base, stair junction and gauge mounts. The side view shows the shoulders of the gauge body turned from a radius–height profile. [Underside clay](../assets/tide-station/evidence/underside-clay.png), [Gauge side](../assets/tide-station/evidence/gauge-side.png)
- The first bloom drowned the lamp cage and reached into the doorway. The final light preset uses a smaller halo, less intense emission, and retains readable door trim. Compare the final night images at the same camera and exposure. [Early bloom](../assets/tide-station/evidence/night-before.png), [Final with bloom](../assets/tide-station/evidence/night-bloom.png), [Final without bloom](../assets/tide-station/evidence/night-no-bloom.png)

## Measured rendering work

Run the capture job above and compare `observed.calls`, `observed.triangles`, and `observed.shadowRefresh` in `report.json` for `hero`, `hero-expanded`, `night-no-bloom`, and `night-bloom`. The `batching=expanded` query renders each board from the same geometry, dimensions, placement, and tint data as the instanced path. Chrome 158 on the development Mac captured all 16 frames at 1280×720 and DPR 1. The counts include the first frame's shadow-map refresh. The day triangle counts stayed equal, and inspection found matching surfaces, with small antialiasing differences along edges.

| Configuration | Draw calls | Submitted triangles |
| --- | ---: | ---: |
| Day, batches expanded | 541 | 24,350 |
| Day, instanced within each part | 229 | 24,350 |
| Night, bloom disabled | 230 | 24,351 |
| Night, bloom enabled | 243 | 24,364 |

The browser checks also exercised orbit, resizing to 460×780, restoring the assembled pose after section and map views, and switching clay and bloom without losing the orbit pose. Frame timing on a target game or device remains a separate measurement. [Day overview](../assets/tide-station/evidence/hero.png)
