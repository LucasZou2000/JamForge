import { C, TAU, blend, mix, random, smooth } from './world-art.js';
import { coast, roadX, terrain } from './world-ground.js';

const rockColors = [0x5c6968, 0x71827c, 0x89928a, 0x9ba294];
const ochreRock = [0x6f6257, 0x8a7661, 0xaa8b6b, 0xb4a080];
function outcrop(p, w, h, d, seed, colors = rockColors, grassy = false, lean = 0.18) {
  const rng = random(seed),
    n = 8;
  const rim = Array.from({ length: n }, (_, i) => {
    const a = (TAU * (i + 0.24 * rng())) / n,
      rr = 0.76 + rng() * 0.36;
    return [Math.sin(a) * rr, Math.cos(a) * rr, rng() - 0.5];
  });
  const contour = (radius, level, dx) =>
    rim.map(([x, z, j]) => [
      x * w * radius + dx,
      h * (level + j * 0.16 + x * 0.18 + z * 0.06),
      z * d * radius,
    ]);
  const bands = [
    contour(0.91, -0.52, -h * 0.08),
    contour(1, 0.15, 0),
    contour(0.93, 0.43, h * lean * 0.4),
    contour(0.94, 0.49, h * lean * 0.5),
    contour(0.74, 0.8, h * lean),
    contour(0.43, 1, h * (lean + 0.15)),
  ];
  for (let j = 0; j < bands.length - 1; j++)
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n,
        low = bands[j],
        up = bands[j + 1];
      let tone = [colors[0], colors[1], blend(colors[1], colors[0], 0.31), colors[2], colors[3]][j];
      tone = blend(tone, i % 3 === 2 ? 0xb7afa0 : 0x68766d, rng() * 0.2);
      p.face([low[i], low[k], up[k], up[i]], tone);
    }
  const cap = bands.at(-1),
    top = [h * (lean + 0.22), h * 1.063, -d * 0.085];
  for (let i = 0; i < n; i++) p.face([cap[i], cap[(i + 1) % n], top], grassy ? 0x80956f : colors[3]);
}
function crystal(p, x, y, z, h, w, seed) {
  const rng = random(seed),
    dx = (rng() - 0.39) * h * 0.8,
    dz = (rng() - 0.48) * h * 0.5,
    n = 5;
  const rim = (level, s, shift) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i * TAU) / n + seed * 0.63;
      return [x + Math.sin(a) * w * s + dx * shift, y + h * level, z + Math.cos(a) * w * s + dz * shift];
    });
  const bot = rim(-0.05, 0.8, 0),
    mid = rim(0.68, 1, 0.6),
    tip = [x + dx, y + h, z + dz];
  const tones = [0xcd8535, 0xf4b94e, 0xffd36e, 0xd3973f, 0xaf7034];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    p.face([bot[i], bot[j], mid[j], mid[i]], tones[(i + seed) % n]);
    p.face([mid[i], mid[j], tip], blend(tones[(i + seed) % n], 0xffdf8b, 0.35));
  }
}
function amberSeam(art, x, z, size, seed) {
  const base = terrain(x, z),
    p = art.at(x, base, z, -0.48 + (seed % 3) * 0.17);
  outcrop(p, size * 1.08, size * 0.79, size * 0.71, seed, ochreRock, false, 0.24);
  crystal(p, -0.28 * size, 0.42 * size, 0.13 * size, size * 0.93, size * 0.16, seed + 3);
  crystal(p, 0.13 * size, 0.57 * size, 0.05 * size, size * 1.12, size * 0.2, seed + 7);
  crystal(p, 0.37 * size, 0.41 * size, -0.12 * size, size * 0.65, size * 0.13, seed + 12);
  const foot = p.at(-size * 0.65, -0.04 * size, 0.13 * size, -0.45);
  outcrop(foot, size * 0.67, size * 0.38, size * 0.51, seed + 2, ochreRock);
  outcrop(
    p.at(size * 0.68, -0.06 * size, -size * 0.2, 0.7),
    size * 0.5,
    size * 0.42,
    size * 0.57,
    seed + 7,
    rockColors,
  );
  // Amber veins follow the dip of the bedding into the smaller talus pieces.
  p.face(
    [
      [-size * 0.61, 0.47 * size, 0.49 * size],
      [-size * 0.28, 0.54 * size, 0.55 * size],
      [size * 0.24, 0.66 * size, 0.47 * size],
      [size * 0.05, 0.64 * size, 0.49 * size],
      [-size * 0.32, 0.5 * size, 0.56 * size],
    ],
    C.gold,
  );
  art.circle(x, z, size * 0.91);
}
function treeCrown(p, x, y, z, rx, h, rz, seed, tint) {
  const rng = random(seed),
    n = 8,
    base = [];
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.2 * rng()) * TAU) / n,
      r = 0.87 + 0.26 * rng();
    base.push([Math.sin(a) * r, Math.cos(a) * r, rng()]);
  }
  const layer = (s, ht, shift, wave) =>
    base.map(([cx, cz, j]) => [x + rx * cx * s + shift, y + h * (ht + wave * j), z + rz * cz * s]);
  const rim = [
    layer(0.4, -0.15, -rx * 0.12, 0.17),
    layer(1, 0.17, -rx * 0.04, 0.21),
    layer(0.82, 0.55, rx * 0.16, 0.22),
    layer(0.36, 0.86, rx * 0.28, 0.12),
  ];
  const tip = [x + rx * 0.31, y + h, z - rz * 0.14];
  p.face([...rim[0]].reverse(), 0x445e53);
  for (let i = 0; i < n; i++) {
    const k = (i + 1) % n;
    for (let j = 0; j < 3; j++) {
      const c = blend([0x3e5850, tint, blend(tint, 0x9da37b, 0.31)][j], 0x8fa079, rng() * 0.19);
      p.face([rim[j][i], rim[j][k], rim[j + 1][k], rim[j + 1][i]], c);
    }
    p.face([rim[3][i], rim[3][k], tip], blend(tint, 0xabb185, 0.36));
  }
}
function pine(art, x, z, h, seed, collide = true) {
  const y = terrain(x, z),
    p = art.at(x, y, z),
    rng = random(seed);
  const bend = h * (0.07 + 0.1 * rng()),
    trunk = h * 0.049;
  p.rings(
    0,
    0,
    0,
    [
      [-0.12, trunk * 1.39],
      [h * 0.14, trunk],
      [h * 0.44, trunk * 0.72, trunk * 0.74, 0.02 * h, 0],
      [h * 0.69, trunk * 0.46, trunk * 0.5, bend, -h * 0.025],
      [h * 0.88, trunk * 0.16, trunk * 0.17, bend + h * 0.05, -h * 0.03],
    ],
    7,
    [0x695848, 0x695548, 0x765e4b, 0x877159],
    0.3,
  );
  const tint = [0x4a6556, 0x567259, 0x48675e, 0x587361, 0x647b60][seed % 5];
  const count = 3 + (seed % 2);
  for (let j = 0; j < count; j++) {
    const a = j * 2.4 + seed * 0.2,
      len = h * (0.16 + 0.12 * rng());
    const dx = Math.cos(a) * len * (1 - j * 0.13) + bend,
      dz = Math.sin(a) * len * (1 - j * 0.19);
    const row = h * (0.52 + 0.09 * j);
    p.beam(
      [bend * 0.65, row - h * 0.13, 0],
      [dx, row + h * 0.05, dz],
      trunk * (0.74 - 0.1 * j),
      trunk * (0.64 - 0.08 * j),
      0x6f5a4b,
    );
    const span = h * (0.25 + 0.1 * rng()) * (1 - 0.13 * j);
    treeCrown(
      p,
      dx,
      row,
      dz,
      span,
      h * (0.19 + 0.06 * rng()),
      span * (0.64 + 0.2 * rng()),
      seed + j * 13,
      tint,
    );
  }
  treeCrown(p, bend + h * 0.05, h * 0.78, -h * 0.035, h * 0.21, h * 0.22, h * 0.18, seed + 61, tint);
  if (collide) art.circle(x, z, trunk * 1.12);
}
function juniper(art, x, z, size, seed) {
  const y = terrain(x, z),
    p = art.at(x, y, z),
    tint = seed % 4 === 0 ? 0x93765f : 0x687c5b;
  for (let i = 0; i < 3; i++) {
    const a = seed + i * 2.4;
    treeCrown(
      p,
      Math.cos(a) * size * 0.42,
      0.14 * size,
      Math.sin(a) * size * 0.37,
      size * (0.46 + i * 0.11),
      size * (0.55 + i * 0.11),
      size * 0.48,
      seed + i * 3,
      tint,
    );
  }
}
function grass(art, x, z, spread, h, rng, tint) {
  const y = terrain(x, z),
    p = art.at(x, y, z);
  const count = 4 + Math.floor(rng() * 5);
  for (let j = 0; j < count; j++) {
    const u = (rng() - 0.5) * spread,
      v = (rng() - 0.5) * spread,
      angle = rng() * TAU;
    const half = (0.045 + 0.052 * rng()) * Math.sqrt(h),
      w = Math.cos(angle) * half,
      d = Math.sin(angle) * half;
    const hh = h * (0.45 + 0.64 * rng()),
      lean = 0.08 + h * (0.15 + 0.24 * rng()),
      tip = [u + lean, hh, v + (rng() - 0.5) * h * 0.39];
    const baseline = terrain(x + u, z + v) - y;
    tip[1] += baseline;
    p.face(
      [[u - w, baseline - 0.025, v - d], [u + w, baseline - 0.025, v + d], tip],
      j % 3 === 0 ? blend(tint, 0xdfbf76, 0.32) : tint,
    );
    if (j === 0 && h > 0.55) {
      const b = [tip[0] - 0.08, tip[1] - 0.12, tip[2]],
        c = [tip[0] + 0.07, tip[1] + 0.15, tip[2] - 0.03];
      p.face([b, [tip[0] + 0.047, tip[1] - 0.01, tip[2] + 0.038], c], 0xb89757);
    }
  }
}
function heather(art, x, z, rng) {
  const p = art.at(x, terrain(x, z), z),
    tone = rng() > 0.48 ? 0x9e8792 : 0xaa8b88;
  for (let j = 0; j < 8; j++) {
    const dx = (rng() - 0.5) * 0.9,
      dz = (rng() - 0.5) * 0.77,
      h = 0.13 + rng() * 0.25,
      half = 0.03 + 0.026 * rng();
    const base = terrain(x + dx, z + dz) - p.y,
      lean = 0.04 + rng() * 0.1;
    p.face(
      [
        [dx - half, base, dz],
        [dx + half, base, dz],
        [dx + lean, base + h * 0.94, dz + 0.02],
      ],
      0x758366,
    );
    p.face(
      [
        [dx + lean - 0.048, base + h * 0.66, dz + 0.024],
        [dx + lean + 0.036, base + h * 0.58, dz + 0.018],
        [dx + lean + 0.065, base + h * 0.92, dz],
        [dx + lean + 0.02, base + h * 1.1, dz - 0.04],
      ],
      tone,
    );
  }
}
function marker(art, x, z, broken, seed) {
  const y = terrain(x, z),
    p = art.at(x, y, z, (seed % 5) * 0.14);
  const h = broken ? 1.03 : 1.66;
  outcrop(p, 0.58, 0.34, 0.48, seed, rockColors);
  p.rings(
    0,
    0.12,
    0,
    [
      [0, 0.32, 0.27],
      [0.17, 0.35, 0.29],
      [h * 0.72, 0.27, 0.25, 0.06],
      [h, 0.23, 0.21, 0.12],
    ],
    5,
    [C.slateStone, 0x7f8a7e, C.warmStone],
    0.21,
  );
  if (!broken) {
    p.face(
      [
        [-0.15, h * 0.7, 0.25],
        [0.12, h * 0.88, 0.25],
        [0.26, h * 0.79, 0.24],
        [-0.03, h * 0.59, 0.26],
      ],
      C.gold,
    );
    crystal(p, 0.11, h + 0.04, 0, 0.34, 0.11, seed);
  }
  art.circle(x, z, 0.41);
}
function ruins(art, x, z) {
  const p = art.at(x, terrain(x, z) - 0.12, z, -0.45);
  for (const [dx, dz, r, h, s] of [
    [-2.62, 0, 1.16, 3.85, 5],
    [0.38, 0.4, 0.86, 2.2, 24],
    [2.07, -0.9, 0.69, 1.29, 3],
    [-1.7, -2.2, 0.66, 1.06, 18],
  ]) {
    const q = p.at(dx, 0, dz);
    outcrop(q, r, h * 0.27, r * 0.83, s, rockColors, true);
    q.rings(
      0,
      h * 0.15,
      0,
      [
        [0, r * 0.64, r * 0.54],
        [0.28, r * 0.68, r * 0.58],
        [h * 0.52, r * 0.53, r * 0.43, 0.11],
        [h * 0.68, r * 0.52, r * 0.44, 0.08],
        [h * 0.76, r * 0.6, r * 0.53, 0.12],
        [h * 0.83, r * 0.48, r * 0.42, 0.17],
      ],
      5,
      [C.darkStone, 0x859084, 0x728378, C.lightStone, C.warmStone],
      0.4,
    );
    if (h > 3) {
      q.rings(
        0.11,
        h * 0.96,
        0,
        [
          [0, r * 0.51, r * 0.44],
          [0.22, r * 0.59, r * 0.5],
          [0.4, r * 0.72, r * 0.46, 0.25],
          [0.58, r * 0.55, r * 0.4, 0.52],
        ],
        5,
        [C.darkStone, C.warmStone, 0xaab098],
        0.4,
      );
      q.face(
        [
          [0.04, h * 0.57, 0.54],
          [-0.18, h * 0.45, 0.54],
          [0.08, h * 0.32, 0.55],
          [0.29, h * 0.46, 0.52],
        ],
        0xbfa575,
      );
    }
    const [wx, , wz] = q.point(0, 0, 0);
    art.circle(wx, wz, r * 0.76);
  }
}
function ruts(art) {
  const rng = random(267);
  for (let z = -64; z < -11; z += 0.73)
    for (const side of [-1, 1]) {
      if (rng() < 0.11) continue;
      const x = roadX(z) + side * (0.84 + 0.07 * Math.sin(z * 0.57)),
        p = art.surface(x, 0, z);
      const width = 0.061 + rng() * 0.09,
        l = 0.41 + rng() * 0.25;
      const make = (u, v) => [u, terrain(x + u, z + v) + 0.021, v];
      const shift = roadX(z + l) - roadX(z);
      p.face(
        [make(-width, 0), make(width, 0), make(shift + width * 0.68, l), make(shift - width * 0.67, l)],
        rng() < 0.67 ? 0xb49974 : 0xcab48a,
      );
    }
}
function hillRidge(art, direction, origin, peaks) {
  const control = [];
  const acrossX = direction !== 'east';
  const far = direction === 'north' ? -1 : 1;
  for (let i = 0; i < peaks.length; i++) {
    const [v, h] = peaks[i];
    const foot = acrossX ? [-66 + v, origin] : [origin, -90 + v];
    const side = i % 2 ? 0.8 : -0.7;
    const layers = [
      [-1.0, terrain(...foot) - 1.4],
      [6 + side, h * 0.33],
      [13 - side * 2, h * 0.65],
      [21 + side * 3, h],
    ];
    control.push(
      layers.map(([offset, height], r) =>
        acrossX
          ? [foot[0] + Math.sin(i * 3.4 + r) * 1.6, height, foot[1] + far * offset]
          : [foot[0] + far * offset, height, foot[1] + Math.sin(i * 3.4 + r) * 1.6],
      ),
    );
  }
  for (let i = 0; i < control.length - 1; i++) {
    const low = control[i],
      high = control[i + 1],
      p = art.at((low[1][0] + high[1][0]) / 2, 0, (low[1][2] + high[1][2]) / 2);
    const loc = (v) => [v[0] - p.x, v[1], v[2] - p.z];
    for (let j = 0; j < 3; j++) {
      const c = [0x789081, 0x7a9186, 0x81958e][j];
      p.face([loc(low[j]), loc(high[j]), loc(high[j + 1])], blend(c, 0xabb29d, (i % 3) * 0.105));
      p.face([loc(low[j]), loc(high[j + 1]), loc(low[j + 1])], blend(c, 0x627e7c, (i % 4) * 0.072));
    }
  }
}
function hinterland(art) {
  hillRidge(art, 'north', -78, [
    [-20, 9],
    [0, 11],
    [9, 10],
    [17, 14],
    [28, 13],
    [41, 21],
    [49, 20],
    [58, 29],
    [67, 23],
    [77, 25],
    [86, 17],
    [94, 17],
    [108, 23],
    [116, 21],
    [130, 12],
    [157, 15],
  ]);
  hillRidge(art, 'south', 47, [
    [25, -2.8],
    [32, -2.2],
    [39, 0.1],
    [48, 5.2],
    [57, 7.3],
    [67, 6.7],
    [79, 10],
    [91, 9],
    [102, 13],
    [114, 10],
    [126, 14],
    [140, 12],
    [153, 11],
  ]);
  hillRidge(art, 'east', 62, [
    [-18, 11],
    [0, 15],
    [12, 19],
    [20, 16],
    [30, 20],
    [46, 15],
    [58, 22],
    [71, 25],
    [81, 18],
    [96, 17],
    [110, 22],
    [123, 18],
    [135, 14],
    [160, 15],
  ]);
  for (const [x, z, w, h, d, seed] of [
    [-51, -55, 7, 7.3, 5, 52],
    [-56, -61, 5, 4.3, 3.4, 99],
    [-69, -46, 9, 5, 6.2, 54],
    [-55, -16, 3.1, 5.3, 3.9, 63],
    [-59, -21, 6.2, 6.7, 3.6, 23],
    [-72, 1, 13, 6.9, 6, 13],
    [-58, 36, 7.3, 4.7, 4.7, 31],
    [-64, 31, 2.5, 2.8, 2.5, 89],
    [-78, 50, 10, 6.6, 5.6, 79],
  ]) {
    const p = art.at(x, -2.58, z, 0.33);
    const coastal = [0x546e71, 0x6a8281, 0x849187, 0x99a18d];
    outcrop(p, w, h, d, seed, coastal, true, 0.28);
    outcrop(p.at(-w * 0.68, -0.44, d * 0.17, 0.72), w * 0.45, h * 0.43, d * 0.58, seed + 21, coastal);
    outcrop(p.at(w * 0.72, -0.38, -d * 0.14, -0.4), w * 0.48, h * 0.52, d * 0.43, seed + 35, coastal);
  }
  const coastRng = random(1736);
  for (let z = -74; z < 38; z += 4.8 + coastRng() * 4.4) {
    if (Math.abs(z - 5.4) < 5.0) continue;
    const x = coast(z) - 1.3 - coastRng() * 2.5,
      w = 0.7 + coastRng() * 1.34;
    const p = art.at(x, -2.43, z, coastRng() * 0.83);
    outcrop(p, w, w * (0.76 + coastRng() * 0.42), w * 1.3, Math.floor(coastRng() * 997), rockColors);
    outcrop(
      p.at(-w * 0.96, 0, w * 0.5, 0.58),
      w * 0.53,
      w * 0.52,
      w * 0.73,
      Math.floor(coastRng() * 997),
      rockColors,
    );
  }
}
export function buildMoor(art) {
  hinterland(art);
  ruts(art);
  for (const args of [
    [-5.5, -17.1, false, 2],
    [6.75, -23.4, false, 5],
    [-4.1, -29.7, true, 9],
    [-8.72, -37.2, false, 42],
    [6.0, -38.7, true, 24],
    [7.0, -56, false, 12],
    [10.0, -61.9, true, 18],
  ])
    marker(art, ...args);
  ruins(art, -13.8, -43.7);
  for (const args of [
    [11.5, -39.7, 2.53, 32],
    [14.7, -41.1, 3.46, 49],
    [14.5, -35.8, 1.3, 22],
    [-10.9, -33.3, 1.39, 63],
    [-11.5, -52.0, 2.46, 12],
    [7.25, -59.5, 1.7, 125],
    [23.4, -64.9, 3.31, 53],
    [-21.8, -60.1, 3.13, 66],
    [21, -29.5, 1.73, 17],
  ])
    amberSeam(art, ...args);
  const rng = random(9927);
  const pineLots = [
    [-15, -19.5, 6.0],
    [-19.2, -21.4, 6.8],
    [12.3, -18.4, 6.1],
    [17.1, -23.5, 6.9],
    [-21.5, -34.5, 5.6],
    [-20.2, -38.4, 5.2],
    [21.0, -48.2, 6.4],
    [24.6, -42.8, 7.5],
    [-23.0, -53.9, 6.8],
    [-14.5, -63.1, 5.5],
    [-17.1, -68.0, 7.5],
    [23, -60, 7.2],
    [32.3, -56.7, 8.2],
    [-4.5, -69.0, 4.4],
    [-25.6, 22.7, 5.5],
    [23.4, 29.5, 5.9],
    [17.9, 30.8, 4.7],
    [-17.2, 29.4, 5.1],
  ];
  for (let i = 0; i < pineLots.length; i++) pine(art, ...pineLots[i], 103 + i * 7);
  for (let i = 0; i < 130; i++) {
    const x = -25 + rng() * 83,
      z = -76 + rng() * 112;
    if ((x < 30 && z > -56) || (x < 21 && z > -69) || x < coast(z) + 4 || Math.abs(x - roadX(z)) < 7.5)
      continue;
    const h = 3.8 + 2.9 * rng();
    pine(art, x, z, h, 552 + i * 9);
  }
  for (let i = 0; i < 160; i++) {
    const z = -76 + rng() * 109,
      x = -36 + rng() * 86;
    if (x < coast(z) + 0.6 || (z > -12 && x < 26) || Math.abs(x - roadX(z)) < 3.5) continue;
    if (Math.abs(x) < 10 && z < -29 && z > -55) continue;
    const scale = 0.45 + rng() * 0.86;
    if (i % 4 === 0) {
      const h = scale * (0.7 + 0.53 * rng()),
        p = art.at(x, terrain(x, z), z, rng() * TAU);
      outcrop(p, scale * 1.35, h, scale * 0.9, 635 + i * 7, rockColors, i % 3 === 0);
      if (h > 0.8) art.circle(x, z, scale * 0.77);
    } else juniper(art, x, z, scale, 731 + i * 3);
  }
  for (let i = 0; i < 2550; i++) {
    const z = -77 + rng() * 119,
      x = -34 + rng() * 86;
    if (x < coast(z) + 1 || (z > -12 && x < 25)) continue;
    const d = Math.abs(x - roadX(z)),
      bank = Math.sin(x * 0.43 + z * 0.22) + Math.sin(z * 0.38 - x * 0.09);
    if (d < 1.83 || (bank < -0.51 && rng() < 0.69)) continue;
    const tint = [0x89955e, 0x9ea16a, 0xaf9e69, 0x888f62, 0xb29b68, 0x8e9973][Math.floor(rng() * 6)];
    const scale = (0.24 + rng() * 0.55) * smooth(1.37, 3.7, d);
    grass(art, x, z, 0.52 + rng(), scale, rng, tint);
    if (i % 11 === 0 && d > 2.6) heather(art, x + 0.43, z - 0.16, rng);
  }
  for (let n = 0; n < 105; n++) {
    const z = -75 + rng() * 63,
      x = roadX(z) + (rng() - 0.5) * 6,
      p = art.at(x, terrain(x, z), z),
      s = 0.056 + rng() * 0.18;
    outcrop(p, s, s * 0.35, s * 0.72, n + 13, [0xa19378, 0xb0a184, 0xbcae91, 0xcab795]);
  }
}
