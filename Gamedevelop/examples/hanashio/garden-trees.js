import { TAU, point, tint, random, mound, branch, leaf } from './garden-shapes.js';

import { BlossomBrush } from './garden-blossoms.js';

const plumInk = 0x664d56;
const peachBark = 0xad826f;

export function sakura(solids) {
  const rng = random(45019),
    root = point(-6.25, 0, -0.57);
  const at = (x, y, z) => point(root.x + x, root.y + y, root.z + z);
  const limb = (coords, r) =>
    branch(
      solids,
      coords.map((a) => at(...a)),
      r,
      plumInk,
      peachBark,
      8,
    );
  limb(
    [
      [0, 0, 0],
      [-0.12, 0.3, 0.03],
      [0.04, 1.0, -0.05],
      [-0.2, 1.74, 0.1],
      [-0.08, 2.55, 0.08],
      [-0.43, 3.25, 0.02],
      [-0.38, 4.03, -0.13],
      [-0.12, 4.78, -0.02],
    ],
    [0.4, 0.32, 0.28, 0.22, 0.18, 0.15, 0.1, 0.035],
  );
  const arms = [
    [
      [-0.14, 1.55, 0.07],
      [-0.5, 2.14, 0.42],
      [-1.18, 2.64, 0.86],
      [-1.48, 3.05, 1.18],
      [-1.63, 3.7, 1.37],
    ],
    [
      [-0.19, 2.13, 0.1],
      [0.3, 2.75, 0.39],
      [0.83, 3.12, 0.63],
      [1.42, 3.68, 0.61],
      [1.76, 4.08, 0.73],
    ],
    [
      [-0.31, 3.07, 0.04],
      [-0.77, 3.54, -0.29],
      [-1.53, 3.92, -0.52],
      [-2.11, 4.29, -0.46],
      [-2.44, 4.64, -0.41],
    ],
    [
      [-0.37, 3.79, -0.12],
      [0.04, 4.31, -0.47],
      [0.66, 4.74, -0.92],
      [1.29, 4.94, -1.19],
      [1.55, 5.72, -1.37],
    ],
    [
      [-0.41, 3.85, -0.17],
      [-0.52, 4.43, -0.61],
      [-0.82, 4.83, -1.02],
      [-1.12, 5.23, -1.34],
      [-1.29, 5.52, -1.38],
    ],
    [
      [-0.34, 4.1, -0.13],
      [-0.03, 4.65, 0.03],
      [0.08, 5.18, 0.25],
      [0.34, 5.52, 0.24],
      [0.45, 5.95, 0.2],
    ],
  ];
  for (const [i, arm] of arms.entries()) {
    limb(arm, [i === 0 ? 0.23 : 0.16, 0.15, 0.105, 0.066, 0.018]);
    for (let j = 2; j < 5; j++) {
      const [x, y, z] = arm[j];
      const dir = (i * 1.3 + j) * 1.6,
        reach = 0.42 + 0.52 * rng();
      limb(
        [
          [x, y, z],
          [x + reach * 0.4 * Math.cos(dir), y + 0.16, z + reach * 0.4 * Math.sin(dir)],
          [x + reach * Math.cos(dir), y + 0.5 + rng() * 0.32, z + reach * Math.sin(dir)],
        ],
        [0.055, 0.035, 0.009],
      );
    }
  }
  // High and low canopies expose the forked trunk left of the roof and a clear
  // sliver of horizon between some branches.
  const clouds = [
    [-1.58, 3.49, 1.42, 1.28, 0.48, 0.9],
    [-2.31, 3.78, 1.05, 0.83, 0.43, 0.79],
    [-2.3, 4.64, -0.43, 1.23, 0.54, 0.86],
    [-1.44, 5.13, -1.19, 1.3, 0.62, 0.93],
    [-0.04, 5.76, -0.64, 1.53, 0.66, 1.02],
    [1.49, 5.49, -1.25, 1.38, 0.61, 1.02],
    [2.48, 5.34, -0.99, 1.11, 0.51, 0.76],
    [1.23, 4.42, 0.55, 1.01, 0.43, 0.72],
    [-0.68, 4.44, 0.57, 0.83, 0.42, 0.77],
    [1.95, 4.03, 0.86, 0.87, 0.39, 0.56],
  ];
  const brush = new BlossomBrush();
  for (const [x, y, z, rx, ry, rz] of clouds) {
    const c = at(x, y, z),
      s = point(rx, ry, rz);
    mound(solids, c, point(rx * 0.62, ry * 0.55, rz * 0.62), 0xa15f85, 0xeea0b8, rng() * 8, 6, 0.19, 14, 6);
    brush.cloud(c, s, rng);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6 + 0.3,
      length = 0.42 + 0.34 * rng();
    limb(
      [
        [0, 0.23, 0],
        [0.35 * Math.cos(a), 0.05, 0.35 * Math.sin(a)],
        [length * Math.cos(a), 0, length * Math.sin(a)],
      ],
      [0.16, 0.078, 0.009],
    );
  }
  return brush.mesh();
}

// The silhouette of a garden pine is built from angled branches and flattened
// cloud-pruned pads. The level spacing alternates so its trunk remains visible.
export function coastalPine(solids, detail, x, z, scale, turn) {
  const rng = random(7213 + Math.round(x * 780)),
    co = Math.cos(turn),
    si = Math.sin(turn);
  const at = (u, y, v) => point(x + scale * (u * co - v * si), scale * y, z + scale * (u * si + v * co));
  const trunk = (coords, r) =>
    branch(
      solids,
      coords.map((p) => at(...p)),
      r.map((n) => n * scale),
      0x66594c,
      0xa17e63,
      7,
    );
  trunk(
    [
      [0, 0, 0],
      [0.13, 0.4, 0.03],
      [-0.1, 0.84, 0.08],
      [-0.02, 1.17, -0.03],
      [0.23, 1.53, -0.13],
      [0.19, 1.93, -0.04],
      [0.45, 2.23, -0.13],
    ],
    [0.18, 0.15, 0.13, 0.1, 0.08, 0.056, 0.02],
  );
  const branches = [
    [
      [0.02, 0.53, 0.05],
      [-0.39, 0.69, 0.17],
      [-0.83, 0.83, 0.31],
      [-1.18, 0.99, 0.29],
    ],
    [
      [-0.09, 1.01, 0.08],
      [0.32, 1.2, 0.25],
      [0.7, 1.32, 0.32],
      [1.02, 1.47, 0.46],
    ],
    [
      [0.05, 1.25, -0.04],
      [-0.36, 1.47, -0.23],
      [-0.59, 1.66, -0.28],
      [-0.74, 1.8, -0.39],
    ],
    [
      [0.24, 1.65, -0.12],
      [0.54, 1.8, -0.31],
      [0.72, 1.87, -0.52],
      [0.92, 2.0, -0.66],
    ],
    [
      [0.2, 1.77, -0.1],
      [0.04, 1.93, 0.09],
      [-0.12, 2.01, 0.18],
      [-0.25, 2.09, 0.25],
    ],
  ];
  const pads = [];
  for (const [i, arm] of branches.entries()) {
    trunk(arm, [0.085, 0.06, 0.038, 0.018]);
    const end = arm.at(-1);
    pads.push([...end, i < 2 ? 0.81 : 0.62]);
  }
  pads.push([0.42, 2.3, -0.14, 0.62]);
  for (const [u, y, v, rad] of pads) {
    const c = at(u, y, v);
    const s = point(rad * scale, (0.26 + 0.075 * rng()) * scale, rad * 0.72 * scale);
    mound(solids, c, s, 0x245e5a, 0x699a6b, rng() * 8, 5, 0.18, 16, 7);
    for (let j = 0; j < 85; j++) {
      const a = TAU * rng(),
        r = Math.sqrt(rng());
      const anchor = point(
        c.x + Math.cos(a) * s.x * r,
        c.y + s.y * Math.sqrt(1 - r * r) * (0.72 + 0.5 * rng()),
        c.z + Math.sin(a) * s.z * r,
      );
      const n = TAU * rng(),
        len = (0.06 + 0.09 * rng()) * scale;
      leaf(
        detail,
        anchor,
        point(Math.cos(n) * len, 0.045 * scale, Math.sin(n) * len),
        0.019 * scale,
        0x397266,
        0x75a679,
      );
    }
  }
}
