const INK = "#233d38";
const SHADE = "#34514a";
const METAL = "#668078";
const BRASS = "#c49557";
const LIGHT = "#f6d48b";
const GLASS = "#476e73";

const roomColors = {
  porch: ["#697e6b", "#889482", "#4e6458", "#544d45"],
  kitchen: ["#999a7e", "#aaa88d", "#697766", "#665d4d"],
  workshop: ["#796756", "#91785d", "#5c514b", "#49443f"],
  supply: ["#5d6b65", "#7c8a79", "#465951", "#454b46"],
  public: ["#5a7471", "#748d87", "#45625d", "#465450"],
};

function rect(ctx, x, y, width, height, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, width, height);
}

function shape(ctx, color, ...points) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.closePath();
  ctx.fill();
}

function windowFrame(ctx, x, y, width, height) {
  rect(ctx, x, y, width, height, INK);
  rect(ctx, x + 5, y + 5, width - 10, height - 10, "#416369");
  rect(ctx, x + 6, y + height / 2, width - 12, height / 2 - 5, "#6a8f82");
  shape(ctx, "#779c8c", [x + 6, y + height - 5], [x + 26, y + 9], [x + 38, y + 9], [x + 16, y + height - 5]);
  rect(ctx, x + width / 2 - 2, y + 4, 4, height - 8, INK);
  rect(ctx, x + 4, y + height / 2 - 2, width - 8, 4, INK);
  rect(ctx, x - 4, y + height - 2, width + 8, 7, "#5a6e60");
}

function plant(ctx, x, y) {
  rect(ctx, x - 12, y - 4, 24, 7, "#584b46");
  shape(ctx, "#976a54", [x - 11, y], [x + 11, y], [x + 7, y + 17], [x - 7, y + 17]);
  rect(ctx, x - 2, y - 20, 4, 17, "#4a6650");
  shape(ctx, "#4d7459", [x - 1, y - 9], [x - 16, y - 23], [x - 22, y - 37], [x - 10, y - 32], [x, y - 19]);
  shape(ctx, "#658863", [x + 1, y - 13], [x + 21, y - 34], [x + 18, y - 16], [x + 1, y - 6]);
  shape(ctx, "#73916c", [x, y - 20], [x - 4, y - 35], [x + 2, y - 46], [x + 8, y - 34]);
}

function roomBackdrop(ctx, room) {
  const [wall, trim, rail, floor] = roomColors[room] ?? roomColors.public;
  rect(ctx, 0, 0, 480, 264, wall);
  rect(ctx, 0, 28, 480, 8, trim);
  for (let y = 37; y < 198; y += 15) rect(ctx, 0, y, 480, 2, `${rail}60`);
  rect(ctx, 0, 191, 480, 9, rail);
  rect(ctx, 0, 200, 480, 64, floor);
  for (let y = 215; y < 265; y += 18) rect(ctx, 0, y, 480, 2, "#293e3b55");

  if (room === "porch") {
    rect(ctx, 179, 38, 122, 164, "#4c5c51");
    rect(ctx, 188, 43, 104, 156, "#514d43");
    rect(ctx, 194, 49, 92, 150, "#856a53");
    rect(ctx, 202, 57, 76, 131, "#a07f61");
    windowFrame(ctx, 212, 64, 56, 51);
    rect(ctx, 215, 135, 50, 40, "#896c54");
    rect(ctx, 271, 130, 6, 7, BRASS);
    rect(ctx, 179, 200, 122, 10, "#b6a482");
    shape(ctx, "#7e6650", [191, 217], [288, 217], [306, 249], [174, 249]);
    rect(ctx, 13, 40, 12, 161, "#586a5a");
    rect(ctx, 455, 40, 12, 161, "#586a5a");
    plant(ctx, 48, 202);
    plant(ctx, 433, 207);
  } else if (room === "kitchen") {
    for (let x = 0; x < 480; x += 24) rect(ctx, x, 83, 1, 100, "#71806c66");
    windowFrame(ctx, 191, 43, 98, 77);
    rect(ctx, 47, 163, 386, 19, "#665442");
    rect(ctx, 49, 163, 382, 5, "#d0af84");
    rect(ctx, 55, 182, 370, 62, "#717d66");
    for (const x of [65, 147, 256, 339]) {
      rect(ctx, x, 186, 68, 45, "#8b9175");
      rect(ctx, x + 9, 192, 24, 4, "#d6bf92");
    }
    rect(ctx, 206, 165, 64, 8, "#b8c5ad");
    rect(ctx, 233, 145, 7, 20, "#b8c5ad");
    rect(ctx, 235, 145, 17, 5, "#b8c5ad");
    plant(ctx, 400, 158);
  } else if (room === "workshop") {
    rect(ctx, 45, 48, 390, 111, "#ad8f72");
    rect(ctx, 45, 48, 390, 6, "#68584b");
    for (let y = 61; y < 151; y += 12) {
      for (let x = 53; x < 427; x += 12) rect(ctx, x, y, 2, 2, "#6d5a4d");
    }
    rect(ctx, 34, 176, 412, 14, "#5d493d");
    rect(ctx, 33, 173, 414, 7, "#d2a475");
    rect(ctx, 53, 190, 16, 62, "#806349");
    rect(ctx, 409, 190, 16, 62, "#806349");
    rect(ctx, 220, 141, 55, 30, "#6c786d");
    rect(ctx, 222, 140, 51, 4, "#91a18b");
  } else {
    for (const x of [64, 408]) {
      rect(ctx, x, 34, 8, 147, "#455854");
      rect(ctx, x - 4, 59, 16, 6, "#839588");
      rect(ctx, x - 4, 151, 16, 6, "#839588");
    }
    rect(ctx, 77, 49, 337, 7, "#455854");
    for (let x = 108; x < 400; x += 37) rect(ctx, x, 207, 12, 7, "#b29b7366");
  }
  rect(ctx, 0, 0, 480, 11, "#2b423c");
  rect(ctx, 0, 11, 480, 4, "#304c43");
}

function lamp(ctx, active) {
  rect(ctx, -5, -34, 10, 13, INK);
  rect(ctx, -18, -25, 36, 7, INK);
  shape(ctx, INK, [-20, -21], [20, -21], [16, 15], [11, 20], [-11, 20], [-16, 15]);
  shape(ctx, active ? LIGHT : GLASS, [-15, -15], [15, -15], [12, 11], [-12, 11]);
  rect(ctx, -11, -10, 4, 17, active ? "#ffedb1" : "#769391");
  rect(ctx, -2, -16, 4, 27, active ? BRASS : "#395663");
  rect(ctx, -12, 15, 24, 6, INK);
}

function chime(ctx, active, count) {
  rect(ctx, -21, -26, 42, 51, INK);
  rect(ctx, -17, -22, 34, 42, "#7c6e58");
  rect(ctx, -13, -17, 26, 26, "#b89b70");
  for (let x = -9; x <= 7; x += 8) rect(ctx, x, -12, 3, 16, "#685d50");
  rect(ctx, -8, 10, 16, 9, active ? "#576546" : "#4f6258");
  if (count === 1) {
    rect(ctx, -1, 11, 3, 7, LIGHT);
    rect(ctx, -3, 12, 3, 2, LIGHT);
    rect(ctx, 25, -7, 4, 6, LIGHT);
    rect(ctx, 32, -12, 4, 14, "#edc581");
    rect(ctx, 39, -16, 4, 22, "#c6a06f");
  }
}

function roundFixture(ctx, kind, active) {
  const x = kind === "clock" ? 21 : 26;
  shape(ctx, INK, [-x, -13], [-x + 8, -24], [x - 8, -24], [x, -13], [x, 11], [x - 8, 22], [-x + 8, 22], [-x, 11]);
  shape(ctx, kind === "fan" ? METAL : "#e0c49a", [-x + 5, -11], [-x + 11, -19], [x - 11, -19], [x - 5, -11], [x - 5, 10], [x - 11, 17], [-x + 11, 17], [-x + 5, 10]);
  if (kind === "fan") {
    ctx.save();
    ctx.rotate(active ? 0.5 : 0);
    for (let blade = 0; blade < 4; blade++) {
      shape(ctx, SHADE, [-1, -1], [4, -15], [12, -16], [11, -9], [5, 2]);
      ctx.rotate(Math.PI / 2);
    }
    rect(ctx, -3, -3, 6, 6, "#e0c49a");
    ctx.restore();
  } else {
    rect(ctx, -2, -11, 4, 15, INK);
    rect(ctx, -1, 0, kind === "clock" ? 10 : 15, 3, INK);
    rect(ctx, -2, -2, 5, 5, "#9a6c56");
  }
}

function terminal(ctx, kind, active) {
  const tall = kind === "supply" || kind === "door";
  const width = tall ? 43 : 53;
  rect(ctx, -width / 2, tall ? -31 : -22, width, tall ? 58 : 44, INK);
  rect(ctx, 4 - width / 2, tall ? -27 : -18, width - 8, tall ? 50 : 36, tall ? "#6f7861" : METAL);
  rect(ctx, 8 - width / 2, -14, width - 16, 18, active ? "#a4c99a" : "#395751");
  rect(ctx, 8 - width / 2, -11, width - 20, 2, active ? "#d5deb0" : "#607d73");
  for (let x = -12; x <= 12; x += 9) rect(ctx, x, 8, 5, 6, "#bca87d");
  if (tall) rect(ctx, -9, 18, 18, 3, "#a2a48a");
}

function drawFixture(ctx, x, y, fixture = {}, scale = 1) {
  const { kind, repaired, active, count } = fixture;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  rect(ctx, -27, -34, 55, 61, "#20383432");
  const wire = repaired ? "#a4c399" : "#907b62";
  rect(ctx, -3, -44, 5, repaired ? 14 : 8, wire);
  if (!repaired) rect(ctx, 1, -33, 5, 7, wire);
  if (kind === "lamp" && active) {
    const spill = ctx.createRadialGradient(0, 0, 6, 0, 0, 63);
    spill.addColorStop(0, "#ffdf8a99");
    spill.addColorStop(1, "#ffdf8a00");
    rect(ctx, -63, -63, 126, 126, spill);
  }
  if (kind === "lamp") lamp(ctx, active);
  else if (kind === "chime" || kind === "bell") chime(ctx, active, count);
  else if (["fan", "clock", "gauge"].includes(kind)) roundFixture(ctx, kind, active);
  else terminal(ctx, kind, active);
  if (repaired) {
    rect(ctx, 19, 13, 11, 11, INK);
    rect(ctx, 21, 15, 7, 7, "#abd29a");
  }
  ctx.restore();
}

function porchLightSpill(ctx) {
  const wallLight = ctx.createRadialGradient(122, 127, 10, 122, 127, 225);
  wallLight.addColorStop(0, "#ffcf818f");
  wallLight.addColorStop(0.48, "#ffc77d53");
  wallLight.addColorStop(1, "#ffc77d00");
  rect(ctx, 0, 29, 347, 178, wallLight);
  const floorLight = ctx.createRadialGradient(150, 205, 12, 150, 205, 175);
  floorLight.addColorStop(0, "#ffc7749c");
  floorLight.addColorStop(0.5, "#ffd08255");
  floorLight.addColorStop(1, "#ffd08200");
  shape(ctx, floorLight, [58, 199], [244, 199], [319, 264], [0, 264]);
}

export function paintRoom(canvas, { room, fixtures = [] }) {
  const ctx = canvas.getContext("2d");
  ctx.save();
  ctx.scale(canvas.width / 480, canvas.height / 264);
  roomBackdrop(ctx, room);
  if (room === "porch" && fixtures.some(({ kind, active }) => kind === "lamp" && active))
    porchLightSpill(ctx);
  const positions = fixtures.length === 1 ? [240] : [120, 360];
  fixtures.slice(0, 2).forEach((fixture, index) => drawFixture(ctx, positions[index], 117, fixture));
  ctx.restore();
}

export function paintFixture(canvas, fixture) {
  const ctx = canvas.getContext("2d");
  ctx.save();
  ctx.scale(canvas.width / 480, canvas.height / 110);
  ctx.save();
  ctx.translate(0, -52);
  roomBackdrop(ctx, fixture.room);
  ctx.restore();
  rect(ctx, 0, 0, 480, 110, "#142c2c45");
  rect(ctx, 178, 0, 124, 110, "#434f42");
  rect(ctx, 183, 0, 114, 110, "#71816b");
  for (let y = 11; y < 110; y += 14) rect(ctx, 183, y, 114, 2, "#647460");
  drawFixture(ctx, 240, 57, fixture, 1.18);
  rect(ctx, 0, 106, 480, 4, INK);
  ctx.restore();
}
