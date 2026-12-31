<script setup>
import CommunityBadge from "./CommunityBadge.vue";
import { fishById, rankings } from "./games/fishing-frenzy/career.js";
import { tiers, frequency, rarityChance } from "./games/fishing-frenzy/trip.js";
function oddsLabel({ id, mutation }) {
  return frequency(rarityChance(fishById[id].tier, mutation));
}
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { rankedGames as games } from "./games/index.js";
import {
  syncRanking,
  client,
  configured,
  busy,
  user,
} from "./services/scores.js";

const route = useRoute();
const game = computed(
  () => games.find((g) => g.id === route.params.gameId) ?? games[0],
);
const entries = ref([]);
const fishing = computed(() => game.value.id === "fishing-frenzy");
const field = computed(() =>
  fishing.value && Object.hasOwn(rankings, route.query.rank)
    ? route.query.rank
    : "best",
);
const catchKey = computed(() => field.value.split(".")[1]);
const state = ref("loading");
const retry = ref(0);
watch(
  [client, game, retry, field],
  ([connection, selected], _, cleanup) => {
    entries.value = [];
    state.value = "loading";
    if (!connection) return;
    syncRanking(selected.id);
    cleanup(
      connection.watchTop(
        selected.id,
        (rows) => {
          entries.value = rows;
          state.value = "ready";
        },
        () => (state.value = "error"),
        10,
        field.value,
      ),
    );
  },
  { immediate: true },
);

import RankingChoice from "./RankingChoice.vue";
</script>
<template>
  <main class="board">
    <RouterLink to="/">&larr; All games</RouterLink>
    <h1>Leaderboard</h1>
    <nav aria-label="Choose a game">
      <RouterLink
        v-for="g in games"
        :key="g.id"
        :to="'/leaderboard/' + g.id"
        :class="{ selected: g === game }"
        >{{ g.title }}</RouterLink
      >
    </nav>
    <section>
      <header>
        <div>
          <small>All-time top 10</small>
          <h2>{{ game.title }}</h2>
        </div>
        <RouterLink :to="'/games/' + game.id">Play &rarr;</RouterLink>
      </header>
      <nav v-if="fishing" aria-label="Fishing rankings" class="modes">
        <RouterLink
          v-for="(label, key) in rankings"
          :key="key"
          :to="{ path: route.path, query: { rank: key } }"
          :class="{ selected: field === key }"
          :aria-current="field === key ? 'page' : undefined"
          >{{ label }}</RouterLink
        >
      </nav>
      <p v-if="catchKey === 'rarest'" class="hint">
        Rarer combinations of tier and mutation win using standard cast odds.
        Heavier fish break ties.
      </p>
      <p v-if="!configured || (!client && !busy)" role="status">
        Rankings are unavailable right now.
      </p>
      <p v-else-if="state === 'loading'" role="status">Loading scores…</p>
      <p v-else-if="state === 'error'" role="alert">
        Couldn’t load scores. <button @click="retry++">Try again</button>
      </p>
      <p v-else-if="!entries.length">
        No {{ catchKey ? "catches" : "scores" }} yet. Join the leaderboard and
        finish a game to take first place.
      </p>
      <table v-else>
        <thead>
          <tr>
            <th>Rank</th>
            <th>Player</th>
            <th>
              {{
                catchKey
                  ? "Catch"
                  : ["hoop-hustle", "wicket-rush", "fishing-frenzy"].includes(
                        game.id,
                      )
                    ? "Score"
                    : "Distance"
              }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(row, i) in entries"
            :key="row.uid"
            :class="{ mine: user?.uid === row.uid }"
          >
            <td>
              <b>{{ i + 1 }}</b>
            </td>
            <td>
              <CommunityBadge :uid="row.uid" :name="row.name" />
              <small v-if="user?.uid === row.uid">You</small>
            </td>
            <td v-if="catchKey" class="catch">
              <small
                v-if="
                  row.records[catchKey].mutation &&
                  row.records[catchKey].mutation !== 'Normal'
                "
                >{{ row.records[catchKey].mutation }}</small
              >
              {{ fishById[row.records[catchKey].id].name }}
              <small>{{
                tiers[fishById[row.records[catchKey].id].tier]
              }}</small>
              {{ row.records[catchKey].weight.toFixed(1) }} lb
              <small v-if="catchKey === 'rarest'"
                >&asymp; {{ oddsLabel(row.records.rarest) }}</small
              >
            </td>
            <td v-else>{{ game.formatScore(row.best) }}</td>
          </tr>
        </tbody>
      </table>
    </section>
    <RankingChoice v-if="user" />
    <p v-else>
      Sign in from <RouterLink to="/">All games</RouterLink> to join the
      leaderboard.
    </p>
  </main>
</template>
<style scoped>
.modes {
  padding: 12px;
  gap: 4px;
  justify-content: center;
}
.modes a {
  font-size: 14px;
  padding: 8px 10px;
}
.hint {
  padding: 0 12px 12px;
  margin: 0;
}
tr > td.catch {
  white-space: normal;
  font-size: 14px;
}
.catch small {
  display: block;
  margin: 4px 0;
  font-size: 10px;
}
.board {
  width: min(720px, 92%);
  margin: clamp(24px, 5vw, 56px) auto;
}
a {
  color: #205bbb;
  text-decoration: none;
  font-weight: 750;
}
h1 {
  font-size: clamp(34px, 6vw, 50px);
  letter-spacing: -0.05em;
  margin: 24px 0;
}
nav,
header {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
nav a,
header a {
  padding: 10px 18px;
  border-radius: 24px;
}
.selected {
  background: #205bbb;
  color: white;
}
section {
  margin-top: 22px;
  border-radius: 22px;
  overflow: hidden;
  background: white;
  box-shadow:
    0 5px #dce6f3,
    0 12px 32px #24588712;
}
header {
  background: #d9eeff;
  justify-content: space-between;
  padding: 22px;
}
header a {
  background: #ff693e;
  color: white;
}
small,
th {
  text-transform: uppercase;
  font-size: 11px;
  letter-spacing: 0.1em;
  color: #42617c;
}
h2 {
  margin: 4px 0 0;
  letter-spacing: -0.04em;
}
table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  font-variant-numeric: tabular-nums;
  font-size: clamp(14px, 3vw, 17px);
}
th,
td {
  padding: 14px 6px;
  border-bottom: 1px solid #edf2fa;
}
tr > :first-child {
  text-align: center;
  width: 18%;
}
tr > :last-child {
  text-align: right;
  white-space: nowrap;
  padding-right: 5%;
  font-weight: 800;
}
.mine {
  background: #eef6ff;
  color: #1554b4;
}
b {
  display: inline-grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
}
tr:first-child b {
  background: #ffdd75;
}
tr:nth-child(2) b {
  background: #dfe7f2;
}
tr:nth-child(3) b {
  background: #ffc59e;
}
p {
  font-size: 14px;
  color: #536982;
  text-align: center;
  padding: 16px;
  line-height: 1.6;
}
</style>
