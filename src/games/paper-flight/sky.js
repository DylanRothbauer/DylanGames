export const zoneHeight = 50;
const stages = [
  ["Meadows", "#7acbfa", "#e2f9ff"],
  ["Cloud banks", "#479ced", "#e5f7ff"],
  ["Balloon skies", "#5371d6", "#ffd3b4"],
  ["Jet stream", "#263580", "#fc96a0"],
  ["Starlight", "#120f42", "#6443a8"],
  ["Orbit", "#050924", "#172863"],
];
function blend(a, b, t) {
  return (
    "rgb(" +
    [1, 3, 5]
      .map((i) =>
        Math.round(
          parseInt(a.slice(i, i + 2), 16) * (1 - t) +
            parseInt(b.slice(i, i + 2), 16) * t,
        ),
      )
      .join(",") +
    ")"
  );
}
const clamp = (v) => Math.min(1, Math.max(0, v));
function stageIndex(y) {
  return Math.min(stages.length - 1, Math.max(0, Math.floor(y / zoneHeight)));
}

export function zone(y) {
  return stages[stageIndex(y)][0];
}

export function drawSky(c, w, h, y, cam, u, dot, poly) {
  const level = y / zoneHeight;
  const i = stageIndex(y);
  const a = stages[i],
    b = stages[i + 1] ?? a;
  const t = clamp(level - i);
  const gradient = c.createLinearGradient(0, 0, 0, h);
  gradient.addColorStop(0, blend(a[1], b[1], t));
  gradient.addColorStop(1, blend(a[2], b[2], t));
  c.fillStyle = gradient;
  c.fillRect(0, 0, w, h);
  c.save();
  c.globalAlpha = clamp(3.25 - level);
  for (const r of [85, 67, 50])
    dot(w * 0.81, h * 0.28, r * u, r === 50 ? "#fff2a4" : "#fffbd633");
  c.globalAlpha = clamp(level - 3);
  if (c.globalAlpha) {
    for (let n = 1; n < 165; n++) {
      const x = (((n * 121.37 - cam * 0.025) % (w + 10)) + w + 10) % (w + 10);
      dot(x, h * ((n * n * 0.618) % 1), n % 11 === 0 ? 1.8 : 0.85, "#fffdf6");
    }
    dot(w * 0.8, h * 0.28, 42 * u, "#ffefda");
    for (const [x, dy, r] of [
      [-9, 12, 10],
      [16, -16, 8],
      [21, 4, 4],
      [-21, -9, 6],
    ])
      dot(w * 0.8 + x * u, h * 0.28 + dy * u, r * u, "#e5d5d4");
  }
  c.globalAlpha = clamp((level - 4.6) * 2.5);
  if (c.globalAlpha) {
    const r = Math.max(w, h) * 1.15;
    const horizon = h * (0.88 - 0.16 * c.globalAlpha);
    const ocean = c.createLinearGradient(0, horizon, 0, h);
    ocean.addColorStop(0, "#9ff8ff");
    ocean.addColorStop(0.12, "#3176db");
    ocean.addColorStop(1, "#122562");
    c.shadowColor = "#4fefff";
    c.shadowBlur = 20;
    dot(w / 2, horizon + r, r, ocean);
    c.shadowBlur = 0;
    c.save();
    c.clip();
    for (let n = 0; n < 18; n++) {
      c.fillStyle = n % 2 ? "#ffffff40" : "#58deca73";
      c.beginPath();
      c.ellipse(
        ((((n * 237 - cam * 0.065) % (w + 240)) + w + 240) % (w + 240)) - 120,
        horizon + 15 + ((n * 43) % (h * 0.28)),
        80,
        9,
        Math.sin(n) * 0.3,
        0,
        2 * Math.PI,
      );
      c.fill();
    }
    c.restore();
  }
  // Parallax decorations use world coordinates and never consume gameplay randomness.
  const spacing = Math.max(210, 440 * u);
  for (
    let n = Math.floor((cam * 0.14) / spacing) - 1;
    n * spacing - cam * 0.14 < w + spacing;
    n++
  ) {
    const x = (n + 0.5) * spacing - cam * 0.14;
    c.save();
    c.translate(x, h * (0.42 + 0.16 * Math.sin(n * 17)) + (level - 2) * 45);
    c.scale(Math.max(0.5, u), Math.max(0.5, u));
    c.globalAlpha = clamp((level - 1.85) * 6) * clamp((3 - level) * 4);
    if (c.globalAlpha) {
      c.fillStyle = "#80554e";
      c.fillRect(-8, 39, 16, 11);
      poly("#745161", -10, 21, -7, 43, -5, 43, -8, 21);
      poly("#745161", 10, 21, 7, 43, 5, 43, 8, 21);
      for (const width of [28, 19, 9]) {
        c.fillStyle = width === 19 ? "#fff1ca" : n % 2 ? "#de5473" : "#2489a5";
        c.beginPath();
        c.moveTo(0, -36);
        c.bezierCurveTo(width * 1.42, -36, width, 15, 6, 30);
        c.lineTo(-6, 30);
        c.bezierCurveTo(-width, 15, -width * 1.42, -36, 0, -36);
        c.fill();
      }
    }
    c.globalAlpha = clamp((level - 2.85) * 6) * clamp((4 - level) * 4);
    if (c.globalAlpha) {
      c.translate(85, -90);
      c.rotate(-0.14);
      poly("#ffffff65", -210, 4, 0, -2, 0, 1);
      poly(
        "#e0e8ff",
        -42,
        -16,
        -34,
        -16,
        -19,
        -4,
        30,
        -4,
        43,
        1,
        30,
        5,
        -35,
        5,
      );
      poly("#97a8d2", 10, 1, -13, 18, -22, 18, -8, 1);
      for (let k = -14; k < 28; k += 6) dot(k, -0.5, 1.4, "#505e9a");
    }
    c.restore();
  }
  c.restore();
}
