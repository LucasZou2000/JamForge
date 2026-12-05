# A working wharf in the Japanese sunny cartoon family

The western pier in Tidewatch gained a teal-and-cream fishing skiff, an indigo drying net, coral and indigo carp windsocks, and the rope and ladder fittings that tie them to the pier. The fishmonger at the street entrance and the pilot cutter at the end of the pier frame the walk. The earlier pier gave the player a clear path but showed little of the fishing trade along it.

| Source study | Observation applied to the original asset |
| --- | --- |
| P02, Kenney Watercraft Kit | The hull has a separate paddle node in both lengths of rowboat. The Tidewatch skiff similarly builds the oars and benches independently of its 13 hull sections. |
| P06, Quaternius Boat | A small model uses two wood materials and no image maps. The Tidewatch skiff uses distinct values for its floorboards, oars and end grain. |
| T14, Poly Haven Modular Wooden Pier | Posts, planks and five joined sections have distinct transforms. The new cleats, ladder and ropes reference Tidewatch's existing pier posts and deck datum. |
| B12, Kenney Pirate Kit | The separate pole and pennant props are readable above the dock modules. The skiff in this kit duplicates P02's hull positions. The pennant adds a silhouette study to the two distinct boat sources. |
| P04, Three.js LatheGeometry | Sequential profile rings make the change in cross section explicit. The Tidewatch hull varies the beam, longitudinal position and height along the keel. The carp and floats use their own short profile sequences. |
| K10, Three.js Multiple Views | Different camera poses expose different sides of the same mesh. The gallery checks the bow and stern, both faces of the net, and both sides of the windsock. |

The study used the inspected local assets and source snippets. All pier assets in the playable scene use original geometry, fittings and painted markings. The environmental survey records the rowboat and pier measurements. The interaction survey records K10's camera setup. [Environment evidence](../../../Docs/Work/visual-survey/environments.md) · [Camera evidence](../../../Docs/Work/visual-survey/interaction.md)

## What changed on the player route

The first layout put the rack on the skiff's side of the pier. From the landward approach, the near posts and mesh covered most of the cockpit. Moving the rack across the lane gives the skiff a water backdrop. The wind mast stays farther down the walk, with the dark blue fish below the red one and the sea visible between them. The enlarged gap between the hull and pier lets the ladder and two mooring ropes read at walking height. [First placement](../styles/japanese-sunny/evidence/wharf-first.jpg) · [Revised placement](../styles/japanese-sunny/evidence/wharf-after.jpg)

Check a water-based shell with the sea in frame. The outer skin extends below the surface, and the inner floor closes above it so the ordinary opaque sea plane cannot bisect the cockpit. The bow and stern cleat coordinates are defined by the same factory used for the hull and seats. The town scene transforms these anchors to world coordinates for the rope ends. The net leaves actual holes through to the water and uses the projected silhouette for the float colors. Both carp use the same fabric cross sections with separate markings and sizes. [Editable prop source](../../examples/tidewatch/sunny-wharf.js) · [Town placements](../../examples/tidewatch/world-town.js)

![The western pier from the same play camera before and after the fishing props](../styles/japanese-sunny/evidence/wharf-comparison.jpg)

## Playback and cost

The figure uses the normal third-person camera at 1440 × 900, with the same player position, drag and zoom for both builds. Four timed runs alternated the two builds, each walking west then returning at 1152 × 720, DPR 1, on Chrome 158 with Apple M2 Metal. Both builds pooled a 16.7 ms median frame interval. The 95th percentile was 16.7 ms in both builds, with 620 sampled intervals per build. The seven matched camera poses submitted the same number of draws. The props and fittings add 5,184 submitted triangles when their pier cells are visible. This measures browser frame cadence on the test Mac. [Matched view coordinates, submissions and timed runs](../styles/japanese-sunny/evidence/wharf-measurements.json)

The gallery keeps the same editable prop modules as the game. Open the three new props in close, reverse and 8 m views. The saved examples cover the cockpit, both net faces and the folded fish tails. [Family gallery and asset portraits](../styles/japanese-sunny/Index.md#working-wharf) · [Play and performance replay](../../examples/tidewatch/Review.md#west-wharf)
