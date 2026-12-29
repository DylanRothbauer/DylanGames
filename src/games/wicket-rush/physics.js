export const startX = 182,
  ground = 331,
  edge = 200,
  tile = 60;
const gravity = 850,
  angle = (42 * Math.PI) / 180;
export function board(random = Math.random) {
  const pool = Array.from({ length: 10 }, (_, i) => i);
  function draw() {
    return pool.splice(Math.floor(random() * pool.length), 1)[0];
  }
  const tiles = Array(10).fill(null);
  const positions = tiles.map((_, i) => i);
  for (let i = 0; i < 5; i++) {
    const [slot] = positions.splice(Math.floor(random() * positions.length), 1);
    tiles[slot] = draw();
  }
  return tiles;
}
const drag = 260;
export function launch(power) {
  const speed = Math.sqrt(16000 + power * 327000);
  return {
    x: startX,
    y: ground,
    vx: speed * Math.cos(angle),
    vy: -speed * Math.sin(angle),
    contacts: 0,
  };
}
// Predict with the same bounce and rolling model used during play.
export function target(power) {
  const ball = launch(power);
  move(ball, Infinity);
  return ball.x;
}
export function move(ball, dt) {
  if (ball.vx === 0) return;
  while (ball.contacts < 3) {
    const impact =
      (Math.sqrt(ball.vy ** 2 + 2 * gravity * (ground - ball.y)) - ball.vy) /
      gravity;
    const t = Math.min(dt, impact);
    ball.x += ball.vx * t;
    ball.y += ball.vy * t + (gravity * t * t) / 2;
    ball.vy += gravity * t;
    if (dt < impact) return;
    dt -= t;
    ball.y = ground;
    ball.contacts++;
    ball.vx *= [0, 0.7, 0.85, 0.88][ball.contacts];
    ball.vy = ball.contacts === 3 ? 0 : -ball.vy * 0.3;
  }
  // Integrate constant rolling resistance up to the instant the ball stops.
  const stop = ball.vx / drag;
  const t = Math.min(dt, stop);
  ball.x += t * (ball.vx - (drag * t) / 2);
  if (dt < stop) {
    ball.vx -= drag * t;
    return;
  }
  ball.vx = 0;
  return Math.floor((ball.x - edge) / tile);
}

export function coinTiles(tiles, random = Math.random) {
  const safe = tiles.flatMap((v, i) => (v === null ? [] : [i]));
  const count = random() < 0.35 ? 2 : 1;
  return Array.from(
    { length: count },
    () => safe.splice(Math.floor(random() * safe.length), 1)[0],
  );
}

// Sweep the ball's center across each frame so a fast shot can't skip a coin.
export function collectCoins(marked, from, ball, stoppedTile) {
  const dx = ball.x - from.x,
    dy = ball.y - from.y;
  const lengthSquared = dx * dx + dy * dy;
  let collected = 0;
  for (let i = marked.length - 1; i >= 0; i--) {
    const x = edge + (marked[i] + 0.5) * tile - from.x,
      y = 325 - from.y;
    const t = lengthSquared
      ? Math.max(0, Math.min(1, (x * dx + y * dy) / lengthSquared))
      : 0;
    // The ball has a 13px radius and the coin has an 18px radius.
    if (marked[i] === stoppedTile || Math.hypot(x - t * dx, y - t * dy) <= 31) {
      marked.splice(i, 1);
      collected++;
    }
  }
  return collected;
}
