# LearnMon development guidebook

Keep this guide current when playtests, implementation, or releases establish a rule that should carry forward. Record the durable lesson here and link to issues or PRs for details.

## Game and learning

- Apply the player-experience questions in [AGENTS.md](AGENTS.md) when shaping and reviewing a change. During playtesting, follow the choice into the next turn to see how the player can use what they discovered or earned.

## Pipeline

### Direct interaction with objects

Put an object’s natural interaction directly on the object wherever practical. For example, tapping a repaired lamp could toggle it, and tapping a chime could ring it.

Implemented for the Restoration City v0.3.0 phone preview. Choose the faulty lamp or chime to open its repair. After repair, use the lamp or chime directly in the room. Its attached label shows the working state and repair credit separately.

### Debugging on a phone

Keep the fixture picture, the repair question, and the current result in view as the player chooses an action. Use the action panel to open the available tests, inspections, and settings for that job, with a way back to the main actions. Keep the most recent observation and the player's edits when they move between those menus. The actual test inputs, evidence, and verification rules belong to the case.

Show what's wrong with the fixture and how it should work as two distinct facts. Keep both clear as the player chooses a test or changes a setting.

### Repair rewards

Make a successful repair feel like a win. Show what the repair restored and how many points the player earned. Let the player see those points flow into their total while they can keep playing.

## Quality review at every step

Review each substantive step that could change what players notice, decide, learn, or experience. This includes design decisions, paper tests, architecture and tool choices, playable builds, production and content changes, and launch. Group related edits in one checkpoint. Routine commands and housekeeping belong to the checkpoint they support.

The owner checks every row below. Before the checkpoint, name the expected result, the observable pass condition, and what would overturn it. A separate Sol reviewer tries to falsify the result through a counterexample, an independent replay, or a check of the raw evidence. The reviewer records what they actually did and saw. The main agent decides whether to advance, records the reason, and keeps substantive disagreements visible even when resolved.

| Dimension | Evidence and reasons to revisit |
| --- | --- |
| Enjoyment and voluntary replay | Give players a genuine chance to stop after the required turn. Record who freely takes another turn, starts a different route, or returns later, along with what they choose. Ask what drove the choice after observing it. Prompted continuation, praise, and a stated intention to replay are weaker signals. Look at the players who stop as closely as those who continue. |
| Decisions, identity, progression, and reward | Observe two plausible choices with different consequences. See whether players can explain their role, predict what they give up, and use something they just earned on the next turn. A dominant action, an interchangeable role, or a reward with no effect on a later decision deserves another pass. |
| Learnability and cognitive load | Start someone new without coaching. Record time to the first meaningful decision, hints, misreads, and where the player looks for rules or evidence. Repeated prompts, an overlooked option, and reliance on the facilitator point to a problem. |
| Challenge, skill, and mastery | Compare novice and practiced attempts across representative difficulty levels. Record choices, mistakes, recovery, and improvement. Look for wins by guessing, stalls that skill cannot overcome, and harder levels that add repetition without requiring deeper reasoning. |
| Transfer | Trace the taught concept from the player’s action to the effect it has in the world. Check whether arbitrary inputs or a detached quiz produce the same effect. Present a fresh problem with a different surface form and without the taught action labels. Record the unaided choice and reasoning. A correct answer based on a memorized location, visible hint, or repeated wording does not demonstrate transfer. |
| Audiovisual clarity, character, and game feel | Play at normal speed and observe action, impact, and consequence together. Check whether players connect the sound, animation, and timing to the action, and can distinguish roles or actions where the design calls for it. Flag clutter, confusing cues, and timing that hides input or feedback. |
| Controls and accessible feedback | Try the intended controls at the smallest supported display size. Check focus, input recovery, readability, and whether essential cues remain clear with audio muted or color removed. A blocked action, unreadable state, or essential single-channel cue needs a fix and retest. |
| Shared-world interaction | Observe whether another player's work changes an available route or decision, whether people notice and coordinate around it, and what happens when a contribution fails or two people want the same task. Separate evidence of a shared map from evidence of useful social play. |
| Race fairness and route viability | Compare points, time, and access for plausible routes from each starting seat. Rotate seats and include travel, waiting, failure, disputed credit, and simultaneous claims. Investigate a consistently advantaged seat, a trivial points-per-minute route, or a way to lock someone out of viable work. |
| Stability, performance, and continuity | Check the workflows at risk, including intended hardware, ordinary and busy play, saving and loading, disconnect and rejoin, and simultaneous or repeated claims. Lost or duplicated credit, state disagreement, blocked recovery, and failures on the supported setup need a fix and retest. |

Set the evidence bar for the stage before gathering results.

- **Design and paper.** Trace decisions with examples, compare routes by points and turns or elapsed time, and observe a tabletop attempt without coaching. Compare alternatives with a counterexample. Use sketches or paper cues for presentation. To exit paper, record actual tabletop evidence for voluntary continuation, viable routes, and decisions changed by another player’s work. Runtime performance, actual controls, audiovisual timing, and network behavior need later evidence. Record those gaps and who will test them.
- **Architecture and tools.** Run a focused spike or compare a real constraint against official documentation. Show the effect of the decision on startup, input, deployment, save recovery, or shared state as applicable. A tool demo can support technical feasibility. Enjoyment, mastery, and transfer still need observation in play.
- **Playable build.** Use the running slice with the intended inputs, including someone new and someone with practice when the question calls for both. Record voluntary choices and stop points, unaided transfer, and failures. Exercise four separate clients for network claims and record the number of actual people separately.
- **Production and content.** Recheck the changed flow and a neighboring flow. Sample multiple levels and routes, including novice and practiced play, then verify the change on the relevant hardware or with the real assets. Check for a new dominant route, inaccessible feedback, or a progression regression.
- **Launch.** Use the candidate people will receive. Verify that intended players can open the private link, sign in, and play on supported setups. Test the manual, join steps, critical flows, and recovery. Test installation when the user requests an installable build. For the restoration city, finish both the four-client technical check and the four-human session. Confirm that earlier evidence still applies to the candidate and repeat checks affected by late changes. Mark any untested claimed setup as unverified. Narrow a support claim only through a recorded decision acknowledged by the user.

Keep one short review record in the relevant issue or PR. Give the version and setup, participants or client counts, and one line per dimension with the result, evidence, and owner or next checkpoint when needed. Mark the basis as **observed**, **hypothesis**, **deferred**, or **out of scope**, and explain the last two. Link examples, measurements, or captures that let another person check what happened. Summarize the decision and durable findings in this guide. At small sample sizes, report what each person did and treat conflicting observations as a reason to test again. Set time and performance targets for the actual scenario and supported hardware. These are project decisions.

A checkpoint passes when the evidence meets its stated conditions for the current stage. Hold it when material evidence is absent or contradicts a claimed pass. Work with a question that can only be answered in a later stage may advance with a named owner, a concrete test, and a due checkpoint if acting now is reversible and the risk is affordable. Material unanswered risks block release. Record what failed or who disagreed, change the relevant work, and retest against the original condition. If a condition changes, record why before collecting new evidence.

For example, the paper test might show that restoring the pump opens another player's route, yet every rotated seat race could still converge on the same quick site for the highest points per minute. If players finish the required turn and decline an optional second turn, the opened route is evidence of a shared benefit. The route race and replay checks still fail. Hold the stage, test a changed travel or reward rule with rotated seats, and give players the same genuine chance to leave.

### Research behind the review

GameFlow lists challenge, player skill, control, goals, feedback, concentration, immersion, and social interaction. Its initial evaluation used expert reviews of two real-time strategy games. Ryan, Rigby, and Przybylski link autonomy, competence, and relatedness with enjoyment and future play in their studies. The MDA framework helps trace a rule through play behavior to player experience. Valve’s playtesting talk describes observing players repeatedly and testing specific hypotheses. These sources inform what we inspect. LearnMon sets its pass conditions and checks them on its own players and builds. [GameFlow](https://doi.org/10.1145/1077246.1077253) · [Motivational Pull of Video Games](https://selfdeterminationtheory.org/SDT/documents/2006_RyanRigbyPrzybylski_MandE.pdf) · [MDA](https://aaai.org/papers/ws04-04-001-mda-a-formal-approach-to-game-design-and-game-research/) · [Valve playtesting talk](https://cdn.fastly.steamstatic.com/apps/valve/2009/GDC2009_ValvesApproachToPlaytesting.pdf)

The Zombie Division study compared math embedded in the game's actions with math presented separately. Physics Playground tested explanations and outside-game transfer in one physics game. These studies inform our checks for useful reasoning and apply to the games they studied. Transfer in LearnMon still needs a fresh problem and evidence from our own players. Microsoft’s accessibility guidance gives concrete examples of redundant cues to test with actual inputs and displays. [Zombie Division](https://doi.org/10.1080/10508406.2010.508029) · [Physics Playground](https://doi.org/10.1016/j.learninstruc.2021.101547) · [Xbox Accessibility Guidelines](https://learn.microsoft.com/en-us/xbox/accessibility/guidelines)

## Debugging Trail

- Preserve the Tuxemon world, exploration, party progression, and capture loop. LearnMon’s encounters turn debugging techniques into moves. Each required case must be solvable with the moves the player has earned.
- Keep the case objective, evidence, and next choice in the battle. Show a full stack trace or request and response together. Explain an outcome through the evidence that changed when the player acted.
- Give each move a recognizable effect. A scan uncovers a log, a request travels and returns, and a patch changes the line it acts on. Keep effects short enough to support turn rhythm.
- Keep recoverable mistakes meaningful. For example, a premature retry can create a simulated duplicate order, and a wrong diagnosis still leaves the original clues available.
- Tie HP changes to the evidence. Reward each new finding once, keep evidence review free, and carry the same party HP through companion switches. At zero HP, offer a fresh attempt and a way back to City Park without advancing the case.
- Keep a captured problem’s name visible from the wild encounter through the Backpack, party, and save/load. When a case uses a contextual technique name, show how it relates to the technique the companion learned.

## Turning playtests into product decisions

Use the [game-product-lead skill](.agents/skills/game-product-lead/SKILL.md) after analysis and before selecting a fix. The user approves the direction. The lead records what outcome is sought, which findings support it, what should keep working, and what evidence would change the recommendation. To invoke it, ask: “Use $game-product-lead on the repeat opening report and recommend the next product decision.” For a separate advisory review, ask Codex to delegate that brief to the [game-product-lead agent](.codex/agents/game-product-lead.toml).

## Game development skills

Codex discovers these skills from the repository’s `.agents/skills/` directory. Read the applicable guides and use LearnMon’s player-experience and release checks when applying their advice.

- [game-ui-ux](.agents/skills/game-ui-ux/SKILL.md) for HUDs, menus, focus, navigation, and readable layouts.
- [game-ui-feedback](.agents/skills/game-ui-feedback/SKILL.md) when choosing a layout or reviewing what a composed screen draws attention to and what players see after acting.
- [create-game-assets](.agents/skills/create-game-assets/SKILL.md) for asset direction, sourcing, provenance, and in-game validation.
- [game-feel](.agents/skills/game-feel/SKILL.md) for input feedback, animation timing, and readable consequences.
- [audio-design](.agents/skills/audio-design/SKILL.md) for sound cues, music transitions, and mix.

The four imported skills come from [awesome-gamedev-agent-skills at commit `c6ca6c41c839b68319ffc08430b99ab768debc32`](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/c6ca6c41c839b68319ffc08430b99ab768debc32/skills/disciplines). They retain the upstream [Apache 2.0 license](.agents/skills/LICENSE) and [attribution notice](.agents/skills/NOTICE).

To update the imported skills, choose an upstream commit, review changes to all four folders and the upstream licensing files, and copy each complete folder with its file modes. Update the commit here and verify that a fresh checkout discovers all four skills and includes their referenced files.

## Debugging Trail review and release

- Run automated rules tests and a real, normal-speed keyboard playthrough. Check readability and focus at laptop resolutions, including the longest evidence, wrong-answer recovery, party switching, and capture.
- Check the actual player experience in addition to state transitions and event logs. The v0.2 native combat experiment validated the animations but broke the reading flow into too many prompts. Use the earlier side-by-side battle layout as the reference.
- Share the release through the private browser link. If the user requests a Linux x86-64 AppImage, use the manual GitHub Actions workflow. Verify the download and its checksum, and test the no-FUSE launch path. Record any hardware, browser, or OS coverage gaps in the release notes.

## Restoration city

Four homeowners restore homes and public sites on one shared map. Scatter the sites across the city so players move through shared space. Each home has ten problem occurrences, with six at level 1, three at level 2, and one at level 3. Solving a level earns its listed points once. The paper test should use a shared restoration total for public sites and equal starting opportunities for homeowners. If a separate public standings display is wanted, settle what it measures during the paper stage.

Every home offers 15 points (6 × 1 + 3 × 2 + 1 × 3). The four homes account for 40 problem occurrences and 60 points.

| Public sites | Sites | Points per site's solved levels | Occurrences | Points |
| --- | ---: | --- | ---: | ---: |
| Quick | 4 | 2, 3, 4 | 12 | 36 |
| Medium | 4 | 3, 4, 5 | 12 | 48 |
| Advanced | 4 | 4, 5, 6, 7 | 16 | 88 |
| Expert | 3 | 6, 8, 8, 9 | 12 | 93 |
| Power station | 1 | 4, 8, 9, 10 | 4 | 31 |
| Total | 16 | | 56 | 296 |

The whole city has 96 problem occurrences and 356 available points. An occurrence is a place to solve a problem. Mechanics can recur across sites when the situation gives players a reason to apply them again.

Public restorations should have a benefit all four homeowners can see or use. Keep control of each home with its homeowner. Exclude private districts, wagering, and takeovers. Leave the order of public work open and avoid adding point quotas or caps to the brief.

### Who owns each stage

The main agent uses Astra to frame the next question, resolve decisions with the user, and review evidence against the stage exit. Sol agents do hands-on work and independent review. Keep the reviewer separate from the implementer. The main agent can use Astra for a high-level task when it calls for synthesis or a difficult design decision. Record the reason if it matters to the handoff.

At the end of each stage, update this guide with the current stage, decision and reason, evidence links, open questions, and a concrete next task. For a playtest, record the version, setup, who played which role, what happened without coaching, and what remains untested. Keep the raw notes or recordings in a linked issue or PR where practical.

### Stage exits

1. **Paper test.** Use a shared map, four home cards, representative public sites, and a ledger. Play the first few decisions without coaching. Check that players can explain why a solve earned its points, where to go next, and who benefits from public work. Check equal home opportunities and duplicate point claims. Record one restoration that changes another player's available route or decision, and one failed attempt and how the player recovers. Record what changed and seek agreement on the rules before building a prototype.
2. **Playable slice.** Build the smallest version that can answer the open questions. Show a playable home task and a shared public restoration. Use temporary assets while testing movement, feedback, and whether the benefit is visible. Give players a fresh problem and see if they apply what they learned without being told which action to choose. Choose a framework only after comparing what the slice and deployment need, including device access and multiplayer testing.
3. **Multiplayer slice.** Give each of four client instances its own player identity. Exercise join order, simultaneous solves, repeated submissions, disconnect and rejoin, and late state refresh. Confirm that everyone sees the same public result and that the same solve is scored once. A local four-instance check establishes software behavior. Record how many people actually played. Use a separate four-human session to assess coordination and whether the rules are understandable.
4. **Release candidate.** Use assets with recorded source, creator, and redistribution terms. Test text size, contrast, focus, input, and feedback that works without color or sound alone. Write a short manual covering controls, scoring, host setup, and how players join and reconnect. Test the private browser link and join instructions on supported devices. For any proposed store, check its current account, build, asset, review, and distribution requirements before promising availability.

### Research for the next stages

Ken Birdwell describes how the Half-Life team responded to an unsatisfying build by concentrating on a playable prototype. Nintendo’s Splatoon team tested its game with simple tofu characters before developing the final characters. Those examples support keeping the first experiment small and playable. Valve’s playtesting talk covers repeated observation with test players. Decide what a session should teach us, watch where players get stuck, and repeat after a change. [Half-Life retrospective](https://www.gamedeveloper.com/design/the-cabal-valve-s-design-process-for-creating-i-half-life-i-) · [Splatoon developer interview](https://www.nintendo.com/en-gb/Iwata-Asks/Iwata-Asks-Splatoon/Splatoon/1-It-Started-With-Tofu/1-It-Started-With-Tofu-1021365.html) · [Valve playtesting talk](https://cdn.fastly.steamstatic.com/apps/valve/2009/GDC2009_ValvesApproachToPlaytesting.pdf)

For a later network prototype, compare deployment and transport limits against the intended host and clients. For example, Godot’s WebSocket documentation explains its browser support and the tradeoff of reliable ordered transport. Use official documentation to check any candidate against the test cases before choosing it. [Godot WebSocket documentation](https://docs.godotengine.org/en/stable/tutorials/networking/websocket.html)

Use the existing game UI, asset, game feel, and audio skills as their work comes up. Add guidance for networking only if the multiplayer slice exposes a recurring gap. Keep the observed test cases in this guide so they survive a framework change.

### Current status and handoff

The four-seat paper exercise used Sol agents and a facilitator. Review caught a ferry that could only be reached after its own repair. The revised board lets each corner approach the ferry, and an adjudicated repair changed another seat’s route. The exercise also exposed the risk that every seat opens with the nearest quick job. Human enjoyment, voluntary replay, strategy across the full city, and unaided skill transfer still need observation. [Paper kit](docs/restoration-city/tabletop.md) · [Playtest record](docs/restoration-city/tabletop-playtest.md) · [City design](docs/design/restoration-city.md)

For the playable candidate, the Linux host runs Node 24 and serves the browser client from the same address. This keeps the match, claim, score, and save state on the host, with one link for friends to open. We chose the browser route for joining on devices that already have a browser. A Linux x86-64 package can carry the host runtime, and the pinned Node executable ran in the Manjaro test container. A Python or native game package could also host the trial, but neither reduces browser join friction for this design.

Four test clients completed all 96 jobs through the host and agreed on the result, with 296 public points and 356 total. The tests exercised simultaneous claims, repeated submissions, an expired claim, an isolated draft, and host restart. Separate Chromium profiles exercised the join screen, a failed and successful repair, refresh, and recovery with a copied save at a new address. A second Sol reviewer independently checked keyboard controls, the evidence gate, and the ferry crossing. The reviewer caught a route-length display that ignored the open ferry. The corrected display and crossing passed a fresh check. [Independent digital playtest](docs/restoration-city/digital-review.md) · [Host and player manual](restoration-city/README.md)

In the playable build, each homeowner can begin public work as soon as their own home is ready. The first players to certify can reach public jobs sooner. The city can finish with empty seats, and final scores use the joined players’ totals. A one-seat test finished all ten home jobs and 56 public jobs for 311 points.

The [blind-player roster](docs/playtesting/blind-seats.md) can rehearse first impressions and reproduce interface issues with fictional Codex seats. Keep those observations separate from human evidence.

Use the [Restoration City gameplay and UI/UX rubrics](docs/playtesting/restoration-city-rubric.md) when planning and scoring playtests. Keep them out of the player’s materials during blind play. Record each selected question on the [1–5 score sheet](docs/playtesting/restoration-city-scores.csv) with the evidence for that rating.

The v0.2.0 phone playtest kept the chosen fixture recognizable from the room to the bench and back. At the bench, label previous results after a setting change. Let the player rerun the same input and compare the two observed outputs. In the room, show the repaired fixture doing its job under the conditions present there. A visible lamp glow at dusk with the switch on is evidence of the repair in use. A point or repaired label confirms credit. Keep the next appliance available. The three fictional-seat rounds ended with four of five opening a home fixture and two of five recognizing their first repair in the room. The last build added distinguishable public interiors after a player stopped at two places that looked alike. [v0.2.0 phone playtest record](docs/playtesting/restoration-city-phone.md)

The v0.3.0 phone preview adds direct use to the repaired lamp and chime and keeps the scene, question, and result visible while action choices change. A real retest can show Verify in the current menu. The review uses the same observation rules for all three fictional-player rounds and records whether players used a repaired fixture by choice. The next check is a real phone on the laptop’s Wi-Fi, including the first repair return and a visit to a public site. [Direct actions playtest record](docs/playtesting/restoration-city-actions.md)

The v0.3.0 browser follow-up separates the fault from the expected behavior and shows points reaching the total as play continues, with the compact grid reward and corrected landscape chime result verified in browser replays. On a physical phone, observe an unaided first repair and whether the player notices the reward and starts another job.

The four-human match is still due. The [repeat opening playtest](docs/playtesting/restoration-city-repeat-opening.md) holds the unaided opening checkpoint. Review the entry blocker and the outstanding human comfort report before selecting a build for that session. Give the host the manual, observe one unaided join and first repair, and gather replay, mastery, transfer, and route-fairness evidence. Compare points and time from each player’s home certification to see how much an early start matters. Include a recovery and a remote join from the setup players plan to use. Record the device and browser combinations separately from viewport tests. A production or store release still needs that evidence.

Share Restoration City builds through the private browser link. If the user requests an AppImage, the Linux workflow can build it with the portable host archive or wrap the released archive for an existing tag. Check the download and the AppImage checksum, and exercise the desktop chooser, browser handoff, keyboard shutdown, and no-FUSE launch. The v0.3.0 Linux downloads and self-hosting instructions are in the [host and player manual](restoration-city/README.md#self-host-v030-on-linux).
