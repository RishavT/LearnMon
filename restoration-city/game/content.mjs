const input = (id, label, value) => ({ id, label, value });
const view = (id, label) => ({ id, label });
const control = (id, label, initial, options) => ({
  id, label, initial,
  choices: options.map(([value, label]) => ({ value, label })),
});
const check = (label, input, expected) => ({ label, input, expected });
const word = (active) => active ? "Active" : "Inactive";

const evidence = (label, candidates, current = false) => ({
  label, current,
  alternatives: candidates.flatMap(([inputId, viewId]) => viewId ? [{ inputId }, { inputId, viewId }] : [{ inputId }]),
});

function switchSignal(subject, activeInput = "present") {
  return {
    symptom: `The ${subject} activates when the sensor should be clear.`,
    promise: `Activate only when the sensor reports ${activeInput} and the manual switch is on.`,
    inputs: [
      input("clear", "Clear, switch on", [false, true]),
      input("present", `${activeInput}, switch on`, [true, true]),
      input("disabled", `${activeInput}, switch off`, [true, false]),
    ],
    views: [view("sensor", "Raw sensor"), view("controller", "Controller signal"), view("switch", "Manual switch")],
    controls: [
      control("polarity", "Sensor polarity", "inverted", [["normal", "Normal"], ["inverted", "Inverted"]]),
      control("manual", "Manual switch", "follow", [["follow", "Follow switch"], ["bypass", "Bypass switch"]]),
    ],
    simulate(settings, [present, enabled]) {
      const sensed = settings.polarity === "normal" ? present : !present;
      return {
        output: word(sensed && (enabled || settings.manual === "bypass")),
        trace: { sensor: present ? activeInput : "clear", controller: word(sensed), switch: enabled ? "On" : "Off" },
      };
    },
    checks: [
      check("Clear with switch on", [false, true], "Inactive"),
      check("Detected with switch on", [true, true], "Active"),
      check("Detected with switch off", [true, false], "Inactive"),
    ],
  };
}

function threshold(noun, limit, unit, faults = 2) {
  const describe = (value) => value === null ? "Unreadable reading" : `${value} ${unit}`;
  return {
    symptom: `The ${noun} runs below its set point.`,
    promise: `Activate at ${limit} ${unit} or higher. Stay inactive when the reading is unreadable.`,
    inputs: [
      input("below", describe(limit - 2), limit - 2),
      input("edge", describe(limit), limit),
      input("above", describe(limit + 2), limit + 2),
      input("invalid", describe(null), null),
    ],
    views: [view("raw", "Incoming reading"), view("comparison", "Threshold comparison"), view("invalid", "Unreadable-input path")],
    evidence: [
      evidence("Observe the switch point at its exact boundary", [["edge", "comparison"]]),
      ...(faults === 1 ? [] : [evidence("Find the response to an unreadable signal", [["invalid", "invalid"]])]),
    ],
    controls: [
      control("compare", "Compare", "below", [["below", `Below ${limit}`], ["over", `Above ${limit}`], ["min", `${limit} or higher`]]),
      control("invalid", "Unreadable input", faults === 1 ? "stop" : "start", [["stop", "Stay inactive"], ["start", "Activate"]]),
    ],
    simulate(settings, value) {
      const active = value === null ? settings.invalid === "start"
        : settings.compare === "below" ? value < limit
        : settings.compare === "over" ? value > limit : value >= limit;
      return {
        output: word(active),
        trace: {
          raw: describe(value),
          comparison: value === null ? "Comparison skipped" : `Reading ${value}, set point ${limit} → ${word(active)}`,
          invalid: word(settings.invalid === "start"),
        },
      };
    },
    checks: [
      check("Reading below set point", limit - 1, "Inactive"),
      check("Reading at set point", limit, "Active"),
      check("Reading above set point", limit + 1, "Active"),
      check("Unreadable reading", null, "Inactive"),
    ],
  };
}

function route(source, backup) {
  const describe = (value) => value === "offline" ? "Primary offline" :
    value === "invalid" ? "Unreadable request" : "Primary available";
  return {
    symptom: `With ${source} down, valid requests vanish before reaching ${backup}.`,
    promise: `Send valid requests to ${source} when available and to ${backup} during an outage. Reject unreadable requests.`,
    inputs: ["online", "offline", "invalid"].map((value) => input(value, describe(value), value)),
    views: [view("status", "Incoming request"), view("normal", "Primary connection"), view("fallback", "Fallback connection"), view("gate", "Input guard")],
    evidence: [
      evidence("Follow a readable request when the primary link is down", [["offline", "fallback"]]),
      evidence("Observe where an unreadable request goes", [["invalid", "gate"]]),
    ],
    controls: [
      control("primary", "Normal destination", "primary", [["primary", source], ["backup", backup]]),
      control("fallback", "Outage destination", "drop", [["drop", "Drop"], ["backup", backup], ["primary", source]]),
      control("guard", "Unreadable request", "send", [["send", "Send anyway"], ["reject", "Reject"]]),
    ],
    simulate(settings, value) {
      const destination = value === "offline" ? settings.fallback : settings.primary;
      const output = value === "invalid" && settings.guard === "reject" ? "Rejected"
        : destination === "drop" ? "Dropped" : destination === "backup" ? backup
        : value === "offline" ? `${source} unavailable` : source;
      return {
        output,
        trace: {
          status: describe(value), normal: settings.primary === "backup" ? backup : source,
          fallback: settings.fallback === "backup" ? backup : settings.fallback === "primary" ? source : "Unconnected",
          gate: settings.guard === "reject" ? "Checks readability" : "Passes every request",
        },
      };
    },
    checks: [
      check("Normal request", "online", source),
      check("Outage request", "offline", backup),
      check("Unreadable request", "invalid", "Rejected"),
    ],
  };
}

function count(noun, faults = 2, thirdFault = false) {
  return {
    symptom: `The ${noun} records an empty input and ignores an occupied one.`,
    promise: "Count a readable occupied input once per record. Empty or unreadable inputs add nothing.",
    inputs: [
      input("empty", "Empty", [false, false]),
      input("new", "Occupied, new record", [true, false]),
      input("retry", "Occupied, existing record", [true, true]),
      input("unreadable", "Unreadable sensor", [null, false]),
    ],
    views: [view("raw", "Presence sensor"), view("reading", "Normalized presence"), view("register", "Record register")],
    evidence: [
      evidence("Compare sensor presence with a new record or an empty slot", [["new", "reading"], ["empty", "reading"]]),
      ...(faults === 1 ? [] : [evidence("Check a request already in the register", [["retry", "register"]])]),
      ...(thirdFault ? [evidence("Check an unreadable presence sensor", [["unreadable", "reading"]])] : []),
    ],
    controls: [
      control("polarity", "Sensor polarity", "inverted", [["normal", "Normal"], ["inverted", "Inverted"]]),
      control("repeat", "Existing record", faults === 1 ? "reuse" : "add", [["reuse", "Reuse"], ["add", "Add again"]]),
      control("unknown", "Unreadable sensor", thirdFault ? "send" : "stop", [["send", "Treat as occupied"], ["stop", "Ignore"]]),
    ],
    simulate(settings, [raw, seen]) {
      const presence = raw === null ? settings.unknown === "send" : settings.polarity === "normal" ? raw : !raw;
      const added = presence && (settings.repeat === "add" || !seen) ? 1 : 0;
      return {
        output: added,
        trace: {
          raw: raw === null ? "Unreadable" : raw ? "Occupied" : "Empty",
          reading: presence ? "Occupied" : "Empty",
          register: seen ? "Record already stored" : "No existing record",
        },
      };
    },
    checks: [
      check("Fresh empty input", [false, false], 0),
      check("Fresh occupied input", [true, false], 1),
      check("Previously recorded input", [true, true], 0),
      check("Unreadable sensor", [null, false], 0),
    ],
  };
}

function clock(noun, offset, layered = false) {
  const format = (hour) => `${String(hour).padStart(2, "0")}:00`;
  return {
    symptom: `The ${noun} shows the wrong local time.`,
    promise: `Apply the local correction of ${offset >= 0 ? "+" : ""}${offset} hour(s) and keep times on the 00–23 clock. Report unreadable timestamps.`,
    inputs: [
      input("day", "Source 12:00", 12),
      input("low", "Source 00:00", 0),
      input("high", "Source 23:00", 23),
      input("bad", "Unreadable timestamp", null),
    ],
    views: [view("raw", "Source timestamp"), view("time", "Converted timestamp"), view("boundary", "Clock guard")],
    evidence: [
      evidence("Follow a readable midday timestamp through the conversion", [["day", "time"]]),
      ...(layered ? [
        evidence("Check the converted timestamp at the clock boundary in this configuration", [[offset > 0 ? "high" : "low"]], true),
        evidence("Check what happens when a timestamp is unreadable", [["bad", "time"]]),
      ] : []),
    ],
    controls: [
      control("offset", "Local correction", 0, [[0, "No offset"], [offset, `Shift ${offset} hour(s)`], [-offset, `Shift ${-offset} hour(s)`]]),
      control("roll", "Midnight boundary", layered ? "raw" : "wrap", [["raw", "Use raw hour"], ["wrap", "Wrap to 00–23"]]),
      control("invalid", "Unreadable timestamp", layered ? "zero" : "reject", [["zero", "Substitute 00:00"], ["reject", "Report unreadable"]]),
    ],
    simulate(settings, value) {
      const converted = value === null ? null : value + settings.offset;
      const output = converted === null ? settings.invalid === "zero" ? "00:00" : "Unreadable"
        : format(settings.roll === "wrap" ? (converted + 24) % 24 : converted);
      return {
        output,
        trace: { raw: value === null ? "Unreadable" : format(value),
          time: converted === null ? "No conversion" : format(converted), boundary: settings.roll === "wrap" ? "24-hour wrap" : "Raw arithmetic" },
      };
    },
    checks: [
      check("Late morning", 11, format(11 + offset)),
      check("Midnight", 0, format((24 + offset) % 24)),
      check("End of day", 23, format((47 + offset) % 24)),
      check("Unreadable timestamp", null, "Unreadable"),
    ],
  };
}

function calibrate(noun, factor, correction, capacity, faultCount = 2) {
  const describe = (value) => value === null ? "Unreadable signal" : `Raw reading ${value}`;
  return {
    symptom: `The ${noun} disagrees with reference readings and may exceed its safe display range.`,
    promise: `When the raw reader shows 2 or 4, the reference reads ${2 * factor + correction} or ${4 * factor + correction}. Match the reference, keep the display between 0 and ${capacity}, and report unreadable input.`,
    inputs: [
      input("low", describe(2), 2), input("mid", describe(4), 4),
      input("above", describe(capacity), capacity), input("bad", describe(null), null),
    ],
    views: [view("sensor", "Raw sensor value"), view("calibration", "After calibration"), view("limit", "After range check")],
    evidence: [
      evidence("Compare a known signal to the calibration reference", [["low", "calibration"]]),
      ...(faultCount >= 2 ? [evidence("Check a second known signal against the reference", [["mid", "calibration"]])] : []),
      ...(faultCount >= 3 ? [evidence("Check what remains after the range limit", [["above", "limit"]])] : []),
      ...(faultCount >= 4 ? [evidence("Check how the display reports an unreadable signal", [["bad", "limit"]])] : []),
    ],
    controls: [
      control("factor", "Conversion factor", 1, [[1, "1"], [factor, String(factor)], [factor + 1, String(factor + 1)]]),
      control("correction", "Zero correction", faultCount >= 2 ? 0 : correction, [[0, "0"], [correction, String(correction)], [-correction, String(-correction)]]),
      control("range", "Output range", faultCount >= 3 ? "raw" : "safe", [["raw", "No bounds"], ["safe", `0–${capacity}`]]),
      control("invalid", "Unreadable signal", faultCount >= 4 ? "zero" : "report", [["zero", "Substitute 0"], ["report", "Report unreadable"]]),
    ],
    simulate(settings, value) {
      const converted = value === null ? null : value * settings.factor + settings.correction;
      const output = converted === null ? settings.invalid === "zero" ? 0 : "Unreadable"
        : settings.range === "safe" ? Math.min(capacity, Math.max(0, converted)) : converted;
      return {
        output,
        trace: { sensor: describe(value), calibration: converted ?? "Unavailable", limit: output },
      };
    },
    checks: [
      check("Small known signal", 2, Math.min(capacity, Math.max(0, 2 * factor + correction))),
      check("Mid-range signal", 5, Math.min(capacity, Math.max(0, 5 * factor + correction))),
      check("Signal above range", capacity + 1, capacity),
      check("Unreadable signal", null, "Unreadable"),
    ],
  };
}

function schedule(noun, lead) {
  return {
    symptom: `The ${noun} opens early and a repeated credential may add another record.`,
    promise: `Open at ${lead} minutes to start or later for a valid credential. Add one record for a new credential, and reuse it on repeat.`,
    inputs: [
      input("early", `New credential, ${lead + 1} min early`, [lead + 1, true, false]),
      input("ready", `New credential, ${lead} min early`, [lead, true, false]),
      input("repeat", "Same credential, 0 min early", [0, true, true]),
      input("invalid", "Invalid credential, 0 min early", [0, false, false]),
    ],
    views: [view("clock", "Readiness comparison"), view("registry", "Credential register"), view("guard", "Credential check")],
    evidence: [
      evidence("Observe what happens before the gate should open", [["early", "clock"]]),
      evidence("Observe a valid credential already in the register under the current rule", [["repeat"]], true),
    ],
    controls: [
      control("timing", "Readiness rule", "early", [["early", "Include early arrivals"], ["boundary", "Include release boundary"], ["after", "Strictly after boundary"]]),
      control("repeat", "Existing credential", "add", [["add", "Add another entry"], ["reuse", "Reuse entry"]]),
      control("auth", "Invalid credential", "reject", [["allow", "Allow"], ["reject", "Reject"]]),
    ],
    simulate(settings, [minutes, valid, seen]) {
      const ready = settings.timing === "early" || (settings.timing === "boundary" ? minutes <= lead : minutes < lead);
      const open = ready && (valid || settings.auth === "allow");
      const count = open && (!seen || settings.repeat === "add") ? 1 : 0;
      return {
        output: `${open ? "Open" : "Closed"} · new records ${count}`,
        trace: {
          clock: `${minutes} minutes before start · ${ready ? "Ready" : "Too early"}`,
          registry: seen ? "Existing matching credential" : "No matching credential",
          guard: valid ? "Valid" : settings.auth === "reject" ? "Rejected" : "Passed without validation",
        },
      };
    },
    checks: [
      check("Early valid credential", [lead + 2, true, false], "Closed · new records 0"),
      check("Valid at release boundary", [lead, true, false], "Open · new records 1"),
      check("Repeated valid credential", [0, true, true], "Open · new records 0"),
      check("Invalid credential", [0, false, false], "Closed · new records 0"),
    ],
  };
}

function dispatch(noun, faults = 3) {
  const fixtures = {
    normal: [["K", 2, true], ["M", 1, true]],
    tie: [["R", 2, true], ["Z", 1, true], ["A", 1, true]],
    retry: [["C", 2, true], ["C", 2, true], ["D", 1, true]],
    invalid: [["X", 0, false], ["Q", 2, true]],
  };
  const describe = (rows) => rows.map(([id, priority, valid]) => `${id}/${priority}${valid ? "" : " (invalid)"}`).join(", ");
  return {
    symptom: `The ${noun} sends requests out of priority order.`,
    promise: "Discard invalid entries, keep each ID only once, and serve lowest priority number first. Preserve arrival order on ties.",
    inputs: Object.entries(fixtures).map(([id, rows]) => input(id, describe(rows), rows)),
    views: [view("incoming", "Arrival order"), view("accepted", "After validation"), view("unique", "After duplicate check"), view("dispatch", "Dispatch order")],
    evidence: [
      evidence("Observe how dispatch handles requests out of priority order", [["normal", "dispatch"], ["tie", "dispatch"]]),
      ...(faults >= 2 ? [evidence("Check the dispatch list after a repeated request", [["retry", "unique"]])] : []),
      ...(faults >= 3 ? [evidence("Check the dispatch list after an invalid request under the current rules", [["invalid"]], true)] : []),
    ],
    controls: [
      control("valid", "Invalid entry", faults >= 3 ? "keep" : "drop", [["keep", "Keep"], ["drop", "Discard"]]),
      control("repeat", "Repeat ID", faults >= 2 ? "add" : "first", [["add", "Keep all copies"], ["first", "Keep first entry"]]),
      control("sort", "Dispatch order", "arrival", [["arrival", "Arrival only"], ["stable", "Priority, then arrival"], ["alphabetic", "Priority, then ID"]]),
    ],
    simulate(settings, rows) {
      const accepted = settings.valid === "drop" ? rows.filter(([, , valid]) => valid) : rows;
      const unique = settings.repeat === "first" ? accepted.filter(([id], index) => accepted.findIndex(([item]) => item === id) === index) : accepted;
      const ordered = [...unique];
      if (settings.sort !== "arrival") {
        ordered.sort(([a, x], [b, y]) => x - y || (settings.sort === "alphabetic" ? a.localeCompare(b) : 0));
      }
      const ids = (list) => list.map(([id]) => id).join(" → ") || "None";
      return {
        output: ids(ordered),
        trace: { incoming: describe(rows), accepted: ids(accepted), unique: ids(unique), dispatch: ids(ordered) },
      };
    },
    checks: [
      check("Priority differs from arrival", [["R", 4, true], ["Y", 0, true]], "Y → R"),
      check("Equal priority keeps arrival", fixtures.tie, "Z → A → R"),
      check("A repeated entry appears once", fixtures.retry, "D → C"),
      check("Invalid entry excluded", fixtures.invalid, "Q"),
    ],
  };
}

function reserve(noun, safe, maximum, faults = 3) {
  return {
    symptom: `The ${noun} starts a reserve cycle at the wrong reading.`,
    promise: `Use main supply at ${safe}–${maximum} inclusive. Use reserve for any other readable value, but stop if reserve is unavailable or the reading cannot be read.`,
    inputs: [
      input("low", "Low, reserve available", [safe - 1, true]),
      input("edge", "At minimum, reserve available", [safe, true]),
      input("high", "Above maximum, reserve available", [maximum + 1, true]),
      input("outage", "Low, reserve unavailable", [safe - 1, false]),
      input("bad", "Unreadable, reserve available", [null, true]),
    ],
    views: [view("reading", "Incoming gauge"), view("range", "Main supply decision"), view("reserve", "Reserve availability"), view("output", "Final supply")],
    evidence: [
      evidence("Observe the main supply decision at its boundary", [["edge", "range"]]),
      ...(faults > 1 ? [evidence("Run an out-of-range reading with no reserve under the current settings", [["outage"]], true)] : []),
      ...(faults > 2 ? [evidence("Check what an unreadable signal does to supply", [["bad", "output"]])] : []),
    ],
    controls: [
      control("range", "Main supply limits", "low", [["low", `Below ${safe}`], ["valid", `${safe}–${maximum} inclusive`], ["strict", `Strictly within ${safe}–${maximum}`]]),
      control("reserve", "Reserve unavailable", faults > 1 ? "force" : "stop", [["force", "Force reserve"], ["stop", "Stop"]]),
      control("invalid", "Unreadable reading", faults > 2 ? "reserve" : "stop", [["reserve", "Try reserve"], ["stop", "Stop"]]),
    ],
    simulate(settings, [reading, available]) {
      const main = reading !== null && (settings.range === "low" ? reading < safe
        : settings.range === "strict" ? reading > safe && reading < maximum
        : reading >= safe && reading <= maximum);
      const stop = reading === null && settings.invalid === "stop";
      const result = stop ? "Stopped" : main ? "Main" : available ? "Reserve" : settings.reserve === "force" ? "Reserve unavailable" : "Stopped";
      return {
        output: result,
        trace: { reading: reading ?? "Unreadable", range: main ? "Main eligible" : "Main ineligible", reserve: available ? "Ready" : "Unavailable", output: result },
      };
    },
    checks: [
      check("At lower bound", [safe, true], "Main"),
      check("At upper bound", [maximum, true], "Main"),
      check("Out of range, reserve ready", [maximum + 2, true], "Reserve"),
      check("Out of range, reserve offline", [safe - 2, false], "Stopped"),
      check("Unreadable reading", [null, true], "Stopped"),
    ],
  };
}

function normalize(noun, allowed, layered = true) {
  return {
    symptom: `The ${noun} rejects supported codes when readers add spaces or lowercase letters.`,
    promise: `Trim spaces and use uppercase before accepting only codes in the ${allowed.join(", ")} register.`,
    inputs: [
      input("plain", allowed[0], allowed[0]),
      input("lower", allowed[1].toLowerCase(), allowed[1].toLowerCase()),
      input("spaces", JSON.stringify(` ${allowed[0]} `), ` ${allowed[0]} `),
      input("unknown", "Unknown code", "ZZ"),
    ],
    views: [view("raw", "Incoming code"), view("normal", "Normalized code"), view("register", "Register lookup")],
    evidence: [
      evidence("Compare an incoming code containing an outer space with its register lookup", [["spaces", "normal"]]),
      ...(layered ? [evidence("Check the lookup for a lowercase registered code", [["lower", "register"]])] : []),
    ],
    controls: [
      control("space", "Outer whitespace", "keep", [["keep", "Keep"], ["trim", "Trim"]]),
      control("letter", "Letter case", layered ? "keep" : "upper", [["keep", "Keep"], ["upper", "Uppercase"]]),
      control("unknown", "Unknown codes", "reject", [["reject", "Reject"], ["allow", "Pass through"]]),
    ],
    simulate(settings, raw) {
      let code = settings.space === "trim" ? raw.trim() : raw;
      if (settings.letter === "upper") code = code.toUpperCase();
      const exists = allowed.includes(code);
      return {
        output: exists || settings.unknown === "allow" ? `Accepted ${code}` : "Rejected",
        trace: { raw: JSON.stringify(raw), normal: JSON.stringify(code), register: exists ? "Listed" : "Missing" },
      };
    },
    checks: [
      check("Existing code with leading and trailing spaces", `  ${allowed[1]} `, `Accepted ${allowed[1]}`),
      check("Existing lowercase code", allowed[0].toLowerCase(), `Accepted ${allowed[0]}`),
      check("Unknown code", " zz ", "Rejected"),
    ],
  };
}

function gridTransfer() {
  const format = (feed, events) => `${feed} · new transfers ${events}`;
  const range = [18, 26];
  const fixtures = [
    ["normal", "24 V on main, reserve on", [24, true, false]],
    ["boundary", "18 V on main, reserve on", [18, true, false]],
    ["low", "14 V on main, reserve on", [14, true, false]],
    ["surge", "29 V on main, reserve on", [29, true, false]],
    ["repeat", "14 V again, same transfer ID", [14, true, true]],
    ["offline", "14 V on main, reserve offline", [14, false, false]],
    ["blind", "Unreadable main, reserve on", [null, true, false]],
  ];
  return {
    symptom: "The grid drops safe main readings and can attempt to switch into a dead reserve. A retry can write a second transfer record.",
    promise: "Use main at 18–26 V inclusive. When a readable main is out of range, use a working reserve and log its transfer once. Isolate both feeds if the main reading is missing or neither feed is safe.",
    inputs: fixtures.map(([id, label, value]) => input(id, label, value)),
    views: [
      view("input", "Main voltage"), view("main", "Main eligibility"), view("reserve", "Reserve contact"),
      view("fallback", "Fallback decision"), view("registry", "Transfer log"),
    ],
    evidence: [
      evidence("Read the output at the lower main boundary", [["boundary", "main"]]),
      evidence("Observe where a surge is routed", [["surge", "fallback"]]),
      evidence("Run an out-of-range reading with reserve offline under the current settings", [["offline"]], true),
      evidence("Check the unreadable main case with a working reserve", [["blind", "fallback"]]),
      evidence("Run an already logged transfer under the current settings", [["repeat"]], true),
    ],
    controls: [
      control("minimum", "Lower main limit", 20, [[16, "16 V"], [18, "18 V"], [20, "20 V"]]),
      control("maximum", "Upper main limit", 30, [[24, "24 V"], [26, "26 V"], [30, "30 V"]]),
      control("contact", "Reserve contact rule", "ignore", [["ignore", "Ignore reserve status"], ["check", "Check reserve status"]]),
      control("unknown", "Unreadable main voltage", "reserve", [["reserve", "Try reserve"], ["isolate", "Isolate feeds"]]),
      control("retry", "Transfer ID on repeat", "duplicate", [["duplicate", "Append another record"], ["reuse", "Reuse record"]]),
    ],
    simulate(settings, [voltage, reserveOn, seenId]) {
      const main = voltage !== null && voltage >= settings.minimum && voltage <= settings.maximum;
      const reserveAllowed = voltage !== null || settings.unknown === "reserve";
      const backup = !main && reserveAllowed && (reserveOn || settings.contact === "ignore");
      const feed = main ? "Main" : backup ? reserveOn ? "Reserve" : "Dead reserve" : "Isolated";
      const records = backup && (!seenId || settings.retry === "duplicate") ? 1 : 0;
      return {
        output: format(feed, records),
        trace: {
          input: voltage === null ? "Unreadable" : `${voltage} V`,
          main: `${settings.minimum}–${settings.maximum} V · ${main ? "Eligible" : "Ineligible"}`,
          reserve: reserveOn ? "Contact closed · ready" : "Contact open · offline",
          fallback: reserveAllowed ? feed : "Blocked by unreadable main",
          registry: seenId ? `Known transfer ID · new records ${records}` : `New transfer ID · new records ${records}`,
        },
      };
    },
    checks: [
      check("Lower main limit stays connected", [range[0], true, false], format("Main", 0)),
      check("Just below needs reserve", [range[0] - 1, true, false], format("Reserve", 1)),
      check("Upper main limit stays connected", [range[1], false, false], format("Main", 0)),
      check("Just above needs reserve", [range[1] + 1, true, false], format("Reserve", 1)),
      check("Retry reuses the transfer record", [14, true, true], format("Reserve", 0)),
      check("Low main and dead reserve isolate", [14, false, false], format("Isolated", 0)),
      check("Unreadable main isolates feeds", [null, true, false], format("Isolated", 0)),
    ],
  };
}

function occurrence(siteId, key, title, level, points, model, effect, extra = {}) {
  return { id: `${siteId}-${key}`, siteId, title, level, points, ...model, effect, prerequisites: [], ...extra };
}

const seats = [
  ["nw", "Porch", "Kitchen", "Workshop", 5, 2],
  ["ne", "Hall", "Laundry", "Studio", 6, -2],
  ["se", "Entry", "Pantry", "Study", 7, 3],
  ["sw", "Mudroom", "Utility", "Den", 8, -3],
];

function homeCases([seat, roomA, roomB, roomC, limit, offset]) {
  const site = `home-${seat}`;
  const record = (id, title, level, model, effect, requirements = []) =>
    occurrence(site, id, title, level, level, model, effect, {
      seat, prerequisites: requirements.map((requirement) => `${site}-${requirement}`),
    });
  const arrivalChime = {
    ...count("chime counter", 1),
    promise: "Occupied means a visitor is here. Count each visit once. An existing record, an empty reading or an unreadable reading adds nothing.",
  };
  return [
    record("light", `${roomA} light`, 1, switchSignal("light", "dark"), `The ${roomA.toLowerCase()} light follows its switch and sensor.`),
    record("chime", `${roomA} chime`, 1, arrivalChime, "The arrival chime counts one arrival."),
    record("fan", `${roomB} fan`, 1, threshold("fan", limit, "°C", 1), "The fan runs at its set point."),
    record("gauge", `${roomB} gauge`, 1, calibrate("gauge", 2, -1, 30, 1), "The gauge matches its reference reading."),
    record("clock", `${roomC} clock`, 1, clock("clock", offset), "The clock reads local time."),
    record("reader", `${roomC} reader`, 1, normalize("reader", ["IN", "OUT"], false), "The reader recognizes the two household codes."),
    record("entry-system", `${roomA} door system`, 2, schedule("door", 2), "The door opens on time and records one arrival.", ["light", "chime"]),
    record("air-system", `${roomB} air system`, 2, threshold("air controller", limit + 2, "°C"), "The room adjusts ventilation and handles missing readings.", ["fan", "gauge"]),
    record("message-system", `${roomC} message system`, 2, route("Room terminal", "Hall terminal"), "The room can receive messages during a terminal outage.", ["clock", "reader"]),
    record("house", "Whole-house supply", 3, reserve("house supply switch", limit, limit + 5), "The house switches safely between mains and reserve.", ["entry-system", "air-system", "message-system"]),
  ];
}

const publicPlans = [
  ["bike-kiosk", [
    ["return", "Rented-bike return", count("return counter", 1), "The bike-return indicator now follows the cradle."],
    ["code", "Rental code reader", normalize("rental reader", ["DAY", "HOUR"]), "Pass holders can check out a bike."],
    ["charging", "Dock charging", threshold("charger", 5, "V"), "Dock charging reopens."],
  ]],
  ["flower-shop", [
    ["bucket", "Returned bucket", count("bucket counter", 1), "The bucket rack tracks returns."],
    ["cooler", "Bouquet cooler", threshold("cooler", 8, "°C"), "The display cooler holds temperature."],
    ["dispatch", "Pickup message fallback", route("Shop register", "Front display"), "Pickup messages reach the front display during an outage."],
  ]],
  ["parcel-locker", [
    ["tray", "Occupied compartment", count("compartment counter", 1), "Occupied compartments show an accurate count."],
    ["tags", "Locker-code reader", normalize("locker reader", ["BOX", "BAG"]), "The reader recognizes packing codes."],
    ["release", "Scheduled locker access", schedule("pickup hatch", 3), "The pickup hatch opens on schedule."],
  ]],
  ["cafe", [
    ["return", "Returned tray", count("tray counter", 1), "The café tracks tray returns."],
    ["urn", "Hot-water thermostat", threshold("heater cutoff", 85, "°C"), "The hot-water station reads its cutoff."],
    ["orders", "Order fallback", route("Counter printer", "Kitchen board"), "Orders reach the kitchen when the printer fails."],
  ]],
  ["pharmacy", [
    ["line", "Pickup line indicator", threshold("queue indicator", 5, "waiting orders"), "The pickup line indicator calls for help when needed."],
    ["label", "Prescription bin codes", normalize("bin reader", ["READY", "HOLD"]), "The bins recognize ready and held labels."],
    ["backlog", "Pickup dispatch", dispatch("pickup dispatcher", 2), "The pickup desk serves priority requests in order."],
  ]],
  ["greenhouse", [
    ["vent", "Vent controller", threshold("vent", 20, "°C"), "The vents respond to warm air and ignore missing readings."],
    ["gauge", "Water-feed gauge", calibrate("water gauge", 3, -2, 32, 2), "The feed gauge reports its calibrated value."],
    ["irrigation", "Irrigation fallback", reserve("irrigation relay", 5, 9, 2), "The greenhouse can switch to reserve water."],
  ]],
  ["kitchen", [
    ["fan", "Cooling fan", threshold("fan", 24, "°C"), "The cooling fan responds to temperature."],
    ["tray", "Supply tray records", count("tray inventory", 2, true), "The supply inventory no longer double-counts trays."],
    ["meals", "Meal dispatch", dispatch("meal dispatcher", 2), "The kitchen serves queued meals in priority order."],
  ]],
  ["library", [
    ["queue", "Returns-desk load", threshold("desk indicator", 5, "items"), "The returns desk can see when it needs another worker."],
    ["catalog", "Catalog terminal fallback", route("Catalog terminal", "Desk terminal"), "Readers can look up titles during an outage."],
    ["reservations", "Reservation list", dispatch("reservation list", 2), "The desk receives one stable reservation for each reader."],
  ]],
  ["school", [
    ["bell", "Bell schedule", clock("school bell", 2, true), "The bell sounds at local time."],
    ["doors", "Assembly access", schedule("assembly door", 5), "The assembly door opens when pupils are expected."],
    ["order", "Classroom supply queue", dispatch("classroom supply queue"), "Staff can see a clean, ordered supply list."],
    ["power", "Classroom reserve relay", reserve("classroom supply relay", 8, 12), "The classroom lighting can switch to reserve safely."],
  ]],
  ["ferry", [
    ["gate", "Boarding gate", schedule("boarding gate", 4), "The boarding gate takes one valid record at the right time."],
    ["timetable", "Midnight timetable", clock("ferry timetable", 1, true), "The timetable display handles midnight correctly."],
    ["reader", "Ticket-reader fallback", route("Main reader", "Dock reader"), "Ticket scans reach the dock reader if the main reader fails."],
    ["boat", "Boat dispatch queue", dispatch("boat dispatcher"), "The dispatcher orders crossing requests without duplicates."],
  ]],
  ["clinic", [
    ["code", "Check-in terminal codes", normalize("check-in reader", ["VISIT", "RETURN"]), "The clinic restores check-in at the lobby desk."],
    ["screen", "Waiting-room call screen", route("Hall display", "Desk display"), "Visitors can find their turn when the hall display fails."],
    ["queue", "Appointment dispatch", dispatch("appointment dispatcher"), "The appointment queue preserves arrival order within priorities."],
    ["reserve", "Supply cabinet relay", reserve("supply cabinet relay", 6, 11), "The supply cabinet has a working reserve feed."],
  ]],
  ["radio", [
    ["schedule", "Local broadcast clock", clock("broadcast clock", -3, true), "The station starts broadcasts at local time."],
    ["meter", "Transmission meter", calibrate("meter", 4, -2, 36, 3), "The meter shows a bounded calibrated signal."],
    ["router", "Program signal fallback", route("Studio feed", "Recorded feed"), "The station can substitute its recorded feed during an outage."],
    ["switch", "Relay reserve controller", reserve("broadcast relay", 9, 14), "The station keeps a valid signal on reserve."],
  ]],
  ["waterworks", [
    ["valve", "Intake threshold", threshold("intake valve", 16, "cm of head"), "The intake valve ignores an unreadable gauge."],
    ["meter", "Tank-level calibration", calibrate("tank-level gauge", 5, -3, 40, 3), "Tank levels match reference readings."],
    ["service", "Service-call queue", dispatch("service-call queue"), "Staff can see valid service calls once each."],
    ["reserve", "Reservoir fallback", reserve("reservoir relay", 14, 20), "The waterworks uses reserves safely when the main supply is out of range."],
  ]],
  ["train-depot", [
    ["clock", "Departure board clock", clock("departure board", 3, true), "Arrivals after midnight appear on the correct local clock."],
    ["gate", "Platform gate controller", schedule("platform gate", 6), "Passengers can pass through the gate on time."],
    ["dispatch", "Platform dispatch", dispatch("platform request dispatcher"), "Platform requests arrive in a stable order."],
    ["reserve", "Signal reserve system", reserve("signal supply relay", 11, 17), "The depot can switch the signal supply to reserve safely."],
  ]],
  ["storm-barrier", [
    ["sensor", "Flood gate threshold", threshold("flood gate trigger", 18, "cm"), "The barrier detects the threshold and flags an unreadable sensor safely."],
    ["gauge", "Tide gauge calibration", calibrate("tide gauge", 3, -4, 34, 3), "The tide gauge stays within the safe display range."],
    ["messages", "Warning monitor fallback", route("Barrier monitor", "Town display"), "The town display receives warnings during a monitor outage."],
    ["relay", "Reserve barrier supply", reserve("barrier supply", 10, 14), "The barrier can fall back to a working reserve supply."],
  ]],
  ["power-station", [
    ["relay", "Service cabinet sensor", switchSignal("cabinet warning", "cabinet open"), "The cabinet warning reacts to an open panel."],
    ["work", "Service request controller", dispatch("service request controller"), "Valid station requests are scheduled once each."],
    ["meter", "Distribution meter", calibrate("distribution meter", 6, -5, 44, 4), "The distribution meter reports safe calibrated readings."],
    ["grid", "Main grid transfer", gridTransfer(), "The grid transfers to a valid reserve feed during an outage."],
  ]],
];

function valuesForSite(index) {
  if (index < 4) return [2, 3, 4];
  if (index < 8) return [3, 4, 5];
  if (index < 12) return [4, 5, 6, 7];
  if (index < 15) return [6, 8, 8, 9];
  return [4, 8, 9, 10];
}

export const cases = [
  ...seats.flatMap(homeCases),
  ...publicPlans.flatMap(([site, plans], index) => plans.map(([id, title, model, effect], position) =>
    occurrence(site, id, title, position + 1, valuesForSite(index)[position], model, effect))),
];
