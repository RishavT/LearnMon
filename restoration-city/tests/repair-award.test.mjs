import assert from "node:assert/strict";
import test from "node:test";
import { cases } from "../game/content.mjs";
import { sites, topology } from "../game/map.mjs";
import { Match } from "../game/match.mjs";
import { repairAwardFor } from "../web/repair-award.mjs";

const caseId = "home-nw-light";

function verifiedLamp() {
  const match = new Match({ cases, sites, topology, room: "ABCDEF" });
  const { token } = match.join({ room: "ABCDEF", seat: "nw" });
  const act = (action) => match.act(token, { seq: match.view(token).you.nextSeq, ...action });
  for (const action of [
    { type: "enter", siteId: "home-nw" },
    { type: "start", caseId },
    { type: "run", inputId: "clear" },
    { type: "edit", controlId: "polarity", value: "normal" },
  ]) assert.equal(act(action).ok, true);
  const previous = match.view(token);
  const action = { type: "verify", seq: previous.you.nextSeq };
  const result = act(action);
  assert.equal(result.ok, true);
  return { previous, result, action };
}

test("a local Verify awards the exact confirmed credit", () => {
  const { previous, result, action } = verifiedLamp();
  const award = repairAwardFor(previous, result, action);
  assert.equal(award?.id, caseId);
  assert.equal(award.points, 1);
  assert.equal(award.completedBy, "nw");
});

test("late or unrelated score changes do not create a local award", async (t) => {
  for (const [name, change] of [
    ["another player repaired the fixture", ({ result }) => {
      result.state.cases.find((item) => item.id === caseId).completedBy = "ne";
    }],
    ["the Verify reply was already rendered", (input) => { input.previous = input.result.state; }],
    ["the response carries a stale revision", ({ result, previous }) => { result.state.revision = previous.revision; }],
    ["the reply belongs to another sequence", ({ action }) => { action.seq++; }],
    ["the tally delta does not match the fixture credit", ({ result }) => { result.state.you.points++; }],
  ]) {
    await t.test(name, () => {
      const input = verifiedLamp();
      change(input);
      assert.equal(repairAwardFor(input.previous, input.result, input.action), undefined);
    });
  }
});
