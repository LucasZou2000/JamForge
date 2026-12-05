// Two fruit-and-flower plantings for the sunny coastal market. Geometry is emitted into
// the caller's existing scenery cell, in metres, with no texture or material allocation.
import { TAU, blend, random } from './world-art.js';

const polar = (angle, radius) => [Math.cos(angle) * radius, Math.sin(angle) * radius];

// A branch swept around its local tangent keeps a round section through leaning forks.
function bough(p, knots, sides, wood) {
  const rings = knots.map(([x, y, z, radius], i) => {
    const before = knots[Math.max(0, i - 1)];
    const after = knots[Math.min(knots.length - 1, i + 1)];
    let dx = after[0] - before[0],
      dy = after[1] - before[1],
      dz = after[2] - before[2];
    const length = Math.hypot(dx, dy, dz);
    dx /= length;
    dy /= length;
    dz /= length;
    const across = Math.hypot(dx, dy);
    const ux = dy / across,
      uy = -dx / across;
    return Array.from({ length: sides }, (_, n) => {
      const [u, v] = polar((TAU * n) / sides, radius);
      return [x + ux * u - uy * dz * v, y + uy * u + ux * dz * v, z - across * v];
    });
  });
  for (let j = 1; j < rings.length; j++) {
    for (let i = 0; i < sides; i++) {
      const next = (i + 1) % sides;
      p.face([rings[j - 1][i], rings[j - 1][next], rings[j][next], rings[j][i]], wood);
    }
  }
}

// A central ridge and two broad, pointed shoulders read as leaves at both scales.
function leaf(p, x, y, z, angle, length, width, droop, color) {
  const q = p.at(x, y, z, angle);
  const at = (u, t, lift) => [u * width, droop * t * t + lift * length, t * length];
  const ridge = [at(0, 0, 0), at(0, 0.3, 0.14), at(0, 0.62, 0.15), at(0, 1, 0)];
  for (const hand of [-1, 1]) {
    const shade = hand < 0 ? color : blend(color, 0xd2dc86, 0.16);
    const shoulder = at(0.83 * hand, 0.3, 0.065),
      broad = at(hand, 0.47, 0.053);
    const point = at(0.64 * hand, 0.69, 0.052),
      notch = at(0.63 * hand, 0.6, 0.055);
    const sides = [
      [ridge[0], shoulder, ridge[1]],
      [shoulder, broad, notch, ridge[2], ridge[1]],
      [notch, point, ridge[3], ridge[2]],
    ];
    for (const side of sides) q.face(hand < 0 ? side : side.reverse(), shade);
  }
}

// At route distance the leaf midrib is still useful, but its serrations are subpixel.
function leafFar(p, x, y, z, angle, length, width, droop, color) {
  const q = p.at(x, y, z, angle);
  const tip = [0, droop, length],
    left = [-width, length * 0.065, length * 0.42],
    right = [width, length * 0.065, length * 0.42];
  q.face([[0, 0, 0], left, tip], color);
  q.face([[0, 0, 0], tip, right], blend(color, 0xd2dc86, 0.16));
}

// Each four-sepal floret lies tangent to its dome. Its outer corners turn up from
// the small heart rather than following a flat billboard when the player circles it.
function flower(p, x, y, z, yaw, tilt, radius, color) {
  const ct = Math.cos(tilt),
    st = Math.sin(tilt),
    ca = Math.cos(yaw),
    sa = Math.sin(yaw);
  const point = (u, v, h) => [
    x + ca * u - sa * (ct * v + st * h),
    y - st * v + ct * h,
    z + sa * u + ca * (ct * v + st * h),
  ];
  const middle = point(0, 0, radius * 0.035);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + 0.29;
    const v = (d, offset, h) =>
      point(
        (Math.cos(a) * d - Math.sin(a) * offset) * radius,
        (Math.sin(a) * d + Math.cos(a) * offset) * radius,
        h * radius,
      );
    p.face(
      [
        middle,
        v(0.48, 0.32, 0.12),
        v(0.81, 0.34, 0.18),
        v(0.99, 0.13, 0.16),
        v(0.92, -0.19, 0.22),
        v(0.61, -0.29, 0.17),
      ],
      color,
    );
  }
  p.face(
    [
      point(-radius * 0.16, 0, radius * 0.13),
      point(0, radius * 0.18, radius * 0.13),
      point(radius * 0.16, 0, radius * 0.13),
    ],
    0xf8e797,
  );
}

function mophead(p, x, y, z, radius, hue, rng) {
  const tones = [blend(hue, 0x7975a8, 0.35), hue, blend(hue, 0xd9d9fa, 0.19)];
  const dome = [
    [-0.38, 0.68],
    [-0.16, 0.93],
    [0.08, 0.96],
    [0.33, 0.82],
    [0.51, 0.64],
    [0.61, 0.34],
    [0.64, 0.12],
  ];
  p.rings(
    x,
    y,
    z,
    dome.map(([height, width]) => [height * radius, width * radius]),
    12,
    tones,
  );
  const florets = 32;
  for (let i = 0; i < florets; i++) {
    const a = i * 2.39996 + 0.3,
      up = -0.42 + (1.4 * i) / (florets - 1),
      side = Math.sqrt(1 - up * up);
    const extent = radius * (0.95 + rng() * 0.045);
    flower(
      p,
      x + Math.cos(a) * side * extent,
      y + up * extent * 0.67,
      z + Math.sin(a) * side * extent,
      a - Math.PI / 2,
      Math.acos(up),
      radius * (0.285 + 0.047 * rng()),
      blend(hue, 0xe8e6ff, 0.15 + 0.38 * rng()),
    );
  }
}

function hydrangeaFarHead(p, x, y, z, r, hue) {
  const levels = [
    [-0.38, 0.69],
    [-0.1, 1.0],
    [0.33, 0.87],
    [0.6, 0.52],
    [0.71, 0.14],
  ];
  p.rings(
    x,
    y,
    z,
    levels.map(([dy, radius]) => [r * dy, r * radius]),
    9,
    [blend(hue, 0x7975a8, 0.32), hue, blend(hue, 0xe8e6ff, 0.23), blend(hue, 0xe8e6ff, 0.34)],
  );
  // A handful of two-tone marks replaces individual sepals in the distant silhouette.
  for (let i = 0; i < 9; i++) {
    const angle = 2.39996 * i,
      up = 0.12 + i / 12,
      side = Math.sqrt(1 - up * up);
    const q = p.at(
      x + r * side * Math.cos(angle),
      y + r * up * 0.69,
      z + r * side * Math.sin(angle),
      Math.PI / 2 - angle,
    );
    const width = r * 0.14;
    q.face(
      [
        [-width, 0, 0],
        [0, width, 0.02 * r],
        [width, 0, 0],
        [0, -width, -0.04 * r],
      ],
      blend(hue, 0xe8e6ff, 0.52),
    );
  }
}

function hydrangea(p, far) {
  const drawLeaf = far ? leafFar : leaf;
  const rng = random(2207);
  const heads = [
    [-0.33, 0.48, 0.16, 0.24, 0x697fc9],
    [0.27, 0.46, 0.24, 0.25, 0x9a90d2],
    [0.03, 0.67, -0.15, 0.25, 0x839add],
    [0.38, 0.52, -0.2, 0.21, 0x6d99c6],
    [-0.36, 0.53, -0.22, 0.18, 0x888ad5],
  ];
  for (const [x, y, z, r, hue] of heads) {
    const start = [x * 0.5, 0.025, z * 0.5, 0.026],
      bend = [x * 0.85, y * 0.48, z * 0.86, 0.021];
    bough(p, [start, bend, [x, y, z, 0.012]], 5, 0x69884a);
    const a = Math.atan2(x, z);
    for (let i = 0; i < 5; i++) {
      const f = i / 5;
      drawLeaf(
        p,
        x * 0.88,
        bend[1] + f * 0.14,
        z * 0.88,
        a + i * 2.2,
        0.3 + rng() * 0.09,
        0.11 + rng() * 0.045,
        -0.12,
        blend(0x366b4d, 0x6f9b57, rng()),
      );
    }
    drawLeaf(p, x * 0.64, 0.18, z * 0.64, a + 0.25, 0.37, 0.14, -0.11, 0x418665);
    drawLeaf(p, x * 0.55, 0.12, z * 0.55, a + 1.8, 0.3, 0.13, -0.086, 0x559060);
    if (far) hydrangeaFarHead(p, x, y, z, r, hue);
    else mophead(p, x, y, z, r, hue, rng);
  }
}

export function makeHydrangea(p) {
  hydrangea(p, false);
}

export function makeHydrangeaFar(p) {
  hydrangea(p, true);
}

// Lobed shelves follow the branch tips. Their lower edges sag and rise in different
// places, preserving the opening underneath the main fork and the outer leaves.
function leafClump(p, x, y, z, w, h, d, shade, rng, far) {
  const lobes = 9,
    phase = rng();
  const loops = [[], [], []];
  for (let i = 0; i < lobes; i++) {
    const a = (TAU * (i + phase)) / lobes;
    const lobe = 0.84 + 0.18 * rng();
    const sag = 0.19 * Math.sin(a * 3 + phase);
    for (const [j, [rad, dy]] of [
      [0.53, -0.39],
      [1, 0.01],
      [0.61, 0.37],
    ].entries()) {
      loops[j].push([
        x + w * lobe * rad * Math.cos(a),
        y + h * (dy + sag),
        z + d * lobe * rad * Math.sin(a),
      ]);
    }
  }
  const roof = [x - w * 0.15, y + h * 0.55, z - d * 0.06],
    bottom = [x, y - h * 0.45, z];
  for (let i = 0; i < lobes; i++) {
    const n = (i + 1) % lobes;
    const lower = blend(shade, 0x9abb60, 0.06 + rng() * 0.09);
    const upper = blend(shade, 0x9abb60, 0.24 + rng() * 0.09);
    const lit = blend(shade, 0xb0c477, 0.38 + rng() * 0.07);
    if (far) {
      // Retain the irregular perimeter and its exact seed across the change of detail.
      const fringe = (q) => [x + (q[0] - x) * 1.075, q[1] - 0.025 * h, z + (q[2] - z) * 1.075];
      const edge = fringe(loops[1][i]),
        nextEdge = fringe(loops[1][n]);
      p.face([bottom, edge, nextEdge], [shade, lower, lower]);
      p.face([edge, roof, nextEdge], [upper, lit, upper]);
    } else {
      p.face([bottom, loops[0][i], loops[0][n]], shade);
      p.face([loops[0][i], loops[1][i], loops[1][n], loops[0][n]], lower);
      p.face([loops[1][i], loops[2][i], loops[2][n], loops[1][n]], upper);
      p.face([loops[2][i], roof, loops[2][n]], lit);
    }
  }
}

function citrusCrown(p, x, y, z, w, h, d, seed, far) {
  const rng = random(seed);
  // Five to seven unequal rosettes follow each branch. Drooping sprays interrupt
  // the outside edge, keeping small apertures when adjacent branches overlap.
  leafClump(p, x - w * 0.15, y + h * 0.11, z - d * 0.13, w * 0.82, h * 0.99, d * 0.82, 0x438359, rng, far);
  const count = 6,
    phase = rng() * TAU;
  for (let i = 0; i < count; i++) {
    const a = phase + (TAU * i) / count,
      ca = Math.cos(a),
      sa = Math.sin(a);
    const k = 0.73 + rng() * 0.27,
      ex = x + 0.64 * w * ca,
      ez = z + 0.61 * d * sa,
      ey = y + h * (rng() * 0.43 - 0.27);
    const shade = blend(0x397f59, 0x79a34e, rng() * 0.5);
    leafClump(p, ex, ey, ez, w * 0.53 * k, h * 0.66 * k, d * 0.62 * k, shade, rng, far);
    const tipX = ex + w * 0.31 * ca,
      tipZ = ez + d * 0.35 * sa,
      heading = Math.PI / 2 - a;
    for (let j = -1; j <= 1; j++) {
      const length = 0.24 + 0.095 * rng(),
        droop = -0.14 - 0.09 * rng(),
        tint = blend(0x4d9059, 0x98b467, 0.18 + 0.5 * rng());
      if (!far || j === 0) {
        const drawLeaf = far ? leafFar : leaf;
        drawLeaf(p, tipX, ey + h * 0.07, tipZ, heading + 0.61 * j, length, 0.071, droop, tint);
      }
    }
  }
}

function mandarin(p, x, y, z, r) {
  const profile = [
    [-0.8 * r, 0.43 * r],
    [-0.55 * r, 0.89 * r],
    [0, r],
    [0.57 * r, 0.88 * r],
    [0.79 * r, 0.45 * r],
  ];
  p.rings(x, y, z, profile, 10, [0xdb7829, 0xe48a2e, 0xf6a038, 0xf7ad43]);
  p.rings(
    x,
    y + r * 0.79,
    z,
    [
      [0, r * 0.26],
      [r * 0.12, r * 0.13],
      [r * 0.32, r * 0.09],
    ],
    5,
    0x587548,
  );
}

function mandarinFar(p, x, y, z, r) {
  const top = [x, y + r * 0.78, z],
    bottom = [x, y - r * 0.8, z];
  const rim = Array.from({ length: 6 }, (_, i) => [
    x + 1.12 * r * Math.cos((i * TAU) / 6),
    y,
    z + 1.12 * r * Math.sin((i * TAU) / 6),
  ]);
  for (let i = 0; i < 6; i++) {
    const j = (i + 1) % 6;
    p.face([rim[i], top, rim[j]], 0xf6a038);
    p.face([rim[i], rim[j], bottom], 0xe48a2e);
  }
}

function mikan(p, far) {
  const fruit = far ? mandarinFar : mandarin;
  const trunk = 0x795a45;
  bough(
    p,
    [
      [0, 0, 0, 0.24],
      [-0.1, 0.61, 0.05, 0.17],
      [-0.04, 1.16, 0.01, 0.153],
      [-0.22, 1.64, 0, 0.13],
      [-0.1, 2.3, -0.02, 0.077],
      [0.03, 3.14, -0.12, 0.024],
    ],
    far ? 5 : 8,
    trunk,
  );
  for (const [a, reach] of [
    [0.61, 0.4],
    [2.62, 0.32],
    [4.38, 0.4],
  ]) {
    const dx = Math.cos(a),
      dz = Math.sin(a);
    bough(
      p,
      [
        [dx * reach, 0.028, dz * reach, 0.052],
        [dx * 0.16, 0.1, dz * 0.14, 0.094],
        [dx * 0.055, 0.31, dz * 0.062, 0.066],
      ],
      far ? 4 : 6,
      trunk,
    );
  }
  const pads = [
    [-0.99, 1.93, 0.48, 0.89, 0.69, 0.68],
    [-1.14, 2.69, -0.17, 0.77, 0.83, 0.64],
    [0.7, 2.34, 0.55, 0.79, 0.68, 0.65],
    [0.96, 2.68, -0.26, 0.69, 0.61, 0.54],
    [-0.53, 3.01, -0.26, 0.9, 0.72, 0.66],
    [-0.18, 3.43, -0.21, 0.66, 0.61, 0.55],
  ];
  for (const [i, [x, y, z, w, h, d]] of pads.entries()) {
    const side = Math.sign(x),
      start = i % 2 === 0 ? [-0.08, 1.05, 0.02, 0.1] : [-0.19, 1.6, -0.02, 0.075];
    bough(
      p,
      [
        start,
        [side * 0.43, y - 0.74, z * 0.56, 0.084],
        [x * 0.89, y - 0.33, z, 0.055],
        [x, y + 0.05, z, 0.018],
      ],
      far ? 4 : 6,
      trunk,
    );
    citrusCrown(p, x, y, z, w, h, d, 1931 + i * 71, far);
    const rng = random(304 + i * 7);
    for (let f = 0; f < 4; f++) {
      const a = i * 0.73 + f * 2.38,
        ca = Math.cos(a),
        sa = Math.sin(a);
      const frac = 0.66 + 0.31 * rng(),
        fx = x + w * frac * ca,
        fz = z + d * frac * sa;
      const fy = y - h * (0.28 + 0.25 * rng()),
        size = 0.088 + 0.034 * rng();
      const sprig = [
        [x + (fx - x) * 0.66, y - h * 0.12, z + (fz - z) * 0.66, 0.022],
        [fx - 0.045 * ca, fy + 0.2, fz - 0.045 * sa, 0.014],
        [fx, fy + size * 0.82, fz, 0.009],
      ];
      if (far) {
        const [tx, ty, tz] = sprig[0];
        p.face(
          [
            [tx - 0.012, ty, tz],
            [tx + 0.012, ty, tz],
            [fx, fy + size * 0.6, fz],
          ],
          0x647a49,
        );
      } else bough(p, sprig, 4, 0x647a49);
      fruit(p, fx, fy, fz, size);
      if (f === i % 4) {
        fruit(p, fx + 0.12, fy + 0.09, fz - 0.045, size * 0.81);
        if (!far) leaf(p, fx, fy + 0.19, fz, Math.PI / 2 - a + 0.7, 0.17, 0.042, -0.11, 0x669656);
      }
    }
  }
}

export function makeMikanTree(p) {
  mikan(p, false);
}
export function makeMikanTreeFar(p) {
  mikan(p, true);
}
