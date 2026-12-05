# JamForge local material library

The catalog opens from disk at `Index.html`. Search the 228 IDs by area, rank, acquisition status or intake. Each local entry links to its folder, original collection notes, example sources, models, package manifests and notices. Reference-only entries link to the upstream source and show the supplement's disposition.

## Build from a checkout

Use Python 3.9 or newer and the system libarchive. Keep the ten extracted volume folders in one `Assets` directory with the original distribution ZIPs in its parent directory. Run these commands from the repository root.

```sh
python3 Docs/Work/visual-asset-scouting/tools/build-library.py build "$HOME/Downloads/Assets"
python3 Docs/Work/visual-asset-scouting/tools/build-library.py verify "$HOME/Downloads/Assets/JamForge-素材库" --sources
python3 Docs/Work/visual-asset-scouting/tools/preview.py "$HOME/Downloads/Assets/JamForge-素材库"
```

When the default output already exists, add `--name JamForge-material-library-rebuilt` to the build command and pass that directory to verification or preview. The build reads the existing intake TSV and the visual survey's browser record. It stages the new folder beside the originals and publishes it after verification passes.

## Verify or rebuild from the generated library

The generated library includes its tools and snapshots of the two source ledgers. From the generated library root, run these commands.

```sh
python3 工具/build-library.py verify . --sources
python3 工具/build-library.py build .. --name JamForge-material-library-rebuilt
python3 工具/preview.py
```

Verification hashes every material and catalog file, resolves catalog links, and checks candidate, member, archive and volume relations. With `--sources`, it also hashes all ten original ZIPs and the extracted volume files and rediscovers the volume mapping. The original archives and extracted volumes stay beside the library for provenance and rebuilds.

## Browse the library

- `素材/<area>/<ID>/` retains the loose files at their original relative paths. The style area includes a style subgroup. Each upstream archive has its own `展开/` directory entry. Nested Unity packages also retain their importable originals. In-project resources such as I03's `.bin.gz` stay at their upstream paths.
- `分卷资料/` retains the manifests, license summaries, cross-category references and original preview scripts. `共享依赖/` holds Three.js r186 and its original notices.
- The file inventory records changed archive member paths where normalization or name conflicts require it. The builder accepts regular members and directories and rejects traversal paths and links. Finder's unshipped metadata stays in the original volumes. Duplicate digests retain their upstream paths.
- The optional loopback preview serves files over HTTP. It prefers candidate files and falls back to the supplied Three.js r186 runtime at the original packs' usual `source/build` and `source/examples/jsm` URLs. Some HTML entries require a project build, additional assets, external modules, WebGPU or XR.

| Index under `索引/` | Contents |
| --- | --- |
| `Candidates.tsv` and `Candidates.json` | IDs, ranks, acquisition status, library paths, entry points and upstream links |
| `Files.tsv` and `Duplicates.tsv` | File paths, byte counts, SHA-256 digests, attribution and duplicate groups |
| `Source-files.tsv` and `Volumes.tsv` | Sources in the ten extracted volumes and their distribution ZIPs |
| `Archives.tsv` and `Archive-members.tsv` | Archive ancestry, original member paths and extraction locations |
| `Npm-packages.tsv` | Package manifests, available scripts and declared local entries that exist |
| `HTML-entrypoints.tsv` | Direct local or external dependencies, project build context and historical browser records matched by source SHA-256 |
| `Summary.json` | Coverage, delivery status, packages and entry-point evidence totals |

The inventory covers file identity and provenance. The HTML index's static scan checks declared script, stylesheet, image and import-map addresses. Runtime evidence comes from the matching browser runs. The candidate notes and retained notices provide context when selecting files for reuse.
