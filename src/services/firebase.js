import { badgeApi } from "./badges.js";
import { shopApi } from "./shop.js";
import { friendApi } from "./friends.js";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import {
  getFirestore,
  onSnapshot,
  query,
  collection,
  orderBy,
  limit,
} from "firebase/firestore";
import {
  careerRef,
  walletRef,
  ensureProfile,
  scoreRef,
  saveScore,
  choiceRef,
  setChoice,
  syncBest,
} from "./playerData.js";
import { rankedGames as games } from "../games/index.js";

export function connect(config, changed) {
  const app = initializeApp(config);
  if (import.meta.env.PROD && config.measurementId) {
    import("firebase/analytics")
      .then(async ({ getAnalytics, isSupported }) => {
        if (await isSupported()) getAnalytics(app);
      })
      .catch(() => console.warn("Firebase Analytics unavailable."));
  }
  const auth = getAuth(app);
  const db = getFirestore(app);
  onAuthStateChanged(auth, changed);
  return {
    badges: badgeApi(db),
    friends: friendApi(db),
    shop: shopApi(db),
    ensureProfile: (account) => ensureProfile(db, account),
    login: () => signInWithPopup(auth, new GoogleAuthProvider()),
    logout: () => signOut(auth),
    watchTop(id, receive, fail, count = 10) {
      const top = query(
        collection(db, "leaderboards", id, "entries"),
        orderBy("best", "desc"),
        limit(count),
      );
      return onSnapshot(
        top,
        (snapshot) =>
          receive(snapshot.docs.map((d) => ({ uid: d.id, ...d.data() }))),
        fail,
      );
    },
    watchScores(uid, receive, fail) {
      const listeners = games.map(({ id }) =>
        onSnapshot(
          scoreRef(db, uid, id),
          (snapshot) => receive(id, snapshot.data()),
          fail,
        ),
      );
      return () => listeners.forEach((stop) => stop());
    },
    watchChoice: (uid, receive, fail) =>
      onSnapshot(
        choiceRef(db, uid),
        { includeMetadataChanges: true },
        (snapshot) => {
          if (!snapshot.metadata.hasPendingWrites)
            receive(snapshot.data()?.enabled === true);
        },
        fail,
      ),
    setChoice: (uid, enabled) => setChoice(db, uid, enabled),
    syncBest: (uid, id, name) => syncBest(db, uid, id, name),
    watchGold: (uid, receive, fail) =>
      onSnapshot(
        walletRef(db, uid),
        (snapshot) => receive(snapshot.data()?.balance ?? 0),
        fail,
      ),
    watchCareer: (uid, receive, fail, game) =>
      onSnapshot(
        careerRef(db, uid, game),
        (snap) => receive(snap.data() ?? {}),
        fail,
      ),
    save: (uid, id, value, coins, log) =>
      saveScore(db, uid, id, value, coins, log),
  };
}
