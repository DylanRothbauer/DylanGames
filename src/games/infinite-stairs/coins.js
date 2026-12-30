import { width, drop, radius, startX } from "./physics.js";

// Keep missed coins behind the ball for the zoomed-out camera.
const windowSize = 36 * width;
export function coinField(points, random = Math.random) {
  let next = 1;
  let candidate = 0;
  function update(ball) {
    while (next * width < ball.x + windowSize) {
      const x = startX + (next + random() * 1.4) * width;
      const height = 55 + random() * (next === 1 ? 125 : 165 + random() * 450);
      points.push({ x, y: Math.ceil(x / width) * drop - height });
      next += 3;
    }
    // The ball only moves forward. Skip misses without removing their artwork.
    while (points[candidate].x < ball.x - radius - 14) candidate++;
    while (points[0].x < ball.x - windowSize) {
      points.shift();
      candidate--;
    }
    const coin = points[candidate];
    if (Math.hypot(ball.x - coin.x, ball.y - coin.y) <= radius + 14) {
      points.splice(candidate, 1);
      return 1;
    }
    return 0;
  }
  return { points, update };
}
