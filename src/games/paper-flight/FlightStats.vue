<script setup>
import { computed, ref, onUnmounted } from "vue";
import { client, stats } from "../../services/scores.js";
import { angleLeaders, recordsThrough } from "./career.js";
const props = defineProps({ uid: String });
const data = ref(null),
  error = ref(false);
const stop = client.value.watchCareer(
  props.uid,
  (value) => (data.value = value),
  () => (error.value = true),
);
onUnmounted(stop);
const score = computed(() => stats["paper-flight"]);
const history = computed(() =>
  recordsThrough(data.value?.history, score.value),
);
const leaders = computed(() => angleLeaders(data.value?.angles));
const format = (n, unit = "") =>
  n == null
    ? "\u2014"
    : n.toLocaleString(undefined, { maximumFractionDigits: unit ? 2 : 0 }) +
      unit;
const rows = computed(() => {
  const d = data.value ?? {};
  const { common, successful } = leaders.value;
  return [
    ["Total flights", format(score.value?.plays ?? 0)],
    ["Total distance", format(d.distance, " m")],
    [
      "Average distance",
      format(d.tracked ? d.distance / d.tracked : null, " m"),
    ],
    ["Highest altitude", format(d.height, " m")],
    ["Fastest speed", format(d.speed, " m/s")],
    ["Longest airtime", format(d.airtime, " s")],
    ["Lifetime coins earned", format(d.coins)],
    ["Lifetime power-ups", format(d.pickups)],
    [
      "Most common angle",
      common ? common.angle + "\u00b0" : "\u2014",
      common
        ? format(common.count) + (common.count === 1 ? " launch" : " launches")
        : "",
    ],
    [
      "Best average angle",
      successful ? successful.angle + "\u00b0" : "\u2014",
      successful
        ? format(successful.average, " m") +
          " over " +
          successful.count +
          (successful.count === 1 ? " flight" : " flights")
        : "",
    ],
  ];
});
const selected = ref(null);
const points = computed(() => {
  const last = Math.max(
    1,
    (score.value?.plays ?? 1) - history.value[0]?.flight,
  );
  const peak = history.value.at(-1)?.best || 1;
  return history.value.map((p) => ({
    ...p,
    x: 10 + (580 * (p.flight - history.value[0].flight)) / last,
    y: 126 - (114 * p.best) / peak,
  }));
});
const current = computed(
  () => points.value[selected.value] ?? points.value.at(-1),
);
const path = computed(
  () =>
    points.value
      .map((p, i) => (i ? "H" + p.x + "V" + p.y : "M" + p.x + " " + p.y))
      .join(" ") + " H590",
);
</script>
<template>
  <section class="career">
    <header>
      <h2>Paper Flight</h2>
      <RouterLink to="/games/paper-flight">Fly again &rarr;</RouterLink>
    </header>
    <p v-if="error" role="alert">
      Could not load flight statistics. Refresh to retry.
    </p>
    <p v-else-if="!data || score === undefined">Loading flight statistics...</p>
    <template v-else>
      <div class="chart">
        <div>
          Personal best <strong>{{ format(score?.best, " m") }}</strong>
        </div>
        <template v-if="current">
          <svg
            viewBox="0 0 600 140"
            role="img"
            aria-label="Personal best distance by flight number"
          >
            <path
              d="M10 12H590 M10 69H590 M10 126H590"
              stroke="#ffffff40"
              stroke-dasharray="5 6"
            />
            <path :d="path + ' V136 H10 Z'" fill="#59caff29" />
            <path
              :d="path"
              stroke="#73e9ff"
              stroke-width="4"
              fill="none"
              stroke-linejoin="round"
            />
            <circle
              v-for="p in points"
              :key="p.flight"
              :cx="p.x"
              :cy="p.y"
              r="4"
              fill="#fff"
            />
            <circle
              :cx="current.x"
              :cy="current.y"
              r="8"
              fill="#ffdc65"
              stroke="#173765"
              stroke-width="2"
            />
          </svg>
          <div class="detail" aria-live="polite">
            Through flight {{ current.flight }} &middot;
            {{ format(current.best, " m") }}
          </div>
          <label v-if="points.length > 1"
            >Explore records
            <input
              type="range"
              min="0"
              :max="points.length - 1"
              :value="selected ?? points.length - 1"
              @input="selected = Number($event.target.value)"
            />
          </label>
          <p v-else>Beat this distance to add another point.</p>
        </template>
        <p v-else>Finish your first flight to start your record history.</p>
      </div>
      <p v-if="(data.tracked ?? 0) < (score?.plays ?? 0)">
        Flight count and personal best include older flights. Detailed stats
        cover {{ data.tracked ?? 0 }} of {{ score.plays }} flights since
        tracking began.
      </p>
      <dl>
        <div v-for="[label, value, hint] in rows" :key="label">
          <dt>{{ label }}</dt>
          <dd>{{ value }}</dd>
          <small v-if="hint">{{ hint }}</small>
        </div>
      </dl>
      <p>
        Coins include gold you spent. Power-ups exclude ground recoveries. The
        best angle ranks launches by average distance.
      </p>
    </template>
  </section>
</template>
<style scoped>
.career {
  margin: 26px 0;
  padding: clamp(14px, 3vw, 26px);
  background: white;
  border-radius: 24px;
  box-shadow: 0 5px #dce6f3;
}
header,
.chart > div {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
}
h2 {
  letter-spacing: -0.04em;
  margin: 0;
}
a {
  color: #205bbb;
  font-weight: 750;
  text-decoration: none;
}
.chart {
  margin: 16px 0;
  padding: 18px;
  background: linear-gradient(140deg, #11294e, #214c87);
  color: white;
  border-radius: 18px;
}
.chart strong {
  font-size: 24px;
  color: #ffdf7b;
}
svg {
  display: block;
  width: 100%;
  margin: 8px 0;
}
.detail,
label,
.chart p {
  color: #e4f1ff;
  font-size: 14px;
}
label {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-top: 12px;
  flex-wrap: wrap;
}
input {
  flex: 1;
  min-width: 90px;
  accent-color: #ffdc65;
}
dl {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 140px), 1fr));
  gap: 10px;
}
dl div {
  background: #eff6ff;
  border-radius: 14px;
  padding: 14px;
  overflow-wrap: anywhere;
}
dt,
small,
p {
  color: #506582;
  font-size: 14px;
  line-height: 1.5;
}
dd {
  font-size: 21px;
  font-weight: 800;
  margin: 5px 0 0;
}
p:last-child {
  margin-bottom: 0;
}
</style>
