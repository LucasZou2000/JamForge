# Let a ledge jump use the same grace period on different displays

`code-fixed-step-jump` · controls · fixed-step input and grounding replay

A player presses jump just after leaving a ledge or just before landing. Counting a handful of rendered frames for either allowance makes the controls change with refresh rate. A fixed-step motor can measure both windows in gameplay time and emit one jump for one accepted press.

## What travels from the source

Pocket Peak (I05) accumulates elapsed time and advances its player in 1/120 s steps. Its host caps a frame delta at 0.06 s and its accumulator at 0.1 s. The input layer latches a press until a physics update consumes it. The motor tracks a 0.12 s grace period after support and a separate 0.14 s input buffer. The game uses the motor's jump event to trigger audio and effects. [Host and event consumer](https://github.com/mattias800/pocket-peak/blob/0a2737c12a6f4b155fb5dbfd4d4cee3d4ca4dc70/src/game.ts#L165-L214) · [Input latch](https://github.com/mattias800/pocket-peak/blob/0a2737c12a6f4b155fb5dbfd4d4cee3d4ca4dc70/src/input.ts#L126-L139) · [Motor and timing parameters](https://github.com/mattias800/pocket-peak/blob/0a2737c12a6f4b155fb5dbfd4d4cee3d4ca4dc70/src/physics.ts#L3-L89)

Pocket Peak permits a double jump. To check the distinction, we executed the archive's `stepPlayer` directly under Node 25.2.1. A fresh body at (0, 2, 0) with `grounded=false`, zero initial velocity and no platforms received one held jump press at `dt=1/120`. With 0.09 s of grace remaining, it emitted a first jump and finished the tick at +10.5917 vertical speed. With zero grace, it emitted a double jump and finished at +9.9917. Both inputs moved the body, so an acceptance check for the original game needs the type of jump as well as the displacement. [Source test fixture](https://github.com/mattias800/pocket-peak/blob/0a2737c12a6f4b155fb5dbfd4d4cee3d4ca4dc70/tests/physics.test.ts#L36-L69)

Three.js's FPS example (X01) makes a different trade. It divides each capped render delta into five substeps, so individual `dt` values vary with drawing cadence. That is a compact way to bound per-step movement. For matching event traces across capture rates, use a fixed simulation interval and a common input timeline. [X01 r186 update loop](https://github.com/mrdoob/three.js/blob/9b4a2ac29c63ccb43fd51c5661f2f873ac2c39b8/examples/games_fps.html#L474-L500)

## Implementing the two windows

1. Keep the simulation's last processed tick and queue timestamped press edges. At each draw, advance every fixed tick due. A draw can advance zero or several ticks. Deliver an edge to its first eligible tick, keeping its original time for expiry.
2. Use the collision result to refresh the last supported time. Store a short expiry for a new press. Accept it when both the press and support are still valid. A buffered press can therefore fire on the tick that finds the floor.
3. On takeoff, consume the press and the support credit, then emit a jump event for the presentation layer. The fixture allows one grounded jump. A game offering another airborne jump needs a separate charge and event, as I05 demonstrates.

The original fixture uses integer millimeters and 10 ms simulation steps. Horizontal travel is 10 mm per step, downward acceleration is 2 mm/step² and the takeoff velocity is 40 mm/step. A ledge ends at X = 0, with the last supported tick at 90 ms. A separate drop starts 300 mm above a level floor and lands at 170 ms. Grace is 80 ms and a buffered press lasts 60 ms. [Runnable Python fixture](../lab/code_fixed_step_jump.py)

| Input time in ms | 30 Hz jump time | 144 Hz jump time |
| --- | ---: | ---: |
| Step off, press at 153 | 160 | 160 |
| Step off, press at 193 | No jump | No jump |
| Step off, press at 153 and again at 172 | 160 only | 160 only |
| Fall from 300 mm, press at 137 | 170 | 170 |
| Same fall, press at 95 | No jump | No jump |
| Same 153 ms ledge press, change grace to six rendered frames | 160 | No jump |

Run from the case-library root. Both schedules process the same 100 physics ticks and input edges. The last row changes only the unit of the support grace period.

```sh
python3 lab/code_fixed_step_jump.py
```

For moving platforms, include platform motion in the physics timeline. For pause or long stalls, define the interactive game's catch-up and input expiry policy together. This replay covers one second of regular display cadence, a flat floor and a straight ledge. Its geometry and code are original. I05's game code is MIT and its DM Sans and Outfit fonts have separate SIL OFL terms. X01's example code is MIT. The replay uses Python's standard library and imports no game media. [I05 license and credits](https://github.com/mattias800/pocket-peak/blob/0a2737c12a6f4b155fb5dbfd4d4cee3d4ca4dc70/README.md#credits-and-license) · [Three.js license](https://github.com/mrdoob/three.js/blob/9b4a2ac29c63ccb43fd51c5661f2f873ac2c39b8/LICENSE) · [I05 member fingerprint](../../../Docs/Work/visual-survey/environments-evidence.tsv) · [X01 evidence ledger](../../../Docs/Work/visual-survey/interaction-evidence.tsv)
