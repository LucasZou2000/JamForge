> JamForge design doc · original plan §8 · [Documentation index](../README.md)

# 8. Executable work packages

Assign a row by ID. Read §1 and the sections named in the row. Implement the smallest complete change in the listed directory, run its gate, and return the paths changed, command outcomes and any decision the designer still owns. Any Coding Agent or human can take any row. The schedule below is dependency order. Work on the two directories can proceed independently.

| ID / stage | Depends on | Owner and implementation deliverable | Done when |
| --- | --- | --- | --- |
| T0 / foundation | — | Repository maintainer. Initialize local Git if absent, protect local env/project/test output, add short root entry docs and the independent project conventions from §§2–3. Verify the §2.1 toolchain metadata and document the Node setup and future package roots. S1 and K1 own their package files and locks. | Entry links resolve for created files, requirements are preserved, and the selected Node can run a typed ES module. A0 is closed after S1 and K1 exist. |
| S1 / P0 | T0 | Studio. Implement keyword multi-select, deterministic world-first opening questions, persisted answers and first-context assembly (§4.1), then the local project store/routes, adaptive interview, live draft and export. First run the real prompt on the two §9 ambiguity branches and compare the resulting questions and GDD passages before spending time on UI polish. Keep the resulting redacted inputs as fixtures; use a scripted provider for reliable protocol/UI tests. | Studio half of A0, A1 and the two live branches of A2 for P0. A person can ask, answer, review and download. |
| K1 / P0 | T0 | Toolkit. Create templates/basic/, local npm scripts, one simple parameterized scene object, one input with visible outcome and a Chromium smoke test. Write the copy-and-run entry in README. | Toolkit half of A0 and A4. A clean external copy completes the smoke. |
| K2 / P1 | K1 | Reference implementer. Deliver the Minecraft block-editing slice from §7 in reference-games/block-bridge/. Renderer, input and grid work can begin while S1 is in progress. Before finalizing the playable rules, read the actual exported GDD and resolve any material difference with the designer. The numbers in §11.7 are reproducible engineering defaults; explicit designer choices govern the delivered behavior and its expected test results. | A5 gameplay checks and owner observation. K3 closes the GDD comparison. |
| K3 / P1 | K2, S1 for the first GDD handoff | Toolkit. Make block-bridge use the extracted modules, verify a separate consumer can import them, catalog their interfaces and actual call sites, and document the sculpt–capture–inspect–revise Skill with a real prop. Link executable examples and evidence from the catalog. | Complete A5 against the exported GDD, then A6 from a clean copy. |
| S2 / P3-ready | K3 | Studio. Qualify the S1 correction, retry/cancel and stale-write behavior under injected failures; complete backup recovery and evidence-preserving long-context selection. Deliver interview fixtures and the owner-reviewed live evaluation below. Complete the extended tests after K3. Implement safe save, explicit retry/cancel and stale-write protection in S1 before the owner entrusts real answers to it. | A2 and A3, including a real endpoint and an offline export. |
| K4 / P2 | K3, owner chooses next reference | Second reference implementer. Compose at least one earlier gameplay or UI module with a different capability in the new playable. Record the concrete benefit and evidence for each chosen reuse form, and exercise both consumers when shared behavior changes. Exercise a 2D/2.5D recipe when required by the chosen game. | A7. Record conditional art checks as applicable. |
| C1 / P3 | S2, K4 | Curator. Update Markdown entries and the initial Studio keyword/question table using findings from playtests. Add a Chinese designer quickstart and a host-neutral handoff example. Use source examples and commands that actually passed. | A8. A fresh reader can start from either directory. |
| E1 / P4 | C1, unseen owner brief | Engineer in a fresh external Agent session and designer. Run the blind handoff, build outside this repo, return sources and static build, playtest and revise in the external Harness. | A9. Owner records correspondence to intent and observed deviations. |
| R<n> / recurring reference cycle | Initial cycle after E1; each later cycle follows the previous catalog revision | Owner-selected reference implementer. Build a bounded playable slice, reuse compatible Toolkit capabilities, extract useful new capabilities and perform the §5.3 architecture review. Update all affected consumers, catalog entries, Skills, examples and tests. | A7 and A10. The new reference is playable and owner-tested; shared changes pass regression in all affected consumers; capability status and reuse evidence are recorded. |

S1 can implement the keyword flow independently of K2. K1 can proceed without model credentials. A deterministic provider fixture unblocks UI and recovery work. It cannot satisfy live interview quality. With one engineer, do T0 → S1 → K1, then let the first playtest guide priorities. For the next reference, write down the loop, controls and observable outcomes before coding.

## 8.1 Command contract for implementation

These commands are acceptance interfaces to create. Run from the stated directory. The initial maintainer creates package.json, installs exact dependencies and commits each lock; a fresh consumer starts with npm ci. Use the locally installed Playwright CLI. Do not require a global Vite, test runner or Agent CLI.

| Directory | Commands the delivered project must support | Expected result |
| --- | --- | --- |
| studio/ | `npm ci`, `npm run check`, `npm test`, `npm run build`, `npm start` | Strict typecheck; offline unit/API tests using a temp data root; built UI; one loopback URL printed. Server starts without a credential so saved projects can open/export. |
| studio/ | After build: `npx playwright install chromium`, `npm run test:browser` | A test-owned server with a scripted provider exercises the UI and downloads a real GDD.md. Save the browser's download and compare its contents. |
| studio/ | With the user's configured endpoint and a private test project: `npm start` | Perform A2 live via the same normal UI. Record provider, model, date and evaluated behavior, never its key. |
| toolkit/templates/basic/ and each game root | `npm ci`, `npm run check`, `npm test`, `npm run build`, `npm run dev`, `npm run preview` | Dev and preview are alternative foreground commands. Build outputs dist/. Preview serves those files over loopback HTTP. Pure rules can be tested without a graphics context. |
| Each game root | After build: `npx playwright install chromium`, `npm run test:browser` | webServer starts the preview; the spec operates real controls and saves browser evidence under test-results/. |
| First reference with an extracted asset | `npm run capture:waymarker` after build and browser install | A dedicated Playwright spec opens the preview scene, sets named views and writes front/side/three-quarter/game images. README gives the exact preview URL. No capture dependency in the distributed runtime. |

Implement check as `tsc --noEmit`, unit tests using explicit Node test paths/globs for the project's TS tests, game build/preview as `vite build` / `vite preview --host 127.0.0.1`, and test:browser as `playwright test` against the built output. Keep unit and browser suites in distinct directories. Set Vite base to `./` for standalone games; resolve asset URLs through imports or relative URLs that also work under a subdirectory. Exclude the asset-preview scene from a delivered standalone game unless the designer needs it. Studio's production start serves only its built client and local API. Normal installation must not run tests or require a key.

## 8.2 Recurring reference-game work package

Create one independently assignable R<n> task for each additional reference game selected by the owner.

Each task must identify:

- The reference game and the bounded playable experience.
- Existing Toolkit capabilities considered for reuse.
- The new game-specific implementation required.
- New extraction candidates discovered during development.
- Existing modules that may need merging, splitting or interface revision.
- Existing consumers that require regression testing.
- The documentation, assets, Skills and examples to update.

The task is complete when:

1. The reference builds and runs independently.
2. The owner has played the intended interaction and provided observations.
3. Reused capabilities and newly created capabilities are recorded with their actual source paths and consumers.
4. The architecture review in §5.3 has been performed.
5. Any justified merge, split or refactor has been tested in all affected consumers.
6. CATALOG.md and relevant examples describe the current canonical implementations.
7. The handoff includes commands, observed results, screenshots where relevant and unresolved issues.

A reference task does not need to introduce a new reusable module or refactor an existing one to pass. A well-supported decision to keep an implementation game-local is also a valid engineering outcome.

These recurring tasks are separate from the initial P0–P4 delivery. They must not expand the scope of the first Minecraft implementation.
