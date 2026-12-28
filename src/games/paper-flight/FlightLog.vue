<script setup>
import { ref, computed, watch, onMounted } from "vue";
import {
  client,
  user,
  connections,
  friendsError,
  busy,
  configured,
} from "../../services/scores.js";
import { powerUps } from "./log.js";

const props = defineProps([
  "log",
  "coins",
  "best",
  "distance",
  "record",
  "colors",
]);
defineEmits(["again", "dismiss"]);
const dialog = ref(null);
const globalView = ref(false);
const leader = ref(null);
const note = ref("");
const delta = computed(
  () => Math.round((props.distance - leader.value.best) * 10) / 10,
);
const friendIds = computed(() =>
  connections.value
    .filter((row) => row.accepted)
    .map((row) => row.members.find((uid) => uid !== user.value?.uid)),
);
onMounted(() => dialog.value.showModal());

watch(
  [globalView, client, user, friendIds, friendsError, busy],
  ([global, api, account, ids, failed, loading], _, cleanup) => {
    leader.value = null;
    note.value = "Loading records…";
    let active = true;
    let stop;
    cleanup(() => {
      active = false;
      stop?.();
    });
    function receive(entry) {
      if (!active) return;
      leader.value = entry;
      note.value = global
        ? "No published scores yet."
        : "No friends have published a score yet.";
    }
    function fail() {
      if (active) note.value = "Records are unavailable right now.";
    }
    if (!configured || (!api && !loading)) return fail();
    if (!api) return;
    if (global) {
      stop = api.watchTop("paper-flight", (rows) => receive(rows[0]), fail, 1);
    } else if (!account) {
      if (!loading) note.value = "Sign in to compare with friends.";
    } else if (failed) fail();
    else if (!ids.length)
      note.value = "Add friends to compare published bests.";
    else api.friends.topRecord("paper-flight", ids).then(receive, fail);
  },
  { immediate: true },
);
</script>

<template>
  <dialog
    ref="dialog"
    aria-labelledby="log-title"
    @click.stop
    @cancel.prevent="$emit('dismiss')"
  >
    <header>
      <div class="row">
        <h2 id="log-title">Flight Log</h2>
        <button
          class="close"
          aria-label="Close flight log"
          @click="$emit('dismiss')"
        >
          &times;
        </button>
      </div>
      <div class="row">
        <strong>{{ distance.toFixed(1) }} <small>m</small></strong>
        <b class="gold">&#9733; {{ coins }} gold</b>
      </div>
      <div class="sub">
        {{
          record
            ? "New personal best!"
            : "Personal best " + best.toFixed(1) + " m"
        }}
      </div>
    </header>
    <article>
      <div class="metrics">
        <div>
          Top speed<b>{{ log.speed.toFixed(1) }} m/s</b>
        </div>
        <div>
          Top height<b>{{ log.height.toFixed(1) }} m</b>
        </div>
        <div>
          Air time<b>{{ log.airtime.toFixed(2) }} s</b>
        </div>
      </div>
      <div class="launch">
        Launch &middot; {{ log.angle }}&deg; &middot; {{ log.power }}% power
        {{ log.power === 100 ? "(+25% boost)" : "" }}
      </div>
      <h3>Power-ups &amp; recoveries</h3>
      <div class="counts">
        <div v-for="(label, key) in powerUps" :key="key">
          <i :style="{ background: colors[key] }"></i>{{ label }}
          <b>{{ log.counts[key] }}</b>
        </div>
      </div>
      <div class="row comparison">
        <h3>Top record</h3>
        <div class="tabs" role="group" aria-label="Record comparison">
          <button :aria-pressed="!globalView" @click="globalView = false">
            Friends
          </button>
          <button :aria-pressed="globalView" @click="globalView = true">
            Global
          </button>
        </div>
      </div>
      <div class="result" role="status">
        <template v-if="leader">
          <div class="row">
            <b
              >{{ leader.name
              }}{{ leader.uid === user?.uid ? " (you)" : "" }}</b
            ><b>{{ leader.best.toFixed(1) }} m</b>
          </div>
          <span>{{
            delta === 0
              ? "This flight matched the record."
              : "This flight was " +
                Math.abs(delta).toFixed(1) +
                " m " +
                (delta > 0 ? "ahead." : "short.")
          }}</span>
        </template>
        <span v-else>{{ note }}</span>
      </div>
    </article>
    <footer class="row">
      <RouterLink :to="globalView ? '/leaderboard/paper-flight' : '/friends'"
        >{{ globalView ? "Leaderboard" : "Friends" }} &rarr;</RouterLink
      >
      <button class="again" autofocus @click="$emit('again')">Fly again</button>
    </footer>
  </dialog>
</template>

<style scoped>
dialog {
  width: min(480px, 94vw);
  max-width: none;
  max-height: 94dvh;
  overflow: auto;
  border: none;
  border-radius: 24px;
  padding: 0;
  color: #183656;
  box-shadow: 0 24px 70px #102c5166;
  font-size: 14px;
  font-variant-numeric: tabular-nums;
  --pad: clamp(15px, 4vw, 24px);
}
dialog::backdrop {
  background: #112f507a;
  backdrop-filter: blur(3px);
}
header {
  background: linear-gradient(115deg, #d7eeff, #e1e7ff);
  padding: 15px var(--pad);
}
.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
h2,
h3 {
  margin: 0;
  letter-spacing: -0.035em;
}
h2 {
  font-size: 23px;
}
h3 {
  font-size: 16px;
}
button {
  font: inherit;
  color: inherit;
  border: 0;
  cursor: pointer;
  background: transparent;
  border-radius: 12px;
}
.close {
  font-size: 22px;
  background: white;
  width: 32px;
  height: 32px;
}
strong {
  font-size: clamp(32px, 8vw, 46px);
  letter-spacing: -0.055em;
}
small {
  font-size: 20px;
}
.gold {
  color: #805100;
  background: #fff2bf;
  border: 1px solid #ffd875;
  padding: 7px 12px;
  border-radius: 22px;
}
.sub {
  color: #1d57b4;
}
article {
  padding: 16px var(--pad) 0;
}
.metrics {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  color: #526784;
  font-size: 13px;
  text-align: center;
}
.metrics div + div {
  border-left: 1px solid #dfe8f2;
}
.metrics b {
  display: block;
  color: #183656;
  font-size: clamp(14px, 3vw, 18px);
  margin-top: 3px;
}
.launch {
  text-align: center;
  color: #526784;
  font-size: 13px;
  margin: 10px 0 16px;
}
.counts {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 7px 16px;
  margin: 10px 0 18px;
}
.counts div {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 13px;
}
.counts i {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}
.counts b {
  margin-left: auto;
}
.comparison {
  border-top: 1px solid #dfe8f2;
  padding-top: 12px;
}
.tabs {
  padding: 3px;
  background: #ecf3fb;
  border-radius: 16px;
}
.tabs button {
  padding: 7px 11px;
  font-weight: 750;
  font-size: 13px;
}
[aria-pressed="true"] {
  background: #205bbb;
  color: white;
}
.result {
  margin-top: 9px;
  padding: 12px;
  background: #f1f6fc;
  border-radius: 12px;
  overflow-wrap: anywhere;
}
.result b:last-child {
  white-space: nowrap;
}
.result span {
  color: #526784;
  font-size: 13px;
}
footer {
  position: sticky;
  bottom: 0;
  padding: 14px var(--pad) 18px;
  background: white;
}
a {
  color: #205bbb;
  text-decoration: none;
  font-weight: 750;
}
.again {
  background: #ff693e;
  box-shadow: 0 4px #d94826;
  padding: 12px 26px;
  color: white;
  font-size: 16px;
  font-weight: 800;
}
button:hover {
  filter: brightness(0.94);
}
</style>
