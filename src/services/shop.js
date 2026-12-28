import { doc, runTransaction, onSnapshot, updateDoc } from "firebase/firestore";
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
        const owned = (await tx.get(ref)).data()?.owned ?? [];
        if (owned.includes(item.id)) return;
        const wallet = walletRef(db, uid);
        const balance = (await tx.get(wallet)).data()?.balance ?? 0;
        if (balance < item.price) throw new Error("Insufficient gold");
        tx.update(wallet, { balance: balance - item.price });
        tx.set(ref, { owned: [...owned, item.id], equipped: item.id });
      });
    },
    equip(uid, game, id) {
      return updateDoc(inventoryRef(db, uid, game), { equipped: id });
    },
  };
}
