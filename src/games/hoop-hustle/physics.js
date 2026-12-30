export const dt = 1 / 240,
  radius = 18,
  ground = 430,
  half = 46;
const gravity = 920;
export function ready() {
  return {
    x: 104,
    y: 394,
    vx: 0,
    vy: 0,
    spin: 0,
    time: 0,
    bank: false,
    rim: false,
    made: false,
    done: false,
  };
}
const tiers = [
  { name: "Rookie", from: 0, dots: 10, rate: 0, rise: 0, drift: 0 },
  { name: "Starter", from: 3, dots: 10, rate: 1.5, rise: 30, drift: 0 },
  { name: "Pro", from: 8, dots: 9, rate: 2, rise: 43, drift: 16 },
  { name: "All-Star", from: 15, dots: 8, rate: 2.5, rise: 55, drift: 30 },
];
export function difficulty(hits) {
  return tiers.findLast((tier) => hits >= tier.from);
}
export function target(hits, time) {
  const x = [472, 420, 505, 450, 492, 395, 480][hits % 7];
  const base = [224, 194, 234, 216, 210, 192, 228][hits % 7];
  const { rate, rise, drift } = difficulty(hits);
  const angle = rate * time;
  return {
    x: x + drift * Math.cos(angle),
    vx: -drift * rate * Math.sin(angle),
    y: base + rise * Math.sin(angle),
    vy: rise * rate * Math.cos(angle),
  };
}
export function shot(dx, dy) {
  const scale = Math.min(3.6, 860 / Math.hypot(dx, dy));
  return { ...ready(), vx: dx * scale, vy: dy * scale };
}
export function preview(b, t) {
  return { x: b.x + b.vx * t, y: b.y + b.vy * t + (gravity * t * t) / 2 };
}
// Resolve contact in the frame of the moving basket.
function contact(b, x, y, r, hoop, bounce) {
  const dx = b.x - x,
    dy = b.y - y,
    d = Math.hypot(dx, dy);
  if (d >= radius + r || !d) return false;
  const nx = dx / d,
    ny = dy / d;
  b.x = x + nx * (radius + r);
  b.y = y + ny * (radius + r);
  const speed = (b.vx - hoop.vx) * nx + (b.vy - hoop.vy) * ny;
  if (speed < 0) {
    b.vx -= (1 + bounce) * speed * nx;
    b.vy -= (1 + bounce) * speed * ny;
  }
  return true;
}
export function advance(b, h) {
  if (b.done) return;
  const before = b.y - h.y + h.vy * dt;
  b.time += dt;
  b.x += b.vx * dt;
  b.y += b.vy * dt + (gravity * dt * dt) / 2;
  b.vy += gravity * dt;
  b.spin += (b.vx * dt) / 48;
  if (!b.made) {
    const board = h.x + half + 12;
    const closest = Math.max(h.y - 116, Math.min(h.y + 10, b.y));
    if (contact(b, board, closest, 5, h, 0.73)) b.bank = true;
    for (const side of [-1, 1]) {
      if (contact(b, h.x + side * half, h.y, 4, h, 0.68)) b.rim = true;
    }
    if (
      before < 0 &&
      b.y >= h.y &&
      b.vy > 0 &&
      b.vy > h.vy &&
      Math.abs(b.x - h.x) <= half - radius
    ) {
      b.made = true;
      b.vx *= 0.24;
      b.vy *= 0.68;
    }
  }
  if (b.made && b.y < h.y + 68) {
    b.vx += (h.x - b.x) * 35 * dt;
    b.vx *= Math.exp(-7 * dt);
  }
  if (
    b.y >= ground - radius ||
    b.x < -radius ||
    b.x > 640 + radius ||
    b.time > 4
  ) {
    b.y = Math.min(b.y, ground - radius);
    b.done = true;
  }
}
export function result(b, streak) {
  if (!b.made) return { points: 0, streak: 0, label: "Miss" };
  if (b.bank || b.rim)
    return { points: 2, streak: 0, label: b.bank ? "Bank shot" : "Bucket" };
  const next = streak + 1;
  return { points: 2 * Math.min(next, 5), streak: next, label: "Swish" };
}
