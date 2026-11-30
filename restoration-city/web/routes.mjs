// Return the steps in a shortest route. Each entry names the input that advances it.
export function routeBetween(map, start, goal) {
  const key = ([x, y]) => `${x},${y}`;
  const directions = [
    [0, -1, "north"],
    [1, 0, "east"],
    [0, 1, "south"],
    [-1, 0, "west"],
  ];
  const target = key(goal);
  const blocked = new Set((map.blocked ?? []).map(key));
  const links = new Map();
  for (const passage of map.passages ?? []) {
    if (!passage.open) continue;
    for (const [a, b] of passage.links ?? []) {
      links.set(key(a), [...(links.get(key(a)) ?? []), b]);
      links.set(key(b), [...(links.get(key(b)) ?? []), a]);
    }
  }
  const queue = [{ at: start, steps: [] }];
  const seen = new Set([key(start)]);
  for (let index = 0; index < queue.length; index++) {
    const { at, steps } = queue[index];
    const from = key(at);
    if (from === target) return steps;
    const next = directions.map(([dx, dy, kind]) => ({
      at: [at[0] + dx, at[1] + dy],
      kind,
    }));
    for (const endpoint of links.get(from) ?? [])
      next.push({ at: endpoint, kind: "ferry" });
    for (const step of next) {
      const [x, y] = step.at,
        id = key(step.at);
      if (
        x < 0 ||
        y < 0 ||
        x >= map.width ||
        y >= map.height ||
        seen.has(id) ||
        blocked.has(id)
      )
        continue;
      seen.add(id);
      queue.push({ at: step.at, steps: [...steps, step] });
    }
  }
  return null;
}
