<script setup>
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
watch(user, () => (photoFailed.value = false));
function selected(slot) {
  const id =
    props.preview?.slot === slot
      ? props.preview.id
      : (props.player != null ? props.look : inventory.profile)?.[slot];
  return profile.items.find((i) => i.slot === slot && i.id === id);
}
const avatar = computed(() => selected("avatar"));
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
      :class="{ spin: selected('border') }"
    >
      <div class="portrait" :style="{ background: avatar?.background }">
        <span v-if="avatar?.value">{{ avatar.value }}</span>
        <img
          v-else-if="
            player == null && !avatar && user?.photoURL && !photoFailed
          "
          :src="user.photoURL"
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
      <strong :style="{ color: selected('color')?.value }">{{ name }}</strong>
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
@keyframes orbit {
  to {
    transform: rotate(1turn);
  }
}
@media (prefers-reduced-motion: reduce) {
  .spin:before {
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
