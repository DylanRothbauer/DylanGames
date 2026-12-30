<script setup>
import { computed, ref, onMounted, onUnmounted } from "vue";
import Court from "./Court.vue";
import {
  advance,
  difficulty,
  dt,
  preview,
  ready,
  result,
  shot,
  target,
} from "./physics.js";
import { inventory, readBest, recordScore } from "../../services/scores.js";
const id = "hoop-hustle";
const score = ref(0),
  swishes = ref(0),
  misses = ref(0),
  hits = ref(0),
  streak = ref(0);
const best = computed(() => Math.max(score.value, readBest(id)));
const ball = ref(ready()),
  phase = ref("ready"),
  aim = ref(null);
const feedback = ref(""),
  clock = ref(0);
const tier = computed(() => difficulty(hits.value));
const hoop = computed(() => target(hits.value, clock.value));
const dots = computed(() =>
  aim.value
    ? Array.from({ length: tier.value.dots }, (_, i) =>
        preview(aim.value, (i + 1) * 0.055),
      )
    : [],
);
let drag,
  frame,
  last,
  pending = 0,
  delay = 0;
function start(e) {
  if (phase.value !== "ready" || drag || e.button !== 0) return;
  e.currentTarget.setPointerCapture(e.pointerId);
  drag = {
    x: e.clientX,
    y: e.clientY,
    scale: 640 / e.currentTarget.clientWidth,
    id: e.pointerId,
  };
  aim.value = null;
}
function move(e) {
  if (drag?.id !== e.pointerId) return;
  const dx = (e.clientX - drag.x) * drag.scale,
    dy = (e.clientY - drag.y) * drag.scale;
  aim.value = dx > 0 && dy < -12 ? shot(dx, dy) : null;
}
function cancel() {
  drag = null;
  aim.value = null;
}
function release(e) {
  if (drag?.id !== e.pointerId) return;
  move(e);
  drag = null;
  shoot();
}
function shoot() {
  if (!aim.value || phase.value !== "ready") return;
  ball.value = aim.value;
  aim.value = null;
  phase.value = "flight";
  feedback.value = "";
}
function key(e) {
  if (phase.value !== "ready" || drag) return;
  if (e.key === "Escape") return cancel();
  if (e.key === " " || e.key === "Enter") {
    e.preventDefault();
    if (!e.repeat) shoot();
    return;
  }
  if (!e.key.startsWith("Arrow")) return;
  e.preventDefault();
  const b = aim.value ?? shot(94, -184);
  const a =
    Math.atan2(-b.vy, b.vx) +
    (e.key === "ArrowLeft" ? 0.018 : e.key === "ArrowRight" ? -0.018 : 0);
  const speed = Math.max(
    300,
    Math.hypot(b.vx, b.vy) +
      (e.key === "ArrowUp" ? 8 : e.key === "ArrowDown" ? -8 : 0),
  );
  const angle = Math.max(0.2, Math.min(1.52, a));
  aim.value = shot(
    (Math.cos(angle) * speed) / 3.6,
    (-Math.sin(angle) * speed) / 3.6,
  );
}
function settle() {
  const r = result(ball.value, streak.value);
  score.value += r.points;
  if (r.streak) swishes.value++;
  streak.value = r.streak;
  feedback.value = r.points ? r.label + " +" + r.points : "Miss";
  if (!r.points) misses.value++;
  phase.value = "pause";
  delay = 0.72;
  if (misses.value === 3)
    recordScore(id, score.value, swishes.value, { swishes: swishes.value });
}
function step() {
  if (phase.value === "over") return;
  if (phase.value === "pause") {
    delay -= dt;
    if (delay > 0) return;
    if (misses.value === 3) {
      phase.value = "over";
      return;
    }
    if (ball.value.made) {
      hits.value++;
      clock.value = 0;
    }
    ball.value = ready();
    phase.value = "ready";
    return;
  }
  clock.value += dt;
  if (phase.value === "flight") {
    advance(ball.value, hoop.value);
    if (ball.value.done) settle();
  }
}
function tick(now) {
  pending += Math.min(0.08, (now - last) / 1000);
  last = now;
  while (pending >= dt) {
    step();
    pending -= dt;
  }
  frame = requestAnimationFrame(tick);
}
function restart() {
  cancel();
  pending = delay = 0;
  score.value =
    swishes.value =
    misses.value =
    hits.value =
    streak.value =
    clock.value =
      0;
  feedback.value = "";
  ball.value = ready();
  phase.value = "ready";
}
onMounted(() => {
  last = performance.now();
  frame = requestAnimationFrame(tick);
});
onUnmounted(() => cancelAnimationFrame(frame));
</script>
<template>
  <main>
    <nav>
      <RouterLink to="/">&larr; All games</RouterLink
      ><span class="tier" aria-live="polite">{{ tier.name }}</span
      ><b>Best {{ best }}</b>
    </nav>
    <header>
      <h1>Hoop Hustle</h1>
      <strong>Score {{ score }}</strong>
    </header>
    <section>
      <div
        class="court"
        tabindex="0"
        role="application"
        aria-label="Basketball court. Drag up and right to shoot, or use arrows to aim and Space to shoot."
        @pointerdown="start"
        @pointermove="move"
        @pointerup="release"
        @pointercancel="cancel"
        @lostpointercapture="cancel"
        @keydown="key"
      >
        <Court
          :equipment="inventory[id]"
          :ball="ball"
          :hoop="hoop"
          :dots="dots"
          :aiming="!!aim"
          :flying="phase !== 'ready'"
        />
        <div class="hud">
          <span>Misses {{ misses }} / 3</span
          ><span>&#9733; {{ swishes }} gold</span
          ><span v-if="streak">Swish &times;{{ Math.min(5, streak) }}</span>
        </div>
      </div>
      <div class="end" v-if="phase === 'over'">
        <h2>Game over</h2>
        <strong>{{ score }} points</strong
        ><span
          >{{ hits }} {{ hits === 1 ? "basket" : "baskets" }} &middot; Best
          {{ best }}</span
        ><span>+{{ swishes }} gold from swishes</span
        ><button @click="restart">Play again</button>
      </div>
      <footer aria-live="polite">
        <span>{{
          phase === "over"
            ? "Final score " + score
            : aim
              ? drag
                ? "Release to shoot"
                : "Space to shoot"
              : phase === "flight"
                ? "In the air"
                : feedback || "Drag up and right to shoot"
        }}</span><b>{{ hits }} made</b>
        <button
          v-if="misses < 3"
          title="Restart without saving this game or its gold"
          @click="restart"
        >Reset</button>
      </footer>
    </section>
    <p>
      Drag anywhere on the court toward the hoop. A longer drag adds power.
      Release to shoot. The hoop moves vertically after 3 baskets, drifts
      sideways after 8, and speeds up again after 15.
    </p>
    <p>
      Each basket earns 2 points. Chain clean swishes for up to 5&times; points.
      Each swish earns 1 gold when the game ends after three misses.
    </p>
    <small
      >Keyboard: focus the court, use &larr; &rarr; for angle and &uarr; &darr;
      for power. Press Space to shoot.</small
    >
  </main>
</template>
<style scoped>
main {
  width: min(94%, 780px, 92vh);
  margin: 18px auto;
  color: #142e56;
}
nav,
header,
footer,
.hud {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: 850;
}
a {
  color: #225dbe;
  text-decoration: none;
}
.tier {
  color: #443593;
  background: #e4e1ff;
  border-radius: 20px;
  padding: 6px 12px;
  font-size: 14px;
}
nav b {
  background: #ffe59e;
  color: #724011;
  padding: 7px 16px;
  border-radius: 20px;
}
h1 {
  font-size: clamp(25px, 5vw, 44px);
  letter-spacing: -0.05em;
  margin: 14px 0;
}
strong {
  font-size: clamp(19px, 4vw, 30px);
}
section {
  position: relative;
  overflow: hidden;
  border-radius: 22px;
  box-shadow: 0 6px #cddded;
  background: #211e49;
  color: white;
}
.court {
  touch-action: none;
  user-select: none;
  cursor: crosshair;
  position: relative;
}
.court:focus-visible {
  outline: 4px solid #ffcb51;
  outline-offset: -5px;
}
.hud {
  position: absolute;
  inset: 5% 4% auto;
  pointer-events: none;
  font-size: clamp(12px, 2vw, 18px);
}
.hud span {
  background: #211e49b8;
  border-radius: 20px;
  padding: 6px 12px;
}
footer {
  gap: 10px;
  padding: 16px 5%;
  font-size: clamp(14px, 2.8vw, 20px);
}
footer b {
  margin-left: auto;
  white-space: nowrap;
  color: #ffd475;
}
footer button {
  font-size: 15px;
  padding: 10px 16px;
}
.end {
  position: absolute;
  inset: 0;
  display: grid;
  justify-items: center;
  align-content: center;
  gap: 12px;
  background: #19153ccc;
}
h2 {
  font-size: 32px;
  margin: 0;
}
button {
  border: none;
  border-radius: 15px;
  background: #ffcb44;
  box-shadow: 0 4px #c57916;
  padding: 12px 28px;
  font: inherit;
  font-weight: 900;
  cursor: pointer;
  color: #442503;
}
p,
small {
  line-height: 1.55;
  color: #445e80;
}
</style>
