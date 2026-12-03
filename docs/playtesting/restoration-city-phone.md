# Restoration City phone playtest

We tried the opening on a phone-sized browser to see whether players could get into their home, choose an appliance, diagnose it, and see what their repair did in the room. Each browser connected to its own room on the Linux host. The player runs used fictional Codex roles and Chromium 156 with emulated touch at 390 × 844. Each had a fresh seat, save, and browser profile. Physical phone handling, browser chrome, keyboard, reach, and comfort need a device run.

## How we tested

Each player saw the neutral invitation and the game. The operator took their chosen action and returned the resulting view. On the native settings picker, the operator applied the exact option the player named. Each player could stop or use up to 30 attempted inputs. A separate reviewer rated the visible results and the player's decisions using the [city rubric](restoration-city-rubric.md).

Before play, the lead set a limit of three rounds. Every seat had to enter its home and open an appliance unaided. At least four of five needed to score 4 or higher on entry (U01), fixture selection (U05), wayfinding (U06), and the change from room to workbench (U07). At least three had to score 4 or higher on diagnosis (G02) and payoff (G06). Anyone who hit a blocked Verify needed to find and understand its reason (U09 ≥4). Each round used fresh roles from the [existing roster](blind-seats.md).

## Round 1

Five first-time roles completed 11 repairs in 136 inputs on `76163de`. Four players began with the light and one with the chime. All five entered the home, opened their first appliance, and verified it. Three built a diagnosis from evidence and tested the change they made. The reviewer gave each of the three players who hit a blocked Verify a 5 on that branch.

| Seat | U01 | U05 | U06 | U07 | G02 first | G06 first | G06 best | U09 blocked | U09 success |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| P02 Jo | 4 | 3 | 4 | 5 | 3 | 2 | 2 | 5 | 5 |
| P08 Lou | 4 | 5 | 5 | 5 | 4 | 2 | 5 | 5 | 5 |
| P16 Leila | 5 | 5 | 4 | 5 | 5 | 2 | 5 | N/O | 5 |
| P29 Cal | 5 | 5 | 4 | 5 | 3 | 2 | 5 | 5 | 5 |
| P30 Tess | 5 | 5 | 4 | 5 | 5 | 2 | 5 | N/O | 5 |

All five noticed that their first repair counted. None identified the repaired fixture doing its job back in the room. Four later saw and used the door repair unlocked by fixing both fixtures. That later use meets the original G06 wording, which asked for a visible consequence after a successful repair. The first repair exposed a gap the design was meant to address, so the lead chose to revise the return to the room and committed to rating the first payoff for rounds 2 and 3. [First repair](evidence/phone-playtest/round-1-first-repair.png) · [Opened door repair](evidence/phone-playtest/round-1-unlocked-door.png)

Jo left home to explore the ferry route and stopped when short arrow taps advanced one block at a time. Lou stopped after completing the porch. Leila, Cal, and Tess reached the cap.

The technical reviewer also reproduced a Kitchen fan draft reopening with the porch backdrop after a reload, and an arrival animation cut short by an unchanged server poll. Chromium reported invalid validation patterns on the room-code fields. The next build corrects all three cases.

## Round 2

The next version (`ce92f7f`) made the working light illuminate the doorway at dusk with the wall switch on. The player could turn it off and back on. The repaired chime displayed one visitor and could ring again without adding another visitor or earning more points. The technical replay also confirmed the room, validation, and arrival-animation fixes. [Unrepaired porch](evidence/phone-playtest/porch-broken.png) · [Light on](evidence/phone-playtest/porch-repaired-lamp-on.png) · [Light off](evidence/phone-playtest/porch-repaired-lamp-off.png) · [Chime](evidence/phone-playtest/porch-chime-rung.png)

All five fresh seats entered, opened the light, and verified it. They played 150 attempted inputs and completed 12 repairs. Avery saw the light on and Mateo noticed it glowing. The other three described their point or the next job without identifying what the lamp did in the room. Eli and Sam retested their change before Verify. Avery, Ivo, and Mateo had evidence for the edit and chose Verify before running another test. Later, every role used a world change by seeing the light, ringing the chime, or opening the unlocked door repair.

| Seat | U01 | U05 | U06 | U07 | G02 first | G06 first | U09 blocked | U09 success |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| P06 Eli | 5 | 5 | 4 | 5 | 5 | 2 | N/O | 5 |
| P09 Avery | 5 | 5 | 4 | 5 | 3 | 4 | 5 | 5 |
| P14 Ivo | 5 | 5 | 5 | 5 | 3 | 2 | 5 | 5 |
| P17 Mateo | 5 | 5 | 5 | 5 | 3 | 4 | 5 | 5 |
| P28 Sam | 5 | 5 | 4 | 5 | 5 | 2 | N/O | 5 |

Both first-repair thresholds missed by one seat. Every role chose another repair and reached the input cap. The lead kept the map and repair rules, gave the player an explicit way to rerun the same input after changing a setting, and moved the first service result beside the repaired fixture. The next round rates those same two moments with five fresh roles.

## Round 3

The final cohort played `9274cd5`. After an edit, the workbench offered to retest the last input and compare its earlier output with the new one. After Verify, the service and point appeared beside the fixture. Three seats completed a first repair and each used the retest. Jules and Denise noticed the light working when they returned. Miriam noticed the repair and point, then used the door job that opened after both fixtures were fixed. [Retest comparison](evidence/phone-playtest/round-3-retest.png) · [First repair return](evidence/phone-playtest/round-3-repaired-lamp.png)

| Seat | U01 | U05 | U06 | U07 | G02 first | G06 first | U09 blocked | U09 success |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| P05 Mika | 5 | 5 | 5 | 5 | N/O | N/O | N/O | N/O |
| P07 Tam | N/O | N/O | N/O | N/O | N/O | N/O | N/O | N/O |
| P18 Jules | 4 | 5 | 5 | 5 | 5 | 4 | N/O | 5 |
| P24 Denise | 5 | 5 | 4 | 5 | 4 | 4 | 5 | 5 |
| P26 Miriam | 5 | 5 | 4 | 5 | 5 | 2 | N/O | 5 |

Mika opened two benches, wanted a short example, and stopped before running a test. Tam chose public exploration over entering home. Bike kiosk and Pharmacy opened with different headings and jobs over the same picture of two machines. Tam stopped after seeing that the second interior looked like the first. The remaining three played to the 30-input cap and chose the door repair after unlocking it. The diagnosis threshold passed (3/5). The all-five home requirement and first-repair payoff threshold fell short (4/5 and 2/5).

## Phone preview decision

The three rounds covered 15 fictional players, 397 inputs and 30 verified repairs. The final preview keeps the optional retest. After the last cohort, commit `3bd16ee` gave public interiors the same identifiers as their map buildings, with details such as the kiosk's bike rack and the pharmacy shelves. Those details also appear at the corresponding workbench. Touch replays verified both destinations and the same locked jobs, then checked the home lamp, evidence and scoring with a second browser on the host's private address. The 13 City tests passed. There was no fourth cohort. [Bike kiosk](evidence/phone-playtest/preview-bike-kiosk.png) · [Pharmacy](evidence/phone-playtest/preview-pharmacy.png)

The personal phone preview is ready for a device trial. The full opening checkpoint remains open. The 360 × 640 and landscape checks needed deliberate scrolling in some workbench states. At 390 × 844 with a stale chime test, one swipe brings Verify into view. The small viewport typing check changed the viewport height, which leaves phone keyboard behavior and comfort to be checked on hardware. Human replay, transfer, and a four-person match still need observation. [Laptop hosting guide](../../restoration-city/README.md#play-on-your-phone)
