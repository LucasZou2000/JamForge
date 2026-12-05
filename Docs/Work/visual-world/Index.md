# Visual world production

Owner brief, intake paths and source boundaries are in [the assignment](../visual-asset-scouting/prompt.md). Fetch on 2026-12-05 confirmed origin/main a4f2638 and local main ee254c2 (two unpublished prerequisites). Include both original commits and the five compact intake documents in the reviewed series. Preserve the owner's original checkout and external corpus. All branches use the coordinator brief commit as their fork point.

## Game brief and interfaces

**Ochre Fold.** A survey runner picks up a route card in a pottery settlement and carries it to a yellow survey signal in a chalk hollow. A return walk should lead home by the red kilns. The walk follows a bending quarry cart track through thinning hedgerows, cut banks and chalk outcrops. Frame warm iron-red roofs against cool chalk and muted olive foliage. First person, eye 1.62 m, body radius 0.30 m, height 1.80 m. No fixed tile grid. The coordinator owns land height, route, all placements and lighting. The independent building kit supplies the dispatch room and its working neighbors. The scene imports one Three.js r185 runtime. Animation is a separate capability. Case records can point to the new slice after its evidence lands.

## Tracks

Worktrees are under the owner's checkout in `.worktrees.local/`. Each worker owns a same-named Markdown checkpoint here. Specialist branches are submitted as PRs. The coordinator owns final integration. Existing source material is at the absolute paths in the intake. English repository text.

| Owner / branch / tree | Exclusive scope | Input and acceptance |
| --- | --- | --- |
| Coordinator / codex/visual-world / world | World Skill, design, catalog, settlement placement, whole terrain, gameplay, capture and integration | Whole-map blockout and route before detail, both travel directions, overview/opposite, roof-on and cutaway, walked contacts and matched render costs. Independent review and authorized direct integration to main. |
| kit / codex/visual-kit / kit | Gamedevelop/examples/ochre-fold/kit.js, modeling Skill text/reference as needed, kit.md | Original reusable pitched-roof pottery buildings with real openings. Export createBuildingKit() returning {makeBuilding(variant), dispose()}. Each makeBuilding('dispatch'\|'workshop'\|'store') returns {root,roof,anchors,colliders}; THREE.Group, +Y up, local +Z front, center at finished floor y=0, shell 6 x 4 m, doorway centered at z=2, width >=1.30 and height >=2.1. anchors are local xyz arrays including door; colliders are occupied local axis-aligned {min:[x,y,z],max:[x,y,z]} incl interior obstructions, lintels, shell; route from local [0,0,0] to door clear. Shared resource ownership, varied finishes, independent placement and validation. |
| cases / codex/visual-cases / cases | Gamedevelop/visual-cases/ and cases.md | Compare real local alternatives side by side, pin exact originals and terms, package original runnable reproductions, rebuildable BM25 and tested retrieval; evidence and limits. Reserve case namespace for library owner; coordinate later scene links. |
| animation / codex/visual-motion / motion | Gamedevelop/skills/threejs-animation/ and motion.md | Independent portable Skill using skill-creator, original runnable example, rig/instance/movement ownership and timed evidence, inspect local animation alternatives. |

## Verification and integration

Review the worker commits before integrating. Record reproducible commands, revision and limits in each track checkpoint. All generated full-size frames, dependency caches and downloaded originals stay external. Keep small original frames sufficient to review the new scene in Git. Independent reviewer should exercise the public entry, inspect pixels, provenance, scope, prerequisites and combined diff. Remote review/check state and merge belong here.

## Coordinator checkpoint · route blockout

Built the whole 73.24 m route with the playable movement and contact code before dressing. The first blockout passed centreline travel and failed a lateral sample at the dispatch turn. Extended the straight threshold segment. Both directions now pass at the centre and at ±0.32 m with a 0.30 m radius, 1.80 m body. Maximum sampled grade 11.50%. Inspection of the four blockout poses shows a winding lane but a weak distant cone and an empty, undifferentiated return view. Next implement a silhouette signal, kiln return landmark, textured cart track and graded margins. External runs on this machine: /private/tmp/ochre-blockout and /private/tmp/ochre-blockout2. Rebuild with the example's blockout capture.

## Coordinator checkpoint · placed world

Verified the five rotated building placements and the full pickup/sign/return interaction with browser keyboard events at 1100 × 640. The first full cutaway showed soil flicker between flagstones. Removing the soil inside each transformed foundation restored the stone joints; the same-camera pair is in the final scene review. The returning hollow view now frames the kiln silhouettes while the outbound view frames the yellow signal. Fixed-seed grass instancing and the static shadow cache have separate consumer controls. The final source-matched captures and both controls are in the [scene review](../../../Gamedevelop/examples/ochre-fold/Review.md). Full PNGs and browser reports are under /Users/lucas/Downloads/JamForge-Visual-20261205/evidence/.

## Independent check assignments

Give a fresh agent the packaged world Skill and an unseen micro-brief for a night orchard courier. Its task is to infer a camera/scale, block out one outward and homeward passage in isolation, apply the checks it chooses, and identify anything it could not execute. Use a disposable worktree on codex/visual-forward from 9b46c04 and keep evidence outside the shipped example. This is a transfer test without a matched baseline. A different reviewer will inspect the combined diff and final evidence in a clean worktree before merge.

## Track revisions

| Track | Handoff | Acceptance evidence |
| --- | --- | --- |
| World, consumer and evidence | `567d636` blockout, `cd036cb` assembly and `f2b3843` browser evidence | [Scene review](../../../Gamedevelop/examples/ochre-fold/Review.md), source-matched runs and traceable fixed views. |
| Building kit | `8b0b4bd` factory and `050d7cf` inspector, Skill and checkpoint | [Kit verification](kit.md), repeated independently from the fixed kit source. |
| Animation | `b1099a7` Skill and `79cab95` verification | [Motion track](motion.md), timed contact, removal and replay, isolated seven-pose reproduction. |
| Case library | `cbde812` browser labs, `7095168` search and provenance, `b288356` replay record, `7118a85` portable instructions | [Case verification](cases.md), nine records, 23 bilingual retrieval checks and 84 source fingerprints. |

## Independent review corrections

Independent reproduction found that an old server occupying port 8146 could produce successful frames signed with a different checkout's source. Capture now serves a snapshot of this checkout and runtime on a private ephemeral port. A nearby bare patch had accepted a signature while the far side of the visible pole could not. The mast, signing surface, collision and trigger now share one world anchor. Both tested approaches sign at 0.68 m, contact with the mast blocks movement and the 4.40 m control fails to sign. Packaged case links now target their extracted sibling packages or a commit-pinned source document. Run evidence was regenerated after the changes.

## Publication

The owner clarified that specialist branches use PRs and the coordinator can push reviewed integration directly to main. The older [aggregate PR #1](https://github.com/LucasZou2000/JamForge/pull/1) preserves the full review diff. The reviewed research/design prerequisites reached main at `1837b43`. The implementation branches submitted [building kit #2](https://github.com/LucasZou2000/JamForge/pull/2), [animation #3](https://github.com/LucasZou2000/JamForge/pull/3) and [case library #4](https://github.com/LucasZou2000/JamForge/pull/4).

GitHub merged #2 at `704d2a3`, #3 at `04e97e8` and #4 at `4235f16`. Each had zero hosted checks configured and a clean merge state. The coordinator incorporated that remote history at `117193d`. The final placed-world review also found a painted path crossing a rotated workshop's fitting and fence. Commit `83a0cf5` carries paths out along the door normal, opens the fence at the crossing and traverses each complete connection in both directions.


## Delivered revisions and verification limits

The coordinator pushed the independently reviewed world and capture evidence directly to main at `cd0dbfe`. GitHub marked aggregate PR #1 merged at that revision. [Independent review](review.md) records four corrected findings, five room-to-road traversals in both directions and the rebuilt packages. The workshop comparison uses the same 1100 × 640 projection before and after the path revision.

A fresh worker applied the world Skill at `9b46c04` to a dusk orchard courier brief, walked a 158.12 m route and completed 52 browser checks. The worker's report `b8be142` merged through [transfer trial PR #5](https://github.com/LucasZou2000/JamForge/pull/5) at `8ff4abe`. The [trial report](forward.md) links the [six-view contact sheet](forward-views.webp) and the external runnable build. This trial supports transfer to a second brief. A controlled weaker-model comparison, a new-player navigation study and hardware timing remain open.

Export the five portable ZIPs from the current main commit with the [catalog command](../../../toolkit/CATALOG.md). The verified local release is under `/Users/lucas/Downloads/JamForge-Visual-20261205/packages`. Full-size final runs are the four `ochre-delivery-*` directories under the sibling `evidence` folder. The `forward` folder holds the complete second game and original frames.
