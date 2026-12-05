import { createCityAudio } from "./audio.mjs";
import {
  sites as previewSites,
  topology as previewTopology,
} from "./map-data.mjs";
import { makeWorld, paintInterior, seatColors } from "./world.mjs";
import { routeBetween } from "./routes.mjs";
import { paintRoom, paintFixture } from "./room-art.mjs";
import { playRepairFlight, repairAwardFor, tallyIsVisible } from "./repair-award.mjs";

const $ = (id) => document.getElementById(id);
const audio = createCityAudio();
const seats = ["nw", "ne", "se", "sw"];
const travelDirections = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  w: [0, -1],
  s: [0, 1],
  a: [-1, 0],
  d: [1, 0],
};
const sessionKey = "learnmon-city-session";
const saved = stored(sessionKey) || {};
const roomParam = new URLSearchParams(location.search)
  .get("room")
  ?.toUpperCase();
let token;
let room;
let state;
let focusedSite;
let roomView = 0;
let porchSwitchOn = true;
const porchDark = true;
let porchRings = 0;
let retestComparison;
let benchPanel = "menu";
let benchControl;
let benchCase;
let benchMessage = "";
const reconnecting = "Trying to reconnect";
const connectionLost = "Connection lost. Wait for the city to reconnect, then try again.";
let recentRepair;
let pendingRepairFlight;
let busy = false;
let requestingState = false;
let zoom = matchMedia("(max-width: 720px)").matches;
const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
let reduced = stored("learnmon-city-motion") ?? motionPreference.matches;
let lastAction;
const world = makeWorld($("map"), selectSite);

function stored(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return undefined;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Browser storage is optional. */
  }
}

function text(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
}

function button(label, command, options = {}) {
  const { style = "", disabled = false } = options;
  const intent = text(JSON.stringify(command));
  return `<button type="button" class="${style}" data-intent="${intent}" ${disabled ? "disabled" : ""}>${text(label)}</button>`;
}

function showStatus(message, error = false) {
  $("status").textContent = message || "";
  $("status").classList.toggle("error", error);
  if (state?.workspace && $("connection").textContent !== reconnecting && error) benchMessage = message || "";
  updateBenchFeedback();
}

function ownTally() {
  return $("players").querySelector(".player.me .player-points");
}

function showRepairTallyFallback() {
  const fallback = $("status").querySelector(".repair-award-total");
  if (!fallback) return;
  fallback.hidden = tallyIsVisible(ownTally());
  if (!fallback.hidden) fallback.textContent = `Your score ${state.you.points} pts`;
}

function settleRepairFlight() {
  const flight = pendingRepairFlight;
  if (!flight) return;
  pendingRepairFlight = undefined;
  flight.cancel?.();
  const tally = ownTally();
  if (tally) tally.textContent = `${state.you.points} pts`;
  showRepairTallyFallback();
}

function sameRepairView(next, credited) {
  return next.room === credited.room && next.you.seat === credited.you.seat &&
    next.you.siteId === credited.you.siteId && next.you.nextSeq === credited.you.nextSeq &&
    next.you.points === credited.you.points && next.finished === credited.finished;
}

function showRepairAward(award) {
  const status = $("status");
  const unit = award.points === 1 ? "point" : "points";
  status.classList.remove("error");
  status.innerHTML = `<div class="repair-award"><span><strong>Nice work!</strong> ${text(award.title)} repaired.</span><strong class="repair-award-amount">+${award.points} ${unit}</strong>${award.effect ? `<small>${text(award.effect)}</small>` : ""}<small class="repair-award-total" hidden></small></div>`;
  const flight = pendingRepairFlight;
  if (flight) {
    flight.cancel = playRepairFlight({
      fixture: $("work-content").querySelector(`[data-case-id="${CSS.escape(award.id)}"]`),
      badge: status.querySelector(".repair-award-amount"),
      tally: ownTally(),
      points: award.points,
      motion: !reduced && !motionPreference.matches,
      settle: () => { if (pendingRepairFlight === flight) settleRepairFlight(); },
    });
    if (!flight.cancel) settleRepairFlight();
  } else showRepairTallyFallback();
}

function updateBenchFeedback() {
  const latest = document.querySelector(".latest");
  const feedback = latest?.querySelector(".verify-feedback");
  if (!feedback) return;
  const offline = $("connection").textContent === reconnecting;
  const message = offline ? connectionLost : benchMessage;
  const output = latest.querySelector(".latest-output");
  if (offline && feedback.parentElement !== latest) latest.prepend(feedback);
  if (!offline && feedback.parentElement !== output) output.append(feedback);
  if (feedback.textContent !== message) feedback.textContent = message;
  feedback.classList.toggle("error", Boolean(message));
  feedback.classList.toggle("reconnecting", offline);
}

function myHome() {
  return state.sites.find((site) => site.id === `home-${state.you.seat}`);
}

function currentSite() {
  return state.sites.find((site) => site.id === state.you.siteId);
}

function standingAt() {
  return state.sites.find(
    (site) => site.x === state.you.x && site.y === state.you.y,
  );
}

function activeCrossing() {
  if (!state || state.you.siteId) return null;
  for (const passage of state.map.passages ?? []) {
    if (!passage.open) continue;
    for (const [from, to] of passage.links ?? []) {
      if (from[0] === state.you.x && from[1] === state.you.y) return to;
      if (to[0] === state.you.x && to[1] === state.you.y) return from;
    }
  }
  return null;
}

function routeDistance(site) {
  return routeTo(site)?.length ?? Infinity;
}

function routeTo(site) {
  return routeBetween(state.map, [state.you.x, state.you.y], [site.x, site.y]);
}

function selectSite(site) {
  if (state.workspace || state.you.siteId) return;
  focusedSite = site.id;
  render(state, { forceWork: true });
}

function move(dx, dy) {
  if (!state || state.you.siteId || state.finished || busy) return;
  const x = state.you.x + dx,
    y = state.you.y + dy;
  if (x >= 0 && x < state.map.width && y >= 0 && y < state.map.height)
    send({ type: "move", x, y });
}

function openDoor() {
  if (!state || busy) return;
  const here = standingAt();
  if (state.you.siteId) send({ type: "leave" });
  else if (here) send({ type: "enter", siteId: here.id });
}

function render(newState, options = {}) {
  const previous = state;
  if (previous && newState.revision < previous.revision) return;
  if (!options.forceWork && previous && newState.you.nextSeq !== previous.you.nextSeq) {
    retestComparison = undefined;
    benchMessage = "";
  }
  state = newState;
  if (pendingRepairFlight && !sameRepairView(state, pendingRepairFlight.credited)) settleRepairFlight();
  $("join").hidden = true;
  $("game").hidden = false;
  $("export-seat").hidden = false;
  if (previous && Boolean(previous.you.siteId) !== Boolean(state.you.siteId))
    $("game").dataset.transition = state.you.siteId ? "enter" : "outside";
  else if (previous && Boolean(previous.workspace) !== Boolean(state.workspace))
    $("game").dataset.transition = state.workspace ? "approach" : "return";
  else if (!previous || newState.revision !== previous.revision || options.forceWork)
    $("game").dataset.transition = "";
  $("game").dataset.location = state.you.siteId ? "inside" : "outside";
  $("game").dataset.bench = state.workspace ? "open" : "closed";
  $("connection").textContent = "In room";
  $("room-label").textContent = `Room ${room}`;
  const publicJobs = state.cases.filter((task) => task.seat == null);
  const homeJobs = state.cases.filter((task) => task.seat === state.you.seat);
  const showTown = state.you.certified || state.finished;
  const jobs = showTown ? publicJobs : homeJobs;
  const completed = jobs.filter((task) => task.completed).length;
  const phase = `${completed} / ${jobs.length} ${showTown ? "public" : "home"} repairs`;
  const support = showTown
    ? `${state.publicPoints} / ${publicJobs.reduce((total, task) => total + task.points, 0)} public points`
    : "Finish your home to start public repairs.";
  const progressTip = showTown
    ? "Repairs completed by anyone in this city."
    : "Only your own home repairs count toward unlocking public jobs.";
  $("phase").innerHTML =
    `<div class="phase" title="${text(progressTip)}"><strong>${text(phase)}</strong><small>${text(support)}</small><progress aria-label="${text(phase)}" value="${completed}" max="${Math.max(1, jobs.length)}"></progress></div>`;
  const playerBySeat = new Map(
    state.players.filter(Boolean).map((player) => [player.seat, player]),
  );
  $("players").innerHTML = seats
    .map((pos, index) => {
      const player = playerBySeat.get(pos);
      const status = player?.name
        ? player.online === false
          ? "Away"
          : player.certified
            ? "Home ready"
            : "Fixing home"
        : "Waiting for player";
      const name = player?.name || `${pos.toUpperCase()} home`;
      const own = state.you.seat === pos;
      const points = own ? state.you.points - (pendingRepairFlight?.points ?? 0) : player?.points ?? 0;
      return `<div class="player ${own ? "me" : ""}"><i style="--player:${seatColors[index]}">${pos.toUpperCase()}</i><div><strong>${text(name)}${own ? " (you)" : ""}</strong><small>${status}</small></div><b class="player-points">${points} pts</b></div>`;
    })
    .join("");
  const here = standingAt();
  $("world-label").textContent = "CITY MAP · TAP A BUILDING TO SELECT";
  $("nearby").textContent = state.you.siteId
    ? `Inside ${currentSite()?.name ?? "a building"}`
    : (here?.name ?? "On the street");
  $("door").textContent = state.you.siteId
    ? "Leave building"
    : here
      ? `Enter ${here.name}`
      : "Enter building";
  $("door").disabled = !here || state.finished;
  $("ferry").hidden = !activeCrossing() || state.finished;
  $("zoom").textContent = zoom ? "Whole city" : "Zoom in";
  $("zoom").setAttribute("aria-pressed", String(zoom));
  for (const direction of document.querySelectorAll("[data-dir]"))
    direction.disabled = Boolean(state.you.siteId || state.finished);
  const mobile = matchMedia("(max-width: 720px)").matches;
  const destination = state.sites.find((site) => site.id === focusedSite);
  const repairedSites = new Set(
    state.cases.filter((task) => task.completed).map((task) => task.siteId),
  );
  const scene = {
    ...state,
    sites: state.sites.map((site) => ({
      ...site,
      repaired: repairedSites.has(site.id),
    })),
  };
  world.render(scene, {
    reduced,
    zoom: zoom ? (mobile ? 2.5 : 1.8) : 1,
    destination,
    route: destination ? routeTo(destination) : null,
  });
  const restored = previous
    ? state.sites.filter(
        (site) =>
          site.restored &&
          !previous.sites.find((old) => old.id === site.id)?.restored,
      )
    : [];
  if (restored.length) {
    $("effects-notice").textContent = restored
      .map((site) => `${site.name} restored. ${site.effect ?? ""}`)
      .join(" ");
    audio.cue("restored");
  }
  const bed = state.workspace
    ? "repair"
    : state.you.siteId
      ? "home"
      : state.map.passages?.some((path) => path.open)
        ? "restored"
        : "city";
  audio.setScreen(bed);
  const unchangedBench = previous?.workspace && state.workspace &&
    previous.you.nextSeq === state.you.nextSeq && previous.finished === state.finished &&
    JSON.stringify(previous.workspace) === JSON.stringify(state.workspace) &&
    JSON.stringify(previous.cases.find((task) => task.id === previous.workspace.caseId)) ===
      JSON.stringify(state.cases.find((task) => task.id === state.workspace.caseId));
  if (options.forceWork || !previous || (newState.revision !== previous.revision && !unchangedBench))
    renderWork(options.focus);
  return restored.length > 0;
}

function isStale(workspace, entry) {
  if (!workspace || !entry) return false;
  return workspace.history.slice(workspace.history.lastIndexOf(entry) + 1).some((item) => item.kind === "edit" || item.kind === "undo");
}
function renderWork(focus = false) {
  const inside = currentSite();
  const selected =
    state.sites.find((site) => site.id === focusedSite) ||
    standingAt() ||
    myHome();
  const door = $("door");
  const doorHome = !state.you.siteId && selected?.id === standingAt()?.id
    ? $("work-preview")
    : $("door-location");
  if (door.parentElement !== doorHome) {
    const wasFocused = document.activeElement === door;
    doorHome.append(door);
    if (wasFocused) door.focus({ preventScroll: true });
  }
  const active = state.cases.find(
    (task) => task.id === state.workspace?.caseId,
  );
  if (active && inside?.tier === "home") {
    const activeRoom = roomTasks(inside).findIndex((tasks) => tasks.includes(active));
    if (activeRoom >= 0) roomView = activeRoom;
  }
  if (benchCase !== active?.id) { benchCase = active?.id; benchPanel = "menu"; benchControl = undefined; benchMessage = ""; }
  const heading =
    active?.title || inside?.name || selected?.name || "Around town";
  const label = active
    ? `Level ${active.level} · ${active.points} ${active.points === 1 ? "pt" : "pts"}`
    : inside
      ? "Inside building"
      : "Explore and repair";
  const exit = active
    ? button("Close workbench", { type: "release" }, { style: "back" })
    : inside
      ? button("Go outside", { type: "leave" }, { style: "back" })
      : "";
  const activeIntent = document.activeElement?.dataset.intent;
  const activeControl = document.activeElement?.dataset.control;
  const activeChoice = document.activeElement?.dataset.settingChoice;
  const headingFocused = document.activeElement === $("work-title");
  const recurringDisclosure = $("work-content").querySelector("details")?.open;
  $("work-heading").innerHTML =
    `<p>${text(label)}</p><div><h2 tabindex="-1" id="work-title">${text(heading)}</h2>${exit}</div>`;
  const body = state.finished
    ? finishedBody()
    : active
      ? repairBody(active)
      : inside
        ? jobsBody(inside)
        : streetBody(selected);
  $("work-content").innerHTML = body;
  updateBenchFeedback();
  if (recurringDisclosure && $("work-content").querySelector("details"))
    $("work-content").querySelector("details").open = true;
  $("work-preview").hidden = state.finished;
  const art = $("work-preview").querySelector("canvas");
  const lastRun = state.workspace?.history.findLast(
    (entry) => entry.kind === "run",
  );
  if (art && active) {
    const value = isStale(state.workspace, lastRun) ? undefined : lastRun?.value;
    const kind = fixtureKind(active);
    paintFixture(art, {kind, room: sceneRoom(inside), site: inside, repaired: active.completed, tested: value !== undefined, count: kind === "chime" ? value : undefined, active: kind === "chime" ? value === 1 : value === "Active" || (typeof value === "string" && value.startsWith("Open ·"))});
  } else if (art) paintInterior(art, inside ?? selected);
  const roomArt = $("work-content").querySelector(".room-art");
  if (roomArt && inside) paintRoom(roomArt, {room: sceneRoom(inside), site: inside, fixtures: roomTasks(inside)[roomView].filter(Boolean).slice(0, 2).map((task) => {
    const kind = fixtureKind(task);
    return {kind, repaired: task.completed, operable: inside.tier === "home" && roomView === 0 && task.completed && (kind === "lamp" || kind === "chime"), active: kind === "lamp" ? task.completed && porchDark && porchSwitchOn : kind === "chime" && task.completed, count: kind === "chime" ? (task.completed ? 1 : 0) : undefined, tested: false};
  })});

  if (focus || headingFocused) {
    $("work-title").focus({ preventScroll: true });
  } else if (activeChoice !== undefined) {
    document.querySelector(`[data-setting-choice="${activeChoice}"]`)?.focus({preventScroll:true});
  } else if (activeIntent || activeControl) {
    const replacement = [
      ...document.querySelectorAll("[data-intent],[data-control]"),
    ].find((el) =>
      activeIntent
        ? el.dataset.intent === activeIntent
        : el.dataset.control === activeControl,
    );
    replacement?.focus({ preventScroll: true });
  }
}

function finishedBody() {
  const winners = (state.winners ?? [])
    .map((seat) => state.players.find((player) => player?.seat === seat)?.name)
    .filter(Boolean);
  const outcome =
    winners.length > 1
      ? `${winners.join(", ")} share first place.`
      : winners.length === 1
        ? `${winners[0]} wins.`
        : "Final scores are above.";
  return `<div class="work-body"><div class="ended"><h3>The city is restored.</h3><p>${text(outcome)}</p></div></div>`;
}

function streetBody(selected) {
  const available =
    selected &&
    state.cases.filter(
      (task) =>
        task.siteId === selected.id && !task.completed && task.available,
    ).length;
  const instruction = state.you.certified
    ? "Choose a public site, walk to its door, then choose a job."
    : "Walk to your home and enter to begin your repairs.";
  const rows = state.sites
    .filter((site) => site.tier !== "home")
    .sort((a, b) => routeDistance(a) - routeDistance(b))
    .map((site) => {
      const count = state.cases.filter(
        (task) => task.siteId === site.id && task.completed,
      ).length;
      const total = state.cases.filter(
        (task) => task.siteId === site.id,
      ).length;
      const status = site.restored ? "Restored" : `${count}/${total} repaired`;
      const distance = routeDistance(site);
      return `<li>${button(site.name, { type: "selectSite", siteId: site.id })}<small>${text(`${status} · ${Number.isFinite(distance) ? `${distance} ${distance === 1 ? "step" : "steps"}` : "No route"}`)}</small></li>`;
    })
    .join("");
  const access = selected && focusedSite ? directionsTo(selected) : "";
  const info = selected
    ? `<p>${selected.restored ? text(selected.effect) : available ? `${available} ${available === 1 ? "job" : "jobs"} available.` : text(instruction)}</p>`
    : "";
  return `<div class="work-body">${info}${access ? `<p><strong>Walk:</strong> ${text(access)}.</p>` : ""}<details><summary>Public sites</summary><ul class="site-list">${rows}</ul></details></div>`;
}

function directionsTo(site) {
  const route = routeTo(site);
  if (!route) return "No route open";
  const runs = [];
  for (const { kind } of route) {
    if (runs.at(-1)?.kind === kind) runs.at(-1).count++;
    else runs.push({ kind, count: 1 });
  }
  return runs
    .map(({ kind, count }) =>
      kind === "ferry" ? "take the ferry" : `${count} ${kind}`,
    )
    .join(", ");
}

function fixtureKind(task) {
  const key = task?.id?.endsWith("-entry-system") ? "entry-system" : task?.id?.split("-").at(-1);
  return ({light:"lamp", chime:"chime", fan:"fan", gauge:"gauge", clock:"clock", reader:"reader", "entry-system":"door", house:"supply"})[key] || (/light|lamp/i.test(task?.title ?? "") ? "lamp" : "console");
}
function sceneRoom(site) {
  return site?.tier === "home" ? ["porch", "kitchen", "workshop", "supply"][roomView] : "public";
}
function roomTasks(site) {
  const tasks = state.cases.filter((task) => task.siteId === site.id);
  const byKey = (key) => tasks.find((task) => task.id === `${site.id}-${key}`);
  return site.tier === "home" ? [["light", "chime", "entry-system"], ["fan", "gauge", "air-system"], ["clock", "reader", "message-system"], ["house"]].map((keys) => keys.map(byKey)) : [tasks];
}
function jobsBody(site) {
  const tasks = state.cases.filter((task) => task.siteId === site.id);
  const taskByKey = (key) => tasks.find((task) => task.id === `${site.id}-${key}`);
  const groups = roomTasks(site);
  const labels = site.tier === "home" ? [taskByKey("light")?.title.replace(/ light$/, ""), taskByKey("fan")?.title.replace(/ fan$/, ""), taskByKey("clock")?.title.replace(/ clock$/, ""), "House supply"] : [site.name];
  roomView = Math.min(roomView, groups.length - 1);
  const rooms = groups.length > 1 ? `<nav class="room-switch" aria-label="Rooms">${labels.map((label, index) => `<button type="button" data-room="${index}" aria-pressed="${index === roomView}">${text(label)}</button>`).join("")}</nav>` : "";
  const rows = groups[roomView].filter(Boolean).map((task) => {
    const holder = state.players.find((player) => player?.seat === task.claim?.seat);
    const kind = fixtureKind(task);
    const porchCountLabel = porchRings ? `1 visitor · ${porchRings} ${porchRings === 1 ? "ring" : "rings"}` : "1 arrival";
    const condition = roomView === 0 && site.tier === "home" && task.completed ? kind === "lamp" ? `${porchDark && porchSwitchOn ? "Lighting the doorstep" : "Light off"}` : kind === "chime" ? `${porchCountLabel}` : "" : "";
    const status = task.completed ? `${recentRepair === task.id ? "Just repaired" : "Repaired"} · +${task.points}` : holder ? `${holder.name} is working here` : task.available ? `Repair · ${task.points} ${task.points === 1 ? "pt" : "pts"}` : "Locked";
    const icon = /lamp|light/i.test(task.title) ? "lamp" : /fan|vent/i.test(task.title) ? "fan" : /chime|bell/i.test(task.title) ? "bell" : /clock/i.test(task.title) ? "clock" : /room/i.test(task.title) ? "room" : "tool";
    const service = site.tier === "home" && roomView === 0 && task.completed && (kind === "lamp" || kind === "chime");
    const action = service ? (kind === "lamp" ? "data-porch-switch" : "data-ring") : `data-intent="${text(JSON.stringify({type:"start", caseId:task.id}))}"`;
    const affordance = service ? (kind === "lamp" ? `Switch light ${porchSwitchOn ? "off" : "on"}` : "Ring chime") : "";
    return `<li class="case"><button class="fixture ${icon} ${task.completed ? "fixed" : ""}" data-case-id="${text(task.id)}" ${action} ${service && kind === "lamp" ? `aria-pressed="${porchSwitchOn}"` : ""} ${!service && (!task.available || holder) ? "disabled" : ""}><span class="fixture-art" aria-hidden="true"></span>${affordance ? `<strong class="fixture-action">${text(affordance)}</strong>` : ""}<strong class="fixture-title">${text(task.title)}</strong>${condition ? `<small class="fixture-service">${text(condition)}</small>` : ""}<small>${text(status)}</small></button></li>`;
  }).join("");
  const message = site.restored
    ? site.effect
    : site.tier === "home"
      ? "Fix each room’s appliances to unlock its room repair."
      : state.you.certified
        ? "Choose a repair. Other players can work on a different job here."
        : "Finish your home repairs to start a job here.";
  const porch = site.tier === "home" && roomView === 0;
  const conditions = porch ? `<div class="porch-controls"><span>Dusk · sensor dark</span></div>` : "";
  return `<div class="work-body room-body">${rooms}${conditions}<div class="room-scene"><canvas class="room-art" width="480" height="264" aria-hidden="true"></canvas><ul class="fixtures">${rows}</ul></div><p>${text(message)}</p></div>`;
}

function benchPanelBody(workspace) {
  const testActions = workspace.inputs.map((input) => button(input.label, { type: "run", inputId: input.id })).join("");
  const inspectActions = workspace.views.map((view) => button(view.label, { type: "inspect", viewId: view.id })).join("");
  const quickVerify = retestComparison?.caseId === workspace.caseId ? button("Verify repair", {type:"verify"}, {style:"primary"}) : "";
  const selectedControl = workspace.controls.find((control) => control.id === benchControl);
  const controls = selectedControl
    ? `<div class="panel-heading"><button type="button" data-setting-back>Back</button><h3>${text(selectedControl.label)}</h3>${quickVerify}</div><div class="setting-options">${selectedControl.choices.map((item, index) => `<button type="button" data-setting-choice="${index}" aria-pressed="${Object.is(item.value, workspace.settings[selectedControl.id])}">${text(item.label)}${Object.is(item.value, workspace.settings[selectedControl.id]) ? " · selected" : ""}</button>`).join("")}</div>`
    : `<div class="setting-list">${workspace.controls.map((control) => {
        const current = control.choices.find((item) => Object.is(item.value, workspace.settings[control.id]));
        return `<button type="button" data-setting="${text(control.id)}">${text(control.label)}<small>${text(current?.label ?? "")}</small></button>`;
      }).join("")}</div>`;
  const history = workspace.history
    .slice(-8)
    .map((entry) => {
      const data =
        typeof entry.value === "string"
          ? entry.value
          : JSON.stringify(entry.value, null, 2);
      return `<li><strong class="${entry.ok === false ? "bad" : ""}">${text(entry.label)}</strong><pre>${text(data)}</pre></li>`;
    })
    .join("");
  const evidence = workspace.evidence?.length
    ? `<ul class="verification-evidence">${workspace.evidence.map((item) => `<li>${item.observed ? "✓" : "○"} ${text(item.label)}</li>`).join("")}</ul>`
    : "";
  const panelNames = {test: "Run a test", inspect: "Inspect the system", change: "Change a setting", history: "Evidence & earlier results"};
  const observed = workspace.history.some((entry) => entry.kind === "run" || entry.kind === "inspect");
  const menuButton = (panel) => `<button type="button" ${panel === "test" && !observed ? 'class="primary"' : ""} data-bench-panel="${panel}">${panelNames[panel]}</button>`;
  const menu = `<div class="bench-menu">${menuButton("test")}${menuButton("inspect")}${menuButton("change")}${button("Verify repair", {type:"verify"}, {style:observed ? "primary" : ""})}${menuButton("history")}${button("Undo change", {type:"undo"}, {disabled: !workspace.undoAvailable})}</div>`;
  const panelContent = {test: `<div class="actions">${testActions}</div>`, inspect: `<div class="actions">${inspectActions}</div>`, change: controls, history: `${evidence}${history ? `<ul class="evidence-list">${history}</ul>` : "<p>Run a test or inspect a part to see its output.</p>"}`};
  return benchPanel === "menu" ? menu : benchPanel === "change" && selectedControl ? controls : `<div class="panel-heading"><button type="button" data-bench-panel="menu">Back</button><h3>${panelNames[benchPanel]}</h3>${quickVerify}</div>${panelContent[benchPanel]}`;
}

function claimCountdown(expiresAt) {
  const seconds = Math.max(0, Math.ceil((Number(expiresAt) - Date.now()) / 1000));
  return {
    expiresSoon: seconds <= 20,
    label: `Claim expires in ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`,
  };
}

function repairBody(task) {
  const { workspace } = state;
  const claim = workspace.claimExpiresAt ? claimCountdown(workspace.claimExpiresAt) : null;
  const expiry = claim
    ? `<p id="claim-clock" class="claim-clock${claim.expiresSoon ? " near-expiry" : ""}" data-expires="${Number(workspace.claimExpiresAt)}">${claim.label}</p>`
    : "";
  const latest = workspace.history.findLast((entry) => entry.kind === "run" || entry.kind === "inspect");
  const valueText = (value) => typeof value === "string" ? value : JSON.stringify(value, null, 2);
  const latestValue = latest ? valueText(latest.value) : "Run a test to see what happens.";
  const observationCount = workspace.history.filter((entry) => entry.kind === "run" || entry.kind === "inspect").length;
  const observation = latest ? `<strong class="observation-id">Observation ${observationCount} · ${text(latest.label)}${isStale(workspace, latest) ? " · before setting change" : ""}</strong>` : `<strong>Latest result</strong>`;
  const lastRun = workspace.history.findLast((entry) => entry.kind === "run");
  const lastInput = workspace.inputs.find((input) => input.id === workspace.lastInputId);
  const staleRun = lastRun && lastInput && isStale(workspace, lastRun);
  const retest = staleRun ? button(`Retest ${lastInput.label}`, {type:"retest"}, {style:"primary"}) : "";
  const comparison = retestComparison?.caseId === task.id && !staleRun
    ? `<div class="comparison"><strong>${text(retestComparison.label)}</strong><div><span>Before<pre>${text(valueText(retestComparison.before))}</pre></span><span>Now<pre>${text(valueText(retestComparison.after))}</pre></span></div></div>`
    : "";
  const priorRun = staleRun && latest !== lastRun ? `<div class="prior-run"><strong>Last test: ${text(lastRun.label)} · before setting change</strong><pre>${text(valueText(lastRun.value))}</pre></div>` : "";
  const problem = `<div class="repair-intro"><div class="repair-prompt"><h3>What's wrong</h3><p>${text(task.symptom)}</p></div><div class="repair-prompt promise"><h3>How it should work</h3><p>${text(task.promise)}</p></div></div>`;
  const readout = `<div class="bench-readout"><div class="latest" aria-live="polite">${observation}<div class="latest-output">${comparison || `<pre>${text(latestValue)}</pre>${priorRun}`}<p class="verify-feedback" aria-live="polite"></p></div></div>${expiry}</div>`;
  return `<div class="work-body bench">${problem}${readout}<section class="bench-actions" aria-label="Repair actions">${retest ? `<div class="quick-retest">${retest}</div>` : ""}<div class="panel-content">${benchPanelBody(workspace)}</div></section></div>`;
}

async function request(path, method = "GET", data) {
  const response = await fetch(path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: data ? JSON.stringify(data) : undefined,
    signal: AbortSignal.timeout(4000),
  });
  return await response.json();
}

async function send(command) {
  if (busy || !state) return;
  if (command.type === "selectSite") {
    const target = state.sites.find((site) => site.id === command.siteId);
    if (target) selectSite(target);
    return;
  }
  const retest = command.type === "retest";
  const lastRun = state.workspace?.history.findLast((entry) => entry.kind === "run");
  if (retest) {
    if (!lastRun || !state.workspace?.lastInputId || !isStale(state.workspace, lastRun)) return;
    command = { type: "run", inputId: state.workspace.lastInputId };
  }
  settleRepairFlight();
  const previous = state;
  const previousTask = previous.cases.find((task) => task.id === previous.workspace?.caseId);
  busy = true;
  const body = { ...command, seq: previous.you.nextSeq };
  try {
    let result;
    try {
      result = await request("./api/action", "POST", body);
    } catch {
      result = await request("./api/action", "POST", body);
    }
    if (result.ok && command.type === "enter" && result.state?.you.siteId === `home-${result.state.you.seat}`) {
      porchRings = 0;
      roomView = 0;
    }
    const wasHistoryLength = previous.workspace?.history.length ?? 0;
    if (result.ok) benchMessage = "";
    if (retest && result.ok) {
      const actual = result.state?.workspace?.history.at(-1);
      retestComparison = actual?.kind === "run" ? {
        caseId: previousTask.id, label: lastRun.label,
        before: lastRun.value, after: actual.value,
      } : undefined;
    } else if (result.ok && ["run", "inspect", "edit", "undo", "start", "release"].includes(command.type)) {
      retestComparison = undefined;
    }
    const award = state === previous ? repairAwardFor(previous, result, body) : undefined;
    if (award?.seat === previous.you.seat && award.level === 1) recentRepair = award.id;
    else if (result.ok && ["start", "leave"].includes(command.type)) recentRepair = undefined;
    if (award && !reduced && !motionPreference.matches) {
      pendingRepairFlight = { points: award.points, credited: result.state };
    }
    lastAction = command.type;
    const focus =
      result.ok &&
      ["enter", "start", "release", "verify"].includes(command.type) &&
      (command.type !== "verify" || !result.state?.workspace);
    const restored = result.state
      ? render(result.state, {
          forceWork: result.ok && command.type !== "move",
          focus,
        })
      : null;
    const cue = { run: "run", edit: "change", undo: "undo" }[command.type];
    if (result.ok && cue) audio.cue(cue);
    if (award && !restored) audio.cue("repaired");
    if (command.type === "verify" && !result.ok && !restored) {
      if (
        result.state?.workspace?.history.length > wasHistoryLength &&
        result.state.workspace.history.at(-1)?.kind === "verify"
      )
        audio.cue("failed");
    }
    if (command.type === "verify" && result.ok && !result.state?.workspace)
      window.scrollTo({ top: 0, behavior: "instant" });
    if (award) showRepairAward(award);
    else showStatus(command.type === "verify" && result.ok ? "" : result.message, !result.ok);
    if (command.type === "verify" && !result.ok)
      document.querySelector(".verify-feedback")?.scrollIntoView({block: "nearest", behavior: "instant"});
  } catch {
    settleRepairFlight();
    $("connection").textContent = reconnecting;
    showStatus(connectionLost, true);
  } finally {
    lastAction = undefined;
    busy = false;
  }
}

async function sync() {
  if (!token || busy || requestingState) return;
  requestingState = true;
  try {
    const result = await request("./api/state");
    if (result.ok && result.state && !busy) {
      const wasOffline = $("connection").textContent === reconnecting;
      render(result.state);
      if (wasOffline) showStatus("Reconnected.");
    } else if (!result.ok && !state) {
      token = undefined;
      $("join-error").textContent =
        "Your saved seat is unavailable. Enter a room code to join.";
    }
  } catch {
    if (state) {
      $("connection").textContent = reconnecting;
      updateBenchFeedback();
    }
  } finally {
    requestingState = false;
  }
}

$("join-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  audio.resume();
  if (busy) return;
  busy = true;
  const form = new FormData(event.currentTarget);
  room = String(form.get("room")).trim().toUpperCase();
  const name = String(form.get("name")).trim();
  try {
    const result = await request("./api/join", "POST", { room, name });
    if (!result.ok) {
      $("join-error").textContent = result.message;
      return;
    }
    token = result.token;
    save(sessionKey, { room, token });
    render(result.state, { forceWork: true });
    $("door").focus({ preventScroll: true });
  } catch {
    $("join-error").textContent =
      "The city host did not reply. Try again in a moment.";
  } finally {
    busy = false;
  }
});

$("recover-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  audio.resume();
  if (busy) return;
  busy = true;
  const form = new FormData(event.currentTarget);
  room = String(form.get("room")).trim().toUpperCase();
  token = String(form.get("recovery")).trim().toLowerCase();
  try {
    const result = await request("./api/state");
    if (!result.ok || result.state.room !== room) {
      $("join-error").textContent =
        "That recovery code could not open a seat in this room.";
      token = undefined;
      return;
    }
    save(sessionKey, { room, token });
    render(result.state, { forceWork: true });
    $("work-title").focus({ preventScroll: true });
  } catch {
    token = undefined;
    $("join-error").textContent =
      "The city host did not reply. Try again in a moment.";
  } finally {
    busy = false;
  }
});

$("export-seat").addEventListener("click", () => {
  const field = $("recovery-code");
  $("private-seat").hidden = !$("private-seat").hidden;
  $("export-seat").textContent = $("private-seat").hidden
    ? "Show recovery code"
    : "Hide recovery code";
  field.value = $("private-seat").hidden ? "" : token || "";
  if (field.value) {
    field.focus();
    field.select();
  }
});

$("game").addEventListener("click", (event) => {
  const selected = event.target.closest("button");
  if (!selected) return;
  if (selected.dataset.setting !== undefined) {
    benchControl = selected.dataset.setting;
    document.querySelector(".panel-content").innerHTML = benchPanelBody(state.workspace);
    document.querySelector(".panel-content").scrollTop = 0;
    document.querySelector("[data-setting-back]")?.focus({preventScroll:true});
    return;
  }
  if (selected.hasAttribute("data-setting-back")) {
    const previous = benchControl;
    benchControl = undefined;
    document.querySelector(".panel-content").innerHTML = benchPanelBody(state.workspace);
    const target = [...document.querySelectorAll("[data-setting]")].find((el) => el.dataset.setting === previous);
    const panel = document.querySelector(".panel-content");
    if (target) { panel.scrollTop = Math.max(0, target.offsetTop - panel.offsetTop - 52); target.focus({preventScroll:true}); }
    return;
  }
  if (selected.dataset.settingChoice !== undefined) {
    const control = state.workspace.controls.find((item) => item.id === benchControl);
    const choice = control?.choices[Number(selected.dataset.settingChoice)];
    if (choice && !Object.is(choice.value, state.workspace.settings[control.id])) {
      audio.resume();
      send({type:"edit", controlId:control.id, value:choice.value});
    }
    return;
  }
  if (selected.dataset.benchPanel) {
    const previous = benchPanel;
    benchPanel = selected.dataset.benchPanel;
    benchControl = undefined;
    document.querySelector(".panel-content").innerHTML = benchPanelBody(state.workspace);
    document.querySelector(".panel-content").scrollTop = 0;
    const focusPanel = benchPanel === "menu" ? previous : "menu";
    document.querySelector(`[data-bench-panel="${focusPanel}"]`)?.focus({preventScroll:true});
    return;
  }
  if (selected.hasAttribute("data-porch-switch")) { porchSwitchOn = !porchSwitchOn; $("game").dataset.transition = ""; renderWork(); document.querySelector("[data-porch-switch]")?.focus({preventScroll:true}); return; }
  if (selected.hasAttribute("data-ring")) { porchRings++; audio.resume(); audio.cue("run"); $("game").dataset.transition = ""; renderWork(); document.querySelector("[data-ring]")?.focus({preventScroll:true}); return; }
  if (selected.dataset.room !== undefined) { settleRepairFlight(); recentRepair = undefined; roomView = Number(selected.dataset.room); $("game").dataset.transition = "enter"; renderWork(); document.querySelector(`[data-room="${roomView}"]`)?.focus({preventScroll:true}); return; }
  audio.resume();
  if (selected.dataset.intent) send(JSON.parse(selected.dataset.intent));
  if (selected.id === "door") openDoor();
  if (selected.id === "ferry") {
    const endpoint = activeCrossing();
    if (endpoint) send({ type: "travel", x: endpoint[0], y: endpoint[1] });
  }
  if (selected.id === "zoom") {
    zoom = !zoom;
    render(state);
  }
});
$("game").addEventListener("change", (event) => {
  if (event.target.dataset.control) {
    audio.resume();
    send({
      type: "edit",
      controlId: event.target.dataset.control,
      value: JSON.parse(event.target.value),
    });
  }
});

for (const direction of document.querySelectorAll("[data-dir]")) {
  let repeat;
  const go = () => move(...direction.dataset.dir.split(",").map(Number));
  direction.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    audio.resume();
    event.preventDefault();
    direction.setPointerCapture(event.pointerId);
    go();
    repeat = setInterval(go, 185);
  });
  const stop = () => {
    clearInterval(repeat);
    repeat = undefined;
  };
  direction.addEventListener("pointerup", stop);
  direction.addEventListener("pointercancel", stop);
  direction.addEventListener("lostpointercapture", stop);
  direction.addEventListener("click", (event) => {
    if (event.detail === 0) go();
  });
}

document.addEventListener("keydown", (event) => {
  if (
    !state ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.target.closest("input,textarea,select,summary")
  )
    return;
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (travelDirections[key] && !state.you.siteId) {
    event.preventDefault();
    audio.resume();
    move(...travelDirections[key]);
  }
  if (key === "Enter" && !event.repeat && !event.target.closest("button,a")) {
    event.preventDefault();
    audio.resume();
    openDoor();
  }
  if (key === "Escape" && state.you.siteId) {
    event.preventDefault();
    audio.resume();
    openDoor();
  }
});

for (const name of ["music", "effects"]) {
  $(name).checked = audio.preferences[name];
  $(name).addEventListener("change", () => {
    audio.configure({ [name]: $(name).checked });
    audio.resume();
  });
}
$("motion").checked = reduced;
$("motion").addEventListener("change", () => {
  reduced = $("motion").checked;
  settleRepairFlight();
  save("learnmon-city-motion", reduced);
  if (state) render(state);
});
motionPreference.addEventListener("change", settleRepairFlight);

makeWorld($("welcome-canvas")).render({
  map: {
    ...previewTopology,
    passages: previewTopology.passages.map((passage) => ({
      ...passage,
      open: true,
    })),
  },
  sites: previewSites.map((site) => ({ ...site, restored: true })),
});
$("join-form").elements.room.value = roomParam || saved.room || "";
$("recover-form").elements.room.value = roomParam || saved.room || "";
if (saved.token && (!roomParam || roomParam === saved.room)) {
  token = saved.token;
  room = saved.room;
  sync();
}
setInterval(sync, 800);
setInterval(() => {
  const clock = $("claim-clock");
  if (!clock) return;
  const claim = claimCountdown(clock.dataset.expires);
  if (clock.textContent !== claim.label) clock.textContent = claim.label;
  clock.classList.toggle("near-expiry", claim.expiresSoon);
}, 500);
