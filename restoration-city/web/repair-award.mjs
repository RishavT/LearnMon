export function repairAwardFor(previous, result, action) {
  const next = result.state;
  if (
    action.type !== "verify" || !result.ok || !next ||
    next.room !== previous.room || next.you.seat !== previous.you.seat ||
    next.revision <= previous.revision || next.workspace ||
    action.seq !== previous.you.nextSeq || next.you.nextSeq !== action.seq + 1
  ) return;

  const caseId = previous.workspace?.caseId;
  const before = previous.cases.find((task) => task.id === caseId);
  const after = next.cases.find((task) => task.id === caseId);
  const points = next.you.points - previous.you.points;
  if (
    !before || before.completed || !after?.completed ||
    after.completedBy !== next.you.seat ||
    !Number.isSafeInteger(points) || points <= 0 || points !== before.points || points !== after.points
  ) return;

  return after;
}

function visibleCenter(element) {
  if (!element) return;
  const rect = element.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  if (element.contains(document.elementFromPoint(x, y))) return { x, y };
}

export function playRepairFlight({ fixture, badge, tally, points, motion, settle }) {
  if (!motion || document.hidden || typeof document.body.animate !== "function") return;
  const destination = visibleCenter(tally);
  const origin = visibleCenter(fixture) ?? visibleCenter(badge);
  if (!origin || !destination) return;

  const chip = document.createElement("span");
  chip.className = "repair-award-flight";
  chip.setAttribute("aria-hidden", "true");
  chip.textContent = `+${points}`;
  chip.style.left = `${origin.x}px`;
  chip.style.top = `${origin.y}px`;
  document.body.append(chip);

  const dx = destination.x - origin.x;
  const dy = destination.y - origin.y;
  const animation = chip.animate([
    { transform: "translate(-50%, -50%) scale(.84)", easing: "ease-out" },
    { transform: "translate(-50%, -50%) translateY(-6px) scale(1.08)", offset: .24, easing: "cubic-bezier(.4, 0, .3, 1)" },
    { transform: `translate(-50%, -50%) translate(${dx}px, ${dy}px) scale(.72)` },
  ], { duration: 590, fill: "forwards" });

  const listeners = new AbortController();
  const options = { capture: true, signal: listeners.signal };
  const { scrollX, scrollY } = window;
  window.addEventListener("scroll", (event) => {
    // The workbench return can queue a scroll event before these anchors are measured.
    if (event.target === document && window.scrollX === scrollX && window.scrollY === scrollY) return;
    settle();
  }, options);
  window.addEventListener("resize", settle, options);
  window.addEventListener("pagehide", settle, options);
  document.addEventListener("visibilitychange", settle, options);
  window.visualViewport?.addEventListener("resize", settle, options);
  window.visualViewport?.addEventListener("scroll", settle, options);
  animation.finished.then(settle, settle);

  return () => {
    listeners.abort();
    animation.cancel();
    chip.remove();
  };
}

export function tallyIsVisible(tally) {
  return Boolean(visibleCenter(tally));
}
