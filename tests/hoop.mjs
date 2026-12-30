import assert from "node:assert/strict";
import {
  advance,
  difficulty,
  dt,
  preview,
  result,
  shot,
  target,
} from "../src/games/hoop-hustle/physics.js";

function play(x, y, hits = 0, offset = 0) {
  const ball = shot(x, -y);
  for (let i = 1; !ball.done && i <= 5 / dt; i++) {
    advance(ball, target(hits, offset + i * dt));
  }
  assert(ball.done);
  return ball;
}

const swish = play(94, 184);
assert.deepEqual(result(swish, 0), { label: "Swish", points: 2, streak: 1 });
assert.equal(result(swish, 1).points, 4);
assert.equal(result(swish, 9).points, 10);
assert.deepEqual(result(play(94, 198), 3), {
  label: "Bank shot",
  points: 2,
  streak: 0,
});
assert.equal(result(play(94, 189), 1).label, "Bucket");
assert.deepEqual(result(play(36, 65), 3), {
  label: "Miss",
  points: 0,
  streak: 0,
});

const b = shot(94, -184);
const expected = preview(b, 0.5);
for (let i = 0; i < 120; i++) advance(b, target(0, 0));
assert(Math.hypot(b.x - expected.x, b.y - expected.y) < 1e-7);
assert.equal(target(2, 0).y, target(2, 1).y);
assert.notEqual(target(3, 0).y, target(3, 1).y);

assert.deepEqual(
  [0, 2, 3, 7, 8, 14, 15, 100].map((n) => difficulty(n).dots),
  [10, 10, 10, 10, 9, 9, 8, 8],
);
assert.equal(target(7, 0).x, target(7, 1).x);
assert.notEqual(target(8, 0).x, target(8, 1).x);
assert(target(15, 0).vy > target(14, 0).vy);
// Check each horizontal position at maximum movement speed, at several phases.
for (let hits = 21; hits < 28; hits++) {
  for (const offset of [0, 0.7, 1.4, 2.1]) {
    let made = false;
    for (let x = 65; x <= 120 && !made; x += 5) {
      for (let y = 155; y <= 235; y += 2) {
        if (play(x, y, hits, offset).made) {
          made = true;
          break;
        }
      }
    }
    assert(made);
  }
}
console.log("Hoop Hustle trajectories, scoring and moving targets passed.");
