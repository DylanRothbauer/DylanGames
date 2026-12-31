<script setup>
import { computed, ref } from "vue";
import Fish from "./Fish.vue";
import { fishById } from "./career.js";
import {
  species,
  tiers,
  mutations,
  normalOdds,
  percent,
  frequency,
  rarityChance,
} from "./trip.js";
const props = defineProps({ records: Object });
const speciesId = ref(props.records.rarest?.id ?? "tuna");
const mutation = ref(props.records.rarest?.mutation ?? "Magma");
function loadRecord(record) {
  speciesId.value = record.id;
  mutation.value = record.mutation ?? "Normal";
}
const appearances = computed(() => [
  ...new Set(
    [
      ...mutations,
      props.records.rarest?.mutation,
      props.records.heaviest?.mutation,
    ].filter(Boolean),
  ),
]);
const fish = computed(() => fishById[speciesId.value]);
const chance = computed(() => rarityChance(fish.value.tier, mutation.value));
const appearance = computed(() => chance.value / normalOdds[fish.value.tier]);
const perfect = computed(() =>
  rarityChance(fish.value.tier, mutation.value, true),
);
</script>
<template>
  <div class="calculator">
    <div class="heading">
      <h3>Catch odds calculator</h3>
      <button
        v-if="records.rarest"
        type="button"
        @click="loadRecord(records.rarest)"
      >
        My rarest
      </button>
      <button
        v-if="records.heaviest"
        type="button"
        @click="loadRecord(records.heaviest)"
      >
        My heaviest
      </button>
    </div>
    <div class="catch">
      <div class="sea">
        <svg viewBox="-66 -48 125 88" aria-hidden="true">
          <Fish :fish="{ ...fish, mutation: mutation }" />
        </svg>
        <div>
          <b>{{ tiers[fish.tier] }}</b><br />{{
            fish.deep ? "Deep" : "Shallow"
          }}
          water
        </div>
      </div>
      <div class="fields">
        <label
          >Species<select v-model="speciesId">
            <option v-for="f in species" :key="f.id" :value="f.id">
              {{ f.name }}
            </option>
          </select></label
        >
        <label
          >Mutation<select v-model="mutation">
            <option v-for="m in appearances" :key="m">{{ m }}</option>
          </select></label
        >
        <div aria-live="polite">
          <div class="math">
            {{ percent(normalOdds[fish.tier]) }} tier ×
            {{ percent(appearance) }}
            appearance
          </div>
          <strong>{{ frequency(chance) }}</strong>
          <div>Standard · {{ percent(chance) }}</div>
          <div class="perfect">
            Perfect · {{ percent(perfect) }} ({{ frequency(perfect) }})
          </div>
        </div>
      </div>
    </div>
    <p>
      Odds are per cast at the depth shown, before reeling in. Rarest Catch
      compares standard odds. Weight only breaks ties.
    </p>
  </div>
</template>
<style scoped>
.calculator {
  margin: 22px 0;
  container-type: inline-size;
  color: #15385b;
}
.heading,
.sea {
  display: flex;
  align-items: center;
  gap: 12px;
}
.heading {
  justify-content: space-between;
  flex-wrap: wrap;
  margin-bottom: 14px;
}
h3,
p {
  margin: 0;
}
button {
  background: #e1efff;
  color: #144d87;
  border: 0;
  font: inherit;
  font-weight: 800;
  border-radius: 20px;
  padding: 8px 14px;
  cursor: pointer;
}

.catch {
  border: 1px solid #c5deee;
  border-radius: 18px;
  overflow: hidden;
  background: white;
}
.sea {
  justify-content: center;
  background: linear-gradient(155deg, #23b8cb, #145584 75%);
  color: white;
  padding: 4px;
  font-size: 14px;
}
.sea b {
  font-size: 18px;
}
svg {
  width: 42%;
  max-width: 132px;
}
.fields {
  padding: 14px;
  font-size: 14px;
}
label {
  display: grid;
  grid-template-columns: 5.6em minmax(0, 1fr);
  align-items: center;
  font-weight: 700;
  margin-bottom: 8px;
}
select {
  font: inherit;
  min-width: 0;
  padding: 8px 5px;
  border-radius: 9px;
  border: 1px solid #b9d2e5;
  background: #f6faff;
  color: inherit;
}

.math {
  border-top: 1px solid #dfecf6;
  margin-top: 14px;
  padding-top: 12px;
}
strong {
  display: block;
  font-size: clamp(20px, 4cqi, 28px);
  color: #10589b;
  margin: 4px 0;
}
.perfect {
  color: #006c5b;
  margin-top: 5px;
}

p {
  margin-top: 10px;
  font-size: 14px;
  line-height: 1.5;
}
@container (max-width:560px) {
  .sea svg {
    max-width: 100px;
  }
}
@container (min-width:561px) {
  .catch {
    display: grid;
    grid-template-columns: 2fr 3fr;
  }
  .sea {
    flex-direction: column;
    text-align: center;
  }
  .sea svg {
    width: 80%;
    max-width: 200px;
  }
}
</style>
