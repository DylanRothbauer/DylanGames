import { shopApi, inventoryRef } from "../src/services/shop.js";
import { sunset, planes } from "../src/games/paper-flight/plane.js";
import { friendApi } from "../src/services/friends.js";
import assert from "node:assert/strict";
import { initializeApp } from "firebase/app";
import {
  collection,
  query,
  orderBy,
  limit,
  getDocsFromServer,
  connectFirestoreEmulator,
  doc,
  getDocFromServer,
  getFirestore,
  terminate,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";
import {
  walletRef,
  ensureProfile,
  syncBest,
  setChoice,
  choiceRef,
  scoreRef,
  saveScore,
} from "../src/services/playerData.js";

const [host, port] = process.env.FIRESTORE_EMULATOR_HOST.split(":");
const clients = ["alice", "bob", "guest"].map((name) => {
  const db = getFirestore(
    initializeApp({ projectId: "demo-dylangames" }, name),
  );
  connectFirestoreEmulator(
    db,
    host,
    Number(port),
    name === "guest" ? {} : { mockUserToken: { sub: name } },
  );
  return db;
});
const [alice, bob, guest] = clients;
const game = "paper-flight";
const denied = (promise) =>
  assert.rejects(promise, { code: "permission-denied" });
try {
  const a = friendApi(alice),
    b = friendApi(bob);
  const ac = await a.code("alice", "Alice C."),
    bc = await b.code("bob", "Bob D.");
  assert.equal(await a.code("alice", "Alice C."), ac);
  await denied(getDocFromServer(doc(guest, "friendCodes", ac)));
  await denied(getDocsFromServer(collection(alice, "friendCodes")));
  await assert.rejects(a.send("alice", ac, ac), /own friend/);
  await a.send("alice", ac, bc);
  const readMine = (api) =>
    new Promise((resolve, reject) => {
      const stop = api.watch(
        "bob",
        (rows) => {
          stop();
          resolve(rows);
        },
        reject,
      );
    });
  const [pending] = await readMine(b);
  assert.equal(pending.accepted, false);
  await denied(a.accept(pending.id));
  await denied(b.send("bob", bc, ac));
  await denied(friendApi(guest).remove(pending.id));
  await b.accept(pending.id);
  assert.equal((await readMine(b))[0].accepted, true);
  await a.remove(pending.id);
  await b.send("bob", bc, ac);
  await a.remove(pending.id);
  assert.equal((await readMine(b)).length, 0);
  console.log("Friend codes, requests, privacy, acceptance and removal passed");
  await ensureProfile(alice, { uid: "alice", displayName: "Alice" });
  await ensureProfile(alice, { uid: "alice", displayName: "Alice" });
  const profile = await getDocFromServer(doc(alice, "users", "alice"));
  assert.equal(profile.data().displayName, "Alice");
  assert.ok(profile.data().createdAt);
  await saveScore(alice, "alice", game, 75);
  await Promise.all([42, 90].map((n) => saveScore(alice, "alice", game, n)));
  await saveScore(alice, "alice", game, 20);
  const ref = scoreRef(alice, "alice", game);
  const score = (await getDocFromServer(ref)).data();
  assert.equal(score.plays, 4);
  assert.equal(score.best, 90);
  assert.equal(score.latest, 20);
  await denied(
    setDoc(ref, {
      best: 100,
      latest: 20,
      plays: 5,
      lastPlayed: serverTimestamp(),
    }),
  );
  for (const other of [bob, guest]) {
    await denied(getDocFromServer(doc(other, "users", "alice")));
    await denied(getDocFromServer(scoreRef(other, "alice", game)));
    await denied(
      setDoc(scoreRef(other, "alice", game), {
        best: 100,
        latest: 100,
        plays: 5,
        lastPlayed: serverTimestamp(),
      }),
    );
  }
  const board = collection(guest, "leaderboards", game, "entries");
  assert.equal((await getDocsFromServer(query(board, limit(10)))).size, 0);
  const sync = () => syncBest(alice, "alice", game, "Alice C.");
  await sync();
  assert.equal((await getDocsFromServer(query(board, limit(10)))).size, 0);
  await denied(setChoice(bob, "alice", true));
  await setChoice(alice, "alice", true);
  await saveScore(alice, "alice", game, 778.2);
  await sync();
  await setChoice(alice, "alice", false);
  await saveScore(alice, "alice", game, 900.8);
  await saveScore(alice, "alice", game, 15);
  await sync();
  assert.equal(
    (await getDocsFromServer(query(board, limit(10)))).docs[0].data().best,
    778.2,
  );
  await setChoice(alice, "alice", true);
  assert.equal(
    (await getDocFromServer(choiceRef(alice, "alice"))).data().enabled,
    true,
  );
  await sync();
  await sync();
  assert.equal((await getDocFromServer(ref)).data().plays, 7);
  const top = await getDocsFromServer(
    query(board, orderBy("best", "desc"), limit(10)),
  );
  assert.deepEqual(
    top.docs.map((d) => d.data()),
    [{ best: 900.8, name: "Alice C." }],
  );
  assert.equal(
    (
      await b.topRecord(game, [
        ...Array.from({ length: 12 }, (_, i) => "other" + i),
        "alice",
      ])
    ).best,
    900.8,
  );
  assert.equal(await b.topRecord(game, ["other"]), undefined);
  await denied(getDocsFromServer(query(board, limit(11))));
  await denied(
    setDoc(doc(alice, "leaderboards", game, "entries", "alice"), { best: 999 }),
  );
  await denied(
    setDoc(doc(bob, "leaderboards", game, "entries", "alice"), { best: 90 }),
  );
  await saveScore(alice, "alice", game, 50, 3);
  await saveScore(alice, "alice", game, 15, 1);
  assert.equal(
    (await getDocFromServer(walletRef(alice, "alice"))).data().balance,
    4,
  );
  await denied(setDoc(walletRef(alice, "alice"), { balance: 100 }));
  await denied(getDocFromServer(walletRef(bob, "alice")));
  const shop = shopApi(alice),
    items = inventoryRef(alice, "alice", game);
  await assert.rejects(shop.buy("alice", game, sunset), /Insufficient/);
  await denied(setDoc(items, { owned: ["sunset"], equipped: "sunset" }));
  await saveScore(alice, "alice", game, 40, 4);
  await denied(shop.buy("alice", game, { ...sunset, price: 1 }));
  await shop.buy("alice", game, sunset);
  await shop.buy("alice", game, sunset);
  assert.equal(
    (await getDocFromServer(walletRef(alice, "alice"))).data().balance,
    3,
  );
  assert.equal((await getDocFromServer(items)).data().equipped, "sunset");
  await denied(shop.equip("alice", game, "unknown"));
  await denied(shopApi(bob).equip("alice", game, null));
  await denied(getDocFromServer(inventoryRef(bob, "alice", game)));
  await shop.equip("alice", game, null);
  await shop.equip("alice", game, "sunset");
  await denied(setDoc(walletRef(alice, "alice"), { balance: 0 }));
  await saveScore(alice, "alice", game, 10, 1);
  assert.equal(
    (await getDocFromServer(walletRef(alice, "alice"))).data().balance,
    4,
  );
  await saveScore(alice, "alice", game, 400, 175);
  await denied(
    setDoc(items, { owned: ["sunset", "galaxy"], equipped: "galaxy" }),
  );
  for (const item of planes.slice(1)) {
    await denied(shop.buy("alice", game, { ...item, price: 5 }));
    await shop.buy("alice", game, item);
    await shop.buy("alice", game, item);
    assert.equal((await getDocFromServer(items)).data().equipped, item.id);
  }
  assert.deepEqual(
    (await getDocFromServer(items)).data().owned,
    planes.map((item) => item.id),
  );
  await shop.equip("alice", game, "rainbow");
  await shop.equip("alice", game, "sunset");
  await shop.equip("alice", game, null);
  assert.equal(
    (await getDocFromServer(walletRef(alice, "alice"))).data().balance,
    4,
  );
  console.log("Shop ownership, price and wallet checks passed");
  console.log("Gold accumulation and wallet permissions passed");
  console.log(
    "Profile, concurrent scores, best, latest and access rules passed.",
  );
} finally {
  await Promise.all(clients.map(terminate));
}
