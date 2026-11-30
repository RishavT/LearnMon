# LearnMon City Restoration

Paper design for review. The point totals and four-seat premise come from the development guide. The opening rule, map coordinates, claim behavior, and finish display are proposals to test.

Four neighbors start in broken-down corner homes. They learn to diagnose and repair their own systems, then cross town to fix shared properties. Every repair changes something they can see working. Restoring the whole city ends the match, and the player with the most repair points wins. Neighbors can help each other reason through a problem. Each shared problem pays its full value to one player, once.

## From home to town

The four homes sit at the northwest, northeast, southwest, and southeast corners of one connected map. Each home has six Level 1 appliance problems, three Level 2 room system problems, and one Level 3 whole-house problem. Repair the two appliances in a room to unlock its room system. The repaired rooms unlock the house case. Each home uses the same skills and comparable complexity. Cosmetic themes and equivalent input variations distinguish the homes. Each appliance awards 1 point, each room 2 points, and the house 3 points. The resulting 15 points per player count toward the final total.

A player can look around or practice while the other players finish. Shared competition opens for everyone together after all four homes certify. The starting screen previews the full town, including routes and site values, so waiting players can plan their opening. The host can save and resume an interrupted lobby. If a seat leaves permanently before the gate opens, save and resume with that seat or close the unfinished match. In a full match the opening must give every seat the same chance to claim public work. Test the wait between the first and fourth home certifications.

## Shared city

Place repairs throughout the grid, with equal-distance quick, medium, and advanced openings from each home. Every player can take any open job anywhere in town. Roads, paths, and restored shortcuts are shared. Ordinary routes always reach each public site, including the power station. The station's repairs change city lighting and restore powered amenities. Acceptance tests at any site use a local source so a station repair never locks another property or alters its puzzle conditions.

| Tier | Properties | Points per problem | Problems | Total points |
| --- | --- | --- | ---: | ---: |
| Quick | Bike kiosk, flower shop, parcel locker, corner café | 2, 3, 4 | 12 | 36 |
| Medium | Pharmacy, greenhouse, community kitchen, library | 3, 4, 5 | 12 | 48 |
| Advanced | School, ferry terminal, clinic, radio station | 4, 5, 6, 7 | 16 | 88 |
| Expert | Waterworks, train depot, storm barrier | 6, 8, 8, 9 | 12 | 93 |
| Power | Power station | 4, 8, 9, 10 | 4 | 31 |
| **Total** | **16 properties** | | **56** | **296** |

Use a 9 × 9 reference grid for the full board. Rows run north to south and columns west to east, each numbered 0–8. All orthogonal base edges are walkable and cost one move in paper play. Homes sit at (0,0), (0,8), (8,8), and (8,0). Assign the coordinates in each row to the sites in the same order as the tier table above. Quick, medium, and advanced positions form rotated sets around the map center.

| Tier | Coordinates |
| --- | --- |
| Quick | (1,2), (2,7), (7,6), (6,1) |
| Medium | (2,1), (1,6), (6,7), (7,2) |
| Advanced | (1,4), (4,7), (7,4), (4,1) |
| Expert | (3,4), (4,5), (4,3) |
| Power | (4,4) |

Nearest quick, medium, advanced, expert, and power sites are 3, 3, 5, 7, and 8 moves from each corner. Each northern corner has two expert sites at the nearest distance, while each southern corner has one. Rotate seats and count travel, claim conflicts, and repair attempts to see whether the extra choice matters or quick jobs dominate. A restored ferry enables a one-move link from (2,7) to (6,7). Other extra links can enter at production review after checking all four origins. The smaller paper board may compress distances to isolate contested claims and the shared shortcut.

The public problems at each address are separate repair jobs. Players can work on different jobs at the same property concurrently, in isolated workspaces. Every completed job activates a visible fixture or service. Completing a property changes its facade and enables its advertised result, such as a usable pedestrian cut-through, a working public clock, an open ferry crossing, or a radio broadcast. A map cue shows any changed path to all four players. With all homes counted, the scoreboard distributes 356 points across a completed match. Show a shared city progress count out of 56 and the 296 available public points. The per-player ledger includes the 15 home points and records each attributed public solve. Use this ledger to test the proposed ending: the highest total wins, and equal highest totals share first. Record results after the 56th validated public repair lands. Players can save or close an unfinished match with provisional standings and no declared winner. A score leader cannot block the remaining workers by leaving, and expired claims reopen. Test whether players still choose long final jobs once the likely winner is clear.

## One repair

At a site, read the service promise and choose an available job. Pick a reproducible input. Observe its output at a useful point in the system. Compare with another input or trace an upstream value. Change a specific setting or connection, run the input again, and verify the repair against the published service promise. Each action changes what you can observe, how the system behaves, or what you have verified. Wrong changes have explainable simulated consequences. Revert restores the previous workspace state without erasing the player's notes or charging points. Players can choose different useful observations and make valid repairs through different action orders.

At the ferry terminal, the gate opens too early and a repeated ticket adds a second boarding record. Inspect the readiness comparison and ticket register. Moving the release boundary fixes early arrivals, while reusing the existing record fixes the retry. Try an early arrival, an arrival on the boundary, the same ticket again, and an invalid ticket. The timetable is a separate clock repair that needs a midnight test. When all four ferry jobs pass, the crossing opens to everyone.

Start with contrasting appliance outputs and observable settings. Room cases connect several appliances and introduce boundaries that can hide the real cause. Whole-house and public cases add competing hypotheses, combinations of faults, bad input recovery, and regression checks. A player who learned to compare input and output at a bridge can apply that technique to greenhouse telemetry, a library inventory table, audio at the radio station, or scheduling at the depot. They can inspect control settings, input rows, event traces, or signal values as the case calls for. No action spends points, steals credit, or reduces an opponent's health.

## Claims, credit, and rejoin

A player can hold one short exclusive claim on a public problem. The map shows who is working at which site and which problems are free. Claiming requires being at the property. The host accepts one claim when two arrive together and tells the other player which work is available. New evidence or new tested configurations extend the claim. Each case defines which observations distinguish its fault conditions. Repeated observations and returning to tried configurations do not renew it. The first tuning values to test are a 120-second claim with a 20-second disconnect grace period. Tuning should accommodate reading and accessibility needs. A warning gives the player time to act or release their claim. A player can release a claim at any time. Leaving the work area releases it, and disconnect releases it once grace expires.

On release, the public job returns to its original uncommitted fault state. The player keeps a private workspace snapshot and personal notes. If the same player can reclaim the unfinished job, they can resume that snapshot. The next worker starts with their own workspace and cannot submit the former worker's draft or take their credit. Awarding points requires the current claim and a successful verification in that workspace. Completion, credit, and the map change commit as one host operation. Repeated or stale submissions return the already-resolved outcome or a clear reason without changing the score. A committed repair stays credited through rejoin. Wrong attempts and release never transfer points.

One person hosts and invites three players with a room link or code online, or a room code over the local network. The host authority serializes claims, scores, property state, and map updates. Each seat has a private resume credential. A transient disconnect keeps the seat and earned points. A disconnected seat's public claim releases at the end of grace, leaving the town playable. The score still includes that seat when the match ends. Persist the host's match snapshot and make a lost host visible to everyone. Players can reconnect to the same saved room after the host restarts. Verify the LAN mode across distinct devices on one network and the online mode across distinct networks. Four players fill the match at start.

## Rules and content contract

Paper cards and the digital case engine need a case ID, property ID, position, level, value, short symptom, service promise, initial state, public status, and any prerequisites. Give each case a finite set of input samples, inspection targets, editable controls, and deterministic outcomes for their combinations. List the checks that establish a valid repair, with the relevant passing and failing evidence. Verification applies the repair configuration to fresh test inputs and checks observable outputs or invariants. A case can require evidence of the failed condition. A targeted inspection and a run that distinguishes the same fault can each satisfy that condition. Use stable IDs to recognize equivalent evidence and test a normal input plus a relevant boundary or malformed input. Each verified job has one visible world effect, and its property defines the collective result. Keep facilitator answers and hidden verifier inputs out of player-facing materials. Give operations stable IDs and return the resulting state, any new evidence, and a short explanation grounded in the test outputs. Track evidence independently of the editable state. A problem passes only when the acceptance checks pass together. Candidate data must enumerate 96 distinct occurrence IDs, even when several share a system pattern.

System state must support inspecting a target, running an input, changing one setting or connection, undoing a change, and verifying the current state. A move returns an observation or a concrete effect. Map and match operations cover moving, starting a case, claiming and releasing, committing a verified repair, restoring a property, reconnecting, and ending the match. Stable case and property IDs let the same content move from cards to the digital rules. The paper facilitator tracks travel, claims, scores, and world effects. The digital host assumes that role.

## Paper review

Use a four-seat board with location tokens, visible job values, face-down outcomes and test cards, tokens for claims, and a scoring ledger. Run a short slice with all four seats reaching the city, at least two equivalents of a starter job, a shared quick job, one compound public job, and one changed route. Script a collision at a single job, a distinct job at the same property, an expired or disconnected claim, a verified repair that restarts an amenity, and a final tie. Log decision paths, where players wait, attempts to snipe, travel choices, and how players explain their fixes. The short slice establishes whether those rules can be played from the materials. Only a full-board playtest can establish pacing across all 56 jobs. Engine, transport, art pipeline, and session infrastructure decisions follow paper review.

## Design review

The owner reviewed the rules and opening distances against the [quality checklist](../../DEVELOPMENT-GUIDE.md#quality-review-at-every-step). These checks establish design expectations for paper play.

| Dimension | Review and next evidence |
| --- | --- |
| Enjoyment and replay | Hypothesis. Offer another route or case after the required round and record who chooses it without prompting. |
| Decisions, identity, progression, reward | Hypothesis. Compare claiming a near job with taking a higher-value job elsewhere. Ask players what role they played and whether a benefit changed their next move. |
| Learnability and load | Hypothesis. Give the player-facing cards without tips and track first useful probes, misreads, and requests for help. |
| Challenge, skill, mastery | Hypothesis. Observe failure and recovery in one appliance and one linked system. Count brute-force probing separately from reasoned comparison. |
| Transfer | Hypothesis. Reuse a comparison technique on a fresh system with different names and let the player choose the probe. |
| Presentation and game feel | Hypothesis. Each paper result has a public state cue in words and a fixture or route change. Test readable cues now and normal-speed feedback in the playable slice. |
| Controls and accessible feedback | Hypothesis. A participant can identify statuses from text and marker shape. Keyboard focus, text fit, and muted feedback need the playable slice. |
| Shared world | Hypothesis. Record one participant taking a newly opened route because of a different worker's repair. |
| Race fairness | Observed equal closest base distances across all five categories, with an extra expert choice for the northern seats. Measure time and points across rotated seats and include collisions, release, and shortcut use. |
| Stability and continuity | Hypothesis. The paper ledger supports one active claim per player and one credit event per job. Exercise duplicate verification and rejoin on paper, then prove behavior with four network clients. |

The design review is open. Use a facilitator who holds the answers and manages the ledger while the four players act independently. The digital host validates using data kept out of the player interface. A separate reviewer tests these claims before paper results can support a stage exit.
