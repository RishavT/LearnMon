# Facilitator key and score sheet

Keep this page with the facilitator. The [player sheet](tabletop.md) contains everything a player needs to choose their first action. Give each player the job cards and wait for their choice. If asked what to do, clarify available actions without suggesting a specific probe. Mark all help so it can be distinguished from an unaided choice.

## Adjudicate outcomes

On inspection, report the current state of the named component. A sensor exposes its raw reading or polarity. A controller exposes which true/false result its setting would produce using the most recent input. An output exposes the latest observed output or says it has not run yet. Tell the player which condition failed on verification without naming the setting they should change.

| Job | Original state | Service logic | Evidence and verification |
| --- | --- | --- | --- |
| Hall lamp | Inverted, follow | Normal makes dark true. Inverted makes bright true. Lamp lights when the sensor reports dark and the switch is on or bypassed. | Inspect sensor or compare outputs for bright/dark or switch off. Verify off at bright + on, on at dark + on, off at dark + off. |
| Return sensor | Inverted, filter on | Normal identifies occupation, inverted identifies an empty slot. A positive reading adds one, unless an existing record is filtered. | Inspect sensor or observe a predicted mismatch. Verify fresh empty/new/existing samples, expecting 0/1/0 changes to counts. |
| Controller | Below 5, invalid active | Readable inputs are tested against the selected comparison. Unreadable uses the separate invalid setting. | Inspect comparison and invalid path or run revealing inputs for each. Verify 4 is inactive, 5 and 6 active, unreadable inactive. |
| Ferry | Early, add, reject | Invalid tickets are rejected when configured. For valid tickets, timing early accepts both early and ready, timing ready accepts only ready. Accepted repeat means zero new records under reuse and one under add. A gate display increments only for each new record. | Inspect scheduler and ticket register or obtain revealing outputs for both. Verify early + new leaves gate closed and count 0, ready + valid new opens gate and adds one, ready + same valid ticket adds none, ready + invalid leaves gate closed with no new count. |

Every Run uses a fresh miniature fixture. Repeat and existing cases preload a record in that fixture. The facilitator deducts no points for failure. When asked whether an output changed, explain which control or evidence caused it without revealing the answer. A failed Verify reveals the first failing fixture in the table order. A pass also needs evidence for the faulty component(s). If a configuration passes and evidence is missing, name the unobserved service condition. Keep evidence as a set of observed fault conditions. An equivalent observation counts once. Inspecting a setting relevant to the fault counts as evidence, as does running inputs whose outputs distinguish that fault. A repaired setting may be inspected after editing if the player records what changed and why.

A newly found observation or distinct run output renews a claim. A new setting configuration does too. Track tried configurations and observable results for each private workspace. Pass, a failed attempt with an already seen result, and toggling back to an old configuration do not renew. Start the two-turn count on the holder's next turn. Before expiry, warn after one turn without progress. On expiry put the job back on the board. Keep the draft and the expiry reason. A disconnect can be simulated by missing two consecutive turns. Move and deliberate release take effect immediately. Reclaim requires a new claim and resumes only the same player's saved state. A claimed job cannot be taken by another player. If a player travels there anyway they can leave, wait, or choose another job at that site when one is available.

A successful quick job starts its local return indicator. A successful medium job starts its fan, queue, or desk indicator. The ferry's successful repair makes the gate operate correctly and changes all # positions to ordinary squares. On a failed or incomplete repair the map and ledger do not change.

## Ledger

| Seat | Home before | Home pass | Public jobs and points | Total |
| --- | ---: | ---: | --- | ---: |
| NW | 12 | | | |
| NE | 12 | | | |
| SE | 12 | | | |
| SW | 12 | | | |

| Round and seat | Position | Action and system result | Job/claim status | Score or route effect |
| --- | --- | --- | --- | --- |
| | | | | |
| | | | | |
| | | | | |
| | | | | |

For each job track holder, private configurations already tried, observation IDs, consecutive turns without progress, committed owner, and awarded points. The public total for a fully repaired sample board is 24 points. Home scores add 60 for 84 combined. Confirm the current public total equals the sum of individual public credit and each completed job has exactly one award.

## Variants after the first run

- Start two players at the same location with the same goal. The first claim succeeds. Let the other try to take a nearly solved job, then offer a distinct job at the same address using a spare quick or medium card. Exclude the extra card from the base board totals. Confirm separate claims, private drafts, and no second award for a repeated verification.
- Let a nearly finished holder disconnect. After the two missed turns the job reopens. Have another seat take the job and compare the first output with the original fixture. Ask the original holder to attempt a stale verification on return. Confirm the ledger stays unchanged. In a separate run, let that holder reclaim an unfinished job and restore the private draft.
- From A3 to E3, compare six moves before a repair with four moves once the ferry opens. Have another player make an actual decision between them. Count the edges both ways.
- For a completed tie, give NW a quick and the ferry (6), NE both one quick and two medium jobs (8), SE one quick and two medium jobs (8), and SW the remaining quick (2). NE and SE finish tied at 23. Declare both first. Rotate seats and retry opening route races using recorded turns. Report where everyone favors the same path and why.
- For transfer, hand the first solver of a quick job this new prompt before showing any options. “The neighborhood tool cabinet reports a drill has been returned while the cradle is empty. A returned drill is ignored. How would you find the fault and check a fix?” Ask them for an input, what evidence they expect, and whether they would test the same drill twice. Record the answer before giving a generic hint. Compare the tool-cabinet logic to the return sensor card.
