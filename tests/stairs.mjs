import { coinField } from "../src/games/infinite-stairs/coins.js";
import assert from "node:assert/strict";
import {
  distanceAt,
  launch,
  advance,
  width,
  radius,
  drop,
  stepTime,
} from "../src/games/infinite-stairs/physics.js";

const origin = launch(35).x;
assert.equal(distanceAt(origin), 0);
assert.equal(distanceAt(origin + width / 2), 0.5);
assert.equal(distanceAt(origin + 3 * width), 3);

function impact(x, vy) {
  const p = { ...launch(30), x, y: -radius - 1, vx: 200, vy };
  const hit = advance(p);
  return { p, hit };
}
const flat = impact(-50, 400),
  corner = impact(-3, 400),
  steep = impact(-3, 800);
assert(!flat.hit.corner && flat.p.vx < 120 && flat.p.vy < 0);
assert(corner.hit.corner && corner.p.vx > 300);
assert(steep.p.vy < corner.p.vy);
const graze = { ...launch(30), x: 10, y: -14, vx: 100, vy: 700 };
assert(advance(graze).corner);
const points = [];
const field = coinField(points, () => 0.5);
assert.equal(field.update(launch(30)), 0);
const first = points[0];
assert.equal(field.update(first), 1);
assert.equal(field.update(first), 0);
const [missed, nextCoin] = points;
assert.equal(field.update({ x: missed.x + 45, y: missed.y - 120 }), 0);
assert(points.includes(missed));
assert.equal(field.update(nextCoin), 1);
assert(points.includes(missed));
assert(!points.includes(nextCoin));
field.update({ x: missed.x + 40 * width, y: 0 });
assert(!points.includes(missed));
let farthest = 0,
  collected = 0;
for (let i = 60; i <= 780; i++) {
  const ball = launch(i / 10);
  const coins = coinField([], () => (i % 100) / 100);
  let gold = 0;
  for (let n = 0; !ball.done && n < 180 / stepTime; n++) {
    const previous = ball.score;
    advance(ball);
    gold += coins.update(ball);
    assert(ball.score >= previous && ball.vx >= 0);
  }
  assert(ball.done);
  const distance = Number(distanceAt(ball.x).toFixed(1));
  assert(ball.corners <= distance + 1);
  assert(gold <= distance / 3 + 1);
  collected += gold;
  assert.equal(ball.y, ball.score * drop - radius);
  assert(ball.x <= ball.score * width);
  farthest = Math.max(farthest, ball.score);
}
assert(farthest > 50 && collected > 0);
console.log("721 trajectories settled. Farthest step:", farthest);
