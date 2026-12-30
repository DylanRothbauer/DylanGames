<script setup>
import { computed, ref, onMounted, onUnmounted } from "vue";
import { readBest, recordScore } from "../../services/scores.js";
import { launch, advance, stepTime, distanceAt } from "./physics.js";
import { coinField } from "./coins.js";
import Steps from "./Steps.vue";
const id = "infinite-stairs";
const mode = ref("aim"),
  angle = ref(35),
  ball = ref(launch(35)),
  trail = ref([]),
  flash = ref(null);
const coins = ref(0);
const points = ref([]);
let field;
function resetCoins() {
  coins.value = 0;
  points.value = [];
  field = coinField(points.value);
  field.update(ball.value);
}
resetCoins();
const distance = computed(() => distanceAt(ball.value.x));
const best = computed(() => readBest(id));
const mobile = matchMedia("(max-width:600px) and (orientation:portrait)");
const narrow = ref(mobile.matches);
function layout() {
  narrow.value = mobile.matches;
}
const status = computed(() => {
  if (mode.value === "aim") return "Time your launch";
  if (mode.value === "done")
    return "Stopped at " + distance.value.toFixed(1) + " m";
  if (flash.value) return flash.value.corner ? "Corner boost!" : "Flat landing";
  return ball.value.rolling ? "Rolling..." : "In flight";
});
let frame,
  last = 0,
  elapsed = 0,
  pending = 0,
  ticks = 0;
function action() {
  if (mode.value === "aim") {
    ball.value = launch(angle.value);
    mode.value = "flight";
  } else {
    elapsed = 0;
    angle.value = 6;
    ball.value = launch(6);
    resetCoins();
    mode.value = "aim";
  }
  pending = 0;
  flash.value = null;
  trail.value = [];
  last = performance.now();
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(tick);
}
function tick(now) {
  const dt = Math.max(0, Math.min(0.1, (now - last) / 1000));
  last = now;
  if (mode.value === "aim") {
    elapsed += dt;
    angle.value = 6 + 72 * (1 - Math.abs(((elapsed / 1.35) % 2) - 1));
  } else {
    pending += dt;
    while (pending >= stepTime && !ball.value.done) {
      pending -= stepTime;
      const p = ball.value;
      if (++ticks % 3 === 0) {
        if (trail.value.length === 16) trail.value.shift();
        trail.value.push({ x: p.x, y: p.y });
      }
      if (flash.value) {
        flash.value.age += stepTime / 0.48;
        if (flash.value.age >= 1) flash.value = null;
      }
      const hit = advance(p);
      coins.value += field.update(p);
      if (hit) flash.value = { ...hit, age: 0 };
    }
    if (ball.value.done) {
      mode.value = "done";
      flash.value = null;
      trail.value = [];
      recordScore(id, Number(distance.value.toFixed(1)), coins.value, {
        corners: ball.value.corners,
      });
      return;
    }
  }
  frame = requestAnimationFrame(tick);
}
function key(e) {
  if (e.code !== "Space" || e.target.closest("a,button")) return;
  e.preventDefault();
  if (!e.repeat && mode.value !== "flight") action();
}
onMounted(() => {
  last = performance.now();
  frame = requestAnimationFrame(tick);
  mobile.addEventListener("change", layout);
  window.addEventListener("keydown", key);
});
onUnmounted(() => {
  cancelAnimationFrame(frame);
  mobile.removeEventListener("change", layout);
  window.removeEventListener("keydown", key);
});
</script>
<template>
  <main>
    <nav>
      <RouterLink to="/">&larr; All games</RouterLink
      ><span>Best {{ best.toFixed(1) }} m</span>
    </nav>
    <header>
      <h1>Infinite Stairs</h1>
      <strong>{{ distance.toFixed(1) }} <small>m</small></strong>
    </header>
    <div class="arena">
      <Steps
        :ball="ball"
        :trail="trail"
        :coins="points"
        :aim="mode === 'aim'"
        :angle="angle"
        :flash="flash"
        :narrow="narrow"
        @click="mode === 'aim' && action()"
      />
      <section>
        <span aria-live="polite">{{ status }}</span><button @click="action">
          {{
            mode === "aim"
              ? "Launch"
              : mode === "flight"
                ? "Reset"
                : "Try again"
          }}
        </button>
      </section>
    </div>
    <footer>
      <b>{{ ball.corners }} corner boosts</b
      ><b class="gold">&#9733; {{ coins }} gold</b
      ><span>Launch {{ Math.round(angle) }}&deg;</span>
    </footer>
    <p>
      Tap the stairs or press <kbd>Space</kbd> to launch. Aim for the gold edges
      to gain speed. Steep hits bounce higher. Collect airborne gold and finish
      the run to keep it.
    </p>
  </main>
</template>
<style scoped>
.gold {
  color: #925510;
}
main {
  width: min(900px, 94%);
  margin: clamp(12px, 4vh, 48px) auto;
  color: #163450;
}
nav,
header,
section,
footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
a {
  color: #1556ab;
  text-decoration: none;
}
nav span,
footer b {
  background: #ffe8a4;
  color: #76450b;
  padding: 7px 14px;
  border-radius: 24px;
}
h1 {
  font-size: clamp(23px, 6vw, 46px);
  letter-spacing: -0.05em;
  margin: 16px 0;
  font-weight: 950;
}
strong {
  font-size: clamp(22px, 4vw, 32px);
}
small {
  font-size: 12px;
  letter-spacing: 0.05em;
}
.arena {
  border-radius: 22px;
  overflow: hidden;
  box-shadow: 0 6px #ccdfeb;
  user-select: none;
  touch-action: manipulation;
}
section {
  background: #252451;
  color: white;
  padding: 14px 5%;
  font-size: clamp(15px, 3vw, 22px);
  font-weight: 800;
}
button {
  background: #ffcb44;
  color: #452900;
  border: 0;
  box-shadow: 0 4px #cc7915;
  padding: 10px 6%;
  border-radius: 16px;
  font: inherit;
  white-space: nowrap;
}
button,
.steps {
  cursor: pointer;
}
footer {
  margin-top: 22px;
  font-size: 14px;
}
p {
  line-height: 1.6;
  color: #45607b;
  font-weight: 500;
}
kbd {
  font: inherit;
  background: white;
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
    right: 4%;
    top: 7px;
  }
  h1,
  nav span,
  p {
    display: none;
  }
  nav {
    height: 38px;
  }
  section {
    padding: 6px 5%;
  }
  button {
    padding: 6px 14px;
  }
}
</style>
