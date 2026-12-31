<script setup>
import DeepFish from "./DeepFish.vue";
import { computed, useId } from "vue";
const props = defineProps({ fish: Object });
const id = useId();
const palette = computed(
  () =>
    ({
      Golden: ["url(#" + id + ")", "#a85907"],
      Albino: ["#fff9f3", "#ffb4bd"],
      Shadow: ["#382461", "#a169ff"],
      Rainbow: ["url(#" + id + ")", "#eb63d4"],
      Frozen: ["#a5f5ff", "#4195ef"],
      Radioactive: ["#d1ff12", "#47ac17"],
      Magma: ["#442038", "#fa4315"],
      Galaxy: ["#372175", "#ba53ff"],
      Glitched: ["#141537", "#ff168e"],
      Coder: ["#022e22", "#16e984"],
    })[props.fish.mutation] ?? [props.fish.color, props.fish.fin],
);
</script>
<template>
  <g
    :fill="palette[0]"
    stroke="#092e50"
    stroke-width="2"
    stroke-linejoin="round"
  >
    <defs v-if="fish.mutation === 'Golden'">
      <linearGradient :id="id" x2=".8" y2=".6">
        <stop stop-color="#a45506" />
        <stop offset=".28" stop-color="#ffcf24" />
        <stop offset=".43" stop-color="#fffde3" />
        <stop offset=".54" stop-color="#ffe768" />
        <stop offset=".77" stop-color="#c67a09" />
        <stop offset="1" stop-color="#ffe546" />
      </linearGradient>
    </defs>
    <defs v-else-if="fish.mutation === 'Rainbow'">
      <linearGradient :id="id" x2=".8" y2=".6">
        <stop
          v-for="(color, i) in [
            '#ff658b',
            '#ffcb44',
            '#63ff99',
            '#49d6ff',
            '#9263ff',
          ]"
          :key="i"
          :offset="i / 4"
          :stop-color="color"
        />
      </linearGradient>
    </defs>
    <g v-if="fish.tier >= 1" stroke="none">
      <ellipse
        v-if="fish.tier >= 3"
        class="pulse"
        rx="54"
        ry="35"
        :fill="'url(#' + id + 'halo)'"
      />
      <defs
        ><radialGradient :id="id + 'halo'"
          ><stop
            :stop-color="
              [
                '',
                '',
                '',
                '#ca80ff',
                '#ffce46',
                '#45ffd7',
                '#e588ff',
                '#88baff',
              ][fish.tier]
            " /><stop
            offset="1"
            stop-color="white"
            stop-opacity="0" /></radialGradient
      ></defs>
      <path
        v-for="n in [0, 1, 2, 3, 6, 7, 9, 13][fish.tier]"
        :key="n"
        :transform="
          'translate(' +
          (((n * 43) % 102) - 51) +
          ' ' +
          (n % 2 ? 1 : -1) * (17 + ((n * 7) % 18)) +
          ') scale(' +
          (fish.tier === 1 ? 0.35 : 0.7) +
          ')'
        "
        :fill="fish.tier === 4 ? '#ffcf40' : '#fff7c3'"
        d="M0-5L1-1L4 0L1 1L0 5L-1 1L-4 0L-1-1Z"
        class="spark"
        :style="{ animationDelay: -n * 0.47 + 's' }"
      />
    </g>
    <DeepFish v-if="fish.tier >= 5" :fish="fish" :palette="palette" />
    <g v-else
      ><path
        :fill="palette[1]"
        :d="
          fish.id === 'shark' || fish.id === 'tuna'
            ? 'M20 4L52-25L43 1L50 18Z'
            : 'M20 0Q34-16 46-15L42 0L46 15Q31 13 20 0'
        "
      />
      <path
        :fill="palette[1]"
        :d="
          fish.id === 'shark'
            ? 'M-9-9L-1-34L15-8Z'
            : 'M-20-8Q-5-32 19-10L7 0L21 20L-6 13Z'
        "
      />

      <path
        v-if="fish.id === 'puffer'"
        d="M-24-14L-25-26L-12-20L-6-32L2-20L16-27L16-14L28-12L22 0L28 12L15 14L14 24L1 20L-10 28L-17 18L-29 22L-24 9Z"
      />
      <path v-if="fish.id === 'sword'" d="M-21-5L-63 0L-21 4Z" />
      <ellipse
        :rx="29"
        :ry="fish.id === 'puffer' ? 22 : fish.id === 'sword' ? 10 : 15"
      />
      <path
        d="M-27 5Q-9 21 25 6Q-3 12-27 5"
        fill="#fff"
        opacity=".73"
        stroke="none"
      />
      <path
        v-if="['perch', 'bass', 'bluegill'].includes(fish.id)"
        :fill="palette[1]"
        stroke="none"
        d="M-9-13L-6 1L-3-15M1-15L5-2L8-14M12-13L15-1L19-11"
      />
      <path
        v-if="fish.id === 'clown'"
        d="M-8-13Q-3 0-9 13M8-13Q2 0 9 13M21-9V9"
        fill="none"
        stroke="white"
        stroke-width="6"
      />
      <path
        v-if="fish.id === 'koi'"
        d="M-10-13Q-14 3 5-4L8-13M16-11Q4 6 22 8L27-4"
        fill="#ff572e"
        stroke="none"
      />
      <path
        v-if="fish.id === 'catfish'"
        d="M-26 6Q-43 5-40 18M-25 7Q-18 20-6 19"
        fill="none"
      />
      <path
        v-if="fish.id === 'shark'"
        d="M-8-7L-10 2M-3-7L-5 2M2-7L0 2M-26 5L-22 9L-19 5L-16 9L-13 4"
        fill="white"
      />

      <path
        :fill="palette[1]"
        d="M-4 3Q4 1 13 12Q0 15-4 3Z"
        stroke-width="1.2"
      /> </g
    ><g :transform="fish.tier >= 5 ? 'translate(7 0) scale(.72)' : undefined">
      <path
        v-if="fish.mutation === 'Golden' || fish.mutation === 'Rainbow'"
        fill="#fffea5"
        stroke-width=".7"
        d="M-27-31L-25-24L-18-22L-25-20L-27-13L-29-20L-36-22L-29-24ZM26 12L28 19L35 21L28 23L26 30L24 23L17 21L24 19Z"
      />
      <g v-if="fish.mutation === 'Frozen'" stroke="#206ab9" stroke-width="1.3">
        <path fill="#dfffff" d="M-15-12L-19-28L-7-20L0-36L7-21L19-26L15-11Z" />
        <path d="M-19-28L0-13L0-36M19-26L0-13" fill="none" />
        <path stroke="#fff" stroke-width="3" d="M6-10V10M-3-5L15 5M-3 5L15-5" />
      </g>
      <g
        v-if="fish.mutation === 'Radioactive'"
        transform="translate(5 0)"
        stroke="none"
      >
        <circle r="11" fill="#e5ff20" />
        <circle r="2.6" fill="#172605" />
        <path
          v-for="a in [0, 120, 240]"
          :key="a"
          :transform="'rotate(' + a + ')'"
          fill="#172605"
          d="M-5-8.66A10 10 0 0 1 5-8.66L2-3.46A4 4 0 0 0-2-3.46Z"
        />
        <circle
          v-for="n in 3"
          :key="n"
          :cx="n * 16 - 34"
          :cy="-19 - (n % 2) * 10"
          :r="2 + (n % 2)"
          fill="#ccff12"
          stroke="#477c16"
        />
      </g>
      <g v-if="fish.mutation === 'Magma'" fill="none" stroke-linejoin="round">
        <path
          fill="#ff8214"
          stroke="#cc2b08"
          d="M-13-13Q-20-24-8-33L-7-23L5-37Q2-23 16-28L13-12Z"
        />
        <path
          v-for="w in [5, 2]"
          :key="w"
          :stroke="w === 5 ? '#ff4914' : '#ffed56'"
          :stroke-width="w"
          d="M-6-13L-2-4L6-1L2 8L8 13M6-1L16-5L20-10M2 8L-11 5"
        />
      </g>
      <g v-if="fish.mutation === 'Galaxy'" stroke="none">
        <ellipse
          rx="38"
          ry="8"
          transform="rotate(-22)"
          fill="none"
          stroke="#ef93ff"
          stroke-width="2.8"
        />
        <path fill="white" d="M5-12L7-5L14-3L7-1L5 6L3-1L-4-3L3-5Z" />
        <circle
          v-for="n in 10"
          :key="n"
          :cx="((n * 13) % 32) - 10"
          :cy="((n * n * 7) % 20) - 10"
          r="1.3"
          fill="#8cffff"
        />
        <circle cx="28" cy="-16" r="4" fill="#ffb37b" />
      </g>
      <g v-if="fish.mutation === 'Glitched'" stroke="none">
        <path
          fill="#00fffc"
          d="M-36-11H-6V-7H-36ZM-9 0H21V4H-9ZM27-6H52V-2H27ZM-21 12H-8V16H-21Z"
        />
        <path
          fill="#ff168e"
          d="M3-12H35V-7H3ZM-39 3H-19V7H-39ZM10 8H50V12H10Z"
        />
        <path fill="white" d="M-8-6H11V-3H-8ZM18 3H34V5H18Z" />
      </g>
      <g v-if="fish.mutation === 'Coder'" stroke="none">
        <rect x="-11" y="-10" width="33" height="20" rx="6" fill="#001f16" />
        <text
          x="5"
          y="-1"
          text-anchor="middle"
          fill="#43ff91"
          font-family="monospace"
          font-weight="900"
          font-size="11"
          >0101<tspan x="5" dy="10">1010</tspan></text
        >
        <path
          d="M-27-16H-19V-25H-11M17-17V-28H28M18 17H27V24H34"
          stroke="#00ed77"
          stroke-width="2"
          fill="none"
        />
        <path
          fill="#1dff8a"
          d="M-13-28H-7V-22H-13ZM26-31H32V-25H26ZM32 21H38V27H32Z"
        />
      </g> </g
    ><g v-if="fish.tier < 5"
      ><circle cx="-18" cy="-3" r="5.7" fill="white" />
      <circle
        cx="-20"
        cy="-3"
        r="2.5"
        :fill="
          fish.mutation === 'Albino'
            ? '#de305a'
            : fish.mutation === 'Shadow'
              ? '#ae29ff'
              : '#092e50'
        "
        stroke="none"
      />
      <path d="M-28 4Q-24 7-20 4" fill="none" stroke-linecap="round" />
    </g>
  </g>
</template>
<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .spark {
    animation: shine 2.2s infinite alternate;
  }
  .pulse {
    animation: shine 3s infinite alternate;
  }
  @keyframes shine {
    from {
      opacity: 0.18;
    }
    to {
      opacity: 1;
    }
  }
}
</style>
