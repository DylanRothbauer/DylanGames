import {
  collection,
  doc,
  getDoc,
  getDocsFromServer,
  documentId,
  limit,
  deleteDoc,
  onSnapshot,
  query,
  runTransaction,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";

const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function newCode() {
  return Array.from(
    crypto.getRandomValues(new Uint8Array(10)),
    (n) => alphabet[n % 32],
  ).join("");
}
export function friendApi(db) {
  const card = (code) => doc(db, "friendCodes", code);
  const edge = (id) => doc(db, "friendships", id);
  return {
    async topRecord(game, ids) {
      return (await this.records(game, ids))[0];
    },
    async records(game, ids) {
      // Read only published scores, in batches matching the public query limit.
      const batches = [];
      for (let i = 0; i < ids.length; i += 10) {
        batches.push(
          getDocsFromServer(
            query(
              collection(db, "leaderboards", game, "entries"),
              where(documentId(), "in", ids.slice(i, i + 10)),
              limit(10),
            ),
          ),
        );
      }
      const pages = await Promise.all(batches);
      return pages
        .flatMap((page) => page.docs.map((d) => ({ uid: d.id, ...d.data() })))
        .sort((a, b) => b.best - a.best);
    },
    async code(uid, name) {
      const ref = doc(db, "users", uid, "settings", "friendCode");
      return runTransaction(db, async (tx) => {
        const existing = (await tx.get(ref)).data();
        if (existing) return existing.code;
        const code = newCode();
        tx.set(ref, { code });
        tx.set(card(code), { uid, name });
        return code;
      });
    },
    watch(uid, receive, fail) {
      const mine = query(
        collection(db, "friendships"),
        where("members", "array-contains", uid),
      );
      return onSnapshot(
        mine,
        { includeMetadataChanges: true },
        (s) => {
          if (!s.metadata.fromCache)
            receive(s.docs.map((d) => ({ id: d.id, ...d.data() })));
        },
        fail,
      );
    },
    async send(uid, ownCode, code) {
      const target = (await getDoc(card(code))).data();
      if (!target) throw new Error("No player found. Check the friend code.");
      if (target.uid === uid) throw new Error("That is your own friend code.");
      const own = (await getDoc(card(ownCode))).data();
      const members = [uid, target.uid];
      await setDoc(edge([...members].sort().join("~")), {
        members,
        names: [own.name, target.name],
        codes: [ownCode, code],
        accepted: false,
      });
    },
    accept: (id) => updateDoc(edge(id), { accepted: true }),
    remove: (id) => deleteDoc(edge(id)),
  };
}
