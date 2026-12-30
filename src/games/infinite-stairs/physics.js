export const width = 104,
  drop = 68,
  radius = 16,
  stepTime = 1 / 180;
const gravity = 1120;
export function launch(angle) {
  const a = (angle * Math.PI) / 180;
  return {
    x: startX,
    y: -radius,
    vx: 465 * Math.cos(a),
    vy: -465 * Math.sin(a),
    rolling: false,
    done: false,
    score: 0,
    corners: 0,
    spin: 0,
  };
}

// Sweep the ball against each tread and the exposed quarter-circle at its lip.
function contact(p, dx, dy) {
  if (dy <= 0) return;
  for (
    let i = Math.max(0, Math.floor((p.x - radius) / width));
    i <= Math.ceil((p.x + dx) / width);
    i++
  ) {
    const right = i * width,
      top = i * drop;
    const t = (top - radius - p.y) / dy;
    const x = p.x + t * dx;
    if (t >= 0 && t <= 1 && x <= right && x >= right - width)
      return { t, i, corner: x >= right - radius * 0.68 };
    const ox = p.x - right,
      oy = p.y - top;
    const a = dx * dx + dy * dy,
      b = ox * dx + oy * dy;
    const disc = b * b - a * (ox * ox + oy * oy - radius * radius);
    if (b >= 0 || disc < 0) continue;
    const hit = (-b - Math.sqrt(disc)) / a;
    if (hit >= 0 && hit <= 1 && ox + dx * hit >= 0 && oy + dy * hit <= 0)
      return { t: hit, i, corner: true };
  }
}

export function advance(p) {
  if (p.done) return;
  const dt = stepTime;
  if (p.rolling) {
    p.vx = Math.max(0, p.vx - 225 * dt);
    p.x += p.vx * dt;
    p.spin += (p.vx * dt) / radius;
    if (p.x >= p.score * width) {
      p.rolling = false;
      p.vx += 122;
      p.vy = -230;
      p.corners++;
      return { i: p.score, x: p.x, y: p.y + radius, corner: true, speed: 0 };
    } else if (!p.vx) p.done = true;
    return;
  }
  const dx = p.vx * dt,
    dy = p.vy * dt + 0.5 * gravity * dt * dt;
  const hit = contact(p, dx, dy);
  const fraction = hit?.t ?? 1;
  p.x += dx * fraction;
  p.y += dy * fraction;
  p.spin += (dx * fraction) / radius;
  p.vy += gravity * dt * fraction;
  if (!hit) return;
  p.score = hit.i;
  const incoming = p.vy;
  if (hit.corner) {
    p.corners++;
    p.vx = Math.min(735, p.vx * 1.13 + 122);
    const offset = Math.abs(p.x - hit.i * width) / radius;
    p.vy = -Math.min(850, 230 + 0.72 * incoming) * (1 - 0.16 * offset);
  } else {
    p.y = hit.i * drop - radius;
    p.vx *= 0.54;
    p.vy = -incoming * 0.44;
    if (-p.vy < 80) {
      p.vy = 0;
      p.rolling = true;
    }
  }
  return { ...hit, x: p.x, y: p.y + radius, speed: incoming };
}

export const startX = -62;

// Each tread spans one horizontal meter.
export function distanceAt(x) {
  return Math.max(0, (x - startX) / width);
}
