<script setup>
import { computed } from "vue";
import { stats } from "../../services/scores.js";
const score = computed(() => stats["infinite-stairs"]);
const run = computed(() => score.value?.run);
const meters = (value) => (value == null ? "\u2014" : value.toFixed(1) + " m");
const rows = computed(() => [
  ["Launches", score.value?.plays ?? 0],
  ["Best distance", meters(score.value?.best)],
  ["Last distance", meters(score.value?.latest)],
  ["Total distance", meters(run.value?.distance)],
  [
    "Average distance",
    meters(run.value && run.value.distance / run.value.count),
  ],
  ["Corner boosts", run.value?.boosts],
  ["Most boosts in one run", run.value?.record],
  ["Gold collected", run.value?.coins],
]);
</script>
<template>
  <section>
    <header>
      <h2>Infinite Stairs</h2>
      <RouterLink to="/games/infinite-stairs">Play again &rarr;</RouterLink>
    </header>
    <dl>
      <div v-for="[name, value] in rows" :key="name">
        <dt>{{ name }}</dt>
        <dd>{{ value ?? "\u2014" }}</dd>
      </div>
    </dl>
    <p v-if="!run">Finish a launch to start tracking detailed statistics.</p>
    <p v-else-if="run.count < score.plays">
      Distance totals, averages, boosts and gold cover {{ run.count }} launches
      since detailed tracking began.
    </p>
  </section>
</template>
<style scoped>
section {
  margin-top: 20px;
}
header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
dl {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(144px, 1fr));
  gap: 12px;
}
dl div {
  background: white;
  padding: 16px;
  border-radius: 16px;
  box-shadow: 0 4px #dce6f3;
}
dt {
  color: #466488;
  font-size: 14px;
}
dd {
  margin: 6px 0 0;
  font-size: 22px;
  font-weight: 900;
}
</style>
