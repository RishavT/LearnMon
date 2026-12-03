---
name: game-ui-feedback
description: Use when choosing or reviewing a game's UI composition, HUD, menus, or screen flow, including mobile touch usability and comfort, critiques of builds, clips, screenshots, or mockups, and reports that a game feels like a website, dashboard, or form.
---

# Game UI feedback

Judge the composed screen and the sequence of play before reviewing individual controls. Look for what draws the eye, what the player can do with it, and what the game shows in response.

## Establish the moment

Read the brief for the intended experience, genre, audience, and input. Name what the player should notice, understand, feel, or do in this state. State your assumption if intent is unclear. Compare the same kind of moment in a reference game when it would clarify what this UI needs to do.

With a build, play at the target size with the intended input. In a clip, trace the actions shown from cue to result to the next chance to act. Include a meaningful failure or interruption when relevant. Use stills for what reads first and what fits. Ground claims about focus, scroll, timing, and state changes in observed behavior. Identify the shortest capture or replay that could settle an open finding.

## Review composition and flow

- Identify what reads first and what competes with it. Use scale, placement, contrast, and motion as evidence. Can the player see the relevant state and connect the available choices to it? Check what gets more or less space when the player's task changes.
- Describe what the whole screen reads as during play and why. A masthead, a scene in a content box, and a stack of controls can add up to a page players are filling out. Explain which elements create that impression and how it affects play. Look for mismatches with the game's art and mood as well as its tasks. Check a full-screen scene for competing cues too.
- Check what the interface needs to keep visible, reveal in context, or leave for later. Tables can make strategy comparisons playable. Prose and links can carry interactive fiction. An inbox can be the game world. Judge each by its purpose, including settings and accessibility. Consider whether the game world, a HUD, or a menu can convey each cue most clearly in that moment.
- Follow the evidence of an action. Can the player tell the difference between an accepted input and a changed game state? Check what the result means, how long it stays readable, and whether the transition makes the next step clear.

## Check play on a phone

Pick a short flow that answers the review question. Start from the player's entry point when testing onboarding. At normal speed, go from a cue to a touch action, its result, and the next decision. Include a failed action and retry if recovery or repeated effort is at issue.

For a browser build, run the touch and viewport checks yourself. Capture the screen before any automatic scrolling and verify what changes after the tap. Use the [replay script and browser check](browser-check.md) to capture layout, focus, and reachability at normal and reduced heights. For a native build, replay the same sequence with the project's emulator or device tools when available.

- Use a physical phone and the intended touch controls when available. Check whether taps land where expected, nearby controls take unintended taps, a thumb covers key feedback, or a recurring action takes a grip change or extra scrolling.
- If the flow involves typing, check which controls remain reachable when the on-screen keyboard opens and after it closes. At screen edges, check for clipped controls and conflicts with system gestures. For browser games, check with the browser bars visible and collapsed. Try the supported orientations if layout or input changes with rotation.
- Listen for cues that arrive late, go missing, or drown each other out. Check whether the outcome reads with audio muted. When motion matters, replay the relevant transition and try the game's motion setting if it has one.

Record the build, phone model, OS version, browser version if applicable, orientation, input, and who operated the phone. For emulation, record the viewport and simulated input. A viewport replay supports findings about the layout and flow exercised there. A developer's phone run can reproduce hardware and browser behavior. An unaided session with a player from the intended audience shows what that player discovers and can do in their usual grip or posture. Note how they held the phone and any help they received.

Stop the task if the person reports discomfort or asks to stop. If they're willing, ask how the segment felt. If they mention effort or discomfort, ask when it started and what they were doing. Record their words separately from observations, with the segment and elapsed time if known. Treat possible causes as hypotheses. Scope any comfort conclusion to the person and conditions reported. Without a human report, mark comfort unverified for that run.

Use the evidence you have to propose a change and a pass condition. For gaps that affect the decision, name the smallest check that would settle the question, who should run it, and when. Choose a supported setup that can expose the issue, such as a short screen for keyboard overlap. After a change, replay the original step and check the next action still works.

For example, a 390 × 844 browser replay may show three scrolls from the evidence to Verify on each retry. Propose moving Verify closer and check that after a failed attempt the player can read the evidence and retry without scrolling it out of view. The UI owner's next check would be on the intended phone browser with the revised build. Give a player a repair to make, watch how they retry if needed, and ask how that segment felt.

## Give feedback

Lead with a verdict on how the whole screen reads and fits its job. Rank the few findings that matter most. For each, name the frame or timestamp, explain the effect on the player, and propose a change with an observable check. Say what is worth preserving and where the evidence ends. Treat recommendations as proposals until there is an implementation request.

A rhythm game can read as a music library between songs. If the album panel still takes most of the screen during play and squeezes the note lanes, give the lanes room and check whether players can see incoming notes in time.

[Practitioner sources and examples](reading-guide.md)
