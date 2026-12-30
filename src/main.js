import { reward } from "./services/scores.js";
import { createApp, h } from "vue";
import { createRouter, createWebHashHistory, RouterView } from "vue-router";
import Library from "./Library.vue";
import { games } from "./games/index.js";
const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: "/", component: Library },
    {
      path: "/leaderboard/:gameId?",
      component: () => import("./Leaderboard.vue"),
      meta: { title: "Leaderboard" },
    },
    {
      path: "/friends/:code?",
      component: () => import("./Friends.vue"),
      meta: { title: "Friends" },
    },
    {
      path: "/shop/:gameId?",
      component: () => import("./Shop.vue"),
      meta: { title: "Shop" },
    },
    {
      path: "/profile",
      component: () => import("./Shop.vue"),
      props: { editing: true },
      meta: { title: "My profile" },
    },
    ...games.map((game) => ({
      path: "/games/" + game.id,
      component: game.load,
      meta: { title: game.title },
    })),
    { path: "/:pathMatch(.*)*", redirect: "/" },
  ],
});
router.afterEach((to) => {
  document.title = to.meta.title
    ? to.meta.title + " | GamesbyDylan"
    : "GamesbyDylan";
});
createApp({
  render: () => [
    h(RouterView),
    reward.value &&
      h("div", { class: "xp-toast", role: "status" }, reward.value),
  ],
})
  .use(router)
  .mount("#app");
