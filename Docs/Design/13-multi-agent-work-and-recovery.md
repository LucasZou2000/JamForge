> JamForge design supplement · [Documentation index](../Index.md)

# 13. Multi-agent work and recovery

Use a local work record for coordinated tasks that need a shared brief or will span handoffs. The coordinator is the agent working with the owner and integrating results. This workflow uses ordinary Markdown and actual project artifacts.

## 13.1 Work index and track checkpoints

Create `Docs/Work/<work-id>/Index.md` in the coordinator's workspace and give each agent its path. Link it from [Docs/Chat.md](../Chat.md) when the active work needs to survive compaction or a session change. Keep accepted design in `Docs/Design/` and durable cross-session notes in `Docs/Chat.md`.

| Record | Writer | Minimum useful content |
| --- | --- | --- |
| Work `Index.md` | Coordinator | Owner's goal, constraints and acceptance evidence, relevant design and input revisions, shared interfaces, accepted decisions and open questions. A table names tracks, owners, file scopes, dependencies, worktrees, checkpoint paths, and integration state. |
| `<track>.md` | Assigned agent | Current worktree and base revision, changed paths or output artifact, completed checks with command and evidence, open checks and blockers, next concrete step, and any interface decision needed. |

Record each material owner correction in the work index and notify affected tracks. Treat the latest owner direction and applicable project design as the basis for coordination. An agent records proposed shared changes in its checkpoint and brings them to the coordinator for a decision. Once accepted, update the common brief and the appropriate design section if the rule is durable.

## 13.2 Dispatch, resume, and integrate

1. **Dispatch.** Record the requirements and acceptance checks before assigning tracks. Give each agent the work index, its file scope, dependencies, and evidence target. Include the shared visual or technical brief the tracks need to agree on. Keep the scope of Git operations clear when agents share a checkout.
2. **Checkpoint.** Update the track page at a verified milestone, a blocker or dependency change, and before handing work over. Link the artifacts and keep the first unfinished step current. The coordinator keeps integration state in the work index. Record verified results with their revisions, commands, and evidence paths.
3. **Resume.** After context compaction, a restart, or a reassignment, read the work index and the relevant track pages. Verify the current worktree, revision, local edits, and evidence before continuing from the first unfinished step. If the work record and files disagree, record the difference and verify the dependency or result again. On reassignment, the coordinator records the new owner and handover point in the work index.
4. **Hand over.** Keep one canonical work index reachable by the team. Use explicit worktree and branch names with a base or delivered commit hash. Across worktrees, hand over a reachable commit or a saved patch with any untracked deliverables and evidence. If a track cannot write the shared work record, give its checkpoint to the coordinator to link. In a shared checkout, the coordinator owns the Git index and integration commits. Specialists submit their implementation branches as pull requests to main. The coordinator reviews their work and may push the reviewed integration directly to main when authorized by the owner.
5. **Close.** Verify the combined result against the work index, record the delivered revision and remaining checks, and link final artifacts. Move durable decisions and lessons to the relevant design or memory document. Retire the active work pointer when the final references provide the needed handoff.
