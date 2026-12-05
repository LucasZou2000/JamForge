# JamForge Documentation Index

Entry point for all project documentation. Stable agent rules live in [AGENTS.md](../AGENTS.md); durable cross-session memory lives in [Chat.md](Chat.md).

## Overview

**Baseline handoff (2026-12-03).** The original plan defines the v1 implementation deliverables, interfaces, and gates. Follow-up design sections guide capability growth and project collaboration.

**Start here:** implement T0, then S1 and K1. The same engineer and Coding Agent can work through both tracks and consult the designer throughout. Ship the first usable interview and the first browser prototype before extracting a library. Task dependencies are in §8. Pass criteria are in §9. **For implementation, use §11 as the normative v1 contract.** For the initial Studio task use §§11.1–11.5 and the S1 row of §11.6. Start with full short-session context, safe local saves and the real interview check. S2 owns compact-context handling and extended recovery tests. For Toolkit use §§5–7 and §§11.7–11.8. Use §11.9 for decisions that depend on an observed result.

**Initial delivery and long-term scope.** P0–P4 define the initial engineering and qualification path, not the end of Toolkit development.

At the end of P1, the owner has used Studio to export a Minecraft-style GDD, played the engineer's implementation, and can give another engineer independently usable capability modules, editable assets, proven working methods and a playable example of their assembly.

P2 validates actual cross-game composition through a second reference. P3 curates the capabilities demonstrated by real use. P4 verifies that an independent external Agent can use the exported GDD and Toolkit to build and iterate on an unseen brief.

Passing P4 establishes an independently usable initial Toolkit. It does not freeze the architecture, close the reference-game programme or declare the Toolkit complete.

After the initial P0–P4 path, continue owner-selected reference-game development as described in §7 and the recurring work packages in §8. The Toolkit is expected to evolve through repeated game implementations, capability extraction, module consolidation, splitting, refactoring and cross-game regression. There is no predetermined final game count or fixed completion date.

## Design documents

Sections 1–11 follow the original plan numbering. Design supplements continue the sequence from §12. Use this table to resolve section references.

| § | File | Covers |
| --- | --- | --- |
| 1 | [01-product-contract.md](Design/01-product-contract.md) | Product contract, ownership, frozen scope, dependency boundary, exclusions |
| 2 | [02-decisions-and-dependencies.md](Design/02-decisions-and-dependencies.md) | ADR-01…ADR-06 with upstream evidence; initial dependency set (§2.1) |
| 3 | [03-repository-layout.md](Design/03-repository-layout.md) | Target tree, Studio/Toolkit independence, entry-doc and language conventions |
| 4 | [04-studio.md](Design/04-studio.md) | Keywords → opening questions, interview behavior, state/document authority, inference protocol, long sessions and export |
| 5 | [05-toolkit.md](Design/05-toolkit.md) | Agent entry path, reuse forms, runtime/component conventions, capability lifecycle and catalog requirements |
| 6 | [06-assets.md](Design/06-assets.md) | Code-first 3D recipe, 2D/2.5D recipe, browser verification recipe |
| 7 | [07-reference-games.md](Design/07-reference-games.md) | P0–P4 route, Minecraft block-bridge slice, long-running reference-game programme |
| 8 | [08-work-packages.md](Design/08-work-packages.md) | T0/S/K/C/E/R task table, command contract (§8.1), recurring R\<n\> package (§8.2) |
| 9 | [09-acceptance.md](Design/09-acceptance.md) | Gates A0–A10, interview fixtures and human review rubric |
| 10 | [10-risks.md](Design/10-risks.md) | Risks and bounded responses, handoff readiness, owner decisions at use time |
| 11 | [11-implementation-contract.md](Design/11-implementation-contract.md) | Normative v1 contract: Studio types/routes/persistence (§§11.1–11.5), implementation sequence (§11.6), first-game fixtures (§11.7), first Skill/capture contract (§11.8), owner-reserved decisions (§11.9) |
| 12 | [12-visual-assets-and-case-library.md](Design/12-visual-assets-and-case-library.md) | Art direction, modeling, animation, lighting and postprocessing, and portable Skills and cases |
| 13 | [13-multi-agent-work-and-recovery.md](Design/13-multi-agent-work-and-recovery.md) | Local requirements, track ownership, checkpoints, and recovery after context compaction |

## Requirements baseline

[JamForge_Astra_Handoff_Final.md](Old/JamForge_Astra_Handoff_Final.md) (Chinese) is the original requirements handoff and the frozen product scope. The design documents implement it; they must not expand it. The first reference game is Minecraft, chosen by the owner.

## Directory conventions

| Path | Purpose |
| --- | --- |
| `Docs/Design/` | Canonical design documents and supplements (English). Edit these when the design evolves. |
| `Docs/Work/` | Local work indexes and track checkpoints for [multi-agent work](Design/13-multi-agent-work-and-recovery.md). |
| `Docs/Technical/` | Original monolithic technical plan, kept unchanged as the split source. |
| `Docs/Old/` | Archives: requirements handoff and the pre-split plan snapshot (2026-12-03). Historical; do not edit. |
| `Docs/zh/` | Chinese translations, created only on request, mirroring the source path. |
| `Docs/Chat.md` | Global external memory (dated English entries). |
| `AGENTS.md` | Stable project rules only. |
| `README.md` (root) | Repository description document for humans (may be Chinese); not the index. |

## Demonstrated visual workflows

The [visual capability catalog](../toolkit/CATALOG.md) links the portable Skills, searchable cases and playable survey run. The [production record](Work/visual-world/Index.md) covers the first release. The [candidate survey](Work/visual-survey/Index.md) covers all 228 intake IDs. The [code and case review](Work/visual-quality/Index.md) covers case ownership, code comparisons and the external trial.

The [Tidewatch single-player RPG](Work/tidewatch/Index.md) exercises character authoring, quest interactions, combat, loot, leveling, the HUD and the continuous trip between a city and its hinterland.

The [Hanashio Tea Garden](../Gamedevelop/examples/hanashio/Review.md) compares two illustrated finishes in four views with a matched raw control. The [case record](../Gamedevelop/visual-cases/records/render-coastal-garden-looks.md) includes a replay and measured split-screen checks.

The [sunny harbor street collection](../Gamedevelop/visual-cases/styles/japanese-sunny/Index.md) covers six original market, street and planting assets for Tidewatch. Each case includes the model source and review images. The [asset gallery](../Gamedevelop/examples/tidewatch/gallery.html) provides close and street views.

The [sunny courier art pass](Work/sunny-courier/Index.md) covers illustrated game interfaces, an articulated courier, angular face lighting and the reference survey.
