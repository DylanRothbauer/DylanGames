<script setup>
import { computed, onMounted, onUnmounted, ref } from "vue";
import { inventory, readBest, recordScore } from "../../services/scores.js";
import { advance, newTrip, press, records, tiers, zone } from "./trip.js";
import Lagoon from "./Lagoon.vue";
import CatchReveal from "./CatchReveal.vue";
import Fish from "./Fish.vue";
const id = "fishing-frenzy";
const s = ref(newTrip());
const replay = ref(null),
  viewer = ref(null);
function showCatch(fish) {
  replay.value = fish;
  viewer.value.showModal();
}
const best = computed(() => readBest(id));
const leaders = computed(() => records(s.value.catches));
const lastCatch = computed(() => s.value.catches.at(-1));
const percent = (n) => 100 * n + "%";
const band = computed(() => zone(s.value.fish?.tier ?? 0));
const clock = computed(() => {
  const seconds = Math.ceil(s.value.left);
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
});
const action = computed(
  () =>
    ({
      aim: "Cast",
      cast: "Casting...",
      wait: "Wait...",
      bite: "Hook!",
      reel: s.value.holding ? "Reeling" : "Hold to reel",
      result: "Next cast...",
    })[s.value.phase],
);
const advice = computed(() => {
  const t = s.value;
  if (t.phase === "aim") return t.power < 0.5 ? "Shallows" : "Deep water";
  if (t.phase === "bite") return "Bite! Tap now";
  if (t.phase === "result") return t.progress === 1 ? "Landed!" : "Got away";
  if (t.phase === "reel") {
    if (t.tension < band.value[0]) return "Hold to tighten";
    if (t.tension > band.value[1]) return "Release!";
    return "Steady!";
  }
  return t.notice || "Watch for a bite";
});
let frame, last, pointer;
function update() {
  const now = performance.now();
  if (s.value.phase !== "over") {
    advance(s.value, (now - last) / 1000);
    if (s.value.phase === "over")
      recordScore(id, s.value.score, 0, {
        catches: s.value.catches,
        lost: s.value.lost,
      });
  }
  last = now;
}
function tick() {
  update();
  if (s.value.phase !== "over") frame = requestAnimationFrame(tick);
}
function restart() {
  s.value = newTrip();
  last = performance.now();
  cancelAnimationFrame(frame);
  tick();
}
function down(e) {
  if (e.button !== 0 || !e.isPrimary) return;
  pointer = e.pointerId;
  e.currentTarget.setPointerCapture(pointer);
  update();
  press(s.value);
}
function release(e) {
  if (e?.pointerId != null && e.pointerId !== pointer) return;
  pointer = null;
  s.value.holding = false;
}
function key(e) {
  if (e.code !== "Space" || s.value.phase === "over" || e.target.closest("a"))
    return;
  e.preventDefault();
  if (e.type === "keyup") release();
  else if (!e.repeat) {
    update();
    press(s.value);
  }
}
onMounted(() => {
  restart();
  window.addEventListener("keydown", key);
  window.addEventListener("keyup", key);
  window.addEventListener("blur", release);
});
onUnmounted(() => {
  cancelAnimationFrame(frame);
  window.removeEventListener("keydown", key);
  window.removeEventListener("keyup", key);
  window.removeEventListener("blur", release);
});
</script>
<template>
  <main>
    <nav>
      <RouterLink to="/">&larr; All games</RouterLink><b>Best {{ best }}</b>
    </nav>
    <header>
      <h1>Fishing Frenzy</h1>
      <strong>Score {{ s.score }}</strong>
    </header>
    <section v-if="s.phase !== 'over'" class="arena">
      <div class="water">
        <Lagoon :trip="s" :equipment="inventory[id]" />
        <div class="hud">
          <span :class="{ urgent: s.left <= 10 }">{{ clock }}</span><span
            >{{ s.catches.length }} caught</span
          >
        </div>
        <CatchReveal
          v-if="
            s.phase === 'result' && s.progress === 1 && lastCatch?.tier >= 5
          "
          :fish="lastCatch"
        />
        <div class="catch" v-else-if="s.phase === 'result'" role="status">
          <template v-if="s.progress === 1">
            <svg viewBox="-66 -48 125 88"><Fish :fish="lastCatch" /></svg>
            <div>
              <small
                ><span
                  v-if="lastCatch.mutation !== 'Normal'"
                  :class="lastCatch.mutation"
                  >{{ lastCatch.mutation }}</span
                >
                {{ tiers[lastCatch.tier] }} &middot;
                {{ lastCatch.weight.toFixed(1) }} lb</small
              >
              <strong>{{ lastCatch.name }}</strong>+{{ lastCatch.points }}
              points
            </div>
          </template>
          <strong v-else>{{ s.notice }}</strong>
        </div>
      </div>
      <div class="controls">
        <div class="meter">
          <div class="labels">
            <strong>{{ advice }}</strong><span v-if="s.phase === 'aim'"
              >Power</span
            ><span v-if="s.phase === 'reel'"
              >{{ Math.floor(s.progress * 100) }}%</span
            >
          </div>
          <div v-if="s.phase === 'aim'" class="track power">
            <i
              v-for="p in [0.33, 0.83]"
              :key="p"
              :style="{ left: percent(p - 0.055), width: '11%' }"
            />
            <b :style="{ left: percent(s.power) }" />
          </div>
          <template v-else-if="s.phase === 'reel'">
            <div class="track tension" :class="{ danger: s.stress > 0.3 }">
              <i
                :style="{
                  left: percent(band[0]),
                  width: percent(band[1] - band[0]),
                }"
              />
              <b :style="{ left: percent(s.tension) }" />
            </div>
            <div class="track progress">
              <i :style="{ width: percent(s.progress) }" />
            </div>
          </template>
          <small v-else>{{
            s.phase === "bite"
              ? "Tap to hook the fish"
              : s.power < 0.5
                ? "Shallows"
                : "Deep water"
          }}</small>
        </div>
        <button
          :class="{ bite: s.phase === 'bite', held: s.holding }"
          @pointerdown="down"
          @pointerup="release"
          @pointercancel="release"
          @lostpointercapture="release"
          @contextmenu.prevent
          @click="
            (e) => {
              if (e.detail === 0) {
                press(s);
                release();
              }
            }
          "
        >
          {{ action }}
        </button>
      </div>
    </section>
    <section v-else class="summary">
      <h2>Trip report</h2>
      <p>
        {{ s.catches.length }} caught &middot; {{ s.lost }} escaped &middot;
        {{ s.score }} points
      </p>
      <div v-if="s.catches.length" class="records">
        <article v-for="(fish, label) in leaders" :key="label">
          <small>{{ label }} catch</small>
          <svg viewBox="-66 -48 125 88"><Fish :fish="fish" /></svg>
          <strong
            ><span v-if="fish.mutation !== 'Normal'" :class="fish.mutation">{{
              fish.mutation
            }}</span>
            {{ fish.name }}</strong
          >
          {{ tiers[fish.tier] }} &middot; {{ fish.weight.toFixed(1) }} lb
        </article>
      </div>
      <p v-else>
        Try tapping as soon as the yellow exclamation mark appears. Keep the
        white marker in green to land your catch.
      </p>
      <button @click="restart">Fish again</button>
      <nav>
        <RouterLink to="/profile?game=fishing-frenzy">My Fishdex</RouterLink>
        <RouterLink to="/leaderboard/fishing-frenzy">Top 10 &rarr;</RouterLink>
      </nav>
    </section>
    <template v-if="s.phase !== 'over'">
      <p v-if="!s.started">
        Your 90 seconds start on the first cast. Aim for either green zone to
        improve your odds of a rare catch. Each half of the bar has eight
        different fish.
      </p>
      <p>
        Tap the button or press Space when you see <b>!</b> Hold to tighten the
        line and release to loosen it. Stay in green to reel in. Too long in red
        and you lose the fish.
      </p>
    </template>
    <dialog
      class="viewer"
      ref="viewer"
      aria-label="Catch details"
      @close="replay = null"
    >
      <CatchReveal v-if="replay" :fish="replay" />
      <form method="dialog"><button aria-label="Close">&times;</button></form>
    </dialog>
    <section class="log" v-if="s.catches.length">
      <h2>Catch log</h2>
      <div
        v-for="(fish, i) in [...s.catches].reverse()"
        :key="s.catches.length - i"
        :class="tiers[fish.tier]"
      >
        <button
          class="replay"
          v-if="s.phase === 'over' && fish.tier >= 5"
          :aria-label="'Replay ' + fish.name"
          @click="showCatch(fish)"
        >
          <svg viewBox="-66 -48 125 88"><Fish :fish="fish" /></svg
          >Replay</button
        ><svg v-else viewBox="-66 -48 125 88"><Fish :fish="fish" /></svg>
        <div>
          <b
            ><span v-if="fish.mutation !== 'Normal'" :class="fish.mutation">{{
              fish.mutation
            }}</span>
            {{ fish.name }}</b
          >
          <small>
            <span class="rarity">{{ tiers[fish.tier] }}</span>
            {{ fish.weight.toFixed(1) }} lb
          </small>
        </div>
        <strong>+{{ fish.points }}</strong>
      </div>
    </section>
  </main>
</template>
<style scoped>
:is(
  .Golden,
  .Rainbow,
  .Frozen,
  .Radioactive,
  .Magma,
  .Galaxy,
  .Glitched,
  .Coder
) {
  display: inline-block;
  padding: 2px 6px;
  border-radius: 6px;
  color: white;
  border: 1px solid #ffffff50;
  font-size: 12px;
  font-weight: 900;
  text-transform: uppercase;
}
.Golden {
  background: linear-gradient(115deg, #ffc12d, #fff5ac, #ffc12d);
  color: #563000;
  border-color: #bf810e;
}
.Rainbow {
  background: linear-gradient(110deg, #b40463, #6530a7, #006f81);
}
.Frozen {
  background: #bdefff;
  color: #114677;
}
.Radioactive {
  background: #cbff2b;
  color: #284115;
}
.Magma {
  background: linear-gradient(105deg, #771a24, #c33f00);
}
.Galaxy {
  background: linear-gradient(110deg, #261351, #7030b1);
}
.Glitched {
  background: #171636;
  text-shadow:
    1px 0 #ff0099,
    -1px 0 #00ddff;
}
.Coder {
  background: #002a1d;
  color: #49ff85;
  font-family: monospace;
}
main {
  width: min(94%, 800px, 103vh);
  margin: 18px auto 60px;
  color: #143358;
}
nav,
header,
.controls,
.hud,
.labels,
.log > div {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}
a {
  color: #205bbb;
  text-decoration: none;
  font-weight: 800;
}
nav b {
  background: #ffe699;
  color: #6e4200;
  padding: 7px 16px;
  border-radius: 25px;
}
h1 {
  font-size: clamp(23px, 5vw, 43px);
  margin: 14px 0;
  letter-spacing: -0.05em;
}
header strong {
  font-size: clamp(17px, 4vw, 29px);
}
section {
  background: white;
  border-radius: 23px;
  overflow: hidden;
  box-shadow: 0 5px #d9e6f4;
  margin-bottom: 22px;
}
.water {
  position: relative;
}
.arena {
  user-select: none;
  background: #092345;
  color: white;
}
.hud {
  position: absolute;
  inset: 4% 3% auto 36%;
  font-size: clamp(14px, 2.6vw, 20px);
  font-weight: 900;
}
.hud span {
  padding: 6px 13px;
  background: #092345db;
  border-radius: 20px;
  font-variant-numeric: tabular-nums;
}
.hud .urgent {
  background: #c73e35;
}
.controls {
  padding: 12px 4% 17px;
  gap: 6%;
  min-height: 108px;
}
.meter {
  flex: 1;
}
.labels {
  font-size: clamp(14px, 2.3vw, 19px);
}
.labels span,
small {
  font-size: 13px;
  color: #b3e4fc;
}
.track {
  position: relative;
  border-radius: 10px;
  height: 15px;
  margin-top: 12px;
}
.power {
  background: linear-gradient(
    90deg,
    #2aaec4 49.5%,
    white 49.5% 50.5%,
    #496bcd 50.5%
  );
}
.tension {
  background: linear-gradient(90deg, #ff605e 12%, #f29a4f 12% 86%, #ff605e 86%);
}
.danger {
  box-shadow: 0 0 10px #ff5b5b;
}
i,
.track b {
  position: absolute;
  inset: 0 auto;
  background: #3cec9e;
}
.track b {
  background: white;
  inset: -5px auto;
  width: 5px;
  transform: translateX(-50%);
  border-radius: 5px;
  box-shadow: 0 1px 4px #102847;
}
.progress {
  height: 6px;
  background: #345378;
  overflow: hidden;
}
.progress i {
  background: #ffd65c;
}
button {
  font: inherit;
  font-size: clamp(15px, 2.5vw, 21px);
  font-weight: 900;
  cursor: pointer;
  border: none;
  border-radius: 16px;
  padding: 14px 8px;
  min-width: 31%;
  background: #ffce49;
  color: #442706;
  box-shadow: 0 5px #ce7416;
  touch-action: none;
  user-select: none;
  -webkit-touch-callout: none;
}
.held,
.bite {
  background: #56f2bd;
  box-shadow: 0 4px #0a977a;
}
.catch {
  position: absolute;
  top: 53%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: #092345ed;
  padding: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
  border-radius: 18px;
  width: max-content;
  max-width: 95%;
  color: #ffdb72;
}
.catch svg {
  width: clamp(68px, 16vw, 130px);
}
.catch strong,
.records strong {
  display: block;
  color: white;
  font-size: clamp(16px, 3vw, 23px);
}
p {
  color: #466081;
  line-height: 1.5;
}
.summary,
.log {
  padding: 5%;
  margin-top: 18px;
}
h2 {
  margin: 0;
}
.records {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
article {
  background: linear-gradient(#087d96, #112d5c);
  padding: 14px 6px;
  text-align: center;
  border-radius: 16px;
  color: white;
  font-size: 14px;
}
article svg {
  display: block;
  width: min(100%, 175px);
  margin: auto;
}
article small {
  text-transform: uppercase;
  color: #ffdc78;
  font-weight: 900;
}
.summary button {
  margin: 18px 0 6px;
  padding-inline: 22px;
}
.log > div {
  border-left: 5px solid var(--tier);
  border-radius: 10px;
  background: linear-gradient(
    95deg,
    color-mix(in srgb, var(--tier) 9%, white),
    #f8fbff
  );
  padding: 12px 12px 12px 4px;
  margin-top: 10px;
}
.Common {
  --tier: #526479;
}
.Uncommon {
  --tier: #087443;
}
.Rare {
  --tier: #175ac4;
}
.Epic {
  --tier: #7833be;
}
.Legendary {
  --tier: #ffc234;
}
.Mythical {
  --tier: #bc2349;
}
.Secret {
  --tier: #17213e;
}
.Celestial {
  --tier: #007187;
}
.rarity {
  background: var(--tier);
  color: white;
  border-radius: 6px;
  padding: 4px 7px;
  font-size: 11px;
  font-weight: 900;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
.Legendary .rarity {
  color: #502d00;
}
.Secret .rarity {
  color: #e4caff;
}
.Celestial .rarity {
  background: linear-gradient(110deg, #007187, #4431a2, #952365);
}
.log svg {
  width: clamp(42px, 13vw, 64px);
}
.log div div {
  flex: 1;
}
.log small {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 5px;
  color: #415978;
  font-weight: 700;
  white-space: nowrap;
}
@media (max-width: 480px) {
  .controls button {
    width: 34%;
  }
  .labels {
    gap: 4px;
  }
  .labels span {
    font-size: 11px;
  }
  .controls {
    min-height: 98px;
  }
}
.viewer {
  width: min(94vw, 680px);
  height: min(80dvh, 460px);
  margin: auto;
  border: 0;
  border-radius: 20px;
  padding: 0;
}
.viewer::backdrop {
  background: #06132bc9;
}
.viewer button {
  min-width: 0;
  color: white;
  position: absolute;
  right: 8px;
  top: 8px;
  padding: 0;
  width: 34px;
  height: 34px;
  min-height: 0;
  font-size: 22px;
  background: #364579;
  box-shadow: none;
}
.log .replay {
  display: grid;
  place-items: center;
  padding: 4px;
  font-size: 12px;
  background: #14335a;
  color: white;
  box-shadow: none;
}
</style>
