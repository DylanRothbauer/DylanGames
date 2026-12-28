<script setup>
import { ref, watch } from "vue";
import { user, client } from "./services/scores.js";
import { developerUid } from "./services/roles.js";
import PlayerBadge from "./PlayerBadge.vue";
const props = defineProps({ uid: String, name: String, friend: Boolean });
const look = ref({}),
  admin = ref(undefined),
  pending = ref(false),
  failed = ref(false);
watch(
  [client, user, () => props.uid],
  ([api, account, uid], _, cleanup) => {
    look.value = {};
    admin.value = undefined;
    failed.value = false;
    if (!api || !uid) return;
    const off = api.badges.watchCard(uid, (data) => (look.value = data));
    const stop = api.badges.watchAdmin(uid, (value) => (admin.value = value));
    cleanup(() => {
      off();
      stop();
    });
  },
  { immediate: true },
);
async function toggle() {
  if (pending.value || admin.value == null) return;
  pending.value = true;
  failed.value = false;
  try {
    await client.value.badges.setAdmin(props.uid, !admin.value);
  } catch {
    failed.value = true;
  } finally {
    pending.value = false;
  }
}
</script>
<template>
  <PlayerBadge
    compact
    :player="name"
    :look="look"
    :role="uid === developerUid ? 'Developer' : admin ? 'Admin' : ''"
  />
  <button
    v-if="friend && user?.uid === developerUid"
    :disabled="pending || admin == null"
    @click="toggle"
  >
    {{
      admin === undefined
        ? "Checking Admin label..."
        : admin === null
          ? "Admin label unavailable"
          : admin
            ? "Remove Admin label"
            : "Give Admin label"
    }}
  </button>
  <small
    v-if="friend && user?.uid === developerUid && admin === null"
    role="alert"
    >Could not load the Admin label. Refresh to retry.</small
  >
  <small v-if="failed" role="alert"
    >Could not change the label. Please retry.</small
  >
</template>
