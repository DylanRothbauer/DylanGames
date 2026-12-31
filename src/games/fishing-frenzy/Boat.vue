<script setup>
import { useId } from "vue";
defineProps({ design: { type: String, default: "rowboat" } });
const id = useId();
const paint = (name) => "url(#" + id + name + ")";
const finishes = {
  wood: ["#ffbf67", "#cf6930", "#77372a"],
  pirate: ["#ad5340", "#632e34", "#341e33"],
  dragon: ["#6dffd3", "#0cb098", "#06546b"],
  glass: ["#ccffff", "#43c5fa", "#245197"],
  metal: ["#e0eaff", "#867bff", "#403393"],
  gold: ["#fff9ab", "#ffbd31", "#bf5418"],
  white: ["#fff", "#edfaff", "#8db5db"],
};
</script>
<template>
  <g
    stroke="#112c4b"
    stroke-width="2.6"
    stroke-linejoin="round"
    stroke-linecap="round"
  >
    <defs>
      <linearGradient
        v-for="(stops, name) in finishes"
        :key="name"
        :id="id + name"
        x2="0"
        y2="1"
      >
        <stop
          v-for="(color, i) in stops"
          :key="color"
          :offset="i / 2"
          :stop-color="color"
        />
      </linearGradient>
    </defs>
    <g v-if="design === 'ufo'">
      <ellipse cx="142" cy="137" rx="70" ry="17" fill="#28316b" />
      <ellipse cx="142" cy="145" rx="48" ry="6" fill="#67ffed" />
      <path d="M77 114C80 31 199 23 207 114Z" :fill="paint('glass')" />
      <path
        d="M95 93Q100 78 118 72M127 69L132 68"
        fill="none"
        stroke="white"
        stroke-width="6"
      />
      <ellipse cx="142" cy="115" rx="82" ry="14" :fill="paint('metal')" />
      <path
        d="M46 121L74 108Q142 126 210 108L238 121Q242 142 142 142T46 121Z"
        :fill="paint('metal')"
      />
      <path
        d="M49 121Q142 144 235 121"
        fill="none"
        stroke="#422577"
        stroke-width="9"
      />
      <ellipse
        v-for="n in 9"
        :key="n"
        :cx="32 + n * 22"
        :cy="133 - (n - 5) ** 2 * 0.69"
        rx="6"
        ry="4"
        fill="#7dfffa"
        stroke="#19bcca"
        stroke-width="1.5"
      />
    </g>
    <g v-else-if="design === 'speed' || design === 'yacht'">
      <g v-if="design === 'yacht'">
        <path d="M96 76V42L130 49L96 58" fill="#ff4551" />
        <path d="M55 119L73 93H82L88 71H115L149 118Z" :fill="paint('white')" />
        <path
          d="M79 71H116L129 85H92Z M67 96H123L137 110H61Z"
          :fill="paint('glass')"
        />
        <path d="M84 97V109M108 97L113 109M104 73L110 85" stroke="white" />
        <path d="M73 69H120M59 93H129" stroke-width="5" />
        <path d="M185 121V101L236 94V109M212 98V112" fill="none" />
      </g>
      <g v-else>
        <path d="M74 115L88 86L133 115Z" :fill="paint('glass')" />
        <path d="M81 86L128 111" stroke-width="5" />
        <path d="M67 115L52 106H33L39 140H63Z" fill="#28385c" />
        <path d="M39 115H52" stroke="#ff515a" stroke-width="5" />
        <path d="M32 128H22M48 147H29" stroke="#fff" stroke-width="4" />
      </g>
      <path d="M44 112Q145 125 247 98L201 151H69Z" :fill="paint('white')" />
      <path
        v-if="design === 'speed'"
        d="M48 119Q105 127 160 119L128 133L237 110L201 151H69Z"
        fill="#fa3736"
      />
      <path v-else d="M60 137L221 127L201 151H69Z" fill="#123968" />
      <path d="M70 146L206 143" stroke="#ffcc40" stroke-width="3" />
      <g v-if="design === 'yacht'"
        ><circle
          v-for="n in 6"
          :key="n"
          :cx="54 + n * 22"
          :cy="127 - n * 0.55"
          r="4"
          :fill="paint('glass')"
      /></g>
      <path
        v-else
        d="M91 141L153 138L209 124L147 132Z"
        fill="#ffdb52"
        stroke="none"
      />
    </g>
    <g v-else>
      <g v-if="design === 'pirate' || design === 'viking'">
        <path d="M95 122V39" stroke-width="7" />
        <path d="M95 39Q112 33 133 45L121 48L128 54L95 49Z" fill="#ff4440" />
        <path d="M41 116L95 48L144 115" fill="none" stroke-width="1.6" />
        <path
          d="M60 59H128Q115 78 130 106Q92 96 51 105Q68 80 60 59Z"
          :fill="design === 'pirate' ? '#242542' : '#fff1c4'"
        />
        <path
          v-if="design === 'viking'"
          d="M67 60Q73 79 61 102L74 100Q83 80 80 60H93Q94 84 89 100H102V60H115Q107 80 115 102L128 105Q116 79 127 60Z"
          fill="#ec4340"
          stroke="none"
        />
        <g v-else stroke="#fff7d9">
          <path d="M78 79L104 94M78 94L104 79" stroke-width="4" />
          <path d="M85 86C66 64 116 58 97 86V90H85Z" fill="#fff7d9" />
          <path
            d="M86 78L87 79M96 78L95 79"
            stroke="#241832"
            stroke-width="5"
          />
        </g>
        <path d="M54 58H133" stroke="#653c30" stroke-width="5" />
      </g>
      <g v-if="design === 'rowboat'">
        <path d="M48 109Q119 85 229 110L150 135Z" fill="#743628" />
        <path d="M74 101L93 121H119L99 98Z" :fill="paint('wood')" />
      </g>
      <path
        v-if="design === 'pirate'"
        d="M42 114V89H72L81 120Z"
        :fill="paint('pirate')"
      />
      <path
        d="M44 106Q133 128 237 105Q216 145 188 153H89Q62 143 44 106Z"
        :fill="
          paint(design === 'dragon' || design === 'pirate' ? design : 'wood')
        "
      />
      <path
        d="M61 125Q135 140 219 125M74 139Q134 151 206 139"
        fill="none"
        stroke="#351b38"
        opacity=".45"
      />
      <path
        d="M44 106Q133 128 237 105"
        fill="none"
        stroke="#ffca54"
        stroke-width="6"
      />
      <g v-if="design === 'pirate'">
        <path
          d="M38 89H75M45 101H69M81 146H193"
          stroke="#ffc452"
          stroke-width="4"
        />
        <circle
          v-for="n in 5"
          :key="n"
          :cx="54 + n * 28"
          :cy="132 - (n - 3) ** 2"
          r="7"
          fill="#19263f"
          stroke="#ffce66"
          stroke-width="3"
        />
      </g>
      <g v-else-if="design === 'viking' || design === 'dragon'">
        <path
          d="M63 117Q28 93 53 83Q69 81 60 96"
          fill="none"
          stroke-width="12"
        />
        <path
          d="M63 117Q28 93 53 83Q69 81 60 96"
          fill="none"
          stroke="#ffc447"
          stroke-width="7"
        />
        <g
          v-for="n in 5"
          :key="n"
          :transform="
            'translate(' + (55 + n * 27) + ' ' + (130 - (n - 3) ** 2) + ')'
          "
        >
          <circle r="12" :fill="paint('gold')" /><circle
            r="9"
            :fill="n % 2 ? '#e34239' : '#116c88'"
            stroke-width="1"
          />
          <circle r="4" fill="#ffdf71" stroke-width="1.5" />
        </g>
        <g transform="translate(9 26) scale(1 .82)"
          ><path
            d="M202 138Q216 114 206 91L197 77L215 83L226 71L224 89L245 96L241 107L226 105Q226 125 202 138Z"
            :fill="paint(design === 'dragon' ? 'dragon' : 'gold')" />
          <path d="M206 94L192 89L206 107L197 105L211 122Z" fill="#ff6631" />
          <circle cx="218" cy="94" r="3" fill="#fff6b1" />
          <path d="M237 98H238"
        /></g>
      </g>
      <g v-else>
        <path d="M121 104L68 144" stroke-width="10" />
        <path d="M121 104L68 144" stroke="#ffc568" stroke-width="5" />
        <path d="M91 132L75 132L50 147L61 161L86 143Z" :fill="paint('wood')" />
        <circle cx="103" cy="117" r="5" fill="#dfebf4" />
      </g>
    </g>
  </g>
</template>
