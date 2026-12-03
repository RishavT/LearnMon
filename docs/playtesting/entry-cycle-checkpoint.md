# Restoration City home-entry checkpoint

**Hold the opening checkpoint.** Moving the entrance beside the house preview let Nell enter and start a repair after she stalled at the illustration in both prior runs. All nine held-out agents who reached the map entered on their first map input. One of the ten assigned agents stopped at the welcome screen without joining. The frozen exam failed the all-five entry requirement in its first group. [Nell's first map](evidence/entry-cycle/p13-map.png) · [Nell inside](evidence/entry-cycle/p13-inside.png) · [Welcome screen where Dev stopped](evidence/entry-cycle/p12-welcome.png)

## Three-round checkpoint

| Round | Roles | Reached the map | Entered unaided | U01 ≥ 4 | Opened a first repair | Porch light verified |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 1 · Development probe | P13, P21, P27 | 3/3 | 3/3 | 3/3 | 3/3 | 3/3 |
| 2 · Held-out group 1 | P01, P12, P23, P04, P15 | 4/5 | 4/5 | 4/5 | 4/5 | 2/5 |
| 3 · Held-out group 2 | P11, P22, P03, P19, P25 | 5/5 | 5/5 | 5/5 | 5/5 | 4/5 |

The exam requires three groups of five assigned, previously unexposed personas on one frozen build. Every group needs five unaided home entries, at least four U01 scores of 4 or 5, and zero blockers. A player who never reaches the map is still one of the five assigned seats. Their U01 and other home-task ratings are N/O. Group 1 reached the U01 count and failed its all-five entry requirement. Group 2 reached both counts without a home-entry blocker. The third held-out group was unrun. We paused after three playtest rounds as agreed. Any further playtest needs user approval. [Individual scores and anchors](entry-cycle-scores.csv) · [Rubric](restoration-city-rubric.md)

Across the three rounds, the main rubric ratings were as follows. G02 here covers Porch light.

| Criterion | 1 | 2 | 3 | 4 | 5 | N/O |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| U01 | 0 | 0 | 0 | 1 | 11 | 1 |
| U05 | 0 | 0 | 0 | 0 | 12 | 1 |
| G01 | 0 | 0 | 0 | 2 | 10 | 1 |
| G02 | 0 | 0 | 4 | 2 | 2 | 5 |

## What players did

- P13 Nell had recognized Alder House in both city-v0.1.0 runs, clicked its pictured appliance twice and stopped. On this candidate she used the labeled button at input 4, opened Porch light at input 5 and verified it at input 14. The development probe was a repeat with three previously exposed personas. In their prior repeat, two entered and one scored U01 ≥ 4. Here all three entered and scored U01 ≥ 4. Nell moved from 1 to 5, Rosa from 4 to 5 and Akiko from 3 to 4. [Prior repeat report](restoration-city-repeat-opening.md)
- P27 Akiko deliberately explored the ferry first. When she returned to the house, **Enter Alder House** was in the map header while the ferry was still selected. She used it at input 10 and opened Porch light at 11. The button's location kept it beside the map's current-location label when the selected preview showed another building.
- P12 Dev tapped the pictured ferry terminal, power station and a house on the welcome screen. Each input reached Chromium and the four captures are identical. He said, “I don't know whether joining the city would make the map interactive,” and stopped. The room code was already filled. He never saw the relocated home-entry button. P22 Len also tried the welcome-screen ferry. When it stayed still, he switched to the join form and used the home entrance on his first map input. [Welcome capture](evidence/entry-cycle/p12-welcome.png)
- P01 Kit and P15 Sana both ran a test after changing the lamp setting and before using Verify. Sana then tested and repaired Porch chime, and the Porch door system became available. The chime repeats the polarity decision. A fresh problem with different details would be needed to assess transfer.
- P23 Jay opened the lamp and compared two tests. He stopped when Raw sensor changed the button shade and the reading was below his view. P04 Ren opened the lamp and found Inverted polarity. He stopped after a pointer selection left the value unchanged and Home moved the page. P25 Marco also stopped after pointer selection left the setting unchanged. Other agents applied the edit with the keyboard. The prior repeat reported the same pointer pattern. The cause remains open between browser automation and game behavior. [Prior repeat report](restoration-city-repeat-opening.md)
- P21 Rosa found the chime's blocked Verify result only after scrolling back to the top. That earns U09 = 3. She stopped after closing the workbench. The first blind run exercised the same blocked branch and she never found the result (U09 = 1). This feedback issue is a separate reason to hold a claim about chime recovery. [First blind run](restoration-city-four-blind-opening.md)

## Test setup

All three rounds used source commit `ac8897c`, recorded by the same source manifest SHA-256 `bbe79e53d1a0f744e924f928b27268d70286ee20b071fac7ddda45f0276cc68e`. Each role had a fresh room, save and Chromium 156 (Linux) profile at 1280 × 720, a prefilled join link and the neutral invitation. The controller captured play after a 300 ms settle and applied a 24-input cap including join. Players chose their own controls and could stop at any point. The development probe used shortened persona instructions. The held-out groups used the original persona instructions and configured model and reasoning effort. Only the assigned role and player-facing captures informed play. Debrief came after play. [Persona roster](blind-seats.md)

The scorecard uses the independent reviewer's whole-number rubric ratings and reasons for N/O. U05 measures expected behavior of the home entry, G01 the first repair goal, and G02 what each agent did with repair evidence. Repair ratings apply to the job named in each row. The raw run records retain full-resolution ordered captures, controller actions and held-out seat utterances. Held-out videos were compacted to 2 frames per second. The published captures mask room codes.

The implementation checks passed all 13 automated tests. Browser checks exercised keyboard entry, selecting another site while at home, leaving, the disabled door while on the street, and entry at a public site.

Human comfort, elapsed time to the first purposeful action, and audio are N/O in this screenshot rehearsal. The existing human headache report still holds the human opening checkpoint. Four-person play, transfer and release still need separate evidence. [Development guide](../../DEVELOPMENT-GUIDE.md)

## Decision at the pause

Keep candidate A for further review. One candidate went through all three rounds. The three repeat personas and all nine held-out agents who reached the map got into the house and started repairs. The frozen test exposed an earlier failure at the welcome screen and missed the end-to-end opening requirement. The proposed next objective is that a first-time player can use a prefilled join link to reach the controllable city map unaided, even if they first look at the illustration. Ask the user to approve a separate welcome-screen iteration and fresh opening screen test.
