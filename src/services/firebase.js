import { rankEntry, legacyRankLimit } from "../games/fishing-frenzy/career.js";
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
  getDocs,
  startAfter,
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
    watchTop(id, receive, fail, count = 10, field = "best") {
      const top = query(
        collection(db, "leaderboards", id, "entries"),
        orderBy(field, "desc"),
        limit(count),
      );
      // Older public entries still carry their original rank until the next
      // trip. Compare them on today's scale without writing to other accounts.
      if (id === "fishing-frenzy" && field === "records.rarest.rank") {
        let version = 0;
        const stop = onSnapshot(
          top,
          async (snapshot) => {
            const current = ++version;
            const rows = new Map();
            function collect(page) {
              for (const doc of page.docs)
                if (!rows.has(doc.id))
                  rows.set(doc.id, { uid: doc.id, ...doc.data() });
            }
            collect(snapshot);
            try {
              let page = snapshot;
              while (page.size === count) {
                const last = page.docs.at(-1);
                const cursor =
                  last.get(field) >= legacyRankLimit ? legacyRankLimit : last;
                page = await getDocs(query(top, startAfter(cursor)));
                if (version !== current) return;
                collect(page);
              }
              receive(
                [...rows.values()]
                  .sort((a, b) => rankEntry(b) - rankEntry(a))
                  .slice(0, count),
              );
            } catch (error) {
              if (version === current) fail(error);
            }
          },
          fail,
        );
        return () => {
          version++;
          stop();
        };
      }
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
