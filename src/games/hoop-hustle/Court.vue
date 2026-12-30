<script setup>
import { gear } from "./gear.js";
import { computed, useId } from "vue";
import { target, half } from "./physics.js";
const id = useId();
const props = defineProps({
  equipment: Object,
  focus: String,
  hoop: { default: () => target(0, 0) },
  ball: { default: () => ({ x: 318, y: 143, spin: 0.55 }) },
  dots: Array,
  aiming: Boolean,
  flying: Boolean,
});
function palette(slot, defaults) {
  return computed(
    () =>
      gear.find(
        (item) => item.slot === slot && item.id === props.equipment?.[slot],
      )?.colors ?? defaults,
  );
}
const sky = palette("court", [
  "#443e97",
  "#eb758b",
  "#ffbd75",
  "#317681",
  "#c4644f",
]);
const leather = palette("ball", ["#ffca59", "#ff7629", "#ce3919", "#572531"]);
const metal = palette("rim", ["#ff552a", "#892538", "#fff"]);
</script>
<template>
  <svg
    class="hoops"
    :viewBox="
      focus === 'rim'
        ? '360 160 235 155'
        : focus === 'ball'
          ? '225 82 186 122'
          : '0 0 640 480'
    "
    aria-hidden="true"
  >
    <defs>
      <linearGradient :id="id + 'sky'" x2="0" y2="1">
        <stop :stop-color="sky[0]" />
        <stop offset=".4" :stop-color="sky[1]" />
        <stop offset=".75" :stop-color="sky[2]" />
      </linearGradient>
      <radialGradient :id="id + 'orange'" cx=".32" cy=".21" r=".8">
        <stop :stop-color="leather[0]" />
        <stop offset=".5" :stop-color="leather[1]" />
        <stop offset="1" :stop-color="leather[2]" />
      </radialGradient>
      <pattern
        :id="id + 'fence'"
        width="22"
        height="26"
        patternUnits="userSpaceOnUse"
      >
        <path d="M0 0L22 26M22 0L0 26" stroke="#191c46" stroke-width="1.5" />
      </pattern>
    </defs>
    <rect width="640" height="480" :fill="'url(#' + id + 'sky)'" />
    <g v-if="equipment?.court === 'coast'">
      <circle cx="390" cy="178" r="69" fill="#fff8bb" />
      <path fill="#118ebd" d="M0 236H640V400H0Z" />
      <path fill="#6ce8e7" d="M0 259H640V390H0Z" />
      <path fill="#fff4b8" d="M0 301Q240 390 640 284V390H0Z" />
      <g
        v-for="x in [62, 182, 603]"
        :key="x"
        :transform="'translate(' + x + ' ' + (x === 182 ? 215 : 130) + ')'"
      >
        <path
          d="M-24 252Q29 106 0 0"
          stroke="#874337"
          stroke-width="16"
          fill="none"
        />
        <path
          v-for="n in [-32, 13, 58, 148, 197]"
          :key="n"
          :transform="'rotate(' + n + ')'"
          fill="#03694e"
          d="M0 0Q67-61 96 27Q60-6 0 0"
        />
      </g>
    </g>
    <g v-else-if="equipment?.court === 'alpine'">
      <circle cx="340" cy="114" r="56" fill="#fffcef" />
      <g
        v-for="x in [102, 520, 280]"
        :key="x"
        :transform="'translate(' + x + ' ' + (x === 280 ? 150 : 82) + ')'"
      >
        <path d="M0 0L-265 320H260Z" fill="#6381b9" />
        <path d="M0 0L-110 320H-264Z" fill="#38578f" />
        <path d="M0 0L-84 102L-28 78L0 111L22 72L85 105Z" fill="#f4fdff" />
      </g>
      <path
        v-for="n in 17"
        :key="n"
        :transform="
          'translate(' +
          (n * 40 - 30) +
          ' 380) scale(1 ' +
          (0.6 + (n % 3) * 0.32) +
          ')'
        "
        fill="#1d4766"
        d="M0-113L-21-61H-12L-35-23H-22L-38 6H38L22-23H35L12-61H21Z"
      />
    </g>
    <g v-else>
      <g v-if="equipment?.court === 'midnight'">
        <circle cx="176" cy="118" r="49" fill="#effaff" />
        <circle
          v-for="i in 48"
          :key="i"
          :cx="(i * 107) % 640"
          :cy="(i * i * 31) % 227"
          :r="1 + (i % 2)"
          fill="white"
        />
      </g>
      <g v-else>
        <circle cx="198" cy="231" r="94" fill="#ffd49c" opacity=".26" />
        <circle cx="198" cy="231" r="77" fill="#ffecab" />
        <path
          d="M0 138H163L74 144H0ZM640 87H375L565 78H640ZM94 246H321L222 255H94Z"
          fill="#ffb69e"
        />
      </g>
      <g
        v-for="i in 22"
        :key="i"
        :transform="
          'translate(' + (i * 32 - 42) + ' ' + (211 + ((i * i * 43) % 90)) + ')'
        "
      >
        <rect width="38" height="200" fill="#965481" />
        <path d="M6 4V-12H24V4" fill="#965481" />
      </g>
      <g
        v-for="i in 14"
        :key="i"
        :transform="
          'translate(' + (i * 49 - 54) + ' ' + (265 + ((i * 73) % 84)) + ')'
        "
      >
        <rect width="52" height="180" fill="#413968" />
        <path
          d="M9 14H42M9 26H42M9 38H42M9 50H42"
          :stroke="equipment?.court === 'midnight' ? '#56ffff' : '#fdab80'"
          stroke-width="5"
          stroke-dasharray="7 5"
        />
      </g>
    </g>
    <rect
      y="305"
      width="640"
      height="87"
      :fill="'url(#' + id + 'fence)'"
      opacity=".52"
    />
    <path
      d="M0 305H640M60 304V397M228 304V397M396 304V397M564 304V397"
      stroke="#27234e"
      stroke-width="5"
    />
    <path fill="#292547" d="M0 385H640V480H0Z" />
    <path :fill="sky[3]" d="M0 397H640V480H0Z" />
    <path
      d="M0 404H640M0 469H640M210 404L117 469"
      stroke="#b1dfd4"
      stroke-width="4"
    />
    <path
      d="M640 416H408C316 416 316 451 408 451H640"
      :fill="sky[4]"
      stroke="#ffe0b0"
      stroke-width="4"
    />
    <path d="M407 416L424 451" stroke="#ffe0b0" stroke-width="3" />
    <ellipse :cx="ball.x" cy="431" rx="25" ry="5" fill="#102346" opacity=".4" />
    <g :transform="'translate(' + hoop.x + ' ' + hoop.y + ')'">
      <path
        :d="'M58 -46H92V' + (421 - hoop.y)"
        stroke="#172344"
        stroke-width="15"
        fill="none"
        stroke-linejoin="round"
      />
      <rect
        x="53"
        y="-121"
        width="10"
        height="136"
        rx="4"
        fill="#e9f7ff"
        stroke="#273257"
        stroke-width="3"
      />
      <path d="M53-56V-8" :stroke="metal[0]" stroke-width="5" />
      <path d="M46 0H56" stroke="#92322f" stroke-width="10" />
      <path
        d="M-46 0L-29 65H29L46 0"
        fill="#fcffff"
        fill-opacity=".19"
        :stroke="metal[2]"
        stroke-width="2"
      />
    </g>
    <g v-for="(p, i) in dots" :key="i">
      <circle
        :cx="p.x"
        :cy="p.y"
        :r="5 - i * 0.19"
        fill="#fffbea"
        stroke="#403569"
        :opacity="1 - i * 0.04"
      />
    </g>
    <g :transform="'translate(' + ball.x + ' ' + ball.y + ')'">
      <circle
        v-if="!flying && dots"
        r="28"
        fill="none"
        :stroke="metal[2]"
        stroke-dasharray="5 6"
        :opacity="aiming ? 1 : 0.55"
        stroke-width="2"
      />
      <g
        :transform="
          'rotate(' + ball.spin * 57.3 + ') scale(' + (dots ? 1 : 2.25) + ')'
        "
      >
        <circle
          r="18"
          :fill="'url(#' + id + 'orange)'"
          stroke="#442337"
          stroke-width="2"
        />
        <path
          d="M0-18V18M-18 0H18M-12-13Q2 0-12 13M12-13Q-2 0 12 13"
          fill="none"
          :stroke="leather[3]"
          stroke-width="1.7"
        />
        <path
          v-if="equipment?.ball === 'champ'"
          d="M-9-5L-5-1L0-7L5-1L9-5L7 5H-7Z"
          fill="#fff7b9"
          stroke="#8e4416"
        />
        <path
          v-if="equipment?.ball === 'pulse'"
          d="M2-13L-8 1H-1L-4 13L9-3H2L6-13Z"
          fill="#79ffff"
        />
        <path
          v-if="equipment?.ball === 'lagoon'"
          d="M-15 2Q-5-10 1 0T15-1Q7 13-1 5T-15 2"
          fill="#ebffff"
        />
        <path
          d="M-14-6Q-12-12-7-13"
          fill="none"
          stroke="#ffdc8a"
          stroke-width="2"
          stroke-linecap="round"
        />
      </g>
    </g>
    <g :transform="'translate(' + hoop.x + ' ' + hoop.y + ')'">
      <g
        :transform="ball.made && ball.y < hoop.y + 80 ? 'scale(1 1.19)' : ''"
        fill="none"
        :stroke="metal[2]"
        stroke-width="2"
      >
        <path
          v-for="s in [-1, 1]"
          :key="s"
          :transform="'scale(' + s + ' 1)'"
          d="M-44 0L-28 64M-42 1L0 65M-21 1L17 65M0 1L30 57M21 1L37 34M-40 22H40M-34 44H34"
        />
      </g>
      <path
        :d="'M-' + half + ' 0H' + half"
        :stroke="metal[1]"
        stroke-width="10"
        stroke-linecap="round"
      />
      <path
        :d="'M-' + half + ' -2H' + half"
        :stroke="metal[0]"
        stroke-width="6"
        stroke-linecap="round"
      />
    </g>
  </svg>
</template>
<style scoped>
svg {
  display: block;
  width: 100%;
}
</style>
