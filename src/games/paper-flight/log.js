export const powerUps = {
  speed: "Speed boost",
  lift: "Lift",
  rocket: "Rocket",
  updraft: "Updraft",
  magnet: "Coin Magnet",
  jet: "Jet Engine",
  balloon: "Balloon",
  portal: "Portal",
  feather: "Featherweight",
  trampoline: "Trampoline",
  blast: "Blast pad",
};

export function startLog(plane, angle, power) {
  return {
    angle,
    power,
    height: plane.y,
    speed: Math.hypot(plane.vx, plane.vy),
    airtime: 0,
    counts: Object.fromEntries(Object.keys(powerUps).map((key) => [key, 0])),
  };
}

export function sample(log, plane) {
  log.height = Math.max(log.height, plane.y);
  log.speed = Math.max(log.speed, Math.hypot(plane.vx, plane.vy));
}
