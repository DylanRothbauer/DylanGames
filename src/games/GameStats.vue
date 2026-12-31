<script setup>
import { computed, ref, onUnmounted } from "vue";
import { client, stats } from "../services/scores.js";
import Fishdex from "./fishing-frenzy/Fishdex.vue";
import { species } from "./fishing-frenzy/trip.js";
const props = defineProps({ uid: String, game: Object });
const stairs = props.game.id === "infinite-stairs";
const hoops = props.game.id === "hoop-hustle";
const fishing = props.game.id === "fishing-frenzy";
const score = computed(() => stats[props.game.id]);
const totals = ref(null),
  failed = ref(false);
const stop = client.value.watchCareer(
  props.uid,
  (value) => (totals.value = value),
  () => (failed.value = true),
  props.game.id,
);
onUnmounted(stop);

const recent = computed(() => {
  const data = [...(totals.value?.recent ?? [])];
  const last = score.value;
  if ((stairs || hoops) && last && last.plays > (data.at(-1)?.game ?? 0)) {
    data.push({ game: last.plays, score: last.latest });
  }
  return data.slice(-10);
});
const peak = computed(() => Math.max(1, ...recent.value.map((r) => r.score)));
const format = (value) =>
  value == null ? "\u2014" : props.game.formatScore(value);
const rows = computed(() => {
  const d = totals.value ?? {};
  const s = score.value;
  if (fishing)
    return [
      ["Fishing trips", s?.plays ?? 0],
      ["Last score", s?.latest],
      ["Total points", d.points ?? 0],
      ["Average score", d.game ? (d.points / d.game).toFixed(1) : null],
      ["Fish caught", d.caught ?? 0],
      ["Fish escaped", d.lost ?? 0],
      ["Most in one trip", d.most ?? 0],
      [
        "Species found",
        Object.keys(d.dex ?? {}).length + " / " + species.length,
      ],
    ];
  if (stairs) {
    const run = s?.run;
    return [
      ["Launches", s?.plays ?? 0],
      ["Last distance", format(s?.latest)],
      ["Total distance", format(run?.distance)],
      [
        "Average distance",
        format(run?.count ? run.distance / run.count : null),
      ],
      ["Corner boosts", run?.boosts],
      [
        "Boosts per launch",
        run?.count ? (run.boosts / run.count).toFixed(1) : null,
      ],
      ["Most boosts in one run", run?.record],
      ["Gold collected", run?.coins],
    ];
  }
  if (hoops)
    return [
      ["Games played", s?.plays ?? 0],
      ["Last score", s?.latest],
      ["Total points", d.points],
      ["Average score", d.tracked ? (d.points / d.tracked).toFixed(1) : null],
      ["Last game swishes", s?.swishes],
      ["Total swishes", d.swishes],
      ["Most swishes in a game", d.record],
      ["Gold earned", d.gold],
    ];
  const safe = d.shots - d.tracked;
  return [
    ["Games played", score.value?.plays ?? 0],
    ["Last score", score.value?.latest],
    ["Total points", d.points],
    ["Average score", d.tracked ? (d.points / d.tracked).toFixed(1) : null],
    ["Total shots", d.shots],
    ["Safe shots", d.tracked ? safe : null],
    [
      "Safe-shot rate",
      d.shots ? ((100 * safe) / d.shots).toFixed(1) + "%" : null,
    ],
    ["Longest safe streak", d.streak],
  ];
});

const tracked = computed(
  () =>
    (fishing
      ? totals.value?.game
      : stairs
        ? score.value?.run?.count
        : totals.value?.tracked) ?? 0,
);
</script>
<template>
  <section class="panel" :class="game.id">
    <header>
      <h2>{{ game.title }}</h2>
      <RouterLink :to="'/games/' + game.id">Play again &rarr;</RouterLink>
    </header>
    <div class="chart">
      <header>
        Personal best <strong>{{ format(score?.best) }}</strong>
      </header>
      <template v-if="recent.length">
        <p>
          {{ stairs ? "Recent distances (m)" : "Recent scores" }} &middot;
          Oldest to newest
        </p>
        <ol>
          <li
            v-for="item in recent"
            :key="item.game"
            :title="
              (stairs ? 'Launch ' : 'Game ') +
              item.game +
              ' / ' +
              format(item.score)
            "
            :aria-label="
              (stairs ? 'Launch ' : 'Game ') +
              item.game +
              ' / ' +
              format(item.score)
            "
          >
            <b>{{ stairs ? item.score.toFixed(1) : item.score }}</b>
            <i :style="{ height: (item.score / peak) * 95 + 'px' }"></i>
          </li>
        </ol>
      </template>
      <p v-else-if="totals">
        Finish {{ stairs ? "a launch" : "a game" }} to start your chart.
      </p>
    </div>
    <p v-if="failed" role="alert">
      Detailed statistics are unavailable. Refresh to retry.
    </p>
    <p v-else-if="!totals">Loading statistics...</p>
    <p v-else-if="tracked < (score?.plays ?? 0)">
      Personal best and play count include earlier results. Detailed totals
      cover {{ tracked }} of {{ score.plays }}
      {{ stairs ? "launches" : "games" }}.
    </p>
    <dl>
      <div v-for="[label, value] in rows" :key="label">
        <dt>{{ label }}</dt>
        <dd>{{ value ?? "\u2014" }}</dd>
      </div>
    </dl>
    <Fishdex
      v-if="fishing && totals"
      :dex="totals.dex ?? {}"
      :records="score?.records ?? {}"
    />
    <p v-else-if="fishing">
      Your Fishdex fills in as you complete fishing trips.
    </p>
    <p v-else-if="hoops">
      Each clean swish earns one gold. Rim and backboard shots break the streak.
    </p>
    <p v-else-if="stairs">
      Distance measures horizontal travel. Each golden corner hit counts as a
      boost.
    </p>
    <p v-else>
      Every numbered tile counts as a safe shot, including zero. The final OUT
      counts toward total shots.
    </p>
    <RouterLink :to="'/leaderboard/' + game.id"
      >See the top 10 &rarr;</RouterLink
    >
  </section>
</template>
<style scoped>
.fishing-frenzy .chart {
  background: linear-gradient(135deg, #092345, #067889);
}
.panel {
  margin: 26px 0;
  padding: clamp(14px, 3vw, 26px);
  background: white;
  border-radius: 24px;
  box-shadow: 0 5px #dce6f3;
}
.infinite-stairs .chart {
  background: linear-gradient(140deg, #23215d, #64439b);
}
.hoop-hustle .chart {
  background: linear-gradient(140deg, #241d54, #953949);
}
.hoop-hustle i {
  background: #ffac84;
}
.panel li:last-child i {
  background: #ffdc65;
}
.infinite-stairs .chart p,
.hoop-hustle .chart p {
  color: #fff0fa;
}
header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}
h2 {
  margin: 0;
  letter-spacing: -0.04em;
}
a {
  color: #205bbb;
  text-decoration: none;
  font-weight: 750;
}
.chart {
  margin: 16px 0;
  background: linear-gradient(140deg, #0b3642, #09634c);
  border-radius: 18px;
  color: white;
  padding: 18px;
}
strong {
  font-size: 26px;
  color: #ffdd77;
}
.chart p {
  color: #cff5eb;
  margin-bottom: 0;
}
ol {
  list-style: none;
  padding: 0;
  margin: 12px 0 0;
  display: flex;
  align-items: end;
  gap: clamp(3px, 1vw, 10px);
  border-bottom: 1px solid #ffffff55;
  overflow-x: auto;
  padding-top: 4px;
}
li {
  flex: 1;
  max-width: 58px;
  text-align: center;
  font-size: 13px;
  white-space: nowrap;
}
i {
  display: block;
  margin-top: 6px;
  border-radius: 5px 5px 0 0;
  min-height: 3px;
  background: #70eed0;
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
}
dt,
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
</style>
