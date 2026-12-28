// Each record is indexed by account flight number, including older clients.
export function recordsThrough(records = [], score) {
  const history = records.slice();
  if (score?.plays && (!history.length || score.best > history.at(-1).best)) {
    history.push({ flight: score.plays, best: score.best });
  }
  return history.slice(-500);
}

export function addFlight(previous = {}, score, distance, coins, log) {
  const angles = { ...previous.angles };
  const angle = angles[log.angle] ?? { count: 0, total: 0 };
  angles[log.angle] = { count: angle.count + 1, total: angle.total + distance };
  const pickups = Object.entries(log.counts).reduce(
    (n, [type, count]) =>
      n + (["blast", "trampoline"].includes(type) ? 0 : count),
    0,
  );
  const flight = (score?.plays ?? 0) + 1;
  const history = recordsThrough(previous.history, score);
  return {
    flight,
    tracked: (previous.tracked ?? 0) + 1,
    distance: (previous.distance ?? 0) + distance,
    coins: (previous.coins ?? 0) + coins,
    pickups: (previous.pickups ?? 0) + pickups,
    height: Math.max(previous.height ?? 0, log.height),
    speed: Math.max(previous.speed ?? 0, log.speed),
    airtime: Math.max(previous.airtime ?? 0, log.airtime),
    angles,
    history: recordsThrough(history, { plays: flight, best: distance }),
  };
}

export function angleLeaders(angles = {}) {
  const rows = Object.entries(angles).map(([angle, { count, total }]) => ({
    angle,
    count,
    average: total / count,
  }));
  const common = rows.sort(
    (a, b) => b.count - a.count || b.average - a.average,
  )[0];
  const successful = rows.sort(
    (a, b) => b.average - a.average || b.count - a.count,
  )[0];
  return { common, successful };
}
