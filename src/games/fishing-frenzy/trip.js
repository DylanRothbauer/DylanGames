export const tiers = [
  "Common",
  "Uncommon",
  "Rare",
  "Epic",
  "Legendary",
  "Mythical",
  "Secret",
  "Celestial",
];
const scarcity = 1.18;
function distribution(weights) {
  const scaled = weights.map((w) => w ** scarcity);
  const sum = scaled.reduce((a, b) => a + b, 0);
  return scaled.map((w) => w / sum);
}
// Common takes the balance, so boosting other tiers never changes their ratios.
function castOdds(multiplier) {
  const other = [
    1 / 4,
    1 / 12,
    1 / 75,
    1 / 500,
    1 / 5000,
    1 / 50000,
    1 / 500000,
  ].map((p) => p * multiplier);
  return [1 - other.reduce((a, b) => a + b, 0), ...other];
}
export const normalOdds = castOdds(1);
export const perfectOdds = castOdds(1.05);
// Undo the mutation exponent on tier odds for integer comparison with
// the original mutation weights. Keep these rounded factors in firestore.rules.
const rankTiers = normalOdds.map((p) => Math.round(p ** (1 / scarcity) * 1e7));
export const mutations = [
  "Normal",
  "Rainbow",
  "Golden",
  "Frozen",
  "Radioactive",
  "Magma",
  "Galaxy",
  "Glitched",
  "Coder",
];
const rankMutations = [8134, 1000, 500, 200, 100, 50, 10, 5, 1];
export const mutationOdds = distribution(rankMutations);
const appearanceWeights = {
  ...Object.fromEntries(mutations.map((name, i) => [name, rankMutations[i]])),
  Albino: 100,
  Shadow: 10,
};
export function rarityChance(tier, mutation = "Normal", perfect = false) {
  const index = mutations.indexOf(mutation);
  return index < 0
    ? 0
    : (perfect ? perfectOdds : normalOdds)[tier] * mutationOdds[index];
}
export const percent = (n) =>
  (n * 100).toLocaleString("en-US", { maximumSignificantDigits: 4 }) + "%";
export const frequency = (n) =>
  n
    ? "1 in " +
      (1 / n).toLocaleString("en-US", {
        maximumFractionDigits: n > 0.1 ? 2 : 0,
      })
    : "Retired mutation";
export function rarityRank({ tier, mutation = "Normal", weight }) {
  // Leave five digits for tenths of a pound. The new range is above legacy ranks.
  const chance = rankTiers[tier] * appearanceWeights[mutation];
  return (60000000000 - chance) * 100000 + Math.round(weight * 10);
}
function roll(weights, random) {
  let ticket = random();
  for (let i = 0; i < weights.length - 1; i++)
    if ((ticket -= weights[i]) < 0) return i;
  return weights.length - 1;
}
// Shallow and deep species share each tier. Weight ranges are in pounds.
export const species = [
  ["bluegill", "Bluegill", 0.3, 3, "#69cebe", "#247795"],
  ["perch", "Yellow Perch", 0.4, 5, "#ffd967", "#dc692a"],
  ["bass", "Striped Bass", 2, 46, "#b0db80", "#2a856d"],
  ["catfish", "Blue Catfish", 5, 105, "#9ab8e2", "#395590"],
  ["clown", "Clownfish", 0.1, 0.6, "#ff9148", "#e44b22"],
  ["tuna", "Bluefin Tuna", 80, 990, "#80cbef", "#254889"],
  ["puffer", "Golden Puffer", 1, 12, "#ffe164", "#ff872d"],
  ["sword", "Swordfish", 90, 1180, "#65ecf3", "#3651bf"],
  ["koi", "Sunburst Koi", 5, 78, "#fff4cc", "#ff552f"],
  ["shark", "Great White", 1100, 4200, "#90a7c5", "#45597e"],
  ["dragon", "Jade Dragon", 140, 850, "#58ffc8", "#12858d"],
  ["abyss", "Abyssal Angler", 400, 6500, "#b696ff", "#643ba7"],
  ["veil", "Moonveil Ray", 45, 610, "#c190ff", "#563da0"],
  ["kraken", "Kraken", 1500, 8400, "#fa6692", "#97315c"],
  ["nova", "Nova Koi", 8, 320, "#ffaf64", "#dd527d"],
  ["leviathan", "Star Leviathan", 2500, 9800, "#549afc", "#4336a1"],
].map(([id, name, min, max, color, fin], index) => ({
  id,
  name,
  min,
  max,
  color,
  fin,
  tier: Math.floor(index / 2),
  deep: index % 2 === 1,
}));

export function newTrip() {
  return {
    phase: "aim",
    started: false,
    left: 90,
    age: 0,
    power: 0,
    fish: null,
    catches: [],
    lost: 0,
    score: 0,
    holding: false,
    notice: "",
    progress: 0,
  };
}
const clamp = (n) => Math.min(1, Math.max(0, n));
function enter(s, phase) {
  s.age = 0;
  s.phase = phase;
  s.holding = false;
}
export function draw(power, random = Math.random) {
  const deep = power >= 0.5;
  const perfect = Math.abs(power - (deep ? 0.83 : 0.33)) <= 0.055;
  const tier = roll(perfect ? perfectOdds : normalOdds, random);
  const type = species[tier * 2 + Number(deep)];
  const size = random() ** 1.6;
  return {
    ...type,
    mutation: mutations[roll(mutationOdds, random)],
    perfect,
    size,
    weight: Math.round((type.min + (type.max - type.min) * size) * 10) / 10,
  };
}
export function press(s, random = Math.random) {
  if (s.phase === "aim") {
    s.started = true;
    s.fish = draw(s.power, random);
    s.wait = 1.2 + random() * 1.65;
    s.seed = random() * Math.PI * 2;
    s.progress = 0;
    s.notice = s.fish.perfect ? "Perfect cast! Better rarity odds." : "";
    enter(s, "cast");
  } else if (s.phase === "bite") {
    enter(s, "reel");
    s.tension = 0.43;
    s.stress = 0;
    s.sweet = 0;
    s.holding = true;
  } else if (s.phase === "reel") s.holding = true;
}
export function zone(tier) {
  return [0.29 + 0.024 * tier, 0.76 - 0.021 * tier];
}
function finish(s, reason) {
  if (reason) {
    s.lost++;
    s.notice = reason;
  } else {
    const f = s.fish;
    const accuracy = clamp(s.sweet / s.age);
    const points = Math.round(
      [50, 100, 200, 400, 800, 1600, 3200, 6400][f.tier] *
        (1 + f.size * 0.6 + accuracy * 0.4),
    );
    s.catches.push({ ...f, points, accuracy });
    s.score += points;
    s.notice = f.name + " +" + points;
  }
  enter(s, "result");
}
function fight(s, dt) {
  const f = s.fish,
    t = f.tier;
  const [lo, hi] = zone(t);
  const cycle = s.age * (3 + t * 0.45 + (f.deep ? 0.3 : 0)) + s.seed;
  const pull =
    (0.12 + t * 0.055) * Math.sin(cycle) +
    (0.08 + t * 0.05) * Math.max(0, Math.sin(cycle * 1.7)) ** 4;
  s.tension = clamp(s.tension + dt * ((s.holding ? 0.58 : -0.48) + pull));
  const sweet = s.tension >= lo && s.tension <= hi;
  const danger = s.tension > 0.86 || s.tension < 0.12;
  if (sweet) s.sweet += dt;
  s.stress = clamp(s.stress + dt * (danger ? 1.18 : -0.85));
  s.progress = clamp(
    s.progress +
      dt *
        (sweet
          ? 1 / ([1.8, 2.6, 3.6, 4.8, 6.3, 8, 9, 10][t] + f.size * 0.65)
          : danger
            ? -0.16
            : 0),
  );
  if (s.stress >= 1)
    finish(s, s.tension > 0.86 ? "Line snapped!" : "Fish slipped away!");
  else if (s.progress >= 1) finish(s);
}
export function advance(s, seconds) {
  if (s.phase === "over") return;
  // The meter loops freely before the first cast, even after a long inactive tab.
  if (!s.started) seconds %= 2.7;
  if (s.started && seconds >= s.left) {
    seconds = s.left;
    s.left = 0;
  } else if (s.started) s.left -= seconds;
  // Substeps keep bursts of resistance consistent across display refresh rates.
  while (seconds > 0) {
    const dt = Math.min(seconds, 1 / 120);
    seconds -= dt;
    s.age += dt;
    switch (s.phase) {
      case "aim":
        s.power = 1 - Math.abs(((s.age / 1.35) % 2) - 1);
        break;
      case "cast":
        if (s.age >= 0.8) enter(s, "wait");
        break;
      case "wait":
        if (s.age >= s.wait) enter(s, "bite");
        break;
      case "bite":
        if (s.age >= 1.55 - s.fish.tier * 0.1) finish(s, "Missed the bite!");
        break;
      case "reel":
        fight(s, dt);
        break;
      case "result":
        if (s.age >= 1.55) {
          enter(s, "aim");
          s.notice = "";
          s.power = 0;
          s.fish = null;
        }
    }
  }
  if (s.left <= 0) enter(s, "over");
}
export function records(catches) {
  const heavier = (a, b) => (a.weight > b.weight ? a : b);
  return {
    heaviest: catches.length ? catches.reduce(heavier) : null,
    rarest: catches.length
      ? catches.reduce((a, b) => (rarityRank(a) > rarityRank(b) ? a : b))
      : null,
  };
}
