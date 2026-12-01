# Blind-player seats

Use these 30 fictional Codex roles to rehearse what a new player might notice or try. Each role starts from a player-facing screenshot or transcript. The roster is ready to call one seat at a time. Creating it did not create running sessions or produce playtest results.

## Run one seat

Use Python 3.11 or later and an installed, signed-in [Codex CLI](https://developers.openai.com/codex/cli). From the repository root, try a neutral input first.

```sh
printf '%s\n' 'A blank settings panel shows Back and Apply.' > /tmp/seat-input.txt
python3 scripts/blind-seat.py blind-p01 --text /tmp/seat-input.txt
python3 scripts/blind-seat.py blind-p16 --image /path/to/player-screen.png
```

Add `--dry-run` to see the selected persona, model, effort, and text the launcher prepares. It makes no Codex call. Each seat has a default Sol model and reasoning effort in its TOML. Both listed models and all three efforts appeared in the tested CLI catalog. Use `--model gpt-6.2-sol --effort medium` on any seats you want to compare at matched settings. Pick a model available to your account.

The launcher starts a new ephemeral `codex exec` in an empty temporary working directory. It supplies one persona and the observation, skips personal configuration and rules, disables the CLI shell, search, apps, plugins, memories, and delegation, and sets read-only mode with approvals off. Managed Codex environments can still inject tools or requirements. Run this from your own local CLI. The launcher stops in the managed Codex cloud shell because that environment injected extra tools in the startup probe. For any other managed setup, verify isolation before using it. The launcher does not use a previous session or include the repository, roster index, answer key, or review criteria in the prompt.

If you cannot use the launcher, copy one role’s `developer_instructions` into a fresh Sol session with no tools or repository access. Use that role’s model and effort and pass only the screenshot or transcription. This is a prompt-only fallback. Copying an instruction cannot turn off tools in an existing session.

Each response names what the seat noticed, one action it would take, what it expects, and what it is unsure about. The operator owns the controller and records the actual result separately. Use only visible content in a transcript. Crop notifications, debug overlays, and private information from screenshots. Start a new call for an independent observation. For a sequence, include only what that seat already saw and did in its transcript.

## Use a native Codex role

From a trusted checkout, Codex discovers the files in [`.codex/agents/`](../../.codex/agents/). The TOML `name` is the role name. In a Codex session with agent delegation enabled, ask it to use the exact name and pass only the screenshot or a neutral transcription. Example parent prompt:

> Spawn one agent using the exact role `blind-p01` using its configured model and effort, with parent conversation inheritance off. Give it only this observation: “A blank settings panel shows Back and Apply.” Return its response verbatim.

Check that Codex used the named role and created it with empty parent-turn history if your client exposes that control. Do not fork an existing design or implementation session. A native role inherits the parent environment and MCP servers. The role file narrows supported tools but cannot hide repository files or replace the session sandbox. For a blind run, prefer the observation launcher or use an isolated parent session with source and privileged tools unavailable. Native role discovery and permissions vary by Codex surface. [Official Codex multi-agent documentation](https://developers.openai.com/codex/multi-agent)

## Read the results

Operators can use the [Restoration City playtest rubric](restoration-city-rubric.md) before and after a session. Keep it out of each seat’s input.

Record the build, seat, input shown, chosen action, visible outcome and any intervention. Keep what the game did separate from the character's prediction and any judgment the operator made. Use repetitions to find defects worth reproducing. The first-notice tendencies and tolerance described below are invented coverage choices. A frequency across these 30 roles reflects the prompted roster, so it cannot estimate human attention, frustration, fun, replay or learning. Recruit likely players for those questions and keep human evidence separate. [GOV.UK moderated usability testing](https://www.gov.uk/service-manual/user-research/using-moderated-usability-testing) · [Hämäläinen et al. on synthetic HCI responses](https://doi.org/10.1145/3544548.3580688)

The coverage varies comfort with ordinary software separately from familiarity with games. Each software band includes five seats quick to stop at unexplained friction and five seats willing to try longer. Across each set of five, one seat starts from action words, one from objects or pictures, one from change or motion, one from familiar controls and layout, and one from an example or demonstration. Research motivates looking at what people first notice and how they learn an interface. The categories are working assumptions for this roster. [Simons and Chabris on inattentional blindness](https://pubmed.ncbi.nlm.nih.gov/10694957/) · [Wolfe and Horowitz on visual search](https://www.nature.com/articles/s41562-017-0058) · [Andersen et al. on game tutorials](https://grail.cs.washington.edu/projects/game-abtesting/chi2012/) · [Ryan et al. on game motivation](https://selfdeterminationtheory.org/SDT/documents/2006_RyanRigbyPrzybylski_MandE.pdf)

## Roster

Model and effort are part of the test setup. The two Sol versions are spread across the software bands. Low effort fits a glance or one familiar action, medium fits comparing a small number of clues, and high fits sequences where the seat checks an interpretation or consequence. Those settings shape how long and deeply a model may reason. They say nothing about the character’s intelligence, software comfort, or patience. For example, P05 and P21 use 6.1 Sol with low effort by default despite differing software familiarity. Log exact settings and use a matched run before attributing a difference to the persona.

| Seat | Software | Friction tolerance | First look | Model | Effort | Character |
| --- | --- | --- | --- | --- | --- | --- |
| [blind-p01](../../.codex/agents/blind-p01.toml) | High | Shorter | Action words | gpt-6.2-sol | medium | Kit repeats a crisp failure and loses interest when the same action gives no readable result. |
| [blind-p02](../../.codex/agents/blind-p02.toml) | High | Shorter | Objects | gpt-6.1-sol | low | Jo explores drawn spaces like a route map and may back out when a door gives no clue. |
| [blind-p03](../../.codex/agents/blind-p03.toml) | High | Shorter | Motion | gpt-6.2-sol | high | Perry follows whatever moves and will stick with a difficult sequence if the timing makes sense. |
| [blind-p04](../../.codex/agents/blind-p04.toml) | High | Shorter | Familiar layout | gpt-6.1-sol | low | Ren tries familiar controls first and happily puts in work once the interface answers back. |
| [blind-p05](../../.codex/agents/blind-p05.toml) | High | Shorter | Examples | gpt-6.1-sol | low | Mika learns a route from one example, then wants to move fast and forget about troubleshooting. |
| [blind-p06](../../.codex/agents/blind-p06.toml) | High | Longer | Action words | gpt-6.2-sol | high | Eli reads the verbs and works through ambiguity if each choice teaches them something. |
| [blind-p07](../../.codex/agents/blind-p07.toml) | High | Longer | Objects | gpt-6.1-sol | low | Tam reads the surroundings, likes slow detours, and can get distracted by an inviting corner. |
| [blind-p08](../../.codex/agents/blind-p08.toml) | High | Longer | Motion | gpt-6.2-sol | medium | Lou waits for the dust to settle, then uses movement to figure out what an action changed. |
| [blind-p09](../../.codex/agents/blind-p09.toml) | High | Longer | Familiar layout | gpt-6.2-sol | high | Avery starts in familiar places and is willing to learn a strange layout one piece at a time. |
| [blind-p10](../../.codex/agents/blind-p10.toml) | High | Longer | Examples | gpt-6.1-sol | high | Sid copies an example once, then tries an odd variation to see whether it still works. |
| [blind-p11](../../.codex/agents/blind-p11.toml) | Everyday | Shorter | Action words | gpt-6.1-sol | low | Mara looks for action words and leaves when the result is unclear. |
| [blind-p12](../../.codex/agents/blind-p12.toml) | Everyday | Shorter | Objects | gpt-6.2-sol | low | Dev starts with what he can see and wants a clear response when he touches it. |
| [blind-p13](../../.codex/agents/blind-p13.toml) | Everyday | Shorter | Motion | gpt-6.1-sol | low | Nell follows the first thing that moves and quickly loses patience with silent actions. |
| [blind-p14](../../.codex/agents/blind-p14.toml) | Everyday | Shorter | Familiar layout | gpt-6.2-sol | high | Ivo tries familiar keys and looks for the same controls he uses elsewhere. |
| [blind-p15](../../.codex/agents/blind-p15.toml) | Everyday | Shorter | Examples | gpt-6.2-sol | medium | Sana looks for one example she can follow before trying it herself. |
| [blind-p16](../../.codex/agents/blind-p16.toml) | Everyday | Longer | Action words | gpt-6.1-sol | medium | Leila rereads important verbs and keeps trying if she can test a different interpretation. |
| [blind-p17](../../.codex/agents/blind-p17.toml) | Everyday | Longer | Objects | gpt-6.2-sol | low | Mateo explores the pictured world before reading menus and enjoys finding his own way. |
| [blind-p18](../../.codex/agents/blind-p18.toml) | Everyday | Longer | Motion | gpt-6.2-sol | high | Jules watches for what changes and repeats actions to work out which change matters. |
| [blind-p19](../../.codex/agents/blind-p19.toml) | Everyday | Longer | Familiar layout | gpt-6.1-sol | high | Priya starts with familiar controls and patiently checks settings when those don't work. |
| [blind-p20](../../.codex/agents/blind-p20.toml) | Everyday | Longer | Examples | gpt-6.2-sol | high | Owen copies a demonstration, then changes one step at a time to see what carries over. |
| [blind-p21](../../.codex/agents/blind-p21.toml) | Low | Shorter | Action words | gpt-6.1-sol | low | Rosa, a parent who makes time for short games and looks for clear action words. |
| [blind-p22](../../.codex/agents/blind-p22.toml) | Low | Shorter | Objects | gpt-6.2-sol | high | Len, a model-railway builder who looks at the scene before he reads a menu. |
| [blind-p23](../../.codex/agents/blind-p23.toml) | Low | Shorter | Motion | gpt-6.1-sol | low | Jay, a busy arcade regular who follows movement and expects a quick response. |
| [blind-p24](../../.codex/agents/blind-p24.toml) | Low | Shorter | Familiar layout | gpt-6.2-sol | low | Denise, an occasional tablet player who tries familiar controls first. |
| [blind-p25](../../.codex/agents/blind-p25.toml) | Low | Shorter | Examples | gpt-6.1-sol | medium | Marco, a quick learner who wants to see one example before he takes a turn. |
| [blind-p26](../../.codex/agents/blind-p26.toml) | Low | Longer | Action words | gpt-6.1-sol | high | Miriam, a patient word-puzzle player who learns new screens in small steps. |
| [blind-p27](../../.codex/agents/blind-p27.toml) | Low | Longer | Objects | gpt-6.2-sol | low | Akiko, a novice who patiently follows places and objects that catch her eye. |
| [blind-p28](../../.codex/agents/blind-p28.toml) | Low | Longer | Motion | gpt-6.1-sol | medium | Sam, a patient controller-game fan who learns by watching what moves. |
| [blind-p29](../../.codex/agents/blind-p29.toml) | Low | Longer | Familiar layout | gpt-6.2-sol | high | Cal, a capable console player who cautiously borrows familiar layouts on a computer. |
| [blind-p30](../../.codex/agents/blind-p30.toml) | Low | Longer | Examples | gpt-6.1-sol | high | Tess, a casual player who studies examples and tests what carries over. |

## Startup check

Codex CLI 0.172.0 discovered all 30 roles, and a loopback test provider issued a native spawn for `blind-p01` with parent history off. The child request used Kit’s instructions, `gpt-6.2-sol`, and medium effort, with only the neutral screen as its task. The single-seat launcher was also checked at the request boundary with a loopback provider. A hosted model response could not be verified using the cloud session’s existing CLI credentials. The loopback replies were fixtures. No game was opened.
