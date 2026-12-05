# Portable visual cases

Branch `codex/visual-cases`, base `1837b43`. This track owns [the standalone library](../../../Gamedevelop/visual-cases/Index.md) and this checkpoint. Its implementation commits are `cbde812` (six browser experiments) and `7095168` (nine indexed cases, final contact geometry, source and companion replays, bilingual search). Integration belongs to the coordinator.

## Evidence

- Ran six local r186 example pages and inspected their images at 560 × 320. Compared two original material images and selected MiniMax frames. The [source ledger](../../../Gamedevelop/visual-cases/Sources.md) describes which additional items were inspected in code or sampled directly from an asset. The [audit](../../../Gamedevelop/visual-cases/audit_sources.py) verified 76 source files, ZIP members and notices across 21 intake IDs, plus eight MiniMax records and frames.
- Six original r185 browser studies passed nine matched camera pairs. The terrain shares 73 edge heights in both conditions. Paving phase error fell from 0.60 m to zero and homeward sightlines rose from 0/5 to 5/5. The early bloom was too broad and was reduced before capture. Repeated-post draw calls fell from 98 to 3 at 1,944 triangles in both views. The [report](../../../Gamedevelop/visual-cases/evidence/results.json) includes final hashes, settings, frame counters, pixel deltas and warmed readback times.
- A fresh copy with no parent repo installed its locked npm packages from cache. The ordinary entry and UI selectors worked. The nine comparison boards matched the first verified run byte-for-byte. A final two-view replay from another standalone copy corrected the sightline player's 15 mm vertical offset. Its routes still measured 0/5 → 5/5 homeward and 5/5 → 5/5 outbound, with the eye 1.62 m above the road.
- In-memory and rebuilt BM25 indexes passed all 23 fixtures across nine records. A stale index was rejected after editing the copied catalog. The root-motion reader independently reproduced 41-key in-place and travelling walk channels and the second pack's 2-key root and 33-key hips channels. The press `b1099a7` and original kit `8b0b4bd` are companion replays. Their records carry the source, command, result and limits.

## Reproduce

Run the following from `Gamedevelop/visual-cases/`. The existing Chrome could be selected with `CAPTURE_CHANNEL=chrome`. The capture destination must be new. [Case commands](../../../Gamedevelop/visual-cases/Index.md#run-one-comparison)

```sh
python3 search.py --check
python3 audit_sources.py ../../Docs/Work/visual-asset-scouting/Assets.tsv /Users/lucas/Downloads/Assets --trials "/Users/lucas/Documents/JamForge Minimax/Gamedevelop/test"
npm ci
npm run capture -- /tmp/visual-cases-replay
```

The nine compact comparison boards total 151,056 bytes. Full working frames are in `/private/tmp/jamforge-cases-verified`, the independent full replay in `/private/tmp/jamforge-cases-standalone`, and the revised sightline pairs in `/private/tmp/jamforge-cases-standing`. Upstream sample frames remained in `/private/tmp/jamforge-cases-upstream`. These directories are disposable. The docs and source fingerprints identify the durable evidence. Timings come from this software renderer. Search fixtures cover demonstrated questions. A downstream-model comparison and user navigation study have not been run.
