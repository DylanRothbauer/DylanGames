import { addFlight } from "../games/paper-flight/career.js";
import {
  increment,
  getDocFromServer,
  setDoc,
  doc,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";

export function ensureProfile(db, { uid, displayName }) {
  const ref = doc(db, "users", uid);
  return runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(ref);
    if (!snapshot.exists()) {
      transaction.set(ref, {
        displayName: (displayName || "Player").slice(0, 100),
        createdAt: serverTimestamp(),
      });
    }
  });
}

export function scoreRef(db, uid, id) {
  return doc(db, "users", uid, "games", id);
}

export function walletRef(db, uid) {
  return doc(db, "users", uid, "wallet", "gold");
}

export function careerRef(db, uid) {
  return doc(db, "users", uid, "statistics", "paper-flight");
}
export async function saveScore(db, uid, id, value, coins = 0, log) {
  const ref = scoreRef(db, uid, id);
  for (let attempt = 0; ; attempt++) {
    let plays;
    try {
      return await runTransaction(db, async (transaction) => {
        const previous = (await transaction.get(ref)).data();
        plays = previous?.plays ?? 0;
        const best = Math.max(previous?.best ?? 0, value);
        if (id === "paper-flight" && log) {
          const career = careerRef(db, uid);
          const totals = (await transaction.get(career)).data();
          transaction.set(
            career,
            addFlight(totals, previous, value, coins, log),
          );
        }
        if (coins > 0)
          transaction.set(
            walletRef(db, uid),
            { balance: increment(coins) },
            { merge: true },
          );
        transaction.set(ref, {
          best,
          latest: value,
          plays: plays + 1,
          lastPlayed: serverTimestamp(),
        });
      });
    } catch (error) {
      // Rules can reject a stale count before Firestore reports a write conflict.
      if (
        attempt >= 2 ||
        error.code !== "permission-denied" ||
        plays === undefined
      )
        throw error;
      const current = (await getDocFromServer(ref)).data();
      if (!current || current.plays <= plays) throw error;
    }
  }
}

export function choiceRef(db, uid) {
  return doc(db, "users", uid, "settings", "leaderboard");
}

export function setChoice(db, uid, enabled) {
  return setDoc(choiceRef(db, uid), { enabled });
}

// Read the private best and consent together. Never turn a sync into another play.
export function syncBest(db, uid, id, name) {
  return runTransaction(db, async (transaction) => {
    const choice = await transaction.get(choiceRef(db, uid));
    if (!choice.data()?.enabled) return;
    const score = (await transaction.get(scoreRef(db, uid, id))).data();
    if (!score) return;
    const entry = doc(db, "leaderboards", id, "entries", uid);
    const ranked = (await transaction.get(entry)).data();
    if (!ranked || score.best > ranked.best)
      transaction.set(entry, { name, best: score.best });
  });
}
