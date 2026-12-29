<script setup>
import { computed, useId } from "vue";
import { gear } from "./gear.js";
const props = defineProps({ kind: String, design: String });
const id = useId();
const colors = computed(
  () =>
    gear.find((item) => item.id === props.design && item.slot === props.kind)
      ?.colors,
);
</script>
<template>
  <g>
    <defs>
      <linearGradient v-if="colors && kind === 'bat'" :id="id + 'bat'">
        <stop :stop-color="colors[0]" /><stop
          offset=".5"
          :stop-color="colors[1]" /><stop offset="1" :stop-color="colors[0]"
      /></linearGradient>
      <linearGradient v-else :id="id + 'bat'">
        <stop stop-color="#c57437" />
        <stop offset=".3" stop-color="#ffe2a2" />
        <stop offset=".82" stop-color="#ffc070" />
        <stop offset="1" stop-color="#b86432" />
      </linearGradient>
      <radialGradient
        v-if="colors && kind === 'ball'"
        :id="id + 'red'"
        cx=".3"
        cy=".23"
        r=".78"
      >
        <stop :stop-color="colors[0]" /><stop
          offset=".55"
          :stop-color="colors[1]" /><stop offset="1" :stop-color="colors[2]"
      /></radialGradient>
      <radialGradient v-else :id="id + 'red'" cx=".3" cy=".23" r=".78">
        <stop stop-color="#ff8e77" />
        <stop offset=".45" stop-color="#f32839" />
        <stop offset="1" stop-color="#940d30" />
      </radialGradient>

      <clipPath :id="id + 'clip'"><circle r="12.6" /></clipPath>
    </defs>
    <g v-if="kind === 'bat'">
      <rect x="-6" y="-17" width="12" height="78" rx="5" fill="#112c4b" />
      <path
        v-for="n in 7"
        :key="n"
        :d="'M-6 ' + (n * 7 - 18) + 'l12 3'"
        :stroke="colors?.[2] ?? '#457495'"
        stroke-width="3" />
      <rect
        x="-15"
        y="40"
        width="30"
        height="92"
        rx="6"
        :fill="'url(#' + id + 'bat)'"
        :stroke="colors?.[0] ?? '#995329'"
        stroke-width="2" />
      <path d="M-10 45V120M9 55V126" stroke="#fff3bf" opacity=".7" />
      <g v-if="!colors"
        ><path d="M-15 54L0 62L15 54V74L0 82L-15 74Z" fill="#153669" />
        <path
          d="M-15 66L0 74L15 66"
          fill="none"
          stroke="#ff6036"
          stroke-width="5"
        />
      </g>
      <g v-else :fill="colors[2]">
        <path v-if="design === 'bolt'" d="M-10 120L-2 84H-11L10 48L3 78H12Z" />
        <g v-if="design === 'rally'">
          <path d="M-15 76L15 53V64L-15 87ZM-15 93L15 70V74L-15 97Z" />
          <g v-for="n in 15" :key="n"
            ><rect
              :x="-15 + ((n - 1) % 5) * 6"
              :y="103 + Math.floor((n - 1) / 5) * 6"
              width="6"
              height="6"
              :fill="n % 2 ? 'white' : '#101835'"
          /></g>
        </g>
        <g v-if="design === 'sakura'"
          ><path
            d="M-14 120Q9 95 -3 51M2 91L13 78"
            stroke="#451938"
            stroke-width="2"
            fill="none" />
          <g
            v-for="pos in ['-3 64', '7 82', '-5 101']"
            :key="pos"
            :transform="'translate(' + pos + ')'"
          >
            <ellipse
              v-for="i in 5"
              :key="i"
              cy="4"
              rx="2.4"
              ry="4"
              :transform="'rotate(' + i * 72 + ')'" /><circle
              r="2"
              fill="#ffc830" /></g
        ></g>
        <path
          v-if="design === 'royal'"
          d="M-11 78L-5 85L0 74L5 85L11 78L8 94H-8ZM-8 96H8V99H-8ZM0 48L4 56L0 64L-4 56ZM0 108L4 116L0 124L-4 116Z"
        /> </g
    ></g>
    <g v-else :clip-path="'url(#' + id + 'clip)'">
      <circle r="13" :fill="'url(#' + id + 'red)'" />
      <path
        v-if="!colors"
        d="M-4 -12Q3 0 -4 12M0 -13Q7 0 0 13"
        stroke="white"
        stroke-dasharray="2 1"
        fill="none"
      />

      <g v-if="design === 'lime'" stroke="#ffffba" fill="none"
        ><circle r="10" /><path
          v-for="n in 8"
          :key="n"
          d="M0 0V10"
          :transform="'rotate(' + n * 45 + ')'"
      /></g>
      <path
        v-if="design === 'orbit'"
        d="M-14 -5Q0 4 14 -5M-14 2Q0 11 14 2"
        stroke="#88ffff"
        stroke-width="3"
        fill="none"
      />
      <path
        v-if="design === 'inferno'"
        d="M-13 -7L-3 -3L-5 4L4 1L11 9M-5 4L-9 12M4 1L9 -5L5 -13"
        fill="none"
        stroke="#ff9423"
        stroke-width="2"
      />
      <path
        v-if="design === 'nova'"
        d="M0 -11L3 -3L11 0L3 3L0 11L-3 3L-11 0L-3 -3Z"
        fill="#fff5ae"
      />
      <ellipse
        v-if="colors"
        cx="-5"
        cy="-7"
        rx="3"
        ry="1.5"
        fill="#ffffff88"
        transform="rotate(-24 -5 -7)"
      />
    </g>
  </g>
</template>
