> JamForge design doc · original plan §10 · [Documentation index](../README.md)

# 10. Risks, decision points and release boundary

| Risk | How it becomes visible | Bounded response |
| --- | --- | --- |
| Fluent interviewer invents details or asks low-value questions | Branch comparison, designer review, source turn inspection | Fix prompt/context with that example. Reopen the affected section. Keep original words available. |
| Provider behaves differently from the tested endpoint | Missing content, rejection of response_format, repeated parse failure | Choose documented text or JSON mode, validate locally and qualify each advertised combination. Offer retry with saved input. |
| Long sessions strain the context window or local snapshot writes | Early correction disappears, large fixture is truncated, saving visibly delays input | Measure the failing project, narrow context by section and original evidence, profile snapshot replacement. Add storage machinery only for a reproduced limit. |
| Source copies diverge or abstraction grows around a single game | Consumer diffs, a module imports game-specific state, examples fail on fresh copy | Compare the actual two call sites, narrow the shared unit, keep policy game-local, refresh and test documented consumers. |
| Headless graphics passes input while the playfield is blank | No meaningful image, graphics fallback, invisible objective | Inspect real frames and observable state together, repeat on a desktop GPU. Record browser/GPU with evidence. |
| Reference exercise becomes a full remake | Backlog grows beyond the stated playable moment | Owner chooses the next slice after a playtest. Defer unrelated systems and use original or permitted assets. |

**Engineering handoff readiness.** T0, S1 and K1 can start now. The first live interview requires a configured endpoint and credentials if the endpoint requires them. The first playtest decides whether to adjust the proposed bridge exercise. The next reference can be chosen afterward. Revisit further automation only if repeated real briefs show that capability selection and composition have become routine; it carries no implementation work in this plan.

**Owner decisions at use time (see §11.9):** select a provider/model and supply credentials for the live Studio check; play the first Minecraft-style slice and choose the second reference; supply the unseen brief and judge fidelity. None blocks writing the independent template or deterministic Studio tests. Confirm the distribution terms for project-owned code/assets before public release. The endpoint of this plan is the reviewed GDD, an independently playable and editable Three.js prototype, and a repository of demonstrated reusable techniques.
