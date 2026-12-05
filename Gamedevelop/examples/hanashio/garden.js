import * as THREE from 'three';
import { GardenBatch, TAU, point, tint, random } from './garden-shapes.js';

import { plantGarden } from './garden-planting.js';
import { sakura, coastalPine } from './garden-trees.js';

const saturate = (x) => Math.max(0, Math.min(1, x));
const smooth = (t) => {
  const u = saturate(t);
  return u * u * (3 - 2 * u);
};
export const streamCenter = (z) => 1.7 + 0.44 * Math.sin((z - 1.35) * 0.63);
function houseClearance(x, z) {
  const dx = Math.max(-5.81 - x, 0, x - 0.25),
    dz = Math.max(-3.51 - z, 0, z - 1.45);
  return Math.hypot(dx, dz);
}
function shoreDistance(x, z) {
  const norm = (Math.abs((x + 0.13) / 7.58) ** 2.85 + Math.abs((z + 0.12) / 4.5) ** 2.85) ** (1 / 2.85);
  const shore = (1 - norm) * 4.7 + 0.13 * Math.sin(1.16 * x + 0.6 * z) + 0.12 * Math.sin(0.9 * z - 0.76 * x);
  // Retain level foundations across the rear corners of the house and under the beacon.
  const qx = Math.abs(x + 2.75) - 2.74,
    qz = Math.abs(z + 1.1) - 2.1;
  const house = 1.02 - (Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0));
  const beacon = 1.5 - Math.hypot(x - 5.5, z + 2.9);
  const creek = Math.abs(x - streamCenter(z)) - 0.74 - 0.045 * Math.sin((z - 1.35) * 2.2);
  return Math.max(Math.min(Math.max(shore, house, beacon), creek), 0.58 - houseClearance(x, z));
}
export function gardenSurface(x, z) {
  const d = shoreDistance(x, z);
  if (d < 0) return -0.62 - 0.98 * smooth(-d / 0.92);
  // Broad planting mounds stay clear of the buildings and the two walking paths.
  const hummock =
    0.13 * Math.exp(-((x + 0.65) ** 2 + (z - 3.24) ** 2) * 1.25) +
    0.1 * Math.exp(-((x - 6.32) ** 2 + (z - 0.7) ** 2) * 1.1) +
    0.14 * Math.exp(-((x + 6.01) ** 2 + (z - 2.56) ** 2) * 1.2);
  return -0.62 + (0.62 + hummock * smooth(houseClearance(x, z) / 0.52)) * smooth(d / 0.57);
}

const leftWalk = [
  [-3.45, 3.9],
  [-3.45, 2.86],
  [-3.18, 2.13],
  [-3.15, 1.4],
];
const bridgeWalk = [
  [-3.42, 2.72],
  [-2.47, 2.52],
  [-1.35, 2.02],
  [-0.3, 1.53],
  [0.45, 1.35],
  [3.02, 1.35],
  [4.04, 1.01],
  [4.9, 0.24],
  [5.39, -0.61],
  [5.48, -2.72],
];
function walkDistance(x, z, path) {
  let near = Infinity;
  for (let i = 1; i < path.length; i++) {
    const [ax, az] = path[i - 1],
      [bx, bz] = path[i],
      dx = bx - ax,
      dz = bz - az;
    const t = saturate(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz));
    near = Math.min(near, Math.hypot(ax + t * dx - x, az + t * dz - z));
  }
  return near;
}
const pathEdge = (x, z) => Math.min(walkDistance(x, z, leftWalk), walkDistance(x, z, bridgeWalk));
function ground(batch) {
  const nx = 144,
    nz = 96;
  const stride = nx + 1;
  for (let j = 0; j <= nz; j++)
    for (let i = 0; i <= nx; i++) {
      const x = -9 + (18 * i) / nx,
        z = -6 + (12 * j) / nz,
        d = shoreDistance(x, z),
        y = gardenSurface(x, z);
      const n =
        0.49 +
        0.2 * Math.sin(x * 2.2 + 1.4 * z) +
        0.16 * Math.cos(x * 1.1 - z * 2.7) +
        0.1 * Math.sin(x * 4.1 - z * 1.4);
      let col = tint(0x90b889, 0xecd7ac, smooth((d + 0.4) / 0.52));
      const green = tint(0x68a275, 0xb1ca7e, n);
      col.lerp(green, smooth((d - 0.12 + 0.04 * Math.sin(x * 6.4 - z * 4.1)) / 0.3));
      const edge = pathEdge(x, z);
      if (d > 0.19 && edge < 0.59)
        col.lerp(tint(0xdac9a5, 0xeee0bc, n), smooth((0.58 - edge) / 0.22) * smooth((d - 0.19) / 0.16));
      batch.vertex(point(x, y, z), col);
      if (i < nx && j < nz) {
        const k = i + j * stride;
        batch.quad(k, k + stride, k + stride + 1, k + 1);
      }
    }
}

function flagstone(batch, x, z, rx, rz, rot, rng) {
  const y = gardenSurface(x, z) + 0.015,
    edges = 7,
    top = [],
    rim = [];
  const center = batch.vertex(point(x, y + 0.048, z), 0xd6d2b6);
  for (let i = 0; i < edges; i++) {
    const a = ((i + 0.2 * rng()) * TAU) / edges,
      r = 0.82 + 0.23 * rng();
    const u = rx * r * Math.cos(a),
      v = rz * r * Math.sin(a);
    const px = u * Math.cos(rot) - v * Math.sin(rot),
      pz = u * Math.sin(rot) + v * Math.cos(rot);
    top.push(batch.vertex(point(x + px, y + 0.04, z + pz), tint(0xa5b7a9, 0xe5ddc5, 0.3 + 0.51 * rng())));
    rim.push(batch.vertex(point(x + px * 1.04, y - 0.01, z + pz * 1.04), 0x899c92));
  }
  for (let i = 0; i < edges; i++) {
    const n = (i + 1) % edges;
    batch.tri(center, top[n], top[i]);
    batch.quad(top[i], top[n], rim[n], rim[i]);
  }
}
function details(solids, detail) {
  const rng = random(3921);
  for (const [x, z, rot] of [
    [-3.51, 3.48, 0.1],
    [-3.37, 3.0, -0.2],
    [-3.49, 2.47, 0.3],
    [-3.21, 2.02, 0.2],
    [-3.14, 1.58, -0.2],
    [-2.77, 2.57, 0.4],
    [-2.18, 2.35, -0.2],
    [-1.6, 2.1, 0.1],
    [-0.98, 1.83, -0.2],
    [-0.37, 1.59, 0.2],
    [0.19, 1.41, 0.07],
    [3.28, 1.32, 0.4],
    [3.86, 1.08, -0.1],
    [4.42, 0.77, 0.3],
    [4.85, 0.32, -0.2],
    [5.17, -0.11, 0.2],
    [5.37, -0.65, -0.12],
    [5.48, -1.18, 0.2],
    [5.44, -1.74, -0.16],
  ]) {
    flagstone(solids, x, z, 0.34, 0.22, rot, rng);
  }
}

export function createGarden() {
  const root = new THREE.Group();
  root.name = 'Hanashio garden';
  const land = new GardenBatch(),
    solids = new GardenBatch(),
    detail = new GardenBatch();
  ground(land);
  details(solids, detail);
  plantGarden(solids, detail, gardenSurface, pathEdge);
  const blossoms = sakura(solids);
  coastalPine(solids, detail, 6.18, 0.56, 0.98, -0.7);
  const groundMesh = land.mesh('Living shoreline and two garden paths');
  groundMesh.castShadow = false;
  root.add(groundMesh, solids.mesh('Garden sculpture'), blossoms);
  if (detail.indices.length) root.add(detail.mesh('Leaves and petals', true));
  return root;
}
