export function launchSpeed(power) {
  return power === 100 ? 40 : 4 + 0.28 * power;
}

function step(p, dt) {
  // Air resistance and lift diminish as the glider slows.
  p.vx *= Math.exp(-0.15 * dt);
  const gravity = p.feather > 0 ? 4.9 : 9.81;
  p.vy += (0.006 * p.vx * p.vx - gravity - 0.32 * p.vy) * dt;
  if (p.rocket > 0) {
    p.vx = Math.min(46, p.vx + 21 * dt);
    p.vy = Math.min(18, p.vy + 9 * dt);
  }
  if (p.updraft > 0) {
    p.vy = Math.min(18, p.vy + 24 * dt);
  }
  if (p.jet > 0) p.vx = Math.min(46, p.vx + 12 * dt);
  if (p.balloon > 0 && p.vy < 6) p.vy += (6 - p.vy) * (1 - Math.exp(-5 * dt));
  for (const key of timed) if (p[key] > 0) p[key] = Math.max(0, p[key] - dt);
  const dy = p.vy * dt;
  p.x += p.vx * (p.y + dy < 0 ? -p.y / p.vy : dt);
  p.y = Math.max(0, p.y + dy);
}

export const durations = {
  rocket: 1.25,
  updraft: 1,
  magnet: 5,
  jet: 3,
  balloon: 2.5,
  feather: 5,
};
const timed = Object.keys(durations);
const pickupTypes = ["lift", "speed", "portal", ...timed];

// Each column remembers how high it has generated, even on descent.
export function createPickups(random = Math.random) {
  return { columns: [], items: [], nextX: 8 + random() * 3, random };
}

export function extendPickups(field, x, y, width, height) {
  if (!Number.isFinite(width + height) || width <= 0 || height <= 0) return;
  const { columns, items, random } = field;
  const behind = x - width - 6;
  if (columns.length && columns[0].x < behind) {
    while (columns.length && columns[0].x < behind) columns.shift();
    field.items = items.filter((item) => item.x >= behind - 3);
  }
  while (field.nextX < x + width + 90) {
    columns.push({ x: field.nextX, nextY: 2.5 + random() * 3 });
    // Spread out later pickups to keep long boost chains from lasting forever.
    field.nextX += 10 + random() * 5 + Math.min(68, field.nextX / 10);
  }
  for (const column of columns) {
    while (column.nextY < y + height + 10) {
      field.items.push({
        x: column.x + (random() - 0.5) * 5,
        y: column.nextY,
        type: pickupTypes[Math.floor(random() * pickupTypes.length)],
        taken: false,
      });
      column.nextY += 7 + random() * 4;
    }
  }
}

export function collect(plane, pickups, random = Math.random) {
  if (plane.y <= 0) return;
  const hit = pickups.find(
    (item) =>
      !item.taken &&
      Math.abs(item.x - plane.x) < 2.3 &&
      Math.hypot(item.x - plane.x, item.y - plane.y) <=
        (item.type === "updraft" ? 2.3 : 1.85),
  );
  if (!hit) return;
  hit.taken = true;
  if (timed.includes(hit.type)) plane[hit.type] = durations[hit.type];
  if (hit.type === "portal") plane.x += 150 + Math.floor(random() * 51);
  if (hit.type === "balloon") plane.vy = Math.max(0, plane.vy);
  if (hit.type === "speed") plane.vx = Math.min(46, plane.vx + 10);
  if (hit.type === "lift") plane.vy = Math.min(20, Math.max(10, plane.vy + 9));
  if (hit.type === "rocket") {
    plane.vy = Math.max(3, plane.vy);
  }
  if (hit.type === "updraft") {
    plane.vy = Math.max(0, plane.vy);
  }
  return hit;
}

// A glancing impact preserves more horizontal momentum than a nose dive.
export function advance(p, dt) {
  if (p.y === 0 && p.vy === 0) {
    const speed = Math.max(0, p.vx - (7 + 1.4 * p.vx) * dt);
    p.x += (p.vx + speed) * 0.5 * dt;
    p.vx = speed;
  } else {
    step(p, dt);
    if (p.y === 0) {
      const impact = -p.vy;
      const glide = p.vx / Math.hypot(p.vx, impact);
      p.vx *= 0.22 + 0.49 * glide;
      p.vy = impact > 4 ? Math.min(3.4, impact * (0.13 + 0.13 * glide)) : 0;
      p.touched = true;
      for (const key of timed) p[key] = 0;
    }
  }
  const target = p.touched
    ? -Math.atan2(p.vy, Math.max(9, p.vx))
    : -Math.atan2(p.vy, p.vx);
  p.pitch += (target - p.pitch) * (1 - Math.exp(-dt * 16));
  return p.y === 0 && p.vx === 0 && p.vy === 0 && Math.abs(p.pitch) < 0.01;
}

// Keep a small, persistent stretch of randomized ground ahead of the plane.
export function extendGround(pads, x, random = Math.random) {
  while (pads.length > 1 && pads[0].x < x - 80) pads.shift();
  let next = pads.at(-1)?.x ?? -9;
  while (next < x + 120) {
    next += 15 + random() * 12;
    // Reserve space around each pad and the launch flag.
    const start = pads.length ? pads.at(-1).x + 3.5 : 2.5;
    const end = next - 3.5;
    // Keep one opening coin. Later gaps average one coin, with occasional pairs.
    const roll = random();
    const count = pads.length ? Math.round(roll * 2) : 1;
    const first = start + random() * (end - start - 2 * (count - 1));
    const coins = Array.from({ length: count }, (_, i) => ({
      x: first + i * 2,
      taken: false,
    }));
    pads.push({
      coins,
      x: next,
      radius: 2,
      type: random() < 0.55 ? "trampoline" : "blast",
      used: false,
    });
  }
}

export function collectCoin(plane, pads) {
  const magnetic = plane.magnet > 0;
  if (!magnetic && plane.y > 1.45) return false;
  for (const pad of pads) {
    if (pad.x < plane.x || pad.x > plane.x + 28) continue;
    for (const coin of pad.coins) {
      if (
        !coin.taken &&
        Math.hypot(plane.x - coin.x, magnetic ? 0 : plane.y - 0.45) <= 1
      ) {
        coin.taken = true;
        return true;
      }
    }
  }
  return false;
}

export function recover(plane, pads) {
  if (!plane.touched || plane.y !== 0) return;
  const pad = pads.find((p) => !p.used && Math.abs(p.x - plane.x) <= p.radius);
  if (!pad) return;
  pad.used = true;
  plane.touched = false;
  if (pad.type === "trampoline") {
    plane.vy = 19;
    plane.vx = Math.max(12, plane.vx);
  } else {
    plane.vy = 12;
    plane.vx = Math.min(42, plane.vx + 23);
  }
  return pad;
}
