<script setup>
import { computed, ref, onUnmounted } from "vue";
import { client, stats } from "../../services/scores.js";
const props = defineProps({ uid: String });
const score = computed(() => stats["wicket-rush"]);
const totals = ref(null),
  failed = ref(false);
const stop = client.value.watchCareer(
  props.uid,
  (value) => (totals.value = value),
  () => (failed.value = true),
  "wicket-rush",
);
onUnmounted(stop);
const peak = computed(() =>
  Math.max(1, ...(totals.value?.recent ?? []).map((r) => r.score)),
);
const rows = computed(() => {
  const d = totals.value ?? {};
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
</script>
<template>
  <section class="batting">
    <header>
      <h2>Wicket Rush</h2>
      <RouterLink to="/games/wicket-rush">Play again &rarr;</RouterLink>
    </header>
    <div class="chart">
      <header>
        Personal best <strong>{{ score?.best ?? "\u2014" }}</strong>
      </header>
      <template v-if="totals?.recent?.length">
        <p>Recent scores &middot; Oldest to newest</p>
        <ol>
          <li
            v-for="item in totals.recent"
            :key="item.game"
            :title="'Game ' + item.game + ' scored ' + item.score"
            :aria-label="'Game ' + item.game + ' scored ' + item.score"
          >
            <b>{{ item.score }}</b><i
              :style="{ height: (item.score / peak) * 95 + 'px' }"
            ></i>
          </li>
        </ol>
      </template>
      <p v-else-if="!failed && totals">
        Finish a game to start your score chart.
      </p>
    </div>
    <p v-if="failed" role="alert">
      Detailed statistics are unavailable. Refresh to retry.
    </p>
    <p v-else-if="!totals || score === undefined">Loading statistics...</p>
    <p v-else-if="(totals.tracked ?? 0) < (score?.plays ?? 0)">
      Games played, last score and personal best include older games. Detailed
      stats cover {{ totals.tracked ?? 0 }} of {{ score.plays }} games.
    </p>
    <dl>
      <div v-for="[label, value] in rows" :key="label">
        <dt>{{ label }}</dt>
        <dd>{{ value ?? "\u2014" }}</dd>
      </div>
    </dl>
    <p>
      Every numbered tile counts as a safe shot, including zero. The final OUT
      counts toward total shots.
    </p>
    <RouterLink to="/leaderboard/wicket-rush">See the top 10 &rarr;</RouterLink>
  </section>
</template>
<style scoped>
.batting {
  margin: 26px 0;
  padding: clamp(14px, 3vw, 26px);
  background: white;
  border-radius: 24px;
  box-shadow: 0 5px #dce6f3;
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
}
li {
  flex: 1;
  max-width: 58px;
  text-align: center;
  font-size: 13px;
}
i {
  display: block;
  margin-top: 6px;
  border-radius: 5px 5px 0 0;
  min-height: 3px;
  background: #70eed0;
}
li:last-child i {
  background: #ffdc65;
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
