import { doc, runTransaction, onSnapshot, updateDoc } from "firebase/firestore";
import { playerCard } from "./badges.js";
import { walletRef } from "./playerData.js";

export function inventoryRef(db, uid, game) {
  return doc(db, "users", uid, "cosmetics", game);
}

export function shopApi(db) {
  return {
    watch(uid, game, receive, fail) {
      return onSnapshot(
        inventoryRef(db, uid, game),
        (snapshot) => receive(snapshot.data() ?? { owned: [], equipped: null }),
        fail,
      );
    },
    buy(uid, game, item) {
      return runTransaction(db, async (tx) => {
        const ref = inventoryRef(db, uid, game);
        const current = (await tx.get(ref)).data() ?? {};
        const owned = current.owned ?? [];
        if (owned.includes(item.id)) return;
        const wallet = walletRef(db, uid);
        const balance = (await tx.get(wallet)).data()?.balance ?? 0;
        if (balance < item.price) throw new Error("Insufficient gold");
        if (game === "profile" && item.slot === "avatar")
          tx.set(
            doc(db, "playerCards", uid),
            playerCard({ ...current, avatar: item.id }),
          );
        tx.set(wallet, {
          balance: balance - item.price,
          ...(game === "fishing-frenzy" ? { fishingItem: item.id } : {}),
        });
        tx.set(
          ref,
          { owned: [...owned, item.id], [item.slot ?? "equipped"]: item.id },
          { merge: true },
        );
      });
    },
    equip(uid, game, id, slot = "equipped", photoURL) {
      if (game === "profile")
        return runTransaction(db, async (tx) => {
          const ref = inventoryRef(db, uid, game);
          const current = (await tx.get(ref)).data() ?? { owned: [] };
          const next = { ...current, [slot]: id };
          tx.set(ref, next);
          // Switching to another picture also removes the shared URL in this commit.
          if (slot === "avatar")
            tx.set(doc(db, "playerCards", uid), playerCard(next, photoURL));
        });
      return updateDoc(inventoryRef(db, uid, game), { [slot]: id });
    },
  };
}
