<template>
  <header class="brand">
    <svg width="40" height="40" viewBox="0 0 40 40">
      <rect width="40" height="40" rx="13" fill="#286dea" />
      <path stroke="white" stroke-width="4" d="M7 20h12m-6-6v12" />
      <g fill="white">
        <circle cx="26" cy="23" r="2.6" />
        <circle cx="31" cy="16" r="2.6" />
      </g></svg
    >Dylan Games
    <nav class="library-nav" aria-label="Community and shop">
      <RouterLink class="rank-link" to="/leaderboard">Leaderboard</RouterLink>
      <RouterLink class="rank-link" to="/friends"
        >Friends <span v-if="incoming">{{ incoming }}</span></RouterLink
      >
      <RouterLink class="rank-link" to="/shop">Shop</RouterLink>
    </nav>
    <div class="account">
      <RouterLink v-if="user" class="rank-link" to="/profile" title="My profile"
        ><PlayerBadge compact
      /></RouterLink>
      <button :disabled="busy || !configured" @click="toggleAccount">
        {{ busy ? "Connecting..." : user ? "Sign out" : "Sign in with Google" }}
      </button>
    </div>
  </header>
  <div class="notice" role="status" v-if="message || !configured">
    {{ message || "Guest mode. Google sign-in is awaiting Firebase setup." }}
  </div>
  <main class="library">
    <RankingChoice v-if="user" />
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
      <RouterLink
        v-for="game in games"
        :key="game.id"
        :to="'/games/' + game.id"
      >
        <img :src="game.cover" alt="" />
        <article>
          <h2>{{ game.title }}</h2>
          <p>{{ game.description }}</p>
          <p v-if="user && stats[game.id]" class="stats">
            {{ stats[game.id].plays }}
            {{ stats[game.id].plays === 1 ? "flight" : "flights" }} &middot;
            Last
            {{ game.formatScore(stats[game.id].latest) }}
          </p>
          <footer>
            <span>Best {{ game.formatScore(readBest(game.id)) }}</span
            ><b>Play →</b>
          </footer>
        </article>
      </RouterLink>
    </div>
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
.grid a {
  color: inherit;
  text-decoration: none;
  background: white;
  border-radius: 24px;
  overflow: hidden;
  box-shadow:
    0 5px #dce6f3,
    0 12px 32px #24588712;
  transition: transform 0.2s;
}
.grid a:hover {
  transform: translateY(-4px);
}
.grid img {
  width: 100%;
  display: block;
}
.grid article {
  padding: 22px;
}
.grid h2 {
  margin: 0;
  letter-spacing: -0.04em;
  font-size: 26px;
}
.grid p {
  color: #536982;
  line-height: 1.55;
  margin: 8px 0 24px;
  font-weight: 500;
}
.grid footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.grid b {
  background: #ff693e;
  color: white;
  padding: 11px 22px;
  border-radius: 14px;
}
</style>
