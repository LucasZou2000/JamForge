# Case search and visual export review

`codex/quality-tools` in `.worktrees.local/quality-tools` started at `71a9be2`. Implementation `02fdb6b` changes the [search CLI](../../../Gamedevelop/visual-cases/search.py) and [exporter](../../../Gamedevelop/package_visuals.py). Run `python3 Gamedevelop/test/test_visual_tools.py -v` from the checkout. The three [CLI regression tests](../../../Gamedevelop/test/test_visual_tools.py) passed with Python 3.9.6 and 3.12.4.

## Search from a delivery

At the baseline, the blind prompt's invocation printed a case path that failed to open from the delivery root. Filtering a known camera ID to modeling returned an unrelated vehicle case. A version-1 cache with missing postings silently returned an empty result, and building the cache over `catalog.json` destroyed the editable catalog.

Extracting the six ZIPs from `02fdb6b` under `reference/` and running `python3 reference/visual-cases/search.py --check` passed 29 queries across 12 cases. The version-1 cache produced by the baseline script passed the same check with `--index`. Running all 29 as individual CLI queries gave identical output and exit status in both modes. All 40 reported Markdown paths opened from the delivery root. The tests also cover a conflicting ID filter, an empty catalog, damaged and stale caches, and preservation of the source catalog.

## Export and retry

At the baseline, a missing repository evidence link left five ZIP files in a failed destination. A missing target in a sibling package produced a successful export. The revised exporter checks relative Markdown destinations against the selected Git tree and publishes the finished directory in one rename. The tests exercise missing record, image and sibling links, a corrected retry at the same destination, code examples and an evidence file present only in a historical commit. Two simultaneous `python3 Gamedevelop/package_visuals.py NEW_DIRECTORY 02fdb6b` processes produced one successful set of six ZIPs. Every archive passed its CRC check.

## Frozen blind release

In a temporary checkout of suite `3a39c0a`, the exporter from `02fdb6b` rebuilt the five packages from `096398a`. All five matched the prior release files byte for byte. Running `python3 Gamedevelop/test/visual-suite-v2/build.py NEW_ZIP` in that checkout also reproduced the issued 11,108,515-byte Switchback Mail ZIP, SHA-256 `d8d19f3ebcc8fffe96307f951f8a6626bfff07333c59d5d8f65ccca769cd1ea8`. The local replays and extractions are under `/private/tmp/jamforge-quality-tools.Cu6BZX`.

The coordinator can repeat the export and extracted search checks on the merged case layout.
