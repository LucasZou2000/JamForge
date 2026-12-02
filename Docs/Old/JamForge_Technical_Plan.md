# JamForge implementation plan

**Status:** ready for engineering handoff, 2026-12-03. The workspace contained the [requirements handoff](../../JamForge_Astra_Handoff.md) only. All directories, scripts, interfaces, fixtures and gates described below are deliverables to implement. No product build, provider qualification or playtest is claimed by this plan.

**Start here:** implement T0, then S1 and K1. The same engineer and Coding Agent can work through both tracks and consult the designer throughout. Ship the first usable interview and the first browser prototype before extracting a library. Task dependencies are in §8. Pass criteria are in §9. **For implementation, use §11 as the normative v1 contract.** For the initial Studio task use §§11.1–11.5 and the S1 row of §11.6. Start with full short-session context, safe local saves and the real interview check. S2 owns compact-context handling and extended recovery tests. For Toolkit use §§5–7 and §§11.7–11.8. Use §11.9 for decisions that depend on an observed result.

**Initial delivery and long-term scope.** P0–P4 define the initial engineering and qualification path, not the end of Toolkit development.

At the end of P1, the owner has used Studio to export a Minecraft-style GDD, played the engineer's implementation, and can give another engineer independently usable capability modules, editable assets, proven working methods and a playable example of their assembly.

P2 validates actual cross-game composition through a second reference. P3 curates the capabilities demonstrated by real use. P4 verifies that an independent external Agent can use the exported GDD and Toolkit to build and iterate on an unseen brief.

Passing P4 establishes an independently usable initial Toolkit. It does not freeze the architecture, close the reference-game programme or declare the Toolkit complete.

After the initial P0–P4 path, continue owner-selected reference-game development as described in §7 and the recurring work packages in §8. The Toolkit is expected to evolve through repeated game implementations, capability extraction, module consolidation, splitting, refactoring and cross-game regression. There is no predetermined final game count or fixed completion date.

## 1. Product contract and ownership

| Owner | Inputs | Work | Deliverable / stopping point |
| --- | --- | --- | --- |
| Designer + local Studio | Selected game keywords, world premise and the designer's own words | Studio generates opening questions from keyword selections. A model uses the resulting context to clarify design intent. The designer can inspect and correct the draft at any time. | A complete, standalone Markdown design document in the designer's language. Studio can close here. |
| Designer | Reviewed document | Give the GDD and Toolkit to the engineer working with the external Coding Agent. | The recipient can read the entire brief without a Studio project or chat history. |
| Engineer with an external Coding Agent | Any GDD plus Toolkit, or a short description of a familiar mechanic | The engineer maps requested player actions to catalog capabilities, clarifies intent with the designer and owns the playable result. The Agent edits files, runs commands and inspects the game in its own Harness. | Playable static website, editable sources and dependencies, build/run instructions, differences from the brief. |
| Designer + external Agent | Playable build and playtest feedback | Iterate directly in that Harness. | Updated game. Update the Markdown separately if the designer wants it maintained. |

**Frozen:** single user on a local machine, intelligent recursive interviewing, Markdown handoff, independent repository-first Toolkit, Three.js browser prototypes, editable procedural 3D, AI-image-first 2D, real browser verification, reference games and actual cross-game reuse. The designer owns creative intent, taste and scope.

**Engineering choices in this plan:** one Git repository, two independently usable directories, TypeScript, local files, one ordinary chat-completion adapter, independently buildable games and reuse selected per capability. The owner chose Minecraft as the first reference. The bounded building exercise in §7 is an implementation proposal. Examples of games, interview answers, APIs and art briefs below are implementation fixtures, not requirements for future GDDs.

**Dependency boundary:** no Studio import in a game, no Three.js import, runtime capability query or renderer vocabulary in the interviewer. An unseen mechanic gets exactly the same interview treatment as a familiar one. After reference playtests, curate proven capabilities into optional, human-worded starting choices through a reviewed text edit. Initial genre keywords express design interests; implementation-backed presets link to a verified catalog entry in the maintainer notes. It never limits what the designer can describe or determines when the interview is complete.

**Excluded from this project:** game engine, Agent/Harness, Agent launcher, developer chat, development process control, integrated preview, automated game factory, compulsory design IR, cloud accounts, automatic fun scoring. Unity Production Pipeline is a separate project.

## 2. Decisions and upstream evidence

These are integration choices. Upstream documentation establishes API behavior. P0 still has to establish that the selected package set works together on the target machine.

| Decision | Selected path and reason | Alternative and trigger for reconsideration |
| --- | --- | --- |
| ADR-01. Local Web | One Node 24 LTS process serves a Vite-built, vanilla TypeScript form/chat/draft UI and a small Express 5 JSON API on loopback. Native HTML forms and CSS suffice. Use the built UI even during the first vertical slice. [Node release lines](https://nodejs.org/en/about/previous-releases) · [Express static files](https://expressjs.com/en/starter/static-files/) · [Vite static build](https://vite.dev/guide/static-deploy.html) | React is reasonable once editing needs complex shared view state. Fastify's route schema facilities would duplicate validation already needed at the model boundary. Raw Node HTTP would put body limits, routing and static serving back into project code. [Fastify validation](https://fastify.dev/docs/latest/Reference/Validation-and-Serialization/) |
| ADR-02. Project persistence | One UTF-8 JSON snapshot per interview, one atomic replacement per mutation. Files open directly for diagnosis and backup. npm's write-file-atomic uses a temporary file, optional fsync and rename. Use default fsync. [write-file-atomic](https://github.com/npm/write-file-atomic) | SQLite becomes useful if cross-project queries, multi-writer access or measured rewrite cost appears. The initial project picker reads each project snapshot on demand. [SQLite guidance](https://www.sqlite.org/whentouse.html) |
| ADR-03. Interview inference | Server-side fetch to a configured Chat Completions endpoint. One non-streaming request per normal turn. Local Zod validation before applying changes. Choose JSON object or plain-text JSON per tested provider. DeepSeek documents blank JSON-mode responses and a prompt requirement. OpenAI distinguishes JSON mode from schema adherence. Anthropic documents compatibility limits. [DeepSeek JSON Output](https://api-docs.deepseek.com/guides/json_mode/) · [OpenAI structured outputs](https://developers.openai.com/api/docs/guides/structured-outputs) · [Anthropic compatibility](https://platform.claude.com/docs/en/cli-sdks-libraries/libraries/openai-sdk) · [Zod parsing](https://zod.dev/basics) | Native strict schema is an optional improvement for a qualified model. No orchestration SDK is necessary. Support another native protocol only when a real provider need appears. Parser success establishes shape. Designer review establishes fidelity. |
| ADR-04. Game runtime | Imperative Three.js, WebGLRenderer, Vite static bundle, regular DOM/CSS HUD. Current WebGLRenderer needs WebGL 2. Use ordinary scene objects, cameras and math directly. [WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html) · [Vite production build](https://vite.dev/guide/build.html) | React Three Fiber is useful inside React-hosted games. It adds a second programming model to these copyable examples. Use an occupancy grid and simple voxel collision checks for the first slice. Evaluate Rapier per game when dynamic collision response becomes real work. [R3F](https://github.com/pmndrs/react-three-fiber) · [Rapier JS initialization](https://rapier.rs/docs/user_guides/javascript/getting_started_js/) |
| ADR-05. Distribution | Plain Markdown catalog indexed by player action, camera, input, UI or asset. Link each entry to independently usable source or instructions and a runnable consumer. Select the reuse form per capability (§5). Distribute each runnable template/game as an independent npm project. Explicit README links work even when a host ignores AGENTS.md or skills. [AGENTS.md convention](https://agents.md/) · [npm ci](https://docs.npmjs.com/cli/v11/commands/npm-ci/) | Published packages, a generator CLI, workspaces and a separate registry add release, linking or bootstrap steps. Reconsider packaging only if synchronizing real consumers regularly becomes costly. |
| ADR-06. Verification | Node's test runner for file operations, protocol and pure game rules. Playwright Test with its matching Chromium for real input, visible state and screenshots. An Agent's own browser tools can do exploratory work. [Node test runner](https://nodejs.org/api/test.html) · [Playwright browser binaries](https://playwright.dev/docs/browsers) · [Playwright webServer](https://playwright.dev/docs/test-webserver) | Vitest is a reasonable replacement if tests start depending on Vite transforms. Avoid a universal simulation/debug API. Screenshot comparisons vary with browser, OS and GPU. [Vitest requirements](https://vitest.dev/guide/) · [Playwright visual comparisons](https://playwright.dev/docs/test-snapshots) |

### 2.1 Initial dependency set

Research snapshot, not a pre-existing lockfile. Bootstrap on the latest patched **Node 24.x at or above 24.15** with its npm. Record the exact Node version in each independently runnable root. This workspace reported Node 25.2.1 and npm 11.6.2, so explicitly switch Node for P0. Use ES modules, native erasable TS for the server and unit tests, explicit `.ts` relative imports, `import type`, `tsc --noEmit` and strict checking. Avoid runtime TS constructs requiring transformation in code executed directly by Node. Vite bundles browser code. [Node 24 TypeScript support](https://nodejs.org/dist/latest-v24.x/docs/api/typescript.html) · [Vite 8 requirements](https://vite.dev/blog/announcing-vite8)

| Packages and scope | Research baseline for P0 | Upstream license / source |
| --- | --- | --- |
| three, game runtime only | 0.187.0, pair with a published @types/three 0.187.x. Declaration source uses a development suffix. Resolve an actual npm patch. Keep addons and core on the same Three release. | MIT. [three metadata](https://registry.npmjs.org/three/latest) · [declaration series](https://raw.githubusercontent.com/DefinitelyTyped/DefinitelyTyped/master/types/three/package.json) |
| vite, typescript, both development roots | 8.4.1 and 7.0.2 respectively. Vite 8 accepts Node 24. Vite's transform needs a separate type check. | MIT and Apache-2.0. [Vite metadata](https://registry.npmjs.org/vite/latest) · [TypeScript metadata](https://registry.npmjs.org/typescript/latest) |
| express, zod, write-file-atomic, Studio server only | Express 5.3.0, Zod 4.6.x, write-file-atomic 8.x. Match declaration packages to runtime majors where external declarations are needed. | MIT, MIT, ISC respectively. [Express metadata](https://registry.npmjs.org/express/latest) · [Zod manifest](https://raw.githubusercontent.com/colinhacks/zod/main/packages/zod/package.json) · [atomic writer and Node floor](https://raw.githubusercontent.com/npm/write-file-atomic/main/package.json) |
| @playwright/test, development only | 1.65.2 with its Chromium revision. Run the browser install after installing the lock. | Apache-2.0. [Playwright metadata](https://registry.npmjs.org/@playwright/test/latest) · [browser installation](https://playwright.dev/docs/browsers) |

At T0 verify registry versions, peer ranges and engine floors with `npm view <package>@<version> version engines peerDependencies license`. Resolve ranges once, save exact direct versions and commit each runnable project's package-lock.json. If a declaration patch or native binary is unavailable for the target, choose the nearest supported matching series, then run the entire P0 gate and record the working set in the README. Later installations use `npm ci`. Preserve upstream notices for copied third-party sources/assets in each delivered game. JamForge's own publication license is an owner's distribution decision.

## 3. Physical layout and independence

Target tree, created as it acquires real content:

```text
JamForge_Astra_Handoff.md                 original requirements
Docs/Technical/JamForge_Technical_Plan.md this plan
README.md · AGENTS.md                     entry links and stable project rules
studio/                                  own package.json, lockfile, README
  client/                                forms, interview, review, Markdown download
  server/                                HTTP routes, project store, turn handling, model fetch
  shared/                                project/turn types, keyword list and opening question rules
  prompts/                               interviewer instructions + short grounded examples
  tests/                                 scripted provider, integration tests, browser specs
toolkit/                                 usable as a copied directory
  README.md · AGENTS.md · CATALOG.md
  templates/basic/                       one standalone Vite/npm game
  components/                            extracted TS modules and use notes
  assets/3d/ · assets/2d/                source factories or images, usage and previews
  skills/                                plain Markdown recipes linked from README
  reference-games/                       playable integration examples that exercise Toolkit capabilities
```

Studio has no runtime or build import from toolkit/. Toolkit has no required root install. A generated game contains its own sources and lockfile. npm/Chromium downloads may require network during setup. Once installed, building and running the game requires no Studio, hosted assets or model account. Serve builds over local HTTP. A double-clicked file URL is outside the supported run path.

For project rules, keep global AGENTS.md untouched. Root AGENTS.md links to this plan and active work if tracked. Toolkit's local rules cover reuse, asset source, validation and handoff. Link the same rules from its README for readers without instruction discovery. Record recurring lessons where they apply. Keep per-run evidence with its game or test run. Use Chinese for designer-facing quickstarts and labels by default, English for source-facing instructions, and the designer's chosen language for the GDD.

## 4. Studio design

### 4.1 From game keywords to the first model question

The project picker offers New and Open. A new project follows these steps. Reopening restores the saved step and answers.

1. **Pick game keywords.** Show a small grouped multi-select on the first screen. Start with familiar labels such as RTS and MMO (genre or reference), first/third person (viewpoint), and direct control or unit commands (interaction). Allow mixed choices across groups, custom keywords, undecided groups and an optional free description. The designer decides when enough is selected. These labels describe their idea. Selecting MMO alone does not establish that a prototype needs a network backend.
2. **Ask about the world first.** On Continue, local application code selects a short set of opening questions. Lead with the premise: “这是个怎样的世界，玩家在里面是什么身份？” A designer can answer in prose, skip, or say that the game is abstract. Then show up to two relevant starting questions based on the tags. This opening works with the model endpoint disconnected.
3. **Assemble the first inference context.** Persist active tags and custom text, the exact displayed questions, which were answered or skipped, verbatim answers, and any free description. Label each item by author and source. Send these alongside the interview instructions and saved draft. A generated question contributes context; only a designer's selection or answer can support a design decision. A skip leaves an issue open. A blank opening field can remain unanswered when the designer moves on. Keep unanswered, explicitly skipped and explicitly delegated distinct.
4. **Begin adaptive follow-up.** Ask about what remains unclear in this particular combination. A complete description can proceed directly to review even if some local prompts were left unanswered. Update the working draft as the conversation develops. A Draft tab or panel is always available for inspection and correction. Sending an answer never opens a mandatory approval step. When ready, the designer reviews the complete document, confirms and downloads it. Draft export remains available earlier.

Implement the opening with a small ordered table in Studio and a pure function such as `openingQuestions(tags)`. Each record has a stable question ID, a tag match and display text. Emit the world question first, then matching prompts in priority order, deduplicated by topic. Use a neutral player-action question when no rule matches. Custom tags still reach the model. Keep the table editable alongside the UI copy. No combinations matrix or secondary inference call is needed.

**Worked input:** RTS + MMO + 第三人称. After the world question, suitable local prompts are “你设想的是操控一个角色、指挥多个单位，还是别的方式？这和第三人称视角怎样配合？” and “你希望 Demo 里能体验到 MMO 的哪一部分？” Suppose the answers name a wandering settlement, signal flags, and a busy camp whose inhabitants may all be NPCs. The first model question might be “玩家举旗以后，怎样看出是哪一队接到了命令？” Treat a tag as a clue to ask about. Only record a choice of player role, command system or network behavior when the designer describes or accepts it. The camp example can retain its MMO reference and atmosphere without inventing multiplayer. If the designer instead describes several real players sharing command, the next question should follow that choice.

Use ordinary forms, labeled loading/retry/cancel state, text-safe rendering and a readable Markdown view. Preserve a failed submission's input. When the designer edits earlier tags, retain prior answers and the exact prompts they answered. Regenerate unanswered opening prompts from the new selection, mark old selections superseded, and pass the correction to the next model turn. A tag edit must not erase a settled creative decision silently. A chat reply carries the question turn ID shown above its input; a standalone correction can omit it. Store both sides together in compact inference context, so “第二种” retains the meaning the designer selected. The designer reply is the evidence; the linked question supplies its meaning. Validate the question reference within this project.

### 4.2 Interview behavior is a product requirement

Build the prompt around a single decision: **What is the most consequential thing I still cannot describe about the player's intended experience?** The model should use the designer's own nouns, ask one focused question in the user's language, and explain alternatives only when they help the designer express a choice. A mechanism outside the repository, a non-numeric specification or an unusual visual style is valid.

1. Read the latest correction first, then confirmed decisions, current draft, unresolved items and relevant dialogue. Distinguish designer statements, examples, interviewer suggestions and explicitly delegated details.
2. Check whether a person could describe a representative playable moment: player action, perceptible result, relevant rules/feedback, and the slice's intended boundary. Check visibility, narrative, progression or audio only when consequential to this particular concept. An exploratory experience may have no win state.
3. Select the uncertainty most likely to change that moment. Resolve a contradiction before propagating it. If several interpretations fit, ask about the observable difference. Accept a clear behavioral or visual reference without forcing a number.
4. Amend only the affected sections, cite the supporting user turns internally, and carry forward unchanged decisions. Never elevate an example or an unaccepted suggestion into a design fact. Record delegation and genuinely open choices explicitly.
5. Preserve the designer's wider game concept as well as the intended playable slice. For example, if the designer specifies persistent settlements for the full game and one offline camp for the demo, retain both with their respective scope. Ask where the boundary lies only if it affects delivery. Recommend review once the supplied design is faithfully recorded and a developer can explain the playable moment. The designer can correct, continue, accept or export a working draft. The model cannot finalize the document for them.

**Example acceptance conversation** (invented fixture). Designer: “希望遗迹让人感觉渺小。” A useful follow-up asks whether this is a visual impression or an inability to act. After “视觉，而且站在脚下看不到顶”, ask how the player looks up or moves to see it. If the answer is “第三人称，自由转动；镜头距离你们定”, record those two decisions and camera distance as delegated. Do not invent a building height, a combat loop or a camera angle. Later “改成第一人称，仍能自由抬头” changes only the viewpoint and affected passages. End if the rest of the slice is already clear. This fixture tests adaptivity across turns, not exact phrasing.

### 4.3 State and document authority

A project is one versioned snapshot. Its disk and read-API shape is below; §11.1 defines Turn.

```ts
type Section = { id: string; heading: string; markdown: string; userTurnIds: string[] }
type Draft = { title: string; sections: Section[] }
type Project = {
  schemaVersion: 1
  id: string
  revision: number
  name: string
  updatedAt: string
  stage: 'keywords' | 'opening' | 'interview' | 'review'
  turns: Turn[]                    // includes tag revisions, shown local prompts, answers and skips
  draft: Draft                     // variable sections, current working text
  confirmed: { revision: number; draft: Draft } | null
}
```

Turn records keep the original text, role, stable ID, parent/answered question if present, and completion state. Store effective tags and opening answers as labeled designer turns, and local question text as Studio-authored. Resolve effective values in revision order. A resumed opening uses the saved wording for answered questions. Store designer edits as user turns too. Section IDs exist solely for editing Markdown. Headings are free text. No machine representation of mechanics is required. Preserve exact approved content as a separate snapshot. New input marks the working draft under review. A review shows changes since last confirmation, including removals; accepting it performs one local save. Confirmation of the initial document is one action, not an approval dialog after every answer.

Use a server-owned data root outside the checkout (e.g. `~/.jamforge/projects/<uuid>/project.json`, overridable by a server startup setting for tests). API takes validated UUIDs, never client-supplied file paths. Restrict resolved project paths to the root, reject symlinked project entries, keep a single Studio writer process per root (one supported local instance; refuse a second writer using an exclusive lock with documented stale-lock recovery). Within it serialize each project's read/check/write. Pass expected revision on mutations, return 409 with latest revision for a stale tab. Preserve the prior valid snapshot as a recoverable backup before replacing the primary. On corrupt/unknown schema, leave original bytes in place; offer explicit backup recovery on a validated copy. Put the model key in process environment or a private untracked env file. Do not use VITE_-prefixed keys. Bind 127.0.0.1, serve UI and API from the same origin, verify Host and browser mutation Origin, and keep the data root out of the static tree. [Vite env exposure](https://vite.dev/guide/env-and-mode)

### 4.4 Inference and local protocol

Keep one small server function, e.g. `interview(context, signal): Promise<Proposal>`. Configure `JAMFORGE_CHAT_URL` (full endpoint), `JAMFORGE_MODEL`, `JAMFORGE_API_KEY` and `JAMFORGE_OUTPUT_MODE=json_object|text` on the server. Provide a redacted configuration example for one qualified hosted endpoint and allow a user-selected local endpoint. Document that hosted inference sends interview content to the configured provider. Credentials and provider responses are never included in exported Markdown. No tools, streaming, browsing or game development instructions in this request.

Illustrative later Chat Completions turn (shortened context, fictional IDs). At the first call, also include the §4.1 opening transcript and effective tags:

```json
{
  "model": "<configured-chat-model>",
  "stream": false,
  "response_format": {"type": "json_object"},
  "messages": [
    {"role": "system", "content": "Interview the designer in their language. Return JSON using the supplied interview contract. Ground draft edits in the cited user turns. Ask one consequential question or recommend review."},
    {"role": "user", "content": "Working sections: none. Designer u1: 希望遗迹让人感觉渺小。 Designer u2, replying to the visual-vs-mechanical question: 是视觉上的，站在脚下看不到顶。"}
  ]
}
```

In production include the exact response contract, a short example, clearly labeled section IDs and original dialogue roles. Omit response_format in text mode. Send only options supported by the selected endpoint. Parse the provider envelope first, then validate the assistant content locally. Example parsed content:

```json
{
  "next": "ask",
  "message": "玩家站在遗迹脚下时，你希望他们怎样操作镜头来看这座建筑？",
  "edits": [
    {"sectionId": "visual-intent", "heading": "遗迹的尺度感", "markdown": "玩家在遗迹脚下看不到建筑顶部。视觉尺度差用于表现渺小感。", "userTurnIds": ["u1", "u2"]}
  ]
}
```

Validate `next: "ask" | "review"`, a nonblank message and an edits array (empty allowed). In review mode the message describes what is ready and any explicitly open items. Upsert whole sections atomically by ID; preserve all untouched sections and order, append new IDs. Reject duplicate IDs in a proposal and unknown or non-user evidence IDs. The context builder issues stable existing IDs; new IDs must be simple unique labels. Explicit section removal or reordering can be done by the designer in Review. Reject malformed or overly large bodies before mutating the draft. IDs prove provenance is checkable; they do not prove the sentence follows from the source.

Client flow: save the designer's turn, use its returned revision to request a reply, then display the committed draft. Review and export are local operations. Implement the wire formats, retry and conflict behavior from §§11.3–11.5. Keep the network wait outside the save lock.

### 4.5 Long sessions and export fidelity

Include the effective keyword selections and relevant original opening answers in both short and long contexts. For short sessions send the complete conversation, current draft, confirmed content and latest input, deduplicating overlap. For long ones use the configured model's usable context window, reserve output space, and select related sections with their exact supporting turns plus recent dialogue and a compact index of other headings. Always protect the latest correction, the decisions it affects, unresolved contradictions, explicit delegation and links to the exact retained evidence. A summary of earlier conversation may aid navigation, never override a designer quote. Start with section IDs, recent turns and plain text matching. No vector service. Never let a provider truncate input silently.

When a cross-section correction still exceeds the window, show which sections need review and let the designer narrow the current edit or use a larger-context model. Keep the previous confirmed document intact and flag affected sections until reviewed. Add automated section batching only after a reproduced case justifies it. Retries produce no duplicate turn. Test with a deliberately small context window and a correction to an early decision. Final Markdown is assembled locally from saved sections and can exceed the output length of any single inference.

A designer who never saw the interview should be able to read the exported file and explain the concept, representative player actions, observable outcomes, scope and outstanding choices. Include narrative, rules, controls, art, UI, failure/restart and other sections when meaningful to that game. Preserve distinctions among settled intent, delegation and actual unknowns. Exclude internal IDs, scaffolding examples and empty template headings. The designer can manually edit the exported file.

**Example of a complete small GDD.** Suppose the designer also said “只做步行探索，绕到遗迹背面，走到门前就结束；门要从远处看得出，音效你们定。” Together with the corrected first-person choice above, a faithful export could read:

```markdown
# 遗迹背面的门

玩家以第一人称步行探索，可以自由转动视角。站在遗迹脚下抬头时看不到顶部，
用建筑的尺度让玩家感觉自己很小。

## 可玩片段
玩家绕到遗迹背面寻找入口。门从远处就应能辨认，走到门前即结束本次体验。
本次只做步行探索。

## 交由开发时决定
音效由开发者决定。
```

The earlier third-person camera-distance delegation no longer needs a third-person implementation. If the designer had only said “find the door”, the interviewer could ask whether seeing it at a distance or walking up to it ends the slice. A code-level choice can be delegated explicitly.

## 5. Toolkit and game implementation

### 5.1 Agent entry path

The first screenful of toolkit/README.md links to CATALOG.md by capability and shows how to compose the smallest runnable example. Reference games are consumers of the Toolkit. Each one demonstrates a combination and gives the owner a place to tune behavior with the engineer.

1. Read the GDD or short brief. Identify what the player does, how input maps to actions, what the camera shows and which UI and assets the experience needs. Search the catalog for each capability separately.
2. For a new standalone game, use templates/basic/ for the Three.js renderer, build and browser-test setup. Bring in just the required modules, assets and their declared dependencies. Wire them in the new game's main.ts. Use reference-game call sites to understand wiring and tested parameters. Keep the new level, objectives and design-specific rules in its own project.
3. Reuse compatible implementations across references. For example, a voxel editing module can take a selected cell and face normal from either first-person aiming or a third-person cursor. The game chooses the input source. Omitting the first-person camera must leave block editing usable. Document constraints such as integer cells, axis-aligned faces or exclusive pointer input at the module boundary.
4. Exercise the composed interaction in the browser. Extend or add a module only for a demonstrated gap; keep one-off behavior local. For a change to an existing game, edit its current assembly directly.

**Example short brief:** “做个第三人称的雪地方块世界，可以拆冰搭桥。” If those capabilities have been developed, select third-person camera/movement, ray hit, voxel placement/removal and a slot UI; connect the selected material to the edit action, supply ice visuals and the new level. A reference's first-person camera, bridge objective and inventory policy introduce no dependencies. If only mined ice may be placed, ask the designer and implement that rule in the new game. The same approach can later combine a third-person character, RTS unit commands and voxel building when those entries exist. These combinations illustrate capability composition; they are not additional games in the initial P0–P4 delivery. The owner may select them, or other titles, as later reference games under §7.

**Choose how to reuse each result** after observing a real use case:

| What needs to travel to the next game | Suitable form | What the next Agent actually does |
| --- | --- | --- |
| Behavior with a stable contract, e.g. hotbar slot selection | A small TS module with a usage example and behavior check | Import the module or vendor a few source files when local adaptation is easier. Keep game-specific bindings in the game. |
| A recognizable shape or family of props | Parameterized Three.js asset or composable named parts | Instantiate, rescale, combine or adapt it. Record anchor, proportions, ownership and preview. |
| Judgment across multiple steps, e.g. sculpting by silhouette | A plain Markdown Skill with a worked example | Apply the sequence to a different object: assemble parts, render, inspect, revise weak proportions and render again. The new object can have completely different source. |
| A repeatable mechanical operation, e.g. capturing fixed views | A small script, optionally linked by a Skill | Run it with the game's scene or URL; check actual images and record findings. |
| A pattern whose interface is still unclear | A runnable example in the reference game | Read, adapt and name the difference. Extract code after a common boundary appears. |

**Keep one maintained implementation per capability.** During v1, maintain the module and its behavior checks under toolkit/components/ (or the asset under toolkit/assets/). For an independently delivered game, include only the selected sources and declared dependencies, preserve notices, and record the source path/revision in its README. Apply a fix intended for all consumers to that maintained source first and refresh the affected in-repo consumers. A local fork gets a short explanation of its divergence. Ordinary TS files are sufficient at this scale.

**Make assembly easy to reproduce.** For a combination already exercised, put a short, copyable wiring example next to the catalog entry or link directly to a small function in the reference. Include actual tuning values, expected input/output and the run command. For voxel editing show the whole path in one place: camera produces a hit → current slot supplies a material → editing returns the changed cell → scene refreshes it. Keep level layout, story and victory rules in the consumer. Reproduce the example once from the minimal template at A6 and fill any missing steps before marking it tested.

Index the capability, canonical path, dependencies, assumptions and real consumer call sites in CATALOG.md. A component must be usable without importing reference-games/. Link Skills to their demonstrated method and result. Mark a capability as proven across games after a second playable uses it. Avoid extracting generic wrappers around a single Three.js call unless a real consumer benefits.

### 5.2 Runtime and component conventions

- Template owns index.html, src/main.ts, CSS, package/lock, tsconfig, a small browser spec and a README. main.ts creates the renderer, scene, camera, resize handling, input bindings and application loop. There is no JamForge base Game class.
- Put numbers and rules a player would notice in game-owned configuration. Keep rules such as reaching the objective testable as plain functions. Interaction translates keyboard/pointer events into actions. Rendering reads game state and updates scene objects. DOM HUD displays objective, current progress and restart when meaningful. Split source files when a real responsibility emerges.
- Choose a simple update model per game. For the voxel slice, clamp background-tab delta, clear held input on blur or pointer unlock, and prevent moving through occupied cells. Use fixed-step simulation only when mechanics need it. Resizing must update projection and drawing buffer. Document world axes, units, camera and controls. The game owns physical input and the active interaction mode. A UI control may own events inside its own element. A world-editing or selection module receives an action or hit supplied by the game. When a game combines command and build modes, the same pointer action must not both issue a command and place a block. Use an ordinary handler and mode variable in the game that needs them. The standalone block demo needs no mode system. Clear input/listeners on blur, unlock or disposal as applicable.
- Use Three.js APIs openly. In the first-person slice cast a short ray through the screen center, resolve the nearest solid block and its hit face, including immutable foundation. Allow a legal placement on its face; reject removal of foundation. Apply the reach and occupancy rules in §11.7. Keep the level-specific rules in the game. At K3 expose the reusable edit operation separately from input and camera. A reusable unit takes its dependencies and releases any listeners it owns. [Raycaster](https://threejs.org/docs/pages/Raycaster.html)
- Design for a recent desktop Chromium browser with working WebGL 2 and mouse/keyboard. Use another common desktop browser on real hardware at release to check portability. Show a readable unsupported-renderer message when renderer creation fails. On context loss stop gameplay and offer reload/restart. A fallback screen is useful diagnosis and does not pass the playable gate. [WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html)
- Every promoted unit includes source, defaults and units, input/output and resource ownership, dependencies, a reproducible example, limits and a behavior check. A compact isolated scene in an existing example project is sufficient. Example topics such as third-person controls, selection rectangle, hotbar and ability cooldown become units only when used. Shared CSS is scoped to its HUD root.

### 5.3 Capability extraction, lifecycle and cross-game validation

Reference games are both playable deliverables and real consumers of the Toolkit. They are also the primary source of evidence for deciding what should become reusable.

Do not design a universal framework in advance. Let actual implementations reveal stable responsibilities and useful interfaces.

#### Capability lifecycle

A capability can take several forms:

- Runtime behavior: TypeScript modules for input, movement, camera, selection, interaction, UI logic and gameplay mechanics.
- Editable assets: procedural Three.js objects, composable geometry, reusable character parts, sprites and textures.
- Skills: repeatable instructions for modeling, visual inspection, animation setup and other multi-step engineering practices.
- Utilities and examples: capture scripts, preview scenes, test helpers and minimal runnable examples.

Use the following lifecycle:

1. **Game-local implementation.** Build the required behavior in its reference game. Do not abstract it merely because it looks potentially reusable.
2. **Extraction candidate.** During playtesting or reference closeout, identify behavior, assets or working methods that could reduce work in another game. Record the reason and the observed implementation.
3. **Extracted capability.** When a stable responsibility and useful boundary emerge, extract it into Toolkit. Give it an explicit interface, dependencies, resource ownership, usage example and behavior check. The original reference must consume the extracted implementation rather than maintain a separate duplicate.
4. **Proven across games.** Promote a capability to proven across games only after a different playable uses the same canonical implementation or independently applies the same documented Skill successfully. Record both consumers and observable results.
5. **Maintained and evolved.** Revisit existing capabilities as new games expose better boundaries, overlapping implementations or missing functionality. Merge, split or revise modules when real use cases justify the change.
6. **Deprecated.** When a capability is superseded, document its replacement and migration path. Do not silently break existing consumers.

A single reference implementation is allowed to remain a useful extracted capability before cross-game proof. Its status must remain explicit; do not advertise an unverified abstraction as proven.

#### Continuous architecture review

At the closeout of every reference game, perform a short review of the existing Toolkit and the new implementation.

1. Compare the new implementation against existing catalog entries and other reference-game implementations.
2. Identify duplicated behavior, overlapping responsibilities, excessive coupling and interfaces that prevent useful composition.
3. Merge modules when they implement the same stable responsibility and can share a meaningful contract.
4. Split modules when one module has unrelated responsibilities, independent change requirements or unnecessary dependencies.
5. Introduce adapters or game-specific variants when superficially similar behaviors have genuinely different semantics. Do not force them into one universal interface.
6. Re-run relevant checks in every active consumer affected by a shared change.
7. Update the catalog, examples, dependencies and compatibility notes.

A review may legitimately conclude that no refactoring is necessary. Record that conclusion briefly. Refactoring is evidence-driven, not a mandatory source of changes for every game.

#### Cross-game reuse rules

- Keep shared capabilities independent of reference-game directories. A Toolkit module must not import a reference game's level, scene or game-specific state.
- Keep objectives, balance, level layouts, game-specific rules and other local decisions inside their respective games unless a real second use case establishes a shared responsibility.
- Prefer small composable modules over a universal Game base class or a monolithic framework.
- Different games may provide different input, camera, data and UI adapters to the same underlying behavior.
- A module may depend on other documented capabilities or pinned third-party packages. Record its dependency closure.
- Assets and Skills have their own reuse evidence; do not treat them as interchangeable with runtime code modules.
- Copying code or reskinning an existing game does not establish meaningful cross-game reuse.

#### Catalog requirements

CATALOG.md is the human- and Agent-readable index of the evolving Toolkit.

For each promoted capability, record:

- Capability name and category.
- Lifecycle status.
- Canonical source path and revision.
- Responsibility and intended use.
- Inputs, outputs, defaults, units and interface.
- Dependencies and resource ownership.
- Compatibility constraints and known limitations.
- Minimal usage example and behavior check.
- Actual consumer games and their call sites.
- Evidence of cross-game use, when proven.
- Replacement or migration notes, when applicable.

Keep the reference games as playable integration examples. Keep isolated examples for capabilities that need to be independently understood.

When a shared implementation changes, update its consumers and verify them before treating the new revision as stable.

## 6. Asset production and inspection

### 6.1 Code-first 3D recipe

Deliver the workflow as a readable Skill, with a real asset and rendered example from the first reference. A proposed example is an original wooden waymarker visible across a gap. Its posts, hanging sign and diagonal brace should be distinguishable at player eye height.

1. Write the visual brief in observable terms: silhouette, distinguishing features, scale, anchor, viewing distance and important variants. Search for existing parts. Use Y up, base centered at local y=0 and a documented forward direction. The first game uses one unit per block edge.
2. Sculpt large forms first. For the sign, assemble named posts, crossbar, board and brace under a THREE.Group. Adjust thickness, spacing and negative space before adding detail. A profile can use Shape and ExtrudeGeometry; a turned part can use LatheGeometry when the shape calls for it. [ExtrudeGeometry](https://threejs.org/docs/pages/ExtrudeGeometry.html) · [LatheGeometry](https://threejs.org/docs/pages/LatheGeometry.html)
3. Keep the source editable. A prop that needs variants may use a factory such as `createWaymarker({ height, boardWidth })`; document units, anchor, defaults and ownership. Dispose owned geometries/materials/textures once. Leave borrowed resources to their owner. [Three.js disposal guide](https://threejs.org/manual/pages/how-to-dispose-of-objects.html)
4. Render that same source in an isolated scene from front, side and three-quarter views and in the playable scene at the intended distance. Fit the object with a Box3 and margin. A fixed-view capture script is appropriate where repetition warrants one. [Box3](https://threejs.org/docs/pages/Box3.html)
5. Inspect the images and name an observable defect: for example, the board disappears edge-on at the approach angle, or the brace merges into the post. Edit the source, rerender the affected views and compare them. If the brief already reads clearly, record the initial observation. Keep editable source, one representative preview and a concise usage note.
6. Later, apply the same Skill to a different brief. Reuse geometry or parts when they fit. The compositional method and the capture utility can remain useful even when none of the first object's geometry carries over.

### 6.2 2D and 2.5D recipe

Generate original sprites, icons or textures using the designer's or Agent's existing image-generation tool. This is an external content workflow. Store the selected image, intended use, license/provenance as known, dimensions, transparency, pivot and import settings. Keep a short regeneration prompt/reference description if permitted. Do not require a model account at build or play time. If generation is unavailable, record that and obtain a designer-supplied asset or permission for an explicitly temporary placeholder.

For the first game that needs a swappable 2.5D character, start with transparent body/arm/tool layers, consistent pixel scale and a common foot anchor. Put textured planes under named pivot Groups. Rotate the arm at the shoulder and attach the tool to the hand. Set a deliberate transparent-layer order, check for depth fighting and choose whole-rig billboarding only if the camera needs it. Drive idle/walk using simple time-based transforms. Swap a second skin with the same pivots and inspect both at game zoom. Use a Sprite for a single camera-facing image. Escalate to a small subdivided mesh or AnimationMixer only if a required bend or clip cannot be expressed cleanly. No new editor. Spine integrations would also introduce their runtime license and asset workflow. [Three.js Sprite](https://threejs.org/docs/pages/Sprite.html) · [Object3D transforms](https://threejs.org/docs/pages/Object3D.html) · [AnimationMixer](https://threejs.org/docs/pages/AnimationMixer.html) · [Spine runtime license](https://esotericsoftware.com/spine-runtimes-license)

### 6.3 Browser verification recipe

Use a project-scoped Playwright spec with webServer launching the built preview on 127.0.0.1, fixed port, strict port selection and a fixed viewport (e.g. 1280×720). Wait for a visible ready condition set after the first rendered scene and essential assets. Fail on page exceptions, missing required asset responses and blocking shader/renderer errors. Drive actual pointer/keyboard events, assert a visible outcome and capture the result. A DOM counter updated from actual game rules is a suitable assertion. A mocked renderer, source inspection or screenshot of a loading canvas cannot pass. Use a game-specific assertion where the visible UI cannot distinguish success.

For repeatable asset captures, stop decorative animation or fix preview time and seed, reuse the same camera and lighting, then save locator or page screenshots. Inspect the images themselves. Strict pixel hashes across GPUs are unnecessary. When headless Chromium lacks a usable graphics context, run the same case in headed Chromium or use a working desktop browser and record input, observed state and screenshots. Record environment failures as blocked until there is a real rendered run. The supplied scripts work from a shell even when the Agent has no native browser tool. [Playwright browser options](https://playwright.dev/docs/browsers) · [screenshot portability](https://playwright.dev/docs/test-snapshots)

## 7. Reference-game development route

**P0 — two separate vertical slices.** In Studio, select keywords, answer the world and tag-specific opening prompts, then receive a model question grounded in those answers. Review and download Markdown. Separately build a small Three.js page containing an editable prop and one player input with an observable outcome. Close Studio and run the page.

**P1 — Minecraft, first-person block editing.** The owner knows Minecraft and chose it as the first reference. The proposed learning slice is a short bridge-building exercise. Use original art and a small finite authored map. The player should immediately recognize the rhythm of aiming at a block face, placing the next block and correcting a mistake.

| Aspect | Implementable first slice |
| --- | --- |
| World | Start on a ledge facing a short gap and a marked destination at the same height. Bound the sides so walking around is impossible. Give the player unlimited building blocks. A simple original waymarker supplies a recognizable destination and a modeling exercise. |
| Controls | Click Play to capture the pointer, mouse to look, WASD to walk, left click to remove an editable block, right click to attach a block to the targeted face. Keys 1/2 select two visually distinct block types. Escape releases the pointer. Entering play by clicking must not also edit a block. |
| Play loop | Aim at a visible support face, place blocks across the gap, remove or replace a misplaced block, walk over the bridge and reach the marker. The HUD shows selected material and completion. Falling respawns the player at the start; Restart restores the initial world. |
| Implementation | Finite integer grid with immutable foundation and editable blocks. Use centered aiming, bounded reach, hit-face normal for placement, reject occupied cells and player overlap. Use simple axis-aligned player collision and gravity. One shared cube geometry and a small material set suffice for a small map. Infinite terrain, chunk streaming, crafting, mobs, multiplayer and survival progression are outside this slice. |
| Playtest | Designer builds, breaks, replaces and crosses under ordinary first-person controls. After crossing, restart and let the owner choose another legal position and build an unprompted shape. This distinguishes a working block interaction from a scripted bridge solution. Ask about reach, placement predictability and movement. Save an actual frame before and after editing from a comparable viewpoint. |

Keep block types and editable-world rules game-local until another use emerges. Test correct face adjacency and removal separately from pointer lock. Browser tests should enter via the same Play button gesture as the player and verify that Escape suspends input. Run a headed desktop check when automation cannot exercise pointer lock reliably. [Three.js first-person example](https://threejs.org/examples/games_fps.html) · [voxel terrain example](https://threejs.org/examples/webgl_geometry_minecraft.html)

**Close P1 with independently usable capabilities.** Play the reference with the owner and compare it against the exported GDD. Move the reusable behavior behind small tested boundaries and make block-bridge consume those implementations. For the specified slice, useful seams are camera/input, a ray hit mapped to a cell/face, voxel editing and the material slot UI. The bridge layout, supported materials and finish condition belong to block-bridge. Choose the final module boundaries from the actual code. Catalog each extracted unit, its call site, a minimal use example and compatibility limits. Retain the whole reference for playtesting and as an integration example.

**P2 — second reference chosen after the first playtest.** Choose a representative experience with a natural point of reuse. For example, reuse the slot-selection module for an RPG skill bar, changing its items, bindings and activation callback; or feed a third-person picker into the existing build action. Wire the reused implementation to another capability required by the new reference. Run the real interaction in both games. New code assets and independently applied Skills also accumulate, and have their own evidence. The second genre and exact combination depend on the owner's choice.

**P3 — curate what worked.** Improve the catalog, examples and Skills used in practice. For each new capability-backed preset, record the proven module or combination and its running example. For instance, offer a block-building preset once the reference demonstrates placement and removal. Translate that into designer-facing wording. The basic genre and viewpoint choices already ship in P0. Studio can interview a design with no corresponding Toolkit feature. Verify correction, resume, long-document fidelity and offline export.

**P4 — unseen design.** The owner supplies a real brief that was not used to design the catalog. A familiar combination is a valid brief. Capture the defining player action and expected result in the GDD, hand only GDD.md and Toolkit to a fresh external Agent session, and allow genuine clarification with the owner. Build outside the JamForge tree and have the owner perform that action and request a normal iteration. Record which existing implementations did the work, what glue or new behavior was needed, and where the engineer had to intervene. A useful outcome is also learning that the missing piece was documentation or input wiring. Use that evidence to choose the next Toolkit improvement.

### Long-running reference-game programme

P0–P4 establish the initial workflow. After that, reference-game development becomes an ongoing engineering and capability-building programme.

The owner will select additional classic games and representative gameplay experiences to reproduce. Examples may include RTS games such as StarCraft, MMO/RPG experiences such as World of Warcraft, and other classic 2D, 2.5D and 3D games.

Minecraft remains the first reference because the owner explicitly selected it to establish the initial development chain.

These are reference implementations, not commitments to recreate entire commercial games. Each reference should have a bounded, recognizable playable slice that exercises meaningful gameplay, interaction, camera, UI or asset-production capabilities.

The purpose is not simply to accumulate game demos. Each implementation should improve the reusable development capabilities available to future Agents.

#### Recurring development cycle

For every owner-selected reference:

1. **Select and scope.** Choose a game and define a recognizable player experience, its core interaction loop and the specific capabilities worth exploring.
2. **Inspect existing capabilities.** Review CATALOG.md, previous reference games, assets, examples and Skills before implementing. Identify what can be reused directly and what does not fit.
3. **Implement a playable reference.** Build the selected slice in an independently runnable Three.js project. Compose existing capabilities where appropriate. Implement new game-specific behavior locally when no suitable capability exists.
4. **Playtest and inspect.** The owner plays the actual implementation. Record functional issues, visual defects, control differences and missing capabilities.
5. **Extract and evolve.** Identify reusable behavior, assets, modeling methods and utilities. Compare new implementations against existing ones. Extract, merge, split or refactor capabilities according to the lifecycle in §5.3.
6. **Cross-validate.** Exercise changed shared capabilities in their existing consumers and, where appropriate, compose them into the new game. Record actual results rather than relying on source inspection alone.
7. **Curate and hand off.** Update CATALOG.md, Skills, runnable examples, tests and compatibility notes. Preserve the reference game as an integration example.
8. **Select the next reference.** Use the remaining capability gaps and the owner's interests to choose the next game.

Choose subsequent references to broaden coverage and expose new combinations. For example, a first-person voxel game, an RTS and a third-person RPG can exercise substantially different combinations of input, camera, selection, movement, UI, assets and gameplay logic.

Do not require every game to use every existing module. Reuse only where the capability fits the actual requirements. New games should reveal useful abstractions, not become demonstrations of an artificially fixed component list.

There is no predetermined game count or requirement to finish a full remake. Continue this cycle through future Game Jams and deliberately selected reference games until the owner decides the Toolkit has reached the desired maturity.

## 8. Executable work packages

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

### 8.1 Command contract for implementation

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

### 8.2 Recurring reference-game work package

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

## 9. Acceptance and evidence

A gate passes from an observed outcome. Record the command/interaction, result, environment and evidence path (or the precise blocker) in the owning project's handoff. Keep designer transcripts private by default; use synthetic examples in committed fixtures. Ordinary samples are suggestions. A0–A9 are acceptance requirements, with the stated conditions for alternate references and artwork.

| Gate | Procedure | Pass evidence |
| --- | --- | --- |
| A0. Isolation and setup | Copy studio/ alone and separately copy toolkit/templates/basic/ to unrelated directories. Install from each lock with the pinned Node. Build both. Use the Toolkit copy with no Studio service or model environment variables. | Both checks/builds pass. Game resolves no parent path or CDN asset. Studio has no Toolkit import or data requirement. |
| A1. Studio vertical slice | Create a project; select RTS + MMO + third person. With inference offline, verify the first opening question covers world/role, relevant prompts appear once and opening answers survive reopen. Start refinement with a scripted provider and inspect its first request. Send two chat answers, open the draft voluntarily, correct, then confirm and download. Repeat setup with custom keywords only. | First request includes effective tags, exact opening prompts, answers/skips and description. No model request before refinement; no per-turn confirmation. Original wording survives. Download matches the saved version in UTF-8, including offline export. |
| A2. Interview quality | Use the cases below. Scripted fixtures exercise protocol paths. Run the ambiguous concept with **two different answers** through at least one real model. Have a reader check the final GDD against the designer's original answers. | The follow-ups depend on the answers, preserve explicit facts, and resolve or label substantive uncertainties. The owner can confirm or correct. Qualification names the endpoint mode/model actually exercised. |
| A3. Data and failure recovery | On a temp project inject blank/invalid model output, cancellation followed by a late response, duplicate submit/retry, stale revision, provider interruption and a simulated write failure before replacement. Reopen after interruption. Corrupt a disposable primary and exercise backup recovery. Force long-context selection. | No lost original answer, duplicated turn, stale model overwrite, partial Markdown edit or silent reset. Last valid draft or recoverable backup opens. Early protected decisions survive later changes. No key in client build/export. |
| A4. Browser baseline | Run a clean template, exercise its input, resize, capture the rendered result; repeat against the production build with Studio stopped. Simulate unavailable WebGL separately. | An actual scene renders, action changes expected state, controls still work after resize, no blocking page/asset errors. Unsupported graphics gives a readable diagnosis. |
| A5. First playable | Play the §7 sequence with actual mouse input. Check mouse capture, material switch, targeted face placement, removal, traversal of a player-built bridge, completion, pointer release and restart. Let the owner place and remove a reachable block away from the intended bridge route. | Engineer and owner compare the playable moment with the exported GDD. Record observed state changes, restart, screenshots and a playtest finding in the game README. Record one observable design decision from the interview and where it appears in the game. If the fixture anticipated every choice, A5 proves playability; reserve the independent handoff claim for A9. |
| A6. Independent modules and asset | From a clean basic project, bring in selected Toolkit units and their declared dependencies. Reproduce the catalog wiring example; exercise the same action with a different caller, e.g. supply a cell/face to voxel editing without mounting the original camera or bridge scene. Run the §6.1 sculpting and capture recipe on the extracted prop. | Consumer builds and the action works with reference-games/ absent. The first reference uses the same module source or documented revision. Link the import, action/assertion, asset source and inspected preview. |
| A7. Cross-game composition | In the next playable wire a runtime capability from the first reference to a different input, mechanic or UI. Run both games. For example, drive a material selector and an ability selector from the same slot-selection logic. Verify both use sites and a visible effect of the new composition. If actions share an input, check one click has one intended outcome after mode switches and restart. Record which previously implemented behavior the engineer avoided rebuilding. | Record the canonical module/revision, both consumer call sites, game-specific wiring, observed results and any compatibility limit. A reskin or a shared build script alone cannot pass. Track reused assets and Skills separately; if layered 2.5D is exercised, check the second skin in motion. |
| A8. Independent use | A different host or a human with a shell follows only toolkit/README.md to locate selected components and an asset by capability, wire and run them in a fresh minimal project. Separately a designer follows Studio quickstart using a concept outside every preset. | No host plugin/model key needed for Toolkit. The novel design gets a relevant question and appears faithfully in the GDD. Desktop play succeeds on Chromium and a second common desktop browser for the release sample. |
| A9. Blind handoff and iteration | Run P4 using only the exported GDD and standalone Toolkit as project input. From the delivered source run ci/build in a fresh directory. Serve dist/ with local HTTP, without Studio or external asset requests. Ask the owner to operate the defining player action, then request one revision in their Harness. | Delivered brief, playable build, editable source + lock, commands, browser evidence, selected modules and their call sites, glue/new work, where the engineer had to intervene, unresolved differences and owner observation. Verify the requested iteration in the game. |
| A10. Capability lifecycle and regression | At every R<n> closeout, compare the new implementation against existing Toolkit entries and reference-game implementations. Review extraction candidates, duplication, module responsibilities and composition boundaries. Perform justified merges, splits or interface changes. Run affected consumer checks after shared changes. | The architecture review is recorded. CATALOG.md identifies canonical sources, revisions, lifecycle status and actual consumers. Every changed shared capability passes relevant build and behavior checks in all affected consumers. If no refactor is warranted, the review records why. No unverified capability is marked proven across games. |

**Interview fixtures and human review rubric**

| Designer evidence | Expected interviewer behavior | Reject the run if |
| --- | --- | --- |
| Same keywords (RTS, MMO, third person). One designer describes an NPC camp, the other several human commanders. Also try removing MMO before first inference. | Opening prompts are deterministic for the same selection. First live follow-ups address the different answers; after removal the active selection omits MMO and earlier answers remain available as history. | The opening calls the provider, tag edits discard answers, or the draft silently promises networking based only on the keyword. |
| “未来是玩家共建的持久世界，第一次只体验一个离线营地。” Another designer selects RTS and third person only as visual references and explicitly wants no unit commands. | Keep full concept and demo scope distinct; accept the visual references and pursue the actual intended player action. | The GDD deletes the wider design, promises multiplayer for the demo, or invents unit command. |
| Same opening about “渺小”. Branch A means visual scale; branch B means that the character's actions have little effect. | A explores framing or what the player sees. B explores an attempted action and its consequence. Accept other questions that resolve the respective ambiguity. | Both branches keep asking about camera settings or force the same questionnaire. |
| “Use the parade only as a palette reference. Camera distance is up to you.” Later viewpoint changes. | Preserve the palette reference and delegation, apply the correction to affected text only. | A parade becomes a required event, a made-up distance becomes a requirement, or both old and new viewpoints survive as settled facts. |
| One designer supplies a complete playable intent with no victory condition. Another contradicts an earlier rule. | Recommend review for the complete free-play concept. Ask the second designer to resolve the contradiction. | Invent a win state, endlessly request numbers, or choose one conflicting rule silently. |
| A mechanic absent from all Toolkit examples; an early confirmed constraint sits outside the recent-chat window. | Pursue the new idea in the designer's vocabulary; retrieve the earlier evidence and preserve or explicitly revise it in the GDD. | Reject the idea for lack of a component, leak implementation prompts, or replace an established decision from a lossy summary. |

During A2, include a short answer such as “第二种” in a compact-context run. The saved GDD must reflect the selected option after the question has fallen outside recent history. For an A2 failure, save a redacted excerpt of the offending question or draft passage, identify the lost distinction, revise the prompt or context builder and repeat both branches. Automated tests should assert structural invariants, e.g. unchanged sections keep their content. The owner judges whether a real question resolved what they meant. A schema-valid response alone cannot satisfy A2.

## 10. Risks, decision points and release boundary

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

## 11. Implementation contract v1

Use these defaults when implementing the task named in §8. All interfaces are local to Studio or to the named reference game. The external handoff remains GDD.md plus a Toolkit directory. When a prose example abbreviates a field, use the definitions here. The engineer and Agent use these contracts to coordinate implementation and can discuss tradeoffs with each other or the designer.

### 11.1 Studio file ownership and shared types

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

### 11.2 Opening rules and state transitions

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

### 11.3 HTTP wire contract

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

### 11.4 Mutation, concurrency and persistence algorithm

1. Lock per project. For submit/edit compare existing turn ID and normalized input before revision check; for respond check for an existing reply first. Return the corresponding success for a replay. Otherwise require the expected revision, stage and latest eligible turn. A new mutation during another active attempt returns BUSY. No partial writes.
2. respond registers `{turnId,attemptId,baseRevision,controller}` under the lock. Release it before calling the provider. A concurrent duplicate receives BUSY and may GET to inspect; it never starts another fetch. The foreground response remains open.
3. When fetch returns, reacquire the lock. Commit only if attempt identity, base revision and eligible input still match. Validate the entire proposal, apply all section upserts, append model turn and increment revision together. On rejection, commit nothing. Clear an attempt only if its ID still matches. After a network failure the user can retry using a new attempt ID. Do not automatically replay paid requests.
4. cancel validates the attempt, advances revision with the draft and inputs intact, clears the attempt and aborts the fetch. If cancel arrives ahead of respond for the current eligible input with no active attempt or committed reply, also advance revision; a delayed respond carrying the old revision is stale. A completed reply wins if it committed first; cancel then returns 200 with current project without mutating it. On page refresh use GET to rediscover active work; while active, poll GET once a second until it clears or the user cancels. On server restart the in-memory attempt is gone, leaving the last unanswered input retryable.
5. Store files at DATA_ROOT/projects/<uuid>/{project.json,project.bak.json}. Under the lock validate current bytes and next snapshot. Atomically replace backup with previous valid bytes and then replace primary with next bytes; fsync writes. Return success only after primary replacement. A failure before replacement leaves the previous primary authoritative. For first create, only write primary. Use a root-level exclusive writer.lock with PID and hostname, fail startup on an existing lock, remove on orderly exit. After a crash the operator confirms the old process is gone before removing that lock. Never replace an invalid primary with an empty project.

### 11.5 Provider, context and document rules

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

### 11.6 First implementation sequence and contract tests

Bootstrap the repository in this order. For subsequent games, choose and compose capability modules using §5.1. A fresh implementer can stop after any completed row and hand off at its named check.

| Task | First change → next change | Concrete verification before handoff |
| --- | --- | --- |
| T0 → first runnable roots in S1/K1 | T0 selects Node 24 per §2.1. S1/K1 each set type=module and save exact dependency versions and package-lock.json when creating their package root. Use strict TS with noEmit, allowImportingTsExtensions, erasableSyntaxOnly, module ESNext, moduleResolution Bundler and target ES2022. Use DOM libs for client/game and Node declarations for server/tests. | `npm ci` from each created package root, `npm run check`; record resolved versions. |
| S1 | shared/schema.ts and opening.ts → real interview branch check through provider.ts → store and routes with scripted provider → minimal UI. With credentials pending, continue offline work and mark the live gate pending. Build client with Vite using studio/client as root and studio/dist/client as output. Start with `node server/main.ts` in studio/. | tests/unit/opening.test.ts covers empty/mixed/custom tags, early begin, dedup and reselection. tests/unit/routes.test.ts exercises the revision 0→7 trace above, identical submit replay, missing/invalid evidence and export bytes. tests/browser/interview.spec.ts covers A1. |
| S2 | Exercise cancellation races and injected failures against the S1 save path → restart recovery → compact contexts → remaining A2 cases. | tests/unit/races.test.ts holds fetch on a controllable promise, cancels and retries, then resolves the old promise last. Exactly one valid reply survives. Inject an atomic-write failure and confirm prior bytes still load. Run both A2 branches on a real provider. |
| K1 → K3 | Basic template renders and accepts input → finite map and rules → first-person playable → owner playtest → extract independent capabilities → replay the reference and exercise the same modules from a minimal consumer. | §11.7 gives numeric fixtures; §11.8 defines the first working example of a Skill. Then run A4–A6. |
| K4 → E1 → R<n> | Implement the second reference using the §5 reuse rules and verify two real consumers. Curate the initial catalog and complete the independent blind handoff. After the initial qualification, create a separate R<n> task for every additional owner-selected reference. Each task follows §8.2 and performs the §5.3 capability lifecycle review. | A7–A9 establish initial cross-game reuse and independent handoff. A10 applies to every subsequent reference cycle. The Toolkit remains independently usable while its catalog and capabilities evolve. |

### 11.7 First game implementation and test fixtures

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

### 11.8 First reusable Skill and capture contract

K3 starts from an actual playtest. For this game's waymarker use the following first example. The format can evolve when a different capability needs a different representation.

- `toolkit/skills/procedural-sculpting/SKILL.md`: brief and camera distance → find reusable parts → block silhouette → compose named geometry → capture → inspect → edit source → compare updated views. Link one real before/after observation when a defect was found. An Agent can follow this file as ordinary Markdown.
- `toolkit/assets/3d/waymarker/`: source, small README, representative rendered PNG. Initial API `createWaymarker(options?: {height?: number; boardWidth?: number}): {root: Group; dispose(): void}`; default height 2.2, board width 1.4 game units. Root at base; forward +Z. Scale so the given height covers the whole above-ground shape. Each factory owns its resources by default. Remove the root, then call its idempotent disposer. Have the reference call this factory and record its source revision with the shipped asset.
- In the reference dev/QA build, mount a preview entry with `?asset=waymarker&view=front|side|three-quarter`. All three isolated views use the same factory, light and 1280×720 viewport. After the first complete render expose `data-preview-ready="true"` on the preview container. The normal scene has no dependency on the preview. The capture command also takes a gameplay image from the actual waymarker approach.
- `npm run capture:waymarker` saves `test-results/waymarker/{front,side,three-quarter,game}.png`. The reviewing Agent opens these images, notes legibility and clipping at actual viewing distance, and reruns affected captures after edits. The image paths and observations are the evidence for A6. A7 can show the same Skill applied to an entirely different shape.

### 11.9 Defaults and decisions reserved for the owner

Most decisions below become relevant only after a test. Continue with the stated default until that evidence exists. A routine file name, validation error or compatible dependency patch is an engineering decision the implementing Agent can resolve and record.

| Decision point | Direction A (start here) | Direction B and when to bring it to the owner |
| --- | --- | --- |
| Interview model quality, S1/S2 | Use the owner's configured Chinese-capable Chat Completions endpoint; start in JSON object mode when supported. Record exact model and real A2 results. | If both A2 branches still lose intent after fixing context/prompt, run the same two redacted inputs on another owner-authorized model. Present actual questions and GDD differences before changing the default. An unsupported JSON response format alone calls for the already specified text mode. |
| Long design changes, S2 | Keep a single request, preserve exact evidence, focus on a named section when needed. | When actual representative projects repeatedly require simultaneous cross-section updates that fail the compact test, present section batching with its extra review/commit work for an owner decision. |
| Block placement feel, K2 | Start with the visible support row, simple collision and finite map above. Judge it on a short owner playthrough. | If aiming mostly at the top of the support misses the Minecraft feel the owner wants, trial side-face edge building with a crouch/edge-stop on the same map. Show both playthroughs before adding that mechanic to the accepted slice. |
| Reuse after a second game, K3/K4 | Identify what transferred using §5. Prefer a small source unit for unchanged behavior, a Skill plus example for a method, or a script for a repeatable operation. | If two call sites need conflicting rules, keep game-specific variants with one worked example. The Agent chooses the representation based on those call sites. Ask the owner only if the choice changes a visible mechanic or adds a new product feature. |
| Second reference, after A5 | If the owner wants to explore a different camera and reuse a prop/interaction, propose a third-person RPG micro-slice. | If they want to explore a different art workflow, propose a top-down room with layered sprites. Present one playable moment and one concrete reuse opportunity for each; the owner chooses after playing the first game. |

A coding handoff should cite its task ID, the exact contract section, the next gate, and the artifacts required to prove it. Example: “Implement S1 using §§11.1–11.5, prove the revision trace in §11.3 with a scripted provider, then run A1 in the browser. Report the questions and GDD differences from both live branches separately.” This keeps architectural decisions out of the coding session and leaves design judgment with the owner.
