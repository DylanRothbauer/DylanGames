import cover from "./paper-flight/cover.svg";
export const games = [
  {
    id: "paper-flight",
    title: "Paper Flight",
    description:
      "Click to lock the angle, then click again to launch at peak power.",
    cover,
    formatScore: (value) => value.toFixed(1) + " m",
    load: () => import("./paper-flight/PaperFlight.vue"),
  },
];
