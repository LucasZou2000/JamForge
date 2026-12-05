# Turn a delivery brief into a readable out-and-back route

`world-gdd-route` · world · worked decision with a separately packaged playable example

**GDD excerpt.** Pick up a route card inside a pottery dispatch room, follow the quarry cart track to a survey signal and return the signed card. The rising chalk cut should feel like part of the same working landscape. A newcomer must recognize the way back.

**Decisions.** First-person walking lets the player read the desk and pass through a real doorway. Assume one adult walker, 1.62 m eye height, 0.30 m radius and 1.80 m headroom. No jump is required. If the owner adds a cart as a controllable vehicle, re-prove turns and width before producing props. Reserve yellow for the survey signal; use ochre roofs, clay vessels, green shutters, olive planting and chipped pale chalk as everyday materials. The return cue is the kiln group above the roofs.

| Beat | What the player sees and does | Consequence for the world |
| --- | --- | --- |
| Dispatch | A pale card is within reach at a work surface. Turn around and take the daylight opening. | Model both wall faces, a true opening, and furnished rear wall. Place the card at a local desk socket. |
| Kiln yard | The warm chimneys and worn cart track lead between workshops. Look back and locate the dispatch house. | Fan whole building roots around the bend. Level the foundations and provide a continuous apron. |
| Hedge break | The track climbs between lower shrubs. Chalk shows through the ruts before large pale outcrops arrive. | A continuous land field controls grade. Yard and hollow share the path centreline and metre scale. Vegetation thins over several metres. |
| Hollow and return | A yellow survey signal rises above the cut. Sign the card. Follow the same ruts back toward the red kilns. | Keep the inside of the bend clear in both directions. Offset the landmark's supports from the interaction point. |

**Release to modeling.** The building kit supplies 6 × 4 m shells, +Y up, +Z front, roots at the finished floor, centred door, local desk socket, roof visibility and occupied local boxes. The world owns their yaw, lot height, light and interaction. A shared kit can produce a dispatch office, open pottery workshop and store without five copies of the same geometry.

**Early correction.** A centreline through the grey doorway cleared the body yet a lateral sample clipped the jamb on the curve. Extend the straight threshold approach before turning into the yard. Keep both the pass/fail measurement and a real first-person doorway image. A passing centreline cannot tell you whether the departing player actually sees the turn.

**Comparison.** Freeze the terrain, seed, cameras and light. Change one family of repeated props from shared individual draws to instanced batches. Compare the crossing image and submissions at the same pose. A lower call count alone cannot predict a player's frame rate.

## Replay and scope

The Ochre Fold example contains the original JamForge blockout, building kit, game and captures. In the checkout enter `Gamedevelop/examples/ochre-fold/`, or extract the separate `ochre-fold.zip` and enter `ochre-fold/`. Run `npm ci` and `npm start`. Walk with WASD, turn with the arrow keys, and press E at the desk and signal. The [playable example](http://127.0.0.1:8146/) begins in the roofed dispatch office.

The verified route covers 73.24 m in each direction and five room-to-road links. The source hash report binds the collision samples, the interaction sequence and the matched route views to the served files. Those checks establish clearance and visibility along this route. A first-time player's route choice still needs a playthrough. The brief-to-route workflow originated in revision `567d63620508b7380ef3b50f925879c98057a6a4`. [Route frames and controls](../../examples/ochre-fold/Review.md) · [Recorded comparisons](../../examples/ochre-fold/evidence/runs.json)
