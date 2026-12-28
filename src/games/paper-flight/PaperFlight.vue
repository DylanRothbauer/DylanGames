<script setup>
import { drawSky, zone, zoneHeight } from "./sky.js";
import { milestones, crossed, drawRecords } from "./records.js";
import { drawTrail } from "./trails.js";
import FlightLog from "./FlightLog.vue";
import { powerUps, startLog, sample } from "./log.js";
import { ref, onMounted, onUnmounted, computed, watch } from "vue";
import {
  durations,
  collectCoin,
  recover,
  extendGround,
  advance,
  launchSpeed,
  createPickups,
  extendPickups,
  collect,
} from "./flight.js";
import { drawPlane } from "./plane.js";
import {
  connections,
  user,
  client,
  inventory,
  readBest,
  recordScore,
} from "../../services/scores.js";

let log,
  trailSeed = 0;
const showingLog = ref(false),
  altitude = ref(0);
const surface = ref(),
  controls = ref();
const angle = ref(30),
  power = ref(1),
  mode = ref("angle");
const best = computed(() => readBest("paper-flight")),
  distance = ref(0),
  status = ref("Distance");
let canvas, c, w, h, ground, scale, plane, last, trail, animation;

const aiming = computed(() => mode.value === "angle" || mode.value === "power");
const actions = {
  angle: "Lock aim",
  power: "Launch",
  flying: "Reset",
  landed: "Try again",
};

const friends = ref([]);
const markers = computed(() => milestones(best.value, friends.value));
let personalAtLaunch = 0;
let celebration;
const friendIds = computed(() =>
  connections.value
    .filter((r) => r.accepted)
    .map((r) => r.members.find((id) => id !== user.value?.uid)),
);
watch(
  [user, friendIds],
  async ([account, ids], _, cleanup) => {
    friends.value = [];
    if (!account || !ids.length) return;
    let active = true;
    cleanup(() => (active = false));
    try {
      const rows = await client.value.friends.records("paper-flight", ids);
      if (active) friends.value = rows;
    } catch {
      // Keep personal milestones available offline.
    }
  },
  { immediate: true },
);

const coins = ref(0);
let pickups, effect, pads;
const colors = {
  magnet: "#cf8200",
  jet: "#1466bc",
  balloon: "#e43c89",
  portal: "#783cd9",
  feather: "#169864",
  coin: "#c48200",
  speed: "#ff9620",
  lift: "#7652e9",
  rocket: "#ef4657",
  updraft: "#008e96",
  max: "#ef8500",
  trampoline: "#126ed4",
  blast: "#e7431e",
};

let warp;
const warpDuration = 1300;
function reset() {
  warp = null;
  celebration = null;
  showingLog.value = false;
  coins.value = 0;
  pads = [];
  extendGround(pads, 0);
  pickups = createPickups();
  effect = null;
  cancelAnimationFrame(animation);
  mode.value = "angle";
  angle.value = 0;
  power.value = 1;
  trail = [];
  last = performance.now();
  altitude.value = 0;
  distance.value = 0;

  status.value = "Distance";
  aim();
  resize();
  animation = requestAnimationFrame(sweep);
}

function sweep(now) {
  const pickingAngle = mode.value === "angle";
  // One pass from minimum to maximum, then reverse at the same speed.
  const phase = ((now - last) / (pickingAngle ? 1400 : 900)) % 2;
  const fraction = 1 - Math.abs(1 - phase);
  if (pickingAngle) angle.value = Math.round(85 * fraction);
  // Hold maximum for about 120 ms on each pass.
  else power.value = 1 + Math.round(99 * Math.min(1, fraction / 0.935));
  aim();
  draw();
  animation = requestAnimationFrame(sweep);
}

function aim() {
  const a = (angle.value * Math.PI) / 180,
    speed = launchSpeed(power.value);
  plane = {
    pitch: -a,
    x: 0,
    y: 2.8,
    vx: speed * Math.cos(a),
    vy: speed * Math.sin(a),
  };
}

function frame(now) {
  if (mode.value !== "flying") return;
  let dt = Math.min(0.08, (now - last) / 1000);
  last = now;
  // Freeze flight physics and boost clocks until the exit opens.
  if (warp) {
    dt = 0;
    if (now - warp.start >= warpDuration) warp = null;
  }
  const viewX = visibleDistance();
  extendGround(pads, viewX);
  extendPickups(pickups, visibleDistance(), plane.y, w / scale, h / scale);
  let stopped = false;
  while (dt > 0 && !stopped) {
    const t = Math.min(dt, 1 / 120);
    if (plane.y > 0 || plane.vy > 0) log.airtime += t;
    stopped = advance(plane, t);
    sample(log, plane);
    if (collectCoin(plane, pads)) {
      coins.value++;
      effect = { type: "coin", start: now };
    }
    const pad = recover(plane, pads);
    if (pad) {
      log.counts[pad.type]++;
      stopped = false;
      trail = [];
      effect = { type: pad.type, start: now };
    }
    trail.push({
      seed: trailSeed++,
      x: plane.x,
      y: plane.y,
      time: now - dt * 1000,
    });
    const before = plane.x;
    const hit = !plane.touched && collect(plane, pickups.items, pickups.random);
    if (hit) {
      log.counts[hit.type]++;
      if (hit.type === "portal") {
        warp = {
          start: now,
          from: before,
          meters: Math.round(plane.x - before),
        };
        trail = [];
        effect = null;
        break;
      }
      effect = { type: hit.type, start: now };
    }
    if (hit || pad) sample(log, plane);
    dt -= t;
  }
  while (trail.length && now - trail[0].time > 520) trail.shift();
  const passed = crossed(markers.value, distance.value, visibleDistance());
  if (passed.length) {
    const personal = passed.some((r) => r.personal);
    celebration = {
      time: now,
      text: personal
        ? "New personal best!"
        : passed.length === 1
          ? "Passed " + passed[0].name + "!"
          : "Passed " + passed.length + " friends!",
    };
  }
  altitude.value = plane.y;
  distance.value = visibleDistance();

  if (stopped) {
    mode.value = "landed";
    showingLog.value = true;
    status.value = plane.x > best.value ? "New best!" : "Landed";
    recordScore("paper-flight", plane.x, coins.value, log);
  } else animation = requestAnimationFrame(frame);
  draw();
}
function toggle() {
  if (!aiming.value) return reset();
  if (mode.value === "angle") {
    mode.value = "power";
    last = performance.now();
    aim();
    draw();
    return;
  }
  cancelAnimationFrame(animation);
  personalAtLaunch = best.value;
  log = startLog(plane, angle.value, power.value);
  mode.value = "flying";
  if (power.value === 100) effect = { type: "max", start: performance.now() };
  last = performance.now();
  animation = requestAnimationFrame(frame);
}
onMounted(() => {
  canvas = surface.value;
  c = canvas.getContext("2d");
  reset();
  window.addEventListener("resize", resize);
});
onUnmounted(() => {
  cancelAnimationFrame(animation);
  window.removeEventListener("resize", resize);
});

function dot(x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}
function poly(color, ...coords) {
  c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < coords.length; i += 2) c.lineTo(coords[i], coords[i + 1]);
  c.closePath();
  c.fill();
}
function scenery(cam, g) {
  const u = Math.max(0.1, Math.min(w / 950, h / 690));
  drawSky(c, w, h, plane.y, cam, u, dot, poly);
  const level = plane.y / zoneHeight;
  if (level >= 3) return;
  c.save();
  c.globalAlpha = Math.max(0, Math.min(1, 3 - level));
  for (
    let i = Math.floor((cam * 0.09) / (330 * u)) - 1;
    i * 330 * u < w + cam * 0.09;
    i++
  ) {
    let x = i * 330 * u - cam * 0.09,
      y =
        h *
        (0.32 +
          0.105 * Math.sin(i * 5 + 1) +
          Math.min(0.47, Math.max(0, level - 0.8) * 0.48));
    c.save();
    c.translate(x, y);
    c.scale(u, u);
    for (const [a, b, r] of [
      [0, 0, 26],
      [38, -15, 41],
      [84, -4, 30],
      [115, 9, 17],
      [-24, 12, 14],
    ])
      dot(a, b, r, "#ffffff");
    c.fillRect(-24, 0, 139, 26);
    c.restore();
  }
  c.restore();
  const base = ground + (g - ground) * 0.28;
  c.save();
  c.globalAlpha = Math.max(0, Math.min(1, 3 - level));
  c.fillStyle = "#91c6df";
  c.fillRect(0, base, w, h);
  for (
    let i = Math.floor((cam * 0.18) / (190 * u)) - 2;
    i * 190 * u < w + cam * 0.18 + 220 * u;
    i++
  ) {
    const x = i * 190 * u - cam * 0.18,
      y = base - (85 + 90 * (0.5 + 0.5 * Math.cos(i * 2.5))) * u;
    c.save();
    c.translate(x, y);
    c.scale(u, u);
    poly("#91c6df", -210, 210, 0, 0, 220, 210);
    poly("#79b4d4", 0, 0, 220, 210, 40, 210, -12, 93, 13, 60);
    poly(
      "#f3fcff",
      -55,
      55,
      0,
      0,
      61,
      58,
      29,
      47,
      19,
      59,
      -6,
      37,
      -30,
      55,
      -31,
      45,
    );
    c.restore();
  }
  for (let layer = 0; layer < 3; layer++) {
    const offset = cam * [0.32, 0.53, 0.8][layer];
    const hill = (x) =>
      base +
      (g - ground) * layer * 0.22 +
      u *
        (-58 +
          layer * 31 +
          24 * Math.sin((x + offset) / (115 * u) + layer * 3));
    c.beginPath();
    c.moveTo(0, h);
    for (let x = 0; x < w + 6; x += 5) c.lineTo(x, hill(x));
    c.lineTo(w, h);
    c.fillStyle = ["#75bdba", "#60b39a", "#84ce86"][layer];
    c.fill();
    if (layer === 2) continue;
    const spacing = (layer ? 45 : 24) * u;
    for (
      let i = Math.floor(offset / spacing);
      i * spacing - offset < w + spacing;
      i++
    ) {
      const x = i * spacing - offset,
        y = hill(x) + 5,
        size = u * (layer ? 80 : 40) * (0.69 + 0.34 * Math.sin(i * 73));
      for (let j = 0; j < 3; j++) {
        const b = y - j * size * 0.23,
          r = size * (0.26 - j * 0.045);
        poly(
          layer ? "#388f80" : "#5aa8a4",
          x - r,
          b,
          x,
          b - size * 0.55,
          x + r,
          b,
        );
      }
    }
  }
  c.restore();
  c.fillStyle = "#95d569";
  c.fillRect(0, g, w, h);
  c.fillStyle = "#c6ea76";
  c.fillRect(0, g, w, 9);
  for (let i = 0; i < 350; i++) {
    const x = (i * 137.53 - cam) % (w + 40),
      y = g + 16 + ((i * 47) % Math.ceil(h * 0.4));
    poly("#76bc56", x, y, x - 4, y - 7, x + 2, y - 3, x + 7, y - 9, x + 4, y);
    if (i % 7 === 0) dot(x, y - 6, 3, "#fff6bd");
  }
}
function drawPickups(origin, g) {
  const size = Math.max(0.72, Math.min(1, scale / 27));
  for (const item of pickups.items) {
    if (item.taken) continue;
    const x = origin + item.x * scale,
      y = g - item.y * scale - 9;
    if (x < -35 || x > w + 35 || y < -35 || y > h + 35) continue;
    const color = colors[item.type];
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    dot(0, 0, 29, color + "44");
    dot(0, 0, 22, "white");
    dot(0, 0, 19, color);
    if (item.type === "magnet") {
      c.lineWidth = 6;
      c.strokeStyle = "white";
      c.beginPath();
      c.moveTo(-8, -10);
      c.arc(0, 1, 8, Math.PI, 0, true);
      c.lineTo(8, -10);
      c.stroke();
      dot(0, -8, 3, "#ffe573");
    } else if (item.type === "jet") {
      poly("white", -6, -8, 7, -8, 15, 0, 7, 8, -6, 8);
      for (const i of [-5, 0, 5])
        poly("#8effff", -8, i - 2, i === 0 ? -17 : -13, i, -8, i + 2);
    } else if (item.type === "balloon") {
      dot(0, -4, 10, "white");
      dot(-4, -8, 3, "#ffa0cc");
      poly("white", 0, 4, -3, 9, -1, 9, 0, 15, 1, 9, 3, 9);
    } else if (item.type === "portal") {
      c.rotate(0.4);
      c.lineWidth = 3;
      for (const r of [6, 12]) {
        c.beginPath();
        c.ellipse(0, 0, r * 0.72, r, 0, 0, Math.PI * 2);
        c.strokeStyle = r === 6 ? "#83fffe" : "white";
        c.stroke();
      }
    } else if (item.type === "feather") {
      c.rotate(0.65);
      poly(
        "white",
        -1,
        16,
        -1,
        9,
        -7,
        4,
        -7,
        -4,
        -4,
        -2,
        -6,
        -8,
        0,
        -16,
        6,
        -9,
        7,
        -3,
        2,
        2,
        7,
        0,
        6,
        5,
        1,
        10,
        1,
        16,
      );
    } else if (item.type === "rocket") {
      c.rotate(Math.PI / 4);
      poly(
        "white",
        0,
        -15,
        6,
        -6,
        6,
        2,
        11,
        10,
        4,
        7,
        -4,
        7,
        -11,
        10,
        -6,
        2,
        -6,
        -6,
      );
      dot(0, -4, 3, color);
      poly("#ffdf62", -3, 9, 0, 16, 3, 9);
    } else if (item.type === "updraft") {
      c.strokeStyle = "white";
      c.lineWidth = 3;
      c.lineCap = "round";
      for (const dx of [-8, 0, 8]) {
        c.beginPath();
        c.moveTo(dx, 10);
        c.bezierCurveTo(dx - 7, 3, dx + 7, -3, dx, -10);
        c.stroke();
      }
    } else if (item.type === "speed") {
      poly("white", 2, -14, -10, 2, -2, 2, -5, 14, 10, -3, 2, -3, 6, -14);
    } else {
      for (const top of [-12, -1])
        poly(
          "white",
          -11,
          top + 8,
          0,
          top,
          11,
          top + 8,
          11,
          top + 14,
          0,
          top + 6,
          -11,
          top + 14,
        );
    }
    c.restore();
  }
}

function drawEffect(x, y) {
  if (!effect || mode.value !== "flying") return;
  const t = (performance.now() - effect.start) / 850;
  if (t >= 1) return;
  c.save();
  c.globalAlpha = Math.min(1, (1 - t) * 3);
  const color = colors[effect.type];
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6,
      radius = 25 + 80 * t;
    dot(
      x + Math.cos(a) * radius,
      y + Math.sin(a) * radius,
      5 * (1 - t),
      i % 2 ? color : "white",
    );
  }
  c.font = "900 19px system-ui";
  c.lineWidth = 5;
  c.strokeStyle = "white";
  c.fillStyle = color;
  const label =
    {
      coin: "+1 gold",
      speed: "Speed boost!",
      lift: "Lift!",
      rocket: "Rocket!",
      updraft: "Updraft!",
      max: "Max power!",
      trampoline: "Bounce!",
      blast: "Blast off!",
    }[effect.type] ?? powerUps[effect.type] + "!";
  const top = y < Math.max(240, h * 0.42) ? y + 60 + 18 * t : y - 52 - 32 * t;
  c.strokeText(label, x, top);
  c.fillText(label, x, top);
  c.restore();
}

function drawAimArrow() {
  const locking = mode.value === "angle";
  const max = power.value === 100;
  const length = locking ? 158 : 46 + power.value * 1.55;
  c.save();
  c.translate(80, 0);
  c.fillStyle = locking ? "#2263c1" : max ? "#ffb300" : "#ff6536";
  c.strokeStyle = "white";
  c.lineWidth = 4;
  c.lineJoin = "round";
  c.shadowColor = max ? "#ffaf00" : "#17487577";
  c.shadowBlur = max ? 20 : 5;
  c.beginPath();
  c.moveTo(0, -7);
  c.lineTo(length - 25, -7);
  c.lineTo(length - 25, -18);
  c.lineTo(length, 0);
  c.lineTo(length - 25, 18);
  c.lineTo(length - 25, 7);
  c.lineTo(0, 7);
  c.closePath();
  c.fill();
  c.stroke();
  for (let i = 12; i < length - 32; i += 24) {
    poly("white", i - 4, -5, i + 1, -5, i + 6, 0, i + 1, 5, i - 4, 5, i + 1, 0);
  }
  c.restore();
}

function drawHeight(g) {
  const top = Math.min(115, h * 0.28);
  const bottom = Math.min(g, h - 16);
  const marker = g - plane.y * scale;
  c.save();
  c.textAlign = "left";
  c.font = "bold 12px system-ui";
  c.fillStyle = plane.y > zoneHeight * 2.3 ? "#ffffff" : "#183656";
  c.strokeStyle = plane.y > zoneHeight * 2.3 ? "#182757" : "#ffffffcf";
  c.lineWidth = 3;
  for (
    let m = Math.max(0, Math.ceil((g - bottom) / scale));
    m * scale <= g - top;
    m++
  ) {
    const y = g - m * scale;
    const major = m % 5 === 0;
    if (Math.abs(marker - y) < 16) continue;
    c.fillRect(0, y, major ? 14 : 6, major ? 2 : 1);
    if (major) {
      c.strokeText(m + " m", 18, y + 4);
      c.fillText(m + " m", 18, y + 4);
    }
  }
  poly(
    "#183656",
    0,
    marker - 12,
    52,
    marker - 12,
    62,
    marker,
    52,
    marker + 12,
    0,
    marker + 12,
  );
  c.fillStyle = "white";
  c.fillText(plane.y.toFixed(1) + " m", 5, marker + 4, 47);
  c.restore();
}

function drawGroundPads(origin, g) {
  if (g > h + 40) return;
  for (const pad of pads) {
    const x = origin + pad.x * scale,
      r = pad.radius * scale;
    if (pad.used || x + r < 0 || x - r > w) continue;
    c.save();
    c.translate(x, g);
    c.scale(r / 50, Math.min(1, r / 42));
    c.fillStyle = "#183656";
    if (pad.type === "trampoline") {
      for (const dx of [-41, 35]) {
        c.fillRect(dx, -14, 6, 16);
        c.fillRect(dx - 4, -3, 14, 5);
      }
      c.fillRect(-49, -16, 98, 8);
      c.fillStyle = "#269bff";
      c.fillRect(-50, -19, 100, 7);
      for (const dx of [-22, 0, 22])
        poly("white", dx - 8, -17, dx, -25, dx + 8, -17, dx, -20);
    } else {
      c.fillRect(-50, -18, 100, 19);
      c.fillStyle = "#ffcf38";
      for (let i = -49; i < 39; i += 16)
        poly("#ffcf38", i, -2, i + 7, -16, i + 15, -16, i + 8, -2);
      dot(0, -17, 15, "#bd3723");
      dot(0, -18, 12, "#ff553c");
      poly(
        "#fff6a3",
        0,
        -36,
        3,
        -22,
        12,
        -26,
        6,
        -17,
        13,
        -12,
        2,
        -14,
        -4,
        -7,
        -4,
        -15,
        -13,
        -18,
        -4,
        -21,
      );
    }
    c.restore();
  }
}

function drawCoins(origin, g) {
  if (g > h + 50) return;
  const radius = Math.min(15, scale * 0.48);
  c.save();
  for (const pad of pads) {
    for (const coin of pad.coins) {
      const x = origin + coin.x * scale;
      if (coin.taken || x < -radius || x > w + radius) continue;
      const y = g - radius - 4;
      c.fillStyle = "#67440044";
      c.beginPath();
      c.ellipse(x, g - 1, radius, 2, 0, 0, Math.PI * 2);
      c.fill();
      c.save();
      c.translate(x, y);
      c.scale(radius / 15, radius / 15);
      dot(0, 0, 15, "#9e5906");
      dot(0, -1, 14, "#ffdf56");
      dot(0, -1, 11, "#e39206");
      dot(0, 0, 10, "#ffbd13");
      poly(
        "#fff7ae",
        0,
        -9,
        2,
        -3,
        9,
        -2,
        4,
        2,
        5,
        8,
        0,
        5,
        -5,
        8,
        -4,
        2,
        -9,
        -2,
        -2,
        -3,
      );
      dot(-8, -10, 2, "white");
      c.restore();
    }
  }
  c.restore();
}

function visibleDistance() {
  return warp && last - warp.start < warpDuration / 2 ? warp.from : plane.x;
}

function drawPortal(x, y, t) {
  const pulse = Math.sin(Math.PI * t);
  const radius = Math.min(80, w * 0.17) * Math.sqrt(pulse);
  c.save();
  c.fillStyle = "rgba(28,10,72," + pulse ** 5 + ")";
  c.fillRect(0, 0, w, h);
  c.translate(x, y);
  c.rotate(t * Math.PI * 2);
  c.shadowBlur = 16;
  c.shadowColor = "#a966ff";
  dot(0, 0, radius, "#24104d");
  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI * 2) / 3;
    c.strokeStyle = ["#7fffff", "#b782ff", "#fff"][i];
    c.lineWidth = 4;
    c.beginPath();
    c.arc(0, 0, radius, angle, angle + 1.95);
    c.stroke();
    for (let j = 0; j < 10; j++) {
      const a = angle + j * 0.19;
      const r = radius * (1.1 + ((j * 0.31 + t * 2) % 1) * 1.2);
      dot(Math.cos(a) * r, Math.sin(a) * r, 2 * pulse, c.strokeStyle);
    }
  }
  c.restore();
}
function draw() {
  const shownX = visibleDistance();
  const cam = Math.max(0, shownX * scale - w * 0.36),
    origin = w * 0.19 - cam;
  const g = Math.max(
    ground,
    plane.y * scale + Math.max(h * 0.32, Math.min(h * 0.46, 190)),
  );
  scenery(cam, g);
  drawRecords(
    c,
    mode.value === "landed"
      ? milestones(personalAtLaunch, friends.value)
      : markers.value,
    origin,
    scale,
    g,
    w,
    h,
  );
  drawGroundPads(origin, g);
  drawCoins(origin, g);
  c.fillStyle = "#377557";
  c.font = "bold 13px system-ui";
  c.textAlign = "center";
  for (let m = 0; m * scale + origin < w; m += 5) {
    const x = origin + m * scale;
    c.fillRect(x - 1, g, 2, 10);
    c.fillText(m + " m", x, g + 28);
    if (!m) {
      c.fillStyle = "#fff";
      c.fillRect(x - 3, g - 44, 6, 44);
      poly("#ff6542", x - 3, g - 44, x - 36, g - 35, x - 3, g - 26);
      c.fillStyle = "#377557";
    }
  }
  const x = origin + shownX * scale,
    y = g - plane.y * scale - 9;
  const s = Math.min(1, w / 570, h / 530) * (aiming.value ? 1 : 0.75);
  const pitch = plane.pitch;
  // Keep the lower fold and nose above the grass as the plane settles.
  const clearance =
    Math.max(
      72 * Math.sin(pitch),
      29 * Math.cos(pitch) - 30 * Math.sin(pitch),
    ) * s;
  const centerY = Math.min(y, g - clearance);
  if (!aiming.value) {
    c.save();
    c.translate(x, g + 1);
    c.scale(s, s);
    c.beginPath();
    c.ellipse(0, 0, 56, 6, 0, 0, Math.PI * 2);
    c.globalAlpha = 0.3 * Math.max(0, 1 - plane.y / 5);
    c.fillStyle = "#285840";
    c.fill();
    c.restore();
  }
  if (mode.value === "flying" && !plane.touched) {
    c.save();
    const style = inventory["paper-flight"]?.trail;
    if (style)
      drawTrail(
        c,
        style,
        trail.map((p) => ({
          x: origin + p.x * scale,
          y: g - p.y * scale - 9,
          strength: 1 - (last - p.time) / 520,
          seed: p.seed,
        })),
        s,
      );
    c.lineCap = "round";
    if (!style)
      for (let i = 1; i < trail.length; i++) {
        const a = trail[i - 1],
          b = trail[i];
        const fade = 1 - (last - a.time) / 260;
        if (fade <= 0) continue;
        const nx = b.y - a.y,
          ny = b.x - a.x;
        const length = Math.hypot(nx, ny) || 1;
        for (const offset of [-14, 9]) {
          const dx = (offset * s * nx) / length,
            dy = (offset * s * ny) / length;
          c.beginPath();
          c.moveTo(origin + a.x * scale + dx, g - a.y * scale - 9 + dy);
          c.lineTo(origin + b.x * scale + dx, g - b.y * scale - 9 + dy);
          c.lineWidth = (1 + 2 * fade) * s;
          c.globalAlpha = 0.75 * fade * fade;
          c.strokeStyle = "white";
          c.stroke();
        }
      }
    c.restore();
  }
  drawPickups(origin, g);
  c.save();
  if (warp) {
    const progress = Math.max(0, (last - warp.start) / warpDuration);
    drawPortal(x, centerY, progress);
    const size = Math.max(0, 1 - Math.sin(Math.PI * progress) * 1.15);
    c.translate(x, centerY);
    c.scale(size, size);
  } else c.translate(x, centerY);
  if (plane.balloon > 0) {
    c.strokeStyle = "white";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(-8, -43);
    c.stroke();
    dot(-8, -55, 16, colors.balloon);
    dot(-14, -61, 4, "#ffd2ea");
  }
  // A shrinking arc for each active boost, including overlapping effects.
  let radius = 34;
  for (const [key, duration] of Object.entries(durations)) {
    if (!(plane[key] > 0)) continue;
    c.beginPath();
    c.arc(0, 0, radius, 0, (Math.PI * plane[key]) / duration);
    c.lineWidth = 5;
    c.strokeStyle = "white";
    c.stroke();
    c.lineWidth = 3;
    c.strokeStyle = colors[key];
    c.stroke();
    radius += 6;
  }
  c.rotate(pitch);
  c.scale(s, s);
  if (aiming.value) drawAimArrow();
  if (plane.jet > 0) {
    const tail = -125 - 10 * Math.sin(last / 24);
    poly("#267aff", -30, -10, tail, 0, -30, 10);
    poly("#8fffff", -30, -6, tail + 24, 0, -30, 6);
  }
  if (plane.rocket > 0) {
    const tail = -102 - 14 * Math.sin(last / 32);
    poly("#ff6523", -30, -13, tail, 0, -30, 11);
    poly("#ffe74d", -30, -7, tail + 18, 0, -30, 6);
  }
  if (plane.updraft > 0) {
    for (const dx of [-40, 0, 40]) {
      const dy = 65 - ((last / 7 + dx + 50) % 40);
      poly("#ffffffdb", dx - 12, dy, dx, dy - 10, dx + 12, dy, dx, dy - 4);
    }
  }
  c.shadowColor = "#20548245";
  c.shadowBlur = 8;
  c.shadowOffsetY = 6;
  drawPlane(c, inventory["paper-flight"]?.equipped);
  c.restore();
  drawEffect(x, y);
  drawHeight(g);
  if (warp) {
    c.save();
    const top = Math.max(82, centerY - 118);
    c.fillStyle = "#321767";
    c.beginPath();
    c.roundRect(w / 2 - 100, top - 20, 200, 40, 20);
    c.fill();
    c.textAlign = "center";
    c.font = "900 20px system-ui";
    c.fillStyle = "#96ffff";
    c.fillText("Portal  +" + warp.meters + " m", w / 2, top + 7);
    c.restore();
  }
  if (
    celebration &&
    last - celebration.time < 1600 &&
    mode.value === "flying"
  ) {
    c.save();
    c.font = "800 16px system-ui";
    c.textAlign = "center";
    c.fillStyle = "#183656";
    c.beginPath();
    c.roundRect(w / 2 - 125, h * 0.73 - 20, 250, 36, 18);
    c.fill();
    c.fillStyle = "#ffe38a";
    c.fillText(celebration.text, w / 2, h * 0.73 + 4, 230);
    c.restore();
  }
}
function resize() {
  w = innerWidth;
  h = innerHeight;
  canvas.width = w * devicePixelRatio;
  canvas.height = h * devicePixelRatio;
  c.scale(devicePixelRatio, devicePixelRatio);
  ground = Math.min(h * 0.68, controls.value.getBoundingClientRect().top - 42);
  scale = Math.min(35, w / 22, ground / 10);
  extendPickups(pickups, visibleDistance(), plane.y, w / scale, h / scale);
  draw();
}
</script>
<template>
  <div
    class="game"
    :class="{ aiming, night: altitude > zoneHeight * 2.3 }"
    @click="aiming && toggle()"
  >
    <RouterLink @click.stop class="back" to="/">&larr; All games</RouterLink>
    <canvas ref="surface" aria-hidden="true"></canvas>
    <header>
      <h1>
        <svg viewBox="0 0 32 32">
          <path fill="white" d="M2 13 30 3 20 29 14 20 8 24 9 17Z" />
          <path d="M9 17 30 3 14 20M8 24l6-4" /></svg
        >Paper Flight
      </h1>
      <aside>
        <svg viewBox="0 0 24 24">
          <path
            d="M6 3h12v5q0 7-6 8-6-1-6-8ZM6 5H2q0 7 5 7M18 5h4q0 7-5 7M12 16v5m-4 0h8"
          /></svg
        >Best <b>{{ best.toFixed(1) }}</b> m
      </aside>
      <div
        class="gold"
        title="Gold collected this flight"
        aria-label="Gold collected this flight"
      >
        <i>&#9733;</i> {{ coins }}
      </div>
    </header>
    <main>
      <div>
        <small>{{
          altitude >= zoneHeight ? zone(altitude) : status
        }}</small><strong>{{ distance.toFixed(1) }}</strong
        ><span>m</span>
      </div>
    </main>
    <FlightLog
      v-if="showingLog"
      :log="log"
      :distance="distance"
      :best="best"
      :coins="coins"
      :record="status === 'New best!'"
      :colors="colors"
      @again="reset"
      @dismiss="showingLog = false"
    />
    <section ref="controls">
      <button
        v-if="mode === 'landed'"
        class="reopen"
        @click.stop="showingLog = true"
      >
        Flight Log
      </button>
      <button
        :class="{ perfect: mode === 'power' && power === 100 }"
        @click.stop="toggle"
      >
        <svg viewBox="0 0 24 24">
          <path d="M2 10 22 2 14 22 10 14ZM10 14 22 2" /></svg
        ><span>{{
          mode === "power" && power === 100 ? "MAX!" : actions[mode]
        }}</span>
      </button>
    </section>
  </div>
</template>
<style scoped>
.game {
  position: fixed;
  inset: 0;
  overflow: hidden;
}
.back {
  position: absolute;
  z-index: 1;
  left: 5%;
  top: calc(4% + 55px);
  color: #183656;
  text-decoration: none;
  font-size: 14px;
}

* {
  box-sizing: border-box;
}

canvas {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
}
header,
section {
  position: absolute;
  display: flex;
  align-items: center;
}
header {
  top: 4%;
  left: 5%;
  right: 5%;
  justify-content: space-between;
}
h1 {
  font-size: clamp(21px, 3vw, 36px);
  letter-spacing: -0.06em;
  margin: 0;
  font-weight: 900;
  font-style: italic;
}
svg {
  width: 1.3em;
  height: 1.3em;
  vertical-align: middle;
  margin-right: 0.45em;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linejoin: round;
  stroke-linecap: round;
}
h1 svg {
  margin-right: 0.25em;
}
.gold {
  position: absolute;
  right: 0;
  top: calc(100% + 8px);
  display: flex;
  align-items: center;
  gap: 7px;
  background: #fff8df;
  color: #784900;
  padding: 5px 12px;
  border-radius: 30px;
  font-weight: 850;
}
.gold i {
  font-style: normal;
  border-radius: 50%;
  background: #ffbf17;
  color: #fff8b8;
  border: 2px solid #cd8208;
  box-shadow: inset 0 0 0 2px #ffdf59;
  line-height: 21px;
  text-align: center;
  width: 25px;
  height: 25px;
}
aside {
  background: #ffffffcf;
  padding: 12px 19px;
  border-radius: 40px;
  font-weight: 800;
}
aside svg {
  color: #d68913;
  fill: #ffdc61;
}
main {
  position: absolute;
  top: max(14%, 98px);
  display: flex;
  justify-content: center;

  font-variant-numeric: tabular-nums;
  width: 100%;
  text-align: center;
}
small {
  display: block;
  text-transform: uppercase;
  letter-spacing: 0.19em;
  font-size: 12px;
  font-weight: 800;
}
strong {
  font-size: clamp(28px, 4vw, 54px);
  letter-spacing: -0.06em;
  line-height: 1.15;
}
main span {
  font-size: 26px;
  margin-left: 6px;
}
section {
  bottom: 5%;
  left: 50%;
  transform: translateX(-50%);
}
.aiming {
  cursor: pointer;
}
button {
  width: 195px;
  background: #ff693e;
  color: white;
  border: none;
  padding: 17px 10px;
  border-radius: 16px;
  font: 800 20px system-ui;
  box-shadow: 0 5px #d94826;
  cursor: pointer;
}
button:hover {
  background: #f65b32;
}
button.perfect {
  background: #ffbe23;
  color: #432800;
  box-shadow:
    0 5px #d98700,
    0 0 24px #ffdf5d;
}
button:active {
  transform: translateY(3px);
  box-shadow: 0 2px #d94826;
}
@media (max-width: 680px) {
  button {
    width: 175px;
    padding: 10px;
    font-size: 17px;
  }
  aside {
    font-size: 13px;
    padding: 9px;
  }
}
@media (max-height: 550px) {
  button {
    width: 135px;
    padding: 10px;
    font-size: 14px;
  }
  main {
    top: 4%;
  }
  strong {
    font-size: 30px;
  }
  header {
    top: 3%;
  }
  aside {
    font-size: 12px;
  }
}
.reopen {
  position: absolute;
  bottom: calc(100% + 12px);
  background: #fff;
  color: #183656;
  box-shadow: 0 4px #bdd4ea;
}
.night h1,
.night main,
.night .back {
  color: white;
  text-shadow: 0 1px 6px #131839;
}
</style>
