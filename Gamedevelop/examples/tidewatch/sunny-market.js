// Indigo fishmonger. Local +Z is the customer's approach, with the floor at y = 0.
const wood = {
  foot: 0x665045,
  dark: 0x543e36,
  cedar: 0xa16a4d,
  light: 0xc69367,
  edge: 0xe2b57d,
  grain: 0x98694f,
};
const cloth = { dark: 0x213e52, blue: 0x345e78, light: 0x426d83, cream: 0xf1ddad };
const coral = 0xc95143;
const brass = 0xc4904e;
const ink = 0x293d45;

// The narrow reserve-dyed stripe follows the sag of the awning from back seam to scalloped hem.
function awning(p) {
  const span = 4.15,
    panels = 7;
  const crossSection = [
    [-1.12, 2.64],
    [-0.55, 2.83],
    [-0.13, 2.91],
    [0.32, 2.71],
    [0.81, 2.54],
    [1.19, 2.5],
  ];
  for (let i = 0; i < panels; i++) {
    const at = (u, y, z) => [
      span * ((i + u) / panels - 0.5),
      y + 0.045 * Math.cos(u * 2 * Math.PI),
      z + 0.03 * Math.sin(u * 2 * Math.PI),
    ];
    for (let j = 1; j < crossSection.length; j++) {
      const [z, y] = crossSection[j - 1],
        [nextZ, nextY] = crossSection[j];
      for (const [a, b, color] of [
        [0, 0.16, cloth.dark],
        [0.16, 0.21, cloth.cream],
        [0.21, 0.54, cloth.light],
        [0.54, 1, cloth.blue],
      ]) {
        p.face([at(a, y, z), at(a, nextY, nextZ), at(b, nextY, nextZ), at(b, y, z)], color);
      }
    }
    const hem = (u) => 2.3 - 0.096 * Math.sin(Math.PI * u);
    const front = (u, y, z) => at(0.018 + u * 0.964, y, z);
    const knots = [0, 0.18, 0.5, 0.82, 1];
    for (let j = 1; j < knots.length; j++) {
      const a = knots[j - 1],
        b = knots[j];
      p.face(
        [front(a, hem(a), 1.2), front(b, hem(b), 1.2), front(b, 2.5, 1.2), front(a, 2.5, 1.2)],
        cloth.blue,
      );
      p.face(
        [
          front(a, hem(a) + 0.027, 1.209),
          front(b, hem(b) + 0.027, 1.209),
          front(b, hem(b) + 0.055, 1.209),
          front(a, hem(a) + 0.055, 1.209),
        ],
        cloth.cream,
      );
    }
  }
}

const bream = { back: 0xca5343, side: 0xe87e57, belly: 0xffce90, scale: 0xa2463e, fin: 0xae483b };
const mackerel = { back: 0x355968, side: 0x77a7a6, belly: 0xd5d5b3, scale: 0x3f6b75, fin: 0x486c74 };

// Tapered cross sections give the sign thickness and give the catch a visible belly on the tray.
function fish(p, scale, palette, flat = false, marked = true) {
  const point = (x, y, z) =>
    flat
      ? [scale * x, scale * (0.423 * y + 0.906 * z), scale * (0.423 * z - 0.906 * y)]
      : [scale * x, scale * y, scale * z];
  const panel = (points, color) =>
    p.face(
      points.map((v) => point(...v)),
      color,
    );
  const sections = [
    [-0.66, 0.015, 0.012, 0.021],
    [-0.56, 0.115, 0.083, 0.019],
    [-0.36, 0.221, 0.134, 0.015],
    [-0.08, 0.254, 0.165, 0],
    [0.16, 0.21, 0.139, -0.022],
    [0.36, 0.12, 0.086, -0.025],
    [0.48, 0.042, 0.039, -0.018],
  ];
  const steps = 10;
  const ring = ([x, h, d, mid], index) => {
    const a = (2 * Math.PI * index) / steps;
    return [x, mid + h * Math.cos(a), d * Math.sin(a)];
  };
  for (let i = 1; i < sections.length; i++)
    for (let j = 0; j < steps; j++) {
      const shade = Math.cos((2 * Math.PI * (j + 0.5)) / steps);
      const color = shade > 0.65 ? palette.back : shade < -0.29 ? palette.belly : palette.side;
      panel(
        [
          ring(sections[i - 1], j),
          ring(sections[i - 1], j + 1),
          ring(sections[i], j + 1),
          ring(sections[i], j),
        ],
        color,
      );
    }
  const fin = (outline) => {
    const pts = outline.map(([x, y]) => [x, y, 0]);
    panel(pts, palette.fin);
  };
  fin([
    [0.44, 0.009],
    [0.72, 0.19],
    [0.66, 0.015],
    [0.7, -0.157],
    [0.44, -0.04],
  ]);
  fin([
    [-0.31, 0.183],
    [-0.16, 0.33],
    [-0.084, 0.284],
    [-0.016, 0.337],
    [0.12, 0.192],
  ]);
  fin([
    [-0.27, -0.177],
    [-0.08, -0.286],
    [0.025, -0.203],
  ]);
  for (const side of [-1, 1]) {
    function decal(pts, color) {
      const vertices = side === 1 ? pts : [...pts].reverse();
      panel(
        vertices.map(([x, y, z]) => [x, y, z * side]),
        color,
      );
    }
    function spot(x, y, z, r, color) {
      decal(
        Array.from({ length: 9 }, (_, i) => [
          x + r * Math.cos((i * 2 * Math.PI) / 9),
          y + r * Math.sin((i * 2 * Math.PI) / 9),
          z,
        ]),
        color,
      );
    }
    spot(-0.47, 0.061, 0.116, 0.058, palette.belly);
    spot(-0.479, 0.062, 0.119, 0.037, ink);
    spot(-0.488, 0.076, 0.122, 0.011, 0xfff0cf);
    decal(
      [
        [-0.29, 0.033, 0.143],
        [-0.21, -0.041, 0.153],
        [-0.04, -0.087, 0.155],
        [-0.136, 0.014, 0.17],
      ],
      palette.fin,
    );
    if (marked)
      for (const [x, z] of [
        [-0.17, 0.159],
        [-0.005, 0.161],
        [0.15, 0.141],
      ]) {
        decal(
          [
            [x - 0.051, 0.129, z * 0.87],
            [x + 0.033, 0.04, z + 0.002],
            [x + 0.076, 0.032, z],
            [x + 0.008, 0.12, z * 0.9],
          ],
          palette.scale,
        );
      }
  }
}

function tray(p, w, d) {
  p.box(0, 0.022, 0, w - 0.06, 0.044, d - 0.06, 0x576d61);
  for (const sign of [-1, 1]) {
    p.box(0, 0.055, (sign * (d - 0.045)) / 2, w, 0.092, 0.045, wood.edge);
    p.box((sign * (w - 0.045)) / 2, 0.055, 0, 0.045, 0.092, d - 0.078, wood.light);
  }
}

function lantern(p) {
  p.beam([0, 0.51, 0], [0, 0.66, 0], 0.025, 0.025, ink);
  p.rings(
    0,
    0,
    0,
    [
      [0, 0.095],
      [0.052, 0.118],
      [0.13, 0.178],
      [0.25, 0.197],
      [0.38, 0.17],
      [0.461, 0.116],
      [0.5, 0.088],
    ],
    12,
    [ink, coral, 0xf0805b, 0xef8861, 0xdb6248, ink],
  );
  for (const [y, r] of [
    [0.13, 0.181],
    [0.25, 0.2],
    [0.376, 0.173],
  ])
    p.rings(
      0,
      y,
      0,
      [
        [0, r],
        [0.013, r],
      ],
      12,
      0xbb5a46,
    );
}

// Shallow fan shells sit open on one serving board. The ridge lines radiate from the hinge.
function shell(p, length, tint) {
  const hinge = [0, 0.012, -length * 0.48];
  const edge = (a) => [
    length * 0.5 * Math.sin(a),
    0.032 + 0.03 * Math.cos(a),
    length * (0.86 * Math.cos(a) - 0.45),
  ];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10 - 0.5) * 2.66,
      b = ((i + 1) / 10 - 0.5) * 2.66;
    const middle = edge((a + b) / 2);
    middle[1] += 0.024;
    p.face([hinge, edge(a), middle], tint[0]);
    p.face([hinge, middle, edge(b)], tint[1]);
  }
}

function frontApron(p) {
  const skirt = [
    [-0.37, 0.96, 0.884],
    [0.37, 0.96, 0.884],
    [0.37, 0.55, 0.902],
    [0.22, 0.48, 0.912],
    [-0.23, 0.49, 0.912],
    [-0.37, 0.55, 0.902],
  ];
  p.face(skirt, cloth.blue);
  // Two rows of overlapping wave crests make the short indigo apron readable from the square.
  for (const [cx, cy, r] of [
    [-0.145, 0.63, 0.126],
    [0.145, 0.63, 0.126],
    [0, 0.723, 0.136],
  ]) {
    for (const radius of [r, r * 0.69]) {
      const point = (angle, rad) => [cx + Math.cos(angle) * rad, cy + Math.sin(angle) * rad, 0.916];
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 8,
          b = ((k + 1) * Math.PI) / 8;
        p.face(
          [point(a, radius), point(b, radius), point(b, radius - 0.012), point(a, radius - 0.012)],
          cloth.cream,
        );
      }
    }
  }
}

function serviceCounter(p) {
  for (const x of [-1.67, 1.67])
    for (const z of [-0.12, 0.75]) p.box(x, 0.43, z, 0.14, 0.86, 0.14, wood.dark);
  p.box(0, 0.73, 0.32, 3.55, 0.49, 0.91, wood.dark);
  for (let i = 0; i < 7; i++)
    p.box((i - 3) * 0.5, 0.72, 0.804, 0.478, 0.55, 0.062, i % 3 === 0 ? wood.light : wood.cedar);
  p.box(0, 0.435, 0.82, 3.64, 0.087, 0.112, wood.light);
  p.box(0, 0.976, 0.32, 3.72, 0.125, 1.08, wood.light);
  p.box(0, 1.035, 0.84, 3.73, 0.038, 0.055, wood.edge);
  for (const x of [-1.43, -0.48, 0.48, 1.43]) p.box(x, 0.72, 0.847, 0.045, 0.53, 0.04, wood.grain);
  for (const [x, color, yaw] of [
    [-1.13, mackerel, -0.06],
    [0, bream, 0.05],
  ]) {
    const t = p.at(x, 1.041, 0.36, yaw);
    tray(t, 1.04, 0.7);
    for (const dz of [-0.15, 0.15]) fish(t.at(0, 0.158, dz, dz < 0 ? 0.09 : -0.08), 0.64, color, true);
  }
  const shells = p.at(1.13, 1.041, 0.36, -0.035);
  tray(shells, 1.04, 0.7);
  for (const [x, z, yaw] of [
    [-0.265, -0.13, -0.43],
    [0.08, -0.14, 0.35],
    [0.31, 0.105, -0.52],
    [-0.14, 0.152, 0.2],
  ]) {
    shell(shells.at(x, 0.066, z, yaw), 0.38, [0xe3b27f, 0xf0ceb0]);
  }
  frontApron(p);
}

export function makeFishStall(p) {
  for (const x of [-1.79, 1.79])
    for (const z of [-0.8, 0.85]) {
      const height = z > 0 ? 2.415 : 2.64;
      p.box(x, height / 2, z, 0.145, height, 0.145, wood.dark);
      p.box(x, 0.077, z, 0.225, 0.154, 0.225, wood.foot);
      p.box(x, 0.784, z, 0.165, 0.075, 0.165, brass);
      p.box(x, 2.35, z, 0.174, 0.067, 0.174, wood.edge);
    }
  for (const x of [-1.79, 1.79]) {
    p.beam([x, 2.1, 0.85], [x, 2.6, 0.38], 0.085, 0.1, wood.light);
    p.beam([x, 2.08, -0.8], [x, 2.6, -0.34], 0.085, 0.1, wood.light);
    p.beam([x, 2.55, -1.1], [x, 2.79, -0.13], 0.094, 0.094, wood.dark);
    p.beam([x, 2.79, -0.13], [x, 2.4, 1.2], 0.094, 0.094, wood.dark);
  }
  for (const [y, z] of [
    [2.62, -0.82],
    [2.4, 0.85],
    [2.78, -0.13],
  ])
    p.box(0, y, z, 3.85, 0.12, 0.13, wood.light);
  for (let i = 0; i < 10; i++)
    p.box((i - 4.5) * 0.35, 0.95, -0.84, 0.33, 0.98, 0.1, i % 3 === 0 ? wood.cedar : wood.light);
  p.box(0, 1.47, -0.78, 3.6, 0.065, 0.25, wood.edge);
  for (const [x, h, r, glaze] of [
    [-1.33, 0.32, 0.13, 0xeee1b5],
    [-0.91, 0.46, 0.175, 0x527f86],
    [0.84, 0.31, 0.16, 0x7b9a87],
    [1.25, 0.44, 0.14, 0xe4c68b],
  ]) {
    p.rings(
      x,
      1.505,
      -0.77,
      [
        [0, r * 0.64],
        [0.035, r * 0.94],
        [h * 0.63, r],
        [h * 0.86, r * 0.58],
        [h, r * 0.55],
      ],
      12,
      glaze,
    );
    p.rings(
      x,
      1.505 + h,
      -0.77,
      [
        [0, r * 0.59],
        [0.028, r * 0.61],
      ],
      12,
      wood.dark,
    );
  }
  serviceCounter(p);
  awning(p);
  for (const x of [-0.47, 0.42]) {
    p.beam([x, 2.49, 0.82], [x, 3.04, 0.89], 0.082, 0.082, wood.dark);
    p.box(x, 2.62, 0.84, 0.095, 0.055, 0.1, brass);
  }
  fish(p.at(0, 3.03, 0.91), 1.39, bream);
  lantern(p.at(-1.59, 1.77, 1.03));
}

function ropeHandle(p, x) {
  const arc = [
    [-0.238, 0.393],
    [-0.274, 0.478],
    [-0.213, 0.6],
    [-0.115, 0.668],
    [0.113, 0.668],
    [0.218, 0.601],
    [0.272, 0.481],
    [0.232, 0.396],
  ];
  for (let j = 1; j < arc.length; j++) {
    const [z, y] = arc[j - 1],
      [zz, yy] = arc[j];
    p.beam([x, y, z], [x, yy, zz], 0.036, 0.037, wood.edge);
  }
}

export function makeIceCrate(p) {
  p.box(0, 0.052, 0, 1.06, 0.104, 0.7, wood.dark);
  for (const side of [-1, 1]) {
    for (const [i, y] of [0.159, 0.303, 0.445].entries()) {
      p.box(0, y, side * 0.346, 1.075, 0.124, 0.047, i === 1 ? wood.cedar : wood.light);
      p.box(side * 0.514, y, 0, 0.05, 0.126, 0.66, wood.cedar);
    }
    p.box(0, 0.519, side * 0.352, 1.11, 0.052, 0.071, wood.edge);
    p.box(side * 0.523, 0.519, 0, 0.065, 0.052, 0.7, wood.light);
    for (const x of [-0.469, 0.469]) {
      p.box(x, 0.285, side * 0.374, 0.067, 0.46, 0.029, wood.dark);
      p.box(x, 0.394, side * 0.39, 0.075, 0.041, 0.015, brass);
    }
    ropeHandle(p, side * 0.555);
  }
  p.box(0, 0.37, 0, 0.94, 0.055, 0.59, 0x9ebebb);
  for (const [x, z, r] of [
    [-0.36, -0.14, 0.112],
    [0.02, -0.17, 0.128],
    [0.34, -0.16, 0.123],
    [-0.18, 0.12, 0.144],
    [0.22, 0.136, 0.12],
    [0.41, 0.02, 0.081],
    [-0.411, 0.06, 0.089],
  ]) {
    p.rings(
      x,
      0.395,
      z,
      [
        [0, r * 0.88, r],
        [0.041, r, r * 0.84],
        [0.093, r * 0.53, r * 0.48, 0.018, -0.025],
      ],
      5,
      [0xaacaca, 0xd4e3d6],
      x * 6,
    );
  }
  fish(p.at(-0.033, 0.505, -0.024, -0.2), 0.64, mackerel, true);
  fish(p.at(0.041, 0.493, 0.154, 2.93), 0.45, bream, true, false);
}
