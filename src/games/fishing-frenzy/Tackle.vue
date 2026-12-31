<script setup>
import { useId } from "vue";
defineProps({ kind: String, design: String });
const id = useId();
import Boat from "./Boat.vue";
</script>
<template>
  <g stroke="#102e50" stroke-linejoin="round" stroke-linecap="round">
    <Boat v-if="kind === 'boat'" :design="design" />
    <g v-else stroke-width="1.2">
      <g v-if="design === 'duck'" fill="#ffdc31">
        <path d="M-10-2Q-1 1 5-2L11-5Q11 10-4 7Q-11 6-10-2Z" />
        <circle cx="-5" cy="-5" r="6" />
        <path d="M-10-5L-15-3L-10-1Z" fill="#ff7523" />
        <circle cx="-6" cy="-6" r="1" />
        <path d="M-2 2Q2 6 6 1" fill="#ffac18" stroke="#ea8823" />
      </g>
      <g v-else-if="design === 'watermelon'">
        <circle r="9" fill="#68d043" /><circle
          r="6.7"
          fill="#ff4967"
          stroke="#ffefb5"
        />
        <path d="M-3-2V-1M3-2V-1M0 2V3" />
      </g>
      <g v-else-if="design === 'eye'">
        <circle r="9" fill="#fff" /><circle r="5.8" fill="#42dce9" /><circle
          r="3"
          fill="#132444"
        /><circle cx="-2" cy="-2" r="1.5" fill="#fff" stroke="none" />
      </g>
      <g v-else-if="design === 'planet'" transform="rotate(-25)">
        <circle r="8" fill="#9353e1" /><path
          d="M-6-3H6"
          stroke="#ffa3d9"
          stroke-width="2"
        />
        <path
          d="M-8-2C-30 4 30 4 8-2"
          fill="none"
          stroke="#ffdb65"
          stroke-width="2.3"
        />
      </g>
      <g v-else-if="design === 'snow'" fill="white">
        <circle cy="3" r="6" /><circle cy="-5" r="5" />
        <path d="M-5-8H5L3-12H-3Z" fill="#273058" />
        <path d="M-5-1H5L7 3" fill="none" stroke="#ef3737" stroke-width="2" />
        <path d="M-1-5L-7-4" stroke="#ff8214" stroke-width="1.8" /><circle
          cy="-6"
          r=".6"
        />
      </g>
      <g v-else-if="design === 'orb'">
        <defs
          ><radialGradient :id="id"
            ><stop stop-color="white" /><stop
              offset=".34"
              stop-color="#74ffef" /><stop
              offset=".62"
              stop-color="#12efff" /><stop
              offset="1"
              stop-color="#137afd"
              stop-opacity="0" /></radialGradient
        ></defs>
        <circle r="14" :fill="'url(#' + id + ')'" stroke="none" /><circle
          r="7.5"
          fill="none"
          stroke="white"
        />
      </g>
      <g v-else
        ><circle r="8" fill="#fff" /><path
          d="M-8 0A8 8 0 0 1 8 0Z"
          fill="#ff4342" /><path d="M0-8V-11" stroke-width="2"
      /></g>
    </g>
  </g>
</template>
