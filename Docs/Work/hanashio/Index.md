# Coastal garden art trial

The owner chose a fresh Japanese cartoon direction and wanted to see a real screen-space finish in a running Three.js scene. Tidewatch remains the gameplay reference at `39e57ca`. Hanashio is a separate original scene at the same scale of review. The [example](../../../Gamedevelop/examples/hanashio/Review.md) contains the replay instructions and capture controls. The [BM25 case](../../../Gamedevelop/visual-cases/records/render-coastal-garden-looks.md) holds the worked comparison.

| Track | Reviewed change | Integration evidence |
| --- | --- | --- |
| Second asset | [Cart PR #15](https://github.com/LucasZou2000/JamForge/pull/15) · `d3d6ee0` | An independent author used the profile for a dango cart. Its camera moved after the assembled garden obscured the near wheel and sign. |
| Planting | [Garden PR #16](https://github.com/LucasZou2000/JamForge/pull/16) · `d44ca52` | The ground and water share a height function. Masked blossom clusters open a view through the forked crown. |
| Screen-space finishing | [Post PR #17](https://github.com/LucasZou2000/JamForge/pull/17) · `62d6bf4` | One linear source feeds two finishes. Fixed-frame tests cover a native-resolution orthographic view and three perspective views. |
| Tea house | [House PR #18](https://github.com/LucasZou2000/JamForge/pull/18) · `44b93af` | The service alcove, beams, roof tiles, curtains and ceramics also read at the veranda camera. |
| Integration | Coordinator · `codex/hanashio` | Four cameras, shore and reflections, offline export, touch review, both finished splits and the searchable case. |

The two related finishes share an authoring profile. More distant families and an independently lit second level remain open design questions. The [external Switchback Mail review](../visual-quality/external-review.md) uses its original frozen package and proceeds separately.
