# Prove the clear opening of a reusable building kit

`kit-open-threshold` · modeling · companion reproduction in Ochre Fold

A rectangular wall slot, a visible door and an opening that accommodates the actual player are different measurements. MiniMax Task 01's roof-on doorway frame showed a passage and the surrounding room. The Ochre Fold dispatch brief also needs a 0.30 m radius, 1.80 m tall body to cross from the desk.

| Inspected local part | Relevant measurement |
| --- | --- |
| B01 Kenney Fantasy Town 2.0, `wall-doorway-square-wide.glb` | The 46-triangle piece has one jamb at the sampled height. At y=0.40 the near edge is 0.201 local units from the origin on the negative Z side. The head crosses the centre at y=0.750. Pair and scale the intended neighbouring wall before evaluating clearance. |
| B02 Quaternius Standard, `Wall_Plaster_Door_Flat.gltf` | Three primitives, 92 triangles. At y=1.62 the inner edges were about 0.648 m each side. The opening is about 1.296 m wide at that sample, slightly below the brief's 1.30 m. The centre head height is about 2.152 m. |

Place the complete roofed building in the consumer, use the finished floor as the datum, and measure the available width through the actual jambs. Test a body along the path, including offsets that turn toward the doorway. Repeat with yawed and translated roots. A removable roof exposes internal contacts. A roof-on eye pose checks whether the same room is usable at play distance. [Source and rights](../Sources.md#companion-sources)

**Observed in the original kit.** The finished opening measured 1.600 m across, the straight opening rises to 2.20 m, and the underside of the arch at centre measured 2.497319 m. The kit inspection tested a 0.30 m radius, 1.80 m tall body at 1,239 positions in each of four placements. The desk card sits 0.010 m above the top. After lot placement the consumer found soil cutting through the dispatch floor in a cutaway. Clipping the terrain at the rotated foundation addressed a separate placement defect. Fit measurements apply to this kit and these poses. [Production slice](../../examples/ochre-fold/Review.md) · [Kit measurements](../../../Docs/Work/visual-world/kit.md)

**Companion replay.** In a JamForge checkout, enter `Gamedevelop/examples/ochre-fold/`. For the standalone replay, extract `ochre-fold.zip` and enter its `ochre-fold/` directory. Run `npm ci` and `node inspect-kit.mjs` there for geometry and collision checks. For browser evidence, use `node inspect-kit.mjs /tmp/ochre-kit-review` with a fresh output directory. Install Chromium with `npx playwright install chromium` or set `CHROME_PATH` to an installed Chrome executable. The kit source was verified at commit `8b0b4bd4e62bffaca21260ceedec16b3233410ef`, SHA-256 `6a5cd4fb456c2f35cc41aa93bdd710fa2c11b1428abd0795e617118b2ea2792d`. The library's standalone terrain, surface and sightline experiments can be replayed without the building package.
