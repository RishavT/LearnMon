import { test } from "node:test";
import assert from "node:assert/strict";
import { topology } from "../game/map.mjs";
import { routeBetween } from "../web/routes.mjs";

test("the city guide shows the ferry as a shorter route only once it opens", () => {
  const start = [7, 2],
    destination = [7, 6];
  assert.equal(routeBetween(topology, start, destination).length, 4);
  const restored = {
    ...topology,
    passages: topology.passages.map((passage) => ({ ...passage, open: true })),
  };
  assert.deepEqual(routeBetween(restored, start, destination), [
    { at: destination, kind: "ferry" },
  ]);
});
