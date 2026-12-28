export function milestones(best, friends) {
  const rows = friends.map(({ name, best }) => ({ name, best }));
  if (best > 0) rows.push({ name: "Personal best", best, personal: true });
  return rows.sort((a, b) => a.best - b.best);
}

export function crossed(records, from, to) {
  return records.filter((row) => row.best >= from && row.best < to);
}

export function drawRecords(c, records, origin, scale, g, w, h) {
  c.save();
  const base = Math.min(g, h * 0.76);
  const lanes = [];
  c.textAlign = "center";
  c.font = "bold 12px system-ui";
  for (const row of records) {
    const x = origin + row.best * scale;
    if (x < 0 || x > w) continue;
    const label = row.name + "  " + row.best.toFixed(1) + " m";
    const width = Math.min(175, c.measureText(label).width + 22);
    const left = Math.min(w - width - 4, Math.max(4, x - width / 2));
    const color = row.personal ? "#995206" : "#523bb8";
    let lane = 0;
    while (lanes[lane] > left - 5) lane++;
    const y = base - 64 - lane * 32;
    c.fillStyle = color;
    c.fillRect(x - 1, base - 34, 2, 34);
    if (y < h * 0.35) continue;
    lanes[lane] = left + width;
    c.fillRect(x - 1, y, 2, base - y);
    c.beginPath();
    c.roundRect(left, y - 13, width, 26, 9);
    c.lineWidth = 2;
    c.strokeStyle = row.personal ? "#ffda72" : "#ded6ff";
    c.fill();
    c.stroke();
    c.fillStyle = "white";
    c.fillText(label, left + width / 2, y + 4, width - 14);
  }
  c.restore();
}
