// Working harbor props. The skiff's origin is its waterline and local +Z is its bow.
// The rack and mast sit at y = 0. The rack's working face is local +Z.
import { C, TAU, mix } from './world-art.js';

const cedar = 0xb48056;
const endGrain = 0x926245;
const rimWood = 0xdbaa72;
const ochre = 0xdba655;
const twine = 0xd6ba86;
const coral = 0xc6513d;
const indigo = 0x335b76;
const foam = 0xe1dac4;
const teal = 0x317d79;

// Sweep a small cord with a stable horizontal cross-section axis at each knot.
export function cord(p, points, thickness, color = twine) {
  const rings = points.map(([x, y, z], i) => {
    const before = points[Math.max(0, i - 1)];
    const after = points[Math.min(i + 1, points.length - 1)];
    const [dx, dy, dz] = after.map((v, j) => v - before[j]);
    const length = Math.hypot(dx, dy, dz);
    const horizontal = Math.hypot(dx, dz);
    const ux = horizontal > 0.00001 ? dz / horizontal : 1;
    const uz = horizontal > 0.00001 ? -dx / horizontal : 0;
    const vx = dy * uz / length, vy = (dz * ux - dx * uz) / length, vz = -dy * ux / length;
    return Array.from({ length: 6 }, (_, j) => {
      const cos = Math.cos(j * TAU / 6) * thickness;
      const sin = Math.sin(j * TAU / 6) * thickness;
      return [x + ux * cos + vx * sin, y + vy * sin, z + uz * cos + vz * sin];
    });
  });
  for (let i = 1; i < rings.length; i++) {
    for (let j = 0; j < 6; j++) {
      const k = (j + 1) % 6;
      p.face([rings[i - 1][j], rings[i - 1][k], rings[i][k], rings[i][j]], color);
    }
  }
}

function strip(p, low, high, color, reverse = false) {
  for (let i = 0; i < low.length; i++) {
    const j = (i + 1) % low.length;
    const quad = [low[i], high[i], high[j], low[j]];
    p.face(reverse ? quad.reverse() : quad, color);
  }
}

// z, half beam, sheer height, keel rise. The sheer and keel both rise at the stem.
const stations = [
  [-2.23, 0.60, 0.75, 0.16], [-1.93, 0.75, 0.70, 0.07], [-1.53, 0.89, 0.65, 0.02],
  [-1.02, 0.99, 0.62, 0], [-0.5, 1.03, 0.62, 0], [0.08, 1.02, 0.63, 0],
  [0.65, 0.94, 0.66, 0.02], [1.19, 0.81, 0.72, 0.05], [1.66, 0.64, 0.81, 0.13],
  [2.06, 0.46, 0.91, 0.27], [2.37, 0.27, 1.00, 0.43], [2.65, 0.075, 1.08, 0.63],
  [2.76, 0.027, 1.10, 0.78],
];
const sheerLoop = (point) => {
  const right = stations.map(point);
  return right.concat(right.slice().reverse().map(([x, y, z]) => [-x, y, z]));
};

export const skiffBowTie = [0, 0.962, 2.28];
export const skiffSternTie = [-0.38, 0.757, -1.978];

function cleat(p, [x, y, z], baseY) {
  const grip = p.at(x, y, z);
  grip.box(0, (baseY - y) / 2, 0, 0.1, y - baseY, 0.15, C.iron);
  grip.box(0, 0, 0, 0.255, 0.062, 0.105, C.iron);
}

export function makeFishingSkiff(p) {
  const bands = [
    [0, 0.38, 0x3b6867], [0.24, 0.65, 0x3b6867], [0.43, 0.83, coral],
    [0.51, 0.875, 0xd5c39d], [0.73, 0.956, 0xede2bf], [0.90, 0.994, teal],
    [0.95, 1.018, 0x2e6964], [1, 1.018, rimWood],
  ];
  const hull = bands.map(([height, width]) => sheerLoop(([z, half, sheer, rise]) => [
    half * width, mix(-0.34 + rise, sheer, height), z + (1 - height) * (z > 0 ? -0.105 : 0.13),
  ]));
  for (let i = 1; i < hull.length; i++) strip(p, hull[i - 1], hull[i], bands[i][2]);
  const inner = [[0.65, 0], [0.84, 0.09], [0.915, 1]].map(([width, height]) =>
    sheerLoop(([z, half, sheer]) => [
      half * width, mix(0.174 + 0.29 * (Math.abs(z) / 2.76) ** 4, sheer, height),
      z * mix(0.947, 0.978, height),
    ]),
  );
  strip(p, inner[0], inner[1], endGrain, true);
  strip(p, inner[1], inner[2], cedar, true);
  strip(p, inner[2], hull.at(-1), rimWood);
  // The bilge bridges across both sides above the open sea plane.
  for (let i = 0; i < stations.length - 1; i++) {
    const j = inner[0].length - 1 - i;
    p.face([inner[0][i], inner[0][j], inner[0][j - 1], inner[0][i + 1]], 0x8d6249);
    p.face([hull[0][i], hull[0][i + 1], hull[0][j - 1], hull[0][j]], 0x3b6867);
  }
  for (const x of [-0.28, -0.14, 0, 0.14, 0.28]) {
    p.box(x, 0.217, -0.03, 0.126, 0.042, 2.4, x === 0 ? cedar : 0xc69161);
  }
  for (const [z, w, y] of [[-1.66, 1.45, 0.648], [-0.64, 1.82, 0.551], [0.71, 1.6, 0.58]]) {
    p.box(0, y, z, w, 0.09, 0.31, cedar);
    p.box(0, y + 0.047, z, w * 0.96, 0.009, 0.255, rimWood);
    p.box(0, y - 0.17, z, 0.12, 0.28, 0.22, endGrain);
  }
  // The short foredeck follows the taper instead of covering the whole cockpit.
  p.face([[-0.46, 0.845, 1.92], [-0.128, 0.916, 2.55], [0.128, 0.916, 2.55], [0.46, 0.845, 1.92]], rimWood);
  p.face([[-0.46, 0.845, 1.92], [0.46, 0.845, 1.92], [0.45, 0.779, 1.93], [-0.45, 0.779, 1.93]], endGrain);
  cleat(p, skiffBowTie, 0.882);
  p.box(-0.38, 0.662, -1.978, 0.20, 0.13, 0.19, cedar);
  cleat(p, skiffSternTie, 0.727);
  for (const x of [-0.49, 0.40]) {
    const oar = p.at(x, 0.645, -0.03, x < 0 ? 0.26 : -0.16);
    cord(oar, [[0, 0, -1.18], [0, 0, 0.77]], 0.035, rimWood);
    const blade = [[-0.05, 0, 0.62], [-0.132, 0, 0.94], [-0.11, 0, 1.24],
      [-0.063, 0, 1.34], [0.07, 0, 1.34], [0.12, 0, 1.22], [0.128, 0, 0.96], [0.05, 0, 0.62]];
    const bottom = blade.map(([px, py, pz]) => [px * 0.96, py - 0.025, pz]);
    oar.face(blade, 0xd9aa70);
    oar.face(bottom.slice().reverse(), endGrain);
    strip(oar, bottom, blade, cedar);
    oar.face([[-0.123, 0.002, 1.03], [-0.118, 0.002, 1.10], [0.12, 0.002, 1.10], [0.124, 0.002, 1.03]], teal);
  }
}

export function makeNetRack(p) {
  for (const side of [-1, 1]) {
    const x = 1.11 * side;
    p.box(x, 0.108, 0, 0.23, 0.215, 0.66, endGrain);
    p.rings(x, 0.11, 0, [[0, 0.108], [1.67, 0.09], [1.80, 0.076]], 8, [cedar, rimWood]);
    p.beam([x, 0.11, 0.25], [x, 0.78, 0.007], 0.08, 0.08, endGrain);
    p.beam([x, 0.11, -0.24], [x, 0.68, -0.007], 0.07, 0.075, cedar);
  }
  p.box(0, 1.77, 0, 2.62, 0.115, 0.14, rimWood);
  p.box(0, 0.37, -0.075, 2.34, 0.08, 0.115, endGrain);
  const knot = (u, v) => {
    const sag = Math.sin(Math.PI * u);
    return [
      (u - 0.5) * (2.13 - 0.40 * v) + 0.13 * v,
      1.705 - 0.105 * sag - v * (1.16 + 0.09 * sag),
      0.059 + 0.172 * Math.sin(Math.PI * v) * sag + (u - 0.5) * 0.075 * v,
    ];
  };
  const columns = 12, rows = 8;
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= columns; i++) {
      if ((i + j) % 2 || j === rows) continue;
      for (const s of [-1, 1]) {
        const to = i + s;
        if (to < 0 || to > columns) continue;
        p.beam(knot(i / columns, j / rows), knot(to / columns, (j + 1) / rows), 0.015, 0.014, 0x54787e);
      }
    }
  }
  // Cork and painted floats follow the upper rope even as it sags.
  cord(p, Array.from({ length: 13 }, (_, i) => knot(i / 12, 0)), 0.027);
  cord(p, Array.from({ length: 13 }, (_, i) => knot(i / 12, 1)), 0.024, indigo);
  for (const u of [0, 1]) cord(p, Array.from({ length: 9 }, (_, i) => knot(u, i / 8)), 0.021, indigo);
  for (let i = 0; i < 7; i++) {
    const [x, y, z] = knot((i + 0.5) / 7, 0);
    p.rings(x, y - 0.076, z, [[0, 0.038], [0.037, 0.057], [0.121, 0.057], [0.155, 0.038]], 8,
      i === 2 || i === 5 ? coral : ochre);
  }
  for (const sign of [-1, 1]) {
    const [x, y, z] = knot(sign === -1 ? 0 : 1, 0);
    cord(p, [[x, y, z], [x, 1.76, 0.092], [x, 1.837, 0.017], [x, 1.78, -0.087]], 0.019);
  }
}

const fish = [
  [0, 0.19, 0.15, 0, 0], [0.07, 0.19, 0.15, 0, 0], [0.32, 0.242, 0.204, 0.008, 0.038],
  [0.62, 0.25, 0.204, 0.018, 0.056], [0.90, 0.221, 0.179, 0.018, 0.074],
  [1.2, 0.166, 0.12, -0.007, 0.145], [1.54, 0.109, 0.085, 0.025, 0.204],
];

function windsock(p, color, dark, scale) {
  const point = (s, a, offset = 0) => {
    const i = Math.min(Math.floor(s), fish.length - 2);
    const [x, ry, rz, dy, dz] = fish[i].map((v, j) => mix(v, fish[i + 1][j], s - i));
    return [x * scale, (dy + (ry + offset) * Math.cos(a)) * scale,
      (dz + (rz + offset) * Math.sin(a)) * scale];
  };
  const arc = (s, a, width, angle, color, offset = 0.013) => p.face(
    Array.from({ length: 12 }, (_, i) => {
      const t = i * TAU / 12;
      return point(s + width * Math.cos(t), a + angle * Math.sin(t), offset);
    }),
    color,
  );
  const slices = 16;
  for (let s = 1; s < fish.length; s++) {
    for (let i = 0; i < slices; i++) {
      const a = i * TAU / slices, b = (i + 1) * TAU / slices;
      const angle = Math.min(i + 1, slices - i);
      const paint = s === 1 ? foam : angle >= 7 ? foam : angle >= 5 ? color : dark;
      p.face([point(s - 1, a), point(s, a), point(s, b), point(s - 1, b)], paint);
    }
  }
  for (const side of [-1, 1]) {
    arc(1.86, side * 1.26, 0.28, 0.34, foam);
    arc(1.79, side * 1.29, 0.16, 0.211, 0x263e46, 0.019);
    arc(1.752, side * 1.19, 0.063, 0.083, 0xf7e3b8, 0.024);
    // These small crescent seams travel with the curved fabric.
    for (const [s, a] of [[3.15, 0.92], [3.8, 1.55], [4.33, 0.85], [4.9, 1.48]]) {
      for (let j = 0; j < 4; j++) {
        const b = j * 0.23 - 0.46, c = b + 0.23;
        const lane = (t, h) => point(s + Math.cos(t * 2.7) * 0.27 - h, side * (a + t), 0.014);
        p.face([lane(b, 0), lane(c, 0), lane(c, 0.092), lane(b, 0.092)], foam);
      }
    }
  }
  // Roll the mouth onto a short, shaded lining that is visible from upwind.
  for (let i = 0; i < slices; i++) {
    const a = i * TAU / slices, b = (i + 1) * TAU / slices;
    p.face([point(0, a), point(0, b), point(0, b, -0.026), point(0, a, -0.026)], foam);
    p.face([point(0, a, -0.026), point(0, b, -0.026), point(1.25, b, -0.054),
      point(1.25, a, -0.054)], 0x60544b);
  }
  const tail = (x, y, z) => [x * scale, y * scale, z * scale];
  const top = tail(1.47, 0.117, 0.201), bottom = tail(1.47, -0.063, 0.201);
  const fork = tail(1.69, 0.026, 0.252);
  p.face([top, bottom, fork], color);
  p.face([top, fork, tail(1.82, 0.116, 0.28), tail(1.91, 0.24, 0.25)], dark);
  p.face([bottom, tail(1.91, -0.212, 0.25), tail(1.82, -0.108, 0.28), fork], color);
  for (const a of [0, TAU / 3, 2 * TAU / 3]) cord(p, [[-0.28, 0.038, 0], point(0, a)], 0.013, twine);
}

export function makeCarpBanner(p) {
  p.box(0, 0.23, 0, 0.255, 0.46, 0.26, endGrain);
  p.rings(0, 0.08, 0, [[0, 0.092], [0.8, 0.089], [3.43, 0.069], [4.32, 0.056]], 10, [cedar, cedar, rimWood]);
  p.rings(0, 4.39, 0, [[0, 0.072], [0.04, 0.108], [0.14, 0.115], [0.225, 0.055]], 10, ochre);
  cord(p, [[0, 0.34, -0.082], [0.056, 2.4, -0.074], [0.055, 4.30, 0]], 0.018);
  windsock(p.at(0.34, 3.99, 0), coral, 0xb74234, 1.22);
  windsock(p.at(0.34, 3.25, 0), 0x497f8e, indigo, 0.86);
}
