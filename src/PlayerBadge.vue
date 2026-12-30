<script setup>
import Portrait from "./Portrait.vue";
import { computed, ref, watch } from "vue";
import { profile } from "./profile.js";
import { user, myAdmin, inventory, playerName } from "./services/scores.js";
const props = defineProps({
  player: String,
  look: Object,
  role: String,
  preview: Object,
  compact: Boolean,
});
const name = computed(() => props.player ?? playerName(user.value));
const photoFailed = ref(false);

function selected(slot) {
  const id =
    props.preview?.slot === slot
      ? props.preview.id
      : (props.player != null ? props.look : inventory.profile)?.[slot];
  return profile.items.find((i) => i.slot === slot && i.id === id);
}
const color = computed(() => selected("color")?.value);
const gradient = computed(() => color.value?.startsWith("linear-gradient"));
const avatar = computed(() => selected("avatar"));
const photo = computed(() => {
  if (props.player == null)
    return !avatar.value || avatar.value.id === "google"
      ? user.value?.photoURL
      : null;
  const url = props.look?.photoURL;
  return avatar.value?.id === "google" &&
    /^https:\/\/lh[0-9]+\.googleusercontent\.com\//.test(url)
    ? url
    : null;
});
watch(photo, () => (photoFailed.value = false));
import { developerUid } from "./services/roles.js";
const label = computed(() =>
  props.player != null
    ? props.role
    : user.value?.uid === developerUid
      ? "Developer"
      : myAdmin.value
        ? "Admin"
        : "",
);
</script>
<template>
  <div class="badge" :class="{ compact }">
    <div
      class="ring"
      :style="{ '--rim': selected('border')?.value }"
      :class="[selected('border')?.id, { spin: selected('border') }]"
    >
      <div class="portrait">
        <Portrait
          v-if="avatar && !['initials', 'google'].includes(avatar.id)"
          :kind="avatar.id"
        />
        <img
          v-else-if="photo && !photoFailed"
          :src="photo"
          alt=""
          referrerpolicy="no-referrer"
          @error="photoFailed = true"
        />
        <span v-else>{{
          name
            .split(" ")
            .map((part) => Array.from(part)[0])
            .join("")
            .toUpperCase()
        }}</span>
      </div>
    </div>
    <div>
      <strong
        :class="{ gradient }"
        :style="gradient ? { '--ink': color } : { color }"
        >{{ name }}</strong
      >
      <span v-if="label" class="role" :class="{ dev: label === 'Developer' }">{{
        label
      }}</span>
      <small v-if="selected('title')">{{ selected("title").title }}</small>
    </div>
  </div>
</template>
<style scoped>
.role {
  display: inline-block;
  margin-top: 4px;
  border-radius: 6px;
  background: #155c51;
  color: white;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.03em;
  padding: 3px 7px;
}
.role.dev {
  background: #bc1829;
}
.badge {
  display: flex;
  align-items: center;
  gap: 16px;
  color: #183656;
  font-size: clamp(19px, 4vw, 28px);
  max-width: 100%;
  overflow-wrap: anywhere;
  line-height: 1.2;
}
strong,
small {
  display: block;
}
small {
  font-size: 0.58em;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: #4b6283;
  margin-top: 4px;
}
.ring {
  width: 3.4em;
  aspect-ratio: 1;
  border-radius: 50%;
  position: relative;
  flex: none;
  display: grid;
  place-items: center;
}
.ring:before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: conic-gradient(var(--rim, #d4e2f4, #d4e2f4));
}
.spin:before {
  animation: orbit 3s linear infinite;
}

.gradient {
  background: var(--ink);
  background-clip: text;
  color: transparent;
  width: fit-content;
}
@media (forced-colors: active) {
  .gradient {
    color: CanvasText;
  }
}
.racerband:before,
.candy:before {
  background: repeating-conic-gradient(var(--rim));
  animation-duration: 12s;
}
.candy:before {
  animation-direction: reverse;
  animation-duration: 18s;
}
.pulse:before {
  animation:
    orbit 4s linear infinite,
    glow 1.8s ease-in-out infinite alternate;
}
@keyframes glow {
  from {
    box-shadow: 0 0 0 #4085ff00;
  }
  to {
    box-shadow: 0 0 0.48em #386cffae;
  }
}
.bloom:before {
  animation-direction: reverse;
  animation-duration: 6s;
}
.bloom:after,
.regalia:after {
  content: "";
  position: absolute;
  inset: -3%;
  border-radius: 50%;
  background:
    radial-gradient(
      circle at 50% 6%,
      #fffccc 0 3%,
      #d08811 3.3% 4%,
      transparent 4.5%
    ),
    radial-gradient(
      circle at 50% 94%,
      #fffccc 0 3%,
      #d08811 3.3% 4%,
      transparent 4.5%
    );
  animation: orbit 6s linear infinite;
}
.bloom:after {
  background:
    radial-gradient(
      ellipse at 50% 6%,
      #fff6f8 0 3%,
      #df3073 4%,
      transparent 5%
    ),
    radial-gradient(
      ellipse at 6% 50%,
      #ffecfc 0 3%,
      #df3073 4%,
      transparent 5%
    ),
    radial-gradient(ellipse at 50% 94%, white 0 3%, #df3073 4%, transparent 5%);
}
.regalia:before {
  animation-direction: reverse;
  animation-duration: 7s;
}
.eclipse:before {
  animation-duration: 4s;
  box-shadow: 0 0 0.2em #f89648;
}
@keyframes orbit {
  to {
    transform: rotate(1turn);
  }
}
@media (prefers-reduced-motion: reduce) {
  .ring.spin:before,
  .ring.spin:after {
    animation: none;
  }
}
.portrait {
  position: absolute;
  inset: 7%;
  border: 2px solid white;
  border-radius: 50%;
  overflow: hidden;
  display: grid;
  place-items: center;
  background: #e5efff;
  font-weight: 900;
}
img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.compact {
  font-size: 15px;
  gap: 9px;
}
.compact small {
  font-size: 10px;
}
</style>
