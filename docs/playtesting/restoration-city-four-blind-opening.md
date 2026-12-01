# Restoration City v0.1.0 blind opening check

Four fictional Codex seats tried the public build from the printed join link. This was an opening and first-repair rehearsal. No humans played in this run.

## Setup

Each seat used a fresh room, save and Chromium profile, with Chromium 156 on Linux, Playwright 1.62.1 and a 1280 × 720 viewport. The cached Linux archive matched the published SHA-256. The host supplied a printed join link that prefilled the code. Download, host installation and manual code entry were outside this check. [Public build](https://github.com/RishavT/LearnMon/releases/tag/city-v0.1.0)

The seats received their own persona, a neutral invitation and only their own player-facing screens. They chose ordinary browser inputs throughout. The operator captured the screen after each attempted input with a 300 ms settling delay. No game hints were given. Pauses between decisions include model and screenshot time. The frame counts below cannot establish the human 30-second milestone. The operator scored through each voluntary stop or the 24-input cap, including join inputs. [Rubric](restoration-city-rubric.md) · [Seat definitions](blind-seats.md)

## Opening and first repair

Input 3 joined the room for all four seats. It was followed by the initial controllable map. The map preselected Alder House and showed a house illustration and “6 jobs available”. Its button and keyboard hint for entering the house were below the visible area. A downward scroll exposed both.

| Seat | Visible path | Result |
| --- | --- | --- |
| Sid · P10 | Scrolled at input 4, used Enter Alder House at 5, opened Porch light at 6 and ran a test at 7. The test read Active for “Clear, switch on”. | Porch light verified at 19 with +1 point. |
| Nell · P13 | Clicked the pictured interior at inputs 4 and 5. Neither click produced visible gameplay feedback. | Stopped at 5 without entering the home. Nell said the goal was to fix the home, earn points and then help the city. She could not tell whether the picture was interactive or the input did nothing. |
| Rosa · P21 | Scrolled at 4, entered at 5, opened Porch light at 6, and ran a test at 7. Verified Porch light at 15 with +1 point. | Opened Porch chime at 16. At 21, Verify generated “Gather evidence: Compare sensor presence with a new record or an empty slot.” The browser transcript recorded it outside the captured viewport. Rosa could not tell why Verify had not progressed the task. |
| Akiko · P27 | Clicked the ferry marker at 4, which changed the location preview. Scrolled at 8, entered the home at 9, opened Porch light at 10 and ran a test at 11. | Verified Porch light at 21 with +1 point, then returned to the city map. Cut off at 24. Two keyboard aliases reached the harness in an unsupported form before they were corrected. Neither was counted as a game failure. Inputs 25–28 were excluded. |

Three seats reached the repair through the below-fold entry controls. Nell’s report shows that understanding the broad goal can coexist with uncertainty about what to do next. Her two clicks were delivered to the browser. The captures do not establish that the interior picture was a control or that a control failed to register input. The second-puzzle log confirms that Verify returned a reason. The reason appeared outside the area Rosa could see at that scroll position. This supports a feedback placement check. The run did not isolate transfer.

## Debrief

| Seat | Model and effort | End and simulated enjoyment |
| --- | --- | --- |
| Sid · P10 | GPT-6.1 Sol, high | Stopped after the first repair at 19. Rated 4/5. “That felt like a complete little experiment.” |
| Nell · P13 | GPT-6.1 Sol, low | Stopped at 5. Rated 2/5. Joining felt like progress, then she got stuck. |
| Rosa · P21 | GPT-6.1 Sol, low | Stopped at 21. Rated 3/5. “Seeing the porch light marked ‘Repaired’ felt good and made me try another job.” |
| Akiko · P27 | GPT-6.2 Sol, low | Reached the cap at 24. Rated 4/5 and mentioned seeing her avatar move and the route start at her position. |

The ratings and reasons came from the fictional seats. Rosa chose a second job during the session. That gives the next human test something to look for. Akiko’s cap is not a choice to replay or quit.

## Handoff

Hold the opening checkpoint for a retest. Move the next home action into the first controllable viewport and make its relationship to the house preview clear. Check that the player can find the action without scrolling past the map, then start the first task without coaching. Use different seats and fresh human players for the retest. Once the opening works, check whether test results, settings and verification stay in view when the player switches between them.

Human timing, comfort, enjoyment, voluntary replay and learning are unmeasured. Audio, four-person coordination, route fairness and recovery across clients were outside this run. Keep these questions open. The four isolated rooms collected evidence about first entry and repair only.
