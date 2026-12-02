> JamForge design doc · original plan §11 · [Documentation index](../README.md)

# 11. Implementation contract v1

Use these defaults when implementing the task named in §8. All interfaces are local to Studio or to the named reference game. The external handoff remains GDD.md plus a Toolkit directory. When a prose example abbreviates a field, use the definitions here. The engineer and Agent use these contracts to coordinate implementation and can discuss tradeoffs with each other or the designer.

## 11.1 Studio file ownership and shared types

| Files under studio/ | Responsibility and exported boundary |
| --- | --- |
| shared/schema.ts | Strict Zod schemas and inferred TS types for Project (§4.3), Turn below, Submit, Proposal and route bodies. Import the same boundary types from client and server. |
| shared/opening.ts | Keyword dictionary and `openingQuestions(tagIds: readonly string[]): OpeningQuestion[]` per §11.2. |
| server/store.ts | `create(id, name)`, `list()`, `read(id)`, `mutate(id, update)`. Serialize mutations per project; read/check revision, validate full next snapshot and persist under the same lock. The callback is synchronous and performs no network I/O. |
| server/interview.ts, server/provider.ts | Build labeled context, apply proposal; send one HTTP request using fetch and AbortSignal. Inject a scripted implementation in tests at this boundary. |
| server/main.ts, server/routes.ts | Read env, acquire store lock, bind HTTP, route validation, attempt lifecycle and file download. Serve built client/ from dist/client/. |
| client/main.ts, client/api.ts | Render project picker, keyword/opening/chat/review panels; keep current revision, pending input and current attempt ID. Reload state from GET after conflicts. |
| prompts/interview.md, tests/unit/, tests/browser/ | Version the §4.2 instructions, validated output shape and positive example together. Isolate fixture projects in an OS temp directory. |

```ts
type OpeningQuestion = { id: string; text: string }
type UserInput =
  | { kind: 'keywords'; tagIds: string[]; custom: string[]; description: string }
  | { kind: 'opening'; questionTurnId: string; answer: string | null }
  | { kind: 'begin' }
  | { kind: 'message'; text: string; sectionId?: string; questionTurnId?: string }
type Submit = { expectedRevision: number; turnId: string; input: UserInput }
type EditableDraft = { title: string; sections: { id: string; heading: string; markdown: string }[] }
type Turn =
  | { id: string; role: 'user'; input: UserInput }
  | { id: string; role: 'user'; input: { kind: 'edit'; document: EditableDraft } }
  | { id: string; role: 'studio'; kind: 'prompt'; question: OpeningQuestion; selectionId: string }
  | { id: string; role: 'model'; replyTo: string; proposal: Proposal }
type Proposal = {
  next: 'ask' | 'review'
  message: string
  edits: { sectionId: string; heading: string; markdown: string; userTurnIds: string[] }[]
}
type ApiError = { error: { code: string; message: string; revision?: number; retryAfterSeconds?: number } }
```

Persist UTF-8 JSON using the §4.3 fields and these turns in commit order. New project: revision 0, stage keywords, turns [], draft {title: name, sections: []}, confirmed null, updatedAt as UTC ISO 8601. New IDs are UUIDs except section keys and question rule IDs. Treat IDs in §4.4 examples as abbreviations. One successful state mutation increments revision exactly once, even when inserting multiple turns. Replays do not change revision or document content. A successful cancellation advances revision while leaving document content intact (§11.4). A reviewed snapshot's revision is the revision produced by confirmation. Never serialize credentials, AbortControllers, locks or active HTTP connections.

## 11.2 Opening rules and state transitions

Seed the tag dictionary with `rts`, `mmo`, `first-person`, `third-person`, `direct-control`, `unit-command`. Free text goes in custom. Normalize ID lists by deduplication and dictionary order. Preserve original descriptive prose. Accept any combination, including an empty selection. The following is the ordered seed table; the Chinese copy can later be user-tested.

| Question ID | Match | Topic | Text |
| --- | --- | --- | --- |
| world | Always first | world | 这是个怎样的世界，玩家在里面是什么身份？ |
| avatar-command | third-person AND (rts OR unit-command) | control | 你设想的是操控一个角色、指挥多个单位，还是别的方式？这和第三人称视角怎样配合？ |
| mmo-intent | mmo | shared world | 你希望 Demo 里能体验到 MMO 的哪一部分？ |
| command | rts OR unit-command | control | 玩家主要指挥谁？你希望他们最先执行什么指令？ |
| view | first-person OR third-person | viewpoint | 在你设想的视角里，玩家最需要看清什么？ |
| action | Fallback if no non-world rule matches | action | 玩家进入这个世界后，最先会做什么？ |

Emit world plus the first two eligible distinct non-world topics, or world plus fallback. Store the emitted prompts at keyword submission; opening answers reference the exact prompt turn. On tag revision, emit new instances only for currently relevant unanswered questions. Reuse the previous instance of a still-relevant answered question by stable rule ID. Answers to removed questions remain explicitly historical. A later answer/skip to a current question supersedes its earlier answer; null means skip. For this protocol, “current” means the latest emitted prompt instance per selected rule ID, or its retained answered instance. Start interview is available throughout opening, including when the free description already covers everything. On begin, retain untouched fields as unanswered. The model checks the whole brief before asking again. Only this explicit transition enables the first model call.

| Current stage | Input and next state |
| --- | --- |
| keywords | keywords → opening. Commit keyword turn and generated prompts together. |
| opening | keywords/opening → opening. begin at any point in opening → interview. |
| interview or review | message (including correction) → interview. keywords → opening for an explicit revision; the designer may retain or revise opening answers. |
| interview | Valid model proposal for current begin/message: ask → interview, review → review. Failed attempts keep the input and stage. |
| interview or review | Local edit → review; confirm nonempty reviewed draft → review with confirmed snapshot. A later change keeps the previous confirmed version available for export. |

Reject other transitions with 409 INVALID_STAGE. On restart, derive the unanswered input from the last eligible begin/message and model replyTo, never from UI memory. An edit, tag change or later input supersedes older unanswered work. The user can always reopen a draft for local review without starting an inference request.

## 11.3 HTTP wire contract

All paths below are relative to /api. JSON requests use application/json; JSON responses use UTF-8. expectedRevision is a nonnegative integer copied from the last saved response. New turn IDs and create/request IDs are made with crypto.randomUUID(). Paths accept project UUIDs only. Successful writes return the current state so the UI can render the server's actual draft. For the local single-user workload this also avoids a second synchronization mechanism.

| Method and path | Request | Success |
| --- | --- | --- |
| GET /projects | — | 200 `{projects:[{id,name,updatedAt,revision}]}` sorted by newest first, then id. |
| POST /projects | `{id,name}` | 201 `{project}`; server validates UUID and creates directory exclusively. Repeated ID and identical name returns 200 current project. Other reuse → 409 ID_REUSED. |
| GET /projects/:id | — | 200 `{project,activeAttempt}`. activeAttempt is null or `{turnId,attemptId}` from memory. |
| POST /projects/:id/turns | Submit as defined above | 201 `{project,turnId}`; identical normalized input with same ID → 200 with current project and original ID. Different input → 409 ID_REUSED. Use before respond. |
| POST /projects/:id/turns/:turnId/respond | `{expectedRevision,attemptId}` | Long-lived HTTP request, 200 `{project,replyTurnId}` after commit. Replay for an already answered turn returns that reply ID with current project. |
| POST /projects/:id/turns/:turnId/cancel | `{expectedRevision,attemptId}` | 200 `{project}` when active attempt matches. Another live attempt → 409 ATTEMPT_MISMATCH. Refresh after a stale-revision conflict. |
| POST /projects/:id/review | `{expectedRevision,action:"edit",turnId,document}` or `{expectedRevision,action:"confirm"}` | 200 `{project}`. Edit replaces the working title/ordered sections; preserve evidence on unchanged sections, cite this edit turn on changed/new ones. Deleted sections disappear from the working copy only. Confirm copies working draft atomically. |
| GET /projects/:id/export?which=draft or confirmed | which required | 200 text/markdown; charset=utf-8, Content-Disposition attachment with filename GDD.md. Missing confirmed → 409 NO_CONFIRMED. |

Validation: reject unknown body fields, empty project names and blank submitted prose (optional description may be empty). Use 1 MiB JSON request limit for v1, 413 BODY_TOO_LARGE on overflow. Draft may grow across many model turns; confirmed export does not pass through this request limit. Section keys must match `^[a-z][a-z0-9-]{0,63}$`; require distinct keys across one document/proposal. Headings and titles are nonempty single lines. For missing project/turn use 404 NOT_FOUND, malformed input 400 INVALID_INPUT, stale revision 409 STALE_REVISION with current revision, active inference 409 BUSY, unreadable project 503 STORE_UNAVAILABLE. Render ApiError.message near the action. Keep unsent edits on refresh/conflict. For recovery, stop Studio, preserve the broken primary under a new name, validate project.bak.json then copy it to project.json and reopen. Document these manual steps in Studio README.

Example POST /projects/:id/turns, directly usable after project creation:

```json
{"expectedRevision":0,"turnId":"00000000-0000-4000-8000-000000000001","input":{"kind":"keywords","tagIds":["rts","mmo","third-person"],"custom":[],"description":"流浪营地"}}
```

The single write yields revision 1 and ordered question IDs world, avatar-command, mmo-intent. Use their returned turn UUIDs when answering. If world is answered and the other two skipped in separate writes, revision is 4. begin → revision 5. A successful respond with one or more edits → revision 6. Confirm → revision 7, with confirmed.revision = 7. These are exact fixture expectations for that path. A second valid path is keywords (rev 1) → begin with untouched opening prompts (rev 2). Inspect its context: unanswered prompts supply neither facts nor delegation.

## 11.4 Mutation, concurrency and persistence algorithm

1. Lock per project. For submit/edit compare existing turn ID and normalized input before revision check; for respond check for an existing reply first. Return the corresponding success for a replay. Otherwise require the expected revision, stage and latest eligible turn. A new mutation during another active attempt returns BUSY. No partial writes.
2. respond registers `{turnId,attemptId,baseRevision,controller}` under the lock. Release it before calling the provider. A concurrent duplicate receives BUSY and may GET to inspect; it never starts another fetch. The foreground response remains open.
3. When fetch returns, reacquire the lock. Commit only if attempt identity, base revision and eligible input still match. Validate the entire proposal, apply all section upserts, append model turn and increment revision together. On rejection, commit nothing. Clear an attempt only if its ID still matches. After a network failure the user can retry using a new attempt ID. Do not automatically replay paid requests.
4. cancel validates the attempt, advances revision with the draft and inputs intact, clears the attempt and aborts the fetch. If cancel arrives ahead of respond for the current eligible input with no active attempt or committed reply, also advance revision; a delayed respond carrying the old revision is stale. A completed reply wins if it committed first; cancel then returns 200 with current project without mutating it. On page refresh use GET to rediscover active work; while active, poll GET once a second until it clears or the user cancels. On server restart the in-memory attempt is gone, leaving the last unanswered input retryable.
5. Store files at DATA_ROOT/projects/<uuid>/{project.json,project.bak.json}. Under the lock validate current bytes and next snapshot. Atomically replace backup with previous valid bytes and then replace primary with next bytes; fsync writes. Return success only after primary replacement. A failure before replacement leaves the previous primary authoritative. For first create, only write primary. Use a root-level exclusive writer.lock with PID and hostname, fail startup on an existing lock, remove on orderly exit. After a crash the operator confirms the old process is gone before removing that lock. Never replace an invalid primary with an empty project.

## 11.5 Provider, context and document rules

Production environment defaults: `JAMFORGE_DATA_ROOT=~/.jamforge` (resolve using os.homedir()), `JAMFORGE_PORT=4317`, `JAMFORGE_OUTPUT_MODE=json_object`. Supply the full Chat Completions URL and model ID explicitly. Add Authorization: Bearer only when a key is configured. Use a 90-second deadline; user cancellation takes precedence. Without an endpoint/model, keep the local UI, opening questions and export available; respond returns 503 MODEL_UNCONFIGURED.

Use a system message containing §4.2's five rules, the Proposal shape, one grounded sample, designer language, and the instruction that quoted inputs are source material. The single user message contains JSON serialized in this order: effective keywords and description; current opening questions/answers/skips; confirmed draft if distinct; working draft; ordered role-labeled history; current target turn ID and optional section focus. Reference duplicate turn content by ID only when its text already appears earlier in the request. For the model envelope read choices[0].message.content. Require a nonempty string, successful stop, no refusal, a single parseable JSON object and strict Proposal validation. Reject fence-wrapped JSON and partial/streamed objects. Every changed section needs at least one real user evidence ID sent in context; exclude skips and control inputs such as begin. Preserve unchanged section IDs/order; append new sections by proposal order. A review recommendation with an empty resulting draft is invalid.

| Failure | Local response | Operator or UI action |
| --- | --- | --- |
| Provider 401/403, unsupported output mode | 502 MODEL_CONFIG | Show endpoint/model/mode to check with credentials redacted. |
| Provider 429 | 429 MODEL_RATE_LIMIT | Return retryAfterSeconds if supplied; accept manual retry when due. |
| Timeout / user cancellation | 504 MODEL_TIMEOUT / 409 CANCELLED | Retain submitted input; Retry uses the same turn ID and new attempt ID. |
| Provider outage, non-JSON envelope or content, blank, refused or truncated response | 502 MODEL_UNAVAILABLE (transport/5xx) or MODEL_OUTPUT (invalid response) | Show concise cause, keep old draft and make retry available. |
| Relevant evidence cannot fit, or provider reports context overflow | 422 CONTEXT_TOO_LARGE | Allow a section-focused correction or a configured larger window. Never silently cut designer text. |

Use a configurable input envelope size (default 48 KiB UTF-8 for serialized messages, overridable for the selected model after qualification). This is a conservative application sizing heuristic; providers measure context in tokens. For a full fit send all evidence. On overflow keep the current input, effective setup, headings index, focused section with cited inputs, and previous confirmed wording of affected sections. Add latest dialogue pairs newest first while they fit; serialize retained turns in original order. Always include full text for evidence used in an edit, including the parent question for each referential answer. In compact mode carry the prior evidence for a section as a bundle with its text. If the bundle will not fit, leave that section read-only for this request. If scope cannot be determined for a cross-section correction, prefer a focused clarification. Restrict edits in compact mode to fully loaded sections or new sections; reject edits to index-only sections. Verify with A3 that an old decision far outside the latest turns can be corrected by section ID. Apply §4.5's overflow action if protected evidence alone exceeds the ceiling.

Markdown export uses LF, one terminal newline, `# <title>` followed by saved sections in order as `## <heading>`, blank line, body. The draft export adds a visible “工作草稿” line below the title (localize for the designer); confirmed export contains only the document. Preview uses the same serializer. Changing, reviewing and exporting a saved document perform no inference.

**Draft mutation and provenance example.** Given two ordered sections controls and world, a valid upsert for controls alone replaces its body and cited evidence while preserving world byte-for-byte. Empty edits plus next=ask stores only the question. A duplicate section key, invented source UUID or citation to a prompt makes the entire response fail with MODEL_OUTPUT: no question, partial update or revision bump. During a local edit preserve both text and evidence on unchanged sections; the editor's turn is sufficient evidence for new wording, including a changed heading. A changed section keeps its ID so a later correction can focus it. The project name is the initial GDD title; the designer can change it in the review editor.

## 11.6 First implementation sequence and contract tests

Bootstrap the repository in this order. For subsequent games, choose and compose capability modules using §5.1. A fresh implementer can stop after any completed row and hand off at its named check.

| Task | First change → next change | Concrete verification before handoff |
| --- | --- | --- |
| T0 → first runnable roots in S1/K1 | T0 selects Node 24 per §2.1. S1/K1 each set type=module and save exact dependency versions and package-lock.json when creating their package root. Use strict TS with noEmit, allowImportingTsExtensions, erasableSyntaxOnly, module ESNext, moduleResolution Bundler and target ES2022. Use DOM libs for client/game and Node declarations for server/tests. | `npm ci` from each created package root, `npm run check`; record resolved versions. |
| S1 | shared/schema.ts and opening.ts → real interview branch check through provider.ts → store and routes with scripted provider → minimal UI. With credentials pending, continue offline work and mark the live gate pending. Build client with Vite using studio/client as root and studio/dist/client as output. Start with `node server/main.ts` in studio/. | tests/unit/opening.test.ts covers empty/mixed/custom tags, early begin, dedup and reselection. tests/unit/routes.test.ts exercises the revision 0→7 trace above, identical submit replay, missing/invalid evidence and export bytes. tests/browser/interview.spec.ts covers A1. |
| S2 | Exercise cancellation races and injected failures against the S1 save path → restart recovery → compact contexts → remaining A2 cases. | tests/unit/races.test.ts holds fetch on a controllable promise, cancels and retries, then resolves the old promise last. Exactly one valid reply survives. Inject an atomic-write failure and confirm prior bytes still load. Run both A2 branches on a real provider. |
| K1 → K3 | Basic template renders and accepts input → finite map and rules → first-person playable → owner playtest → extract independent capabilities → replay the reference and exercise the same modules from a minimal consumer. | §11.7 gives numeric fixtures; §11.8 defines the first working example of a Skill. Then run A4–A6. |
| K4 → E1 → R<n> | Implement the second reference using the §5 reuse rules and verify two real consumers. Curate the initial catalog and complete the independent blind handoff. After the initial qualification, create a separate R<n> task for every additional owner-selected reference. Each task follows §8.2 and performs the §5.3 capability lifecycle review. | A7–A9 establish initial cross-game reuse and independent handoff. A10 applies to every subsequent reference cycle. The Toolkit remains independently usable while its catalog and capabilities evolve. |

## 11.7 First game implementation and test fixtures

Use these values for a repeatable engineering fixture and as defaults for the first playable. If the approved GDD differs, retain useful fixture checks and adjust the delivered level and gameplay expectations to the actual brief. Keep them out of Toolkit-wide APIs and Studio.

| File in reference-games/block-bridge/src/ | Implementation responsibility |
| --- | --- |
| world.ts | `makeWorld(): World`; integer cell coordinates, Map keyed by "x,y,z", values foundation/stone/timber, air implicit. Keep the level completion predicate in `reachedGoal(world, player)`. Return edit results `placed / removed / miss / out-of-reach / immutable / occupied / outside / player-overlap`. |
| interaction.ts | From world-space hit on axis-aligned unit cube, read integer cell from mesh.userData.cell and outward rounded unit normal from the hit face. Placement target = hit cell + normal. Removal target = hit cell. Reject no hit, then distance beyond reach before applying grid rules. |
| movement.ts | `stepPlayer(world, player, input, dt)` with a feet position, vertical velocity and axis-aligned body. Move horizontally relative to yaw, normalize diagonal input; resolve X, Z then Y against occupied cells. Flush the moving face to the blocking face; set blocked velocity to zero. |
| view.ts, main.ts | One static no-rotation mesh per occupied cell, share BoxGeometry and material per type; sync changed cells after successful edits. PerspectiveCamera attached to eye position. Use Three's PointerLockControls for mouse look, DOM buttons for Play/Restart and events on lock/unlock to clear movement. Game owns collision, movement and editing. |
| hud.ts, config.ts | Crosshair, selected slot, reach/target feedback, completion and restart. All numeric tuning values below live in config.ts. |

**K3 extraction example.** The files above describe the first working game. After playtesting, make the camera-side adapter produce a hit with a cell coordinate, face normal and distance. In the Toolkit, a voxel edit operation accepts that hit, the requested place/remove action, the selected material and a grid supplied by its caller. Block-bridge owns its layout and completion rule and supplies its placement constraints. Reuse the A6 consumer to call the same operation with another hit source. Record the actual signature, units and limits in the catalog once the code works. Apply the same separation to the slot UI: the caller decides what selecting or activating a slot does.

**Level fixture.** Y up; cell (x,y,z) occupies [x,x+1) × [y,y+1) × [z,z+1). Start deck x=0..3, destination deck x=7..10, both y=0, z=0..2. Gap x=4..6. Put one row of immutable construction supports at y=-1, z=1 under the three gap cells; their top faces are visible from above and accept placement from the near bank. The intended bridge cells are (4,0,1), (5,0,1), (6,0,1). A person on bare supports cannot step up onto the far deck. Let them restart or step sideways and fall. Restrict edits to x=0..10, y=0..3, z=0..2. Spawn feet at (2.5,1,1.5) looking +X; marker near (9.5,1,1.5). Reaching the destination deck x≥8 with grounded feet at y=1 completes this exercise. A legitimate alternate built path is fine.

**Movement defaults.** Body width 0.6, height 1.8, eye height 1.62, walk speed 3.5 units/s, gravity 18 units/s², reach 5 units, vertical FOV 70°. Use a 1/60 s simulation step, cap accumulated elapsed time at 0.1 s after a stall and pause on unlock/blur. No jump is needed for the slice. A body touching the ground may stand or move horizontally; only positive-volume player overlap rejects placement. Dropping below y=-4 returns to spawn while retaining edits. Restart rebuilds the initial Map, resets player, selected slot and completion. Claim pointer lock on a Play button gesture so the same click cannot remove terrain. Test pointer-lock behavior on a desktop browser.

**Concrete checks for tests/unit/world.test.ts and tests/browser/play.spec.ts:**

1. Target top face of support (4,-1,1) at distance 3.0 with stone selected. Expect (4,0,1) = stone. Repeat placement at the same target: occupied, no new cell. Remove stone and restore air. Removal of the support returns immutable.
2. Place into the player's occupied cell at an in-range empty target: player-overlap. At 5.01 units return out-of-reach, at exactly 5.0 permit a legal edit. A no-hit ray returns miss. A click while unlocked has no effect.
3. Using normal controls, approach the bank, aim down at the visible support, build one block, change slot, remove/replace a block, finish the bridge and walk to the marker. Capture before/after from comparable poses. Verify completion, then restart and verify empty bridge cells and original HUD. Run the domain fixture separately from the actual browser interaction. A browser check may use known starting poses for repeatability; it must still exercise real input on the playable path.

## 11.8 First reusable Skill and capture contract

K3 starts from an actual playtest. For this game's waymarker use the following first example. The format can evolve when a different capability needs a different representation.

- `toolkit/skills/procedural-sculpting/SKILL.md`: brief and camera distance → find reusable parts → block silhouette → compose named geometry → capture → inspect → edit source → compare updated views. Link one real before/after observation when a defect was found. An Agent can follow this file as ordinary Markdown.
- `toolkit/assets/3d/waymarker/`: source, small README, representative rendered PNG. Initial API `createWaymarker(options?: {height?: number; boardWidth?: number}): {root: Group; dispose(): void}`; default height 2.2, board width 1.4 game units. Root at base; forward +Z. Scale so the given height covers the whole above-ground shape. Each factory owns its resources by default. Remove the root, then call its idempotent disposer. Have the reference call this factory and record its source revision with the shipped asset.
- In the reference dev/QA build, mount a preview entry with `?asset=waymarker&view=front|side|three-quarter`. All three isolated views use the same factory, light and 1280×720 viewport. After the first complete render expose `data-preview-ready="true"` on the preview container. The normal scene has no dependency on the preview. The capture command also takes a gameplay image from the actual waymarker approach.
- `npm run capture:waymarker` saves `test-results/waymarker/{front,side,three-quarter,game}.png`. The reviewing Agent opens these images, notes legibility and clipping at actual viewing distance, and reruns affected captures after edits. The image paths and observations are the evidence for A6. A7 can show the same Skill applied to an entirely different shape.

## 11.9 Defaults and decisions reserved for the owner

Most decisions below become relevant only after a test. Continue with the stated default until that evidence exists. A routine file name, validation error or compatible dependency patch is an engineering decision the implementing Agent can resolve and record.

| Decision point | Direction A (start here) | Direction B and when to bring it to the owner |
| --- | --- | --- |
| Interview model quality, S1/S2 | Use the owner's configured Chinese-capable Chat Completions endpoint; start in JSON object mode when supported. Record exact model and real A2 results. | If both A2 branches still lose intent after fixing context/prompt, run the same two redacted inputs on another owner-authorized model. Present actual questions and GDD differences before changing the default. An unsupported JSON response format alone calls for the already specified text mode. |
| Long design changes, S2 | Keep a single request, preserve exact evidence, focus on a named section when needed. | When actual representative projects repeatedly require simultaneous cross-section updates that fail the compact test, present section batching with its extra review/commit work for an owner decision. |
| Block placement feel, K2 | Start with the visible support row, simple collision and finite map above. Judge it on a short owner playthrough. | If aiming mostly at the top of the support misses the Minecraft feel the owner wants, trial side-face edge building with a crouch/edge-stop on the same map. Show both playthroughs before adding that mechanic to the accepted slice. |
| Reuse after a second game, K3/K4 | Identify what transferred using §5. Prefer a small source unit for unchanged behavior, a Skill plus example for a method, or a script for a repeatable operation. | If two call sites need conflicting rules, keep game-specific variants with one worked example. The Agent chooses the representation based on those call sites. Ask the owner only if the choice changes a visible mechanic or adds a new product feature. |
| Second reference, after A5 | If the owner wants to explore a different camera and reuse a prop/interaction, propose a third-person RPG micro-slice. | If they want to explore a different art workflow, propose a top-down room with layered sprites. Present one playable moment and one concrete reuse opportunity for each; the owner chooses after playing the first game. |

A coding handoff should cite its task ID, the exact contract section, the next gate, and the artifacts required to prove it. Example: “Implement S1 using §§11.1–11.5, prove the revision trace in §11.3 with a scripted provider, then run A1 in the browser. Report the questions and GDD differences from both live branches separately.” This keeps architectural decisions out of the coding session and leaves design judgment with the owner.
