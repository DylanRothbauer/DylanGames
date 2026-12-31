<script setup>
import { computed } from "vue";
import Fish from "./Fish.vue";
import { tiers, rarityChance, frequency } from "./trip.js";
const props = defineProps({ fish: Object });
const odds = computed(() => {
  const { tier, mutation, perfect } = props.fish;
  return frequency(rarityChance(tier, mutation, perfect));
});
</script>
<template>
  <div
    class="reveal"
    role="status"
    :style="{ '--glow': ['#11616d', '#63378d', '#344ab2'][fish.tier - 5] }"
  >
    <div class="title">
      {{ tiers[fish.tier] }} &middot; +{{ fish.points }} points
    </div>
    <svg viewBox="-66 -48 125 88" aria-hidden="true"><Fish :fish="fish" /></svg>
    <b
      >{{ fish.mutation === "Normal" ? "" : fish.mutation + " "
      }}{{ fish.name }}</b
    >
    <div>
      {{ fish.weight.toFixed(1) }} lb &middot;
      {{ fish.perfect ? "Perfect" : "Standard" }} cast &middot; {{ odds }}
    </div>
  </div>
</template>
<style scoped>
.reveal {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  font-size: clamp(11px, 3.2vw, 17px);
  color: #e2faff;
  background: radial-gradient(ellipse at center, var(--glow), #080e2af7 75%);
  padding: 3%;
  pointer-events: none;
}
.title {
  text-transform: uppercase;
  letter-spacing: 0.16em;
  font-weight: 900;
  color: #ffe490;
}
svg {
  height: 59%;
  max-width: 96%;
}
b {
  font-size: 1.5em;
  color: white;
}
@media (prefers-reduced-motion: no-preference) {
  svg {
    animation: surface 0.38s cubic-bezier(0.18, 0.87, 0.42, 1.22);
  }
  @keyframes surface {
    from {
      opacity: 0;
      transform: scale(0.45) translateY(15%) rotate(-12deg);
    }
  }
}
</style>
