# JamForge — Agent Rules

This file contains stable project rules only. Update this file only when a rule changes.

## Language

- Converse with the owner in Chinese.
- Write all repository documentation in English Markdown; agents are the primary readers.
- The root `README.md` is the repository description document (human-facing) and may be written in Chinese.
- Chinese translations produced on request go under `Docs/zh/`, mirroring the source path.

## Documentation entry points

- Start at the documentation index: [Docs/Index.md](Docs/Index.md). The index is named Index, never README.md; that name is reserved for the repository description.
- Canonical design documents and supplements: `Docs/Design/`. The index maps section numbers to files.
- Original monolithic plan: `Docs/Technical/JamForge_Technical_Plan.md`, kept unchanged as the split source.
- Archives: `Docs/Old/` — historical snapshots; do not edit.
- Requirements baseline: [Docs/Old/JamForge_Astra_Handoff_Final.md](Docs/Old/JamForge_Astra_Handoff_Final.md) — frozen product scope; never expand it.

## External memory

- Global memory file: [Docs/Chat.md](Docs/Chat.md). Read it at the start of a session; append durable decisions, owner corrections and lessons as dated English entries (newest first).
- For coordinated work, follow [§13](Docs/Design/13-multi-agent-work-and-recovery.md). Start or resume from the local work index and the relevant track checkpoints.
