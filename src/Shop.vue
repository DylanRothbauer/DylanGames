<script setup>
import Court from "./games/hoop-hustle/Court.vue";
import Tackle from "./games/fishing-frenzy/Tackle.vue";
import Rod from "./games/fishing-frenzy/Rod.vue";
import { fishingSlots, starters } from "./games/fishing-frenzy/gear.js";
import Steps from "./games/infinite-stairs/Steps.vue";
import GameStats from "./games/GameStats.vue";
import StairBall from "./games/infinite-stairs/StairBall.vue";
import Pitch from "./games/wicket-rush/Pitch.vue";
import Equipment from "./games/wicket-rush/Equipment.vue";

import FlightStats from "./games/paper-flight/FlightStats.vue";
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { games, rankedGames } from "./games/index.js";
import {
  xp,
  level,
  xpPerGame,
  user,
  client,
  inventory,
  inventoryErrors,
  gold,
  message,
  toggleAccount,
  busy,
  configured,
} from "./services/scores.js";
import { drawPlane } from "./games/paper-flight/plane.js";

import { drawTrail } from "./games/paper-flight/trails.js";
import { profile, slots, defaults } from "./profile.js";
import PlayerBadge from "./PlayerBadge.vue";
const props = defineProps({ editing: Boolean });
const category = ref("planes");
function preview(canvas, item) {
  if (!canvas) return;
  const c = canvas.getContext("2d");
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, canvas.width, canvas.height);
  if (item.slot === "trail") {
    c.setTransform(3, 0, 0, 3, 580, 228);
    const points = Array.from({ length: 80 }, (_, i) => ({
      x: (i - 79) * 2.4,
      y: Math.sin((79 - i) / 17) * 22 + (79 - i) * 0.58,
      strength: i / 79,
      seed: i,
    }));
    drawTrail(c, item.id, points, 1);
    c.rotate(-0.42);
    drawPlane(c, collection.value?.equipped);
    return;
  }
  const scale = item.id === "stealth" ? 4.5 : 5;
  c.setTransform(scale, 0, 0, scale, 355, 244);
  c.rotate(-Math.PI / 10);
  drawPlane(c, item.id);
}
const route = useRoute();
const statsGame = ref(
  rankedGames.find((g) => g.id === route.query.game)?.id ?? "paper-flight",
);
const sections = [...games.filter((g) => g.items?.length), profile];
const game = computed(() =>
  props.editing
    ? profile
    : (sections.find((g) => g.id === route.params.gameId) ?? sections[0]),
);
const loadError = computed(() => inventoryErrors[game.value.id]);
const collection = computed(() => inventory[game.value.id]);
const pending = ref(false),
  confirming = ref(null),
  feedback = ref("");
const isProfile = computed(() => game.value.id === "profile");
const categories = computed(() =>
  isProfile.value
    ? slots
    : game.value.id === "fishing-frenzy"
      ? fishingSlots
      : game.value.id === "hoop-hustle"
        ? { ball: "Balls", rim: "Rims", court: "Courts" }
        : game.value.id === "infinite-stairs"
          ? { ball: "Balls", environment: "Environments" }
          : game.value.id === "wicket-rush"
            ? { bat: "Bats", ball: "Balls", scenery: "Scenery" }
            : { equipped: "Planes", trail: "Flight trails" },
);
function equipped(item) {
  const slot = item.slot ?? "equipped";
  return (
    (collection.value?.[slot] ??
      (game.value.id === "fishing-frenzy" ? starters[slot] : null)) === item.id
  );
}
const available = (item) =>
  item.price === 0 || collection.value?.owned.includes(item.id);
const items = computed(() =>
  game.value.items.filter(
    (item) =>
      (item.id !== "google" ||
        user.value?.photoURL ||
        collection.value?.avatar === "google") &&
      (item.slot ?? "equipped") === category.value &&
      (!props.editing || available(item)),
  ),
);
watch(
  [categories, () => route.query.slot],
  () => {
    category.value = Object.hasOwn(categories.value, route.query.slot)
      ? route.query.slot
      : Object.keys(categories.value)[0];
  },
  { immediate: true },
);
watch([user, game, category], () => {
  confirming.value = null;
  feedback.value = "";
});
async function change(item, buy, slot = item?.slot ?? "equipped") {
  const account = user.value,
    section = game.value;
  if (!account || pending.value) return;
  pending.value = true;
  feedback.value = "";
  try {
    if (buy) await client.value.shop.buy(account.uid, section.id, item);
    else
      await client.value.shop.equip(
        account.uid,
        section.id,
        item?.id ?? null,
        slot,
        account.photoURL,
      );
    if (account === user.value && section === game.value)
      feedback.value = buy
        ? item.title + " unlocked and equipped."
        : (item?.title ??
            defaults[slot] ??
            (slot === "trail" ? "Wind trail" : "Classic")) + " equipped.";
  } catch (error) {
    if (account === user.value)
      feedback.value =
        error.code === "permission-denied"
          ? "Firestore denied this change. Your gold was not spent. Refresh and try again."
          : error.message === "Insufficient gold"
            ? "You need more gold to purchase this item."
            : "Could not update your cosmetics. Check your connection and try again.";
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
      <h1>{{ editing ? "My profile" : "Shop" }}</h1>
      <strong v-if="user" class="price"
        >&#9733; {{ gold ?? "..." }} gold</strong
      >
    </header>
    <div v-if="editing && user" class="hero">
      <PlayerBadge />
      <RouterLink to="/shop/profile">Shop for profile items &rarr;</RouterLink>
    </div>
    <template v-if="editing && user">
      <section class="progress">
        <strong>Level {{ level }}</strong> &middot; {{ xp }} XP
        <progress
          :value="xp % 100"
          max="100"
          aria-label="XP toward next level"
        ></progress>
        {{ 100 - (xp % 100) }} XP to level {{ level + 1 }} &middot;
        {{ xpPerGame }} XP per completed game
      </section>
      <h2>Player statistics</h2>
      <div class="filters" role="group" aria-label="Game statistics">
        <button
          v-for="game in rankedGames"
          :key="game.id"
          :aria-pressed="statsGame === game.id"
          @click="statsGame = game.id"
        >
          {{ game.title }}
        </button>
      </div>
      <FlightStats
        v-if="statsGame === 'paper-flight'"
        :key="user.uid"
        :uid="user.uid"
      />
      <GameStats
        v-else
        :key="user.uid + statsGame"
        :uid="user.uid"
        :game="rankedGames.find((g) => g.id === statsGame)"
      />
    </template>
    <h2 v-if="editing && user">Customize profile</h2>
    <nav v-if="!editing" aria-label="Shop sections">
      <RouterLink
        v-for="g in sections"
        :key="g.id"
        :to="'/shop/' + g.id"
        :class="{ selected: g === game }"
        >{{ g.title }}</RouterLink
      >
      <RouterLink v-if="isProfile && user" to="/profile"
        >My profile &rarr;</RouterLink
      >
    </nav>
    <div v-if="!user" class="login">
      <p v-if="editing">Sign in to customize your profile.</p>
      <p v-else>
        Sign in to spend account gold. Guest coins stay on this device.
      </p>
      <button :disabled="busy || !configured" @click="toggleAccount">
        {{ busy ? "Connecting..." : "Sign in with Google" }}
      </button>
    </div>
    <template v-if="!editing || user">
      <div class="filters" :class="{ 'profile-tabs': isProfile }">
        <button
          v-for="(label, key) in categories"
          :key="key"
          :aria-pressed="category === key"
          @click="category = key"
        >
          {{ label }}
        </button>
      </div>
      <p v-if="loadError || feedback || message" role="status">
        {{ loadError || feedback || message }}
      </p>
      <div class="catalog">
        <section v-for="item in items" :key="item.id">
          <div class="preview" :class="[item.id, { identity: isProfile }]">
            <PlayerBadge v-if="isProfile" :preview="item" />
            <svg
              v-else-if="game.id === 'fishing-frenzy'"
              class="gear"
              viewBox="0 0 240 144"
              role="img"
              :aria-label="item.title"
            >
              <ellipse cx="120" cy="131" rx="61" ry="5" fill="#12335420" />
              <Rod preview v-if="item.slot === 'rod'" :design="item.id" />
              <Tackle
                v-else
                :kind="item.slot"
                :design="item.id"
                :transform="
                  item.slot === 'boat'
                    ? 'translate(120 76) scale(.96) translate(-142 -98)'
                    : 'translate(120 71) scale(3.8)'
                "
              />
            </svg>
            <canvas
              v-else-if="game.id === 'paper-flight'"
              :ref="(el) => preview(el, item)"
              width="800"
              height="480"
              role="img"
              :aria-label="item.title + ' ' + item.category"
            ></canvas>
            <Court
              v-else-if="game.id === 'hoop-hustle'"
              :equipment="{ ...collection, [item.slot]: item.id }"
              :focus="item.slot"
            />
            <Steps
              v-else-if="item.slot === 'environment'"
              :environment="item.id"
            />
            <Pitch
              v-else-if="item.slot === 'scenery'"
              :equipment="{ ...collection, scenery: item.id }"
              :marked="[3]"
              role="img"
              aria-hidden="false"
              :aria-label="item.title"
            />
            <svg
              v-else-if="
                game.id === 'wicket-rush' || game.id === 'infinite-stairs'
              "
              class="gear"
              viewBox="0 0 240 144"
              role="img"
              :aria-label="item.title"
            >
              <ellipse
                cx="120"
                cy="126"
                :rx="item.slot === 'bat' ? 58 : 33"
                ry="5"
                fill="#16416c25"
              />
              <StairBall
                v-if="game.id === 'infinite-stairs'"
                :design="item.id"
                transform="translate(120 68) scale(3)"
              />
              <Equipment
                v-else
                :kind="item.slot"
                :design="item.id"
                :transform="
                  item.slot === 'bat'
                    ? 'translate(73 41) rotate(-55)'
                    : 'translate(120 68) scale(3.4)'
                "
              />
            </svg>
            <img v-else :src="item.image" :alt="item.title" />
          </div>
          <article>
            <small>{{ game.title }} &middot; {{ item.category }}</small>
            <h2>{{ item.title }}</h2>
            <p v-if="item.id === 'google'">
              Equipping shares your Google picture with friends and on public
              leaderboards. Choose another picture to stop sharing.
            </p>
            <p v-if="item.description">{{ item.description }}</p>
            <template v-if="!user || loadError">
              <strong class="price"
                >&#9733;
                {{ item.price ? item.price + " gold" : "Free" }}</strong
              >
            </template>
            <p v-else-if="!collection || gold === null">
              Loading your collection�
            </p>
            <template v-else-if="available(item)">
              <strong class="owned">{{
                equipped(item) ? "Equipped" : item.price ? "Owned" : "Free"
              }}</strong>
              <button
                v-if="equipped(item) && game.id === 'fishing-frenzy'"
                :disabled="pending || !item.price"
                @click="
                  change(
                    game.items.find((i) => i.id === starters[item.slot]),
                    false,
                  )
                "
              >
                {{
                  item.price
                    ? "Use " +
                      game.items.find((i) => i.id === starters[item.slot]).title
                    : "Equipped"
                }}
              </button>
              <button
                v-else-if="equipped(item)"
                :disabled="pending"
                @click="change(null, false, item.slot)"
              >
                {{
                  item.id === "google"
                    ? "Stop sharing picture"
                    : isProfile
                      ? "Use default (" + defaults[item.slot] + ")"
                      : item.slot === "environment"
                        ? "Use Sunset City"
                        : item.slot === "trail"
                          ? "Use wind trail"
                          : item.slot === "scenery"
                            ? "Use Classic Stadium"
                            : "Use Classic"
                }}
              </button>
              <button v-else :disabled="pending" @click="change(item, false)">
                Equip {{ item.title }}
              </button>
            </template>
            <template v-else-if="confirming === item.id && gold >= item.price">
              <p>
                Spend {{ item.price }} gold and equip {{ item.title }}? You�ll
                have {{ gold - item.price }} gold left.
              </p>
              <button :disabled="pending" @click="change(item, true)">
                {{ pending ? "Buying�" : "Confirm purchase" }}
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

      <RouterLink
        v-if="editing"
        :to="{ path: '/shop/profile', query: { slot: category } }"
        >Browse more {{ slots[category]?.toLowerCase() }} &rarr;</RouterLink
      >
      <RouterLink v-else-if="!isProfile" :to="'/games/' + game.id"
        >Play {{ game.title }} &rarr;</RouterLink
      >
    </template>
    <p v-else-if="message" role="status">{{ message }}</p>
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
.hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  flex-wrap: wrap;
  background: white;
  padding: 24px;
  border-radius: 24px;
  box-shadow: 0 5px #dce6f3;
}
.preview.identity {
  background: linear-gradient(135deg, #e3efff, #f9f6ff);
  padding: 20px;
  grid-template-columns: minmax(0, 1fr);
}
.identity :deep(.ring) {
  width: clamp(78px, 12vw, 104px);
}
.identity :deep(.badge) {
  font-size: 21px;
}
.filters {
  flex-wrap: wrap;
  display: flex;
  gap: 6px;
  margin-top: 18px;
  padding: 5px;
  border-radius: 17px;
  background: #dde9f8;
  width: fit-content;
}
.filters button {
  width: auto;
  background: transparent;
  color: #355378;
  padding: 10px 18px;
}
.filters button[aria-pressed="true"] {
  background: white;
  color: #205bbb;
  box-shadow: 0 2px 6px #13356419;
}
.progress {
  background: #173461;
  color: white;
  margin-top: 18px;
  padding: 20px;
  border-radius: 20px;
}
.progress strong {
  font-size: 22px;
}
.progress progress {
  display: block;
  width: 100%;
  accent-color: #55e3ba;
  margin: 9px 0;
}
.preview:has(.hoops),
.preview:has(.steps),
.preview:has(.pitch) {
  min-height: 0;
}
.gear {
  width: 100%;
  display: block;
  filter: drop-shadow(1px 6px 4px #1b39532b);
}
.preview.embers {
  background: linear-gradient(150deg, #371540, #ba423c);
}
.preview.bubbles {
  background: linear-gradient(140deg, #185687, #48b6cb);
}
.preview.prism,
.preview.stardust {
  background: linear-gradient(145deg, #130c3d, #3b467e);
}
.preview.racer {
  background: linear-gradient(140deg, #e2eafa, #b5cae7);
}
.preview.koi {
  background: linear-gradient(135deg, #368582, #a2e9da);
}
.preview.gilded {
  background: linear-gradient(120deg, #141832, #4d4766);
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
article button:first-of-type {
  margin-top: auto;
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
@media (max-width: 560px) {
  .profile-tabs {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    width: 100%;
  }
  .profile-tabs button {
    padding: 10px 4px;
  }
}
</style>
