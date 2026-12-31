import { addFlight } from "../games/paper-flight/career.js";
import { addTrip } from "../games/fishing-frenzy/career.js";
import {
  increment,
  deleteField,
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

export function careerRef(db, uid, game = "paper-flight") {
  return doc(db, "users", uid, "statistics", game);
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
        let fishing;
        if (id === "fishing-frenzy") {
          const ref = careerRef(db, uid, id);
          const old = (await transaction.get(ref)).data();
          fishing = addTrip(old, previous, value, log, serverTimestamp());
          transaction.set(ref, fishing.career);
        }
        if (id === "paper-flight" && log) {
          const career = careerRef(db, uid);
          const totals = (await transaction.get(career)).data();
          transaction.set(
            career,
            addFlight(totals, previous, value, coins, log),
          );
        }
        if (id === "hoop-hustle" || id === "infinite-stairs") {
          const career = careerRef(db, uid, id);
          const old = (await transaction.get(career)).data() ?? {};
          const recent = old.recent ?? [];
          // Keep the last known score when upgrading from a client without history.
          if (previous && old.game !== plays) {
            recent.push({ game: plays, score: previous.latest });
          }
          const totals =
            id === "hoop-hustle"
              ? {
                  tracked: (old.tracked ?? 0) + 1,
                  points: (old.points ?? 0) + value,
                  swishes: (old.swishes ?? 0) + (log?.swishes ?? 0),
                  gold: (old.gold ?? 0) + coins,
                  record: Math.max(old.record ?? 0, log?.swishes ?? 0),
                }
              : {};
          transaction.set(career, {
            ...totals,
            game: plays + 1,
            recent: [...recent.slice(-9), { game: plays + 1, score: value }],
          });
        }
        if (id === "wicket-rush" && log) {
          const career = careerRef(db, uid, id);
          const old = (await transaction.get(career)).data() ?? {};
          transaction.set(career, {
            game: plays + 1,
            tracked: (old.tracked ?? 0) + 1,
            points: (old.points ?? 0) + value,
            shots: (old.shots ?? 0) + log.shots,
            streak: Math.max(old.streak ?? 0, log.shots - 1),
            recent: [
              ...(old.recent ?? []).slice(-9),
              { game: plays + 1, score: value },
            ],
          });
        }
        if (coins > 0)
          transaction.set(
            walletRef(db, uid),
            { balance: increment(coins), fishingItem: deleteField() },
            { merge: true },
          );
        const run = previous?.run;
        const corners = log?.corners ?? 0;
        const details =
          id === "infinite-stairs" && (log || run)
            ? {
                run: {
                  count: (run?.count ?? 0) + 1,
                  distance: (run?.distance ?? 0) + value,
                  boosts: (run?.boosts ?? 0) + corners,
                  record: Math.max(run?.record ?? 0, corners),
                  coins: (run?.coins ?? 0) + coins,
                },
              }
            : {};
        transaction.set(ref, {
          ...(fishing ? { records: fishing.records } : {}),
          ...details,
          ...(id === "hoop-hustle" ? { swishes: log?.swishes ?? 0 } : {}),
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
    const records = score.records;
    if (
      !ranked ||
      score.best > ranked.best ||
      records?.heaviest?.weight > (ranked.records?.heaviest?.weight ?? 0) ||
      records?.rarest?.rank > (ranked.records?.rarest?.rank ?? 0)
    )
      transaction.set(entry, {
        name,
        best: score.best,
        ...(records ? { records } : {}),
      });
  });
}
