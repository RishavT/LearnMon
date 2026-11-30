import { createHash, randomBytes } from "node:crypto";
import { isDeepStrictEqual } from "node:util";

const seats = ["nw", "ne", "se", "sw"];
const claimDuration = 120_000;
const presenceTimeout = 8_000;
const disconnectGrace = 20_000;
const response = (ok, message = "") => ({ ok, message });
const record = (entries) => Object.fromEntries(entries);
const hashToken = (token) => createHash("sha256").update(token).digest("hex");
const sameCell = (a, b) => a[0] === b[0] && a[1] === b[1];

function freshWorkspace(job) {
  const settings = record(job.controls.map(({ id, initial }) => [id, initial]));
  return { settings, undo: [], seen: [`edit ${JSON.stringify(settings)}`], history: [], lastInputId: null };
}

function finishResult(work, kind, label, value, ok) {
  work.history.push({ kind, label, value, ...(ok === undefined ? {} : { ok }) });
}

function evidenceFor(job, work) {
  const settings = JSON.stringify(work.settings);
  return (job.evidence ?? []).map(({ label, current, alternatives }) => ({
    label,
    observed: alternatives.some(({ inputId, viewId }) => {
      const prefix = viewId ? `inspect ${viewId} ${inputId} ` : `run ${inputId} `;
      return current ? work.seen.includes(prefix + settings) : work.seen.some(key => key.startsWith(prefix));
    }),
  }));
}

export class Match {
  constructor({ sites, topology, cases, saved, room, now = Date.now, persist = () => {} }) {
    this.sites = sites;
    this.topology = topology;
    this.cases = cases;
    this.publicJobs = cases.filter(job => !job.seat);
    this.siteById = new Map(sites.map(site => [site.id, site]));
    this.caseById = new Map(cases.map(job => [job.id, job]));
    this.jobsBySite = new Map(sites.map(site => [site.id, cases.filter(job => job.siteId === site.id)]));
    this.jobsBySeat = new Map(seats.map(seat => [seat, cases.filter(job => job.seat === seat)]));
    this.now = now;
    this.persist = persist;
    this.startedAt = now();
    this.lastSeen = new Map();
    this.state = saved ?? {
      version: 1, revision: 0, room: room ?? randomBytes(3).toString("hex").toUpperCase(),
      players: {}, repairs: {}, claims: {},
    };
    if (this.state.version !== 1) throw new Error("This save uses a different game version.");
  }

  save(next) {
    next.revision = this.state.revision + 1;
    this.persist(next);
    this.state = next;
  }

  playerFor(token) {
    if (typeof token !== "string" || token.length !== 48) return undefined;
    const digest = hashToken(token);
    return Object.values(this.state.players).find(player => player.credential === digest);
  }

  sweep() {
    const now = this.now();
    const expired = Object.entries(this.state.claims).filter(([, claim]) => (
      now >= claim.expiresAt ||
      now >= (this.lastSeen.get(claim.seat) ?? this.startedAt) + presenceTimeout + disconnectGrace
    ));
    if (!expired.length) return;
    const next = structuredClone(this.state);
    for (const [caseId, { seat }] of expired) {
      delete next.claims[caseId];
      if (next.players[seat].active === caseId) next.players[seat].active = null;
    }
    this.save(next);
  }

  join({ room, name, seat }) {
    this.sweep();
    if (typeof room !== "string" || room.trim().toUpperCase() !== this.state.room) {
      return response(false, "That code does not match this city.");
    }
    if (this.finished(this.state)) return response(false, "This city is restored. Returning players can recover their seats.");
    if (seat && !seats.includes(seat)) return response(false, "Choose a corner home.");
    const next = structuredClone(this.state);
    const chosen = seat || seats.find(candidate => !next.players[candidate]);
    if (!chosen || next.players[chosen]) return response(false, "That seat is unavailable.");
    const home = this.siteById.get(`home-${chosen}`);
    const token = randomBytes(24).toString("hex");
    next.players[chosen] = {
      seat: chosen,
      name: (typeof name === "string" ? name.trim().slice(0, 22) : "") || chosen.toUpperCase(),
      credential: hashToken(token), x: home.x, y: home.y,
      siteId: null, active: null, nextSeq: 1, last: null, workspaces: {},
    };
    this.save(next);
    this.lastSeen.set(chosen, this.now());
    return { ...response(true), token, state: this.project(chosen) };
  }

  view(token) {
    this.sweep();
    const player = this.playerFor(token);
    if (!player) return undefined;
    this.lastSeen.set(player.seat, this.now());
    return this.project(player.seat);
  }

  certified(state, seat) {
    const jobs = this.jobsBySeat.get(seat);
    return Boolean(state.players[seat] && jobs.length && jobs.every(job => state.repairs[job.id]));
  }

  allReady(state) {
    return seats.every(seat => this.certified(state, seat));
  }

  finished(state) {
    return this.publicJobs.length > 0 && this.publicJobs.every(job => state.repairs[job.id]);
  }

  restored(state, siteId) {
    const jobs = this.jobsBySite.get(siteId) ?? [];
    return jobs.length > 0 && jobs.every(job => state.repairs[job.id]);
  }

  available(state, player, job, finished = this.finished(state)) {
    if (finished || state.repairs[job.id] || (job.seat && job.seat !== player.seat)) return false;
    if (!job.seat && !this.certified(state, player.seat)) return false;
    return (job.prerequisites ?? []).every(id => state.repairs[id]);
  }

  project(seat) {
    const state = this.state;
    const player = state.players[seat];
    const scores = Object.fromEntries(seats.map(id => [id, 0]));
    let publicPoints = 0;
    for (const job of this.cases) {
      const credited = state.repairs[job.id];
      if (credited) {
        scores[credited] += job.points;
        if (!job.seat) publicPoints += job.points;
      }
    }
    const allReady = this.allReady(state);
    const finished = this.finished(state);
    const best = Math.max(...Object.values(scores));
    const job = this.caseById.get(player.active);
    const draft = player.workspaces[player.active];
    const workspace = job && draft ? {
      caseId: job.id,
      settings: draft.settings,
      inputs: job.inputs.map(({ id, label }) => ({ id, label })),
      views: job.views,
      controls: job.controls.map(({ id, label, choices }) => ({ id, label, choices })),
      history: draft.history,
      evidence: evidenceFor(job, draft),
      undoAvailable: draft.undo.length > 0,
      lastInputId: draft.lastInputId,
      claimExpiresAt: state.claims[job.id]?.expiresAt ?? null,
    } : null;
    const players = Object.values(state.players).map(({ seat: id, name, x, y, siteId }) => ({
      seat: id, name, x, y, siteId, points: scores[id],
      certified: this.certified(state, id),
      online: this.lastSeen.has(id) && this.now() - this.lastSeen.get(id) < presenceTimeout,
    }));
    return {
      revision: state.revision,
      room: state.room,
      you: { ...players.find(peer => peer.seat === seat), nextSeq: player.nextSeq },
      players,
      map: {
        ...this.topology,
        passages: (this.topology.passages ?? []).map(passage => ({
          ...passage, open: this.restored(state, passage.siteId),
        })),
      },
      sites: this.sites.map(site => ({ ...site, restored: this.restored(state, site.id) })),
      cases: this.cases.map(({ id, siteId, seat: owner, title, level, points, symptom, promise, effect, prerequisites }) => ({
        id, siteId, seat: owner ?? null, title, level, points, symptom, promise, effect, prerequisites,
        available: this.available(state, player, this.caseById.get(id), finished),
        completed: Boolean(state.repairs[id]), completedBy: state.repairs[id] ?? null,
        claim: state.claims[id] ?? null,
      })),
      workspace, allReady, finished, publicPoints,
      winners: finished ? seats.filter(id => state.players[id] && scores[id] > 0 && scores[id] === best) : [],
    };
  }

  act(token, action) {
    this.sweep();
    const player = this.playerFor(token);
    if (!player) return response(false, "Rejoin from the title screen.");
    this.lastSeen.set(player.seat, this.now());
    if (!Number.isSafeInteger(action?.seq) || action.seq < 1 || action.seq > player.nextSeq) {
      return { ...response(false, "The city has a newer state. Check the board and try again."), state: this.project(player.seat) };
    }
    if (action.seq < player.nextSeq) {
      const prior = action.seq === player.nextSeq - 1 ? player.last : response(true, "That action was already received.");
      return { ...prior, state: this.project(player.seat) };
    }
    const next = structuredClone(this.state);
    const nextPlayer = next.players[player.seat];
    const result = this.apply(next, nextPlayer, action);
    nextPlayer.nextSeq += 1;
    nextPlayer.last = result;
    this.save(next);
    return { ...result, state: this.project(player.seat) };
  }

  release(state, player) {
    if (state.claims[player.active]?.seat === player.seat) delete state.claims[player.active];
    player.active = null;
  }

  apply(state, player, action) {
    switch (action.type) {
      case "move":
      case "travel":
        return this.move(state, player, action);
      case "enter": {
        const site = this.siteById.get(action.siteId);
        if (!site || site.x !== player.x || site.y !== player.y) return response(false, "Walk to the entrance first.");
        if (site.id.startsWith("home-") && site.id !== `home-${player.seat}`) return response(false, "Only this home’s owner can go inside.");
        if (player.siteId !== site.id) this.release(state, player);
        player.siteId = site.id;
        return response(true);
      }
      case "leave":
        this.release(state, player);
        player.siteId = null;
        return response(true);
      case "release":
        this.release(state, player);
        return response(true, "Work released. Your draft is saved.");
      case "start":
        return this.start(state, player, action.caseId);
      default:
        return this.work(state, player, action);
    }
  }

  move(state, player, { type, x, y }) {
    const from = [player.x, player.y];
    const to = [x, y];
    const { width, height, blocked, passages = [] } = this.topology;
    if (player.siteId) return response(false, "Leave the building before moving.");
    if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || x >= width || y < 0 || y >= height) return response(false, "That location is outside the city.");
    const open = passages.filter(entry => this.restored(state, entry.siteId));
    if (type === "travel") {
      const linked = open.some(entry => entry.links?.some(([a, b]) => (
        (sameCell(from, a) && sameCell(to, b)) || (sameCell(from, b) && sameCell(to, a))
      )));
      if (!linked) return response(false, "There is no open crossing here.");
    } else {
      if (Math.abs(x - player.x) + Math.abs(y - player.y) !== 1) return response(false, "Move one street tile at a time.");
      if (blocked.some(cell => sameCell(cell, to)) && !open.some(entry => entry.cells?.some(cell => sameCell(cell, to)))) {
        return response(false, "That path is closed.");
      }
    }
    this.release(state, player);
    player.x = x;
    player.y = y;
    return response(true);
  }

  start(state, player, caseId) {
    const job = this.caseById.get(caseId);
    if (!job || player.siteId !== job.siteId) return response(false, "Enter the building to start the job.");
    if (!this.available(state, player, job)) return response(false, "That job is finished or still locked.");
    const claim = state.claims[job.id];
    if (claim && claim.seat !== player.seat) return response(false, `${state.players[claim.seat].name} is working on this job.`);
    if (player.active === job.id) return response(true);
    this.release(state, player);
    player.active = job.id;
    player.workspaces[job.id] ??= freshWorkspace(job);
    if (!job.seat) state.claims[job.id] = { seat: player.seat, expiresAt: this.now() + claimDuration };
    return response(true);
  }

  work(state, player, action) {
    if (this.finished(state)) return response(false, "The city is restored. Final scores are settled.");
    const job = this.caseById.get(player.active);
    if (!job || job.siteId !== player.siteId || state.repairs[job.id]) return response(false, "Choose an open job first.");
    const claim = state.claims[job.id];
    if (!job.seat && claim?.seat !== player.seat) return response(false, "Your claim expired. Reopen the job to resume your draft.");
    const work = player.workspaces[job.id];
    const current = () => JSON.stringify(work.settings);
    const observe = (key) => {
      if (work.seen.includes(key)) return;
      work.seen.push(key);
      if (claim) claim.expiresAt = this.now() + claimDuration;
    };
    switch (action.type) {
      case "run": {
        const input = job.inputs.find(item => item.id === action.inputId);
        if (!input) return response(false, "Choose a listed input.");
        const { output } = job.simulate(work.settings, input.value);
        work.lastInputId = input.id;
        finishResult(work, "run", input.label, output);
        observe(`run ${input.id} ${current()}`);
        return response(true);
      }
      case "inspect": {
        const view = job.views.find(item => item.id === action.viewId);
        if (!view) return response(false, "Choose a listed inspection point.");
        const input = job.inputs.find(item => item.id === work.lastInputId) ?? job.inputs[0];
        const { trace } = job.simulate(work.settings, input.value);
        finishResult(work, "inspect", `${view.label} · ${input.label}`, trace[view.id]);
        observe(`inspect ${view.id} ${input.id} ${current()}`);
        return response(true);
      }
      case "edit": {
        const control = job.controls.find(item => item.id === action.controlId);
        const choice = control?.choices.find(item => isDeepStrictEqual(item.value, action.value));
        if (!choice) return response(false, "Choose a listed setting.");
        const previous = work.settings[control.id];
        if (isDeepStrictEqual(previous, choice.value)) return response(true, "That setting is already active.");
        work.undo.push([control.id, previous]);
        work.settings[control.id] = choice.value;
        finishResult(work, "edit", control.label, choice.label);
        observe(`edit ${current()}`);
        return response(true);
      }
      case "undo": {
        if (!work.undo.length) return response(false, "There is no change to undo.");
        const [id, previous] = work.undo.pop();
        const control = job.controls.find(item => item.id === id);
        work.settings[id] = previous;
        finishResult(work, "undo", control.label, control.choices.find(item => isDeepStrictEqual(item.value, previous))?.label ?? previous);
        return response(true);
      }
      case "verify": {
        const failed = job.checks.filter(check => !isDeepStrictEqual(
          job.simulate(work.settings, check.input).output, check.expected,
        ));
        if (failed.length) {
          const message = `Still failing: ${failed.map(check => check.label).join(", ")}.`;
          finishResult(work, "verify", "Verification", message, false);
          observe(`verify ${current()}`);
          return response(false, message);
        }
        const missing = evidenceFor(job, work).filter(group => !group.observed);
        if (missing.length) {
          return response(false, `Gather evidence: ${missing.map(group => group.label).join("; ")}.`);
        }
        if (!work.seen.some(key => key.startsWith("run ") || key.startsWith("inspect "))) {
          return response(false, "Run an input or inspect the system before you verify.");
        }
        state.repairs[job.id] = player.seat;
        this.release(state, player);
        if (this.finished(state)) {
          for (const peer of Object.values(state.players)) this.release(state, peer);
        }
        return response(true, `Repaired ${job.title}. +${job.points} points. ${job.effect ?? ""}`.trim());
      }
      default:
        return response(false, "That action is unavailable.");
    }
  }
}
