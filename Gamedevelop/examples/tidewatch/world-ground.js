import * as THREE from 'three';
import { TAU, blend, cellSize, clamp, mix, random, smooth } from './world-art.js';

export const coast = (z) => -29.2 + 3.2 * Math.sin(z * 0.069 + 0.55) + 1.9 * Math.sin(z * 0.148 - 0.4);
const roadKnots = [
  [-78, 9],
  [-64, 9.2],
  [-55, 5.7],
  [-47, -2.7],
  [-39, -2.2],
  [-33, 1.3],
  [-25, 3.1],
  [-17, 0.6],
  [-8, 0],
  [2, -0.5],
  [15, 0.15],
  [32, 2.0],
  [48, 1],
];
export function roadX(z) {
  for (let i = 1; i < roadKnots.length; i++) {
    const [z1, x1] = roadKnots[i];
    if (z <= z1) {
      const [z0, x0] = roadKnots[i - 1];
      return mix(x0, x1, smooth(z0, z1, z));
    }
  }
  return roadKnots.at(-1)[1];
}
const hill = (x, z, cx, cz, rx, rz) => Math.exp(-(((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2));
const cityGrade = (z) => 0.36 + 0.009 * (14 - z);
export const seaLevel = -2.1;
const field = (x, z) => {
  const open = smooth(9, 31, -z);
  const wave =
    0.76 * Math.sin(x * 0.118 + z * 0.066) +
    0.58 * Math.sin(z * 0.147 - x * 0.038) +
    0.2 * Math.sin(z * 0.29 + x * 0.21);
  const shoulder = smooth(4, 20, Math.abs(x - roadX(z)));
  let high =
    1.12 +
    wave * (0.43 + shoulder * 0.61) +
    4.5 * hill(x, z, 25, -39, 13, 11) +
    5.2 * hill(x, z, -22, -55, 14, 16) +
    4.9 * hill(x, z, 15, -75, 22, 12);
  high += smooth(27, 46, x) * (3.3 + 2.3 * Math.sin(z * 0.087)) + smooth(55, 76, -z) * 1.8;
  let level = mix(cityGrade(z), high, open);
  level += (1 - open) * (smooth(18, 42, x) * (3.0 + 1.1 * Math.sin(z * 0.12)) + smooth(25, 46, z) * 2.2);
  const waterline = coast(z);
  const land = smooth(waterline - 2.8, waterline + 2.2, x);
  // Tide-sheltered dock is on a shallow apron. Other shoreline segments expose a cut bank.
  const reach = smooth(9, 3, Math.abs(z - 5.4));
  level = mix(level, 0.45, reach * smooth(-20, -26, x));
  return mix(-3.9 + 0.32 * Math.sin(x * 0.21 + z * 0.17), level, land);
};
const left = -64,
  north = -80,
  columns = 129,
  rows = 129;
const heights = new Float32Array(columns * rows);
for (let j = 0; j < rows; j++)
  for (let i = 0; i < columns; i++) heights[j * columns + i] = field(left + i, north + j);
export function terrain(x, z) {
  const u = clamp(x - left, 0, columns - 1.00001),
    v = clamp(z - north, 0, rows - 1.00001);
  const i = Math.floor(u),
    j = Math.floor(v),
    a = u - i,
    b = v - j,
    k = j * columns + i;
  const nw = heights[k],
    ne = heights[k + 1],
    sw = heights[k + columns],
    se = heights[k + columns + 1];
  return a + b <= 1 ? nw + a * (ne - nw) + b * (sw - nw) : se + (1 - a) * (sw - se) + (1 - b) * (ne - se);
}
// Landward boards descend very slightly to the street. Plank tops and walk height share this datum.
export const dock = { x0: -41, x1: -22.5, z: 5.4, half: 1.62 };
export const inDock = (x, z, r = 0) =>
  x >= dock.x0 + r && x <= dock.x1 - r && Math.abs(z - dock.z) <= dock.half - r;
// The quay lane bends through the opening between the fish market and the west houses.
export function quayZ(x) {
  return (
    dock.z + 4.24 * smooth(-23.2, -15.7, x) + 0.45 * smooth(-14.5, -8.5, x) + 2.4 * smooth(-7.0, -0.6, x)
  );
}
export const deckY = (x) => mix(0.67, 0.5, smooth(-29, -22.5, x));
export const heightAt = (x, z) => (inDock(x, z) ? Math.max(terrain(x, z), deckY(x)) : terrain(x, z));
export function onLand(x, z, r) {
  if (x < -55 + r || x > 55 - r || z < -75 + r || z > 38 - r) return false;
  if (x < coast(z) + 1.35 + r && !inDock(x, z, r)) return false;
  return true;
}
const streetWidth = (z) =>
  3.0 + 6.9 * Math.exp(-(((z - 13) / 7.8) ** 2)) + 0.68 * Math.exp(-(((z + 7) / 3.6) ** 2));
const wayWidth = (z) => mix(2.04, streetWidth(z), smooth(-23, -7, z));
function soil(x, z) {
  const wild = smooth(-6, -29, z);
  const patch =
    0.5 +
    0.2 * Math.sin(x * 0.36 + z * 0.17 + Math.sin(z * 0.2)) +
    0.19 * Math.sin(x * 0.12 - z * 0.34) +
    0.09 * Math.cos(x * 1.7 + z * 1.2);
  let outdoors = blend(0x63856f, 0x97a67a, clamp(patch));
  outdoors = blend(outdoors, 0xc0a16d, clamp(0.22 + 0.42 * Math.sin(x * 0.14 - z * 0.11)) * 0.74);
  outdoors = blend(outdoors, 0x927b7b, clamp(0.25 + 0.49 * Math.sin(z * 0.24 + x * 0.08 - 2.3)) * 0.59);
  const city = blend(0x798d7d, 0xb0a78f, clamp(patch));
  let color = blend(city, outdoors, wild);
  const width = wayWidth(z);
  const wear = 1 - smooth(width - 0.6, width + 0.85 + patch * 0.32, Math.abs(x - roadX(z)));
  const street = blend(0x929c93, 0xb0a995, patch);
  const trail = blend(0xb79971, 0xceb58a, patch);
  color = blend(color, blend(street, trail, wild), wear);
  const quay = 1 - smooth(1.08, 1.88, Math.abs(z - quayZ(x)));
  if (x < 0 && x > coast(z)) color = blend(color, street, quay * 0.9);
  const shore = 1 - smooth(coast(z) - 0.9, coast(z) + 3.1, x);
  return blend(color, blend(0x586966, 0x98a195, patch), shore);
}
function makeTerrain(art) {
  const color = new THREE.Color();
  for (let oz = north; oz < north + rows - 1; oz += cellSize)
    for (let ox = left; ox < left + columns - 1; ox += cellSize) {
      if (ox + cellSize < -36) continue;
      const vertices = [],
        normals = [],
        colors = [],
        indices = [];
      for (let j = 0; j <= cellSize; j++)
        for (let i = 0; i <= cellSize; i++) {
          const x = ox + i,
            z = oz + j,
            y = terrain(x, z);
          vertices.push(x, y, z);
          const nx = terrain(x - 0.5, z) - terrain(x + 0.5, z),
            nz = terrain(x, z - 0.5) - terrain(x, z + 0.5);
          const length = Math.hypot(nx, 1, nz);
          normals.push(nx / length, 1 / length, nz / length);
          color.setHex(soil(x, z));
          colors.push(color.r, color.g, color.b);
          if (i < cellSize && j < cellSize) {
            const k = j * (cellSize + 1) + i;
            indices.push(k, k + cellSize + 1, k + 1, k + 1, k + cellSize + 1, k + cellSize + 2);
          }
        }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      g.setIndex(indices);
      art.mesh(g, 'Land ' + ox + ' ' + oz, false);
    }
}
function sea(art) {
  const rng = random(6189);
  for (let z = -128; z < 96; z += 16)
    for (let x = -144; x < -16; x += 16) {
      const p = art.water(x + 8, 0, z + 8);
      const tint = (wx, wz) => blend(0x468e9a, 0x688d9f, smooth(5, 85, coast(wz) - wx));
      p.face(
        [
          [-8, seaLevel, -8],
          [-8, seaLevel, 8],
          [8, seaLevel, 8],
          [8, seaLevel, -8],
        ],
        [tint(x, z), tint(x, z + 16), tint(x + 16, z + 16), tint(x + 16, z)],
      );
      if (x < -62) continue;
      for (let n = 0; n < 3; n++) {
        const wx = x + rng() * 16,
          wz = z + rng() * 16;
        if (wx > coast(wz) - 1) continue;
        const lx = wx - (x + 8),
          lz = wz - (z + 8),
          length = 0.45 + rng() * 2.5,
          width = 0.035 + rng() * 0.045;
        p.face(
          [
            [lx - length, seaLevel + 0.035, lz],
            [lx, seaLevel + 0.035, lz + width],
            [lx + length * 0.77, seaLevel + 0.035, lz - 0.08],
          ],
          blend(0x83b4a8, 0xb2cec0, rng() * 0.45),
        );
      }
    }
  for (let z = -82; z < 49; z += 1.17) {
    const x = coast(z) - 0.57,
      p = art.surface(x, seaLevel + 0.06, z);
    for (const edge of [0, 1]) {
      if (rng() < (edge ? 0.55 : 0.17)) continue;
      const shift = edge ? 1.8 : 0.15,
        l = 0.52 + rng() * 0.7;
      const a = coast(z + l) - coast(z),
        b = coast(z - l) - coast(z),
        w = 0.08 + rng() * 0.12;
      p.face(
        [
          [a - shift - w, 0, l],
          [a - shift + w, 0, l],
          [b - shift + w * 0.5, 0, -l],
          [b - shift - w * 0.6, 0, -l],
        ],
        edge ? 0x9bbeb0 : 0xc0d2bb,
      );
    }
  }
}
const pavements = [0xcac3a9, 0xc3bca5, 0xd1c7ad, 0xc5bdab, 0xd4cbb6, 0xbebba6, 0xcabfac];
function stoneTop(art, x, z, w, d, rng) {
  const p = art.surface(x, 0, z),
    a = w / 2,
    b = d / 2,
    cut = 0.055 + rng() * 0.11;
  const corners = [
    [-a + cut, -b],
    [-a, -b + cut],
    [-a, b - cut],
    [-a + cut, b],
    [a - cut * 1.2, b],
    [a, b - cut],
    [a, -b + cut],
    [a - cut, -b],
  ];
  const top = corners.map(([u, v]) => [u, terrain(x + u, z + v) + 0.027, v]);
  p.face(top, pavements[Math.floor(rng() * pavements.length)]);
}
function paving(art) {
  const rng = random(29913);
  for (let z = -20.5; z < 32; ) {
    const d = 0.52 + rng() * 0.24,
      width = streetWidth(z);
    for (let x = -31 - rng(); x < 22; ) {
      const w = 0.7 + rng() * 0.81,
        cx = x + w / 2,
        cz = z + d / 2;
      const street = Math.abs(cx - roadX(cz)) < width && (cz > -11 || rng() < smooth(-21, -11, cz));
      const harbour = cx < 0 && cx > coast(cz) + 1.5 && Math.abs(cz - quayZ(cx)) < 1.22;
      if (street || harbour) stoneTop(art, cx, cz, w - 0.032, d - 0.035, rng);
      x += w;
    }
    z += d;
  }
  const x = 0,
    z = 13,
    p = art.surface(x, 0, z),
    sample = (u, v, h = 0.044) => [u, terrain(x + u, z + v) + h, v];
  for (const [radius, width, tone] of [
    [3.35, 0.17, 0x8a8874],
    [3.13, 0.075, 0xcfb680],
    [0.71, 0.1, 0xa48a5c],
  ]) {
    for (let i = 0; i < 48; i++) {
      const a = (i * TAU) / 48 + 0.003,
        b = ((i + 1) * TAU) / 48 - 0.003;
      p.face(
        [
          sample(Math.sin(a) * radius, Math.cos(a) * radius),
          sample(Math.sin(b) * radius, Math.cos(b) * radius),
          sample(Math.sin(b) * (radius - width), Math.cos(b) * (radius - width)),
          sample(Math.sin(a) * (radius - width), Math.cos(a) * (radius - width)),
        ],
        tone,
      );
    }
  }
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8,
      dx = Math.sin(a),
      dz = Math.cos(a),
      len = i % 2 ? 1.65 : 2.8;
    const tip = sample(dx * len, dz * len, 0.049),
      l = sample(dx * 0.58 - dz * 0.34, dz * 0.58 + dx * 0.34, 0.049);
    const r = sample(dx * 0.58 + dz * 0.34, dz * 0.58 - dx * 0.34, 0.049),
      o = sample(0, 0, 0.049);
    p.face([tip, l, o], 0xb09765);
    p.face([tip, o, r], 0xd2bb84);
  }
}
export function buildGround(art) {
  makeTerrain(art);
  sea(art);
  paving(art);
}
