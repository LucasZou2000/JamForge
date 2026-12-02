> JamForge design doc · original plan §1 · [Documentation index](../README.md)

# 1. Product contract and ownership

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
