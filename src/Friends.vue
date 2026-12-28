<script setup>
import CommunityBadge from "./CommunityBadge.vue";
import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  user,
  client,
  connections,
  playerName,
  friendsError,
  busy,
  configured,
  message,
  toggleAccount,
} from "./services/scores.js";

const route = useRoute(),
  router = useRouter();
const code = ref(""),
  input = ref(""),
  notice = ref(""),
  working = ref(false);
watch(
  () => route.params.code,
  (value) => (input.value = value || ""),
  { immediate: true },
);
watch(
  user,
  async (account) => {
    code.value = "";
    notice.value = "";
    if (!account) return;
    try {
      const result = await client.value.friends.code(
        account.uid,
        playerName(account),
      );
      if (account === user.value) code.value = result;
    } catch {
      notice.value = "Unable to load your code. Try refreshing the page.";
    }
  },
  { immediate: true },
);

const groups = computed(() => {
  const list = { Requests: [], "My friends": [], "Sent requests": [] };
  for (const row of connections.value) {
    const incoming = row.members[1] === user.value?.uid;
    const group = row.accepted
      ? "My friends"
      : incoming
        ? "Requests"
        : "Sent requests";
    list[group].push({
      ...row,
      incoming,
      uid: row.members[incoming ? 0 : 1],
      name: row.names[incoming ? 0 : 1],
    });
  }
  return list;
});
async function copy(link) {
  const text = link
    ? new URL(router.resolve("/friends/" + code.value).href, location.href).href
    : code.value;
  try {
    await navigator.clipboard.writeText(text);
    notice.value = link ? "Invite link copied." : "Code copied.";
  } catch {
    notice.value = "Copy this manually: " + text;
  }
}
async function act(action, row) {
  if (working.value) return;
  if (
    row?.accepted &&
    !window.confirm("Remove " + row.name + " from your friends?")
  )
    return;
  working.value = true;
  notice.value = "";
  try {
    const api = client.value.friends;
    if (action === "send") {
      const target = input.value.replace(/[\s-]/g, "").toUpperCase();
      if (!/^[A-Z2-9]{10}$/.test(target)) {
        notice.value = "Enter a 10-character friend code.";
        return;
      }
      if (connections.value.some((r) => r.codes.includes(target))) {
        notice.value =
          "Check your friends and pending requests. That code is already connected.";
        return;
      }
      await api.send(user.value.uid, code.value, target);
      notice.value = "Request sent.";
      input.value = "";
      if (route.params.code) router.replace("/friends");
    } else {
      await api[action](row.id);
      notice.value =
        action === "accept"
          ? "You and " + row.name + " are now friends."
          : row.accepted
            ? "Friend removed."
            : row.incoming
              ? "Request declined."
              : "Request canceled.";
    }
  } catch (error) {
    notice.value = error.code
      ? "Could not complete that action. Check the list and try again."
      : error.message;
  } finally {
    working.value = false;
  }
}
</script>

<template>
  <main class="friends">
    <RouterLink to="/">&larr; All games</RouterLink>
    <h1>Friends</h1>
    <section v-if="!user">
      <h2>{{ input ? "You have a friend invite" : "Play with friends" }}</h2>
      <p>Sign in to exchange friend codes and manage requests.</p>
      <button :disabled="busy || !configured" @click="toggleAccount">
        {{ busy ? "Connecting..." : "Sign in with Google" }}
      </button>
      <p v-if="message || !configured" role="alert">
        {{ message || "Sign-in is unavailable." }}
      </p>
    </section>
    <template v-else>
      <section class="invite">
        <h2>Your friend code</h2>
        <strong>{{ code || "Loading..." }}</strong>
        <div class="row">
          <button :disabled="!code" @click="copy(false)">Copy code</button>
          <button class="light" :disabled="!code" @click="copy(true)">
            Copy invite link
          </button>
        </div>
        <p>
          Share with someone you know. They’ll see you as
          {{ playerName(user) }}.
        </p>
      </section>
      <section>
        <form @submit.prevent="act('send')">
          <label for="friend">Add a friend</label>
          <div class="row">
            <input
              id="friend"
              placeholder="Friend code"
              autocomplete="off"
              maxlength="16"
              v-model="input"
              required
            />
            <button :disabled="!code || working">Send request</button>
          </div>
        </form>
        <p role="status" v-if="notice">{{ notice }}</p>
      </section>
      <p v-if="friendsError" role="alert">
        Could not load your friends. Refresh to try again.
      </p>
      <template v-for="(rows, title) in groups" :key="title">
        <section v-if="rows.length || title === 'My friends'">
          <h2>{{ title }} ({{ rows.length }})</h2>
          <p v-if="!rows.length">Accepted friends will appear here.</p>
          <div v-for="row in rows" :key="row.id" class="person row">
            <CommunityBadge
              v-if="row.accepted"
              :uid="row.uid"
              :name="row.name"
              friend
            /><b v-else>{{ row.name }}</b>
            <button
              v-if="!row.accepted && row.incoming"
              :disabled="working"
              @click="act('accept', row)"
            >
              Accept
            </button>
            <button
              class="light"
              :disabled="working"
              @click="act('remove', row)"
            >
              {{
                row.accepted ? "Remove" : row.incoming ? "Decline" : "Cancel"
              }}
            </button>
          </div>
        </section>
      </template>
    </template>
  </main>
</template>

<style scoped>
.friends {
  width: min(660px, 92%);
  margin: clamp(24px, 5vw, 56px) auto;
}
a {
  color: #205bbb;
  text-decoration: none;
  font-weight: 750;
}
h1 {
  font-size: clamp(34px, 6vw, 50px);
  letter-spacing: -0.05em;
  margin: 24px 0;
}
section {
  padding: clamp(16px, 4vw, 28px);
  background: white;
  border-radius: 22px;
  box-shadow: 0 4px #dce6f3;
  margin-bottom: 20px;
}
.invite {
  background: linear-gradient(120deg, #d7edff, #e1e7ff);
}
h2,
label {
  display: block;
  font-weight: 800;
  font-size: 20px;
  margin: 0 0 12px;
}
strong {
  display: block;
  letter-spacing: 0.12em;
  font: 800 clamp(21px, 5vw, 32px) monospace;
  margin-bottom: 16px;
}
.row {
  display: flex;
  align-items: center;
  gap: 9px;
  flex-wrap: wrap;
}
.person :deep(button),
button,
input {
  padding: 12px 16px;
  border: 0;
  font: 700 14px system-ui;
  border-radius: 14px;
}
.person :deep(button),
button {
  background: #205bbb;
  color: white;
  cursor: pointer;
}
.light {
  background: #f0f6ff;
  color: #205bbb;
}
button:hover {
  filter: brightness(0.94);
}
button:disabled {
  opacity: 0.6;
  cursor: default;
}
input {
  border: 1px solid #aac4dd;
  flex: 1;
  min-width: 130px;
  color: inherit;
}
.person {
  border-top: 1px solid #dae5f1;
  padding: 12px 0 0;
  margin-top: 12px;
}
.person :deep(.badge),
b {
  margin-right: auto;
  overflow-wrap: anywhere;
}
p {
  font-size: 14px;
  color: #475f77;
  line-height: 1.5;
  margin: 12px 0 0;
  overflow-wrap: anywhere;
}
</style>
