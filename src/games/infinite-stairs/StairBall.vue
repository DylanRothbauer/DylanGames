<script setup>
import { useId } from "vue";
import { radius } from "./physics.js";
defineProps({ design: String });
const id = useId();
const colors = {
  mint: ["#ccfff0", "#1ae2b0", "#06658a"],
  voltage: ["#819bff", "#3240bb", "#180e51"],
  cosmos: ["#ffacf9", "#a23bdb", "#301572"],
  soccer: ["#fff", "#f3f9ff", "#9cbbd8"],
  hoops: ["#ffca76", "#f67b29", "#a02a17"],
  melon: ["#dfff65", "#88d22c", "#01824e"],
  eight: ["#686a8e", "#1b1934", "#09091c"],
  disco: ["#fff", "#8de2fd", "#6250cd"],
  puffer: ["#ffec73", "#ffae38", "#ff6555"],
  lava: ["#754458", "#342035", "#130d24"],
  void: ["#343776", "#161035", "#09051b"],
  globe: ["#fffacf", "#ffcf21", "#cc7006"],
  classic: ["#fff9a4", "#ffc12f", "#ee5524"],
};
</script>
<template>
  <g>
    <defs>
      <radialGradient :id="id" cx=".3" cy=".2" r=".85">
        <stop
          v-for="(color, i) in colors[design] ?? colors.classic"
          :key="i"
          :offset="i / 2"
          :stop-color="color"
        />
      </radialGradient>
    </defs>
    <circle
      :r="radius"
      :fill="'url(#' + id + ')'"
      :stroke="design ? '#271b55' : '#692e4f'"
      stroke-width="2"
    />
    <g v-if="design === 'mint'" fill="#edfff6">
      <path
        v-for="n in 5"
        :key="n"
        :transform="'rotate(' + n * 72 + ')'"
        d="M0 0Q-9-4-2-15Q2-16 6-14Q-6-9 0 0"
      />
    </g>
    <path
      v-else-if="design === 'voltage'"
      d="M2-13L-10 3H-2L-5 14L11-3H3L8-13Z"
      fill="#ffed37"
      stroke="#fffcba"
      stroke-linejoin="round"
    />
    <g v-else-if="design === 'cosmos'">
      <ellipse
        rx="20"
        ry="5"
        transform="rotate(-30)"
        fill="none"
        stroke="#85edff"
        stroke-width="2"
      />
      <path
        fill="white"
        d="M3-13L5-9L9-8L5-6L4-2L2-6L-2-7L2-9ZM-5 5L-3 8L0 9L-3 10L-4 13L-6 10L-9 9L-6 8Z"
      />
    </g>
    <g v-else-if="design === 'soccer'" fill="#1a233e">
      <path d="M0-7L7-2L4 6H-4L-7-2Z" />
      <path
        v-for="n in 5"
        :key="n"
        :transform="'rotate(' + n * 72 + ')'"
        d="M0-6V-13L-5-15Q0-17 5-15L0-13"
        stroke="#1a233e"
      />
    </g>
    <path
      v-else-if="design === 'hoops'"
      stroke="#552526"
      stroke-width="1.7"
      fill="none"
      d="M0-16V16M-16 0H16M-10-12Q1 0-10 12M10-12Q-1 0 10 12"
    />
    <path
      v-else-if="design === 'melon'"
      stroke="#087747"
      stroke-width="3"
      stroke-linejoin="round"
      fill="none"
      d="M0-15L2-6-1 2 1 10 0 15M-5-14Q-14 0-5 14M5-14Q14 0 5 14"
    />
    <g v-else-if="design === 'eight'">
      <circle r="10" fill="white" />
      <path
        fill="none"
        stroke="#171433"
        stroke-width="2.3"
        d="M0 0a3 3 0 1 0-.01 0M0 0a3.5 3.2 0 1 1-.01 0"
      />
    </g>
    <g v-else-if="design === 'disco'">
      <g v-for="n in 7" :key="n">
        <rect
          v-for="m in 7"
          :key="m"
          :x="(m - 4) * 4 - 1.8"
          :y="(n - 4) * 4 - 1.8"
          width="3.6"
          height="3.6"
          :opacity="(m - 4) ** 2 + (n - 4) ** 2 < 13 ? 1 : 0"
          :fill="
            ['#ffe3ff', '#65eeff', '#9a6ffd', '#ff92da', '#fff'][
              (m * n + n) % 5
            ]
          "
        />
      </g>
      <animate
        attributeName="opacity"
        values="1;.5;1"
        dur="1s"
        repeatCount="indefinite"
      />
    </g>
    <g v-else-if="design === 'puffer'">
      <path
        v-for="n in 12"
        :key="n"
        :transform="'rotate(' + n * 30 + ')'"
        d="M-2-15L0-19L2-15"
        fill="#ff8e25"
        stroke="#672548"
      />
      <ellipse cy="6" rx="12" ry="8" fill="#fff4b8" />
      <g fill="#301643">
        <circle cx="-6" cy="-3" r="2.5" /><circle cx="6" cy="-3" r="2.5" />
        <circle cy="4" r="3"
          ><animate
            attributeName="r"
            values="2;4;2"
            dur="1.5s"
            repeatCount="indefinite"
        /></circle>
      </g>
    </g>
    <g v-else-if="design === 'lava'" fill="none" stroke-linejoin="round">
      <path
        d="M-5-15L0-7-5 2 2 5 6 15M0-7L8-5 14-8M-5 2L-15-1M2 5L10 2 15 5"
        stroke="#ff5316"
        stroke-width="3.5"
      />
      <path
        d="M-5-15L0-7-5 2 2 5 6 15M0-7L8-5 14-8M-5 2L-15-1M2 5L10 2 15 5"
        stroke="#ffe354"
      />
    </g>
    <g v-else-if="design === 'void'">
      <circle r="10" stroke="#ff8952" stroke-width="3" />
      <ellipse rx="20" ry="4" fill="none" stroke="#ffe5a8" stroke-width="2" />
      <path d="M-8 0A8 8 0 0 1 8 0" />
      <animateTransform
        attributeName="transform"
        type="rotate"
        from="0"
        to="360"
        dur="6s"
        repeatCount="indefinite"
      />
    </g>
    <g
      v-else-if="design === 'globe'"
      fill="none"
      stroke="#fff8bb"
      stroke-width="1.5"
    >
      <ellipse rx="8" ry="15" /><circle r="14" />
      <path d="M0-15V15M-15 0H15M-12-8Q0-4 12-8M-12 8Q0 4 12 8" />
      <path fill="white" d="M11-17L12-11L18-10L12-9L11-3L10-9L4-10L10-11Z" />
    </g>
    <path
      v-else
      d="M-14 -5Q0 2 14 -5M-14 2Q0 9 14 2"
      stroke="#fff7d6"
      fill="none"
      stroke-width="3"
    />
    <ellipse cx="-5" cy="-10" rx="5" ry="2.5" fill="white" opacity=".86" />
  </g>
</template>
