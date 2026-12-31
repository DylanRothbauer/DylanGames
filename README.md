# GamesbyDylan

A browser arcade built with Vue 3, Vue Router, Vite and Firebase. Play as a guest or sign in with Google to keep scores and gold across devices, add friends and compete on a public leaderboard.

[Play Paper Flight](https://dylangames.web.app/#/games/paper-flight) · [Game library](https://dylangames.web.app/) · [Leaderboard](https://dylangames.web.app/#/leaderboard) · [Friends](https://dylangames.web.app/#/friends)

## Run locally

Use Node.js 22.12 or newer and npm. From the repository root, run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Guest play works without Firebase configuration. For a production build, run `npm run build` and then `npm run preview` to inspect it locally.

## Architecture

Firebase Hosting serves a static Vue application. The browser runs the game simulation and talks directly to Firebase through the web SDK. Firestore rules enforce access to the database. There is no separate application server.

```mermaid
flowchart TD
    Hosting["Firebase Hosting · dist/"] --> Router["Vue Router · src/main.js"]
    Registry["Game registry · src/games/index.js"] --> Router
    Registry --> Library["Game library"]
    Router --> Library
    Router --> Game["Paper Flight · Canvas + Vue"]
    Router --> Social["Leaderboard and Friends"]
    Game --> Log["Flight Log"]
    Game --> State["Shared state · scores.js"]
    Library --> State
    Social --> State
    Log --> State
    State --> Local["Browser storage · bests and guest gold"]
    State --> SDK["Firebase adapter · firebase.js"]
    SDK --> Auth["Google sign-in · Firebase Auth"]
    SDK --> Data["playerData.js and friends.js"]
    SDK --> Rules["Firestore rules"]
    Data --> Rules
    Rules --> DB[("Cloud Firestore")]
```

### Where to make changes

| Area | Entry point | Responsibility |
| --- | --- | --- |
| Navigation | [main.js](src/main.js) | Hash routes, page titles and lazy loading. A direct game link works on static hosting. |
| Game catalog | [games/index.js](src/games/index.js) | Stable game IDs, artwork, descriptions, score formatting and component loaders. |
| Shared pages | [Library.vue](src/Library.vue), [Leaderboard.vue](src/Leaderboard.vue), [Friends.vue](src/Friends.vue) | Game selection, account controls, rankings and friend requests. |
| Paper Flight | [PaperFlight.vue](src/games/paper-flight/PaperFlight.vue), [flight.js](src/games/paper-flight/flight.js) | Canvas rendering, timed launch controls, physics, randomized pickups, landings and recovery pads. |
| Run summary | [log.js](src/games/paper-flight/log.js), [FlightLog.vue](src/games/paper-flight/FlightLog.vue) | Peak speed and height, airtime, pickup counts and record comparisons. |
| Shared state | [scores.js](src/services/scores.js) | Reactive account state, guest storage, cloud subscriptions and leaderboard participation. |
| Firebase | [firebase.js](src/services/firebase.js), [playerData.js](src/services/playerData.js), [friends.js](src/services/friends.js) | Authentication, live queries, score transactions, wallet updates and friendships. |
| Access control | [firestore.rules](firestore.rules) | Document permissions, allowed fields and consistency checks. |

### What happens when a flight ends

1. The first click locks the angle. The second locks power and launches the plane. The simulation continues through bounces, slides and recoveries until the plane stops.
2. The Flight Log shows the completed run. Detailed metrics stay in memory and reset on replay. Resetting mid-flight discards the run and its coins.
3. `recordScore` updates the browser best. Guest gold stays on the device. Guest results and signed-in results use separate storage.
4. For a signed-in player, one Firestore transaction updates the latest distance, best distance, play count and timestamp. It credits any gold collected in the same transaction. Failed saves leave the local best available. Offline flights are not queued for later upload.
5. For players who opt in, a separate transaction publishes their saved best. Joining or revisiting the leaderboard can refresh a stale entry without counting another flight.

### Firestore data model

| Document path | Purpose and visibility |
| --- | --- |
| `users/{uid}` | Private display name and profile creation time. Firebase Auth manages sign-in. |
| `users/{uid}/games/{gameId}` | Private `best`, `latest`, `plays` and `lastPlayed` for one game. |
| `users/{uid}/wallet/gold` | Private coin balance. Each ground coin is worth one gold. |
| `users/{uid}/settings/leaderboard` | Private opt-in preference shared across sessions and devices. |
| `leaderboards/{gameId}/entries/{uid}` | Public best and abbreviated name. Fishing Frenzy also shares the species and weights of record catches. The document path contains the UID. |
| `users/{uid}/statistics/fishing-frenzy` | Private Fishdex, first discovery timestamps, catch counts, species weight records, trip totals and the ten most recent scores. |
| `users/{uid}/settings/friendCode` | Private persistent friend code. |
| `friendCodes/{code}` | Signed-in users can look up an exact code to get a short name and UID. Directory listing is disabled. |
| `friendships/{sortedUidPair}` | Participants can read or remove the connection. Only the recipient can accept a pending request. |

Fishing Frenzy uses three descending top-ten queries on the same opt-in entry. The score tab orders by `best`, the weight tab by `records.heaviest.weight`, and the rarity tab by `records.rarest.rank`. Rarity compares the product of standard cast tier odds and mutation odds. Lower probabilities rank higher, with weight in tenths of a pound breaking ties. Keep the integer weights in `trip.js` and `firestore.rules` aligned. A trip with no catches can set a score without placing the player on either catch board. Only completed signed-in trips update the Fishdex. Run `node tests/fishing.mjs` for the trip and collection tests.

**Public rankings.** The leaderboard shows the top ten published scores per game. The ten-entry limit applies per query. Treat every published entry as public. Opting out stops updates and leaves the previous entry visible.

**Friends.** Opening an invite link fills the form. Sending a request and accepting it are separate actions. Flight Log compares the run with the highest published best among accepted friends or the global record. Friendships grant no access to private scores, wallets or profiles.

**Trust boundary.** Scores and coin counts originate in the browser. The rules check ownership, score consistency and reward bounds. They cannot prove that a flight occurred. Gold is used only for in-game cosmetics. Validate awards on a trusted backend before introducing rewards with real-world value.

## Configure Firebase

1. Register a Firebase web app. For development, use a separate project to avoid writing test data to production.
2. Copy [.env.example](.env.example) to `.env.local`. In PowerShell, use `Copy-Item .env.example .env.local` on a fresh clone. Replace the template values with your project's web app configuration.
3. Enable Google in Firebase Authentication, choose a support email and authorize the local and deployed hostnames you use.
4. Create the default Firestore database and deploy the reviewed rules to your development project. Restart the Vite server after changing environment values.

| Variable | Firebase web config | Usage |
| --- | --- | --- |
| `VITE_FIREBASE_API_KEY` | `apiKey` | Required for Firebase |
| `VITE_FIREBASE_AUTH_DOMAIN` | `authDomain` | Required for Firebase |
| `VITE_FIREBASE_PROJECT_ID` | `projectId` | Required for Firebase |
| `VITE_FIREBASE_APP_ID` | `appId` | Required for Firebase |
| `VITE_FIREBASE_STORAGE_BUCKET` | `storageBucket` | Optional |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | `messagingSenderId` | Optional |
| `VITE_FIREBASE_MEASUREMENT_ID` | `measurementId` | Optional Analytics in supported browsers on production builds |

**Keep private credentials out of the browser.** Vite embeds `VITE_*` values in the client bundle. Use only public web configuration there. Never put service account JSON, private keys, OAuth client secrets or CLI tokens in those variables. The checked-in [.firebaserc](.firebaserc) contains a public project alias. The CLI login is separate.

## Tests

Run the simulation and Flight Log checks directly with Node.js.

```sh
node tests/pickups.mjs
node tests/scenery.mjs
node tests/flightLog.mjs
```

With Java and the Firebase CLI available, run the database tests against an isolated demo project. The emulator starts and stops automatically.

```sh
npx firebase-tools emulators:exec --only firestore --project demo-dylangames "node tests/firestore.mjs"
```

The tests cover concurrent saves, wallet credits, ranking sync, friend requests and access controls. Deliberately rejected operations produce `PERMISSION_DENIED` messages. Check the final exit status.

## Add a game

1. Create `src/games/<game-id>/` with the Vue component, cover art and game-specific logic.
2. Register its ID, title, description, cover, `formatScore` and lazy `load` function in [games/index.js](src/games/index.js). The library, game route and leaderboard tab use that registry.
3. For a game where higher scores win, use `readBest(id)` and call `recordScore(id, score, coins)` once per completed round.
4. Extend the game and leaderboard allowlists in [firestore.rules](firestore.rules). Gold awards currently depend on a Paper Flight score write. Define a reward rule for the new game before enabling gold. Update the game-specific labels in the library and add emulator tests.

## Deploy

[firebase.json](firebase.json) targets the **dylangames** Hosting site and publishes only `dist/`. [.firebaserc](.firebaserc) also defaults to the live project. When deploying a fork, change both targets and the web configuration first.

For a production release, sign in with `npx firebase-tools login`, verify the build configuration, and run

```sh
npm run build
npx firebase-tools deploy --only hosting --project dylangames
```

Review changes to the active database rules before deploying them separately.

```sh
npx firebase-tools deploy --only firestore:rules --project dylangames
```

## Paper Flight markers and scenery

Gold markers show the personal best. Purple markers use accepted friends' published bests. The camera keeps markers visible above the ground at high altitudes. The sky transitions through clouds, balloons, jets, stars and orbit at 50, 100, 150, 200 and 250 meters. Scenery and trail rendering do not consume pickup randomness.

## Cosmetic shop

[Open the shop](https://dylangames.web.app/#/shop). Each game with an `items` list in the game registry has a shop section. Guests can preview cosmetics. Purchases use signed-in gold only.

Paper Flight has separate plane and trail slots. A player can switch either slot back to the free default without losing owned items. The catalog is in `plane.js` and `trails.js`. A Firestore transaction debits the wallet and grants ownership in `users/{uid}/cosmetics/paper-flight`. The equipped plane uses the existing `equipped` field. The optional `trail` field defaults to the original wind trail. Firestore rules enforce the price and ownership. Keep the catalog, purchase rules and emulator tests in sync when adding items. The game and preview share the same plane geometry and colors. Cosmetic selection does not affect flight physics.

## Before committing

Review `git status --short` and `git diff --cached`. Confirm that `git check-ignore -v .env.local` reports an ignore rule. Keep the blank credential fields in `.env.example`. Git ignore rules do not remove files already tracked or erase previous commits. If a private credential was committed, revoke or rotate it before cleaning up the repository history.

Signed-in players can open `/profile` from their name in the library. The Profile section in `/shop/profile` shares the gold wallet with games. The catalog in `src/profile.js` defines avatar, name color, title and border options. Firestore stores owned IDs and equipped slots in the private `users/{uid}/cosmetics/profile` document. Google photos are private by default. Explicitly equipping Google picture shares the authenticated photo URL on the player card with friends and public leaderboard viewers. Switching avatars or stopping sharing removes the URL. Update profile prices and slot rules in `firestore.rules` alongside catalog changes.
