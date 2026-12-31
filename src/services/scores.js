import { profile } from "../profile.js";
import { games } from "../games/index.js";
import { computed, reactive, ref, shallowRef } from "vue";

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

export const configured = [
  config.apiKey,
  config.authDomain,
  config.projectId,
  config.appId,
].every(Boolean);
export const user = shallowRef(null);
export const myAdmin = ref(false);
export const inventoryErrors = reactive({});
export const inventory = reactive({});
export const connections = ref([]);
export const friendsError = ref(false);
export const busy = ref(configured);
export const message = ref("");
export const competing = ref(false);
export function playerName(account) {
  const parts = account?.displayName?.trim().split(/\s+/);
  if (!parts?.[0] || parts[0].includes("@")) return "Player";
  return (
    parts[0].slice(0, 40) +
    (parts.length > 1
      ? " " + Array.from(parts.at(-1))[0].toUpperCase() + "."
      : "")
  );
}
export const stats = reactive({});
export const xpPerGame = 10;
export const xp = computed(() =>
  Object.values(stats).reduce(
    (sum, score) => sum + (score?.plays ?? 0) * xpPerGame,
    0,
  ),
);
export const level = computed(() => 1 + Math.floor(xp.value / 100));
export const reward = ref("");
let rewardTimer;
const guestGold = ref(0);
const accountGold = ref(null);
try {
  guestGold.value = Number(localStorage.getItem("guestGold")) || 0;
} catch {}
export const gold = computed(() =>
  user.value ? accountGold.value : guestGold.value,
);
const local = reactive(new Map());
export const client = shallowRef(null);
let unsubscribe;
export const rankingError = ref("");
export const changingChoice = ref(false);

export function syncRanking(id) {
  const account = user.value;
  if (!account || !competing.value) return;
  rankingError.value = "";
  return client.value
    .syncBest(account.uid, id, playerName(account))
    .catch(() => {
      if (user.value === account && competing.value)
        rankingError.value =
          "Could not refresh the leaderboard. Please try again.";
    });
}

export async function setCompeting(enabled) {
  const account = user.value;
  if (!account || changingChoice.value) return;
  changingChoice.value = true;
  rankingError.value = "";
  try {
    await client.value.setChoice(account.uid, enabled);
  } catch {
    if (user.value === account)
      rankingError.value = "Could not save your leaderboard preference.";
  } finally {
    if (user.value === account) changingChoice.value = false;
  }
}

if (configured) {
  import("./firebase.js")
    .then(({ connect }) => {
      client.value = connect(config, (account) => {
        unsubscribe?.();
        for (const id of Object.keys(stats)) delete stats[id];
        for (const id of Object.keys(inventory)) delete inventory[id];
        for (const id of Object.keys(inventoryErrors))
          delete inventoryErrors[id];
        competing.value = false;
        changingChoice.value = false;
        rankingError.value = "";
        accountGold.value = null;
        connections.value = [];
        friendsError.value = false;
        myAdmin.value = false;
        user.value = account;
        busy.value = false;
        message.value = "";
        if (account) {
          client.value.ensureProfile(account).catch(() => {
            if (user.value?.uid === account.uid)
              message.value =
                "Could not set up your player profile. Check Firestore access.";
          });
          const stopAdmin = client.value.badges.watchAdmin(
            account.uid,
            (value) => {
              if (user.value === account) myAdmin.value = value === true;
            },
          );
          const stopFriends = client.value.friends.watch(
            account.uid,
            (rows) => {
              if (user.value === account) connections.value = rows;
            },
            () => {
              if (user.value === account) friendsError.value = true;
            },
          );
          const stopShop = [...games, profile]
            .filter((g) => g.items?.length)
            .map((game) =>
              client.value.shop.watch(
                account.uid,
                game.id,
                (data) => {
                  if (user.value !== account) return;
                  inventory[game.id] = data;
                  if (game === profile)
                    client.value.badges
                      .sync(account.uid, data, account.photoURL)
                      .catch(() => {
                        if (user.value === account)
                          message.value =
                            "Your profile appearance could not sync to friends and leaderboards.";
                      });
                },
                (error) => {
                  if (user.value === account) {
                    delete inventory[game.id];
                    inventoryErrors[game.id] =
                      error?.code === "permission-denied"
                        ? "Access to your " +
                          game.title +
                          " collection was denied. Refresh to retry."
                        : "Could not load your " +
                          game.title +
                          " collection. Check your connection and refresh.";
                  }
                },
              ),
            );
          const stopGold = client.value.watchGold(
            account.uid,
            (balance) => {
              if (user.value === account) accountGold.value = balance;
            },
            () => {
              if (user.value === account)
                message.value = "Could not load your gold balance.";
            },
          );
          const stopChoice = client.value.watchChoice(
            account.uid,
            (enabled) => {
              if (user.value !== account) return;
              competing.value = enabled;
              if (enabled)
                for (const id of Object.keys(stats))
                  if (stats[id]) syncRanking(id);
            },
            () => {
              if (user.value === account)
                rankingError.value =
                  "Could not load your leaderboard preference.";
            },
          );
          const stopScores = client.value.watchScores(
            account.uid,
            (id, data) => {
              if (user.value !== account) return;
              const previous = stats[id]?.best;
              stats[id] = data;
              if (data && (data.best !== previous || id === "fishing-frenzy"))
                syncRanking(id);
            },
            () => {
              message.value =
                "Could not load your cloud scores. Check your connection and Firestore setup.";
            },
          );
          unsubscribe = () => {
            stopAdmin();
            stopFriends();
            stopShop.forEach((stop) => stop());
            stopGold();
            stopChoice();
            stopScores();
          };
        }
      });
    })
    .catch(() => {
      busy.value = false;
      message.value =
        "Firebase could not start. You can still play as a guest.";
    });
}

export async function toggleAccount() {
  if (busy.value || !client.value) return;
  busy.value = true;
  message.value = "";
  try {
    if (user.value) await client.value.logout();
    else await client.value.login();
  } catch (error) {
    if (error.code !== "auth/popup-closed-by-user") {
      const errors = {
        "auth/popup-blocked": "Allow pop-ups for this site to sign in.",
        "auth/configuration-not-found":
          "Firebase Authentication is not set up yet. You can still play as a guest.",
        "auth/operation-not-allowed":
          "Google sign-in is disabled in Firebase Authentication.",
        "auth/unauthorized-domain":
          "Add " +
          location.hostname +
          " to the authorized domains in Firebase Authentication.",
      };
      message.value =
        errors[error.code] ??
        "Account action failed. Please try again. " + (error.code || "");
    }
  } finally {
    busy.value = false;
  }
}

function key(id) {
  if (user.value) return "player:" + user.value.uid + ":" + id;
  return id === "paper-flight" ? "paperFlightBest" : "games:" + id + ":best";
}

export function readBest(id) {
  const storageKey = key(id);
  let best = Math.max(local.get(storageKey) ?? 0, stats[id]?.best ?? 0);
  try {
    const saved = Number(localStorage.getItem(storageKey));
    if (Number.isFinite(saved)) best = Math.max(best, saved);
  } catch {
    // Keep an in-memory best when storage is unavailable.
  }
  return best;
}

export function recordScore(id, value, coins = 0, log) {
  const storageKey = key(id);
  const best = Math.max(readBest(id), value);
  local.set(storageKey, best);
  try {
    localStorage.setItem(storageKey, String(best));
  } catch {
    // In-memory score remains available.
  }
  const uid = user.value?.uid;
  if (!uid && coins > 0) {
    guestGold.value += coins;
    try {
      localStorage.setItem("guestGold", String(guestGold.value));
    } catch {}
  }
  if (uid && !games.find((game) => game.id === id)?.localOnly) {
    client.value
      .save(uid, id, value, coins, log)
      .then(() => {
        if (user.value?.uid !== uid) return;
        reward.value = "+" + xpPerGame + " XP";
        clearTimeout(rewardTimer);
        rewardTimer = setTimeout(() => {
          reward.value = "";
        }, 2300);
      })
      .catch(() => {
        if (user.value?.uid === uid)
          message.value =
            id === "fishing-frenzy"
              ? "Fishing Frenzy could not sync. Your best is saved on this device."
              : id === "hoop-hustle"
                ? "Hoop Hustle could not sync. Your best is on this device. Gold and XP were not saved."
                : id === "infinite-stairs"
                  ? "Infinite Stairs could not sync. Your best is on this device. Gold and XP were not saved."
                  : id === "wicket-rush"
                    ? "Wicket Rush could not sync. Your best is saved on this device."
                    : "Flight could not sync. Your best is on this device, but gold could not be credited.";
      });
  }
  return best;
}
