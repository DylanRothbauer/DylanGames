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
    if (collect(plane, course.items) && plane.y > 25) hits++;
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
  assert(pad.coins.length >= 1 && pad.coins.length <= 3);
  for (const coin of pad.coins) {
    assert(pads.every((other) => Math.abs(other.x - coin.x) >= 3.49));
  }
}
assert(pads.some((pad) => pad.coins.some((coin) => coin.x > 1000)));
console.log("Ground coin spacing, low collection and duplicates passed");
