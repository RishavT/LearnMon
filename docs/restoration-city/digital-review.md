# Independent digital playtest

These tests used the source host with Node 24.22.3 and system Chromium on Linux. One Sol reviewer used the browser and four isolated profiles. The four profiles test shared software behavior. Human coordination and replay remain open.

## Home and controls

I joined by keyboard, entered Cedar House, and reached the light case from the list. Opening the house moved focus to its heading. The raw sensor reported a clear reading while the controller reported active. Verifying the original settings failed. I changed polarity with the keyboard, then ran the dark input with the switch on and off. The lamp reported active and inactive respectively. Verification awarded one point and the job displayed Repaired.

The viewport had no horizontal overflow at 1280 or 390 CSS pixels. Map labels were small at the narrow viewport. Zoom and the text listing provide other ways to inspect the map. Touch controls on a physical device, audibility, and screen-reader navigation remain open.

## Evidence gate and public shortcut

The late-game fixture marked all home jobs and three ferry jobs repaired. Four independently joined browser profiles filled the seats. NW walked to the ferry building. NE walked to the north landing (7,2). The crossing action was absent.

At the boarding gate, inspecting only the credential check and editing timing and repeat did not pass. Verification asked for early readiness and an existing-credential test. After running the existing credential, running an early arrival, and inspecting the early readiness result, verification accepted the repair and awarded NW four points. In a separate rules replay, the application accepted the two relevant observations in either order.

With music and effects turned off for both players, NE saw the restored-ferry announcement and a crossing action without reloading. NE used the new action to reach the south landing (7,6) in one move. The ordinary route took four moves. The fixture exercises the effect of the final repair and the independent client's route choice. It leaves time to reach the fixture and finish the other 55 public jobs unmeasured.

The landing exposed a separate issue in route planning. The original destination list used walking distance only, so it could show four steps to the Community kitchen after a one-move crossing became available. After the fix, a fresh four-profile replay showed the Community kitchen distance change from four steps to one, and NE used the crossing to arrive there.

## Learning evidence and limits

The first home test and boarding-gate retry show that a repair has an observable effect and that an unrelated inspection no longer satisfies the ferry verification. The [tabletop test](tabletop-playtest.md#learning-check) records one agent applying a diagnostic technique to an unlabeled example. The digital test did not measure unaided human transfer. Open the next session with a fresh symptom, capture a player's first input and rationale before a hint, and compare how they verify ordinary and boundary inputs.
