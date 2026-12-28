export const classic = [
  "#fff",
  "#7399c8",
  "#b5d5f6",
  "#e3f1ff",
  "#fff",
  "#d1e6fb",
];

export const sunset = {
  id: "sunset",
  title: "Sunset",
  category: "Plane color",
  description:
    "Coral wings with a crimson underside. Same flight physics as Classic.",
  price: 5,
  palette: ["#ff664d", "#962440", "#ed3947", "#ff8c64", "#ffb08b", "#d62647"],
};

// Shared by the shop preview and the canvas renderer.
export const folds = [
  [-52, -32, 72, 0, -38, 22, -21, 1],
  [-21, 1, -30, 29, 72, 0],
  [-52, -32, -21, 1, 72, 0],
  [-52, -32, -14, -5, 72, 0],
  [-46, 14, 72, 0, -9, -1],
  [-46, 14, 72, 0, -16, 20],
];

export const planes = [
  sunset,
  {
    id: "storm",
    title: "Storm",
    category: "Plane pattern",
    price: 25,
    description: "Electric teal lightning cuts across midnight blue wings.",
    palette: ["#102247", "#050e29", "#16416b", "#28638a", "#1a345f", "#081c44"],
  },
  {
    id: "rainbow",
    title: "Rainbow",
    category: "Plane pattern",
    price: 50,
    description: "A full spectrum of color, from violet tail to ruby nose.",
    spectrum: [
      "#843af1",
      "#405aff",
      "#00bdf2",
      "#06d691",
      "#ffe348",
      "#ff8a2a",
      "#ff3559",
    ],
  },
  {
    id: "galaxy",
    title: "Galaxy",
    category: "Plane pattern",
    price: 100,
    description:
      "A violet nebula scattered with tiny stars and a drifting comet.",
    spectrum: [
      "#101035",
      "#38228f",
      "#a33fc9",
      "#4524a3",
      "#1469af",
      "#071d54",
    ],
  },
];

const shading = [
  "#10195344",
  "#0c0a51aa",
  "#17043e44",
  "#ffffff44",
  "#ffffff22",
  "#20084944",
];

function polygon(c, points) {
  c.beginPath();
  for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.closePath();
}

// Keep overlapping folds wound the same way so the print has no gaps.
let outline;
function planeOutline() {
  if (outline) return outline;
  outline = new Path2D();
  for (const points of folds) {
    const vertices = [];
    let area = 0;
    for (let i = 0; i < points.length; i += 2) {
      const j = (i + 2) % points.length;
      area += points[i] * points[j + 1] - points[i + 1] * points[j];
      vertices.push([points[i], points[i + 1]]);
    }
    if (area < 0) vertices.reverse();
    outline.moveTo(...vertices[0]);
    for (const vertex of vertices.slice(1)) outline.lineTo(...vertex);
    outline.closePath();
  }
  return outline;
}

// Draw in local plane coordinates so the print rotates with the paper.
export function drawPlane(c, id) {
  const design = planes.find((item) => item.id === id);
  const palette = design?.palette ?? classic;
  let gradient;
  if (design?.spectrum) {
    gradient = c.createLinearGradient(-47, 0, 62, 0);
    design.spectrum.forEach((color, i) =>
      gradient.addColorStop(i / (design.spectrum.length - 1), color),
    );
  }
  c.save();
  folds.forEach((points, i) => {
    polygon(c, points);
    c.fillStyle = gradient ?? palette[i];
    c.fill();
    c.shadowColor = "transparent";
    if (gradient) {
      c.fillStyle = shading[i];
      c.fill();
    }
  });
  if (id === "galaxy" || id === "storm") {
    c.clip(planeOutline());
    if (id === "storm") {
      for (const y of [-15, 9]) {
        polygon(c, [
          -55,
          y - 5,
          -9,
          y - 1,
          -17,
          y + 4,
          39,
          y - 2,
          -28,
          y + 10,
          -20,
          y + 3,
          -55,
          y + 2,
        ]);
        c.fillStyle = "#36fff1";
        c.fill();
        c.strokeStyle = "#cbffff";
        c.lineWidth = 0.6;
        c.stroke();
      }
    } else {
      // Fixed star positions prevent flicker and keep the game's random sequence intact.
      for (let i = 0; i < 126; i++) {
        c.fillStyle = i % 3 ? "#ffffffbb" : "#82eaff";
        c.beginPath();
        c.arc(
          -52 + ((i * 73) % 119),
          -32 + ((i * i * 13 + i * 17) % 59),
          i % 7 === 0 ? 0.85 : 0.47,
          0,
          Math.PI * 2,
        );
        c.fill();
      }
      polygon(c, [-42, -25, -6, -12, -7, -10]);
      c.fillStyle = "#f8a2ff";
      c.fill();
      for (const [x, y, r] of [
        [-7, -11, 5],
        [-28, 12, 4],
        [13, 6, 3],
        [-35, -20, 2.5],
        [32, -4, 2],
      ]) {
        polygon(c, [
          x - r,
          y,
          x - r * 0.22,
          y - r * 0.22,
          x,
          y - r * 1.4,
          x + r * 0.22,
          y - r * 0.22,
          x + r,
          y,
          x + r * 0.22,
          y + r * 0.22,
          x,
          y + r * 1.4,
          x - r * 0.22,
          y + r * 0.22,
        ]);
        c.fillStyle = "white";
        c.fill();
      }
    }
  }
  c.restore();
}
