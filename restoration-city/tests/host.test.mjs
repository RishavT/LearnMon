import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { startHost } from "../host.mjs";
import { cases } from "../game/content.mjs";
import { sites, topology } from "../game/map.mjs";

test("four HTTP clients share one durable claim and score through server restart", async t => {
  const scratch = await mkdtemp(join(tmpdir(), "learnmon-city-test-"));
  let host;
  t.after(async () => {
    if (host) await host.close();
    await rm(scratch, { recursive: true, force: true });
  });
  const seats = ["nw", "ne", "se", "sw"];
  const content = {
    sites, topology,
    cases: cases.filter(job => seats.some(seat => job.id === `home-${seat}-light`) || job.id === "bike-kiosk-return"),
  };
  const settings = { port: 0, savePath: join(scratch, "city.json"), content };
  host = await startHost(settings);

  async function request(path, token, body) {
    const headers = body ? { "Content-Type": "application/json" } : {};
    if (token) headers.Authorization = `Bearer ${token}`;
    const url = `http://127.0.0.1:${host.address.port}${path}`;
    return (await fetch(url, {
      headers,
      ...(body ? { method: "POST", body: JSON.stringify(body) } : {}),
    })).json();
  }
  const state = token => request("/api/state", token).then(result => result.state);
  const act = async (token, type, args = {}) => request("/api/action", token, {
    seq: (await state(token)).you.nextSeq, type, ...args,
  });
  const go = async (token, x, y) => {
    const {x: startX, y: startY} = (await state(token)).you;
    let col = startX;
    let row = startY;
    while (col !== x) {
      col += Math.sign(x - col);
      assert.equal((await act(token, "move", {x: col, y: row})).ok, true);
    }
    while (row !== y) {
      row += Math.sign(y - row);
      assert.equal((await act(token, "move", {x: col, y: row})).ok, true);
    }
  };

  const players = await Promise.all(seats.map(seat => request("/api/join", undefined, { room: host.room, seat, name: seat })));
  assert.equal(new Set(players.map(player => player.token)).size, 4);
  assert.equal((await request("/api/state", "invalid")).ok, false);
  for (const player of players) {
    const {token} = player;
    const home = `home-${player.state.you.seat}`;
    assert.equal((await act(token, "enter", {siteId: home})).ok, true);
    const opened = await act(token, "start", {caseId: `${home}-light`});
    assert.equal(opened.ok, true);
    assert.equal(Object.hasOwn(opened.state.workspace.inputs[0], "value"), false);
    assert.equal(Object.hasOwn(opened.state.workspace, "checks"), false);
    await act(token, "run", {inputId: "clear"});
    await act(token, "edit", {controlId: "polarity", value: "normal"});
    assert.equal((await act(token, "verify")).ok, true);
    await act(token, "leave");
  }
  assert.equal((await state(players[0].token)).allReady, true);
  for (const player of players.slice(0, 2)) {
    await go(player.token, 2, 1);
    assert.equal((await act(player.token, "enter", {siteId: "bike-kiosk"})).ok, true);
  }
  const grabs = await Promise.all(players.slice(0, 2).map(({token}) => act(token, "start", {caseId: "bike-kiosk-return"})));
  assert.equal(grabs.filter(result => result.ok).length, 1);
  const winner = players[grabs.findIndex(result => result.ok)].token;
  const losingClient = players[grabs.findIndex(result => !result.ok)].token;
  await act(winner, "run", {inputId: "empty"});
  await act(winner, "inspect", {viewId: "reading"});
  await act(winner, "edit", {controlId: "polarity", value: "normal"});
  assert.equal((await state(losingClient)).workspace, null);
  const city = host.room;
  await host.close();
  host = await startHost(settings);
  assert.equal(host.room, city);
  assert.equal((await state(winner)).workspace.settings.polarity, "normal");
  const seq = (await state(winner)).you.nextSeq;
  const verify = { seq, type: "verify" };
  const outcomes = await Promise.all([request("/api/action", winner, verify), request("/api/action", winner, verify)]);
  assert.equal(outcomes.every(result => result.ok), true);
  assert.equal((await state(winner)).you.points, 3);
  assert.equal((await state(losingClient)).publicPoints, 2);
  assert.equal((await state(players[3].token)).finished, true);

  await host.close();
  host = await startHost(settings);
  await request("/api/action", winner, verify);
  assert.equal((await state(winner)).you.points, 3);
  assert.equal((await state(players[3].token)).publicPoints, 2);
});
