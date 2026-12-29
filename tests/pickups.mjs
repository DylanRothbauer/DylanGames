import assert from "node:assert/strict";
import {
  createPickups,
  extendPickups,
  collect,
  advance,
} from "../src/games/paper-flight/flight.js";

let seed = 42;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const start = () => {
  const field = createPickups(random);
  extendPickups(field, 0, 2.8, 40, 20);
  return field;
};
const field = start();
assert.notDeepEqual(field.items, start().items);
const opening = field.items.slice();
extendPickups(field, 5, 110, 40, 20);
assert.deepEqual(field.items.slice(0, opening.length), opening);
const high = field.items.find((i) => i.y > 100);
assert.equal(collect({ ...high, vx: 10, vy: 0 }, field.items), high);
extendPickups(field, 5, 5, 40, 20);
extendPickups(field, 5, 110, 40, 20);
assert.equal(collect({ ...high }, field.items), undefined);
extendPickups(field, 900, 90, 40, 20);
assert(field.items.some((i) => i.x > 900 && i.y > 90));
assert(!field.items.includes(high));

let hits = 0;
for (let run = 0; run < 100; run++) {
  const course = start();
  const plane = { x: 0, y: 2.8, vx: 24, vy: 32, pitch: -1 };
  for (let tick = 0; tick < 120 * 90 && !plane.touched; tick++) {
    if (tick % 8 === 0) extendPickups(course, plane.x, plane.y, 40, 20);
    advance(plane, 1 / 120);
    if (collect(plane, course.items, random) && plane.y > 25) hits++;
  }
  assert(plane.touched);
}
assert(hits > 0);
console.log("100 flights landed. Pickups collected above 25 m:", hits);
import { extendGround, collectCoin } from "../src/games/paper-flight/flight.js";
const pads = [];
extendGround(pads, 0, random);
const firstCoin = pads[0].coins[0];
assert.equal(collectCoin({ x: firstCoin.x, y: 3 }, pads), false);
assert.equal(collectCoin({ x: firstCoin.x, y: 0 }, pads), true);
assert.equal(collectCoin({ x: firstCoin.x, y: 0 }, pads), false);
extendGround(pads, 1000, random);
for (const pad of pads) {
  assert(pad.coins.length <= 2);
  for (const coin of pad.coins) {
    assert(pads.every((other) => Math.abs(other.x - coin.x) >= 3.49));
  }
}
assert(pads.some((pad) => pad.coins.some((coin) => coin.x > 1000)));
const coursePads = [];
extendGround(coursePads, 21000, random);
const density = coursePads.flatMap((pad) => pad.coins).length / coursePads.length;
assert(density > 0.9 && density < 1.1);
assert(coursePads.some((pad) => !pad.coins.length));
assert(coursePads.some((pad) => pad.coins.length === 2));
console.log("Ground coin spacing, low collection and duplicates passed");

const glider = () => ({ x: 10, y: 100, vx: 15, vy: -5, pitch: 0 });
function take(p, type) {
  const item = { x: p.x, y: p.y, type };
  assert.equal(
    collect(p, [item], () => 0.5),
    item,
  );
  assert.equal(collect(p, [item]), undefined);
}
const jumped = glider();
take(jumped, "portal");
assert.deepEqual(jumped, { ...glider(), x: 185 });
for (const [roll, meters] of [
  [0, 150],
  [0.999999, 200],
]) {
  const p = glider();
  collect(p, [{ ...p, type: "portal" }], () => roll);
  assert.equal(p.x, 10 + meters);
}
const boosted = glider();
take(boosted, "magnet");
const gold = [{ x: 14, coins: [{ x: 10 }] }];
assert(collectCoin(boosted, gold));
assert(!collectCoin(boosted, gold));
take(boosted, "jet");
take(boosted, "balloon");
for (let i = 0; i < 120; i++) advance(boosted, 1 / 120);
assert(boosted.y > 100 && boosted.vx > 15);
const light = glider(),
  normal = glider();
take(light, "feather");
advance(light, 1 / 120);
advance(normal, 1 / 120);
assert(light.vy > normal.vy);
for (const [type, seconds] of Object.entries({
  jet: 3,
  magnet: 5,
  balloon: 2.5,
  feather: 5,
})) {
  const p = glider();
  take(p, type);
  assert.equal(p[type], seconds);
  for (let tick = 0; tick <= seconds * 120; tick++) {
    p.y = 100;
    advance(p, 1 / 120);
  }
  assert.equal(p[type], 0);
  take(p, type);
  Object.assign(p, { y: 0.01, vy: -10 });
  advance(p, 1 / 120);
  assert(p.touched);
  assert.equal(p[type], 0);
}
console.log(
  "Portal momentum, magnetic gold, stacked boosts, gravity and timer resets passed",
);
