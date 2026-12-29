<script setup>
import Scenery from "./Scenery.vue";
import Equipment from "./Equipment.vue";
import { useId } from "vue";
import { launch } from "./physics.js";
const id = useId();
defineProps({
  equipment: Object,
  marked: { default: () => [] },
  tiles: { default: () => [4, null, null, 1, null, 9, 3, null, null, 7] },
  rotation: { default: 96 },
  ball: { default: () => ({ ...launch(0), x: 418, y: 184 }) },
  landed: { default: -1 },
  trail: { default: () => [] },
});
</script>
<template>
  <svg viewBox="0 0 820 420" aria-hidden="true" class="pitch">
    <defs>
      <linearGradient :id="id + 'sky'" x2="0" y2="1">
        <stop stop-color="#40b6df" />
        <stop offset=".72" stop-color="#ffedbc" />
      </linearGradient>
      <pattern
        :id="id + 'crowd'"
        width="46"
        height="23"
        patternUnits="userSpaceOnUse"
      >
        <rect width="46" height="23" fill="#244965" />
        <circle cx="6" cy="7" r="4" fill="#8fcbe0" />
        <circle cx="19" cy="7" r="4" fill="#ffd890" />
        <circle cx="34" cy="6" r="4" fill="#5785a6" />
        <circle cx="12" cy="18" r="4" fill="#eb8674" />
        <circle cx="27" cy="18" r="4" fill="#aacbe1" />
        <circle cx="42" cy="17" r="4" fill="#668daf" />
      </pattern>
    </defs>
    <Scenery v-if="equipment?.scenery" :scene="equipment.scenery" />
    <g v-else>
      <rect width="820" height="466" :fill="'url(#' + id + 'sky)'" />
      <circle cx="624" cy="108" r="73" fill="#fff8c3" opacity=".3" />
      <circle cx="624" cy="108" r="53" fill="#fff6c4" />
      <g fill="#fff" opacity=".65">
        <path
          v-for="pos in [
            'translate(184 92)',
            'translate(460 136) scale(.65)',
            'translate(697 66) scale(.56)',
          ]"
          :key="pos"
          :transform="pos"
          d="M0 0Q5 -23 34 -20C46 -64 104 -55 106 -23Q140 -25 144 0Z"
        />
      </g>
      <path
        d="M0 187Q105 133 260 215Q390 144 508 213Q676 115 820 174V310H0"
        fill="#72b3ab"
      />
      <g v-for="x in [80, 744]" :key="x" :transform="'translate(' + x + ' 98)'">
        <path
          d="M-10 130L0 0L10 130M-7 94L6 73L-4 55L4 33"
          fill="none"
          stroke="#38536a"
          stroke-width="5"
        />
        <rect x="-44" y="-26" width="88" height="46" rx="6" fill="#233c5b" />
        <circle
          v-for="n in 10"
          :key="n"
          :cx="((n - 1) % 5) * 16 - 32"
          :cy="n > 5 ? 6 : -12"
          r="6"
          fill="#fffad7"
        />
      </g>
      <path
        d="M0 188Q410 283 820 188V315H0Z"
        :fill="'url(#' + id + 'crowd)'"
        stroke="#163951"
        stroke-width="10"
      />
      <path
        d="M0 224Q410 319 820 224"
        fill="none"
        stroke="#f1efe0"
        stroke-width="6"
      />
      <path
        d="M0 256Q410 351 820 256V466H0"
        fill="#188661"
        stroke="#144562"
        stroke-width="14"
      />
      <path d="M0 301Q410 342 820 301V360H0" fill="#8dd54b" />
      <path d="M0 321Q410 351 820 321V358H0" fill="#64bc48" />
      <rect y="344" width="820" height="122" fill="#09594a" />
    </g>
    <path d="M0 344H200V408H0" fill="#d59755" />
    <path d="M0 348H200" stroke="#ffdf9b" stroke-width="8" />
    <g
      v-for="(v, i) in tiles"
      :key="i"
      :transform="'translate(' + (200 + i * 60) + ' 344)'"
    >
      <rect width="60" height="65" fill="#123849" />
      <rect
        x="2"
        y="1"
        width="56"
        height="58"
        rx="6"
        :fill="i === landed ? '#ffdb54' : v === null ? '#d91d3f' : '#fff8df'"
      />
      <text
        x="30"
        y="40"
        text-anchor="middle"
        font-weight="1000"
        :font-size="v === null ? 23 : 34"
        :fill="v === null && i !== landed ? 'white' : '#14334a'"
      >
        {{ v ?? "OUT" }}
      </text>
    </g>
    <g
      v-for="i in marked"
      :key="'coin' + i"
      :transform="'translate(' + (230 + i * 60) + ' 325) scale(1.2)'"
    >
      <g v-if="i !== landed">
        <circle r="15" fill="#9e5906" />
        <circle cy="-1" r="14" fill="#ffdf56" />
        <circle cy="-1" r="11" fill="#e39206" />
        <circle r="10" fill="#ffbd13" />
        <path
          d="M0 -9L2 -3L9 -2L4 2L5 8L0 5L-5 8L-4 2L-9 -2L-2 -3Z"
          fill="#fff7ae"
        />
      </g>
    </g>
    <ellipse
      :cx="ball.x"
      cy="343"
      rx="16"
      ry="4"
      fill="#123428"
      opacity=".35"
    />
    <g :transform="'translate(154 210) rotate(' + rotation + ')'">
      <Equipment kind="bat" :design="equipment?.bat" />
    </g>
    <circle
      v-for="(p, i) in trail"
      :key="i"
      :cx="p.x"
      :cy="p.y"
      :r="i + 1"
      :opacity="(i + 1) / 16"
      fill="#fff"
    />
    <g
      :transform="
        'translate(' +
        ball.x +
        ' ' +
        ball.y +
        ') rotate(' +
        (ball.x * 180) / (13 * Math.PI) +
        ')'
      "
    >
      <Equipment kind="ball" :design="equipment?.ball" />
    </g>
  </svg>
</template>
<style scoped>
.pitch {
  display: block;
  width: 100%;
  font-family: system-ui, sans-serif;
}
</style>
