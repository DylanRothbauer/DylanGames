import Lagoon from "./fishing-frenzy/Lagoon.vue";
import { fishingGear } from "./fishing-frenzy/gear.js";
import { gear as hoopGear } from "./hoop-hustle/gear.js";
import Court from "./hoop-hustle/Court.vue";
import { balls, environments } from "./infinite-stairs/balls.js";
import Steps from "./infinite-stairs/Steps.vue";
import { gear } from "./wicket-rush/gear.js";
import Pitch from "./wicket-rush/Pitch.vue";
import { trails } from "./paper-flight/trails.js";
import { planes } from "./paper-flight/plane.js";
import cover from "./paper-flight/cover.svg";
export const games = [
  {
    id: "paper-flight",
    title: "Paper Flight",
    description: "Catch boosts and glide as far as you can.",
    playLabel: "flight",
    cover,
    items: [...planes, ...trails],
    formatScore: (value) => value.toFixed(1) + " m",
    load: () => import("./paper-flight/PaperFlight.vue"),
  },
  {
    id: "wicket-rush",
    title: "Wicket Rush",
    description: "Time your swing to stop on a number and avoid OUT.",
    preview: Pitch,
    items: gear,
    playLabel: "game",
    formatScore: (value) => String(value),
    load: () => import("./wicket-rush/WicketRush.vue"),
  },
  {
    id: "infinite-stairs",
    title: "Infinite Stairs",
    preview: Steps,
    description:
      "Time your launch and bounce off golden corners to skip steps.",
    items: [...balls, ...environments],
    playLabel: "launch",
    formatScore: (value) => value.toFixed(1) + " m",
    load: () => import("./infinite-stairs/InfiniteStairs.vue"),
  },
  {
    id: "hoop-hustle",
    title: "Hoop Hustle",
    preview: Court,
    description: "Chain swishes for bonus points. One miss ends the game.",
    items: hoopGear,
    playLabel: "game",
    formatScore: String,
    load: () => import("./hoop-hustle/HoopHustle.vue"),
  },
  {
    id: "fishing-frenzy",
    title: "Fishing Frenzy",
    description: "Time your cast and reel in rare fish in 90 seconds.",
    preview: Lagoon,
    items: fishingGear,
    playLabel: "trip",
    formatScore: String,
    load: () => import("./fishing-frenzy/FishingFrenzy.vue"),
  },
];
export const rankedGames = games.filter((game) => !game.localOnly);
