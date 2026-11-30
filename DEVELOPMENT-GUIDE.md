# LearnMon development guidebook

Keep this guide current when playtests, implementation, or releases establish a rule that should carry forward. Record the durable lesson here and link to issues or PRs for details.

## Game and learning

- Apply the player-experience questions in [AGENTS.md](AGENTS.md) when shaping and reviewing a change. During playtesting, follow the choice into the next turn to see how the player can use what they discovered or earned.

## Debugging Trail

- Preserve the Tuxemon world, exploration, party progression, and capture loop. LearnMon’s encounters turn debugging techniques into moves. Each required case must be solvable with the moves the player has earned.
- Keep the case objective, evidence, and next choice in the battle. Show a full stack trace or request and response together. Explain an outcome through the evidence that changed when the player acted.
- Give each move a recognizable effect. A scan uncovers a log, a request travels and returns, and a patch changes the line it acts on. Keep effects short enough to support turn rhythm.
- Keep recoverable mistakes meaningful. For example, a premature retry can create a simulated duplicate order, and a wrong diagnosis still leaves the original clues available.
- Tie HP changes to the evidence. Reward each new finding once, keep evidence review free, and carry the same party HP through companion switches. At zero HP, offer a fresh attempt and a way back to City Park without advancing the case.
- Keep a captured problem’s name visible from the wild encounter through the Backpack, party, and save/load. When a case uses a contextual technique name, show how it relates to the technique the companion learned.

## Game development skills

Codex discovers these skills from the repository’s `.agents/skills/` directory. Read the applicable guides and use LearnMon’s player-experience and release checks when applying their advice.

- [game-ui-ux](.agents/skills/game-ui-ux/SKILL.md) for HUDs, menus, focus, navigation, and readable layouts.
- [create-game-assets](.agents/skills/create-game-assets/SKILL.md) for asset direction, sourcing, provenance, and in-game validation.
- [game-feel](.agents/skills/game-feel/SKILL.md) for input feedback, animation timing, and readable consequences.
- [audio-design](.agents/skills/audio-design/SKILL.md) for sound cues, music transitions, and mix.

The four folders come from [awesome-gamedev-agent-skills at commit `c6ca6c41c839b68319ffc08430b99ab768debc32`](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/c6ca6c41c839b68319ffc08430b99ab768debc32/skills/disciplines). They retain the upstream [Apache 2.0 license](.agents/skills/LICENSE) and [attribution notice](.agents/skills/NOTICE).

To update the skills, choose an upstream commit, review changes to all four folders and the upstream licensing files, and copy each complete folder with its file modes. Update the commit here and verify that a fresh checkout discovers all four skills and includes their referenced files.

## Debugging Trail review and release

- Run automated rules tests and a real, normal-speed keyboard playthrough. Check readability and focus at laptop resolutions, including the longest evidence, wrong-answer recovery, party switching, and capture.
- Check the actual player experience in addition to state transitions and event logs. The v0.2 native combat experiment validated the animations but broke the reading flow into too many prompts. Use the earlier side-by-side battle layout as the reference.
- Release a self-contained x86-64 AppImage via the manual GitHub Actions workflow. Verify the public download and checksum, and test the no-FUSE launch path. Record any hardware or OS coverage gaps in the release notes.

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
4. **Release candidate.** Use assets with recorded source, creator, and redistribution terms. Test text size, contrast, focus, input, and feedback that works without color or sound alone. Write a short manual covering controls, scoring, host setup, and how players join and reconnect. Test the actual package and join instructions on supported systems. For any proposed store, check its current account, build, asset, review, and distribution requirements before promising availability.

### Research for the next stages

Ken Birdwell describes how the Half-Life team responded to an unsatisfying build by concentrating on a playable prototype. Nintendo’s Splatoon team tested its game with simple tofu characters before developing the final characters. Those examples support keeping the first experiment small and playable. Valve’s playtesting talk covers repeated observation with test players. Decide what a session should teach us, watch where players get stuck, and repeat after a change. [Half-Life retrospective](https://www.gamedeveloper.com/design/the-cabal-valve-s-design-process-for-creating-i-half-life-i-) · [Splatoon developer interview](https://www.nintendo.com/en-gb/Iwata-Asks/Iwata-Asks-Splatoon/Splatoon/1-It-Started-With-Tofu/1-It-Started-With-Tofu-1021365.html) · [Valve playtesting talk](https://cdn.fastly.steamstatic.com/apps/valve/2009/GDC2009_ValvesApproachToPlaytesting.pdf)

For a later network prototype, compare deployment and transport limits against the intended host and clients. For example, Godot’s WebSocket documentation explains its browser support and the tradeoff of reliable ordered transport. Use official documentation to check any candidate against the test cases before choosing it. [Godot WebSocket documentation](https://docs.godotengine.org/en/stable/tutorials/networking/websocket.html)

Use the existing game UI, asset, game feel, and audio skills as their work comes up. Add guidance for networking only if the multiplayer slice exposes a recurring gap. Keep the observed test cases in this guide so they survive a framework change.

### Current status and handoff

Repository preparation is the current stage. The city brief and scoring totals are recorded above. The first paper session, framework choice, multiplayer test, and release qualification are pending.

Next task for a Sol implementer is to draft a one-page paper test with a small shared map, four homeowner roles, a scoring ledger, and enough sample problems to test the first choices and one visible shared restoration. Give a separate Sol reviewer the script and scoring examples. Bring the revised paper test to the user before the digital slice.
