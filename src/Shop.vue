<script setup>
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { games } from "./games/index.js";
import {
  user,
  client,
  inventory,
  gold,
  message,
  toggleAccount,
  busy,
  configured,
} from "./services/scores.js";
import { drawPlane } from "./games/paper-flight/plane.js";

function preview(canvas, id) {
  if (!canvas) return;
  const c = canvas.getContext("2d");
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, canvas.width, canvas.height);
  c.setTransform(5, 0, 0, 5, 355, 250);
  c.rotate(-Math.PI / 10);
  drawPlane(c, id);
}
const route = useRoute();
const sections = games.filter((g) => g.items?.length);
const game = computed(
  () => sections.find((g) => g.id === route.params.gameId) ?? sections[0],
);
const collection = computed(() => inventory[game.value.id]);
const pending = ref(false),
  confirming = ref(null),
  feedback = ref("");
watch([user, game], () => {
  confirming.value = null;
  feedback.value = "";
});
async function change(item, buy) {
  const account = user.value,
    section = game.value;
  if (!account || pending.value) return;
  pending.value = true;
  feedback.value = "";
  try {
    if (buy) await client.value.shop.buy(account.uid, section.id, item);
    else
      await client.value.shop.equip(account.uid, section.id, item?.id ?? null);
    if (account === user.value && section === game.value)
      feedback.value = buy
        ? item.title + " unlocked and equipped."
        : (item?.title ?? "Classic") + " equipped.";
  } catch {
    if (account === user.value)
      feedback.value =
        "Could not update your cosmetics. Check your connection and balance, then try again.";
  } finally {
    pending.value = false;
    confirming.value = null;
  }
}
</script>
<template>
  <main class="shop">
    <RouterLink to="/">&larr; All games</RouterLink>
    <header>
      <h1>Shop</h1>
      <strong v-if="user" class="price"
        >&#9733; {{ gold ?? "..." }} gold</strong
      >
    </header>
    <nav aria-label="Shop by game">
      <RouterLink
        v-for="g in sections"
        :key="g.id"
        :to="'/shop/' + g.id"
        :class="{ selected: g === game }"
        >{{ g.title }}</RouterLink
      >
    </nav>
    <div v-if="!user" class="login">
      <p>Sign in to spend account gold. Guest coins stay on this device.</p>
      <button :disabled="busy || !configured" @click="toggleAccount">
        {{ busy ? "Connecting..." : "Sign in with Google" }}
      </button>
    </div>
    <div class="catalog">
      <section v-for="item in game.items" :key="item.id">
        <div class="preview" :class="item.id">
          <canvas
            v-if="game.id === 'paper-flight'"
            :ref="(el) => preview(el, item.id)"
            width="800"
            height="480"
            role="img"
            :aria-label="item.title + ' paper plane'"
          ></canvas>
          <img v-else :src="item.image" :alt="item.title" />
        </div>
        <article>
          <small>{{ game.title }} &middot; {{ item.category }}</small>
          <h2>{{ item.title }}</h2>
          <p>{{ item.description }}</p>
          <template v-if="!user">
            <strong class="price">&#9733; {{ item.price }} gold</strong>
          </template>
          <p v-else-if="!collection || gold === null">
            Loading your collection…
          </p>
          <template v-else-if="collection.owned.includes(item.id)">
            <strong class="owned">{{
              collection.equipped === item.id ? "Equipped" : "Owned"
            }}</strong>
            <button
              v-if="collection.equipped === item.id"
              :disabled="pending"
              @click="change(null, false)"
            >
              Use Classic
            </button>
            <button v-else :disabled="pending" @click="change(item, false)">
              Equip {{ item.title }}
            </button>
          </template>
          <template v-else-if="confirming === item.id && gold >= item.price">
            <p>
              Spend {{ item.price }} gold and equip {{ item.title }}? You’ll
              have {{ gold - item.price }} gold left.
            </p>
            <button :disabled="pending" @click="change(item, true)">
              {{ pending ? "Buying…" : "Confirm purchase" }}
            </button>
            <button
              class="cancel"
              :disabled="pending"
              @click="confirming = null"
            >
              Cancel
            </button>
          </template>
          <template v-else>
            <button
              :disabled="pending || gold < item.price"
              @click="confirming = item.id"
            >
              Buy for {{ item.price }} gold
            </button>
            <p v-if="gold < item.price">
              Collect {{ item.price - gold }} more gold to unlock
              {{ item.title }}.
            </p>
          </template>
        </article>
      </section>
    </div>
    <p role="status">{{ feedback || message }}</p>
    <RouterLink :to="'/games/' + game.id"
      >Play {{ game.title }} &rarr;</RouterLink
    >
  </main>
</template>
<style scoped>
.shop {
  width: min(800px, 92%);
  margin: clamp(24px, 5vw, 56px) auto;
}
a {
  color: #205bbb;
  text-decoration: none;
  font-weight: 750;
}
header,
nav {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
header {
  justify-content: space-between;
}
h1 {
  font-size: clamp(34px, 6vw, 50px);
  letter-spacing: -0.05em;
  margin: 20px 0;
}
nav a,
.price,
.owned {
  display: inline-block;
  padding: 10px 18px;
  border-radius: 24px;
}
.price {
  background: #ffedb0;
  color: #784600;
}
.owned {
  background: #def6e9;
  color: #166642;
  margin-bottom: 14px;
}
.selected {
  background: #205bbb;
  color: white;
}
.login {
  display: flex;
  align-items: center;
  gap: 14px;
  justify-content: space-between;
  flex-wrap: wrap;
  margin: 20px 0;
}
.login button {
  width: auto;
  background: #205bbb;
}
.login p {
  margin: 0;
}
.catalog {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
  margin: 24px 0;
}
section {
  display: flex;
  flex-direction: column;
  overflow: hidden;

  border-radius: 24px;
  background: white;
  box-shadow:
    0 5px #dce6f3,
    0 12px 32px #24588712;
}
.preview {
  display: grid;
  place-items: center;
  min-height: 180px;
  background:
    radial-gradient(
      circle at 79% 23%,
      #fff8be 0 9%,
      #ffffff47 9% 13%,
      transparent 13%
    ),
    linear-gradient(155deg, #7ccdfc, #dff6ff 68%, #ffe4c8);
}
.preview.storm {
  background: linear-gradient(145deg, #314469, #79d7e8 60%, #c8fffa);
}
.preview.rainbow {
  background: linear-gradient(125deg, #fdd9ff, #fff7cf, #c7f8ff);
}
.preview.galaxy {
  background:
    radial-gradient(ellipse at 30% 35%, #7844a5, transparent 58%),
    radial-gradient(ellipse at 80% 80%, #3664ad, transparent 60%), #110e37;
}
canvas,
img {
  width: 90%;
  filter: drop-shadow(0 16px 11px #394d7940);
}
article {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: clamp(20px, 4vw, 32px);
}
article p:first-of-type {
  flex: 1;
}
small {
  text-transform: uppercase;
  letter-spacing: 0.09em;
  color: #49688d;
  font-weight: 800;
}
h2 {
  margin: 6px 0;
  font-size: 32px;
  letter-spacing: -0.04em;
}
p {
  font-size: 15px;
  line-height: 1.5;
  color: #526784;
  margin: 12px 0 18px;
}
button {
  width: 100%;
  border: 0;
  background: #ff693e;
  border-radius: 14px;
  color: white;
  padding: 14px;
  font: 800 16px system-ui;
  cursor: pointer;
}
button:disabled {
  cursor: default;
  background: #dee7f2;
  color: #526784;
}
button:enabled:hover {
  filter: brightness(0.94);
}
.cancel {
  background: transparent;
  color: #205bbb;
}
@media (max-width: 620px) {
  .catalog {
    grid-template-columns: 1fr;
  }
  .preview {
    min-height: 0;
  }
  canvas,
  img {
    max-height: 195px;
  }
}
</style>
