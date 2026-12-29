<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { inventory, readBest, recordScore } from "../../services/scores.js";
import Pitch from "./Pitch.vue";
import { collectCoins, coinTiles, board, launch, move } from "./physics.js";
const key = "wicket-rush";
const best = computed(() => Math.max(readBest(key), score.value));
const score = ref(0),
  hits = ref(0),
  tiles = ref(board()),
  marked = ref(coinTiles(tiles.value)),
  coins = ref(0),
  shotGold = ref(0),
  power = ref(0),
  ball = ref(launch(0)),
  rotation = ref(12),
  trail = ref([]),
  landed = ref(-1),
  phase = ref("ready"),
  recent = ref([]);
let frame,
  last,
  elapsed = 0,
  backswing = 0;
const result = computed(() => tiles.value[landed.value]);
const status = computed(() => {
  if (phase.value === "over") return "OUT! Final score: " + score.value;
  const bonus = shotGold.value ? " / +" + shotGold.value + " gold" : "";
  if (landed.value >= 0)
    return (result.value === null ? "OUT!" : "+" + result.value) + bonus;
  if (shotGold.value) return "+" + shotGold.value + " gold";
  if (phase.value === "ready") return "Tap to swing";
  return ball.value.contacts === 3 ? "Rolling..." : "In play";
});
function ready() {
  shotGold.value = 0;
  tiles.value = board();
  marked.value = coinTiles(tiles.value);
  power.value = 0;
  ball.value = launch(0);
  rotation.value = 12;
  trail.value = [];
  landed.value = -1;
  elapsed = 0;
  phase.value = "ready";
}
function swing() {
  if (phase.value === "over") {
    score.value = hits.value = coins.value = 0;
    recent.value = [];
    ready();
  } else if (phase.value === "ready") {
    backswing = rotation.value;
    elapsed = 0;
    phase.value = "swing";
  }
}
function keyboard(e) {
  if (e.code !== "Space" || e.target.closest("a,button")) return;
  e.preventDefault();
  if (!e.repeat) play();
}
function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  elapsed += dt;
  if (phase.value === "ready") {
    const sweep = (elapsed / Math.max(0.65, 1.55 - hits.value * 0.035)) % 2;
    power.value = 1 - Math.abs(sweep - 1);
    rotation.value = 12 + 113 * power.value;
  } else if (phase.value === "swing") {
    const fraction = Math.min(1, elapsed / 0.15);
    rotation.value = backswing * (1 - fraction ** 2);
    if (fraction === 1) {
      ball.value = launch(power.value);
      phase.value = "flight";
      elapsed = 0;
    }
  } else if (phase.value === "flight") {
    rotation.value =
      -(15 + 70 * power.value) *
      Math.sin((Math.min(1, elapsed / 0.35) * Math.PI) / 2);
    if (ball.value.contacts) trail.value.shift();
    else
      trail.value = [
        ...trail.value.slice(-9),
        { x: ball.value.x, y: ball.value.y },
      ];
    const from = { x: ball.value.x, y: ball.value.y };
    const i = move(ball.value, dt);
    const gained = collectCoins(marked.value, from, ball.value, i);
    coins.value += gained;
    shotGold.value += gained;
    if (i !== undefined) {
      landed.value = i;
      hits.value++;
      recent.value = [...recent.value.slice(-7), result.value];
      if (result.value !== null) {
        score.value += result.value;
      } else recordScore(key, score.value, coins.value, { shots: hits.value });
      phase.value = "settled";
      elapsed = 0;
    }
  } else if (phase.value === "settled") {
    rotation.value *= Math.exp(-dt * 6);
    trail.value.shift();

    if (elapsed > 0.85) {
      if (result.value === null) phase.value = "over";
      else ready();
    }
  }
  if (phase.value !== "over") frame = requestAnimationFrame(tick);
}
function play() {
  const restart = phase.value === "over";
  swing();
  if (restart) {
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
}
onMounted(() => {
  last = performance.now();
  frame = requestAnimationFrame(tick);
  window.addEventListener("keydown", keyboard);
});
onUnmounted(() => {
  cancelAnimationFrame(frame);
  window.removeEventListener("keydown", keyboard);
});
</script>
<template>
  <main>
    <nav>
      <RouterLink to="/">&larr; All games</RouterLink
      ><RouterLink to="/leaderboard/wicket-rush">Top 10</RouterLink
      ><span>Best {{ best }}</span>
    </nav>
    <header>
      <h1>Wicket Rush</h1>
      <div class="score">
        <b>{{ score }}</b> SCORE
      </div>
    </header>
    <div class="stadium" @click="play">
      <Pitch
        :tiles="tiles"
        :marked="marked"
        :equipment="inventory[key]"
        :ball="ball"
        :rotation="rotation"
        :landed="landed"
        :trail="trail"
      />
      <div class="panel">
        <div aria-live="polite">{{ status }}</div>
        <button
          :disabled="!['ready', 'over'].includes(phase)"
          @click.stop="play"
        >
          {{
            phase === "over"
              ? "Play again"
              : phase === "ready"
                ? "Swing"
                : "In play"
          }}
        </button>
      </div>
    </div>
    <footer>
      <strong class="gold">&#9733; {{ coins }} gold</strong
      ><strong>Shots &middot; {{ hits }}</strong
      ><span
        v-for="(shot, i) in recent"
        :key="i"
        :class="{ out: shot === null }"
        >{{ shot ?? "OUT" }}</span
      >
    </footer>
    <p>
      Tap the pitch or press <kbd>Space</kbd> to swing. A bigger wind-up sends
      the ball farther. Score <b>0&ndash;9 points</b> where the ball stops. Roll
      past <b>OUT</b> safely, but stop on it and the game ends. Touch a coin or
      stop on its tile to earn one gold. Gold is saved at game over.
    </p>
  </main>
</template>
<style scoped>
.gold {
  color: #834b00;
  background: #ffe59b;
  padding: 5px 10px;
  border-radius: 14px;
}
main {
  width: min(900px, 94%);
  margin: clamp(12px, 4vh, 48px) auto;
  color: #163450;
}
nav,
header,
.panel,
footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
a {
  color: #1556ab;
  text-decoration: none;
}
nav span {
  background: #ffe8a4;
  color: #76450b;
  padding: 7px 14px;
  border-radius: 24px;
}
h1 {
  font-size: clamp(25px, 6vw, 46px);
  letter-spacing: -0.05em;
  margin: 16px 0;
  font-weight: 950;
}
.score {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  letter-spacing: 0.08em;
}
.score b {
  font-size: 32px;
  letter-spacing: 0;
}
.stadium {
  overflow: hidden;
  border-radius: 22px;
  box-shadow: 0 6px #ccdfeb;
  cursor: pointer;
  user-select: none;
  touch-action: manipulation;
}
.panel {
  background: #0b3642;
  color: white;
  padding: 14px 5%;
  font-size: clamp(16px, 3vw, 22px);
  font-weight: 850;
}
button {
  font: inherit;
  border: 0;
  color: #452900;
  background: #ffcb44;
  box-shadow: 0 4px #cc7915;
  padding: 10px 7%;
  border-radius: 16px;
  cursor: pointer;
  white-space: nowrap;
  touch-action: manipulation;
}
button:disabled {
  background: #265261;
  box-shadow: none;
  color: #bfdae2;
}
footer {
  margin-top: 24px;
  justify-content: flex-start;
  flex-wrap: wrap;
  gap: 6px;
}
footer strong {
  margin-right: 10px;
}
footer span {
  padding: 5px 9px;
  border-radius: 10px;
  background: #d6f4e7;
  color: #075345;
}
footer .out {
  background: #ca1232;
  color: white;
}
p {
  line-height: 1.65;
  font-weight: 500;
  color: #45607b;
}
kbd {
  font: inherit;
  background: white;
  border: 1px solid #bfd3e8;
  padding: 1px 6px;
  border-radius: 6px;
}
@media (max-height: 540px) and (orientation: landscape) {
  main {
    width: min(94%, 112vh);
    margin: 6px auto;
  }
  header {
    position: absolute;
    top: 8px;
    right: 4%;
  }
  h1,
  nav span,
  p {
    display: none;
  }
  nav {
    height: 40px;
  }
  .panel {
    padding: 5px 4%;
  }
  button {
    padding: 5px 6%;
  }
  footer {
    margin-top: 10px;
  }
}
</style>
