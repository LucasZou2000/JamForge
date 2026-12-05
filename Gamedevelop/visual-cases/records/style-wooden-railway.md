# Leave room to play in a toy railway

Lusion's Choo-Choo World lets players lay wooden track, run the train and share a layout. In the supplied layout, a small station anchors the middle distance. The colourful track reads across an open grass field. Rounded hills and paired waterfalls frame the horizon. The site's track buttons repeat the shapes of the pieces they place. [Shared layout](https://choochooworld.com/?DATA=DFFBHFIJB/0/D) · [Lusion project page](https://lusion.co/projects/choo_choo_world/)

The artist, Pauline Stichelbaut, shows the working prototype, first sketch, sculpt, reduced meshes and baked textures in sequence. She reserved the centre for construction in the sketch. Ground and static scenery were prepared separately, hidden geometry was removed, and day and night lighting was baked. These decisions carry the softness of the sculpt into the game lighting. [Artist's production breakdown](https://medium.com/@PaulineStich/case-study-choo-choo-world-1e8a81eb8d5b)

For a Sunny Harbor example, leave the walk from the gate to the pier readable at the player's camera height. Use the roof and tree canopies to frame it, and place smaller flower and rope shapes near the edges. A follow-up test could keep the camera and palette fixed and move those shapes between the path and its edges. Use the official instancing comparison to study the cost of repeated scenery separately. [Runnable Three.js comparison](https://threejs.org/examples/webgl_instancing_performance.html) · [Example source](https://github.com/mrdoob/three.js/blob/dev/examples/webgl_instancing_performance.html)

## Browser observation

Two fresh Chrome sessions on an Apple M2 took 12.1 s and 20.6 s from navigation until the Start button accepted a click. These times include the preload UI. By the end of each sample, the browser had transferred 8.2 MB from the site across 319–321 requests. The music and cricket audio accounted for about 2.6 MB.

After dismissing the guide and starting the train, the 95th percentile interval between animation callbacks with a WebGL draw was 16.7 ms during a three-second camera drag in both sessions. The CSS viewport was 1280 × 800. The drawing buffers were 1280 × 800 and 1920 × 1200. Startup was the conspicuous delay on this machine. The samples cover this shared track and camera movement. [Frame intervals, transfers and test conditions](../evidence/wooden-railway-browser.json)
