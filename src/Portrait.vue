<script setup>
import { useId } from "vue";
defineProps({ kind: String });
const id = useId();
const skies = {
  fox: "#157887",
  pilot: "#302575",
  dragon: "#332366",
  panda: "#218864",
  penguin: "#498fce",
  owl: "#512980",
  bot: "#06488c",
  tiger: "#b72c45",
};
</script>
<template>
  <svg viewBox="0 0 100 100" aria-hidden="true" class="art">
    <defs>
      <linearGradient :id="id" x2=".35" y2="1">
        <stop stop-color="white" stop-opacity=".32" />
        <stop offset=".65" stop-color="white" stop-opacity="0" />
        <stop offset="1" stop-color="#0f1839" stop-opacity=".22" />
      </linearGradient>
      <linearGradient :id="id + 'visor'" x2=".65" y2="1">
        <stop stop-color="#ffb258" />
        <stop offset=".38" stop-color="#ef65af" />
        <stop offset=".42" stop-color="#6528ab" />
        <stop offset="1" stop-color="#101447" />
      </linearGradient>
      <g :id="id + 'eye'">
        <ellipse rx="5" ry="6" fill="#131632" />
        <circle cx="-1.6" cy="-2" r="1.7" fill="white" />
      </g>
      <path
        :id="id + 'spark'"
        d="M0 -6L1.5 -1.5L5 0L1.5 1.5L0 6L-1.5 1.5L-5 0L-1.5 -1.5Z"
        fill="#fff8be"
      />
    </defs>
    <rect width="100" height="100" :fill="skies[kind]" />
    <circle cx="50" cy="58" r="43" fill="#ffffff21" />
    <rect width="100" height="100" :fill="'url(#' + id + ')'" />
    <use
      v-for="pos in [
        'translate(19 24)',
        'translate(85 31) scale(.7)',
        'translate(67 10) scale(.56)',
        'translate(11 60) scale(.5)',
      ]"
      :key="pos"
      :href="'#' + id + 'spark'"
      :transform="pos"
    />
    <g
      fill="#202541"
      stroke="#19203c"
      stroke-linejoin="round"
      stroke-linecap="round"
      stroke-width="3"
    >
      <g v-if="kind === 'pilot'">
        <path d="M13 99Q18 71 49 73Q83 70 89 102" fill="#c6e9ff" />
        <rect x="11" y="38" width="78" height="24" rx="6" fill="#ff873a" />
        <rect x="17" y="14" width="66" height="68" rx="29" fill="#e9f6ff" />
        <path d="M34 76Q51 82 66 76L64 84H36Z" fill="#64c6f9" />
        <rect
          x="24"
          y="29"
          width="52"
          height="38"
          rx="17"
          :fill="'url(#' + id + 'visor)'"
        />
        <path
          d="M31 44Q33 35 44 35"
          stroke="white"
          fill="none"
          stroke-width="4"
        />
        <path d="M45 19H55" stroke="#ff7241" />
        <use :href="'#' + id + 'spark'" x="63" y="52" stroke="none" />
        <path
          d="M30 87L33 100M70 87L67 100"
          stroke="#ff7937"
          stroke-width="7"
        />
      </g>
      <g v-else-if="kind === 'bot'">
        <path d="M50 16V30" />
        <circle cx="50" cy="15" r="6" fill="#ff5d43" />
        <path d="M17 99L27 79H73L83 99" fill="#009ec7" />
        <rect x="8" y="42" width="84" height="25" rx="7" fill="#fc9241" />
        <rect x="15" y="25" width="70" height="56" rx="16" fill="#89f7ff" />
        <rect x="22" y="35" width="56" height="36" rx="11" fill="#102543" />
        <path d="M35 47V54M65 47V54" stroke="#36ffe4" stroke-width="7" />
        <path d="M44 59Q50 65 56 59" fill="none" stroke="#36ffe4" />
        <path d="M41 89H59" stroke="#ffda56" stroke-width="5" />
      </g>
      <g v-else-if="kind === 'dragon'">
        <g
          v-for="s in [1, -1]"
          :key="s"
          :transform="s === 1 ? '' : 'translate(100 0) scale(-1 1)'"
        >
          <path d="M39 32Q16 32 23 8L44 27" fill="#ffcb62" />
          <path d="M28 35L6 28L15 46L8 53L29 62" fill="#17b5ac" />
        </g>
        <path
          d="M18 58L24 31L42 25L50 13L59 25L77 32L83 59L72 78L66 100H34L29 77Z"
          fill="#42dca2"
        />
        <path
          d="M38 92Q50 96 62 92M42 84H58"
          stroke="#fcf5a4"
          stroke-width="6"
        />
        <path
          d="M25 40L44 48Q32 62 25 40M75 40L56 48Q68 62 75 40"
          fill="#fff68c"
        />
        <rect x="25" y="54" width="50" height="26" rx="13" fill="#95f8ce" />
        <path d="M38 62L40 64M62 62L60 64M36 71Q50 76 64 71" fill="none" />
        <path d="M44 32L50 25L56 32L50 40Z" fill="#fff799" stroke="none" />
      </g>
      <g v-else-if="kind === 'penguin'">
        <path
          d="M15 97Q25 74 20 53C14 7 50 18 46 10L60 18Q86 20 81 54L89 104"
          fill="#1a3054"
        />
        <path
          d="M24 57Q23 19 50 38Q75 19 76 57Q76 77 50 77Q24 77 24 57"
          fill="#fff"
        />
        <g stroke="none">
          <use :href="'#' + id + 'eye'" x="37" y="51" />
          <use :href="'#' + id + 'eye'" x="63" y="51" />
        </g>
        <path
          d="M41 60L50 56L59 60L50 66Z"
          fill="#ffbb36"
          stroke="#cf6b19"
          stroke-width="1.5"
        />
        <path d="M22 71L35 96H67L77 71" fill="white" />
        <path
          d="M19 67Q48 80 81 67L82 80L68 84L75 101L57 102L54 86Q27 85 17 79Z"
          fill="#f83152"
        />
      </g>
      <g v-else-if="kind === 'owl'">
        <path
          d="M20 54L13 14L39 28Q50 24 61 28L87 14L80 54L86 99H15Z"
          fill="#9c69d8"
        />
        <g v-for="x in [33, 67]" :key="x">
          <circle :cx="x" cy="50" r="19" fill="#fff2d0" />
          <circle :cx="x" cy="50" r="12" fill="#ffbe42" />
          <use :href="'#' + id + 'eye'" :x="x" y="50" stroke="none" />
        </g>
        <path d="M43 64L50 59L57 64L50 75Z" fill="#ff9d32" />
        <path
          d="M26 78L34 84L42 78M58 78L66 84L74 78M42 88L50 94L58 88"
          stroke="#e7c1ff"
          fill="none"
        />
      </g>
      <g v-else>
        <path
          d="M16 101Q18 73 50 73Q82 73 84 101"
          :fill="kind === 'panda' ? '#232846' : '#ee7531'"
        />
        <g
          v-for="s in [1, -1]"
          :key="s"
          :transform="s === 1 ? '' : 'translate(100 0) scale(-1 1)'"
        >
          <g v-if="kind === 'fox'">
            <path d="M17 47L14 11L44 31" fill="#ff842e" />
            <path d="M22 39L20 23L33 35" stroke="none" fill="#753535" />
          </g>
          <g v-else>
            <circle
              cx="25"
              cy="30"
              r="14"
              :fill="kind === 'panda' ? '#232846' : '#ff9828'"
            />
            <circle cx="25" cy="30" r="7" fill="#653945" stroke="none" />
          </g>
        </g>
        <path
          d="M16 54Q16 22 50 22Q84 22 84 54L91 60L80 62L85 68L56 84Q50 88 44 84L15 68L20 62L9 60Z"
          :fill="
            kind === 'panda' ? '#fff' : kind === 'fox' ? '#fc7830' : '#ffab32'
          "
        />
        <path
          v-if="kind === 'tiger'"
          d="M43 23L50 43L57 23M27 31L40 42L36 26M73 31L60 42L64 26M16 44L28 50L16 51M84 44L72 50L84 51"
          stroke="none"
        />
        <path
          d="M18 64Q29 53 50 66Q71 53 82 64L55 83Q50 86 45 83Z"
          fill="#fff7e5"
          stroke="none"
        />
        <g stroke="none" v-for="x in [34, 66]" :key="x">
          <ellipse
            v-if="kind === 'panda'"
            :cx="x"
            cy="52"
            rx="11"
            ry="13"
            fill="#252942"
          />
          <use :href="'#' + id + 'eye'" :x="x" y="51" />
        </g>
        <path d="M44 64Q50 62 56 64L50 70Z" />
        <path d="M42 72Q50 78 58 72" fill="none" stroke-width="2" />
        <path
          d="M26 80L50 90L74 80L70 92L50 100L30 92Z"
          :fill="
            kind === 'fox'
              ? '#0ca9b6'
              : kind === 'panda'
                ? '#a0de43'
                : '#ed3c4e'
          "
        />
      </g>
    </g>
  </svg>
</template>
<style scoped>
.art {
  width: 100%;
  height: 100%;
  display: block;
}
</style>
