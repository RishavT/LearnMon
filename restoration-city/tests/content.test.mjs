import assert from "node:assert/strict";
import { test } from "node:test";
import { cases } from "../game/content.mjs";

const initialSettings = (job) => Object.fromEntries(job.controls.map(({ id, initial }) => [id, initial]));

function configurations(controls) {
  return controls.reduce(
    (all, { id, choices }) => all.flatMap((settings) => choices.map(({ value }) => ({ ...settings, [id]: value }))),
    [{}],
  );
}

function passes(job, settings) {
  return job.checks.every(({ input, expected }) => Object.is(job.simulate(settings, input).output, expected));
}

test("the city offers the full inventory and the listed scoring", () => {
  assert.equal(cases.length, 96);
  assert.equal(new Set(cases.map(({ id }) => id)).size, cases.length);
  const publicJobs = cases.filter(({ seat }) => !seat);
  assert.equal(publicJobs.length, 56);
  assert.equal(publicJobs.reduce((total, { points }) => total + points, 0), 296);
  const publicSites = new Set(publicJobs.map(({ siteId }) => siteId));
  assert.equal(publicSites.size, 16);
  for (const site of publicSites) {
    const tierIndex = [...publicSites].indexOf(site);
    const expected = tierIndex < 4 ? [2, 3, 4] : tierIndex < 8 ? [3, 4, 5]
      : tierIndex < 12 ? [4, 5, 6, 7] : tierIndex < 15 ? [6, 8, 8, 9] : [4, 8, 9, 10];
    assert.deepEqual(publicJobs.filter(({ siteId }) => siteId === site).map(({ points }) => points), expected, site);
  }
  for (const seat of ["nw", "ne", "se", "sw"]) {
    const home = cases.filter((job) => job.seat === seat);
    const levels = new Map(home.map(({ id, level }) => [id, level]));
    assert.deepEqual(home.map(({ level }) => level), [1, 1, 1, 1, 1, 1, 2, 2, 2, 3]);
    assert.equal(home.reduce((sum, { points }) => sum + points, 0), 15);
    for (const job of home) {
      assert.equal(job.prerequisites.length, job.level === 1 ? 0 : job.level);
      assert.ok(job.prerequisites.every((id) => levels.get(id) === job.level - 1), job.id);
    }
  }
});

test("every job has a distinguishable failure, complete observations, and a tested repair", () => {
  for (const job of cases) {
    const configs = configurations(job.controls);
    const initial = initialSettings(job);
    const passing = configs.filter((settings) => passes(job, settings));
    assert.equal(passes(job, initial), false, job.id);
    assert.equal(passing.length, 1, job.id);
    assert.ok(job.inputs.some(({ value }) =>
      !Object.is(job.simulate(initial, value).output, job.simulate(passing[0], value).output)), job.id);
    for (const settings of configs) {
      for (const { value } of job.inputs) {
        const { output, trace } = job.simulate(settings, value);
        assert.ok(["string", "number", "boolean"].includes(typeof output), job.id);
        assert.ok(job.views.every(({ id }) => Object.hasOwn(trace, id)), job.id);
      }
    }
    const inputIds = new Set(job.inputs.map(({ id }) => id));
    const viewIds = new Set(job.views.map(({ id }) => id));
    for (const group of job.evidence ?? []) {
      assert.ok(group.label && group.alternatives.length, job.id);
      for (const { inputId, viewId } of group.alternatives) {
        assert.ok(inputIds.has(inputId), job.id);
        assert.ok(viewId === undefined || viewIds.has(viewId), job.id);
      }
    }
    const incorrect = Object.keys(initial).filter((id) => initial[id] !== passing[0][id]).length;
    if (job.seat) assert.equal(incorrect, job.level, job.id);
    if (job.points >= 6) assert.ok(incorrect >= 2, job.id);
  }
});

test("repairing ferry readiness leaves the duplicate record fault visible", () => {
  const ferry = cases.find(({ id }) => id === "ferry-gate");
  const settings = initialSettings(ferry);
  assert.equal(ferry.simulate(settings, [6, true, false]).output, "Open · new records 1");
  settings.timing = "boundary";
  assert.equal(ferry.simulate(settings, [6, true, false]).output, "Closed · new records 0");
  assert.equal(ferry.simulate(settings, [4, true, false]).output, "Open · new records 1");
  assert.equal(ferry.simulate(settings, [0, true, true]).output, "Open · new records 1");
  assert.equal(passes(ferry, settings), false);
  settings.repeat = "reuse";
  assert.equal(ferry.simulate(settings, [0, true, true]).output, "Open · new records 0");
  assert.equal(passes(ferry, settings), true);
});

test("the grid chooses a working input, isolates unsafe conditions, and deduplicates recovery", () => {
  const job = cases.find(({ id }) => id === "power-station-grid");
  const solved = { minimum: 18, maximum: 26, contact: "check", unknown: "isolate", retry: "reuse" };
  const initial = initialSettings(job);
  assert.equal(job.simulate(solved, [18, false, false]).output, "Main · new transfers 0");
  assert.equal(job.simulate(solved, [27, true, false]).output, "Reserve · new transfers 1");
  assert.equal(job.simulate(solved, [14, true, true]).output, "Reserve · new transfers 0");
  assert.equal(job.simulate(solved, [14, false, false]).output, "Isolated · new transfers 0");
  assert.equal(job.simulate(solved, [null, true, false]).output, "Isolated · new transfers 0");
  assert.equal(passes(job, solved), true);
  for (const id of Object.keys(solved)) {
    assert.equal(passes(job, { ...solved, [id]: initial[id] }), false, id);
  }
});
