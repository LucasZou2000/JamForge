# Hanashio Tea Garden

The soft painted finish is archived at source revision `5ec3669`. To replay it from the exported viewer, open `Hanashio.html?look=paper`. With the development server running, open [the paper finish](http://127.0.0.1:8193/?look=paper). The reviewed HTML has SHA-256 `1c97ca3c69e415240a38974ad81a507b9aa1708cd7ed2c23d62e75d3d179e5e0`. New production assets use the sunny finish. [Archived measurements](evidence/measurements.json) · [Sunny harbor assets](../../visual-cases/styles/japanese-sunny/Index.md)

A small coastal tea garden tests whether a Japanese illustrated look holds together when a visitor moves from a miniature overview to the tea counter, bridge and dango cart. The cart was authored from the shared family profile as a second asset. All art is original to this example. The blossom masks are drawn at runtime. The scene requires WebGL 2.

## Open the viewer

Open the exported `Hanashio.html` directly in a browser. Drag to orbit and scroll or pinch to zoom. The four camera buttons reset the viewpoint. Pause the animation to compare the same petals, water and koi. Select either finish and enable the center split to see the original on the left. To build the viewer from this source folder, run:

```sh
npm ci
npm run offline -- Hanashio.html
```

For development, `npm start` serves this folder on port 8193. To recreate the review, install the Playwright Chromium browser or set `CHROME_PATH` to a Chromium executable, then run `npm run review -- Hanashio.html frames`. Supply a new output directory. The review opens the exported file with network access disabled.

## What to inspect

| Camera | What it reveals |
| --- | --- |
| Island | Follow the dock, veranda and red bridge across the island. The cherry silhouette has openings between the flowering branches. The tree shadows and hip of the roof retain their shapes in both finishes. |
| Veranda | Compare the blue-green roof seams, dark cedar, blossoms on the curtain, and objects behind the counter. The paper finish lifts the shadow color and deposits pigment at shallow material boundaries. |
| Bridge | Watch the reflected posts, interrupted foam at the bank, and the still water between the bright marks. The bank mask samples the same surface function that produced the terrain. |
| Cart | The three-color skewer stands against the sea. This close camera was moved after a pine branch covered the sign and nearest wheel in the assembled scene. |

The raw view includes the authored materials, daylight, shadow, water reflection and display transform. The sunny finish adds a restrained cool line and preserves the dark joinery. The paper finish gives those joints a softer violet shadow, a warmer paper white and visible grain. The same linear color and depth feed both sides of the live split. The water uses a planar reflection with a 512-pixel target. The reflected image updates on camera changes and at four animation intervals per second. The surface ripples animate each frame.

The [comparison sheet](evidence/comparison.jpg) shows the same fixed frame in all three looks. The [measurements](evidence/measurements.json) record comparison errors for each camera in an offline Chromium software renderer. The [review script](review.mjs) also checks orbit input, playback and the narrow touch layout. Across four cameras and both finishes, each half matched its standalone frame on every RGB channel. These runs establish visual and input behavior on this fixture. Target-device frame rate and transfer to a separately lit level still need to be measured.
