import { species, rarityRank } from "./trip.js";

export const fishById = Object.fromEntries(species.map((f) => [f.id, f]));
export const legacyRankLimit = 1e13;
export function rankEntry(row) {
  const f = row.records.rarest;
  return rarityRank({ ...f, tier: fishById[f.id].tier });
}
export const rankings = {
  best: "Highest score",
  "records.heaviest.weight": "Heaviest catch",
  "records.rarest.rank": "Rarest catch",
};

export function addTrip(old, previous, score, { catches, lost }, now) {
  const game = (previous?.plays ?? 0) + 1;
  const dex = { ...old?.dex };
  const records = { ...previous?.records };
  // Older trips only retained individual weights for the two record catches.
  function consider({ id, weight, mutation = "Normal" }) {
    const rank = rarityRank({ tier: fishById[id].tier, weight, mutation });
    if (!records.rarest || rank > records.rarest.rank)
      records.rarest = { id, weight, mutation, rank };
  }
  if (records.rarest && records.rarest.rank < legacyRankLimit) {
    const oldRare = records.rarest;
    delete records.rarest;
    consider(oldRare);
    consider(records.heaviest);
  }
  for (const { id, weight, mutation = "Normal" } of catches) {
    const entry = dex[id];
    const variants = entry?.variants ?? { Normal: entry?.count ?? 0 };
    dex[id] = {
      count: (entry?.count ?? 0) + 1,
      max: Math.max(entry?.max ?? 0, weight),
      first: entry?.first ?? now,
      variants: { ...variants, [mutation]: (variants[mutation] ?? 0) + 1 },
    };
    const record = { id, weight, mutation };
    consider(record);
    if (!records.heaviest || weight > records.heaviest.weight)
      records.heaviest = record;
  }
  return {
    records,
    career: {
      game,
      dex,
      points: (old?.points ?? 0) + score,
      caught: (old?.caught ?? 0) + catches.length,
      lost: (old?.lost ?? 0) + lost,
      most: Math.max(old?.most ?? 0, catches.length),
      recent: [...(old?.recent ?? []).slice(-9), { game, score }],
    },
  };
}
