import * as THREE from 'three';

const pathX = z => 1.3 * Math.sin(0.23 * z);
const height = (x, z) => 0.075 * z + 0.13 * Math.sin(z * 0.36) + 0.18 * Math.cos(x * 0.36);
const blend = z => THREE.MathUtils.smoothstep(z, -4, 4);
const gorse = new THREE.Color('#818052');
const chalk = new THREE.Color('#cfbf9f');
const track = new THREE.Color('#bc926c');

function groundPatch(startZ, endZ, regionWeight) {
  const vertices = [], indices = [], colors = [], normals = [];
  const nx = 72, nz = 52;
  for (let row = 0; row <= nz; row++) {
    const z = startZ + (endZ - startZ) * row / nz;
    for (let col = 0; col <= nx; col++) {
      const x = -9 + 18 * col / nx;
      const halfWidth = 1.0 + 0.08 * Math.sin(z * 1.2);
      const pathCoverage = 1 - THREE.MathUtils.smoothstep(Math.abs(x - pathX(z)), halfWidth, halfWidth + 0.22);
      const color = gorse.clone().lerp(chalk, regionWeight(z)).lerp(track, pathCoverage);
      color.multiplyScalar(0.98 + 0.025 * Math.cos(x * 2.9 + z * 1.7));
      vertices.push(x, height(x, z), z);
      colors.push(color.r, color.g, color.b);
      const normal = new THREE.Vector3(
        0.0648 * Math.sin(x * 0.36), 1, -0.075 - 0.0468 * Math.cos(z * 0.36)
      ).normalize();
      normals.push(...normal.toArray());
      if (row < nz && col < nx) {
        const a = row * (nx + 1) + col, b = a + nx + 1;
        indices.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setIndex(indices);
  return geo;
}

function seededUniform() {
  let state = 734;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function crossing(ctx) {
  const {scene, changed, view, setView, box, mesh, mat} = ctx;
  const weights = changed ? [blend, blend] : [() => 0, () => 1];
  const ground = new THREE.MeshStandardMaterial({vertexColors: true, roughness: 1});
  for (const [i, range] of [[-13, 0], [0, 13]].entries()) {
    scene.add(new THREE.Mesh(groundPatch(...range, weights[i]), ground));
  }
  const random = seededUniform(), leaf = new THREE.IcosahedronGeometry(1, 0);
  const bushMats = ['#54613d', '#777843', '#637146'].map(mat);
  const stoneMats = ['#baa88e', '#c2b79e', '#a98367'].map(mat);
  const shrubsByZone = [0, 0, 0, 0], stonesByZone = [0, 0, 0, 0];
  for (let i = 0; i < 480; i++) {
    const x = random() * 17 - 8.5, z = random() * 25.5 - 12.75;
    const roll = random(), size = 0.20 + 0.48 * random(), yaw = random() * 3;
    if (Math.abs(x - pathX(z)) < 1.5) continue;
    const weight = weights[z >= 0 ? 1 : 0](z);
    const isStone = roll < 0.12 + 0.78 * weight;
    const materials = isStone ? stoneMats : bushMats;
    const item = mesh(leaf, materials[i % 3], [x, height(x, z) + size * 0.24, z]);
    item.scale.set(size * 1.24, size * (isStone ? 0.51 : 0.86), size);
    item.rotation.y = yaw;
    const band = z < -4 ? 0 : z < 0 ? 1 : z < 4 ? 2 : 3;
    (isStone ? stonesByZone : shrubsByZone)[band]++;
  }
  const clay = mat('#934c39'), lime = mat('#ebcea1');
  for (const z of [-8, -3, 2, 7]) {
    const x = pathX(z) + 1.7, y = height(x, z);
    box([0.20, 0.90, 0.20], clay, [x, y + 0.43, z]);
    box([0.22, 0.10, 0.22], lime, [x, y + 0.80, z]);
  }
  const reverse = view === 'return';
  const z = reverse ? -6.4 : 6.4, targetZ = reverse ? 3 : -3;
  if (view === 'bank') setView([8, 8, 5.2], [-0.3, 0, -0.5], 54);
  else setView([pathX(z), height(pathX(z), z) + 1.62, z],
    [pathX(targetZ), height(pathX(targetZ), targetZ) - 0.16, targetZ], 61);
  // Sample each already-built patch at the physical edge. Adjacent edge vertices share x.
  const south = scene.children.find(o => o.isMesh && o.material === ground);
  const joined = scene.children.filter(o => o.isMesh && o.material === ground)[1];
  const a = south.geometry.attributes.position, b = joined.geometry.attributes.position;
  const edgeWidth = 73;
  let maxStep = 0;
  for (let col = 0; col < edgeWidth; col++) {
    maxStep = Math.max(maxStep, Math.abs(a.getY(a.count - edgeWidth + col) - b.getY(col)));
  }
  return {edgeSamples: edgeWidth, maxEdgeStepM: maxStep,
    weightJumpAcross1cm: +(weights[1](0.005) - weights[0](-0.005)).toFixed(5),
    shrubsByZone, stonesByZone};
}

function pavingTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const context = canvas.getContext('2d');
  const pixels = context.createImageData(128, 128);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
    const lane = (x + y) % 128;
    const mortar = (y % 32 < 2 || (x + (Math.floor(y / 32) % 2) * 32) % 64 < 2);
    const rgb = lane < 11 ? [216, 177, 96] : mortar ? [68, 72, 71] : [120, 118, 105];
    const grain = ((x * 71 + y * 29) % 7) - 3;
    const pixel = (y * 128 + x) * 4;
    for (let channel = 0; channel < 3; channel++) pixels.data[pixel + channel] = rgb[channel] + grain;
    pixels.data[pixel + 3] = 255;
  }
  context.putImageData(pixels, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

export function paving({scene, changed, setView, box, mat}) {
  const tile = 1.6, length = 5.4;
  const material = new THREE.MeshStandardMaterial({map: pavingTexture(), roughness: 1});
  const edgeV = [];
  for (const startZ of [-length, 0]) {
    const geo = new THREE.PlaneGeometry(6.4, length).rotateX(-Math.PI / 2);
    const pos = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const worldZ = pos.getZ(i) + startZ + length / 2;
      uv.setXY(i, (pos.getX(i) + 3.2) / tile, (worldZ - (changed ? 0 : startZ)) / tile);
      if (Math.abs(worldZ) < 0.00001) edgeV.push(uv.getY(i));
    }
    const slab = new THREE.Mesh(geo, material);
    slab.position.z = startZ + length / 2;
    scene.add(slab);
  }
  const wood = mat('#83533f'), enamel = mat('#e3cdae');
  for (const x of [-3.35, 3.35]) {
    box([0.28, 0.25, 10.8], wood, [x, -0.05, 0]);
    box([0.42, 0.25, 0.15], enamel, [x, 0.05, 0]);
  }
  setView([0.3, 5.6, 4.5], [0, 0, -0.4], 49);
  const delta = Math.abs(Math.max(...edgeV) - Math.min(...edgeV));
  const wrapped = Math.abs(delta - Math.round(delta));
  return {periodM: tile, panelLengthM: length, edgePhaseCycles: +wrapped.toFixed(3),
    edgePhaseM: +(tile * wrapped).toFixed(3)};
}
