# JamForge — Global External Memory

Durable cross-session memory for agents. English entries, newest first. Read this file at session start; append decisions, owner corrections and lessons that must survive across sessions. Stable rules belong in [AGENTS.md](../AGENTS.md), not here.

## 2026-12-04 — Visual capabilities and multi-agent recovery

- [Design §12](Design/12-visual-assets-and-case-library.md) records the agreed visual workflow. Keep the game-owned art brief, distinct production responsibilities, and portable Skills with a separate searchable case library. Grow the library from reproduced examples and observed trial gaps.
- [Design §13](Design/13-multi-agent-work-and-recovery.md) defines the coordinator-owned work index and per-track checkpoints. Resume from the local record and verify the workspace and evidence. Use this memory file to point to active work across sessions.

## 2026-12-04 — Modeling skill trials ready for assignment

- The [trial index](../Gamedevelop/test/Index.md) defines ten reusable assets, nine compatible scene tiles, and a final map assembly. The owner will assign the runs. Paired skill comparisons use the same briefs, tools, and frozen inputs.

## 2026-12-04 — Three.js asset-modeling skill candidate

- Added an independent [threejs-asset-modeling candidate](../Gamedevelop/skills/threejs-asset-modeling/SKILL.md) under `Gamedevelop/skills/`. Studied the indexed ExampleThreeJS corpus and rendered the Astra observatory, Sol 747, and Astra rain alley in the in-app browser.
- The original [tide station example](../Gamedevelop/skills/threejs-asset-modeling/references/tide-station.md) demonstrates named placement modules, section and interior checks, transformed dock cameras, and controlled lighting and instancing comparisons across 16 captured frames. A second agent applied the skill to a ferry shelter and confirmed that a cutaway camera must clear the remaining structure and that printed marks need an explicit face.
- A GPT-6.2 Astra high audit reproduced the initial build and rendering evidence. Its findings led to per-run capture directory reservations, two assembled interior poses at 1.62 m above clear floor, and a shipped expanded-mesh control in the capture job. Keep both sides of rendering comparisons runnable and measure eye poses from the intended walking surface.

## 2026-12-03 — Owner correction: index naming

- The documentation index is `Docs/Index.md` (renamed from `Docs/README.md`). The root `README.md` is reserved for the repository description document (GitHub-facing, human-readable, may be Chinese). Never name the index README.md.
- All index references updated (Design breadcrumbs, AGENTS.md, this file); a Chinese root `README.md` was added as the repository description.

## 2026-12-03 — Repository bootstrap and documentation split

- Owner: Lucas Zou. Remote: `git@github.com:LucasZou2000/JamForge.git`, branch `main`. Repository initialized and pushed; no product code exists yet.
- Documentation policy set by the owner: AGENTS.md holds rules only; this file (`Docs/Chat.md`) is the global external memory; human-facing docs (e.g. README.md) may be Chinese; requested Chinese translations live in `Docs/zh/`; all future documentation is English Markdown; conversation with the owner stays Chinese.
- The monolithic technical plan (`Docs/Technical/JamForge_Technical_Plan.md`, 2026-12-03, English, 673 lines) was archived verbatim to `Docs/Old/JamForge_Technical_Plan.md` and split into `Docs/Design/01…11` (one file per original top-level section, content verbatim, headings promoted one level). The index is `Docs/Index.md`. §N references keep the original plan numbering and resolve via the index table.
- Requirements baseline: `Docs/Old/JamForge_Astra_Handoff_Final.md` (Chinese handoff). Frozen scope: local single-user Studio (ordinary LLM API interviews → GDD.md) plus a repository-first, Agent-agnostic Three.js Toolkit; Minecraft is the owner-chosen first reference game; no Agent launcher, no MCP requirement, no cloud/multi-user features.
- Implementation entry point: T0 → S1 + K1; §11 is the normative v1 contract; acceptance gates A0–A10 in §9. The plan claims no implemented product, provider qualification or playtest yet.
