export const trails = [
  {
    id: "embers",
    title: "Afterburner Fire",
    price: 500,
    description: "A ribbon of flame with sparks that cool to red.",
    colors: ["#ff3924", "#ff9224", "#ffed83"],
  },
  {
    id: "bubbles",
    title: "Bubbles",
    price: 700,
    description: "Iridescent bubbles rise and expand in your wake.",
    colors: ["#78efff", "#ffc6ec"],
  },
  {
    id: "prism",
    title: "Prism Rainbow",
    price: 1000,
    description: "Six ribbons of color follow every dive and climb.",
    colors: ["#ff4868", "#ff973c", "#ffeb68", "#51ed96", "#49ccff", "#a881ff"],
  },
  {
    id: "stardust",
    title: "Shooting Stars",
    price: 1500,
    description: "A violet streak scattered with golden stars.",
    colors: ["#b782ff", "#ffef9a"],
  },

  {
    id: "lightning",
    title: "Lightning",
    price: 1300,
    description: "A jagged electric arc with a white-hot core.",
    colors: ["#4542de", "#72edff", "#fff"],
  },
  {
    id: "snow",
    title: "Snowflakes",
    price: 900,
    description: "Spinning six-pointed crystals drift down behind you.",
    colors: ["#397ac9", "#fff"],
  },
  {
    id: "pixels",
    title: "Pixel Particles",
    price: 600,
    description: "A spray of retro arcade pixels.",
    colors: ["#ff298a", "#682feb", "#24ffe4", "#ffdd33"],
  },
  {
    id: "blossoms",
    title: "Cherry Blossoms",
    price: 1200,
    description: "Tiny pink flowers tumble in the slipstream.",
    colors: ["#ff70ac", "#ffbcdc"],
  },
  {
    id: "smoke",
    title: "Smoke",
    price: 400,
    description: "Soft gray puffs curl upward and fade.",
    colors: ["#526079", "#dae4ed"],
  },
  {
    id: "confetti",
    title: "Confetti",
    price: 800,
    description: "A party of spinning paper streamers.",
    colors: ["#ff384f", "#ffd523", "#46ec98", "#8d51ff", "#ff82cc"],
  },
].map((item) => ({ ...item, slot: "trail", category: "Flight trail" }));

// Points run from oldest to newest, with strength increasing toward the plane.
export function drawTrail(c, id, points, s) {
  const style = trails.find((t) => t.id === id);
  if (!style) return;
  const { colors } = style;
  c.save();
  c.lineCap = "round";
  if (id === "lightning") {
    c.lineJoin = "round";
    for (let layer = 0; layer < 3; layer++) {
      c.beginPath();
      points.forEach((p, i) => {
        if (i % 4 && i !== points.length - 1) return;
        const offset = Math.sin(Math.floor(p.seed / 4) * 17) * 14 * s;
        c.lineTo(p.x, p.y + offset);
      });
      c.strokeStyle = colors[layer];
      c.lineWidth = [9, 5, 2][layer] * s;
      c.stroke();
    }
    c.restore();
    return;
  }
  // Paint each layer along the full path so neighboring strokes don't hide the core.
  const layers =
    id === "embers" ? [22, 14, 6] : id === "stardust" ? [10, 3] : [];
  layers.forEach((width, layer) => {
    c.strokeStyle = colors[layer];
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i];
      c.globalAlpha = b.strength;
      c.lineWidth = Math.max(0.1, width * b.strength * s);
      c.beginPath();
      c.moveTo(a.x, a.y);
      c.lineTo(b.x, b.y);
      c.stroke();
    }
  });
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i],
      f = b.strength;
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const nx = (a.y - b.y) / len,
      ny = (b.x - a.x) / len;
    function stripe(color, width, offset = 0) {
      c.beginPath();
      c.moveTo(a.x + nx * offset * s, a.y + ny * offset * s);
      c.lineTo(b.x + nx * offset * s, b.y + ny * offset * s);
      c.strokeStyle = color;
      c.lineWidth = width * s;
      c.stroke();
    }
    c.globalAlpha = Math.min(1, f * 1.6);
    if (id === "prism") {
      colors.forEach((color, j) => stripe(color, 4.5, (j - 2.5) * 4));
    }
    if (id === "prism" || b.seed % 3 !== 0) continue;
    const scatter =
      Math.sin(b.seed * 17 + Math.sin(b.seed) * 2) * (10 + 20 * (1 - f)) * s;
    const x = b.x + nx * scatter,
      y = b.y + ny * scatter;
    if (id === "bubbles") {
      const r = s * (4 + 9 * (1 - f));
      c.beginPath();
      c.arc(x, y - 20 * (1 - f), r, 0, 2 * Math.PI);
      c.strokeStyle = colors[b.seed % 2];
      c.lineWidth = 2 * s;
      c.stroke();
      c.fillStyle = "#ffffff44";
      c.fill();
      c.beginPath();
      c.arc(x - r * 0.3, y - 20 * (1 - f) - r * 0.35, r * 0.22, 0, 2 * Math.PI);
      c.fillStyle = "white";
      c.fill();
    } else if (id === "stardust") {
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x - ny * 13 * s, y + nx * 13 * s);
      c.lineWidth = 1.3 * s;
      c.strokeStyle = colors[1];
      c.stroke();
      c.fillStyle = b.seed % 2 ? "white" : colors[1];
      const r = s * (4 + Math.sin(b.seed) * 2);
      c.beginPath();
      for (let j = 0; j < 8; j++) {
        const a = (j * Math.PI) / 4;
        const radius = j % 2 ? r * 0.32 : r;
        c.lineTo(x + Math.cos(a) * radius, y + Math.sin(a) * radius);
      }
      c.closePath();
      c.fill();
    } else if (id !== "embers") {
      c.save();
      const age = 1 - f;
      c.translate(x, y + s * age * (id === "smoke" ? -28 : 18));
      c.scale(s, s);
      c.rotate(b.seed + age * 4);
      c.fillStyle = colors[b.seed % colors.length];
      if (id === "smoke") {
        c.globalAlpha = f * 0.42;
        c.beginPath();
        c.arc(0, 0, 6 + age * 19, 0, Math.PI * 2);
        c.fill();
      } else if (id === "pixels") {
        const side = 4 + (b.seed % 5);
        c.rotate(-b.seed - age * 4);
        c.fillRect(-side / 2, -side / 2, side, side);
      } else if (id === "confetti") {
        c.fillRect(-2, -6, 4, 12);
      } else if (id === "blossoms") {
        for (let k = 0; k < 5; k++) {
          c.rotate((Math.PI * 2) / 5);
          c.beginPath();
          c.ellipse(0, 4, 2.8, 4, 0, 0, Math.PI * 2);
          c.fill();
        }
        c.fillStyle = "#fff39e";
        c.beginPath();
        c.arc(0, 0, 2, 0, Math.PI * 2);
        c.fill();
      } else if (id === "snow") {
        c.beginPath();
        for (let k = 0; k < 6; k++) {
          c.rotate(Math.PI / 3);
          c.moveTo(0, 0);
          c.lineTo(0, 8);
          c.moveTo(-2, 6);
          c.lineTo(0, 4);
          c.lineTo(2, 6);
        }
        c.strokeStyle = colors[0];
        c.lineWidth = 3;
        c.stroke();
        c.strokeStyle = colors[1];
        c.lineWidth = 1.5;
        c.stroke();
      }
      c.restore();
    } else {
      c.fillStyle = colors[1 + (b.seed % 2)];
      c.fillRect(x, y, 3 * s, 3 * s);
    }
  }
  c.restore();
}
