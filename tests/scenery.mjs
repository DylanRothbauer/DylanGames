import { profile } from "../src/profile.js";
import assert from "node:assert/strict";
import { milestones, crossed } from "../src/games/paper-flight/records.js";
import { zone } from "../src/games/paper-flight/sky.js";
import { planes } from "../src/games/paper-flight/plane.js";
import { trails } from "../src/games/paper-flight/trails.js";
const rows = milestones(100, [
  { name: "A", best: 100 },
  { name: "B", best: 60 },
]);
assert.equal(milestones(0, []).length, 0);
assert.equal(crossed(rows, 0, 60).length, 0);
assert.equal(crossed(rows, 60, 101).length, 3);
assert.equal(crossed(rows, 101, 102).length, 0);
assert.equal(rows.filter((row) => row.personal).length, 1);
assert.deepEqual([0, 50, 100, 150, 200, 250, 310, 150, 1].map(zone), [
  "Meadows",
  "Cloud banks",
  "Balloon skies",
  "Jet stream",
  "Starlight",
  "Orbit",
  "Orbit",
  "Jet stream",
  "Meadows",
]);
for (const altitude of [50, 100, 150, 200, 250]) {
  assert.notEqual(zone(altitude - 0.01), zone(altitude));
  assert.equal(zone(altitude), zone(altitude + 49.99));
}
const ids = [...planes, ...trails].map((t) => t.id);
assert.equal(new Set(ids).size, ids.length);
console.log("Milestones, altitude transitions and item IDs passed");

const paid = [...planes, ...trails, ...profile.items].filter(
  (item) => item.price > 0,
);
assert.equal(paid.length, 63);
assert.equal(
  new Set(profile.items.map((item) => item.id)).size,
  profile.items.length,
);
assert.equal(Math.min(...paid.map((item) => item.price)), 250);
