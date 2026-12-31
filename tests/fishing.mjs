import assert from "node:assert/strict";
import { addTrip } from "../src/games/fishing-frenzy/career.js";
import {
  advance,
  draw,
  newTrip,
  press,
  records,
  species,
  rarityRank,
  rarityChance,
  mutationOdds,
  normalOdds,
  perfectOdds,
  mutations,
} from "../src/games/fishing-frenzy/trip.js";

function bite(power, roll) {
  const t = newTrip();
  t.power = power;
  press(t, () => roll);
  assert.equal(t.phase, "cast");
  advance(t, 0.9);
  assert.equal(t.phase, "wait");
  advance(t, t.wait);
  assert.equal(t.phase, "bite");
  return t;
}
const idle = newTrip();
const coded = { id: "shark", tier: 4, weight: 1300, mutation: "Coder" };
const plain = { id: "leviathan", tier: 7, weight: 9000, mutation: "Normal" };
assert.equal(records([coded, plain]).rarest, coded);
assert.equal(records([coded, plain]).heaviest, plain);
const upgraded = addTrip(
  {},
  {
    plays: 1,
    records: { heaviest: plain, rarest: { ...plain, rank: 790000 } },
  },
  1200,
  { catches: [coded], lost: 0 },
  1,
);
assert.equal(upgraded.records.rarest.id, "shark");
assert.equal(upgraded.records.rarest.rank, rarityRank(coded));
// The new tier odds reverse the old Magma Tuna vs Normal Angler example.
const migrated = addTrip(
  {},
  {
    plays: 3,
    records: {
      heaviest: { id: "abyss", weight: 2145.4, mutation: "Normal" },
      rarest: {
        id: "tuna",
        weight: 608.6,
        mutation: "Magma",
        rank: (100000000 - 1400 * 50) * 100000 + 6086,
      },
    },
  },
  0,
  { catches: [], lost: 0 },
  2,
);
assert.equal(migrated.records.rarest.id, "abyss");
const first = addTrip(
  null,
  null,
  120,
  { catches: [{ id: "bluegill", weight: 1.2 }], lost: 1 },
  100,
);
const next = addTrip(
  first.career,
  { records: first.records, plays: 1 },
  320,
  {
    catches: [
      { id: "bluegill", weight: 1.6 },
      { id: "perch", weight: 4.2 },
      { id: "bass", weight: 2.1 },
    ],
    lost: 2,
  },
  200,
);
assert.deepEqual(next.career.dex.bluegill, {
  count: 2,
  max: 1.6,
  first: 100,
  variants: { Normal: 2 },
});
for (const [power, expected] of [
  [0.2, normalOdds],
  [0.83, perfectOdds],
]) {
  for (const [weights, appearance] of [
    [expected, false],
    [mutationOdds, true],
  ]) {
    let start = 0;
    for (const [i, w] of weights.entries()) {
      assert(w > 0);
      for (const offset of [0.0001, 0.5, 0.9999]) {
        const f = draw(power, () => start + w * offset);
        assert.equal(appearance ? mutations.indexOf(f.mutation) : f.tier, i);
      }
      start += w;
    }
    assert(Math.abs(1 - start) < 1e-12);
  }
}
const combos = normalOdds.flatMap((_, tier) =>
  mutations.map((mutation) => ({ tier, mutation, weight: 1 })),
);
for (const a of combos)
  for (const b of combos) {
    const ratio =
      rarityChance(b.tier, b.mutation) / rarityChance(a.tier, a.mutation);
    assert.equal(
      Math.sign(rarityRank(a) - rarityRank(b)),
      Math.abs(ratio - 1) < 1e-12 ? 0 : Math.sign(ratio - 1),
    );
  }
assert.equal(normalOdds[4], 1 / 500);
assert.equal(normalOdds[7], 1 / 500000);
for (let i = 1; i < 8; i++) assert.equal(perfectOdds[i], normalOdds[i] * 1.05);
assert(
  combos.every(
    (c) => Number.isSafeInteger(rarityRank(c)) && rarityRank(c) > 1e13,
  ),
);
assert(mutationOdds[8] < 0.00003);
assert.equal(next.career.dex.perch.first, 200);
assert.equal(next.records.heaviest.id, "perch");
assert.equal(next.records.rarest.id, "bass");
assert.equal(next.career.lost, 3);
assert.equal(next.career.points, 440);
const tie = addTrip(
  next.career,
  { records: next.records, plays: 2 },
  160,
  { catches: [{ id: "catfish", weight: 15 }], lost: 0 },
  300,
);
assert.equal(tie.records.rarest.id, "catfish");
advance(idle, 1000);
assert.equal(idle.left, 90);
assert.equal(draw(0.33, () => 0.64).tier, 1);
assert.equal(draw(0.15, () => 0.4).tier, 0);
assert(draw(0.83, () => 0.6).perfect);
const seen = new Set();
for (const power of [0.16, 0.72]) {
  for (const roll of normalOdds.map(
    (w, i) => normalOdds.slice(0, i).reduce((a, b) => a + b, 0) + w / 2,
  )) {
    const t = bite(power, roll);
    const f = t.fish;
    seen.add(f.name);
    assert(f.weight >= f.min && f.weight <= f.max);
    press(t);
    for (let i = 0; i < 200 && t.phase === "reel"; i++) {
      if (t.tension < 0.48) press(t);
      if (t.tension > 0.58) t.holding = false;
      advance(t, 0.1);
    }
    assert.equal(t.catches.length, 1, f.name);
    assert.equal(t.score, t.catches[0].points);
    advance(t, 2);
    assert.equal(t.phase, "aim");
    advance(t, 90);
    assert.equal(t.phase, "over");
    assert.equal(t.left, 0);
    press(t);
    assert.equal(t.phase, "over");
  }
}
assert.equal(seen.size, species.length);
for (const behavior of ["late", "hold", "release", "timeout"]) {
  const t = bite(0.2, 0.1);
  if (behavior !== "late") press(t);
  if (behavior === "release") t.holding = false;
  if (behavior === "timeout") t.left = 0.15;
  advance(t, 2);
  assert.equal(t.score, 0);
  assert.equal(t.lost, behavior === "timeout" ? 0 : 1);
  if (behavior === "timeout") assert.equal(t.phase, "over");
}
const big = { tier: 1, weight: 50 },
  rare = { tier: 4, weight: 1 };
assert.deepEqual(records([rare, big, { tier: 4, weight: 0.5 }]), {
  heaviest: big,
  rarest: rare,
});
assert.deepEqual(records([]), { heaviest: null, rarest: null });
console.log(
  "Fishing Frenzy passed for all 16 species, mutations, casting, escape, timer and records.",
);
