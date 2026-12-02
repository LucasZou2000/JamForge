> JamForge design doc · original plan §4 · [Documentation index](../README.md)

# 4. Studio design

## 4.1 From game keywords to the first model question

The project picker offers New and Open. A new project follows these steps. Reopening restores the saved step and answers.

1. **Pick game keywords.** Show a small grouped multi-select on the first screen. Start with familiar labels such as RTS and MMO (genre or reference), first/third person (viewpoint), and direct control or unit commands (interaction). Allow mixed choices across groups, custom keywords, undecided groups and an optional free description. The designer decides when enough is selected. These labels describe their idea. Selecting MMO alone does not establish that a prototype needs a network backend.
2. **Ask about the world first.** On Continue, local application code selects a short set of opening questions. Lead with the premise: “这是个怎样的世界，玩家在里面是什么身份？” A designer can answer in prose, skip, or say that the game is abstract. Then show up to two relevant starting questions based on the tags. This opening works with the model endpoint disconnected.
3. **Assemble the first inference context.** Persist active tags and custom text, the exact displayed questions, which were answered or skipped, verbatim answers, and any free description. Label each item by author and source. Send these alongside the interview instructions and saved draft. A generated question contributes context; only a designer's selection or answer can support a design decision. A skip leaves an issue open. A blank opening field can remain unanswered when the designer moves on. Keep unanswered, explicitly skipped and explicitly delegated distinct.
4. **Begin adaptive follow-up.** Ask about what remains unclear in this particular combination. A complete description can proceed directly to review even if some local prompts were left unanswered. Update the working draft as the conversation develops. A Draft tab or panel is always available for inspection and correction. Sending an answer never opens a mandatory approval step. When ready, the designer reviews the complete document, confirms and downloads it. Draft export remains available earlier.

Implement the opening with a small ordered table in Studio and a pure function such as `openingQuestions(tags)`. Each record has a stable question ID, a tag match and display text. Emit the world question first, then matching prompts in priority order, deduplicated by topic. Use a neutral player-action question when no rule matches. Custom tags still reach the model. Keep the table editable alongside the UI copy. No combinations matrix or secondary inference call is needed.

**Worked input:** RTS + MMO + 第三人称. After the world question, suitable local prompts are “你设想的是操控一个角色、指挥多个单位，还是别的方式？这和第三人称视角怎样配合？” and “你希望 Demo 里能体验到 MMO 的哪一部分？” Suppose the answers name a wandering settlement, signal flags, and a busy camp whose inhabitants may all be NPCs. The first model question might be “玩家举旗以后，怎样看出是哪一队接到了命令？” Treat a tag as a clue to ask about. Only record a choice of player role, command system or network behavior when the designer describes or accepts it. The camp example can retain its MMO reference and atmosphere without inventing multiplayer. If the designer instead describes several real players sharing command, the next question should follow that choice.

Use ordinary forms, labeled loading/retry/cancel state, text-safe rendering and a readable Markdown view. Preserve a failed submission's input. When the designer edits earlier tags, retain prior answers and the exact prompts they answered. Regenerate unanswered opening prompts from the new selection, mark old selections superseded, and pass the correction to the next model turn. A tag edit must not erase a settled creative decision silently. A chat reply carries the question turn ID shown above its input; a standalone correction can omit it. Store both sides together in compact inference context, so “第二种” retains the meaning the designer selected. The designer reply is the evidence; the linked question supplies its meaning. Validate the question reference within this project.

## 4.2 Interview behavior is a product requirement

Build the prompt around a single decision: **What is the most consequential thing I still cannot describe about the player's intended experience?** The model should use the designer's own nouns, ask one focused question in the user's language, and explain alternatives only when they help the designer express a choice. A mechanism outside the repository, a non-numeric specification or an unusual visual style is valid.

1. Read the latest correction first, then confirmed decisions, current draft, unresolved items and relevant dialogue. Distinguish designer statements, examples, interviewer suggestions and explicitly delegated details.
2. Check whether a person could describe a representative playable moment: player action, perceptible result, relevant rules/feedback, and the slice's intended boundary. Check visibility, narrative, progression or audio only when consequential to this particular concept. An exploratory experience may have no win state.
3. Select the uncertainty most likely to change that moment. Resolve a contradiction before propagating it. If several interpretations fit, ask about the observable difference. Accept a clear behavioral or visual reference without forcing a number.
4. Amend only the affected sections, cite the supporting user turns internally, and carry forward unchanged decisions. Never elevate an example or an unaccepted suggestion into a design fact. Record delegation and genuinely open choices explicitly.
5. Preserve the designer's wider game concept as well as the intended playable slice. For example, if the designer specifies persistent settlements for the full game and one offline camp for the demo, retain both with their respective scope. Ask where the boundary lies only if it affects delivery. Recommend review once the supplied design is faithfully recorded and a developer can explain the playable moment. The designer can correct, continue, accept or export a working draft. The model cannot finalize the document for them.

**Example acceptance conversation** (invented fixture). Designer: “希望遗迹让人感觉渺小。” A useful follow-up asks whether this is a visual impression or an inability to act. After “视觉，而且站在脚下看不到顶”, ask how the player looks up or moves to see it. If the answer is “第三人称，自由转动；镜头距离你们定”, record those two decisions and camera distance as delegated. Do not invent a building height, a combat loop or a camera angle. Later “改成第一人称，仍能自由抬头” changes only the viewpoint and affected passages. End if the rest of the slice is already clear. This fixture tests adaptivity across turns, not exact phrasing.

## 4.3 State and document authority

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

## 4.4 Inference and local protocol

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

## 4.5 Long sessions and export fidelity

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
