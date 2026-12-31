<script setup>
import { useId } from "vue";
defineProps({ fish: Object, palette: Array });
const id = useId();
const stops = {
  leviathan: ["#76f7ff", "#5649d7", "#15134a", "#b962ec"],
  nova: ["#fffbba", "#ffbc38", "#fd4768", "#ffdb8a"],
  dragon: ["#baffb2", "#13c98a", "#01605a", "#88ffdf"],
  abyss: ["#ad85ff", "#393276", "#171535", "#2a98c2"],
  veil: ["#fff6ff", "#c999ff", "#4c36ae", "#88ffff"],
  kraken: ["#ff998b", "#d13d6d", "#631449", "#f57393"],
};
</script>
<template>
  <g
    stroke-width="1.4"
    :fill="
      fish.mutation && fish.mutation !== 'Normal'
        ? palette[0]
        : 'url(#' + id + ')'
    "
  >
    <defs
      ><linearGradient :id="id" x2=".25" y2="1"
        ><stop
          v-for="(c, i) in stops[fish.id]"
          :key="i"
          :offset="i / 3"
          :stop-color="c" /></linearGradient
    ></defs>
    <g v-if="fish.id === 'leviathan'">
      <ellipse
        rx="43"
        ry="12"
        transform="rotate(-32)"
        stroke="#ffd26d"
        fill="none"
      />
      <path
        d="M-27-8Q-6-36 22-41L8-25L32-33L13-16L28-18L5 3L-17 1ZM-18 7Q-6 32 18 35L9 23L33 30L8 4Z"
        :fill="palette[1]"
        stroke="#bfffff"
      />
      <path
        d="M-47 0L-35-5Q-19-27 4-14C22-5 26 19 39 4L36-18L45-11L55-25L50-2L56 13L43 9C32 33 16 18 0 8L-13 6L-26 16L-43 11L-33 7L-46 7Z"
        stroke="#7eeaff"
      />
      <path
        d="M-37-4L-34-25L-28-14L-9-36L-16-17L-5-22L-17-8L-24-10ZM-21 5L-5-5L-13 9L-1 15L-19 12Z"
        fill="#ffcf54"
        stroke="#783b60"
      />
      <path d="M-40 1L-29-4L-34 2Z" fill="#71fffc" stroke="#0affff" />
      <path
        d="M-43 8L-27 5L-34 10L-36 7M-10-13L1-8L10-1L18 10L30 14L41 6"
        stroke="white"
        stroke-width=".8"
        fill="none"
      />
      <g fill="#fff" stroke="none"
        ><circle
          v-for="[x, y] in [
            [-10, -13],
            [1, -8],
            [10, -1],
            [18, 10],
            [30, 14],
            [41, 6],
            [24, 5],
            [-4, 2],
            [3, -3],
          ]"
          :key="x"
          :cx="x"
          :cy="y"
          r="1.5" />
        <path class="star" d="M-3-15L-1-9L5-7L-1-5L-3 2L-5-5L-11-7L-5-9Z"
      /></g>
      <path d="M-36 27Q-23 34 35-23" fill="none" stroke="#ffdc7e" />
      <circle
        class="star"
        cx="27"
        cy="-15"
        r="3"
        fill="#fffddd"
        stroke="#ffa635"
      />
    </g>
    <g v-else-if="fish.id === 'dragon'">
      <path
        d="M-29-9L-21-26L-11-18L7-29L15-14L30-10L19 3L36 17L12 16L-12 32L-9 12Z"
        fill="#ffcb57"
      />
      <path
        d="M-46 1L-32-3C-18-29 15-20 21-1Q34 25 40-4L30-25L46-16L54-26L49-2C46 34 22 30 7 10Q-5-4-22 12L-43 11Z"
      />
      <path
        v-for="x in [-14, -5, 4, 13, 22, 31]"
        :key="x"
        :transform="'translate(' + x + ' ' + 12 * Math.sin(x / 12 - 0.65) + ')'"
        d="M0-4Q9 1 0 5"
        fill="none"
        stroke="#9affbe"
      />
      <path
        d="M-32-3L-44-24L-32-16L-29-34L-24-14L-14-25L-22-4Z"
        fill="#ffdf79"
      />
      <path
        d="M-43 7Q-64 21-34 24T-15 13M-43 4Q-62 3-51-13"
        stroke="#ffdf79"
        fill="none"
      />
      <circle cx="-30" cy="2" r="4" fill="#ffdf79" /><circle
        cx="-31"
        cy="2"
        r="1"
      />
    </g>
    <g v-else-if="fish.id === 'abyss'">
      <path
        d="M-12-14L6-33L9-23L27-30L24-10L48-22L42 0L51 21L23 12L11 31L-7 17Z"
        :fill="palette[1]"
      />
      <path d="M-33-10C-10-35 32-21 32 2S-5 34-35 22L-46 14L-19 10Z" />
      <path
        d="M-38-11Q-7-11-7 9Q-12 25-43 17L-25 7Z"
        fill="#090923"
        stroke="#66e7ff"
      />
      <path
        d="M-36-10L-28 1L-28-8L-21 4L-21-5L-13 5L-14-4ZM-40 17L-31 8L-32 17L-24 6L-23 16L-16 7L-16 18Z"
        fill="white"
        stroke="none"
      />
      <path
        d="M-6-18Q-22-51-46-22"
        fill="none"
        stroke="#78faff"
        stroke-width="3"
      />
      <circle
        class="star"
        cx="-46"
        cy="-20"
        r="8"
        fill="#1acfff"
        stroke="#83ffff"
      /><circle cx="-46" cy="-20" r="4" fill="white" stroke="none" />
      <circle cx="-14" cy="-12" r="5" fill="#7fffff" /><circle
        cx="-15"
        cy="-12"
        r="2"
      />
    </g>
    <g v-else-if="fish.id === 'veil'" stroke="#cefaff">
      <path
        d="M-32-8Q-14-11 12-39L20-17L12-5Q30-11 52 4Q35-2 12 5L21 18L12 34Q-9 14-32 8L-43 15L-36 0L-43-15Z"
        opacity=".9"
      />
      <path
        d="M-29 0Q-10-6 9-30L4-6L27 0L4 6L9 27Q-8 7-29 0Z"
        :fill="palette[1]"
      />
      <path
        d="M-3-10A11 11 0 1 0-3 10Q-17 0-3-10"
        fill="#fffac6"
        stroke="none"
      />
      <path d="M-33-5L-27-3M-33 5L-27 3" stroke-width="3" />
    </g>
    <g v-else-if="fish.id === 'kraken'">
      <g
        v-for="a in [-53, -31, -9, 13, 35, 57]"
        :key="a"
        :transform="'translate(-7 0) rotate(' + a + ') scale(.96 .8)'"
      >
        <path
          d="M0 0C22-21 33 11 45-3Q53-14 40-10Q51-22 52-8C53 14 29-1 21 1L0 9Z"
        />
        <path
          d="M14-3L33 0"
          stroke="#ffcb9f"
          stroke-dasharray="1 4"
          stroke-width="2.5"
        />
      </g>
      <path d="M-43-24Q-9-30 3-7L-3 12L-17 22L-36 15L-46 2Z" />
      <path
        d="M-44-7L-50-24L-35-18L-29-34L-20-18L-8-26L-12-9L-29 0Z"
        :fill="palette[1]"
      />
      <path
        d="M-44 0L-31 5L-39 9ZM-26 5L-11-1L-16 9Z"
        fill="#ff3728"
        stroke="#ffdf88"
      />
      <path d="M-31 11L-23 11L-30 21Z" fill="#ffbd48" />
    </g>
    <g v-else stroke="#ffeda2">
      <ellipse
        cx="-17"
        cy="-23"
        rx="21"
        ry="6"
        transform="rotate(-14 -17 -23)"
        fill="none"
        stroke-width="3"
      />
      <path
        d="M10 0Q23-33 54-34Q39-25 44-14L32-4L55 0L35 7Q51 16 52 33Q18 27 10 0ZM-19-8Q1-40 30-28L7-6L19 11Q26 31 1 33L-20 8Z"
        :fill="palette[1]"
      />
      <path d="M-42 1Q-23-25 22-4L26 4Q-19 27-42 1Z" />
      <path d="M-14 6Q-1 0 12 26Q-12 23-14 6Z" :fill="palette[1]" />
      <circle cx="-28" r="4" fill="#5d226d" />
      <path
        d="M-6-13L-3-4L7-1L-3 2L-6 11L-9 2L-18-1L-9-4Z"
        fill="white"
        class="star"
      />
    </g>
  </g>
</template>
<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .star {
    animation: glint 1.6s infinite alternate;
    transform-box: fill-box;
    transform-origin: center;
  }
  @keyframes glint {
    to {
      transform: scale(0.7);
      opacity: 0.6;
    }
  }
}
</style>
