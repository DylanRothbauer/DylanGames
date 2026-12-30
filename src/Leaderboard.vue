<script setup>
import CommunityBadge from "./CommunityBadge.vue";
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
const state = ref("loading");
const retry = ref(0);
watch(
  [client, game, retry],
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
      <p v-if="!configured || (!client && !busy)" role="status">
        Rankings are unavailable right now.
      </p>
      <p v-else-if="state === 'loading'" role="status">Loading scores…</p>
      <p v-else-if="state === 'error'" role="alert">
        Couldn’t load scores. <button @click="retry++">Try again</button>
      </p>
      <p v-else-if="!entries.length">
        No scores yet. Join the leaderboard and finish a game to take first
        place.
      </p>
      <table v-else>
        <thead>
          <tr>
            <th>Rank</th>
            <th>Player</th>
            <th>
              {{
                ["hoop-hustle", "wicket-rush"].includes(game.id)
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
            <td>{{ game.formatScore(row.best) }}</td>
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
