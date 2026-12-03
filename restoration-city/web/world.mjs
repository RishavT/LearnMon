const WIDTH = 1000;
const HEIGHT = 660;
const origin = [98, 82];
const tile = [96, 61];
export const seatColors = ["#f6c77b", "#a9d5e5", "#eab1a5", "#bcd798"];

const palettes = {
  home: ["#a4604d", "#e4c7a0", "#634841"],
  quick: ["#ac7542", "#ddd0ac", "#59463d"],
  medium: ["#487f72", "#c5d2af", "#3a594c"],
  advanced: ["#576b91", "#c5c6d5", "#454e67"],
  expert: ["#74787a", "#b5b8a4", "#454f50"],
  power: ["#9b6650", "#d6bf89", "#624a43"],
};

const styles = {
  "home-nw": { roof: "#a55343", mark: "A" },
  "home-ne": { roof: "#737e50", mark: "L" },
  "home-se": { roof: "#5d7999", mark: "W" },
  "home-sw": { roof: "#a57047", mark: "C" },
  "bike-kiosk": { roof: "#427d76", mark: "○" },
  "flower-shop": { roof: "#9b5877", mark: "✿" },
  "parcel-locker": { roof: "#bd7642", mark: "▤" },
  cafe: { roof: "#985947", mark: "☕" },
  pharmacy: { roof: "#496b79", mark: "+" },
  greenhouse: { roof: "#60a99d", mark: "◇" },
  kitchen: { roof: "#a45d4d", mark: "≋" },
  library: { roof: "#8e6e95", mark: "▣" },
  school: { roof: "#b57842", mark: "◷" },
  ferry: { roof: "#3f8490", mark: "⚓" },
  clinic: { roof: "#a75750", mark: "+" },
  radio: { roof: "#635a8b", mark: "◉" },
  waterworks: { roof: "#508b8b", mark: "≈" },
  "train-depot": { roof: "#846551", mark: "═" },
  "storm-barrier": { roof: "#777b7a", mark: "△" },
  "power-station": { roof: "#a9783e", mark: "ϟ" },
};

export function buildingStyle(siteId) {
  return styles[siteId] ?? styles.cafe;
}

function random(seed) {
  let number = seed;
  return () => {
    number = (1664525 * number + 1013904223) >>> 0;
    return number / 4294967296;
  };
}

function box(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

function poly(ctx, vertices, color) {
  ctx.beginPath();
  vertices.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function oval(ctx, x, y, rx, ry, color) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

export function point(x, y) {
  return [origin[0] + x * tile[0], origin[1] + y * tile[1]];
}

function tree(ctx, x, y, shade = 0) {
  const colors = ["#314b37", "#45664a", "#578154"];
  oval(ctx, x + 6, y + 3, 13, 5, "#253c34");
  box(ctx, x - 2, y - 11, 5, 13, "#63543f");
  poly(
    ctx,
    [
      [x - 14, y - 9],
      [x - 13, y - 18],
      [x - 10, y - 21],
      [x - 7, y - 31],
      [x + 6, y - 33],
      [x + 13, y - 26],
      [x + 16, y - 19],
      [x + 15, y - 10],
      [x + 7, y - 7],
      [x - 7, y - 7],
    ],
    colors[shade],
  );
  box(ctx, x - 7, y - 23, 9, 4, "#68815433");
  box(ctx, x - 9, y - 15, 11, 3, "#344a3755");
}

function lamp(ctx, x, y, on) {
  if (on) {
    const glow = ctx.createRadialGradient(x, y - 13, 2, x, y - 13, 26);
    glow.addColorStop(0, "#ffdc87a9");
    glow.addColorStop(1, "#ffdc8700");
    oval(ctx, x, y - 12, 26, 26, glow);
  }
  box(ctx, x - 2, y - 15, 4, 16, "#243a34");
  box(ctx, x - 5, y - 19, 10, 6, on ? "#ffe7a2" : "#59685a");
  box(ctx, x - 6, y - 20, 12, 2, "#263c34");
}

function drawTerrain(ctx, map, powered, passage) {
  const seed = random(1059);
  box(ctx, 0, 0, WIDTH, HEIGHT, "#344f3e");
  box(ctx, 31, 27, 938, 587, "#577153");
  box(ctx, 40, 35, 920, 571, "#5d7754");
  for (let i = 0; i < 360; i++) {
    const x = 35 + seed() * 930,
      y = 34 + seed() * 570;
    box(
      ctx,
      x,
      y,
      2 + Math.floor(seed() * 8),
      1 + Math.floor(seed() * 3),
      i % 3 ? "#68805a" : "#526e51",
    );
  }
  const riverX = 788;
  poly(
    ctx,
    [
      [756, 0],
      [803, 0],
      [811, 87],
      [798, 185],
      [824, 297],
      [810, 438],
      [841, 660],
      [784, 660],
      [767, 508],
      [783, 381],
      [765, 269],
      [780, 151],
    ],
    "#284f53",
  );
  poly(
    ctx,
    [
      [768, 0],
      [793, 0],
      [801, 89],
      [787, 184],
      [812, 295],
      [798, 436],
      [831, 660],
      [796, 660],
      [779, 505],
      [794, 384],
      [779, 270],
      [791, 152],
    ],
    "#3d7272",
  );
  for (let i = 0; i < 36; i++) {
    const y = seed() * HEIGHT,
      x = riverX - 4 + Math.sin(y / 50) * 11 + Math.max(0, y - 520) * 0.17;
    box(
      ctx,
      x,
      y,
      7 + Math.floor(seed() * 14),
      2,
      i % 2 ? "#679891" : "#4b8381",
    );
  }
  for (let y = 0; y < map.height; y++) {
    const [left, yy] = point(0, y),
      [right] = point(map.width - 1, y);
    box(ctx, left - 26, yy - 10, right - left + 52, 25, "#817c5a");
    box(ctx, left - 24, yy - 7, right - left + 48, 16, "#a19471");
    box(ctx, left - 24, yy - 7, right - left + 48, 2, "#ae9d75");
  }
  for (let x = 0; x < map.width; x++) {
    const [xx, top] = point(x, 0),
      [, bottom] = point(x, map.height - 1);
    box(ctx, xx - 10, top - 10, 20, bottom - top + 25, "#817c5a");
    box(ctx, xx - 7, top - 7, 14, bottom - top + 17, "#a19471");
  }
  for (let y = 0; y < map.height - 1; y++)
    for (let x = 0; x < map.width - 1; x++) {
      const [xx, yy] = point(x + 0.5, y + 0.5);
      if (Math.abs(xx - riverX) < 34) continue;
      if ((x * 3 + y) % 7 === 0) {
        oval(ctx, xx, yy + 6, 22, 10, "#476548");
        oval(ctx, xx, yy + 4, 11, 6, "#7b9271");
        oval(ctx, xx, yy + 3, 8, 4, "#608d81");
      } else if ((x + y) % 3 === 0) {
        for (let i = 0; i < 5; i++)
          box(ctx, xx - 16 + i * 7, yy + 4, 4, 11, "#746b50");
      } else {
        tree(ctx, xx - 14, yy + 11, (x + y) % 3);
        tree(ctx, xx + 15, yy + 9, (x + y + 1) % 3);
      }
    }
  for (let v = 0; v < 13; v++) {
    tree(ctx, 16 + v * 77, 644, (v + 1) % 3);
    if (v % 3 !== 1) tree(ctx, 33 + v * 73, 28, v % 3);
  }
  [
    [2, 0],
    [4, 0],
    [6, 0],
    [0, 3],
    [3, 2],
    [5, 2],
    [8, 3],
    [2, 5],
    [5, 5],
    [0, 7],
    [4, 8],
    [8, 7],
  ].forEach(([x, y]) => {
    const [xx, yy] = point(x, y);
    lamp(ctx, xx + 19, yy + 13, powered);
  });
  for (const [x, y] of map.blocked ?? []) {
    const [xx, yy] = point(x, y);
    box(ctx, xx - 9, yy - 8, 18, 16, "#3d6050");
  }
  if (passage) drawCrossing(ctx);
}

function drawCrossing(ctx) {
  const [x, y] = point(7, 2),
    [, bottom] = point(7, 6);
  ctx.save();
  ctx.strokeStyle = "#ffe297";
  ctx.lineWidth = 5;
  ctx.setLineDash([12, 9]);
  ctx.beginPath();
  ctx.moveTo(x + 19, y);
  ctx.lineTo(x + 19, bottom);
  ctx.stroke();
  ctx.restore();
  [y, bottom].forEach((yy) => {
    box(ctx, x + 6, yy - 4, 35, 8, "#594e43");
    box(ctx, x + 8, yy - 3, 31, 5, "#d7aa6d");
  });
  const y0 = y + (bottom - y) * 0.7;
  poly(
    ctx,
    [
      [x + 7, y0],
      [x + 33, y0],
      [x + 29, y0 + 8],
      [x + 11, y0 + 8],
    ],
    "#eee0b9",
  );
  box(ctx, x + 12, y0 - 7, 15, 7, "#bd6f52");
  box(ctx, x + 19, y0 - 13, 2, 6, "#edcd82");
}

function drawStructure(ctx, site, x, y, nearby, powered) {
  const p = palettes[site.tier] ?? palettes.quick;
  const detail = buildingStyle(site.id);
  const large = [
    "ferry",
    "school",
    "clinic",
    "power-station",
    "train-depot",
  ].includes(site.id);
  const w = large ? 49 : 40,
    h = large ? 26 : 22,
    left = x - w / 2,
    floor = y - 8;
  const light = Boolean(site.restored || site.repaired);
  oval(ctx, x + 3, y - 1, w / 2 + 10, 8, nearColor(nearby));
  if (nearby) {
    ctx.strokeStyle = "#f8d994";
    ctx.lineWidth = 2;
    ctx.strokeRect(left - 7, floor - h - 23, w + 14, h + 29);
  }
  box(ctx, left, floor - h, w, h, p[1]);
  box(ctx, left, floor - 5, w, 6, p[2]);
  box(ctx, left + w - 4, floor - h, 4, h - 4, "#3c4d493f");
  if (site.id === "greenhouse") {
    poly(
      ctx,
      [
        [left - 3, floor - h],
        [x, floor - h - 18],
        [left + w + 3, floor - h],
      ],
      "#8abcb1",
    );
    box(ctx, x - 2, floor - h - 16, 4, 16, "#517d74");
    for (let i = 0; i < 3; i++) {
      box(ctx, left + 4 + i * 12, floor - h + 4, 8, 10, "#6fa995");
      box(
        ctx,
        left + 5 + i * 12,
        floor - h + 8,
        5,
        5,
        light ? "#daeaac" : "#5c8467",
      );
    }
  } else if (
    ["waterworks", "storm-barrier", "power-station", "train-depot"].includes(
      site.id,
    )
  ) {
    box(ctx, left - 3, floor - h - 10, w + 6, 11, detail.roof);
    box(ctx, left + 5, floor - h - 23, 7, 14, p[2]);
    box(ctx, left + 3, floor - h - 25, 11, 3, p[1]);
    if (site.id === "waterworks")
      oval(ctx, left + w - 7, floor - h - 12, 8, 8, "#81b6ad");
    if (site.id === "power-station") {
      poly(
        ctx,
        [
          [x + 12, floor - h - 11],
          [x + 20, floor - h - 39],
          [x + 29, floor - h - 11],
        ],
        "#353c3b",
      );
      box(ctx, x + 13, floor - h - 25, 13, 3, light ? "#f1d57e" : "#6c776d");
    }
  } else {
    poly(
      ctx,
      [
        [left - 5, floor - h + 1],
        [left + 3, floor - h - 12],
        [x, floor - h - 20],
        [left + w - 3, floor - h - 12],
        [left + w + 5, floor - h + 1],
      ],
      detail.roof,
    );
    poly(
      ctx,
      [
        [x, floor - h - 20],
        [left + w + 5, floor - h + 1],
        [left + w - 3, floor - h + 1],
        [x, floor - h - 15],
      ],
      "#2e45445e",
    );
    if (site.tier === "home") {
      box(ctx, left + 5, floor - h - 19, 5, 10, p[2]);
      box(ctx, left + 4, floor - h - 21, 7, 3, p[1]);
    }
    if (site.id === "radio") {
      box(ctx, x - 1, floor - h - 34, 2, 16, "#ded4b8");
      box(ctx, x - 7, floor - h - 30, 14, 2, light ? "#e8bb75" : "#9fa194");
    }
  }
  const window = light ? "#ffe5a3" : powered ? "#7c9b91" : "#607775";
  box(ctx, left + 4, floor - 17, 8, 8, p[2]);
  box(ctx, left + 5, floor - 16, 6, 5, window);
  box(ctx, left + w - 12, floor - 17, 8, 8, p[2]);
  box(ctx, left + w - 11, floor - 16, 6, 5, window);
  box(ctx, x - 4, floor - 13, 8, 13, "#4d5447");
  box(ctx, x + 1, floor - 7, 2, 2, "#d5ba80");
  if (
    ["cafe", "flower-shop", "bike-kiosk", "library", "pharmacy"].includes(
      site.id,
    )
  ) {
    box(ctx, left - 2, floor - 20, w + 4, 5, detail.roof);
    for (let i = 0; i < 4; i++)
      box(ctx, left + 2 + i * (w / 4), floor - 20, 4, 5, "#f4d9a7");
  }
  if (site.id === "ferry") {
    box(ctx, left + w - 4, floor - 5, 23, 7, "#6a594a");
    box(ctx, left + w - 3, floor - 4, 21, 2, "#b29a70");
  }
  if (site.id === "flower-shop")
    for (let i = 0; i < 4; i++)
      box(
        ctx,
        left - 6 + i * 5,
        floor + 1,
        3,
        3,
        i % 2 ? "#e1ac93" : "#c87992",
      );
  if (site.id === "bike-kiosk")
    [left - 4, left + 7].forEach((bx) => {
      oval(ctx, bx, floor - 1, 4, 4, "#263e35");
      oval(ctx, bx, floor - 1, 2, 2, "#8ba386");
    });
  const markX = x + w / 2 + 7;
  oval(ctx, markX, floor - h - 10, 9, 9, light ? "#e5d286" : "#233e35");
  ctx.fillStyle = light ? "#243e30" : "#efe7c9";
  ctx.font = "bold 11px system-ui";
  ctx.textAlign = "center";
  ctx.fillText(site.restored ? "✓" : detail.mark, markX, floor - h - 6);
}

function nearColor(isNearby) {
  return isNearby ? "#e9c88755" : "#273c353c";
}

function drawAvatar(ctx, player, x, y, mine, step) {
  const color =
    seatColors[["nw", "ne", "se", "sw"].indexOf(player.seat)] ?? "#efcc8c";
  oval(ctx, x, y + 2, 8, 3, "#23372d");
  box(ctx, x - 5, y - 6, 4, 7 + (step ? 2 : 0), "#2b3e39");
  box(ctx, x + 2, y - 6, 4, 7 + (step ? 0 : 2), "#2b3e39");
  box(ctx, x - 6, y - 16, 13, 11, color);
  box(ctx, x - 5, y - 24, 11, 10, "#edbb91");
  box(ctx, x - 6, y - 25, 13, 5, "#443f36");
  box(ctx, x - 2, y - 20, 2, 2, "#364137");
  box(ctx, x + 3, y - 20, 2, 2, "#364137");
  box(ctx, x - 7, y - 15, 3, 9, "#e5af81");
  box(ctx, x + 6, y - 15, 3, 9, "#e5af81");
  if (mine) {
    poly(
      ctx,
      [
        [x - 5, y - 31],
        [x + 6, y - 31],
        [x, y - 26],
      ],
      "#fff1b4",
    );
  }
}

function nameTag(ctx, text, x, y, edge, color) {
  ctx.font = "bold 12px system-ui";
  ctx.textAlign = "center";
  const width = ctx.measureText(text).width + 12;
  box(ctx, x - width / 2, y - 13, width, 18, edge);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function cameraFor(state, zoom) {
  const mex = state.you?.x ?? 4,
    mey = state.you?.y ?? 4;
  const [x, y] = point(mex, mey);
  const width = WIDTH / zoom,
    height = HEIGHT / zoom;
  return [
    Math.max(0, Math.min(WIDTH - width, x - width / 2)),
    Math.max(0, Math.min(HEIGHT - height, y - height / 2)),
  ];
}

export function makeWorld(canvas, onSite) {
  const ctx = canvas.getContext("2d");
  const scenery = document.createElement("canvas");
  scenery.width = WIDTH;
  scenery.height = HEIGHT;
  const sceneryContext = scenery.getContext("2d");
  let state,
    zoom = 1,
    reduced = false,
    frame,
    sceneryKey,
    destination,
    route;
  const tracks = new Map();
  function paint(now) {
    const map = state.map;
    const powered = state.sites.some(
      (site) => site.id === "power-station" && site.restored,
    );
    const crossing = map.passages?.some((passage) => passage.open);
    const key = JSON.stringify([
      map.width,
      map.height,
      map.blocked,
      powered,
      crossing,
    ]);
    if (key !== sceneryKey) {
      drawTerrain(sceneryContext, map, powered, crossing);
      sceneryKey = key;
    }
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    const [left, top] = cameraFor(state, zoom);
    ctx.save();
    ctx.scale(zoom, zoom);
    ctx.translate(-left, -top);
    ctx.drawImage(scenery, 0, 0);
    if (route?.length && !state.you?.siteId) {
      ctx.strokeStyle = "#ede3a7";
      ctx.lineWidth = 3;
      ctx.setLineDash([5, 9]);
      ctx.beginPath();
      ctx.moveTo(...point(state.you.x, state.you.y));
      for (const { at } of route) ctx.lineTo(...point(...at));
      ctx.stroke();
      ctx.setLineDash([]);
    }
    let moving = false;
    const visiblePlayers = [];
    const tagged = [];
    for (const player of state.players ?? []) {
      if (!player?.name || player.siteId || player.online === false) continue;
      const track = tracks.get(player.seat);
      if (!track) continue;
      const progress = reduced ? 1 : Math.min(1, (now - track.time) / 150);
      const x = track.fromX + (track.toX - track.fromX) * progress,
        y = track.fromY + (track.toY - track.fromY) * progress;
      moving ||=
        progress < 1 &&
        (track.fromX !== track.toX || track.fromY !== track.toY);
      visiblePlayers.push({
        player,
        x,
        y,
        step: progress < 1 && progress > 0.4,
      });
    }
    for (let row = 0; row < map.height; row++) {
      for (const site of state.sites.filter((site) => site.y === row)) {
        const [x, y] = point(site.x, site.y);
        const nearby =
          (site.x === state.you?.x && site.y === state.you?.y) ||
          site.id === destination?.id;
        drawStructure(ctx, site, x, y, nearby, powered);
        const inside =
          state.players?.filter(
            (player) => player?.siteId === site.id && player.online !== false,
          ) ?? [];
        inside.forEach(({ seat }, index) => {
          const number = ["nw", "ne", "se", "sw"].indexOf(seat);
          box(ctx, x - 13 + index * 11, y - 7, 10, 9, seatColors[number]);
          ctx.font = "bold 6px system-ui";
          ctx.textAlign = "center";
          ctx.fillStyle = "#243e30";
          ctx.fillText(seat.toUpperCase(), x - 8 + index * 11, y - 1);
        });
        if (
          nearby ||
          (zoom <= 1 &&
            (site.tier === "home" ||
              site.id === "ferry" ||
              site.tier === "power"))
        )
          tagged.push([site.name, x, y + 21]);
      }
      for (const entry of visiblePlayers.filter(
        (entry) => Math.round(entry.y) === row,
      )) {
        const [x, y] = point(entry.x, entry.y);
        const offset =
          (["nw", "ne", "se", "sw"].indexOf(entry.player.seat) - 1.5) * 8;
        const me = entry.player.seat === state.you?.seat;
        drawAvatar(ctx, entry.player, x + offset, y + 11, me, entry.step);
      }
    }
    for (const [name, x, y] of tagged)
      nameTag(ctx, name, x, y, "#243f35", "#fbf1d3");
    ctx.restore();
    frame = moving ? requestAnimationFrame(paint) : undefined;
  }
  canvas.addEventListener("click", (event) => {
    if (!state || !onSite) return;
    const bounds = canvas.getBoundingClientRect();
    const [left, top] = cameraFor(state, zoom);
    const x =
      ((event.clientX - bounds.left) * WIDTH) / bounds.width / zoom + left;
    const y =
      ((event.clientY - bounds.top) * HEIGHT) / bounds.height / zoom + top;
    const candidate = state.sites.find((site) => {
      const [sx, sy] = point(site.x, site.y);
      return Math.abs(x - sx) < 34 && y >= sy - 49 && y <= sy + 28;
    });
    if (candidate) onSite(candidate);
  });
  return {
    render(view, options = {}) {
      state = view;
      zoom = options.zoom ?? 1;
      reduced = options.reduced ?? false;
      destination = options.destination;
      route = options.route;
      for (const player of view.players ?? []) {
        if (!player?.name) continue;
        const prev = tracks.get(player.seat);
        if (!prev || prev.toX !== player.x || prev.toY !== player.y)
          tracks.set(player.seat, {
            fromX: prev?.toX ?? player.x,
            fromY: prev?.toY ?? player.y,
            toX: player.x,
            toY: player.y,
            time: performance.now(),
          });
      }
      if (frame !== undefined) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(paint);
    },
  };
}

export function paintInterior(canvas, site, workspaceTitle = "", output) {
  const ctx = canvas.getContext("2d");
  const width = canvas.width,
    height = canvas.height;
  const palette = palettes[site?.tier] ?? palettes.home;
  const roof = styles[site?.id]?.roof ?? palette[0];
  const active =
    output === "Active" ||
    (typeof output === "string" && output.startsWith("Open ·"));
  box(ctx, 0, 0, width, height, "#536a55");
  box(ctx, 0, height * 0.68, width, height * 0.32, "#a47d58");
  for (let k = 0; k < 12; k++)
    box(ctx, 0, height * 0.7 + k * 9, width, 1, "#846341");
  box(ctx, 0, height * 0.63, width, 10, "#3d5146");
  box(ctx, 15, 10, width - 30, height * 0.58, palette[1]);
  for (let k = 0; k < width; k += 18)
    box(ctx, k, height * 0.24, 1, height * 0.35, "#77765a22");
  box(ctx, 28, 18, 40, 26, "#3a554d");
  box(ctx, 31, 21, 34, 19, site?.restored ? "#ecdaa0" : "#8bac9e");
  box(ctx, 46, 21, 3, 19, "#617a64");
  box(ctx, 31, 29, 34, 2, "#617a64");
  box(ctx, width - 68, 22, 29, 16, palette[2]);
  box(ctx, width - 65, 25, 23, 10, roof);
  box(ctx, 36, height * 0.67, 31, 17, "#684b41");
  box(ctx, 39, height * 0.63, 25, 8, roof);
  box(ctx, 38, height * 0.59, 27, 6, "#d58e78");
  box(ctx, width - 55, height * 0.62, 21, 18, "#745e47");
  box(ctx, width - 49, height * 0.51, 9, 15, "#71996d");
  box(ctx, width - 54, height * 0.51, 17, 4, "#466b4c");
  const cx = width / 2;
  box(ctx, cx - 39, height * 0.76, 78, 11, "#654d3d");
  box(ctx, cx - 42, height * 0.69, 84, 9, "#d0a361");
  if (/lamp|light|clock/i.test(workspaceTitle)) {
    if (active) {
      const glow = ctx.createRadialGradient(
        cx,
        height * 0.45,
        3,
        cx,
        height * 0.45,
        59,
      );
      glow.addColorStop(0, "#ffe69db8");
      glow.addColorStop(1, "#ffe69d00");
      oval(ctx, cx, height * 0.45, 60, 58, glow);
    }
    box(ctx, cx - 2, height * 0.42, 4, height * 0.27, "#5d5342");
    poly(
      ctx,
      [
        [cx - 21, height * 0.47],
        [cx - 13, height * 0.26],
        [cx + 13, height * 0.26],
        [cx + 21, height * 0.47],
      ],
      active ? "#f5d581" : "#9b7255",
    );
  } else if (/fan|vent|pump/i.test(workspaceTitle)) {
    oval(ctx, cx, height * 0.5, 24, 24, "#3c5a51");
    oval(ctx, cx, height * 0.5, 20, 20, active ? "#dfd78f" : "#6e8b7e");
    for (let index = 0; index < 4; index++) {
      ctx.save();
      ctx.translate(cx, height * 0.5);
      ctx.rotate(((index + (active ? 0.45 : 0)) * Math.PI) / 2);
      poly(
        ctx,
        [
          [1, 0],
          [14, -6],
          [17, 1],
          [7, 7],
        ],
        "#456657",
      );
      ctx.restore();
    }
    oval(ctx, cx, height * 0.5, 4, 4, "#ebd5a2");
  } else if (/ferry|gate/i.test(site?.id ?? "")) {
    box(ctx, cx - 35, height * 0.51, active ? 28 : 70, 9, "#637873");
    for (let i = 0; i < (active ? 2 : 5); i++)
      box(ctx, cx - 30 + i * 13, height * 0.51, 5, 9, "#f4d08a");
    box(ctx, cx - 17, height * 0.33, 34, 16, "#3f594e");
    box(ctx, cx - 13, height * 0.37, 26, 8, "#a9d2ae");
  } else {
    box(ctx, cx - 26, height * 0.36, 52, height * 0.33, "#4a5d54");
    box(
      ctx,
      cx - 20,
      height * 0.4,
      40,
      height * 0.12,
      output !== undefined ? "#a6c79f" : "#769887",
    );
    for (let i = 0; i < 6; i++)
      box(ctx, cx - 16 + i * 6, height * 0.54, 3, 6, "#e5c37a");
  }
}
