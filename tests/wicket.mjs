import assert from "node:assert/strict";
import {
  board,
  coinTiles,
  collectCoins,
  edge,
  tile,
  launch,
  move,
  target,
  ground,
} from "../src/games/wicket-rush/physics.js";
const rolling = launch(1);
while (rolling.contacts < 3) assert.equal(move(rolling, 1 / 120), undefined);
const rollStart = rolling.x;
assert(rolling.vx > 0);
assert.equal(move(rolling, 1), 9);
assert(rolling.x - rollStart > tile);
const seen = new Set();
for (let i = 0; i <= 1000; i++) {
  const power = i / 1000;
  const expected = Math.floor((target(power) - edge) / tile);
  seen.add(expected);
  for (const fps of [20, 60, 144]) {
    const ball = launch(power);
    let hit;
    for (let n = 0; n < fps * 3 && hit === undefined; n++)
      hit = move(ball, 1 / fps);
    assert.equal(hit, expected);
    assert.equal(ball.vx, 0);
    assert(Math.abs(ball.x - target(power)) < 1e-7);
    assert.equal(move(ball, 1), undefined);
    for (let n = 0; n < fps; n++) move(ball, 1 / fps);
    assert.equal(ball.y, ground);
    assert.equal(ball.vy, 0);
  }
}
assert.deepEqual([...seen], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
for (let i = 0; i < 100; i++) {
  const row = board();
  const coins = coinTiles(row);
  assert([1, 2].includes(coins.length));
  assert.equal(new Set(coins).size, coins.length);
  assert(coins.every((i) => Number.isInteger(row[i])));
  assert.equal(row.length, 10);
  assert.equal(row.filter((x) => x === null).length, 5);
  assert.equal(new Set(row).size, 6);
}
console.log(
  "All ten tiles reachable, 3003 shot predictions and bounce checks passed",
);

const marked = [0, 1];
assert.equal(collectCoins(marked, { x: 180, y: 240 }, { x: 320, y: 240 }), 0);
assert.equal(collectCoins(marked, { x: 182, y: 331 }, { x: 321, y: 331 }), 2);
assert.equal(collectCoins(marked, { x: 182, y: 331 }, { x: 321, y: 331 }), 0);
assert.equal(collectCoins([0], { x: 182, y: 331 }, { x: 200, y: 331 }, 0), 1);
for (const fps of [20, 60, 144]) {
  const ball = launch(1),
    coins = [2, 7, 8];
  let hit,
    total = 0;
  while (hit === undefined) {
    const from = { ...ball };
    hit = move(ball, 1 / fps);
    total += collectCoins(coins, from, ball, hit);
  }
  assert.equal(hit, 9);
  assert.equal(total, 2);
  assert.deepEqual(coins, [2]);
}
console.log("Airborne misses, rolling pickups and single-credit stops passed");
