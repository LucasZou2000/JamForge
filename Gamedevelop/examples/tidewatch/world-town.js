import { C, TAU, blend, mix, random } from './world-art.js';
import { deckY, dock, seaLevel, terrain } from './world-ground.js';
import { cord, makeCarpBanner, makeFishingSkiff, makeNetRack, skiffBowTie, skiffSternTie } from './sunny-wharf.js';
import { makeFishStall, makeIceCrate } from './sunny-market.js';
import { makePostBox, makeHarborLantern } from './sunny-post.js';
import { makeHydrangea, makeMikanTree, makeHydrangeaFar, makeMikanTreeFar } from './sunny-flora.js';

const stones = [0x9ea59a, 0xafb2a4, 0xa3aa9f, 0xb2b2a0, 0xa4a99d, 0xb7b6a3];
const slates = {
  green: [0x346267, 0x3b6c6b, 0x477876, 0x396b6c, 0x42706e, 0x56827a],
  blue: [0x3f5860, 0x52696e, 0x576f73, 0x49626a, 0x607977, 0x4a646b],
  clay: [0x975347, 0xa15d4b, 0xaa6954, 0xa2604c, 0xb16a51, 0xa3614b],
};
function crest(p, x, y, z, r) {
  const q = p.at(x, y, z);
  const disk = (radius, depth, color, n = 12) => {
    const points = [];
    for (let i = 0; i < n; i++)
      points.push([Math.sin((TAU * i) / n) * radius, Math.cos((TAU * i) / n) * radius, depth]);
    q.face(points, color);
  };
  disk(r, 0, C.shine);
  disk(r * 0.86, 0.016, C.deepCloth);
  for (let i = 0; i < 4; i++) {
    const a = (i * TAU) / 4,
      dx = Math.sin(a),
      dy = Math.cos(a),
      l = i % 2 ? 0.55 : 0.73;
    q.face(
      [
        [dx * r * l, dy * r * l, 0.034],
        [dx * r * 0.15 - dy * r * 0.14, dy * r * 0.15 + dx * r * 0.14, 0.034],
        [0, 0, 0.034],
      ],
      C.shine,
    );
    q.face(
      [
        [dx * r * l, dy * r * l, 0.034],
        [0, 0, 0.034],
        [dx * r * 0.15 + dy * r * 0.14, dy * r * 0.15 - dx * r * 0.14, 0.034],
      ],
      C.gold,
    );
  }
}
function banner(p, x, y, z, w, h, base = C.cloth) {
  const q = p.at(x, y, z);
  q.beam([-w * 0.65, 0.09, 0.04], [w * 0.65, 0.09, 0.04], 0.13, 0.13, C.copper);
  const xs = [-0.5, -0.28, 0, 0.28, 0.5],
    lower = [0.89, 1, 0.76, 1, 0.89];
  for (let i = 0; i < 4; i++) {
    const a = xs[i] * w,
      b = xs[i + 1] * w,
      za = 0.055 * Math.sin(i * 1.9),
      zb = 0.055 * Math.sin((i + 1) * 1.9);
    const tone = i % 2 ? base : blend(base, C.deepCloth, 0.19);
    q.face(
      [
        [a, 0, 0],
        [b, 0, 0],
        [b, -h * lower[i + 1], zb + 0.1],
        [a, -h * lower[i], za + 0.1],
      ],
      tone,
    );
    q.face(
      [
        [a, -h * lower[i] + 0.1, za + 0.105],
        [b, -h * lower[i + 1] + 0.1, zb + 0.105],
        [b, -h * lower[i + 1], zb + 0.105],
        [a, -h * lower[i], za + 0.105],
      ],
      C.flax,
    );
  }
  const k = w * 0.32,
    cy = -h * 0.4;
  q.face(
    [
      [0, cy + k, 0.16],
      [k * 0.67, cy, 0.16],
      [0, cy - k, 0.16],
      [-k * 0.67, cy, 0.16],
    ],
    C.shine,
  );
  q.face(
    [
      [0, cy + k * 0.5, 0.17],
      [k * 0.3, cy, 0.17],
      [0, cy - k * 0.5, 0.17],
      [-k * 0.3, cy, 0.17],
    ],
    base,
  );
}
function flag(p, x, y, z, scale = 1, color = C.cloth, heading = 0.25) {
  const q = p.at(x, y, z, heading),
    h = 2.1 * scale,
    w = 2.3 * scale;
  q.rings(
    0,
    0,
    0,
    [
      [0, 0.055 * scale],
      [h, 0.045 * scale],
      [h + 0.13 * scale, 0.008],
    ],
    7,
    C.copper,
  );
  const top = h - 0.18 * scale;
  const strip = (a, b, loA, loB, tone) => {
    const pos = (u, v) => [
      u * w,
      top + 0.1 * scale * Math.sin(u * 5) - v * scale,
      u * 0.18 * scale + 0.23 * scale * Math.sin(u * 5.3),
    ];
    q.face([pos(a, 0), pos(b, 0), pos(b, loB), pos(a, loA)], tone);
  };
  strip(0, 0.37, 0.76, 0.73, color);
  strip(0.37, 0.68, 0.73, 0.61, blend(color, C.chalk, 0.12));
  const end = (u, v) => [
    u * w,
    top + 0.1 * scale * Math.sin(u * 5) - v * scale,
    u * 0.18 * scale + 0.23 * scale * Math.sin(u * 5.3),
  ];
  q.face([end(0.68, 0), end(1.13, 0.07), end(0.83, 0.29), end(0.68, 0.32)], color);
  q.face([end(0.68, 0.3), end(0.83, 0.29), end(1.03, 0.58), end(0.68, 0.61)], color);
  q.face([end(0.05, 0.1), end(0.09, 0.1), end(0.09, 0.66), end(0.05, 0.66)], C.shine);
}
function roundWindow(p, x, y, z, r) {
  const q = p.at(x, y, z);
  const loop = (radius, depth, tint) =>
    q.face(
      Array.from({ length: 12 }, (_, i) => [
        Math.sin((TAU * i) / 12) * radius,
        Math.cos((TAU * i) / 12) * radius,
        depth,
      ]),
      tint,
    );
  loop(r, 0, C.lightWood);
  loop(r * 0.78, 0.012, C.night);
  q.box(0, 0, 0.032, r * 1.46, 0.09, 0.04, C.oak);
  q.box(0, 0, 0.032, 0.09, r * 1.46, 0.04, C.oak);
}
function windowBay(p, x, y, z, w, h, shutters = true) {
  const q = p.at(x, y, z),
    peak = h * 0.13;
  const arched = (size, height, depth, c) => {
    const half = size * 0.5;
    q.face(
      [
        [-half, 0, depth],
        [half, 0, depth],
        [half, height - peak, depth],
        [0, height, depth],
        [-half, height - peak, depth],
      ],
      c,
    );
  };
  arched(w + 0.17, h + 0.11, 0.019, C.timber);
  arched(w, h, 0.034, C.night);
  const inset = q.at(0, h * 0.11, 0.052);
  inset.face(
    [
      [-w * 0.32, 0.05, 0],
      [w * 0.32, 0.05, 0],
      [w * 0.32, h * 0.56, 0],
      [0, h * 0.75, 0],
      [-w * 0.32, h * 0.56, 0],
    ],
    C.blueGlass,
  );
  q.box(0, h * 0.46, 0.09, 0.075, h * 0.76, 0.055, C.lightWood);
  q.box(0, h * 0.36, 0.09, w * 0.78, 0.073, 0.055, C.oak);
  q.box(0, -0.055, 0.09, w + 0.35, 0.14, 0.24, C.oak);
  if (shutters)
    for (const side of [-1, 1]) {
      q.box(side * w * 0.72, h * 0.41, 0.105, w * 0.31, h * 0.87, 0.1, C.patina, 0, side * 0.19);
      q.box(side * w * 0.72, h * 0.23, 0.16, w * 0.3, 0.068, 0.062, C.roofShadow);
      q.box(side * w * 0.72, h * 0.61, 0.16, w * 0.3, 0.068, 0.062, C.roofShadow);
    }
}
function roof(p, w, d, eave, rise, palette, rng) {
  const half = w / 2 + 0.38,
    end = d / 2 + 0.46,
    tiles = slates[palette];
  const sample = (s, t, z, lift = 0) => [
    s * (half * (1 - t)),
    eave + rise * t - 0.2 * Math.sin(Math.PI * t) + lift,
    z,
  ];
  for (const side of [-1, 1]) {
    // The waterproof backing follows the same concave eave as the courses laid on top.
    for (let strip = 0; strip < 12; strip++) {
      const t = strip / 12,
        next = (strip + 1) / 12;
      p.face(
        [sample(side, t, -end), sample(side, t, end), sample(side, next, end), sample(side, next, -end)],
        C.roofShadow,
      );
    }
    p.box(side * half, eave - 0.085, 0, 0.15, 0.2, end * 2 + 0.04, C.timber);
    const rows = Math.max(5, Math.round(Math.hypot(half, rise) / 0.54));
    for (let row = 0; row < rows; row++) {
      const lo = row / rows + 0.003,
        hi = (row + 1) / rows - 0.003;
      const count = Math.ceil((end * 2) / 0.88),
        span = (end * 2) / count,
        offset = (row % 2) * span * 0.5;
      for (let k = -1; k < count; k++) {
        const a = Math.max(-end, -end + k * span + offset) + 0.012;
        const b = Math.min(end, -end + (k + 1) * span + offset) - 0.012;
        if (b - a < 0.07) continue;
        const col = tiles[Math.floor(rng() * tiles.length)],
          tip = (b - a) * 0.075;
        const lip = 0.032;
        p.face(
          [
            sample(side, lo, a + tip, lip),
            sample(side, lo, b - tip, lip),
            sample(side, lo + 0.018, b, lip),
            sample(side, hi, b, 0.021),
            sample(side, hi, a, 0.021),
            sample(side, lo + 0.018, a, lip),
          ],
          col,
        );
      }
    }
    for (const face of [-1, 1])
      p.beam(sample(side, 0, end * face), sample(side, 1, end * face), 0.17, 0.2, C.lightWood);
  }
  p.box(0, eave + rise + 0.045, 0, 0.2, 0.16, end * 2 + 0.13, C.roofEdge);
}
function door(p, z, w = 1.2, h = 2.05) {
  const outer = (width, height, front, tint) => {
    const a = width / 2;
    p.face(
      [
        [-a, 0.1, front],
        [a, 0.1, front],
        [a, height - 0.3, front],
        [a * 0.67, height - 0.07, front],
        [0, height, front],
        [-a * 0.67, height - 0.07, front],
        [-a, height - 0.3, front],
      ],
      tint,
    );
  };
  outer(w + 0.28, h + 0.17, z + 0.037, C.lightWood);
  outer(w, h, z + 0.052, C.night);
  outer(w * 0.83, h * 0.94, z + 0.066, C.timber);
  for (let i = -1; i <= 1; i++) p.box(i * w * 0.22, h * 0.43, z + 0.083, 0.025, h * 0.7, 0.025, C.beam);
  p.box(w * 0.21, h * 0.47, z + 0.096, 0.08, 0.11, 0.055, C.shine);
  p.box(0, 0.105, z + 0.17, w + 0.42, 0.16, 0.47, C.lightStone);
}
function shopSign(p, x, y, z, fish) {
  const arm = p.at(x, y, z);
  arm.beam([0, 0, 0], [0, 0, 1.12], 0.1, 0.13, C.iron);
  arm.beam([0, -0.38, 0.05], [0, 0.015, 0.79], 0.075, 0.075, C.copper);
  for (const u of [0.4, 0.93]) arm.beam([0, 0, u], [0, -0.26, u], 0.034, 0.034, C.iron);
  const q = arm.at(0, -0.57, 0.66, Math.PI / 2),
    w = 0.82,
    h = 0.64;
  for (const side of [-1, 1]) {
    const d = side * 0.057;
    q.face(
      [
        [-w * 0.51, h * 0.46, d],
        [w * 0.51, h * 0.46, d],
        [w * 0.55, -h * 0.17, d],
        [0, -h * 0.58, d],
        [-w * 0.55, -h * 0.17, d],
      ],
      C.oak,
    );
    q.face(
      [
        [-w * 0.45, h * 0.37, d * 1.08],
        [w * 0.45, h * 0.37, d * 1.08],
        [w * 0.47, -h * 0.13, d * 1.08],
        [0, -h * 0.46, d * 1.08],
        [-w * 0.47, -h * 0.13, d * 1.08],
      ],
      fish ? C.deepCloth : C.burgundy,
    );
    if (fish) {
      q.face(
        [
          [-0.24, 0, d * 1.3],
          [-0.06, 0.113, d * 1.3],
          [0.13, 0.062, d * 1.3],
          [0.2, 0, d * 1.3],
          [0.08, -0.096, d * 1.3],
          [-0.08, -0.09, d * 1.3],
        ],
        C.flax,
      );
      q.face(
        [
          [0.13, 0, d * 1.3],
          [0.29, 0.105, d * 1.3],
          [0.29, -0.092, d * 1.3],
        ],
        C.shine,
      );
      q.face(
        [
          [-0.139, 0.036, d * 1.4],
          [-0.1, 0.036, d * 1.4],
          [-0.121, 0.005, d * 1.4],
        ],
        C.beam,
      );
    } else
      q.face(
        [
          [0, 0.17, d * 1.3],
          [0.13, 0, d * 1.3],
          [0, -0.17, d * 1.3],
          [-0.13, 0, d * 1.3],
        ],
        C.shine,
      );
  }
}
function oriel(p, w, front, floor) {
  const q = p.at(0, floor + 0.22, front + 0.06),
    a = w * 0.121;
  const footprint = [
    [-a, 0],
    [-a, 0.38],
    [-a * 0.68, 0.7],
    [a * 0.68, 0.7],
    [a, 0.38],
    [a, 0],
  ];
  for (let j = 0; j < footprint.length - 1; j++) {
    const [x, z] = footprint[j],
      [u, v] = footprint[j + 1];
    q.face(
      [
        [x, 0, z],
        [u, 0, v],
        [u, 1.14, v],
        [x, 1.14, z],
      ],
      j === 2 ? C.flax : C.warmStone,
    );
    q.face(
      [
        [x, 1.14, z],
        [u, 1.14, v],
        [u, 1.25, v],
        [x, 1.25, z],
      ],
      C.timber,
    );
    q.face(
      [
        [x * 1.12, 1.27, z * 1.08],
        [u * 1.12, 1.27, v * 1.08],
        [0, 1.82, 0.1],
      ],
      j % 2 ? C.roof : C.patina,
    );
  }
  q.box(0, -0.045, 0.35, a * 1.86, 0.15, 0.65, C.oak);
  for (const side of [-1, 1]) {
    q.beam([side * a * 0.73, -0.38, 0.04], [side * a * 0.73, -0.06, 0.55], 0.112, 0.11, C.beam);
    q.box(side * a * 0.63, 0.57, 0.715, 0.088, 1.13, 0.09, C.timber);
  }
  windowBay(q, 0, 0.21, 0.72, 0.65, 0.8, false);
}
function belfry(p, ridge) {
  const q = p.at(0, ridge - 0.35, -0.43),
    phase = Math.PI / 4;
  q.rings(
    0,
    0,
    0,
    [
      [0, 0.82],
      [0.26, 1.0],
      [0.37, 0.94],
    ],
    4,
    [C.timber, C.lightWood],
    phase,
  );
  for (const x of [-0.49, 0.49]) for (const z of [-0.5, 0.5]) q.box(x, 0.95, z, 0.14, 1.24, 0.14, C.timber);
  q.rings(
    0,
    0.48,
    0,
    [
      [0, 0.33],
      [0.11, 0.35],
      [0.18, 0.27],
      [0.6, 0.17],
      [0.67, 0.06],
    ],
    10,
    [C.copper, C.gold, C.copper, C.gold],
  );
  q.rings(
    0,
    1.49,
    0,
    [
      [0, 1.01],
      [0.13, 1.05],
      [0.36, 0.82],
      [0.73, 0.37],
      [1.02, 0.11],
    ],
    4,
    [C.roofShadow, C.roofEdge, C.roof, C.patina],
    phase,
  );
  flag(q, 0, 2.43, 0, 0.67, C.burgundy);
}
function masonry(p, w, h, d) {
  p.box(0, h / 2, 0, w, h, d, C.masonry);
  p.box(0, 0.11, 0, w + 0.2, 0.22, d + 0.2, C.darkStone);
  const width = 1.06,
    course = 0.43;
  for (const side of [-1, 1]) {
    for (let row = 0; row < Math.floor(h / course); row++) {
      for (let n = 0, x = -w / 2 - width * (row % 2) * 0.5; x < w / 2; x += width, n++) {
        const a = Math.max(-w / 2, x) + 0.02,
          b = Math.min(w / 2, x + width) - 0.02;
        if (b - a < 0.13) continue;
        p.face(
          [
            [a, row * course + 0.022, side * (d / 2 + 0.016)],
            [b, row * course + 0.022, side * (d / 2 + 0.016)],
            [b, (row + 1) * course - 0.02, side * (d / 2 + 0.016)],
            [a, (row + 1) * course - 0.02, side * (d / 2 + 0.016)],
          ],
          stones[(row * 9 + n * 7 + (side + 1)) % stones.length],
        );
      }
    }
  }
  p.box(0, h + 0.015, 0, w + 0.17, 0.15, d + 0.17, C.warmStone);
}
function house(art, x, z, yaw, w, d, eave, rise, palette, seed, large = false) {
  const ground = terrain(x, z),
    p = art.at(x, ground - 0.08, z, yaw),
    rng = random(seed);
  art.rect(x, z, w + 0.05, d + 0.09, yaw);
  const base = large ? 1.12 : 0.76,
    front = d / 2,
    upper = large ? 2.92 : 2.25;
  masonry(p, w, base, d);
  const plaster = [0xdeca9e, 0xd4bc91, 0xe2d2ae, 0xc7b496][seed % 4];
  p.box(0, (base + eave) / 2, 0, w - 0.12, eave - base, d - 0.1, plaster);
  p.box(0, upper + 0.015, 0, w + 0.18, 0.23, d + 0.18, C.beam);
  for (const side of [-1, 1]) {
    p.face(
      [
        [-w / 2, eave, front * side],
        [w / 2, eave, front * side],
        [0, eave + rise - 0.07, front * side],
      ],
      plaster,
    );
    const q = side > 0 ? p : p.at(0, 0, 0, Math.PI);
    for (const mark of [-1, 0, 1]) {
      const dx = mark * (w / 2 - 0.12);
      if (mark !== 0) q.box(dx, (base + eave) / 2, front, 0.2, eave - base, 0.2, C.beam);
      q.box(dx * 0.53, (upper + eave) / 2, front + 0.016, 0.13, eave - upper, 0.14, C.timber);
    }
    q.box(0, eave - 0.06, front + 0.025, w, 0.2, 0.18, C.beam);
    q.beam(
      [-w * 0.47, eave + 0.08, front + 0.055],
      [0, eave + rise - 0.14, front + 0.055],
      0.15,
      0.15,
      C.timber,
    );
    q.beam(
      [w * 0.47, eave + 0.08, front + 0.055],
      [0, eave + rise - 0.14, front + 0.055],
      0.15,
      0.15,
      C.timber,
    );
    q.box(0, eave + rise * 0.49, front + 0.06, 0.15, rise * 0.91, 0.14, C.timber);
    q.beam(
      [-w * 0.45, eave + 0.08, front + 0.07],
      [-w * 0.22, eave + rise * 0.32, front + 0.07],
      0.13,
      0.13,
      C.timber,
    );
    q.beam(
      [w * 0.45, eave + 0.08, front + 0.07],
      [w * 0.22, eave + rise * 0.32, front + 0.07],
      0.13,
      0.13,
      C.timber,
    );
    const qside = q.at(w / 2, 0, 0, Math.PI / 2);
    for (const along of [-d * 0.32, 0, d * 0.32])
      qside.box(along, (base + eave) * 0.5, 0, 0.15, eave - base, 0.14, C.timber);
    qside.beam([-d * 0.45, upper + 0.14, 0.07], [-d * 0.19, eave - 0.13, 0.07], 0.12, 0.13, C.timber);
    qside.beam([d * 0.15, eave - 0.12, 0.07], [d * 0.43, upper + 0.14, 0.07], 0.12, 0.13, C.timber);
    for (const along of [-d * 0.25, d * 0.25])
      windowBay(qside, along, upper + 0.34, 0.07, 0.84, Math.min(1.35, eave - upper - 0.49), false);
    for (const dx of [-w * 0.27, w * 0.27]) {
      windowBay(
        q,
        dx,
        upper + 0.33,
        front + 0.09,
        large ? 1.08 : 0.84,
        Math.min(1.44, eave - upper - 0.46),
        true,
      );
      if (large) windowBay(q, dx, 0.93, front + 0.05, 0.68, 1.04, false);
    }
    roundWindow(q, 0, eave + rise * 0.42, front + 0.17, large ? 0.43 : 0.34);
    if (side > 0) door(q, front + 0.15, large ? 1.75 : 1.15, large ? 2.38 : 2.03);
  }
  roof(p, w, d, eave, rise, palette, rng);
  if (seed === 11 || seed === 16 || seed === 15) oriel(p, w, front, upper);
  if (seed === 7 || seed === 11 || seed === 5 || seed === 16)
    shopSign(p, -w * 0.39, 2.9, front, seed === 7 || seed === 5);
  if (large) {
    belfry(p, eave + rise);
    banner(p, 0, eave + 0.33, front + 0.31, 1.17, 2.31, C.cloth);
  }
  const chimney = p.at(-w * 0.28, 0, -d * 0.21);
  chimney.box(0, eave + rise * 0.72, 0, 0.65, 2.02, 0.72, C.warmStone);
  chimney.box(0, eave + rise * 0.72 + 0.83, 0, 0.8, 0.16, 0.88, C.burgundy);
  chimney.box(0, eave + rise * 0.72 + 1.04, 0, 0.75, 0.16, 0.83, C.darkStone);
  return p;
}
function barrel(p, x, z, size = 1) {
  const q = p.at(x, 0, z);
  q.rings(
    0,
    0,
    0,
    [
      [0, 0.38 * size],
      [0.14 * size, 0.45 * size],
      [0.55 * size, 0.49 * size],
      [0.96 * size, 0.43 * size],
      [1.01 * size, 0.39 * size],
    ],
    12,
    [C.timber, C.oak, C.oak, C.lightWood],
  );
  for (const h of [0.19, 0.78])
    q.rings(
      0,
      h * size,
      0,
      [
        [0, 0.464 * size],
        [0.064 * size, 0.465 * size],
      ],
      12,
      C.iron,
    );
}
function stall(art, x, z, yaw, w, base, seed) {
  const p = art.at(x, terrain(x, z), z, yaw),
    rng = random(seed);
  art.rect(x, z, w + 0.07, 1.68, yaw);
  for (const side of [-1, 1]) {
    p.box(side * (w / 2 - 0.1), 1.33, -0.8, 0.13, 2.66, 0.13, C.timber);
    p.box(side * (w / 2 - 0.1), 1.08, 0.8, 0.12, 2.16, 0.12, C.timber);
    p.beam([side * (w / 2 - 0.1), 2.57, -0.88], [side * (w / 2 - 0.1), 2.17, 1.05], 0.12, 0.13, C.oak);
  }
  p.box(0, 0.58, 0, w, 0.84, 1.34, C.timber);
  p.box(0, 1.025, 0, w + 0.14, 0.13, 1.57, C.lightWood);
  for (let i = 0; i < 8; i++) {
    const a = -w / 2 + (w * i) / 8,
      b = -w / 2 + (w * (i + 1)) / 8,
      tone = i % 2 ? C.flax : base;
    const ridge = (z0) => 2.61 - (z0 + 0.88) * 0.215;
    p.face(
      [
        [a, ridge(-0.93), -0.93],
        [b, ridge(-0.93), -0.93],
        [b, ridge(0.1) - 0.08, 0.1],
        [a, ridge(0.1) - 0.08, 0.1],
      ],
      tone,
    );
    p.face(
      [
        [a, ridge(0.1) - 0.08, 0.1],
        [b, ridge(0.1) - 0.08, 0.1],
        [b, ridge(1.17), 1.17],
        [a, ridge(1.17), 1.17],
      ],
      tone,
    );
    p.face(
      [
        [a, ridge(1.17), 1.17],
        [b, ridge(1.17), 1.17],
        [b - 0.05, ridge(1.17) - 0.19, 1.2],
        [(a + b) * 0.5, ridge(1.17) - 0.28, 1.2],
        [a + 0.05, ridge(1.17) - 0.19, 1.2],
      ],
      tone,
    );
  }
  for (let i = 0; i < 4; i++) {
    const cx = (i - 1.5) * w * 0.22;
    p.box(cx, 1.15, 0.05, w * 0.19, 0.2, 0.64, C.oak);
    for (let j = 0; j < 6; j++) {
      const a = cx + (rng() - 0.5) * w * 0.12,
        b = (rng() - 0.5) * 0.38;
      p.rings(
        a,
        1.25,
        b,
        [
          [0, 0.09],
          [0.085, 0.116],
          [0.16, 0.055],
        ],
        6,
        i % 2 ? C.honey : 0xb76c4e,
      );
    }
  }
  barrel(p, -w * 0.61, 0.08, 0.76);
}
function tower(p, r, h, roofed, seed) {
  const phase = Math.PI / 8;
  p.rings(
    0,
    0,
    0,
    [
      [0, r * 1.08],
      [0.32, r * 1.1],
      [0.49, r * 1.05],
      [1.24, r],
      [h * 0.63, r * 0.91],
      [h - 0.56, r * 0.92],
      [h - 0.25, r * 1.09],
      [h, r * 1.12],
    ],
    8,
    [C.darkStone, C.lightStone, C.warmStone, C.masonry, C.slateStone, C.warmStone, C.lightStone],
    phase,
  );
  const flat = r * Math.cos(Math.PI / 8);
  for (let face = 0; face < 8; face++) {
    const q = p.at(0, 0, 0, (face * TAU) / 8);
    // Long broken courses make the round battered base read as masonry from the square.
    for (let row = 0; row < Math.floor((h - 0.63) / 0.68); row++) {
      const y = 0.57 + row * 0.68,
        rad =
          r *
          (y < 1.24
            ? mix(1.05, 1, (y - 0.49) / 0.75)
            : mix(1, 0.92, Math.min(1, (y - 1.24) / (h * 0.63 - 1.24))));
      const depth = rad * Math.cos(Math.PI / 8) + 0.013,
        fw = rad * 0.372;
      for (let i = 0; i < 2; i++) {
        const mid = (row % 2 ? 0.22 : -0.21) * fw,
          lo = i === 0 ? -fw : mid + 0.014,
          hi = i === 0 ? mid - 0.014 : fw;
        const tint = stones[(face * 13 + row * 7 + i * 3 + seed) % stones.length];
        q.face(
          [
            [lo, y, depth],
            [hi, y, depth],
            [hi, y + 0.43, depth - 0.006],
            [hi - 0.1, y + 0.49, depth - 0.006],
            [lo, y + 0.49, depth - 0.006],
          ],
          tint,
        );
      }
    }
    if (face % 2 === 0) {
      q.box(0, h * 0.63, flat * 0.929, 0.27, 1.14, 0.051, C.night);
      q.box(0, h * 0.63 + 0.58, flat * 0.929, 0.39, 0.115, 0.14, C.lightStone);
      q.box(0, h * 0.63 - 0.56, flat * 0.929, 0.36, 0.13, 0.16, C.warmStone);
    }
    q.box(0, h - 0.02, flat * 1.09, 0.29, 0.59, 0.43, C.lightStone);
  }
  if (roofed) {
    p.rings(
      0,
      h - 0.04,
      0,
      [
        [0, r * 1.17],
        [0.21, r * 1.14],
        [0.36, r * 1.04],
        [1.14, r * 0.8],
        [2.25, r * 0.38],
        [3.17, r * 0.13],
        [3.43, 0.07],
      ],
      8,
      [C.roofShadow, C.roofEdge, C.roof, C.patina, C.roof, C.copper],
      phase,
    );
    for (const [height, rad] of [
      [0.6, 0.964],
      [1.22, 0.79],
      [1.8, 0.59],
      [2.38, 0.34],
    ])
      p.rings(
        0,
        h + height,
        0,
        [
          [0, r * rad],
          [0.07, r * rad],
          [0.1, r * rad * 0.985],
        ],
        8,
        [C.roofShadow, C.roofEdge],
        phase,
      );
    flag(p, 0, h + 3.37, 0, 0.9, seed % 2 ? C.cloth : C.rust);
  } else {
    p.rings(
      0,
      h,
      0,
      [
        [0, r * 1.13],
        [0.2, r * 1.13],
        [0.32, r * 1.06],
      ],
      8,
      [C.darkStone, C.lightStone],
      phase,
    );
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8;
      p.box(
        Math.sin(a) * flat * 1.08,
        h + 0.55,
        Math.cos(a) * flat * 1.08,
        r * 0.71,
        0.64,
        0.43,
        C.warmStone,
        0,
        a,
      );
    }
  }
}
function wall(art, a, b, z) {
  const length = b - a,
    segments = Math.ceil(length / 4.0),
    span = length / segments;
  for (let i = 0; i < segments; i++) {
    const x = a + (i + 0.5) * span,
      base = terrain(x, z) - 0.15,
      p = art.at(x, base, z),
      h = 3.64;
    masonry(p, span + 0.03, h, 1.2);
    p.box(0, h + 0.08, 0, span + 0.07, 0.24, 1.47, C.warmStone);
    for (const dx of [-span * 0.32, 0, span * 0.32]) p.box(dx, h + 0.48, 0, 0.7, 0.74, 1.16, C.lightStone);
    p.box(span / 2 - 0.18, 1.89, 0.1, 0.4, 3.83, 1.57, C.slateStone);
    art.rect(x, z, span, 1.39);
  }
}
function northGate(art) {
  const z = -8.5,
    y = terrain(0, z),
    p = art.at(0, y, z),
    r = 3.64,
    spring = 2.45,
    top = 7.26,
    thick = 1.82;
  const n = 17,
    arch = (a, rad, d) => [Math.cos(a) * rad, spring + Math.sin(a) * rad, d];
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI) / n,
      b = ((i + 1) * Math.PI) / n;
    for (const side of [-1, 1]) {
      const dep = (side * thick) / 2;
      const A = arch(a, r, dep),
        B = arch(b, r, dep),
        hiA = [A[0], top, dep],
        hiB = [B[0], top, dep];
      p.face([A, B, hiB, hiA], i % 3 === 0 ? C.slateStone : C.masonry);
      const front = side * (thick / 2 + 0.13);
      p.face(
        [
          arch(a + 0.006, r, front),
          arch(b - 0.006, r, front),
          arch(b - 0.006, r + 0.52, front),
          arch(a + 0.006, r + 0.52, front),
        ],
        i % 3 === 0 ? C.chalk : C.lightStone,
      );
    }
    p.face(
      [arch(a, r, -thick / 2), arch(b, r, -thick / 2), arch(b, r, thick / 2), arch(a, r, thick / 2)],
      C.warmStone,
    );
  }
  for (const side of [-1, 1]) {
    p.box(side * 4.03, top / 2, 0, 0.85, top, thick, C.masonry);
    p.box(side * 3.89, spring * 0.5, 0, 0.48, spring, thick + 0.26, C.lightStone);
    for (let i = 0; i < 4; i++) p.box(side * 3.89, 0.25 + i * 0.54, 0, 0.53, 0.11, thick + 0.29, C.warmStone);
    // The iron teeth stop above full player clearance.
    for (let i = 0; i < 4; i++) {
      const x = side * (0.48 + i * 0.65),
        high = spring + Math.sqrt(r * r - x * x) - 0.11;
      p.face(
        [
          [x - 0.08, high, 0.06],
          [x + 0.08, high, 0.06],
          [x, high - 0.42, 0.06],
        ],
        C.iron,
      );
    }
    const outer = p.at(0, 0, 0, side > 0 ? 0 : Math.PI);
    crest(outer, 0, top - 0.84, thick / 2 + 0.16, 0.65);
    for (const dx of [-2.35, 2.35])
      outer.box(dx, top - 0.18, thick / 2 + 0.065, 2.85, 0.12, 0.14, C.lightStone);
  }
  p.box(0, top + 0.09, 0, 8.73, 0.24, thick + 0.37, C.lightStone);
  for (const x of [-3.3, -2.2, -1.1, 0, 1.1, 2.2, 3.3])
    p.box(x, top + 0.48, 0, 0.61, 0.63, thick - 0.1, C.warmStone);
  for (const side of [-1, 1]) {
    const x = side * 5.69,
      ground = terrain(x, z),
      q = art.at(x, ground - 0.13, z);
    const tall = side === -1;
    tower(q, tall ? 2.47 : 2.29, tall ? 8.0 : 7.12, tall, tall ? 3 : 6);
    if (!tall) {
      q.rings(
        0,
        7.38,
        0,
        [
          [0, 1.02],
          [0.39, 0.79],
          [0.59, 0.46],
        ],
        8,
        [C.darkStone, C.copper],
      );
      flag(q, 0, 7.85, 0, 1.38, C.rust, -0.3);
    }
    for (const direction of [0, Math.PI])
      banner(q.at(0, 0, 0, direction), 0, tall ? 5.79 : 5.65, 2.28, 1.26, 2.62, tall ? C.cloth : C.burgundy);
    art.circle(x, z, tall ? 2.48 : 2.32);
  }
  wall(art, -28.0, -7.57, z - 0.05);
  wall(art, 7.7, 32.1, z - 0.05);
}
function signalTower(art, x, z) {
  const p = art.at(x, terrain(x, z) - 0.12, z),
    h = 12.55,
    r = 2.58;
  tower(p, r, h - 3.0, false, 4);
  art.circle(x, z, r * 1.08);
  p.rings(
    0,
    h - 2.63,
    0,
    [
      [0, r * 0.91],
      [0.3, r * 0.92],
      [0.51, r * 0.73],
      [0.68, r * 0.74],
    ],
    8,
    [C.lightStone, C.timber, C.roofEdge],
    Math.PI / 8,
  );
  p.rings(
    0,
    h - 1.98,
    0,
    [
      [0, 1.32],
      [1.76, 1.28],
    ],
    8,
    C.night,
    Math.PI / 8,
  );
  for (let i = 0; i < 8; i++) {
    const q = p.at(0, 0, 0, (i * TAU) / 8);
    q.face(
      [
        [-0.42, h - 1.73, 1.26],
        [0.42, h - 1.73, 1.26],
        [0.42, h - 0.42, 1.26],
        [-0.42, h - 0.42, 1.26],
      ],
      i % 3 ? 0xeec47b : 0xc79f64,
    );
    q.box(0.55, h - 1.1, 1.24, 0.14, 1.8, 0.17, C.timber, 0, 0.19);
  }
  p.rings(
    0,
    h - 0.24,
    0,
    [
      [0, 1.72],
      [0.17, 1.99],
      [0.32, 1.88],
      [0.71, 1.35],
      [1.6, 0.69],
      [2.05, 0.28],
      [2.66, 0.04],
    ],
    8,
    [C.timber, C.roofEdge, C.roof, C.patina, C.roof, C.copper],
    Math.PI / 8,
  );
  flag(p, 0, h + 2.39, 0, 1.02, C.rust);
}
function lantern(art, x, z, heading = 0) {
  const p = art.at(x, terrain(x, z), z, heading);
  p.rings(
    0,
    0,
    0,
    [
      [0, 0.35],
      [0.21, 0.36],
      [0.35, 0.25],
      [0.54, 0.17],
      [2.59, 0.11],
      [2.71, 0.2],
    ],
    8,
    [C.darkStone, C.lightStone, C.copper, C.timber, C.gold],
  );
  p.beam([0, 2.61, 0], [0.71, 2.68, 0], 0.1, 0.13, C.copper);
  p.beam([0.1, 2.37, 0], [0.52, 2.65, 0], 0.08, 0.08, C.copper);
  p.rings(
    0.66,
    1.93,
    0,
    [
      [0, 0.13],
      [0.1, 0.23],
      [0.44, 0.19],
      [0.51, 0.26],
      [0.64, 0.06],
    ],
    5,
    [C.iron, 0xe7bc75, C.copper, C.iron],
  );
  art.circle(x, z, 0.25);
}
function streetFlags(art) {
  const base = terrain(0, 2.5),
    p = art.at(0, base, 2.5),
    from = [-8.2, 6.36, 1.6],
    to = [8.0, 6.4, -1.5];
  const line = (t) => [
    mix(from[0], to[0], t),
    mix(from[1], to[1], t) - 0.69 * Math.sin(Math.PI * t),
    mix(from[2], to[2], t),
  ];
  for (let i = 0; i < 12; i++) {
    const a = line(i / 12),
      b = line((i + 1) / 12);
    p.beam(a, b, 0.034, 0.034, C.beam);
    if (i === 0 || i === 11) continue;
    const A = line((i + 0.19) / 12),
      B = line((i + 0.74) / 12),
      M = line((i + 0.67) / 12);
    M[1] -= i % 3 === 0 ? 0.79 : 0.61;
    M[2] += 0.14;
    p.face([A, B, M], [C.cloth, C.rust, C.flax, C.burgundy][i % 4]);
  }
}
function workingWharf(art) {
  const edge = dock.z - dock.half;
  const rackX = -28.7, rackZ = dock.z + dock.half - 0.32, rackYaw = Math.PI - 0.06;
  makeNetRack(art.at(rackX, deckY(rackX), rackZ, rackYaw));
  art.rect(rackX, rackZ, 2.62, 0.68, rackYaw);
  const mastX = -36.9, mastZ = edge + 0.35;
  makeCarpBanner(art.at(mastX, deckY(mastX), mastZ, 0.57));
  art.circle(mastX, mastZ, 0.18);

  const boatX = -32.1, boatZ = 0.47, heading = 1.25;
  const boat = art.at(boatX, seaLevel, boatZ, heading);
  makeFishingSkiff(boat);
  for (const [pilingsFromEnd, tie] of [[4, skiffBowTie], [2, skiffSternTie]]) {
    const x = dock.x0 + 0.34 + 3.1 * pilingsFromEnd, z = dock.z - 1.45;
    const mooring = art.at(x, 0.76, z);
    const wrap = Array.from({ length: 23 }, (_, i) => {
      const a = i * 0.62 + 1.08;
      return [0.164 * Math.cos(a), i * 0.006, 0.164 * Math.sin(a)];
    });
    cord(mooring, wrap, 0.032);
    const from = wrap.at(-1);
    const to = boat.point(...tie);
    const end = [to[0] - x, to[1] - 0.76, to[2] - z];
    const line = Array.from({ length: 12 }, (_, i) => {
      const t = i / 11;
      return [
        mix(from[0], end[0], t),
        mix(from[1], end[1], t) - 0.27 * Math.sin(Math.PI * t),
        mix(from[2], end[2], t),
      ];
    });
    cord(mooring, line, 0.033);
  }
  const ladder = art.at(-33.65, deckY(-33.65), edge - 0.086);
  for (const side of [-1, 1]) {
    ladder.box(side * 0.34, -1.52, 0.002, 0.112, 3.66, 0.136, C.timber, 0.045);
    for (const h of [-0.23, -1.4, -2.45])
      ladder.box(side * 0.34, h, 0.153, 0.095, 0.1, 0.25, C.iron);
  }
  for (let i = 0; i < 11; i++) {
    const y = -0.006 - i * 0.29;
    ladder.box(0, y, (y + 1.52) * 0.035 - 0.062, 0.68, 0.088, 0.109, C.lightWood);
  }

  // A few tapered strokes on the same animated water material as the harbor.
  const water = art.water(boatX, seaLevel + 0.03, boatZ).at(0, 0, 0, heading);
  for (const [u, v, length] of [[1.18, -1.09, 0.76], [1.24, 0.28, 0.68],
    [-1.08, 0.16, 0.90], [-0.64, 1.62, 0.49], [0.79, 1.74, 0.47], [0.31, -2.31, 0.38]]) {
    water.face([[u - 0.029, 0, v - length], [u, 0, v],
      [u + 0.077, 0, v + length * 0.54], [u + 0.057, 0, v - length * 0.12]],
    [0x54969c, 0xb5d5c3, 0x619fa2, 0xa6cec0]);
  }
}

function harbour(art) {
  const rng = random(637);
  for (let x = dock.x0 + 0.21; x < dock.x1; x += 0.43) {
    const q = art.at(x, deckY(x), dock.z);
    q.box(0, -0.065, 0, 0.405, 0.13, dock.half * 2, blend(C.oak, C.lightWood, rng() * 0.67));
  }
  for (let x = dock.x0 + 0.34; x < dock.x1; x += 3.1)
    for (const side of [-1, 1]) {
      const q = art.at(x, 0, dock.z + side * 1.45);
      q.rings(
        0,
        -2.8,
        0,
        [
          [0, 0.15],
          [3.6, 0.16],
          [3.82, 0.135],
        ],
        8,
        [C.timber, C.lightWood],
      );
      q.rings(
        0,
        0.72,
        0,
        [
          [0, 0.18],
          [0.09, 0.18],
        ],
        8,
        C.iron,
      );
    }
  workingWharf(art);
  const ship = art.at(-39, -1.86, dock.z + 5.6, -0.19);
  // Broad-beamed pilot cutter with a raised transom, belayed halyards and two cut canvas sails.
  const outline = [
    [-0.26, 3.93],
    [-1.18, 2.16],
    [-1.48, -1.7],
    [-1.05, -3.46],
    [1.05, -3.46],
    [1.48, -1.7],
    [1.18, 2.16],
    [0.26, 3.93],
  ];
  const rim = (scale, y) => outline.map(([x, z]) => [x * scale, y + Math.max(0, z - 1.2) * 0.11, z * scale]);
  const low = rim(0.67, 0.04),
    mid = rim(0.97, 0.55),
    high = rim(1, 0.93),
    cap = rim(1.015, 1.04);
  for (let i = 0; i < outline.length; i++) {
    const j = (i + 1) % outline.length;
    ship.face([low[i], low[j], mid[j], mid[i]], C.beam);
    ship.face([mid[i], mid[j], high[j], high[i]], C.cloth);
    ship.face([high[i], high[j], cap[j], cap[i]], C.lightWood);
  }
  ship.face(cap, C.oak);
  ship.rings(
    0,
    0.94,
    0.1,
    [
      [0, 0.13],
      [6.3, 0.09],
      [7.2, 0.045],
    ],
    9,
    C.timber,
  );
  const canvas = ship.at(0, 1.02, 0.1, -1.26);
  canvas.face(
    [
      [0.1, 6.3, 0],
      [0.13, 1.02, 0.18],
      [2.41, 0.66, 0.23],
      [1.68, 4.33, 0.19],
    ],
    0xe4d6b1,
  );
  canvas.face(
    [
      [2.41, 0.66, 0.23],
      [3.33, 0.41, 0],
      [1.68, 4.33, 0.19],
    ],
    0xd1bf95,
  );
  canvas.face(
    [
      [-0.16, 5.75, 0],
      [-2.9, 1.2, 0],
      [-0.13, 1.39, 0.22],
    ],
    0xd0b486,
  );
  canvas.beam([0.05, 0.98, 0.13], [3.45, 0.38, 0], 0.06, 0.08, C.oak);
  canvas.beam([0.06, 6.31, 0], [1.72, 4.34, 0.18], 0.055, 0.061, C.oak);
  for (const t of [0.24, 0.49, 0.73]) {
    const lo = [mix(0.13, 2.41, t), mix(1.02, 0.66, t), mix(0.18, 0.23, t) + 0.009];
    const hi = [mix(0.1, 1.68, t), mix(6.3, 4.33, t), 0.19 * t + 0.009];
    canvas.beam(lo, hi, 0.014, 0.017, 0xd5c59e);
  }
  for (const dir of [-1, 1]) ship.beam([0, 6.83, 0.1], [dir * 1.26, 1.07, -1.99], 0.035, 0.035, C.beam);
  ship.beam([0, 7.04, 0.1], [0, 1.32, 3.8], 0.035, 0.035, C.beam);
  flag(ship, 0, 7.15, 0.1, 0.46, C.rust);
}
export function buildTown(art) {
  northGate(art);
  signalTower(art, -20.5, -0.5);
  const lots = [
    [-10.1, 14.0, 1.27, 5.5, 5.45, 4.5, 2.6, 'green', 7],
    [-12.5, 3.4, 1.24, 6.0, 5.0, 4.38, 2.9, 'clay', 5],
    [-18.0, 17.2, 0.41, 5.0, 5.6, 4.12, 2.28, 'blue', 3],
    [-21.4, 11.43, 0.85, 4.8, 4.6, 3.9, 2.36, 'green', 12],
    [-12.3, 24.4, -0.16, 6.48, 5.45, 4.85, 3.1, 'clay', 15],
    [10.8, 13.1, -1.16, 5.86, 4.93, 4.81, 3.1, 'blue', 16],
    [12.1, 2.55, -1.38, 6.7, 5.2, 5.0, 3.2, 'green', 11],
    [21.1, 10.3, -0.53, 5.6, 5.0, 4.33, 2.65, 'clay', 9],
    [20.0, 1.5, -0.45, 5.3, 4.62, 4.14, 2.35, 'blue', 14],
    [12.1, 24, -2.23, 6.44, 5.0, 4.3, 2.64, 'green', 24],
    [-8.0, 33.7, 2.8, 5.6, 4.9, 4.59, 2.7, 'blue', 18],
    [4.0, 30.4, 3.08, 8.62, 6.45, 5.78, 3.6, 'green', 22, true],
    [21.1, 21.1, -2.15, 5.2, 4.94, 4.22, 2.13, 'clay', 20],
  ];
  for (const args of lots) house(art, ...args);
  stall(art, 7.25, 9.05, -0.99, 3.22, C.rust, 2);
  const placed = (make, x, z, yaw = 0) => make(art.at(x, terrain(x, z), z, yaw));
  placed(makeFishStall, -5.65, 7.0, 0.63);
  art.rect(-5.65, 7.0, 3.85, 2.2, 0.63);
  placed(makeIceCrate, -3.74, 7.2, 0.30);
  art.rect(-3.74, 7.2, 1.05, 0.77, 0.30);
  placed(makePostBox, 4.48, 8.0, -0.31);
  art.circle(4.48, 8.0, 0.37);
  const trees = [
    [-4.4, 1.0, -0.25], [7.9, -1.1, -0.9], [-22.6, 10.5, 0.4],
  ];
  const flowers = [
    [-4.15, 3.1, 0.8], [-4.85, 3.8, 2.1],
    [5.9, 4.4, 0.12], [6.6, 3.8, 2.4],
    [-4.95, -4.0, 0.7], [5.35, -4.1, 1.8], [-22.8, 8.7, -0.35],
  ];
  const grounded = ([x, z, yaw]) => [x, terrain(x, z), z, yaw];
  art.plant('Mikan', trees.map(grounded), makeMikanTree, makeMikanTreeFar);
  art.plant('Hydrangea', flowers.map(grounded), makeHydrangea, makeHydrangeaFar);
  for (const [x, z] of trees) art.circle(x, z, 0.32);
  for (const [x, z, yaw] of [[-4.75, -4.95, 0.16], [4.85, -4.95, -0.28], [-21.6, 7.18, 0.44]]) {
    placed(makeHarborLantern, x, z, yaw);
    art.circle(x, z, 0.38);
  }
  stall(art, -17.0, 6.28, 2.8, 2.93, C.gold, 8);
  for (const [x, z, a] of [
    [-5.6, 17.85, 0.27],
    [5.97, 18.52, 2.8],
    [0.37, 23.0, 1.29],
    [-20.4, 4.0, 2.2],
  ])
    lantern(art, x, z, a);
  for (const [x, z, s] of [
    [-7.92, 8.53, 0.91],
    [8.38, 4.11, 0.89],
    [-13.1, 7.64, 0.78],
    [-23.0, 7.79, 0.92],
    [-22.2, 8.22, 0.8],
  ]) {
    const p = art.at(x, terrain(x, z), z);
    barrel(p, 0, 0, s);
    art.circle(x, z, 0.44 * s);
  }
  streetFlags(art);
  harbour(art);
}
