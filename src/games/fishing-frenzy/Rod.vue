<script setup>
import { computed, useId } from "vue";
const props = defineProps({
  design: { type: String, default: "bamboo" },
  preview: Boolean,
});
const id = useId();
const colors = {
  bamboo: ["#995329", "#ffc75b", "#fff0ad"],
  neon: ["#17395c", "#03ecac", "#99fff8"],
  gold: ["#bc610b", "#ffbd11", "#fff7ad"],
  melt: ["#601a36", "#ff4a19", "#ffe64c"],
  cosmic: ["#301670", "#9952ff", "#ffabe9"],
  crystal: ["#147ccc", "#59e3ff", "#eeffff"],
  bolt: ["#17368c", "#347aff", "#ffed28"],
};
const palette = computed(() => colors[props.design]);
const finish = "url(#" + id + ")";
</script>
<template>
  <g
    stroke="#142e4c"
    stroke-width="2"
    stroke-linejoin="round"
    stroke-linecap="round"
  >
    <defs>
      <linearGradient :id="id" x1="0" x2=".28" y1="0" y2="1">
        <stop :stop-color="palette[0]" /><stop
          offset=".24"
          :stop-color="palette[1]"
        /><stop offset=".42" :stop-color="palette[2]" /><stop
          offset=".55"
          :stop-color="palette[1]"
        /><stop offset="1" :stop-color="palette[0]" />
      </linearGradient>
    </defs>
    <!-- Line threaded through the guides and down to a spoon lure. -->
    <path
      d="M68 100L102 65L144 47L181 42L211 48"
      fill="none"
      stroke-width="1.25"
    />
    <g v-if="preview"
      ><path d="M211 48V87" stroke-width="1.25" /><path
        d="M211 97V104Q202 113 201 101L204 103"
        fill="none"
      />
      <path d="M211 78Q198 93 211 98Q224 93 211 78Z" :fill="finish" />
      <path d="M208 92L210 87" stroke="white" /> </g
    ><g fill="none"
      ><circle
        v-for="[x, y, r] in [
          [102, 65, 4],
          [144, 47, 3.5],
          [181, 42, 3],
          [211, 48, 2.5],
        ]"
        :key="x"
        :cx="x"
        :cy="y"
        :r="r"
    /></g>
    <path
      v-if="design === 'neon'"
      d="M55 95Q126 14 211 44"
      fill="none"
      stroke="#00ffc4"
      stroke-width="21"
      opacity=".32"
    />
    <path
      d="M50 88Q132 7 212 43L211 46Q139 19 60 99Z"
      :fill="finish"
      stroke-width="2.4"
    />
    <path
      v-if="design === 'bamboo'"
      d="M79 63L87 74M105 46L111 56M135 34L138 42M165 31L165 37M190 35L189 39"
      stroke="#66371d"
      stroke-width="3"
    />
    <path
      v-if="design === 'melt'"
      d="M70 79L81 64L82 71L97 55L100 60L116 43L120 49L138 36L153 38L163 33L181 37"
      fill="none"
      stroke="#ffdc38"
      stroke-width="3"
    />
    <path
      v-if="design === 'bolt'"
      d="M73 75L97 40L96 53L137 19L126 39L171 23L157 35L196 35L145 45L152 37L110 54L118 40Z"
      fill="#ffeb24"
      stroke-width="1.5"
    />
    <g v-if="design === 'crystal'" transform="translate(0 5)">
      <g
        v-for="[x, y, s] in [
          [88, 63, 0.66],
          [108, 50, 1],
          [130, 41, 0.8],
          [148, 36, 0.62],
          [164, 35, 0.4],
        ]"
        :key="x"
        :transform="'translate(' + x + ' ' + y + ') scale(' + s + ')'"
      >
        <path d="M0 0L-14-10L-12-30L2-17Z" :fill="finish" stroke="#1262aa" />
        <path d="M-12-28L-7-12L0-2" fill="none" stroke="white" /> </g
    ></g>
    <g
      v-if="design === 'gold' || design === 'cosmic'"
      :stroke="palette[0]"
      fill="white"
      stroke-width="1.3"
    >
      <path
        v-for="[x, y, r] in [
          [84, 54, 8],
          [113, 46, 12],
          [147, 26, 6],
          [174, 36, 8],
        ]"
        :key="x"
        :transform="'translate(' + x + ' ' + y + ') scale(' + r / 10 + ')'"
        d="M0-12L3-3L10 0L3 3L0 12L-3 3L-10 0L-3-3Z" />
      <g v-if="design === 'cosmic'" transform="translate(138 34) rotate(-25)">
        <circle r="10" :fill="finish" /><ellipse
          rx="17"
          ry="4"
          fill="none"
          stroke="#ffb1f2"
          stroke-width="3"
        /> </g
    ></g>
    <g transform="translate(30 117) rotate(-43)">
      <rect x="-6" y="-7" width="69" height="14" rx="5" fill="#263d55" />
      <path d="M3-5V5M9-5V5M15-5V5M21-5V5M48-5V5M54-5V5" stroke="#526a7c" />
      <rect
        v-for="x in [-6, 25, 58]"
        :key="x"
        :x="x"
        y="-8"
        width="7"
        height="16"
        rx="2"
        :fill="finish"
      />
      <path d="M34 6V21H45V6" :fill="palette[1]" />
    </g>
    <circle cx="70" cy="104" r="15" :fill="finish" stroke-width="2.6" />
    <circle cx="70" cy="104" r="10" :fill="palette[0]" />
    <circle
      v-for="angle in [0, 60, 120, 180, 240, 300]"
      :key="angle"
      :transform="'rotate(' + angle + ' 70 104)'"
      cx="70"
      cy="97"
      r="2"
      :fill="palette[2]"
      stroke="none"
    />
    <path d="M70 104L87 111" stroke-width="4" />
    <circle cx="70" cy="104" r="4" :fill="palette[2]" />
    <rect x="84" y="106" width="7" height="11" rx="3" :fill="palette[1]" />
  </g>
</template>
