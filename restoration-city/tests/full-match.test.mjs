import assert from "node:assert/strict";
import { isDeepStrictEqual } from "node:util";
import test from "node:test";
import { cases } from "../game/content.mjs";
import { sites, topology } from "../game/map.mjs";
import { Match } from "../game/match.mjs";

function passingSettings(job, index = 0, settings = {}) {
  if (index === job.controls.length) {
    return job.checks.every(check => isDeepStrictEqual(job.simulate(settings, check.input).output, check.expected))
      ? settings : null;
  }
  const control = job.controls[index];
  for (const choice of control.choices) {
    const result = passingSettings(job, index + 1, { ...settings, [control.id]: choice.value });
    if (result) return result;
  }
  return null;
}

test("all 96 authored jobs can be started, worked and credited through the match commands", () => {
  const game = new Match({ sites, topology, cases, room: "TEST" });
  const seats = ["nw", "ne", "se", "sw"];
  const tokens = Object.fromEntries(seats.map(seat => [seat, game.join({ room: "TEST", name: seat, seat }).token]));
  const act = (seat, type, args = {}) => {
    const token = tokens[seat];
    return game.act(token, { seq: game.view(token).you.nextSeq, type, ...args });
  };
  const view = seat => game.view(tokens[seat]);

  function walk(seat, siteId) {
    const site = sites.find(candidate => candidate.id === siteId);
    const { x, y, siteId: inside } = view(seat).you;
    if (inside === siteId) return;
    if (inside) assert.equal(act(seat, "leave").ok, true);
    let col = x;
    let row = y;
    while (col !== site.x) {
      col += Math.sign(site.x - col);
      assert.equal(act(seat, "move", { x: col, y: row }).ok, true);
    }
    while (row !== site.y) {
      row += Math.sign(site.y - row);
      assert.equal(act(seat, "move", { x: col, y: row }).ok, true);
    }
    assert.equal(act(seat, "enter", { siteId }).ok, true);
  }

  function solve(seat, job) {
    walk(seat, job.siteId);
    assert.equal(act(seat, "start", { caseId: job.id }).ok, true, job.id);
    const settings = passingSettings(job);
    assert.ok(settings, job.id);
    for (const [controlId, value] of Object.entries(settings)) {
      assert.equal(act(seat, "edit", { controlId, value }).ok, true, job.id);
    }
    const evidence = job.evidence?.map(group => group.alternatives[0]) ?? [{ inputId: job.inputs[0].id }];
    for (const { inputId, viewId } of evidence) {
      assert.equal(act(seat, "run", { inputId }).ok, true, job.id);
      if (viewId) assert.equal(act(seat, "inspect", { viewId }).ok, true, job.id);
    }
    const checked = act(seat, "verify");
    assert.equal(checked.ok, true, `${job.id}: ${checked.message}`);
  }

  for (const seat of seats) {
    const jobs = cases.filter(job => job.seat === seat).sort((a, b) => a.level - b.level);
    assert.equal(jobs.length, 10);
    walk(seat, jobs[0].siteId);
    const locked = jobs.find(job => job.level === 2);
    assert.equal(act(seat, "start", { caseId: locked.id }).ok, false);
    for (const job of jobs) solve(seat, job);
    assert.equal(view(seat).you.points, 15);
  }
  assert.equal(view("nw").allReady, true);

  const publicJobs = cases.filter(job => !job.seat).sort((a, b) => b.points - a.points);
  assert.equal(publicJobs.length, 56);
  const scores = [15, 15, 15, 15];
  for (const job of publicJobs) {
    const index = scores.indexOf(Math.min(...scores));
    solve(seats[index], job);
    scores[index] += job.points;
  }
  const finished = view("nw");
  assert.equal(finished.finished, true);
  assert.equal(finished.publicPoints, 296);
  assert.equal(finished.sites.filter(site => site.tier !== "home" && site.restored).length, 16);
  assert.equal(finished.players.reduce((sum, player) => sum + player.points, 0), 356);
  assert.deepEqual(finished.winners, seats.filter((_, index) => scores[index] === Math.max(...scores)));
  assert.ok(finished.winners.length > 1, "the full match preserves a tie");
});
