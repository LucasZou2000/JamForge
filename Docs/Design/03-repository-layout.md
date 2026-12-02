> JamForge design doc · original plan §3 · [Documentation index](../README.md)

# 3. Physical layout and independence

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
