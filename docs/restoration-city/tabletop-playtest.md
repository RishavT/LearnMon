# Tabletop playtest record

Four Sol agents made choices independently from the player sheet. The facilitator held the outcome key and adjudicated named inputs and settings. The seats sent contingent opening plans, received the results of their actions, and made a follow-up choice with the revised board. The follow-up ferry, crossing, claim, and tie exercises used specific board states so they could test the rules without playing another full match.

The first board failed. The center ferry was surrounded by tiles that only the ferry itself could open. NW and SW reported the blocker before anyone traveled there. The revised board has four open boarding paths, each a single step from a diagonal bank. A second reviewer independently counted the resulting distances.

## Opening

This run sampled the last home problem. Each seat began with 12 home points for the omitted nine repairs. Their choices all found the inverted sensor and earned the final 3 after verification. NE and SW planned to test both bright and dark. NW and SE began with the failed dark behavior, inspected the sensor, and checked that the switch still controlled the corrected lamp. The four home readiness times differed by one case turn in these plans.

| Seat | Public opening and evidence | Verified | Public score | Follow-up choice |
| --- | --- | --- | ---: | --- |
| NW | Bike kiosk. Occupied plus new added zero. Sensor read occupied as empty. Normal polarity preserved the existing-record filter. | R7 | 2 | Moved to B2 in R8, then boarded the ferry in R9. |
| NE | Flower shop. Empty added one. After correcting the inverted sensor, a new return added one and an existing return added zero. | R8 | 2 | Moved to A3 to try a threshold case. Considered the ferry and weighed travel against the claim risk. |
| SE | Café. Sensor inspection found the inversion. The repeat input confirmed zero additional records after correction. | R6 | 2 | Moved to E3, claimed the kitchen at R8, and ran input 5 at R9. It reported inactive. Chose to inspect the comparison before editing in case an earlier invalid-input path explained the result. |
| SW | Parcel locker. Empty added one. The sensor showed inverted. New and existing inputs after correction added one and zero respectively. | R8 | 2 | Moved to D2 to approach the ferry. Planned to take the kitchen if the ferry claim was occupied. |

At the break, each seat had 17 points. The public ledger was 8 points across four repairs. All four took the nearer two-point job before considering a longer or higher-value route. All four opted into another round after the ferry access correction. SW had said they would stop on the first board to fix the blocked map. These are choices made by agent seats asked to test a prototype. Human interest, enjoyment, and voluntary replay remain unmeasured.

## Ferry and changed route

NW moved to C3 at R9 and claimed the gate at R10. An early new scan opened the gate. Inspecting the scheduler found that the timing rule accepted early scans, so NW changed timing to ready. A ready repeat still added a record. NW inspected the register, changed the repeat rule from add to reuse, checked that an invalid ticket still failed, and verified all conditions at R18. The gate and four marked squares opened. This was an adjudicated follow-up with other seats held at their previous positions.

In a separate crossing exercise, SE needed to move from A3 to E3. The ordinary route A3 → A2 → B2 → C3 → D2 → E2 → E3 took six moves. After learning that NW had restored the ferry, SE chose A3 → B3 → C3 → D3 → E3, taking four moves. The change gave a different seat a shorter route and an explicit reason to change plans. This exercise did not measure how readily players notice the restored route while occupied with another job.

## Rules exercised from staged positions

- **Collision and sniping.** Set NW and SW at the bike kiosk. NW claims and changes polarity. SW’s claim and verification against NW’s job are rejected while the claim is live. A separate demonstration job at that address can be claimed concurrently, with its own workspace and ledger. SW chose the separate practice job over waiting, and said they would release it before claiming the main job. The practice job has no match points.
- **Recovery.** Fold in two missed NW turns. The main bike job opens. If SW claims it, running the empty sample counts one again. NW’s stale verification fails because NW is no longer the holder. In the alternative where NW reclaims before SW, NW resumes the corrected private draft and can verify. One successful commit awards two points. A repeat returns the completed outcome at the same score.
- **Incomplete repair.** Use the ferry draft with timing corrected and the original repeat rule still selected. The early test passes and the repeated ticket still adds a record. Verification reports the repeat condition. No points or shortcut are awarded. Correcting reuse under the same live claim and re-verifying awards four points once.
- **Finish and tie.** Enter the nine awards from the facilitator tie exercise. The total public credit is 24, scores are NW 21, NE 23, SE 23, SW 17, and NE and SE share first. An early stop leaves a provisional score.

## Route and fairness check

All corners are one move from a quick site, two from two medium sites, and three from the ferry. All jobs are reachable before the first repair. The symmetry of the board holds under quarter-turn rotations. A minimal known quick path takes five turns including travel and pays 2. A medium takes eight and pays 3. The ferry takes nine and pays 4. Those are lower bounds with correct evidence and no waiting. The observed quick paths took six to eight turns. NW’s careful ferry follow-up spent nine turns at the site after arrival, which is worth less per turn than the minimal ferry route. Near jobs can be a sensible first move even if another route pays more per turn in a practiced replay.

The two-point sites are separate, so the opening did not force claim races. The independent choices support the concern that the near jobs may become a routine opening. They provide no evidence about repeated real-world play. In a staged endgame with 20 of 24 public points awarded, NW leads 24–22 over NE and the ferry is the last job. Four points would put NE ahead. If all seats stop taking turns, the full-restoration rule produces a paused game and no formal winner. A live claim can delay the final job but cannot block it after two idle turns. This checks the rule outcome; it does not show whether a real trailing player will take the last job. A full-board recheck should rotate seats, include the northern expert advantage on the reference grid, and sample actual repair time across task types. Compare the next viable jobs after a favored claim is lost, and test whether trailing players have a worthwhile reason to finish the last slow jobs.

## Learning check

NW received a fresh prompt without action labels. A tool cabinet recognizes a return when its drill cradle is empty and ignores a real return. NW proposed running the empty cradle and a new drill, comparing the sensed presence and count, inspecting the first point where the signal reverses, and retesting the same drill ID to check that it counts once. This is an example of the requested reasoning in one agent response, with no baseline or human evidence. The home inversion also made the near quick puzzle recognizable. A later test should challenge the hypothesis that a player only learned to look for inverted sensors.

## Handoff

The repaired tabletop kit can be used to test moves, isolated workspaces, verification, and credit. It shows an agent can choose a changed route after another seat’s work. The initial board failed independent checks and was revised. Human willingness to replay, pacing and strategy across all 56 jobs, accessibility, audiovisual feedback, and actual multiplayer recovery remain open. Keep a four-human session and platform checks visible in the later gates.
