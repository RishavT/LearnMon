import assert from "node:assert/strict";
import test from "node:test";
import { Match } from "../game/match.mjs";

const seats = ["nw", "ne", "se", "sw"];
const sites = [
  ...seats.map((seat, x) => ({id: `home-${seat}`, name: seat, x, y: 0, tier: "home"})),
  {id: "ferry", name: "Ferry", x: 0, y: 1, tier: "quick"},
];
const topology = {
  width: 4, height: 3, blocked: [],
  passages: [{id: "river", siteId: "ferry", links: [[[0, 1], [3, 2]]]}],
};
const makeCase = (id, siteId, seat, points) => ({
  id, siteId, seat, points, level: 1, title: id,
  symptom: "Gate opens early.", promise: "Open at five or greater.", effect: "Gate works.",
  prerequisites: [],
  inputs: [{id: "three", label: "Three", value: 3}],
  views: [{id: "gate", label: "Gate"}],
  controls: [{id: "flip", label: "Comparator", initial: true,
    choices: [{value: true, label: "Below"}, {value: false, label: "At least"}]}],
  simulate: (settings, input) => {
    const output = settings.flip ? input < 5 : input >= 5;
    return {output, trace: {gate: output}};
  },
  checks: [{label: "Below threshold", input: 4, expected: false}, {label: "Boundary", input: 5, expected: true}],
});
const cases = [
  ...seats.map(seat => makeCase(seat, `home-${seat}`, seat, 1)),
  makeCase("gate", "ferry", undefined, 4),
];
function start(now = () => 0, saved) {
  const game = new Match({sites, topology, cases, now, saved, room: "TEST"});
  return {game, join: seat => game.join({room: "TEST", name: seat, seat})};
}
function command(game, token, type, args = {}) {
  return game.act(token, {seq: game.view(token).you.nextSeq, type, ...args});
}
function complete(game, player, siteId, caseId) {
  const act = (type, args) => command(game, player.token, type, args);
  assert.equal(act("enter", {siteId}).ok, true);
  assert.equal(act("start", {caseId}).ok, true);
  assert.equal(act("run", {inputId: "three"}).ok, true);
  assert.equal(act("verify").ok, false);
  assert.equal(act("edit", {controlId: "flip", value: false}).ok, true);
  assert.equal(act("verify").ok, true);
  act("leave");
}

test("normal repair flow gates public work and commits credit exactly once", () => {
  const {game, join} = start();
  const players = seats.map(join);
  assert.equal(game.view(players[0].token).allReady, false);
  for (const player of players) complete(game, player, `home-${player.state.you.seat}`, player.state.you.seat);
  const {token} = players[0];
  assert.equal(game.view(token).allReady, true);
  const act = (type, args) => command(game, token, type, args);
  act("move", {x: 0, y: 1});
  assert.equal(act("travel", {x: 3, y: 2}).ok, false);
  act("enter", {siteId: "ferry"});
  act("start", {caseId: "gate"});
  act("run", {inputId: "three"});
  act("edit", {controlId: "flip", value: false});
  const seq = game.view(token).you.nextSeq;
  assert.equal(game.act(token, {seq, type: "verify"}).ok, true);
  assert.equal(game.act(token, {seq, type: "verify"}).ok, true);
  assert.equal(game.view(token).you.points, 5);
  assert.deepEqual(game.view(token).winners, ["nw"]);
  assert.equal(game.view(players[1].token).publicPoints, 4);
  act("leave");
  assert.equal(act("travel", {x: 3, y: 2}).ok, true);
});

test("a claim expires after lost presence, and a returning player can reopen their own draft", () => {
  let time = 0;
  const {game, join} = start(() => time);
  const players = seats.map(join);
  for (const player of players) complete(game, player, `home-${player.state.you.seat}`, player.state.you.seat);
  const {token} = players[0];
  const act = (type, args) => command(game, token, type, args);
  act("move", {x: 0, y: 1});
  act("enter", {siteId: "ferry"});
  act("start", {caseId: "gate"});
  act("run", {inputId: "three"});
  act("edit", {controlId: "flip", value: false});
  const claimDeadline = game.view(token).workspace.claimExpiresAt;
  time += 2_000;
  act("edit", {controlId: "flip", value: true});
  act("edit", {controlId: "flip", value: false});
  assert.equal(game.view(token).workspace.claimExpiresAt, claimDeadline);
  time += 29_000;
  const peer = players[1];
  assert.equal(game.view(peer.token).cases.find(job => job.id === "gate").claim, null);
  command(game, peer.token, "move", {x: 1, y: 1});
  command(game, peer.token, "move", {x: 0, y: 1});
  command(game, peer.token, "enter", {siteId: "ferry"});
  assert.equal(command(game, peer.token, "start", {caseId: "gate"}).state.workspace.settings.flip, true);
  assert.equal(act("start", {caseId: "gate"}).ok, false);
  command(game, peer.token, "release");
  assert.equal(act("start", {caseId: "gate"}).state.workspace.settings.flip, false);
});

test("only the homeowner can enter a private home and room gating is authoritative", () => {
  const {game, join} = start();
  const {token} = join("nw");
  assert.equal(command(game, token, "move", {x: 1, y: 0}).ok, true);
  assert.equal(command(game, token, "enter", {siteId: "home-ne"}).ok, false);
  command(game, token, "move", {x: 1, y: 1});
  command(game, token, "move", {x: 0, y: 1});
  command(game, token, "enter", {siteId: "ferry"});
  assert.equal(command(game, token, "start", {caseId: "gate"}).ok, false);
});

test("a repair with evidence groups requires relevant probes at the verified settings", () => {
  const caseWithEvidence = {
    ...cases[0],
    inputs: [...cases[0].inputs, {id: "five", label: "Five", value: 5}],
    evidence: [
      {label: "Observe the gate on a low reading", alternatives: [{inputId: "three", viewId: "gate"}]},
      {label: "Run the boundary with current settings", current: true, alternatives: [{inputId: "five"}]},
    ],
  };
  const game = new Match({sites, topology, cases: [caseWithEvidence], room: "TEST"});
  const {token} = game.join({room: "TEST", name: "Al", seat: "nw"});
  const act = (type, args) => command(game, token, type, args);
  act("enter", {siteId: "home-nw"});
  act("start", {caseId: "nw"});
  act("run", {inputId: "five"});
  act("edit", {controlId: "flip", value: false});
  assert.equal(act("verify").ok, false);
  act("run", {inputId: "five"});
  assert.equal(act("verify").ok, false);
  act("run", {inputId: "three"});
  act("inspect", {viewId: "gate"});
  assert.equal(act("verify").ok, true);
});

test("two neighbors can work on separate jobs at the same property", () => {
  const second = makeCase("register", "ferry", undefined, 4);
  const game = new Match({sites, topology, cases: [...cases, second], room: "TEST"});
  const players = seats.map(seat => game.join({room: "TEST", name: seat, seat}));
  for (const player of players) complete(game, player, `home-${player.state.you.seat}`, player.state.you.seat);
  const [first, other] = players;
  const act = (player, type, args) => command(game, player.token, type, args);
  act(first, "move", {x: 0, y: 1});
  act(other, "move", {x: 1, y: 1});
  act(other, "move", {x: 0, y: 1});
  for (const player of [first, other]) act(player, "enter", {siteId: "ferry"});
  assert.equal(act(first, "start", {caseId: "gate"}).ok, true);
  assert.equal(act(other, "start", {caseId: "gate"}).ok, false);
  assert.equal(act(other, "start", {caseId: "register"}).ok, true);
  for (const player of [first, other]) {
    act(player, "run", {inputId: "three"});
    act(player, "edit", {controlId: "flip", value: false});
    assert.equal(act(player, "verify").ok, true);
    assert.equal(game.view(player.token).you.points, 5);
  }
  assert.equal(game.view(other.token).map.passages[0].open, true);
  assert.deepEqual(game.view(other.token).winners, ["nw", "ne"]);
});

test("one ready homeowner can finish public work while other seats are unfinished or absent", () => {
  const {game, join} = start();
  const first = join("nw");
  const other = join("ne");
  complete(game, first, "home-nw", "nw");
  assert.equal(game.view(first.token).allReady, false);
  assert.equal(game.view(first.token).cases.find(job => job.id === "gate").available, true);
  assert.equal(game.view(other.token).cases.find(job => job.id === "gate").available, false);
  command(game, first.token, "move", {x: 0, y: 1});
  command(game, first.token, "enter", {siteId: "ferry"});
  assert.equal(command(game, first.token, "start", {caseId: "gate"}).ok, true);
  assert.equal(join("se").ok, true, "another player may join a match in progress");
  assert.equal(command(game, other.token, "enter", {siteId: "home-ne"}).ok, true);
  assert.equal(command(game, other.token, "start", {caseId: "ne"}).ok, true);
  assert.equal(command(game, first.token, "run", {inputId: "three"}).ok, true);
  assert.equal(command(game, first.token, "edit", {controlId: "flip", value: false}).ok, true);
  const final = command(game, first.token, "verify");
  assert.equal(final.ok, true);
  assert.equal(final.state.finished, true);
  assert.deepEqual(final.state.winners, ["nw"]);
  assert.equal(game.view(other.token).workspace, null);
  assert.equal(command(game, other.token, "verify").ok, false);
  assert.equal(game.view(other.token).you.points, 0);
  assert.equal(join("sw").ok, false, "a finished city does not add seats");
});
