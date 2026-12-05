# Full visual candidate review and external Skill trial

The owner requested a review of all 228 candidates, including alternatives and expansions, with cross-Skill findings and separable execution. The external MiniMax test runs with the frozen Skills from 096398a while independent catalog work continues. The owner receives the test ZIP and runs MiniMax. The coordinator reviews the specialist pull requests and integrates to main.

## Ownership and evidence

Use the 228 IDs and acquisition paths from [the consolidated intake](../visual-asset-scouting/Assets.tsv) and ranking from the original MANIFEST.tsv under /Users/lucas/Downloads/Assets. Inspect concrete payloads for local candidates, using archive members, code, dimensions, tracks, pixels or a browser as appropriate. For a reference-only entry inspect the primary upstream page or a publisher preview, specify evidence and access limits and keep it separate from local reproduction. Record per candidate the technique observed, fit, limits, cross-Skill uses, source and evidence level. Keep downloaded originals external. The three groups own disjoint IDs and each submits a PR. The coordinator checks coverage, evidence and cross-group conclusions.

| Track and worktree | ID prefixes | Exclusive output |
| --- | --- | --- |
| Environment, codex/survey-environments, .worktrees.local/survey-env | B, P, H, T, I | environments.md and any environments-prefixed evidence under this directory |
| Appearance, codex/survey-appearance, .worktrees.local/survey-look | C, D, R, M, L, V, F | appearance.md and any appearance-prefixed evidence under this directory |
| Interaction, codex/survey-interaction, .worktrees.local/survey-play | A, U, K, X | interaction.md and any interaction-prefixed evidence under this directory |
| Coordinator, codex/visual-survey, .worktrees.local/survey | Test package, independent source verification, cross-track synthesis | Suite briefs, reproducible package, coverage and integration record |

The earlier case release contains nine runnable records and 21 pinned intake IDs. The new inventory is broader. Local source inspection, upstream-only observation and runtime reproduction carry different evidence. Independent tasks in the external suite also test the three Skills in isolation before testing their interfaces together.

## External test delivery

The owner received MiniMax-Switchback-Mail.zip (11,108,515 bytes, SHA-256 d8d19f3ebcc8fffe96307f951f8a6626bfff07333c59d5d8f65ccca769cd1ea8). From a checkout at suite revision 3a39c0a, run `python3 Gamedevelop/test/visual-suite-v2/build.py NEW_ZIP`. It fixes all supplied Skills, nine cases and worked references at 096398a. Runtime tarballs match the pinned npm SHA-512 values. A fresh extraction passed all 134 relative Markdown links, an offline dependency setup, a real Chrome 158 one-draw green-pixel smoke test and 23 case retrieval checks. The [assignment](../../../Gamedevelop/test/visual-suite-v2/prompt.md) has independent W, K and A fixtures followed by I, which exercises the three implemented interfaces. Completion by the external model is a separate result.
