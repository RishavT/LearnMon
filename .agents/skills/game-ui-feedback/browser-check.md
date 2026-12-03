# Mobile browser check

Start the build in a test session. Pick a short route through a real action, such as typing a name, joining, and seeing the next screen. Use the project's supported mobile dimensions. Start with touch and portrait for a portrait game. Repeat a relevant step at landscape dimensions for a game that supports rotation.

1. Capture the entry screen. Measure the controls you need before focusing, tapping, or scrolling. Sample the intended tap and check the result that should appear. For a form, tap a field and verify focus before filling it.
2. Keep the field focused and reduce the viewport height to exercise a crowded screen. Try a typical height and one short enough to reveal where the action drops out of view. Measure again after an explicit scroll and after restoring the original height. This tests the layout's response to a smaller viewport. Record software keyboard behavior, browser bars, and system gestures separately when a real phone or suitable OS emulator is available.
3. Look at the screenshots for a readable cue, a clear action, and visible feedback. Use the measured rectangles and hit tests to identify offscreen controls, crowding, and extra scrolling. Replay the same step after a change, including the next action. Thumb reach depends on how someone holds the phone. A person's own report is evidence of how that segment felt to them.

## Run the helper

Use the project's Playwright installation, or install it outside the repository. The helper uses Chromium. To use a compatible system Chromium, set `MOBILE_CHECK_CHROMIUM` to its executable path.

```sh
npm install --prefix /tmp/game-ui-check playwright
/tmp/game-ui-check/node_modules/.bin/playwright install chromium
NODE_PATH=/tmp/game-ui-check/node_modules node \
  .agents/skills/game-ui-feedback/scripts/mobile-check.cjs flow.json ./mobile-captures
```

Use test values and a fresh save or room. Give each target a CSS selector that identifies exactly one element in the main document. Supply a build ID and use a new output folder for each run. For example, `flow.json` for a join screen might contain the following steps.

```json
{
  "url": "http://127.0.0.1:3000/",
  "build": "candidate-4",
  "viewport": {"width": 390, "height": 844},
  "steps": [
    {
      "name": "Join screen before input",
      "targets": [
        {"selector": "#name", "expect": {"inView": true, "centerHit": true}},
        {"selector": "#join", "expect": {"inView": true, "centerHit": true}}
      ]
    },
    {
      "name": "Tap name and check focus",
      "actions": [{"type": "tap", "selector": "#name"}],
      "targets": [{"selector": "#name", "expect": {"focused": true, "inView": true}}]
    },
    {
      "name": "Reduced-height layout with name focused",
      "actions": [{"type": "viewport", "width": 390, "height": 500}],
      "targets": [
        {"selector": "#name", "expect": {"focused": true, "inView": true}},
        {"selector": "#join", "expect": {"inView": true, "centerHit": true}}
      ]
    },
    {
      "name": "Join and see the game",
      "actions": [
        {"type": "viewport", "width": 390, "height": 844},
        {"type": "fill", "selector": "#name", "value": "Test Player"},
        {"type": "tap", "selector": "#join"}
      ],
      "appears": "#game-status",
      "targets": [{"selector": "#game-status", "expect": {"inView": true}}]
    }
  ]
}
```

- A step can capture without actions. Add `{"type": "scroll", "deltaY": 180}` for a deliberate page scroll. `fill` enters a test value programmatically. Put it after any touch or focus check that needs to start with an untouched field.
- `inView` checks whether the rendered rectangle fits inside the visual viewport. `centerHit` checks which element receives input at the center. Inspect the screenshot for clipping or overlap away from that point. `minWidth` and `minHeight` compare CSS pixels against a target chosen for this game.
- A `tap` sends an emulated touch at the current center without scrolling the page. It requires an unzoomed, unpanned viewport. Use `appears` to verify a newly rendered state after activation and a target expectation to verify that the player can see the result. For an action that changes an existing element, use before and after captures with the relevant expectations or inspect the recorded screens.
- Each step saves a screenshot and records layout and visual viewport dimensions, scroll position, rectangles, focus, hit checks, and any available keyboard height in `report.json`. Without a native keyboard event, a zero height is simply the browser's reported value. A failed expectation is recorded and the flow continues. A failed action records the frame and stops the flow. Both give a nonzero exit code.

[Playwright touch input](https://playwright.dev/docs/api/class-touchscreen) · [Playwright visibility and actionability](https://playwright.dev/docs/actionability) · [Visual Viewport API](https://developer.mozilla.org/en-US/docs/Web/API/Visual_Viewport_API)
