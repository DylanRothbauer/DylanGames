import {
  doc,
  onSnapshot,
  setDoc,
  deleteDoc,
  runTransaction,
} from "firebase/firestore";

const slots = ["avatar", "title", "border", "color"];
export function playerCard(selection, photoURL) {
  const look = Object.fromEntries(
    slots.map((key) => [key, selection[key] ?? null]),
  );
  if (look.avatar === "google" && photoURL) look.photoURL = photoURL;
  return look;
}
export function badgeApi(db) {
  const admin = (uid) => doc(db, "adminLabels", uid);
  const card = (uid) => doc(db, "playerCards", uid);
  return {
    watchCard(uid, receive) {
      return onSnapshot(
        card(uid),
        (snap) => receive(snap.data() ?? {}),
        () => receive({}),
      );
    },
    watchAdmin(uid, receive) {
      return onSnapshot(
        admin(uid),
        (snap) => receive(snap.exists()),
        () => receive(null),
      );
    },
    setAdmin(uid, enabled) {
      return enabled
        ? setDoc(admin(uid), { admin: true })
        : deleteDoc(admin(uid));
    },
    // Backfill returning players and skip writes when their equipped look is unchanged.
    sync(uid, selection, photoURL) {
      return runTransaction(db, async (tx) => {
        const current = (await tx.get(card(uid))).data();
        const look = playerCard(selection, photoURL);
        if (
          [...slots, "photoURL"].some(
            (key) => (current?.[key] ?? null) !== (look[key] ?? null),
          )
        )
          tx.set(card(uid), look);
      });
    },
  };
}
