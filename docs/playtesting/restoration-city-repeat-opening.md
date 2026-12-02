# Restoration City repeat opening playtest

Sid, Nell, Rosa and Akiko played city-v0.1.0 again on 2 December 2026. Three entered Alder House and fixed the porch light. Nell stopped at the same pictured appliance as in the first run. Rosa went one job further than last time. [First run](restoration-city-four-blind-opening.md) · [Release](https://github.com/RishavT/LearnMon/releases/tag/city-v0.1.0)

## What each player did

| Player | First run | Repeat run | What the player said this time |
| --- | --- | --- | --- |
| Sid · P10 | Verified the light. Stopped satisfied at input 19. | Verified the light at 18. Compared three chime inputs and inspected how the unreadable value was interpreted. Stopped at 23. | “The concrete lamp response and paired tests made experimentation legible; curiosity dipped when chime opened with another inverted-polarity problem.” |
| Nell · P13 | Twice clicked the appliance in the home preview and stopped at 5. | The Alder House highlight caught her eye. She clicked the appliance in the picture twice and stopped at 5. Both inputs reached the browser. The room picture and 0/10 repairs stayed the same. | “I couldn’t tell if I’d missed a target or whether that picture was interactive.” [Nell’s last screen](evidence/repeat-opening/nell-map.png) |
| Rosa · P21 | Verified the light, then tried Verify on the chime with required evidence missing. The explanation was outside her view. Stopped at 21. | Verified the light at 16. Ran the chime’s Empty test, changed the setting, scrolled back to Verify and completed the chime at 23. Noticed the porch door system unlock and stopped after her two wins. | “The reward felt mostly like completing a checklist; I didn’t see much change to the home or city.” [Verify after scrolling](evidence/repeat-opening/rosa-chime-verify-after-scroll.png) · [Second repair complete](evidence/repeat-opening/rosa-chime-repaired.png) |
| Akiko · P27 | Fixed the light and explored the map until the 24-input cap. | Selected the ferry, returned to the house, tried the pictured window, then scrolled to find the entrance. Fixed the light at 18. Walked two blocks east and one south, and entered the locked Bike kiosk as the cap was reached. | “I would have liked to see the light come on in the dark.” She was still curious about the ferry at the cap. |

## Rubric answers

Scores run from 1 to 5 using the [question-specific anchors](restoration-city-rubric.md). The last column counts scores at **1 / 2 / 3 / 4 / 5**, followed by the number unscored. A dash means the opportunity or required evidence was missing. The [CSV](restoration-city-repeat-opening-scores.csv) gives a reason for every blank and points to the actions and observations behind the scores.

| Question and task | Sid | Nell | Rosa | Akiko | Counts at 1 / 2 / 3 / 4 / 5 · unscored |
| --- | ---: | ---: | ---: | ---: | --- |
| G01 · Understand the first repair goal | 5 | 3 | 5 | 4 | 0 / 0 / 1 / 1 / 2 · 0 |
| U01 · Find the home entrance | 4 | 1 | 4 | 3 | 1 / 0 / 1 / 2 / 0 · 0 |
| U02 · Pick out the home task on the map | 5 | 5 | 5 | 4 | 0 / 0 / 0 / 1 / 3 · 0 |
| U05 · Recognize how to enter the home | 5 | 1 | 5 | 3 | 1 / 0 / 1 / 0 / 2 · 0 |
| G02 · Diagnose and verify the porch light using evidence | 4 | — | 3 | 3 | 0 / 0 / 2 / 1 / 0 · 1 |
| U09 · Read the first Verify result on the light | 5 | — | 5 | 5 | 0 / 0 / 0 / 0 / 3 · 1 |
| U09 · Read the first Verify result on a second job | — | — | 5 | — | 0 / 0 / 0 / 0 / 1 · 3 |
| G10 · Enjoyment of the opening (agent rating) | 4 | 2 | 3 | 4 | 0 / 1 / 1 / 2 / 0 · 0 |
| G15 · Satisfaction from restoring the light (agent rating) | 3 | — | 3 | 3 | 0 / 0 / 3 / 0 / 0 · 1 |
| U03 · Physical comfort (human report required) | — | — | — | — | 0 / 0 / 0 / 0 / 0 · 4 |

Thirty of 40 planned player-by-task observations could be scored. The remaining ten have missing reasons. Each player’s opening enjoyment matched their first answer exactly. Porch-light satisfaction was first asked in this run.

## What the scores tell us

**The opening still blocks a player who knows where to go.** Nell named the highlighted house immediately (U02 = 5). She expected its pictured appliance to open a repair. Two clicks produced no visible change, and she stopped without reaching the entrance (U01 and U05 = 1). Akiko also tried the house picture and recovered by scrolling (U01 = 3). Sid and Rosa scrolled directly to the entrance (U01 = 4). None of the four entered from the initial viewport on their first attempt.

**A clear confirmation and a satisfying repair are separate results.** All three finishers saw Repaired/Done and correctly understood what Verify had done (U09 = 5). All three called fixing the lamp moderately rewarding (G15 = 3). Sid valued the test result that reversed after his edit. Rosa valued the completion mark enough to try another job. Akiko wanted to see the repaired light work after verification returned her to the list. Only Sid reran the lamp tests between changing the setting and pressing Verify (G02 = 4). Rosa and Akiko both used evidence to change the setting, then accepted the verdict (G02 = 3).

**Rosa saw a different chime outcome.** In the first run, Verify asked for missing evidence and she could not see that message. This time she obtained the evidence before pressing Verify and immediately recognized success. Those attempts exercised different branches. The repeat establishes that she could finish the job by this route. Whether she could find her way forward from the earlier blocked state is still open.

## How to read the comparison

Each run used fresh instances of the same four [personas](blind-seats.md), with the original model and effort settings. The repeat agents received their own persona, a neutral invitation and only their own game screenshots. They could quit at any point. We withheld the rubric, the prior report and other seats’ actions until play ended. A debrief then collected anchored enjoyment ratings and, from those who finished it, satisfaction with the light repair. The independent reviewer scored the actions and player statements. Rosa’s G01 moved from an independent 4 to an agreed 5 when the reviewers read her response alongside the question about the purpose of her first repair. Filter the CSV on `count_in_summary=yes` to count each answer once.

We verified the published Linux archive (SHA-256 `1629fa97a3b22a666b7e6c515102d20ca81caf3b0ac463b272e6be2a94565fda`). Four new saves, rooms and browser profiles started from prefilled join links on Chromium 156 at 1280 × 720, with a 300 ms delay before each capture. All four joined on their third input. The limit was 24 inputs including join. This time the controller enforced it and handled the short direction-key aliases. Rosa’s uppercase key name at input 12 was rejected by the controller and counted as an attempt. She recovered using the supported spelling. The driver version logged for this run was Playwright 1.58.2; the first report records 1.62.1. A pointer selection of a menu option appeared not to stick for all three lamp finishers, who selected the setting by keyboard. This input setup leaves the cause open.

The four separate openings tested no shared match. Route fairness, new-case learning transfer and human first-30-second timing were outside this round. The physical comfort question remains unanswered for all four seats. The map scores concern visible cues and choices; a human would need to report whether the layout caused strain. The earlier human report of a headache remains open. The repeated home-entry blocker holds the opening checkpoint for review.
