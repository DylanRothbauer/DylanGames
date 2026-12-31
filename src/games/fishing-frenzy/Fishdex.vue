<script setup>
import CatchOdds from "./CatchOdds.vue";
import Fish from "./Fish.vue";
import {
  species,
  tiers,
  mutations,
  mutationOdds,
  percent as odds,
  frequency,
  rarityChance,
  normalOdds,
  perfectOdds,
} from "./trip.js";
import { ref } from "vue";
import { fishById } from "./career.js";
const props = defineProps({ dex: Object, records: Object });
const selected = ref({});
function variants(id) {
  const entry = props.dex[id];
  return [...mutations, "Albino", "Shadow"].filter(
    (m) => entry?.variants?.[m] || (entry && !entry.variants && m === "Normal"),
  );
}
const date = (timestamp) =>
  timestamp?.toDate?.().toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
</script>
<template>
  <div class="dex">
    <h2>Fishdex</h2>
    <details>
      <summary>Fishing guide &middot; Rarity, mutations and odds</summary>
      <p>
        The left half of the power bar casts into shallow water. The right half
        reaches deep water. Each depth has one species per tier. Hit a green
        zone for a perfect cast. It boosts each non-Common tier by 5% relative
        to its standard odds. Mutation odds stay the same.
      </p>
      <table>
        <caption>
          Encounter chance per cast
        </caption>
        <thead>
          <tr>
            <th>Rarity</th>
            <th>Standard</th>
            <th>Perfect</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(tier, i) in tiers" :key="tier">
            <th>{{ tier }}</th>
            <td>{{ odds(normalOdds[i]) }}</td>
            <td>{{ odds(perfectOdds[i]) }}</td>
          </tr>
        </tbody>
      </table>
      <p>
        Each fish rolls separately for one appearance. Perfect casts change the
        rarity odds only. Mutations change the look of a fish and count toward
        your collection. They affect the rarest catch ranking without changing
        trip points.
      </p>
      <table>
        <caption>
          Appearance odds for every species
        </caption>
        <tbody>
          <tr v-for="(mutation, i) in mutations" :key="mutation">
            <th>
              <svg viewBox="-66 -48 125 88" aria-hidden="true">
                <Fish :fish="{ ...species[0], mutation }" /></svg
              >{{ mutation }}
            </th>
            <td>{{ odds(mutationOdds[i]) }}</td>
          </tr>
        </tbody>
      </table>
      <p>
        For example, the odds of a Golden Celestial are
        {{ frequency(rarityChance(7, "Golden")) }} on a standard cast. You still
        have to reel it in.
      </p>
      <p>
        Weight is rolled separately within each species’ range. Smaller fish are
        more common. Rarest catch uses the standard cast chance of the tier
        multiplied by the mutation chance. Lower odds win. Weight breaks ties.
      </p>
    </details>
    <CatchOdds :records="records" />
    <progress
      :value="Object.keys(dex).length"
      :max="species.length"
      aria-label="Discovered fish species"
    ></progress>
    <div class="trophies" v-if="records.heaviest">
      <RouterLink
        v-for="(key, label) in {
          heaviest: 'Heaviest catch',
          rarest: 'Rarest catch',
        }"
        :key="label"
        :to="{
          path: '/leaderboard/fishing-frenzy',
          query: {
            rank:
              key === 'heaviest'
                ? 'records.heaviest.weight'
                : 'records.rarest.rank',
          },
        }"
      >
        <small>{{ key }} &rarr;</small>
        <strong
          >{{
            records[label].mutation && records[label].mutation !== "Normal"
              ? records[label].mutation
              : ""
          }}
          {{ fishById[records[label].id].name }}</strong
        >
        {{ tiers[fishById[records[label].id].tier] }} &middot;
        {{ records[label].weight.toFixed(1) }} lb
      </RouterLink>
    </div>
    <p>
      Finish a trip to add fish to your collection. Try both halves of the
      casting bar to find all {{ species.length }} species. Select a discovered
      appearance to see it on your fish.
    </p>
    <div class="fish-grid">
      <article
        v-for="fish in species"
        :key="fish.id"
        :class="{ locked: !dex[fish.id] }"
      >
        <svg viewBox="-65 -46 125 85" aria-hidden="true">
          <Fish
            :fish="{
              ...fish,
              mutation: selected[fish.id] ?? variants(fish.id)[0],
            }"
          />
        </svg>
        <small
          >{{ tiers[fish.tier] }} &middot;
          {{ fish.deep ? "Deep" : "Shallow" }}</small
        >
        <strong>{{ dex[fish.id] ? fish.name : "Undiscovered" }}</strong>
        <template v-if="dex[fish.id]">
          <div>{{ dex[fish.id].count }} caught</div>
          <div>Best {{ dex[fish.id].max.toFixed(1) }} lb</div>
          <small>{{ fish.min }}–{{ fish.max }} lb range</small>
          <div class="variants">
            <button
              v-for="variant in variants(fish.id)"
              :key="variant"
              :aria-pressed="
                (selected[fish.id] ?? variants(fish.id)[0]) === variant
              "
              @click="selected[fish.id] = variant"
            >
              {{ variant }} &times;{{
                dex[fish.id].variants?.[variant] ?? dex[fish.id].count
              }}
            </button>
          </div>
          <small v-if="date(dex[fish.id].first)"
            >First caught {{ date(dex[fish.id].first) }}</small
          >
        </template>
      </article>
    </div>
  </div>
</template>
<style scoped>
details {
  margin: 12px 0;
  padding: 14px;
  background: #eff7fc;
  border-radius: 14px;
}
summary {
  font-weight: 800;
  cursor: pointer;
  color: #1554a2;
}
table {
  width: 100%;
  border-collapse: collapse;
  font-variant-numeric: tabular-nums;
}
caption,
th {
  text-align: left;
}
caption {
  font-weight: 800;
  color: #096b76;
  padding-bottom: 8px;
}
td,
th {
  padding: 5px 2px;
  border-bottom: 1px solid #d3e5f1;
}
td,
thead th:not(:first-child) {
  text-align: right;
}
th svg {
  display: inline-block;
  vertical-align: middle;
  width: 56px;
  margin-right: 4px;
}
.variants {
  display: flex;
  justify-content: center;
  gap: 4px;
  flex-wrap: wrap;
  margin: 7px 0;
}
.variants button {
  border: 0;
  border-radius: 12px;
  color: #165c78;
  background: white;
  padding: 6px 9px;
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}
.variants button[aria-pressed="true"] {
  background: #0b6178;
  color: white;
}
.dex {
  margin: 24px 0;
  font-size: 14px;
  line-height: 1.5;
}
h2 {
  margin-bottom: 4px;
}
progress {
  width: 100%;
  accent-color: #07877e;
}
.trophies,
.fish-grid {
  display: grid;
  gap: 10px;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 155px), 1fr));
}
.trophies {
  margin-top: 14px;
}
a,
article {
  border-radius: 16px;
  padding: 14px;
}
a {
  background: linear-gradient(140deg, #0b385b, #066f77);
  color: white;
  text-decoration: none;
}
a small {
  color: #ffe590;
  font-weight: 800;
}
strong,
small {
  display: block;
}
strong {
  font-size: 16px;
}
article {
  background: #e3f7fb;
  text-align: center;
}
article small,
p {
  color: #40627c;
}
svg {
  display: block;
  margin: auto;
  max-width: 136px;
}
.locked {
  background: #f1f5fa;
  color: #536c87;
}
.locked svg {
  filter: brightness(0);
  opacity: 0.18;
}
@media (max-width: 480px) {
  .fish-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  article {
    padding: 10px 4px;
  }
  article strong {
    font-size: 14px;
  }
}
</style>
