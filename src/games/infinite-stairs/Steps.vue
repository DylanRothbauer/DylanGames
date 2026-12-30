<script setup>
import { computed, useId } from "vue";
import Landscape from "./Landscape.vue";
import { environments } from "./balls.js";
import StairBall from "./StairBall.vue";
import { inventory } from "../../services/scores.js";
import { width, drop } from "./physics.js";
const props = defineProps({
  ball: { default: () => ({ x: 110, y: -74, spin: 0.6 }) },
  coins: Array,
  environment: String,
  angle: Number,
  aim: Boolean,
  trail: { default: () => [] },
  flash: Object,
  narrow: Boolean,
});
const theme = computed(() =>
  environments.find(
    (item) =>
      item.id ===
      (props.environment ?? inventory["infinite-stairs"]?.environment),
  ),
);
const colors = computed(
  () =>
    theme.value?.colors ?? [
      "#48389a",
      "#ef859e",
      "#ffda95",
      "#1b96ae",
      "#144474",
      "#61f6e6",
    ],
);
const id = useId();
const W = computed(() => (props.narrow ? 480 : 840));
const H = 480;
const camera = computed(() => {
  const b = props.ball;
  const depth = Math.max(0, (b.x / width + 0.5) * drop);
  const gap = depth - b.y;
  const zoom = Math.min(1, 260 / Math.max(1, gap));
  const left = Math.max(130, W.value * 0.28);
  return {
    zoom,
    x: left - b.x * zoom,
    y: Math.min(350, 230 + Math.max(0, gap) * 0.46) - depth * zoom,
    first: Math.max(0, Math.floor((b.x - left / zoom) / width)),
    last: Math.max(1, Math.ceil((b.x + (W.value - left) / zoom) / width)),
  };
});
const x = (n) => n * camera.value.zoom + camera.value.x;
const y = (n) => n * camera.value.zoom + camera.value.y;
const edges = computed(() =>
  Array.from(
    { length: camera.value.last - camera.value.first + 1 },
    (_, i) => i + camera.value.first,
  ),
);
const line = computed(
  () =>
    "M-10 " +
    y(camera.value.first * drop) +
    edges.value
      .map((i) => "H" + x(i * width) + "V" + y((i + 1) * drop))
      .join(""),
);
</script>
<template>
  <svg class="steps" :viewBox="'0 0 ' + W + ' ' + H" aria-hidden="true">
    <defs>
      <linearGradient :id="id + 'sky'" x2="0" y2="1">
        <stop :stop-color="colors[0]" />
        <stop offset=".53" :stop-color="colors[1]" />
        <stop offset="1" :stop-color="colors[2]" />
      </linearGradient>
      <linearGradient :id="id + 'face'" x2=".22" y2="1">
        <stop :stop-color="colors[3]" />
        <stop offset="1" :stop-color="colors[4]" />
      </linearGradient>
      <pattern
        :id="id + 'stripe'"
        width="26"
        height="26"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(30)"
      >
        <rect width="10" height="26" fill="#062951" opacity=".09" />
      </pattern>
    </defs>
    <rect width="100%" height="100%" :fill="'url(#' + id + 'sky)'" />
    <Landscape v-if="theme" :kind="theme.id" :width="W" />
    <g v-else>
      <g :transform="'translate(' + W * 0.76 + ' 170)'">
        <circle r="115" fill="#ffe69c" opacity=".09" />
        <circle r="88" fill="#ffeda0" opacity=".16" />
        <circle r="66" fill="#fff1ad" />
      </g>
      <circle
        v-for="n in 52"
        :key="n"
        :cx="(n * 313) % 840"
        :cy="(n * n * 17) % 223"
        :r="n % 5 ? 1 : 2"
        fill="white"
        opacity=".7"
      />
      <path
        d="M0 303L100 203L166 254L280 178L417 290L515 229L655 303L784 209L840 265V480H0"
        fill="#9f629b"
        opacity=".7"
      />
      <g
        v-for="n in 32"
        :key="n"
        :transform="
          'translate(' +
          (n * 42 - ((ball.x * 0.06) % 336) - 50) +
          ' ' +
          (278 + (((n % 8) * 83) % 95)) +
          ')'
        "
      >
        <rect width="45" height="210" rx="2" fill="#65518f" />
        <path
          d="M6 9h20M6 16h11M23 38h12M23 45h12M6 62h8"
          stroke="#ffd4a1"
          stroke-width="3"
          opacity=".58"
        />
      </g>
      <path d="M0 429Q242 323 392 415T840 386V480H0" fill="#3c3978" />
    </g>
    <path :d="line + ' V800H-10Z'" :fill="'url(#' + id + 'face)'" />
    <path :d="line + ' V800H-10Z'" :fill="'url(#' + id + 'stripe)'" />
    <path
      :d="line"
      fill="none"
      stroke="#0c4365"
      stroke-width="12"
      stroke-linejoin="round"
    />
    <path
      :d="line"
      fill="none"
      :stroke="colors[5]"
      stroke-width="5"
      stroke-linejoin="round"
    />
    <g
      v-for="i in edges"
      :key="i"
      :transform="
        'translate(' +
        x(i * width) +
        ' ' +
        y(i * drop) +
        ') scale(' +
        camera.zoom +
        ')'
      "
    >
      <path
        d="M-15 0H0V15"
        fill="none"
        stroke="#ffbf3f"
        stroke-width="8"
        stroke-linecap="round"
      />
      <circle r="4" fill="#fff5b2" />
    </g>
    <g
      v-for="coin in coins"
      :key="coin.x"
      :transform="
        'translate(' +
        x(coin.x) +
        ' ' +
        y(coin.y) +
        ') scale(' +
        Math.max(0.58, camera.zoom) +
        ')'
      "
    >
      <circle r="15" fill="#ffdc48" stroke="#995311" stroke-width="2" />
      <circle r="11" fill="#ffb31c" stroke="#fff6a0" stroke-width="2" />
      <path fill="#fff6aa" d="M0-9L3-3 9-2 5 2 6 8 0 5-6 8-5 2-9-2-3-3Z" />
    </g>
    <circle
      v-for="(p, i) in trail"
      :key="i"
      :cx="x(p.x)"
      :cy="y(p.y)"
      :r="(i + 1) * 0.72"
      fill="#fff1aa"
      :opacity="(i + 1) * 0.04"
    />
    <g
      v-if="flash"
      :transform="'translate(' + x(flash.x) + ' ' + y(flash.y) + ')'"
      :opacity="1 - flash.age"
    >
      <circle
        :r="10 + flash.age * 48"
        fill="none"
        :stroke="flash.corner ? '#fff18a' : 'white'"
        stroke-width="3"
      />
      <text
        v-if="flash.corner"
        text-anchor="middle"
        :y="-42 - flash.age * 42"
        fill="#ffe57a"
        stroke="#451e58"
        stroke-width="6"
        paint-order="stroke"
        font-size="22"
        font-weight="1000"
      >
        CORNER!
      </text>
    </g>
    <g :transform="'translate(' + x(ball.x) + ' ' + y(ball.y) + ')'">
      <g v-if="aim" :transform="'rotate(' + -angle + ')'">
        <path
          d="M26 -5H99V-15L127 0L99 15V5H26Z"
          fill="#ffb61a"
          stroke="#fff"
          stroke-width="4"
          stroke-linejoin="round"
        />
      </g>
      <g
        :transform="
          'rotate(' +
          (ball.spin * 180) / Math.PI +
          ') scale(' +
          Math.max(0.58, camera.zoom) +
          ')'
        "
      >
        <StairBall :design="inventory['infinite-stairs']?.ball" />
      </g>
    </g>
  </svg>
</template>
<style scoped>
.steps {
  display: block;
  width: 100%;
}
</style>
