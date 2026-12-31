<script setup>
import { computed, useId } from "vue";
import Fish from "./Fish.vue";
import { species } from "./trip.js";
import Rod from "./Rod.vue";
import Tackle from "./Tackle.vue";
const props = defineProps({ trip: Object, equipment: Object });
const id = useId();
const hook = computed(() => {
  const t = props.trip;
  if (!t) return { x: 443, y: 248 };
  const cast = t.phase === "cast" ? Math.min(1, t.age / 0.8) : 1;
  const far = 260 + 390 * t.power;
  if (t.phase === "aim") return { x: 264, y: 131 };
  return {
    x:
      264 +
      (far - 264) * cast -
      (t.phase === "reel" || t.phase === "result"
        ? t.progress * (far - 264)
        : 0),
    y:
      131 +
      (58 + t.power * 175) * cast -
      125 * Math.sin(cast * Math.PI) -
      (t.phase === "reel" || t.phase === "result"
        ? t.progress * (45 + t.power * 175)
        : 0),
  };
});
const approach = computed(() => {
  const t = props.trip;
  if (!t) return "translate(513 250) scale(2.1)";
  const dist = t.phase === "wait" ? (1 - t.age / t.wait) * 250 : 0;
  const pull = t.phase === "reel" ? Math.sin(t.age * 10) * 6 : 0;
  const direction = t.power > 0.72 ? -1 : 1;
  const scale = 1.1 + t.fish.tier * 0.13;
  return (
    "translate(" +
    (hook.value.x + direction * ((t.fish.tier >= 5 ? 41 : 29) * scale + dist)) +
    " " +
    (hook.value.y + pull + dist * 0.25) +
    ") scale(" +
    scale * direction +
    " " +
    scale +
    ")"
  );
});
</script>
<template>
  <svg :viewBox="trip ? '0 0 760 440' : '0 34 760 390'" aria-hidden="true">
    <defs>
      <linearGradient :id="id + 'sky'" x2="0" y2="1">
        <stop stop-color="#53c6f8" />
        <stop offset="1" stop-color="#fff0bf" />
      </linearGradient>
      <linearGradient :id="id + 'sea'" x2=".12" y2="1">
        <stop stop-color="#15dacf" />
        <stop offset=".45" stop-color="#087fac" />
        <stop offset="1" stop-color="#102754" />
      </linearGradient>
      <g
        :id="id + 'weed'"
        fill="none"
        stroke="#14b9a1"
        stroke-width="10"
        stroke-linecap="round"
      >
        <path d="M0 0Q24-44 0-82T0-143M2-31Q-25-48-25-89M8-51Q38-67 32-111" />
      </g>
    </defs>
    <path :fill="'url(#' + id + 'sky)'" d="M0 0H760V162H0Z" />
    <circle
      cx="479"
      cy="71"
      r="42"
      fill="#fff4a3"
      stroke="#fffde354"
      stroke-width="15"
    />
    <path
      fill="#fff"
      d="M0 68V46Q29 16 54 45Q90 32 106 68ZM543 62Q549 39 578 41Q609 4 639 46Q661 43 671 62Z"
    />
    <path
      fill="#4599a0"
      d="M0 110L59 94L174 147L300 110L382 127L420 117L510 142L669 89L760 121V160H0Z"
    />
    <path fill="#22647d" d="M500 154Q652 107 760 118V165H500Z" />
    <g transform="translate(691 124)">
      <path d="M-13 0L-8-58H8L13 0Z" fill="#fff6d9" />
      <path
        d="M-11-18L-10-33H10L11-18ZM-14-53H14V-59L0-71L-14-59Z"
        fill="#f75b41"
      />
      <path d="M-8-53V-43H8V-53Z" fill="#183353" />
    </g>
    <path :fill="'url(#' + id + 'sea)'" d="M0 151H760V440H0Z" />
    <path
      fill="#adfff8"
      opacity=".13"
      d="M100 154L0 336V440L194 154ZM298 154L122 430L400 154ZM418 154L302 413L472 154ZM641 154L488 440L744 154Z"
    />
    <path
      d="M0 151Q19 144 38 151T76 151T114 151T152 151T190 151T228 151T266 151T304 151T342 151T380 151T418 151T456 151T494 151T532 151T570 151T608 151T646 151T684 151T722 151T760 151"
      fill="none"
      stroke="#c5fff7"
      stroke-width="6"
    />
    <g
      v-for="n in 18"
      :key="n"
      :transform="
        'translate(' +
        ((n * 177) % 760) +
        ' ' +
        (182 + ((n * n * 31) % 220)) +
        ')'
      "
    >
      <circle :r="2 + (n % 5)" stroke="white" fill="none" opacity=".45">
        <animateTransform
          attributeName="transform"
          type="translate"
          values="0 12;4 -12;0 12"
          :dur="3 + (n % 4) + 's'"
          repeatCount="indefinite"
        />
      </circle>
    </g>
    <g v-for="n in 7" :key="'shoal' + n" opacity=".33">
      <animateTransform
        attributeName="transform"
        type="translate"
        :from="n % 2 ? '820 0' : '-60 0'"
        :to="n % 2 ? '-60 0' : '820 0'"
        :begin="-n * 3 + 's'"
        :dur="12 + n + 's'"
        repeatCount="indefinite"
      />
      <path
        :transform="
          'translate(0 ' +
          (190 + ((n * 71) % 196)) +
          ') scale(' +
          (n % 2 ? 1 : -1) +
          ' 1)'
        "
        d="M-25 0Q-10-17 17-3L29-9V9L17 3Q-10 17-25 0"
        fill="#052f56"
      />
    </g>
    <path
      d="M0 334Q164 429 285 399T522 402Q661 421 760 316V440H0Z"
      fill="#092345"
    />
    <use
      v-for="x in [26, 107, 610, 731]"
      :key="x"
      :href="'#' + id + 'weed'"
      :transform="
        'translate(' + x + ' 442) scale(' + (x % 2 ? 1.12 : 0.63) + ')'
      "
    />
    <path
      d="M64 431V349M64 400Q31 396 31 375M64 385Q93 385 89 363M677 427V356M677 404Q645 398 649 376M677 385Q704 386 704 348"
      fill="none"
      stroke="#f37772"
      stroke-linecap="round"
      stroke-width="12"
    />
    <path
      d="M0 390L80 420L138 409L228 440H0ZM760 382L699 419L651 410L561 440H760"
      fill="#153e62"
    />
    <g
      v-if="
        trip?.fish?.tier === 7 && ['wait', 'bite', 'reel'].includes(trip.phase)
      "
      class="night"
    >
      <rect y="153" width="760" height="287" fill="#0a063e" opacity=".56" />
      <path
        v-for="n in 28"
        :key="n"
        :transform="
          'translate(' +
          ((n * 137) % 760) +
          ' ' +
          (166 + ((n * 79) % 267)) +
          ')'
        "
        fill="#cbebff"
        d="M0-4L1-1L4 0L1 1L0 4L-1 1L-4 0L-1-1Z"
      />
    </g>
    <g>
      <animateTransform
        attributeName="transform"
        type="translate"
        values="0 -2;0 2;0 -2"
        dur="2.6s"
        repeatCount="indefinite"
      />
      <Tackle kind="boat" :design="equipment?.boat" />
      <path d="M134 121L144 88L171 91L181 121Z" fill="#15416a" />
      <path d="M145 115L151 90L165 92L158 117Z" fill="#ffcc3e" />
      <circle cx="158" cy="78" r="15" fill="#ffc595" />
      <circle cx="166" cy="78" r="2.6" fill="#102b50" />
      <path d="M141 76Q145 45 172 65L184 72Z" fill="#e44639" />
      <Rod
        transform="rotate(-24 182 102) translate(151.4 57.2) scale(.6)"
        :design="equipment?.rod"
      />
      <path
        d="M159 98L182 102"
        stroke="#ffbe8a"
        stroke-width="10"
        stroke-linecap="round"
      />
    </g>
    <path
      :d="'M264 48L' + hook.x + ' ' + hook.y + 'q0 14-11 7l-2-6'"
      stroke="#fff"
      stroke-width="2.5"
      fill="none"
    />
    <Tackle
      kind="bobber"
      :design="equipment?.bobber"
      :transform="'translate(' + hook.x + ' ' + (hook.y - 10) + ') scale(1.24)'"
    />
    <g
      v-if="!trip || ['wait', 'bite', 'reel'].includes(trip.phase)"
      :transform="approach"
    >
      <Fish
        :fish="trip?.fish ?? species[4]"
        :class="{ shade: trip?.phase === 'wait' && trip.fish.tier >= 5 }"
      />
    </g>
    <g
      v-if="trip?.phase === 'bite'"
      :transform="'translate(' + hook.x + ' ' + (hook.y - 60) + ')'"
    >
      <circle r="29" fill="#ffcd41" stroke="#fff" stroke-width="4" />
      <text
        y="16"
        text-anchor="middle"
        font-size="48"
        font-weight="900"
        fill="#992d22"
      >
        !
      </text>
    </g>
  </svg>
</template>
<style scoped>
svg {
  display: block;
  width: 100%;
}
@media (prefers-reduced-motion: no-preference) {
  .night {
    animation: dusk 0.6s ease-out;
  }
  @keyframes dusk {
    from {
      opacity: 0;
    }
  }
}
.shade {
  filter: brightness(0.2);
}
</style>
