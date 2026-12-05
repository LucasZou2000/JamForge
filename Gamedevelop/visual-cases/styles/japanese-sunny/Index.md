# Japanese sunny cartoon · Harbor street

The Tidewatch harbor uses indigo cloth and teal roof tile against warm cedar. Coral-red objects guide the walk from the fish stall to the postal box, while pale gold appears on fabric edges, brass and lantern panes. The street gained six assets in this pass. Compare their silhouettes at a standing player's distance, then orbit close enough to read the catch, the painted sail and the shapes of the flowers. The earlier soft painted finish remains available in the [Hanashio garden comparison](../../records/render-coastal-garden-looks.md).

| Market | Street fixtures | Planting |
| --- | --- | --- |
| ![Indigo fish stall](evidence/stall.jpg) | ![Coral pillar mailbox](evidence/post.jpg) | ![Mikan tree](evidence/mikan.jpg) |
| ![Crate of fish and ice](evidence/crate.jpg) | ![Cedar harbor lantern](evidence/lantern.jpg) | ![Hydrangea clump](evidence/flowers.jpg) |

The next Tidewatch pass follows the harbor courier at human scale. Open the [postal HUD](../../records/ui-illustrated-courier.md), [actor and motion study](../../records/character-courier-handoff.md), [archived face lighting comparison](../../records/render-face-threshold.md), [annotated external references](sources-courier.md), the [family production brief](courier-brief.md), the [independent transfer trial](../../records/production-sunny-transfer.md) the [lantern apprentice seam study](../../records/character-lantern-connections.md) or the [round grip at the gameplay camera](../../records/character-round-grip.md).

## Working wharf

Walk west from the market to the pier. The red and blue carp rise above the promenade. The net's floats mark one edge, while the open skiff and the mooring lines show the water access on the other.

| Open fishing skiff | Cedar drying rack | Pair of carp windsocks |
| --- | --- | --- |
| ![Teal-and-cream open fishing skiff](evidence/wharf-skiff.jpg) | ![Indigo net with cork floats](evidence/wharf-rack.jpg) | ![Red and blue carp windsocks](evidence/wharf-carps.jpg) |
| 2.10 × 1.44 × 4.99 m, 884 triangles | 2.62 × 1.91 × 0.66 m, 2,254 triangles | 2.80 × 4.62 × 0.57 m, 1,014 triangles |

The factory uses separate hull, bench and oar geometry and measures heights from the waterline. The rack and mast use the deck as their datum. [Before and after from the game camera](evidence/wharf-comparison.jpg) · [Cross-source case and measurements](../../records/style-sunny-working-wharf.md) · [Editable model source](../../../examples/tidewatch/sunny-wharf.js)

## Open the gallery

In the checkout, install dependencies in `Gamedevelop/examples/tidewatch/` with `npm ci`, serve that folder locally and open [gallery.html](../../../examples/tidewatch/gallery.html). Select a specimen, switch between its close and street views, and drag to orbit. To build a standalone gallery, run `npm run offline -- /absolute/path/to/HarborGallery.html gallery` with a new output filename. This HTML file opens directly in a WebGL 2 browser.

The exported case library contains an editable gallery under `styles/japanese-sunny/source/`, together with the asset modules, shared geometry, daylight settings and the files needed to run it. The image pairs below show model revisions with matching views within each pair. The gallery portraits isolate the finished assets in common daylight. The [gallery measurements](evidence/gallery.json) list dimensions, triangle counts, camera distances and portrait framing. See the [playable square and route measurements](../../../examples/tidewatch/Review.md#sunny-harbor-street) for the same models under the game camera.

## Market

### Fish stall

The indigo awning spans 4.15 m. The bream sign reaches 3.50 m, above the scalloped hem. The completed model has 3,237 triangles. [Portrait](evidence/stall.jpg) · [Case](../../records/style-sunny-fish-stall.md) · [makeFishStall](../../../examples/tidewatch/sunny-market.js)

### Ice crate

The open carrier is 1.15 m wide and 0.69 m high including the rope handles. Its catch, ice and slats use 999 triangles together. [Portrait](evidence/crate.jpg) · [Case](../../records/style-sunny-ice-crate.md) · [makeIceCrate](../../../examples/tidewatch/sunny-market.js)

Compare the overhead sign, hanging lamp, goods and open crate under the same awning. [First market pass](evidence/market-before.jpg) · [Revised market](evidence/market-after.jpg)

## Street fixtures

### Pillar mailbox

The enamel body and iron foot fit a 0.71 × 1.70 × 0.75 m volume. Its 1,254 triangles include the wraparound emblem and hooded slot. [Portrait](evidence/post.jpg) · [Case](../../records/style-sunny-pillar-mailbox.md) · [makePostBox](../../../examples/tidewatch/sunny-post.js)

### Harbor lantern

The teal roof measures 1.09 m across and the finial reaches 2.74 m. The lantern uses 1,212 triangles including the four illustrated panes. [Portrait](evidence/lantern.jpg) · [Case](../../records/style-sunny-harbor-lantern.md) · [makeHarborLantern](../../../examples/tidewatch/sunny-post.js)

Use the pair to compare the width of the postal strokes and see where the sails fit between the lantern posts. [First fixture pass](evidence/post-before.jpg) · [Revised fixtures](evidence/post-after.jpg)

## Planting

### Mikan tree

The near tree measures 4.00 × 3.87 × 2.58 m and uses 7,718 triangles. The distant mesh has 1,454 triangles and keeps the same height. Both factories use a repeatable fruit layout. [Portrait](evidence/mikan.jpg) · [Case](../../records/style-sunny-mikan-tree.md) · [makeMikanTree and makeMikanTreeFar](../../../examples/tidewatch/sunny-flora.js)

### Hydrangea

The near clump measures 1.29 × 0.85 × 0.99 m. Its detailed mesh uses 4,010 triangles. The distant mesh uses 655 and keeps all five heads. [Portrait](evidence/flowers.jpg) · [Case](../../records/style-sunny-hydrangea.md) · [makeHydrangea and makeHydrangeaFar](../../../examples/tidewatch/sunny-flora.js)

Follow the canopy's lower edge and look at how the blue flowers sit below the tree. The pair shows an art revision. See the two plant records for the differences between near and distant geometry. [First planting pass](evidence/flora-before.jpg) · [Revised planting](evidence/flora-after.jpg) · [Near and distant meshes from the same 22 m camera](evidence/plant-distance.jpg)

All counts above come from the finished geometry index, measured on one specimen emitted into one empty scenery cell. Size triples are width × height × depth. The game can batch static geometry sharing a cell and material. Shadow submission, postprocessing and visibility also affect the cost of a playable frame.
