import { fishingGear, starters } from "../src/games/fishing-frenzy/gear.js";
import { gear as hoopGear } from "../src/games/hoop-hustle/gear.js";
import { balls, environments } from "../src/games/infinite-stairs/balls.js";
import { gear } from "../src/games/wicket-rush/gear.js";
import { badgeApi } from "../src/services/badges.js";
import { developerUid } from "../src/services/roles.js";
import { profile as profileCatalog } from "../src/profile.js";
import { trails } from "../src/games/paper-flight/trails.js";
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
  careerRef,
  walletRef,
  ensureProfile,
  syncBest,
  setChoice,
  choiceRef,
  scoreRef,
  saveScore,
} from "../src/services/playerData.js";

const [host, port] = process.env.FIRESTORE_EMULATOR_HOST.split(":");
const picture = "https://lh3.googleusercontent.com/a/test";
const clients = ["alice", "bob", "guest", developerUid].map((name) => {
  const db = getFirestore(
    initializeApp({ projectId: "demo-dylangames" }, name),
  );
  connectFirestoreEmulator(
    db,
    host,
    Number(port),
    name === "guest" ? {} : { mockUserToken: { sub: name, picture } },
  );
  return db;
});
const [alice, bob, guest, developer] = clients;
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
  await saveScore(alice, "alice", game, sunset.price * 2, sunset.price - 1);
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
  const cost = (items) => items.reduce((total, item) => total + item.price, 0);
  const planeCost = cost(planes.slice(1));
  await saveScore(alice, "alice", game, planeCost * 2, planeCost);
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
  await saveScore(alice, "alice", game, cost(trails) * 2, cost(trails));
  await shop.equip("alice", game, "koi");
  for (const t of trails) {
    await denied(shop.buy("alice", game, { ...t, price: 1 }));
    await shop.buy("alice", game, t);
    const data = (await getDocFromServer(items)).data();
    assert.equal(data.equipped, "koi");
    assert.equal(data.trail, t.id);
  }
  await denied(shop.equip("alice", game, "koi", "trail"));
  await denied(shop.equip("alice", game, "prism"));
  await shop.equip("alice", game, "prism", "trail");
  await shop.equip("alice", game, null, "trail");
  assert.equal(
    (await getDocFromServer(walletRef(alice, "alice"))).data().balance,
    4,
  );
  const bobBudget = trails[0].price + sunset.price;
  for (let left = bobBudget; left > 0; left -= 50)
    await saveScore(bob, "bob", game, 100, Math.min(left, 50));
  await shopApi(bob).buy("bob", game, trails[0]);
  await shopApi(bob).buy("bob", game, sunset);
  assert.equal(
    (await getDocFromServer(inventoryRef(bob, "bob", game))).data().trail,
    "embers",
  );
  const profileRef = inventoryRef(alice, "alice", "profile");
  await denied(shop.equip("alice", "profile", "fox", "avatar"));
  await denied(getDocFromServer(inventoryRef(bob, "alice", "profile")));
  await saveScore(
    alice,
    "alice",
    game,
    2 * cost(profileCatalog.items),
    cost(profileCatalog.items),
  );
  for (const item of profileCatalog.items) {
    if (item.price) {
      await denied(shop.buy("alice", "profile", { ...item, price: 1 }));
      await shop.buy("alice", "profile", item);
      await shop.buy("alice", "profile", item);
    } else await shop.equip("alice", "profile", item.id, item.slot, picture);
    assert.equal(
      (await getDocFromServer(profileRef)).data()[item.slot],
      item.id,
    );
  }
  await denied(shop.equip("alice", "profile", "fox", "border"));
  await shop.equip("alice", "profile", null, "border");
  assert.equal(
    (await getDocFromServer(walletRef(alice, "alice"))).data().balance,
    4,
  );
  const badges = badgeApi(developer);
  const selection = (await getDocFromServer(profileRef)).data();
  await badgeApi(alice).sync("alice", selection);
  const card = (
    await getDocFromServer(doc(guest, "playerCards", "alice"))
  ).data();
  assert.deepEqual(card, {
    avatar: "tiger",
    color: "orchid",
    title: "champion",
    border: null,
  });
  await denied(
    setDoc(doc(alice, "playerCards", "alice"), { ...card, admin: true }),
  );
  await denied(
    setDoc(doc(alice, "playerCards", "alice"), { ...card, border: "aurora" }),
  );
  const shared = doc(guest, "playerCards", "alice");
  await denied(
    shop.equip("alice", "profile", "google", "avatar", picture + "other"),
  );
  await shop.equip("alice", "profile", "google", "avatar", picture);
  assert.equal((await getDocFromServer(shared)).data().photoURL, picture);
  await shop.equip("alice", "profile", null, "avatar");
  assert.equal((await getDocFromServer(shared)).data().photoURL, undefined);
  await shop.equip("alice", "profile", "tiger", "avatar");
  assert.deepEqual((await getDocFromServer(shared)).data(), card);
  await denied(badgeApi(bob).setAdmin("bob", true));
  await denied(badges.setAdmin("bob", true));
  await denied(getDocFromServer(doc(guest, "playerCards", "bob")));
  const devFriends = friendApi(developer);
  const dc = await devFriends.code(developerUid, "Dev");
  await devFriends.send(developerUid, dc, bc);
  const [invite] = await readMine(b);
  await denied(badges.setAdmin("bob", true));
  await b.accept(invite.id);
  await shopApi(bob).equip("bob", "profile", "rookie", "title");
  await badgeApi(bob).sync("bob", { title: "rookie" });
  assert.equal(
    (await getDocFromServer(doc(developer, "playerCards", "bob"))).data().title,
    "rookie",
  );
  await denied(getDocFromServer(doc(alice, "playerCards", "bob")));
  await badges.setAdmin("bob", true);
  assert.equal(
    (await getDocFromServer(doc(bob, "adminLabels", "bob"))).data().admin,
    true,
  );
  await denied(badgeApi(bob).setAdmin("alice", true));
  await denied(badgeApi(bob).setAdmin("bob", false));
  await badges.setAdmin("bob", false);
  assert.equal(
    (await getDocFromServer(doc(bob, "adminLabels", "bob"))).exists(),
    false,
  );
  console.log("Player cards and developer-only labels passed");
  const career = careerRef(bob, "bob");
  const run = {
    height: 21.5,
    speed: 33.4,
    airtime: 8.8,
    angle: 35,
    counts: { jet: 2, blast: 1 },
  };
  await saveScore(bob, "bob", game, 110.55, 2, run);
  await Promise.all([
    saveScore(bob, "bob", game, 12.357, 0, run),
    saveScore(bob, "bob", game, 340.2, 3, { ...run, angle: 0, speed: 42 }),
  ]);
  const totals = (await getDocFromServer(career)).data();
  assert.equal(totals.tracked, 3);
  assert.equal(totals.coins, 5);
  assert.equal(totals.pickups, 6);
  assert.equal(totals.speed, 42);
  assert.equal(totals.angles["35"].count, 2);
  assert.deepEqual(
    totals.history.map((p) => p.best),
    [100, 110.55, 340.2],
  );
  assert(Math.abs(totals.distance - 463.107) < 0.00001);
  await denied(getDocFromServer(careerRef(alice, "bob")));
  await denied(getDocFromServer(careerRef(guest, "bob")));
  await denied(setDoc(career, totals));
  console.log("Career totals, history, concurrency and privacy passed");
  const wicket = "wicket-rush";
  const wicketTop = query(
    collection(guest, "leaderboards", wicket, "entries"),
    orderBy("best", "desc"),
    limit(10),
  );
  await saveScore(bob, "bob", wicket, 17);
  await syncBest(bob, "bob", wicket, "Bob D.");
  assert.equal((await getDocsFromServer(wicketTop)).size, 0);
  await setChoice(bob, "bob", true);
  await syncBest(bob, "bob", wicket, "Bob D.");
  await saveScore(bob, "bob", wicket, 20);
  await syncBest(bob, "bob", wicket, "Bob D.");
  await saveScore(bob, "bob", wicket, 0);
  await syncBest(bob, "bob", wicket, "Bob D.");
  assert.deepEqual(
    (await getDocsFromServer(wicketTop)).docs.map((d) => d.data()),
    [{ name: "Bob D.", best: 20 }],
  );
  assert.equal(
    (await getDocFromServer(scoreRef(bob, "bob", wicket))).data().plays,
    3,
  );
  assert.equal(
    (await getDocFromServer(doc(guest, "playerCards", "bob"))).data().title,
    "rookie",
  );
  await denied(saveScore(bob, "bob", wicket, 30.5));
  await denied(saveScore(bob, "bob", wicket, 35, 1));
  await denied(getDocFromServer(scoreRef(alice, "bob", wicket)));
  await denied(
    getDocsFromServer(
      query(collection(guest, "leaderboards", wicket, "entries"), limit(11)),
    ),
  );
  await denied(
    getDocsFromServer(
      query(collection(guest, "leaderboards", "unknown", "entries"), limit(10)),
    ),
  );
  const batting = careerRef(bob, "bob", wicket);
  await saveScore(bob, "bob", wicket, 0, 0, { shots: 1 });
  await saveScore(bob, "bob", wicket, 16, 0, { shots: 4 });
  assert.deepEqual((await getDocFromServer(batting)).data(), {
    tracked: 2,
    game: 5,
    points: 16,
    shots: 5,
    streak: 3,
    recent: [
      { game: 4, score: 0 },
      { game: 5, score: 16 },
    ],
  });
  await denied(saveScore(bob, "bob", wicket, 10, 0, { shots: 2 }));
  await denied(getDocFromServer(careerRef(alice, "bob", wicket)));
  await denied(getDocFromServer(careerRef(guest, "bob", wicket)));
  await denied(setDoc(batting, { points: 100 }));
  for (let i = 0; i < 9; i++)
    await saveScore(bob, "bob", wicket, i, 0, { shots: 2 });
  const battingData = (await getDocFromServer(batting)).data();
  assert.equal(battingData.recent.length, 10);
  assert.equal(battingData.recent[0].game, 5);
  assert.equal(battingData.streak, 3);
  const gearRef = inventoryRef(bob, "bob", wicket);
  const store = shopApi(bob);
  const balance = async () =>
    (await getDocFromServer(walletRef(bob, "bob"))).data().balance;
  const initial = await balance();
  await denied(saveScore(bob, "bob", wicket, 0, 3, { shots: 1 }));
  await denied(saveScore(bob, "bob", wicket, 7, 5, { shots: 2 }));
  await saveScore(bob, "bob", wicket, 0, 2, { shots: 1 });
  await saveScore(bob, "bob", wicket, 7, 4, { shots: 2 });
  assert.equal(await balance(), initial + 6);
  await saveScore(bob, "bob", game, 2 * cost(gear), cost(gear));
  await denied(setDoc(gearRef, { owned: ["bolt"], bat: "bolt" }));
  for (const item of gear) {
    await denied(store.buy("bob", wicket, { ...item, price: 1 }));
    await store.buy("bob", wicket, item);
    await store.buy("bob", wicket, item);
    assert.equal((await getDocFromServer(gearRef)).data()[item.slot], item.id);
  }
  assert.equal(await balance(), initial + 6);
  await denied(store.equip("bob", wicket, "lime", "bat"));
  await denied(store.equip("bob", wicket, "bolt", "ball"));
  await denied(getDocFromServer(inventoryRef(alice, "bob", wicket)));
  await denied(store.equip("bob", wicket, "cove", "ball"));
  await denied(store.equip("bob", wicket, "bolt", "scenery"));
  await store.equip("bob", wicket, "polar", "scenery");
  const equipped = (await getDocFromServer(gearRef)).data();
  assert.equal(equipped.scenery, "polar");
  assert.equal(equipped.ball, "nova");
  assert.equal(equipped.bat, "royal");
  await store.equip("bob", wicket, null, "scenery");
  assert.equal((await getDocFromServer(gearRef)).data().scenery, null);
  await store.equip("bob", wicket, null, "ball");
  assert.equal((await getDocFromServer(gearRef)).data().bat, "royal");
  const stairs = "infinite-stairs";
  await saveScore(bob, "bob", stairs, 42.7);
  await saveScore(bob, "bob", stairs, 8.3);
  await syncBest(bob, "bob", stairs, "Bob D.");
  const stairsTop = query(
    collection(guest, "leaderboards", stairs, "entries"),
    orderBy("best", "desc"),
    limit(10),
  );
  assert.equal((await getDocsFromServer(stairsTop)).docs[0].data().best, 42.7);
  await denied(getDocFromServer(scoreRef(alice, "bob", stairs)));
  await denied(saveScore(bob, "bob", stairs, 50, 1));
  await saveScore(bob, "bob", game, 2 * cost(balls), cost(balls));
  for (const item of balls) {
    await denied(store.buy("bob", stairs, { ...item, price: 1 }));
    await store.buy("bob", stairs, item);
    await store.equip("bob", stairs, null, "ball");
    await store.equip("bob", stairs, item.id, "ball");
  }
  await denied(store.equip("bob", stairs, "bolt", "ball"));
  assert.equal(await balance(), initial + 6);
  await saveScore(bob, "bob", game, 2 * cost(environments), cost(environments));
  for (const item of environments) {
    await denied(store.buy("bob", stairs, { ...item, price: 1 }));
    await store.buy("bob", stairs, item);
  }
  await denied(store.equip("bob", stairs, "grid", "ball"));
  await store.equip("bob", stairs, null, "environment");
  assert.equal(
    (await getDocFromServer(inventoryRef(bob, "bob", stairs))).data().ball,
    "globe",
  );
  await denied(saveScore(bob, "bob", stairs, 2, 2, { corners: 1 }));
  await saveScore(bob, "bob", stairs, 5.2, 2, { corners: 2 });
  await saveScore(bob, "bob", stairs, 3.1, 0, { corners: 1 });
  assert.equal(await balance(), initial + 8);
  assert.deepEqual(
    (await getDocFromServer(scoreRef(bob, "bob", stairs))).data().run,
    { count: 2, boosts: 3, coins: 2, distance: 8.3, record: 2 },
  );
  const hoops = "hoop-hustle";
  const startGold = await balance();
  await denied(saveScore(bob, "bob", hoops, 2, 2, { swishes: 1 }));
  await denied(saveScore(bob, "bob", hoops, 2, 2, { swishes: 2 }));
  await denied(saveScore(bob, "bob", hoops, 3));
  await saveScore(bob, "bob", hoops, 6, 2, { swishes: 2 });
  await saveScore(bob, "bob", hoops, 0);
  await syncBest(bob, "bob", hoops, "Bob D.");
  const hoopTop = query(
    collection(guest, "leaderboards", hoops, "entries"),
    orderBy("best", "desc"),
    limit(10),
  );
  assert.equal((await getDocsFromServer(hoopTop)).docs[0].data().best, 6);
  await denied(getDocFromServer(scoreRef(alice, "bob", hoops)));
  await saveScore(bob, "bob", game, 2 * cost(hoopGear), cost(hoopGear));
  for (const item of hoopGear) {
    await denied(store.buy("bob", hoops, { ...item, price: 1 }));
    await store.buy("bob", hoops, item);
    await store.buy("bob", hoops, item);
    await store.equip("bob", hoops, null, item.slot);
    await store.equip("bob", hoops, item.id, item.slot);
  }
  await denied(store.equip("bob", hoops, "ice", "ball"));
  const kit = (await getDocFromServer(inventoryRef(bob, "bob", hoops))).data();
  assert.deepEqual(
    [kit.ball, kit.rim, kit.court],
    ["champ", "crown", "alpine"],
  );
  assert.equal(await balance(), startGold + 2);
  for (const id of [stairs, hoops]) {
    const career = careerRef(bob, "bob", id);
    await denied(getDocFromServer(careerRef(alice, "bob", id)));
    await denied(setDoc(career, { game: 999, recent: [] }));
    for (let i = 0; i < 11; i++) await saveScore(bob, "bob", id, 2 * i);
    const history = (await getDocFromServer(career)).data();
    assert.equal(history.recent.length, 10);
    assert.equal(history.recent[0].score, 2);
    assert.equal(history.recent.at(-1).score, 20);
    if (id === hoops) {
      assert.equal(history.points, 116);
      assert.equal(history.swishes, 2);
      assert.equal(history.gold, 2);
      assert.equal(history.record, 2);
      assert.equal(history.tracked, 13);
    }
  }
  const fishing = "fishing-frenzy";
  const beforeGear = await balance();
  const fishingRef = inventoryRef(bob, "bob", fishing);
  await denied(setDoc(fishingRef, { owned: ["duck"], bobber: "duck" }));
  await denied(getDocFromServer(inventoryRef(alice, "bob", fishing)));
  const extra = planes.find((p) => p.price && p.id !== "sunset");
  const funds = cost(fishingGear) + extra.price;
  const walletData = async () =>
    (await getDocFromServer(walletRef(bob, "bob"))).data();
  await saveScore(bob, "bob", game, 2 * funds, funds);
  for (const item of fishingGear.filter((item) => item.price)) {
    await denied(store.buy("bob", fishing, { ...item, price: 1 }));
    await store.buy("bob", fishing, item);
    await store.buy("bob", fishing, item);
    await store.equip("bob", fishing, starters[item.slot], item.slot);
    await store.equip("bob", fishing, item.id, item.slot);
    assert.equal((await walletData()).fishingItem, item.id);
    if (item.id === "neon") {
      await saveScore(bob, "bob", game, 2, 1);
      assert.equal((await walletData()).fishingItem, undefined);
    }
  }
  await denied(store.equip("bob", fishing, "duck", "boat"));
  const loadout = (await getDocFromServer(fishingRef)).data();
  assert.deepEqual(
    [loadout.rod, loadout.boat, loadout.bobber],
    ["bolt", "dragon", "orb"],
  );
  await denied(
    setDoc(walletRef(bob, "bob"), {
      balance: (await balance()) - 250,
      fishingItem: "duck",
    }),
  );
  await store.buy("bob", game, extra);
  assert.deepEqual(await walletData(), { balance: beforeGear + 1 });
  console.log("Fishing gear purchases and independent slots passed");
  const fishTop = async (field) =>
    (
      await getDocsFromServer(
        query(
          collection(guest, "leaderboards", fishing, "entries"),
          orderBy(field, "desc"),
          limit(10),
        ),
      )
    ).docs.map((d) => d.data());
  const trip = async (score, ...catches) => {
    await saveScore(bob, "bob", fishing, score, 0, { catches, lost: 1 });
    await syncBest(bob, "bob", fishing, "Bob D.");
  };
  await trip(0);
  assert.equal((await fishTop("records.heaviest.weight")).length, 0);
  await trip(
    3000,
    { id: "shark", weight: 2143.5 },
    { id: "shark", weight: 1700 },
  );
  await trip(2300, { id: "dragon", weight: 345.6 });
  await trip(1400, { id: "shark", weight: 2543.1 });
  assert.equal(
    (await fishTop("records.heaviest.weight"))[0].records.heaviest.weight,
    2543.1,
  );
  assert.equal(
    (await fishTop("records.rarest.rank"))[0].records.rarest.id,
    "dragon",
  );
  assert.equal((await fishTop("best"))[0].best, 3000);
  await denied(getDocFromServer(careerRef(alice, "bob", fishing)));
  await denied(
    setDoc(doc(bob, "leaderboards", fishing, "entries", "bob"), {
      name: "Bob D.",
      best: 3000,
      records: {},
    }),
  );
  for (let i = 0; i < 8; i++) await trip(0);
  const dex = (await getDocFromServer(careerRef(bob, "bob", fishing))).data();
  assert.equal(dex.dex.shark.count, 3);
  assert.equal(dex.recent.length, 10);
  assert.equal(dex.caught, 4);
  // A lighter mutation of a more common species can beat a Mythical.
  await trip(1200, { id: "shark", weight: 1200, mutation: "Coder" });
  const coder = (await fishTop("records.rarest.rank"))[0].records;
  assert.equal(coder.rarest.weight, 1200);
  assert.equal(coder.heaviest.weight, 2543.1);
  await trip(1300, { id: "shark", weight: 1500, mutation: "Coder" });
  assert.equal(
    (await fishTop("records.rarest.rank"))[0].records.rarest.weight,
    1500,
  );
  await trip(5100, { id: "kraken", weight: 8100, mutation: "Golden" });
  await trip(11000, { id: "leviathan", weight: 7900.3, mutation: "Rainbow" });
  const rareFish = (await fishTop("records.rarest.rank"))[0].records;
  assert.equal(rareFish.rarest.mutation, "Coder");
  assert.equal(rareFish.heaviest.mutation, "Golden");
  assert.equal(
    (await getDocFromServer(careerRef(bob, "bob", fishing))).data().dex
      .leviathan.variants.Rainbow,
    1,
  );
  for (const [i, mutation] of [
    "Frozen",
    "Radioactive",
    "Magma",
    "Galaxy",
    "Glitched",
    "Coder",
  ].entries()) {
    await trip(10000, { id: "leviathan", weight: 8200 + i, mutation });
  }
  assert.equal(
    (await fishTop("records.rarest.rank"))[0].records.rarest.mutation,
    "Coder",
  );
  console.log("Fishing leaderboard and private Fishdex passed");
  console.log("Hoop Hustle scores, swish gold and gear passed");
  console.log("Infinite Stairs leaderboard and ball purchases passed");
  console.log("Wicket Rush gold and equipment passed");
  console.log("Wicket Rush scores, privacy, opt-in and top 10 passed");
  console.log("Profile cosmetics passed");
  console.log("Independent trail and plane checks passed");
  console.log("Shop ownership, price and wallet checks passed");
  console.log("Gold accumulation and wallet permissions passed");
  console.log(
    "Profile, concurrent scores, best, latest and access rules passed.",
  );
} finally {
  await Promise.all(clients.map(terminate));
}
