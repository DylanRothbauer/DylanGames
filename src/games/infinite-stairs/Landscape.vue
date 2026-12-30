<script setup>
defineProps({ kind: String, width: Number });
</script>
<template>
  <g :transform="'scale(' + width / 840 + ' 1)'">
    <g v-if="kind === 'tropic'">
      <circle cx="615" cy="145" r="76" fill="#ffefaf" />
      <path fill="#0dc4db" d="M0 205H840V480H0Z" />
      <path
        fill="#fff8bd"
        d="M470 215h280l-155 12zm100 22h100l-70 10zM0 370Q400 420 840 300V480H0"
      />
      <g
        v-for="x in [150, 760]"
        :key="x"
        :transform="'translate(' + x + ' 125)'"
      >
        <path
          d="M-45 265Q45 145 0 0"
          fill="none"
          stroke="#875049"
          stroke-width="19"
        />
        <path
          v-for="a in [-42, 10, 60, 153, 202]"
          :key="a"
          :transform="'rotate(' + a + ')'"
          d="M0 0Q93-74 128 30Q77-5 0 0"
          fill="#047563"
        />
      </g>
    </g>
    <g v-else-if="kind === 'candy'">
      <path d="M0 280Q120 100 380 300Q700 130 840 280V480H0" fill="#fff6fc" />
      <g
        v-for="n in 5"
        :key="n"
        :transform="
          'translate(' + (n * 165 - 80) + ' ' + (110 + (n % 2) * 75) + ')'
        "
      >
        <path stroke="white" stroke-width="15" d="M0 0V260" />
        <circle r="59" :fill="n % 2 ? '#fc538f' : '#21cfce'" />
        <path
          d="M0 0q20-8 13 12c-16 32-66-9-35-37s86 11 63 55"
          fill="none"
          stroke="#fff4cb"
          stroke-width="13"
          stroke-linecap="round"
        />
      </g>
    </g>
    <g v-else-if="kind === 'frost' || kind === 'volcano'">
      <g
        v-for="x in [180, 730, 460]"
        :key="x"
        :transform="'translate(' + x + ' ' + (x === 460 ? 65 : 145) + ')'"
      >
        <path
          d="M-300 350L-28 0H28L300 350"
          :fill="kind === 'frost' ? '#5284c9' : '#44203b'"
        />
        <path
          d="M-103 98L-28 0H28L103 98L30 52L8 124L-23 59Z"
          :fill="kind === 'frost' ? 'white' : '#ff6319'"
        />
        <path
          v-if="kind === 'volcano'"
          d="M-17 9L-68 118L-50 149L-168 299M15 12L100 148L89 190L193 300"
          fill="none"
          stroke="#ffb62e"
          stroke-width="9"
        />
      </g>
      <circle
        v-for="n in 65"
        :key="n"
        :cx="(n * 179) % 840"
        :cy="(n * n * 59) % 350"
        :r="2 + (n % 3)"
        :fill="kind === 'frost' ? 'white' : '#ffbd48'"
      >
        <animateTransform
          attributeName="transform"
          type="translate"
          :values="kind === 'frost' ? '0 -90;20 40' : '0 60;18 -70'"
          :dur="3 + (n % 5) + 's'"
          repeatCount="indefinite"
        />
      </circle>
    </g>
    <g v-else-if="kind === 'egypt'">
      <circle cx="620" cy="115" r="68" fill="#fff5ae" />
      <g
        v-for="x in [190, 714, 457]"
        :key="x"
        :transform="'translate(' + x + ' ' + (x === 457 ? 78 : 151) + ')'"
      >
        <path d="M0 0L-220 260H192Z" fill="#ffbd58" /><path
          d="M0 0L42 260H192Z"
          fill="#b45d3c"
        />
      </g>
      <path d="M0 280Q240 370 540 291T840 300V480H0" fill="#ffd682" />
    </g>
    <g v-else-if="kind === 'reef'">
      <path
        d="M200 0H340L0 420H-70ZM390 0H430L170 410H0"
        fill="#adffff"
        opacity=".22"
      />
      <circle
        v-for="n in 30"
        :key="n"
        :cx="(n * 67) % 840"
        :cy="(n * n * 19) % 355"
        :r="4 + (n % 10)"
        stroke="white"
        stroke-width="2"
        fill="none"
        opacity=".5"
      />
      <g
        v-for="n in 6"
        :key="n"
        :transform="
          'translate(' +
          (n * 134 - 46) +
          ' ' +
          (85 + ((n * n * 33) % 165)) +
          ')'
        "
      >
        <path d="M-32 0Q-6-36 32 0Q-6 36-32 0L-49 18V-18Z" fill="#ffac5e" />
        <circle cx="15" cy="-3" r="4" fill="#152758" />
      </g>
      <path
        v-for="x in [195, 465, 755]"
        :key="x"
        :transform="'translate(' + x + ' 370)'"
        stroke="#fa7482"
        stroke-width="17"
        fill="none"
        stroke-linecap="round"
        d="M0 0V-100M0-34Q45-34 42-77M0-55Q-47-55-42-103"
      />
    </g>
    <g v-else-if="kind === 'heaven'" fill="white">
      <circle
        cx="540"
        cy="115"
        r="63"
        fill="#fffbc5"
        stroke="#fffcdd"
        stroke-width="14"
      />
      <path
        v-for="n in 9"
        :key="n"
        :transform="
          'translate(' +
          (((n * 119) % 895) - 65) +
          ' ' +
          (60 + ((n * n * 53) % 275)) +
          ')'
        "
        d="M0 0a42 42 0 0 1 52-42a60 60 0 0 1 114 2a45 45 0 0 1 55 40Z"
      />
    </g>
    <g v-else>
      <circle
        v-for="n in 60"
        :key="n"
        :cx="(n * 151) % 840"
        :cy="(n * n * 37) % 250"
        :r="1 + (n % 3)"
        fill="#e3ffff"
      />
      <g v-if="kind === 'space'" transform="translate(585 165) rotate(-20)">
        <circle r="93" fill="#fc9981" />
        <path d="M-90-22H90M-84 33H84" stroke="#eb638e" stroke-width="17" />
        <path
          d="M-89-14C-328 48 328 48 89-14"
          fill="none"
          stroke="#ffeaa4"
          stroke-width="17"
        />
        <circle cx="-235" cy="-151" r="35" fill="#95b7ff" />
      </g>
      <g v-else>
        <circle cx="552" cy="164" r="97" fill="#ff629f" />
        <g v-if="kind === 'city'">
          <g
            v-for="n in 15"
            :key="n"
            :transform="
              'translate(' + (n * 60 - 60) + ' ' + (85 + ((n * 83) % 176)) + ')'
            "
          >
            <rect
              width="60"
              height="360"
              fill="#191448"
              stroke="#9e4fff"
              stroke-width="4"
            />
            <path
              d="M11 17H48M11 31H48M11 45H48M14 65V165"
              :stroke="n % 2 ? '#29edfd' : '#ff50cc'"
              stroke-width="5"
            />
          </g>
        </g>
        <g v-else stroke="#38f5ff" stroke-width="2">
          <path d="M0 222H840V480H0Z" fill="#220e55" />
          <path
            v-for="n in 23"
            :key="n"
            :d="'M420 222L' + (n * 155 - 1450) + ' 480'"
          />
          <path v-for="n in 9" :key="n" :d="'M0 ' + (222 + n * n * 3) + 'h840'">
            <animateTransform
              attributeName="transform"
              type="translate"
              :values="'0 0;0 ' + (6 * n + 3)"
              dur="2s"
              repeatCount="indefinite"
            />
          </path>
        </g>
      </g>
    </g>
  </g>
</template>
