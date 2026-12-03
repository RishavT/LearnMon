# Restoration City direct actions playtest

The v0.3.0 preview gives the porch light and chime a direct action after repair. In the workbench, the fixture, repair question, and current reading stay visible as the player opens tests, inspections, and settings. A retest uses the same input and shows both measured readings.

## How we tested

We drew five fictional Codex roles per round from the [30-role roster](blind-seats.md), balancing first-look styles, software familiarity, and tolerance for friction. Each role used its configured model and reasoning effort in a fresh session. The operator applied each chosen input in a separate Chromium 156 room with emulated touch at 390 × 844. A role saw only its own game views and could stop or take up to 30 inputs. Each cohort used a frozen build. The operator kept the raw records private.

The [rubric](restoration-city-rubric.md) set the scoring anchors. Before play, the lead required four of five roles to find an action family and use a child choice unaided, with U05 and U07 of at least 4. At least three needed to use evidence and check the result of their first repair (G02 ≥4), and at least three needed to notice its effect back in the room (G06 ≥4). Two needed to operate or predict the direct use of a repaired object during play. At least one needed to operate it and identify the effect. Anyone who hit a blocked Verify needed to find and understand its reason (U09 ≥4). We stopped when these conditions were met or after the third round.

## Round 1

Five roles took 149 inputs and verified seven repairs on `ca68ba1`. All five opened the action menus, chose a test, diagnosed the light, and checked the effect of their change. Four identified the working lamp and one reported the repair credit. All five went on to the faulty chime. None operated the repaired lamp or predicted its direct use in ordinary play. Both taps to the illustrated faulty objects opened their expected workbenches.

| Role | U05 family | U07 submenu | G02 first repair | G06 first repair | U09 success | U09 blocked | Direct use or prediction |
| --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| P08 Lou | 5 | 5 | 5 | 4 | 5 | N/O | Neither observed |
| P14 Ivo | 5 | 5 | 5 | 4 | 5 | N/O | Neither observed |
| P25 Marco | 5 | 5 | 4 | 4 | 5 | N/O | Neither observed |
| P01 Kit | 5 | 5 | 5 | 2 | 5 | N/O | Neither observed |
| P17 Mateo | 5 | 5 | 4 | 4 | 5 | N/O | Neither observed |

N/O means the role did not encounter that branch. Kit repeated a Clear test. The host recorded both actions and returned Active both times. The two settled frames were identical, and Kit could not tell whether the second tap registered. Every role used four Back inputs before its first Verify. Three raised the extra navigation when they stopped. Four roles reached the 30-input cap. Lou stopped after 29 attempts and a look, believing the cap had been reached.

The lamp already lit the doorstep on return, and the locked door gave the faulty chime a clear purpose. The repaired lamp's interaction was also the third small line on its receipt. The lead kept the immediate glow and the option to continue repairing. The next build gives the mounted objects visible controls, puts the action first on the attached label, and acknowledges repeated readings even when their values match. After a same-input retest, Verify is available in the current menu. The review kept the same decision criteria for the next cohort.

## Round 2

Five roles took 140 inputs and verified nine repairs on `13cbde3`. All five used a child choice, diagnosed their first fixture, and used contextual Verify after the retest. Jules went Back once before the first Verify. The other four went Back twice. All five needed four Back inputs in round 1. Jules repeated a test and saw Observation 2 while the measured value stayed Inactive.

| Role | U05 family | U07 submenu | G02 first repair | G06 first repair | U09 success | U09 blocked | Direct use or prediction |
| --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| P30 Tess | 5 | 5 | 5 | 4 | 5 | N/O | Neither observed |
| P11 Mara | 5 | 5 | 4 | 2 | 5 | N/O | Neither observed |
| P18 Jules | 5 | 5 | 5 | 5 | 5 | N/O | Used the attached light and chime labels |
| P02 Jo | 5 | 5 | 5 | 4 | 5 | N/O | Neither observed |
| P09 Avery | 5 | 5 | 4 | 4 | 5 | N/O | Neither observed |

Jules switched the light off and on, saw the doorstep darken and brighten, and kept the same point. Later Jules rang the chime and saw the previous visitor count stay at one as the separate ring count changed. One role met the direct-use condition. Three other roles chose the next faulty appliance, and Jo left to explore. Jo stopped while walking toward the ferry. Mara stopped after a second repair. Tess, Jules, and Avery reached the input cap.

Mara and Avery wanted to know what the chime counts, and Jules had expected a second arrival from another ring. The final round kept the room interactions and explained occupied readings and existing records in the home chime question. A separate short-height change gave the setting name room above Back and Verify.

## Round 3

Five roles took 150 inputs and verified ten repairs on `550ce19`. Everyone used a child action unaided, repaired the light and chime, and opened the door workbench. Four used contextual Verify after their first retest. Ren used the visible evidence request to recover from a blocked chime Verify, then tested an occupied visit and an empty input before verifying again.

| Role | U05 family | U07 submenu | G02 first repair | G06 first repair | U09 success | U09 blocked | Direct use or prediction |
| --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| P04 Ren | 5 | 5 | 3 | 4 | 5 | 5 | Neither observed |
| P03 Perry | 5 | 5 | 5 | 5 | 5 | N/O | Used the attached light and chime labels |
| P22 Len | 5 | 5 | 4 | 4 | 5 | N/O | Neither observed |
| P26 Miriam | 5 | 5 | 4 | 4 | 5 | N/O | Neither observed |
| P20 Owen | 5 | 5 | 5 | 2 | 5 | N/O | Neither observed |

Perry switched the repaired light off and on, then rang the repaired chime twice. The room showed one visitor and two rings, with two repair points. The other four continued to the faulty chime after the first repair. Len opened the lamp and chime by touching their artwork and expected the unlocked door's artwork to work the same way. The door label opened its repair on the next tap. Perry reported missing the last door-test view, so we left that view unscored. The recorded direct-use actions happened earlier.

## Preview decision

The three rounds covered 15 fictional players, 439 attempted inputs, and 26 verified repairs. The final group met the workbench, diagnosis, first-repair effect, and blocked-Verify thresholds. One of five used a repaired fixture during ordinary play, below the two-person target. The same player used both kinds of fixture. Direct use was observed in zero, one, and one role across the three rounds. The preview went forward for a personal phone trial. The study stopped at the agreed cap of three rounds.

## Technical review

The owner and independent reviewer used touch-enabled Chromium 156 on Debian at 390 × 844, 360 × 640, 390 × 500, and 640 × 360. A 1280 × 800 desktop replay used mouse, keyboard, and ordinary wheel scrolling. The checks covered both porch repairs, longer home jobs, and Main grid transfer, which has the largest set of test, inspection, setting, and evidence choices. Touch taps started at measured targets without browser-assisted scrolling. Long choice lists scrolled inside the action panel. A separate entry replay kept the name field focused and the Join target reachable at a reduced viewport height.

[Same-input comparison and contextual Verify](evidence/direct-actions/retest.png) · [Working light switched off in the room](evidence/direct-actions/lamp-switch.png) · [Full chime question at 390 × 500](evidence/direct-actions/compact-chime.png)

| Review dimension | What we observed |
| --- | --- |
| Enjoyment and voluntary replay | The fictional roles' next choices and stops appear in the round records. Human enjoyment and voluntary return remain open. |
| Decisions, identity, progression, and reward | A faulty object opens its repair. A repaired porch object operates in the room. The credit, working state, and next open job are visible. Direct use leaves earned points alone. |
| Learnability and cognitive load | The rounds score first family and submenu selection. Technical replays keep the scene, question, and reading in place through Back and show actual observations, evidence requests, and failed Verify reasons. |
| Challenge, skill, and mastery | Authored input choices, settings, evidence groups, and Verify rules still decide each repair. The browser replay covered a wrong diagnosis, new measurements, undo, and an advanced public job. |
| Transfer | The sessions did not include a fresh problem scored for unaided transfer. |
| Audiovisual clarity, character, and game feel | The lamp glow and visible switch state change together. The chime's count labels distinguish the same visitor from additional rings. Visible cues read with sound muted and reduced motion. |
| Controls and accessible feedback | Actual picture-center taps and keyboard activation work on both fixtures. A nearby blank wall does nothing. Setting choices and Back keep focus and draft state. |
| Shared-world interaction | A second seat can join without disturbing the first seat's active action menu. Host tests cover shared claims and score consistency. Cooperation between people needs its own session. |
| Race fairness and route viability | The 96-job match test covers all four seats and the full point inventory. The browser replays checked distinct public interiors and access rules. Human route choice and race fairness need a match. |
| Stability, performance, and continuity | All 13 City tests passed. Earlier saves reopened, another tab's observation replaced a stale comparison, and the visible readout recovered after a lost connection or failed save. |

The release is a personal phone preview. Physical touch, keyboard and browser bars, comfort, human transfer, and the four-human match are still to be checked. [Host and player instructions](../../restoration-city/README.md)
