<script setup>
import { computed, useId } from "vue";
import { scenery } from "./gear.js";
const props = defineProps({ scene: String });
const id = useId();
const colors = computed(
  () => scenery.find((s) => s.id === props.scene)?.sky ?? scenery[0].sky,
);
</script>
<template>
  <g>
    <defs>
      <linearGradient :id="id + 'sky'" x2="0" y2="1"
        ><stop
          v-for="(c, i) in colors"
          :key="c"
          :offset="i * 0.5"
          :stop-color="c"
      /></linearGradient>
      <linearGradient :id="id + 'veil'" x2="0" y2="1"
        ><stop stop-color="#16a9eb" stop-opacity="0" /><stop
          offset=".72"
          stop-color="#54ffe1"
          stop-opacity=".35" /><stop offset="1" stop-color="#8bffc7"
      /></linearGradient>
      <linearGradient :id="id + 'planet'" x2=".6" y2="1"
        ><stop stop-color="#ffe68c" /><stop
          offset=".6"
          stop-color="#ff908b" /><stop offset="1" stop-color="#b44790"
      /></linearGradient>
      <pattern
        :id="id + 'windows'"
        width="18"
        height="27"
        patternUnits="userSpaceOnUse"
        ><path d="M3 5h8M6 17h6" stroke="#a37afb" stroke-width="4"
      /></pattern>
    </defs>
    <rect width="820" height="420" fill="#12223a" />
    <rect width="820" height="344" :fill="'url(#' + id + 'sky)'" />
    <g v-if="scene !== 'cove'" fill="white">
      <circle
        v-for="n in 95"
        :key="n"
        :cx="(n * 359) % 820"
        :cy="(n * n * 33 + n * 12) % 249"
        :r="n % 6 === 0 ? 2 : 1"
        :opacity="n % 3 === 0 ? 0.5 : 0.95"
      />
    </g>
    <g v-if="scene === 'cove'">
      <circle cx="523" cy="165" r="108" fill="#ffd369" opacity=".2" />
      <circle cx="523" cy="165" r="79" fill="#fff2a6" />
      <path
        d="M0 218L80 161L148 190L205 151L331 218M637 220L740 154L820 201V226"
        fill="#864975"
      />
      <rect y="215" width="820" height="120" fill="#497ca0" />
      <path
        d="M403 215H636L546 226H593L511 233H564L526 254L464 237L496 230Z"
        fill="#ffd27a"
      />
      <path
        v-for="n in 43"
        :key="n"
        :d="
          'M' +
          ((n * 227) % 820) +
          ' ' +
          (218 + ((n * 31) % 82)) +
          'h' +
          (15 + (n % 5) * 6)
        "
        stroke="#ffd4bc"
        stroke-width="3"
        opacity=".6"
      />
      <path d="M0 275Q190 272 340 310Q610 274 820 295V344H0" fill="#ffcd81" />
      <g
        v-for="pos in [
          'translate(11 71) scale(.86)',
          'translate(825 13) scale(-1.08 1.08)',
        ]"
        :key="pos"
        :transform="pos"
        fill="#3e294c"
      >
        <path d="M0 280Q5 136 93 67Q29 152 30 280Z" />
        <g transform="translate(90 70)"
          ><path
            v-for="a in [-165, -123, -75, -29, 16, 62, 154]"
            :key="a"
            :transform="'rotate(' + a + ')'"
            d="M-5 3Q55 -52 106 9Q76 -4 55 1L48 -6L49 2Z"
        /></g>
      </g>
      <path
        d="M305 87q14 -6 24 8q6 -15 23 -14M370 65q10 -6 17 6q4 -10 17 -10"
        stroke="#58254d"
        stroke-width="4"
        fill="none"
      />
    </g>
    <g v-else-if="scene === 'polar'">
      <path
        d="M0 -50H820V100C620 -57 480 258 314 120S70 123 0 154Z"
        :fill="'url(#' + id + 'veil)'"
      />
      <path
        d="M100 -70H820V25Q758 -5 571 136T160 57Z"
        :fill="'url(#' + id + 'veil)'"
        opacity=".6"
      />
      <circle cx="682" cy="72" r="33" fill="#dbffff" />
      <g
        v-for="(pos, i) in [
          'translate(20 135)',
          'translate(441 127)',
          'translate(225 97)',
          'translate(633 160)',
        ]"
        :key="pos"
        :transform="pos"
      >
        <path d="M-160 200L0 0L190 200" fill="#597ec0" /><path
          d="M0 0L190 200H36"
          fill="#29497d"
        />
        <path d="M-63 79L0 0L76 80L26 56L9 70L-8 45Z" fill="#e5fbff" />
      </g>
      <path d="M0 290Q250 250 430 297T820 270V344H0" fill="#b6e6ff" />
      <path
        v-for="n in 27"
        :key="n"
        :transform="
          'translate(' +
          (n * 33 - 37) +
          ' ' +
          (300 + (n % 3) * 8) +
          ') scale(' +
          (0.5 + ((n * 7) % 11) * 0.08) +
          ')'
        "
        d="M-30 0L-14 -30H-23L-9 -56H-16L0 -92L16 -56H9L23 -30H14L30 0Z"
        fill="#143955"
      />
    </g>
    <g v-else-if="scene === 'metro'">
      <circle cx="352" cy="137" r="100" :fill="'url(#' + id + 'planet)'" />
      <path
        v-for="n in 6"
        :key="n"
        :d="'M250 ' + (119 + n * 13) + 'h204'"
        stroke="#872f97"
        :stroke-width="n + 1"
      />
      <g
        v-for="n in 18"
        :key="n"
        :transform="
          'translate(' + (n * 49 - 56) + ' ' + (68 + ((n * 97) % 132)) + ')'
        "
      >
        <rect width="54" height="240" fill="#241948" />
        <rect
          x="4"
          y="8"
          width="38"
          height="176"
          :fill="'url(#' + id + 'windows)'"
        />
        <path
          d="M8 0H49V222"
          fill="none"
          :stroke="n % 2 ? '#ff56bd' : '#24defc'"
          stroke-width="4"
        />
        <path
          v-if="n % 3 === 0"
          d="M27 0V-45"
          stroke="#111539"
          stroke-width="4"
        />
      </g>
      <rect y="263" width="820" height="81" fill="#231c54" />
      <path
        d="M0 263H820M0 287H820M0 326H820"
        stroke="#f953bd"
        stroke-width="4"
      />
      <path
        v-for="n in 20"
        :key="n"
        :d="'M' + (n * 45 - 45) + ' 263l' + (n - 10) * 16 + ' 81'"
        stroke="#8164df"
        stroke-width="3"
      />
    </g>
    <g v-else>
      <g transform="translate(565 120) rotate(-18)">
        <ellipse
          rx="165"
          ry="31"
          fill="none"
          stroke="#ffa689"
          stroke-width="15"
        />
        <circle r="88" :fill="'url(#' + id + 'planet)'" />
        <path
          d="M-165 0A165 31 0 0 0 165 0"
          fill="none"
          stroke="#ffe5b5"
          stroke-width="14"
        />
      </g>
      <circle cx="265" cy="85" r="24" fill="#b0b4f7" /><circle
        cx="274"
        cy="79"
        r="20"
        fill="#363477"
      />
      <path
        d="M0 244L85 189L188 261L314 199L398 238L510 218L630 255L752 167L820 232V320H0"
        fill="#665ba3"
      />
      <path d="M0 258Q184 216 400 268T820 237V344H0" fill="#b7a7db" />
      <g
        v-for="n in 15"
        :key="n"
        :transform="
          'translate(' + ((n * 187) % 820) + ' ' + (271 + ((n * 23) % 62)) + ')'
        "
      >
        <ellipse :rx="12 + (n % 4) * 10" ry="8" fill="#e4dcff" /><ellipse
          :rx="12 + (n % 4) * 10"
          cy="-3"
          ry="7"
          fill="#7568ac"
        />
      </g>
      <path
        d="M696 272V163H748V194H696"
        stroke="#fff"
        stroke-width="4"
        fill="#2c65e7"
      /><path d="M709 179H733M721 168V190" stroke="white" stroke-width="5" />
    </g>
  </g>
</template>
