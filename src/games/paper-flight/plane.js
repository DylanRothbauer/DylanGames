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
  price: 250,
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
    price: 450,
    description: "Electric teal lightning cuts across midnight blue wings.",
    palette: ["#102247", "#050e29", "#16416b", "#28638a", "#1a345f", "#081c44"],
  },
  {
    id: "rainbow",
    title: "Rainbow",
    category: "Plane pattern",
    price: 700,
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
    price: 1200,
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
  {
    id: "racer",
    title: "Rally Red",
    category: "Plane pattern",
    price: 400,
    description: "Racing stripes and a checkered tail on cherry red paper.",
    palette: ["#da1b36", "#4b1021", "#ce1532", "#ff5455", "#ff2734", "#9f0c24"],
  },
  {
    id: "koi",
    title: "Koi",
    category: "Plane pattern",
    price: 550,
    description: "Vermilion and ink spots on pearl white folds.",
    palette: ["#ffeac4", "#b39b85", "#e4ccb1", "#fff6de", "#fffdf1", "#d7b693"],
  },
  {
    id: "gilded",
    title: "Golden Hour",
    category: "Plane pattern",
    price: 1800,
    description:
      "A golden airplane with a polished edge and midnight chevrons.",
    spectrum: [
      "#a96805",
      "#ffd038",
      "#fff7af",
      "#f4aa15",
      "#ffea71",
      "#bb6806",
    ],
  },

  ...[
    [
      "crane",
      "Origami Crane",
      2000,
      "Ivory wings, a long folded neck and a vermilion crown.",
    ],
    [
      "stealth",
      "Stealth Bomber",
      2200,
      "Swept graphite wings with a split tail and cyan running lights.",
    ],
    [
      "newsprint",
      "Newspaper",
      500,
      "The Daily Flight, folded straight from the morning edition.",
      ["#d1c8ae", "#544f47", "#b5ac97", "#fffae6", "#fff9e1", "#aca897"],
    ],
    [
      "cardboard",
      "Cardboard",
      400,
      "Corrugated kraft paper, packing tape and a fragile stamp.",
      ["#bf8143", "#693b24", "#a86834", "#eeb674", "#d89754", "#89512c"],
    ],
    [
      "ice",
      "Ice Crystal",
      1400,
      "Glacier blue facets with frosted edges.",
      ["#83dbff", "#154bb6", "#3086d8", "#cdfcff", "#64cbff", "#346bda"],
    ],
    [
      "lava",
      "Lava",
      1700,
      "Molten gold fissures glowing through volcanic rock.",
      ["#3e2032", "#200e24", "#552334", "#502336", "#27182d", "#7a222d"],
    ],
    [
      "holo",
      "Holographic",
      1900,
      "Iridescent foil with diagonal bands of reflected light.",
    ],
    [
      "sketch",
      "Sketchbook",
      700,
      "Blue ruled paper with pen outlines and star doodles.",
      ["#fff", "#5768aa", "#abbee0", "#fffdf1", "#fffef6", "#c3cdf0"],
    ],
    [
      "melon",
      "Watermelon",
      900,
      "Juicy pink folds with a striped rind and black seeds.",
      ["#ed3159", "#127448", "#d42246", "#ff6273", "#ff455e", "#ca1642"],
    ],
  ].map(([id, title, price, description, palette]) => ({
    id,
    title,
    price,
    description,
    palette,
    category: "Plane design",
    spectrum:
      id === "holo"
        ? [
            "#7e84ff",
            "#66ffef",
            "#ffdcfc",
            "#a880ff",
            "#76ecff",
            "#fffabd",
            "#ff89cb",
          ]
        : undefined,
  })),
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

function silhouette(c, id) {
  const face = (color, ...points) => {
    polygon(c, points);
    c.fillStyle = color;
    c.fill();
    c.shadowColor = "transparent";
  };
  if (id === "crane") {
    face("#e9b7af", -17, 7, -60, -15, -23, 17);
    face("#fac9bd", -17, 12, 12, -34, 18, 10);
    face("#cf756e", 8, 12, 41, -23, 30, 9);
    face("#ffede2", 15, 14, 41, -23, 35, 6);
    face("#ef453e", 41, -23, 65, -9, 37, -14);
    face("#fffaf1", -32, 4, 35, 6, 0, 26);
    face("#eeada2", -32, 4, 0, 26, -9, 9);
    face("#fff", -14, 14, -46, -34, 16, 4);
    face("#f3d5cc", -14, 14, -46, -34, -3, 7);
    face("#c45d5c", -14, 14, 16, 4, 0, 17);
  } else {
    face(
      "#10192c",
      -57,
      -33,
      65,
      0,
      -57,
      33,
      -36,
      12,
      -45,
      8,
      -24,
      0,
      -45,
      -8,
      -36,
      -12,
    );
    for (const sign of [-1, 1]) {
      face("#37425a", -57, 33 * sign, 65, 0, -9, 9 * sign);
      face("#202b42", -57, 33 * sign, -9, 9 * sign, -36, 12 * sign);
      face("#53617c", -24, 0, 65, 0, -9, 9 * sign);
      face("#58edff", -47, 28 * sign, -20, 22 * sign, -32, 22 * sign);
    }
    face("#101526", 8, 0, 24, -6, 45, 0, 24, 6);
    face("#70eaff", 23, -4, 40, 0, 24, 1);
  }
}
function printDesign(c, id) {
  const line = (color, width, ...points) => {
    c.beginPath();
    for (let i = 0; i < points.length; i += 2)
      c.lineTo(points[i], points[i + 1]);
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke();
  };
  if (id === "sketch") {
    for (let y = -30; y < 30; y += 6) line("#90b5ec", 0.8, -55, y, 75, y);
    line("#fd7373", 1, -25, -32, -25, 29);
    for (const fold of folds) {
      polygon(c, fold);
      c.strokeStyle = "#223364";
      c.lineWidth = 1.4;
      c.stroke();
    }
    for (const [x, y] of [
      [-25, -17],
      [-12, 12],
      [16, 5],
    ])
      line(
        "#29448a",
        1.6,
        x,
        y - 6,
        x + 3,
        y + 4,
        x - 5,
        y - 2,
        x + 5,
        y - 2,
        x - 3,
        y + 4,
        x,
        y - 6,
      );
  } else if (id === "newsprint") {
    c.fillStyle = "#302d2b";
    c.font = "bold 9px Georgia,serif";
    c.save();
    c.translate(-38, -18);
    c.rotate(0.25);
    c.fillText("Daily Flight", 0, 0);
    c.restore();
    for (let x = -47; x < 65; x += 16)
      for (let y = -7; y < 29; y += 3) c.fillRect(x, y, 14 - (y % 4), 1.3);
    c.fillRect(-14, 5, 14, 10);
  } else if (id === "cardboard") {
    for (let x = -55; x < 70; x += 4) line("#74432b66", 1, x, -32, x + 16, 32);
    line("#ffe8a488", 13, -6, -32, 13, 30);
    c.strokeStyle = "#943921";
    c.lineWidth = 1.5;
    c.strokeRect(-26, 5, 15, 12);
    for (const x of [-22, -16])
      line("#943921", 1.5, x, 15, x, 8, x - 2, 11, x, 8, x + 2, 11);
  } else if (id === "melon") {
    for (const [width, color] of [
      [13, "#ffe8aa"],
      [9, "#73cc44"],
      [5, "#087541"],
    ])
      line(color, width, -52, -32, 78, 0, -48, 27);
    for (const [x, y] of [
      [-29, -17],
      [-16, -10],
      [-6, -4],
      [-21, 4],
      [-6, 6],
      [10, 1],
      [28, 1],
    ]) {
      c.fillStyle = "#301735";
      c.beginPath();
      c.ellipse(x, y, 1.6, 3, -0.6, 0, Math.PI * 2);
      c.fill();
    }
  } else if (id === "lava") {
    for (const [w, color] of [
      [6, "#e53814"],
      [3, "#ff891e"],
      [1, "#ffec82"],
    ]) {
      line(color, w, -48, -26, -14, -11, -20, -4, 4, -6, 17, 2, 55, 0);
      line(color, w, -40, 19, -11, 10, -2, 14, 17, 2, 25, -10);
      line(color, w, -20, -4, -31, 3, -25, 12);
    }
  } else if (id === "ice") {
    for (let x = -54; x < 60; x += 23) {
      polygon(c, [x, -33, x + 23, 4, x, 30, x + 8, 2]);
      c.fillStyle = "#ffffff66";
      c.fill();
      c.strokeStyle = "#d8ffff";
      c.lineWidth = 1;
      c.stroke();
    }
  } else if (id === "holo") {
    for (const x of [-34, -8, 0, 36, 43])
      line("#ffffff88", x === 0 ? 9 : 3, x, -32, x - 28, 32);
  }
}

// Draw in local plane coordinates so the print rotates with the paper.
export function drawPlane(c, id) {
  if (id === "crane" || id === "stealth") {
    c.save();
    silhouette(c, id);
    c.restore();
    return;
  }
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
  if (
    [
      "newsprint",
      "cardboard",
      "ice",
      "lava",
      "holo",
      "sketch",
      "melon",
    ].includes(id)
  ) {
    c.clip(planeOutline());
    printDesign(c, id);
  }
  if (["racer", "koi", "gilded"].includes(id)) {
    c.clip(planeOutline());
    if (id === "racer") {
      c.fillStyle = "white";
      for (const x of [-12, -1]) {
        polygon(c, [x, -32, x + 6, -32, x - 24, 24, x - 30, 24]);
        c.fill();
      }
      for (let x = 0; x < 4; x++)
        for (let y = 0; y < 15; y++) {
          c.fillStyle = (x + y) % 2 ? "#fff" : "#17182e";
          c.fillRect(-53 + 4 * x, -32 + 4 * y, 4, 4);
        }
    } else if (id === "koi") {
      for (const [x, y, r] of [
        [-31, -19, 10],
        [-18, -13, 9],
        [21, 3, 8],
        [-29, 18, 6],
        [44, -5, 5],
        [1, -14, 5],
        [-12, 11, 4],
        [-37, -9, 4],
        [9, 8, 3],
      ]) {
        c.fillStyle = r > 5 ? "#ff4d1ad9" : "#17223bdf";
        c.beginPath();
        c.ellipse(x, y, r * 1.2, r, -0.5, 0, Math.PI * 2);
        c.fill();
      }
    } else {
      c.strokeStyle = "#232137";
      c.lineWidth = 4;
      for (const x of [-38, -27, -16]) {
        c.beginPath();
        c.moveTo(x, -32);
        c.lineTo(x + 20, 0);
        c.lineTo(x - 6, 30);
        c.stroke();
      }
      polygon(c, [-3, -32, 2, -32, 34, 22, 26, 22]);
      c.fillStyle = "#ffffff80";
      c.fill();
    }
  }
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
