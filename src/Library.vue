<template>
  <header class="brand">
    <svg width="40" height="40" viewBox="0 0 40 40">
      <rect width="40" height="40" rx="13" fill="#286dea" />
      <path stroke="white" stroke-width="4" d="M7 20h12m-6-6v12" />
      <g fill="white">
        <circle cx="26" cy="23" r="2.6" />
        <circle cx="31" cy="16" r="2.6" />
      </g></svg
    >GamesbyDylan
    <nav class="library-nav" aria-label="Community and shop">
      <RouterLink class="rank-link" to="/leaderboard">Leaderboard</RouterLink>
      <RouterLink class="rank-link" to="/friends"
        >Friends <span v-if="incoming">{{ incoming }}</span></RouterLink
      >
      <RouterLink class="rank-link" to="/shop">Shop</RouterLink>
    </nav>
    <div class="account">
      <RouterLink v-if="user" class="rank-link" to="/profile" title="My profile"
        ><PlayerBadge compact /> <small>Lv. {{ level }}</small></RouterLink
      >
      <button :disabled="busy || !configured" @click="toggleAccount">
        {{ busy ? "Connecting..." : user ? "Sign out" : "Sign in with Google" }}
      </button>
    </div>
  </header>
  <div class="notice" role="status" v-if="message || !configured">
    {{ message || "Guest mode. Google sign-in is awaiting Firebase setup." }}
  </div>
  <main class="library">
    <div class="library-title">
      <h1>Choose a game</h1>
      <div
        class="balance"
        :title="user ? 'Account gold' : 'Guest gold on this device'"
      >
        <i>&#9733;</i> {{ gold ?? "..." }} gold
      </div>
    </div>
    <div class="grid">
      <article class="game-card" v-for="game in games" :key="game.id">
        <RouterLink
          :to="'/games/' + game.id"
          class="art"
          :aria-label="'Play ' + game.title"
        >
          <component v-if="game.preview" :is="game.preview" />
          <img v-else :src="game.cover" alt="" />
        </RouterLink>
        <div class="details">
          <div class="card-title">
            <h2>{{ game.title }}</h2>
            <span class="record"
              >Best {{ game.formatScore(readBest(game.id)) }}</span
            >
          </div>
          <p>{{ game.description }}</p>
          <p v-if="user && stats[game.id]" class="stats">
            {{ stats[game.id].plays }} {{ game.playLabel
            }}{{ stats[game.id].plays === 1 ? "" : "s" }} &middot; Last
            {{ game.formatScore(stats[game.id].latest) }}
          </p>
          <footer>
            <RouterLink class="play" :to="'/games/' + game.id"
              >Play &rarr;</RouterLink
            >
            <RouterLink
              v-if="!game.localOnly"
              class="top"
              :to="'/leaderboard/' + game.id"
              :aria-label="game.title + ' leaderboard'"
              >Leaderboard</RouterLink
            >
          </footer>
        </div>
      </article>
    </div>
    <RankingChoice v-if="user" />
  </main>
</template>
<script setup>
import { computed } from "vue";
import { connections } from "./services/scores.js";
const incoming = computed(
  () =>
    connections.value.filter(
      (r) => !r.accepted && r.members[1] === user.value?.uid,
    ).length,
);
import PlayerBadge from "./PlayerBadge.vue";
import RankingChoice from "./RankingChoice.vue";
import { games } from "./games/index.js";
import {
  level,
  gold,
  readBest,
  stats,
  message,
  configured,
  busy,
  user,
  toggleAccount,
} from "./services/scores.js";
</script>
<style>
.xp-toast {
  position: fixed;
  top: 18px;
  left: 50%;
  transform: translateX(-50%);
  background: #163868;
  color: #ffec89;
  padding: 10px 20px;
  border-radius: 24px;
  font-weight: 900;
  z-index: 999;
  pointer-events: none;
  box-shadow: 0 4px 12px #14386530;
}

* {
  box-sizing: border-box;
}
body {
  margin: 0;
  background: #f2f7fe;
  color: #183656;
  font:
    600 16px system-ui,
    sans-serif;
}
.brand,
.library {
  width: min(1120px, 90%);
  margin: auto;
}
.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 26px;
  letter-spacing: -1px;
  font-weight: 900;
  padding: 28px 0;
  border-bottom: 1px solid #d6e1ef;
}
.brand {
  flex-wrap: wrap;
}
.library-nav {
  display: flex;
  align-items: center;
  gap: clamp(12px, 3vw, 32px);
  margin-left: auto;
  flex-wrap: wrap;
}
@media (max-width: 570px) {
  .library-nav {
    width: 100%;
    justify-content: space-between;
  }
}
.rank-link {
  font-size: 15px;
  letter-spacing: normal;
  font-weight: 750;
  color: #205bbb;
  text-decoration: none;
}
.rank-link:hover {
  text-decoration: underline;
}
.account {
  display: flex;
  align-items: center;
  margin-left: auto;
  gap: 12px;
  font-size: 14px;
  letter-spacing: normal;
  font-weight: 600;
  flex-wrap: wrap;
}
.account button {
  cursor: pointer;
  border: 1px solid #c2d2e6;
  background: white;
  color: #183656;
  border-radius: 24px;
  padding: 12px 18px;
  font: inherit;
}
.account button:disabled {
  opacity: 0.6;
  cursor: default;
}
.account button:enabled:hover {
  border-color: #286dea;
}
.notice {
  width: min(1120px, 90%);
  margin: 14px auto;
  font-size: 14px;
}
.grid .stats {
  color: #205bbb;
  font-size: 14px;
}
@media (max-width: 530px) {
  .account {
    width: 100%;
    justify-content: space-between;
  }
}
.library-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  margin: 30px 0;
}
.balance {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #fff5ce;
  padding: 8px 16px;
  border-radius: 24px;
  font-weight: 800;
  color: #734700;
}
.balance i {
  font-style: normal;
  border-radius: 50%;
  border: 2px solid #cd8208;
  background: #ffbf17;
  color: #fff8b8;
  box-shadow: inset 0 0 0 2px #ffdf59;
  width: 26px;
  line-height: 22px;
  text-align: center;
}
.library h1 {
  font-size: clamp(32px, 5vw, 50px);
  letter-spacing: -0.05em;
  margin: 0;
}
.grid {
  display: grid;
  gap: 24px;
  grid-template-columns: repeat(auto-fill, minmax(min(320px, 100%), 1fr));
}
.game-card {
  max-width: 380px;
  background: white;
  display: flex;
  flex-direction: column;
  border-radius: 24px;
  overflow: hidden;
  box-shadow:
    0 5px #dce6f3,
    0 12px 32px #24588712;
}
.grid a {
  text-decoration: none;
  font-weight: 800;
}
.art {
  display: grid;
  place-items: center;
  aspect-ratio: 820/420;
  overflow: hidden;
}
.art > * {
  width: 100%;
  display: block;
  transition: transform 0.25s;
}
.art:hover > * {
  transform: scale(1.035);
}
.details {
  padding: clamp(16px, 2vw, 20px);
  display: flex;
  flex-direction: column;
  flex: 1;
}
.card-title,
.grid footer {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  justify-content: space-between;
}
.grid h2 {
  margin: 0;
  letter-spacing: -0.04em;
  font-size: clamp(22px, 2.2vw, 25px);
}
.record {
  color: #82500d;
  background: #fff3cf;
  padding: 7px 10px;
  border-radius: 12px;
  font-size: 14px;
}
.grid p {
  margin: 6px 0;
  font-size: 15px;
  color: #526784;
  font-weight: 500;
  line-height: 1.5;
}
.grid footer {
  margin-top: auto;
  padding-top: 10px;
}
.grid footer a {
  padding: 11px 14px;
  text-align: center;
  border-radius: 14px;
}
.grid .play {
  background: #205bbb;
  color: white;
  flex: 1;
}
.grid .play:hover {
  background: #154999;
}
.grid .top {
  color: #174fa3;
  background: #eaf2ff;
}
.grid .top:hover {
  background: #d7e8ff;
}
.library {
  padding-bottom: 32px;
}
</style>
