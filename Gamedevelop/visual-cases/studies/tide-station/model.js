import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const { width, depth, floorY, eaveY, ridgeY, wallDepth } = {
  width: 4.8, depth: 3.65, floorY: 0.5, eaveY: 3.08, ridgeY: 4.24, wallDepth: 0.16,
};

// Local units are metres, +Y up, +Z toward the entrance. Origin is the
// middle of the main footprint at the underside of the stone foundation.
export function createTideStation({ instanced = true } = {}) {
  const root = new THREE.Group();
  root.name = 'Tide station';
  const owned = new Set();
  function own(resource) {
    owned.add(resource);
    return resource;
  }
  const material = (color, options = {}) => own(new THREE.MeshStandardMaterial({ color, ...options }));
  const boxGeometry = own(new THREE.BoxGeometry(1, 1, 1));
  const stone = material(0x546969, { roughness: 0.88 });
  const edgeStone = material(0x89a29c, { roughness: 0.82 });
  const timber = material(0x513c32, { roughness: 0.82 });
  const varnish = material(0xa66a45, { roughness: 0.64 });
  const cream = material(0xe1c9a0, { roughness: 0.68 });
  const shadowTeal = material(0x225854, { roughness: 0.81 });
  const insidePine = material(0xb09a74, { roughness: 0.86 });
  const ribs = material(0x527f6d, { roughness: 0.46, metalness: 0.25 });
  const roofGreen = material(0x28534c, { roughness: 0.56, metalness: 0.28 });
  const brass = material(0xba8351, { roughness: 0.48, metalness: 0.38 });
  const rust = material(0xa3442e, { roughness: 0.78 });
  const lamp = material(0xffdfac, { emissive: 0xffa647, emissiveIntensity: 0.3 });
  const batchMaterial = material(0xffffff, { roughness: 0.84 });
  const glass = material(0x8ac9c9, { transparent: true, opacity: 0.19, depthWrite: false });

  function group(parent, name, x = 0, y = 0, z = 0) {
    const child = new THREE.Group();
    child.name = name;
    child.position.set(x, y, z);
    parent.add(child);
    return child;
  }

  function mesh(parent, geometry, surface, x, y, z) {
    const child = new THREE.Mesh(geometry, surface);
    child.position.set(x, y, z);
    child.castShadow = !surface.transparent;
    child.receiveShadow = !surface.transparent;
    parent.add(child);
    return child;
  }

  function box(parent, surface, x, y, z, w, h, d) {
    const child = mesh(parent, boxGeometry, surface, x, y, z);
    child.scale.set(w, h, d);
    return child;
  }

  function bevel(parent, surface, x, y, z, w, h, d, radius) {
    return mesh(parent, own(new RoundedBoxGeometry(w, h, d, 2, radius)), surface, x, y, z);
  }

  function beam(parent, surface, start, end, w, d = w) {
    const from = new THREE.Vector3(...start);
    const axis = new THREE.Vector3(...end).sub(from);
    const center = from.addScaledVector(axis, 0.5);
    const child = box(parent, surface, center.x, center.y, center.z, w, axis.length(), d);
    child.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.normalize());
    return child;
  }

  function barrel(parent, surface, x, y, z, radiusTop, radiusBottom, height) {
    const geometry = own(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, 20));
    return mesh(parent, geometry, surface, x, y, z);
  }

  function batch(parent, name, boards, surface = batchMaterial) {
    if (!instanced) {
      const expanded = group(parent, name);
      const surfaces = new Map([[undefined, surface]]);
      const color = new THREE.Color();
      for (const { position, size, tint } of boards) {
        if (!surfaces.has(tint)) {
          const tinted = own(surface.clone());
          tinted.color.multiply(color.setHex(tint));
          surfaces.set(tint, tinted);
        }
        box(expanded, surfaces.get(tint), ...position, ...size);
      }
      return expanded;
    }
    const instance = own(new THREE.InstancedMesh(boxGeometry, surface, boards.length));
    instance.name = name;
    const transform = new THREE.Object3D();
    const color = new THREE.Color();
    boards.forEach(({ position, size, tint }, index) => {
      transform.position.set(...position);
      transform.scale.set(...size);
      transform.updateMatrix();
      instance.setMatrixAt(index, transform.matrix);
      if (tint !== undefined) instance.setColorAt(index, color.setHex(tint));
    });
    instance.instanceMatrix.needsUpdate = true;
    if (instance.instanceColor) instance.instanceColor.needsUpdate = true;
    instance.computeBoundingBox();
    instance.computeBoundingSphere();
    instance.castShadow = instance.receiveShadow = true;
    parent.add(instance);
    return instance;
  }

  const foundation = group(root, 'Foundation and floor');
  const shell = group(root, 'Wall assembly');
  const roof = group(root, 'Roof assembly');
  const interior = group(root, 'Interior fittings');

  bevel(foundation, stone, 0, 0.20, 0, 5.02, 0.40, 3.88, 0.065);
  bevel(foundation, edgeStone, 0, 0.385, 0, 5.1, 0.08, 3.96, 0.025);
  box(foundation, timber, 0, 0.42, 0, width, 0.035, depth);
  const floorColors = [0x926b48, 0xa47751, 0x855d43, 0x9d7650];
  const boardThickness = 0.07;
  batch(foundation, 'Floorboards', Array.from({ length: 20 }, (_, index) => ({
    position: [-2.28 + index * 0.24, floorY - boardThickness / 2, 0],
    size: [0.231, boardThickness, depth - 0.1],
    tint: floorColors[(index * 5 + Math.floor(index / 3)) % floorColors.length],
  })));
  bevel(foundation, timber, 0.78, 0.24, 2.06, 1.76, 0.48, 0.85, 0.027);
  box(foundation, varnish, 0.78, 0.475, 2.07, 1.80, 0.05, 0.85);
  for (let step = 0; step < 3; step++) {
    const height = 0.12 + step * 0.12;
    bevel(foundation, stone, 0.78, height / 2, 3.18 - step * 0.27, 1.54, height, 0.34, 0.028);
  }
  const cladding = [0x46786c, 0x3f7369, 0x568172, 0x487a73, 0x4c796d];
  function wall(name, span, x, z, yaw, opening) {
    const face = group(shell, name, x, 0, z);
    face.rotation.y = yaw;
    const boards = [];
    const core = [];
    const lining = [];
    function solid(left, right, bottom, top) {
      if (right - left < 0.01 || top - bottom < 0.01) return;
      const center = (left + right) / 2;
      const height = (bottom + top) / 2;
      core.push({ position: [center, height, 0], size: [right - left, top - bottom, wallDepth] });
      lining.push({ position: [center, height, -0.089], size: [right - left, top - bottom, 0.033] });
      const count = Math.ceil((right - left) / 0.25);
      const pitch = (right - left) / count;
      for (let index = 0; index < count; index++) {
        boards.push({
          position: [left + (index + 0.5) * pitch, (bottom + top) / 2, 0.09],
          size: [pitch - 0.013, top - bottom - 0.013, 0.032],
          tint: cladding[(index + Math.floor(left * 30) + 100) % cladding.length],
        });
      }
    }
    if (opening) {
      const { center, w, bottom, top, glazed } = opening;
      const left = center - w / 2;
      const right = center + w / 2;
      solid(-span / 2, left, floorY, eaveY);
      solid(right, span / 2, floorY, eaveY);
      solid(left, right, floorY, bottom);
      solid(left, right, top, eaveY);
      for (const jamb of [left, right]) {
        box(face, cream, jamb, (bottom + top) / 2, 0.105, 0.14, top - bottom + 0.12, 0.22);
      }
      box(face, cream, center, top, 0.105, w + 0.18, 0.15, 0.26);
      box(face, varnish, center, bottom, 0.112, w + 0.21, 0.073, 0.29);
      if (glazed) {
        box(face, glass, center, (bottom + top) / 2, 0, w, top - bottom, 0.012).name = 'Glazing';
        box(face, cream, center, (bottom + top) / 2, 0.047, 0.063, top - bottom, 0.1);
        box(face, cream, center, (bottom + top) / 2, 0.047, w, 0.062, 0.1);
      }
    } else {
      solid(-span / 2, span / 2, floorY, eaveY);
    }
    batch(face, 'Wall solids', core, shadowTeal);
    batch(face, 'Pine lining', lining, insidePine);
    batch(face, 'Cladding', boards);
    box(face, timber, 0, eaveY - 0.064, 0, span, 0.13, 0.23);
    return face;
  }

  const front = wall('Front wall and entry', width, 0, depth / 2 - wallDepth / 2, 0,
    { center: 0.78, w: 1.24, bottom: floorY, top: 2.54 });
  const back = wall('Rear wall and window', width, 0, -depth / 2 + wallDepth / 2, Math.PI,
    { center: -0.64, w: 1.43, bottom: 1.53, top: 2.43, glazed: true });
  const left = wall('West wall and window', depth - wallDepth * 2, -width / 2 + wallDepth / 2, 0,
    -Math.PI / 2, { center: 0.14, w: 1.60, bottom: 1.52, top: 2.55, glazed: true });
  const right = wall('East wall and tide gauge', depth - wallDepth * 2, width / 2 - wallDepth / 2, 0,
    Math.PI / 2);

  for (const face of [front, back]) {
    for (const x of [-width / 2 + 0.02, width / 2 - 0.02]) {
      bevel(face, cream, x, (floorY + eaveY) / 2, 0.035, 0.21, eaveY - floorY, 0.26, 0.025);
    }
  }

  // The window and doorway are actual gaps in the wall solids. The chart and
  // gauge use print on opaque geometry where lettering adds inspection detail.
  function printed(parent, name, x, y, z, w, h, paint) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    paint(canvas.getContext('2d'));
    const texture = own(new THREE.CanvasTexture(canvas));
    texture.colorSpace = THREE.SRGBColorSpace;
    const surface = material(0xffffff, { map: texture, roughness: 0.88 });
    const panel = mesh(parent, own(new THREE.PlaneGeometry(w, h)), surface, x, y, z);
    panel.name = name;
    panel.castShadow = false;
    return panel;
  }

  box(front, timber, -0.95, 2.20, 0.15, 1.82, 0.58, 0.14);
  printed(front, 'Station plaque', -0.95, 2.20, 0.224, 1.70, 0.50, (context) => {
    context.fillStyle = '#153e3d';
    context.fillRect(0, 0, 512, 256);
    context.strokeStyle = '#c9a777';
    context.lineWidth = 4;
    context.strokeRect(20, 24, 472, 208);
    context.textAlign = 'center';
    context.fillStyle = '#f2dab2';
    context.font = 'bold 48px Georgia';
    context.fillText('TIDE STATION', 256, 120);
    context.font = '26px sans-serif';
    context.fillText('NORTH QUAY', 256, 176);
  });
  const entryLamp = group(front, 'Entry lantern', 1.81, 2.29, 0.187);
  box(entryLamp, timber, 0, 0, -0.04, 0.27, 0.41, 0.12);
  bevel(entryLamp, lamp, 0, 0, 0.075, 0.19, 0.26, 0.16, 0.025);
  for (const y of [-0.154, 0.155]) box(entryLamp, brass, 0, y, 0.075, 0.27, 0.045, 0.22);
  const entryLightAnchor = group(entryLamp, 'Entry lamp socket', 0, 0, 0.19);

  // The pipe, its two clamps, and its graduated scale fit the exposed wall.
  const meterX = 0.48;
  bevel(right, cream, meterX + 0.36, 1.63, 0.145, 0.20, 1.70, 0.11, 0.02);
  batch(right, 'Gauge graduations', Array.from({ length: 11 }, (_, mark) => ({
    position: [meterX + 0.36, 0.92 + mark * 0.135, 0.207],
    size: [mark % 5 === 0 ? 0.16 : 0.09, 0.016, 0.01],
  })), timber);
  // Turn the body from a radius/height profile. The wider center covers the
  // instrument housing and the tapered shoulders carry through its silhouette.
  const gaugeProfile = [
    [0, 0], [0.058, 0], [0.068, 0.024], [0.068, 0.55],
    [0.105, 0.58], [0.122, 0.61], [0.122, 0.78], [0.105, 0.81],
    [0.068, 0.84], [0.068, 1.59], [0.10, 1.63], [0.10, 1.72],
    [0.085, 1.75], [0, 1.75],
  ].map(([radius, height]) => new THREE.Vector2(radius, height));
  const gauge = own(new THREE.LatheGeometry(gaugeProfile, 24));
  mesh(right, gauge, brass, meterX, 0.655, 0.239).name = 'Turned gauge body';
  for (const y of [1.02, 2.08]) {
    box(right, brass, meterX, y, 0.175, 0.23, 0.087, 0.18);
  }
  barrel(right, rust, meterX, 2.435, 0.239, 0.14, 0.152, 0.13);

  // Gables span the front and back, under the overhanging roof panels.
  const gable = new THREE.Shape();
  gable.moveTo(-width / 2, 0);
  gable.lineTo(width / 2, 0);
  gable.lineTo(0, ridgeY - eaveY);
  gable.closePath();
  const gableGeometry = own(new THREE.ExtrudeGeometry(gable, { depth: wallDepth, bevelEnabled: false }));
  mesh(front, gableGeometry, shadowTeal, 0, eaveY - 0.01, -wallDepth / 2);
  mesh(back, gableGeometry, shadowTeal, 0, eaveY - 0.01, -wallDepth / 2);
  for (const z of [-1.32, 0, 1.32]) {
    beam(roof, timber, [-2.32, eaveY + 0.01, z], [0, ridgeY - 0.10, z], 0.12);
    beam(roof, timber, [2.32, eaveY + 0.01, z], [0, ridgeY - 0.10, z], 0.12);
    box(roof, timber, 0, eaveY + 0.07, z, 4.62, 0.11, 0.12);
  }

  const run = width / 2 + 0.34;
  const slope = (ridgeY - eaveY) / (width / 2);
  const panelWidth = Math.hypot(run, run * slope);
  const panelDepth = depth + 0.72;
  for (const side of [-1, 1]) {
    const panel = group(roof, side < 0 ? 'West roof sheet' : 'East roof sheet',
      side * run / 2, ridgeY - run * slope / 2 + 0.03, 0);
    panel.rotation.z = -side * Math.atan(slope);
    bevel(panel, roofGreen, 0, 0, 0, panelWidth, 0.146, panelDepth, 0.036);
    batch(panel, 'Standing seams', Array.from({ length: 15 }, (_, index) => ({
      position: [0, 0.088, -panelDepth / 2 + 0.18 + index * (panelDepth - 0.36) / 14],
      size: [panelWidth - 0.07, 0.034, 0.029],
    })), ribs);
    for (const z of [-panelDepth / 2, panelDepth / 2]) {
      bevel(panel, timber, 0, -0.055, z, panelWidth + 0.02, 0.18, 0.105, 0.025);
    }
    box(panel, ribs, side * panelWidth / 2, -0.065, 0, 0.10, 0.16, panelDepth);
  }
  barrel(roof, ribs, 0, ridgeY + 0.10, 0, 0.087, 0.087, panelDepth + 0.04).rotation.x = Math.PI / 2;
  box(roof, rust, -1.33, 3.90, -0.91, 0.38, 0.59, 0.40);
  bevel(roof, brass, -1.33, 4.235, -0.91, 0.53, 0.13, 0.54, 0.032);

  const desk = group(interior, 'Chart desk', -0.88, floorY, -1.22);
  bevel(desk, varnish, 0, 0.81, 0, 1.92, 0.10, 0.76, 0.031);
  for (const x of [-0.83, 0.83]) {
    for (const z of [-0.29, 0.29]) box(desk, timber, x, 0.39, z, 0.09, 0.78, 0.10);
    box(desk, timber, x, 0.31, 0, 0.077, 0.07, 0.62);
  }
  box(desk, timber, -0.44, 0.693, 0, 0.72, 0.14, 0.67);
  box(desk, brass, -0.44, 0.70, 0.35, 0.15, 0.032, 0.055);
  box(desk, cream, 0.18, 0.876, 0.075, 0.61, 0.035, 0.38).rotation.y = -0.15;
  batch(desk, 'Ledger ruling', Array.from({ length: 5 }, (_, index) => ({
    position: [0.16, 0.895, -0.005 + index * 0.04], size: [0.40, 0.004, 0.006],
  })), timber);
  barrel(desk, brass, 0.68, 0.891, -0.15, 0.105, 0.125, 0.062);
  barrel(desk, brass, 0.68, 1.034, -0.15, 0.024, 0.034, 0.26);
  barrel(desk, lamp, 0.68, 1.196, -0.15, 0.075, 0.151, 0.136);
  const lightAnchor = group(desk, 'Desk lamp socket', 0.68, 1.13, -0.15);

  box(interior, timber, -0.85, 2.10, -1.641, 1.74, 0.96, 0.085);
  printed(interior, 'Tide chart', -0.85, 2.10, -1.591, 1.63, 0.87, (context) => {
    context.fillStyle = '#e7d5ad';
    context.fillRect(0, 0, 512, 256);
    context.fillStyle = '#3c625d';
    context.font = 'bold 27px Georgia';
    context.fillText('QUAY TIDE RECORD', 32, 48);
    context.lineWidth = 2;
    context.strokeStyle = '#778e7b';
    for (let x = 32; x <= 480; x += 28) {
      context.beginPath();
      context.moveTo(x, 72);
      context.lineTo(x, 223);
      context.stroke();
    }
    for (let y = 72; y <= 223; y += 25) {
      context.beginPath();
      context.moveTo(32, y);
      context.lineTo(480, y);
      context.stroke();
    }
    context.beginPath();
    context.lineWidth = 5;
    context.strokeStyle = '#9b483b';
    for (let x = 32; x <= 480; x += 4) {
      const y = 148 + 55 * Math.sin((x - 32) / 39) + 9 * Math.sin(x / 20);
      if (x === 32) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.stroke();
  });

  const stool = group(interior, 'Stool', -0.76, floorY, -0.33);
  barrel(stool, varnish, 0, 0.52, 0, 0.25, 0.25, 0.085);
  for (let i = 0; i < 3; i++) {
    const angle = i * Math.PI * 2 / 3;
    const x = Math.cos(angle);
    const z = Math.sin(angle);
    beam(stool, timber, [0.216 * x, 0.026, 0.216 * z], [0.15 * x, 0.49, 0.15 * z], 0.052);
  }
  const cupboard = group(interior, 'Instrument cupboard', 1.50, floorY, -0.46);
  bevel(cupboard, timber, 0, 0.43, 0, 0.83, 0.86, 0.90, 0.043);
  bevel(cupboard, varnish, 0, 0.884, 0, 0.87, 0.08, 0.94, 0.023);
  for (const y of [0.26, 0.59]) {
    box(cupboard, varnish, 0, y, 0.464, 0.72, 0.26, 0.026);
    box(cupboard, brass, 0, y, 0.489, 0.15, 0.035, 0.065);
  }
  const rack = group(interior, 'Sample line rack', -0.98, 1.94, 1.59);
  bevel(rack, varnish, 0, 0, 0, 1.23, 0.19, 0.095, 0.02);
  for (const x of [-0.43, 0, 0.43]) box(rack, brass, x, 0.015, -0.09, 0.062, 0.064, 0.15);
  const rope = own(new THREE.TorusGeometry(0.174, 0.021, 8, 28));
  const fiber = material(0xc19959, { roughness: 0.98 });
  for (let i = 0; i < 3; i++) {
    const loop = mesh(rack, rope, fiber, -0.416 + i * 0.015, -0.18, -0.118 - i * 0.027);
    loop.rotation.set(0.13, 0.14, i * 0.19);
    loop.scale.set(1, 1.18, 1);
  }

  return {
    root,
    floorY,
    parts: { foundation, shell, roof, interior },
    panels: { front, back, left, right },
    lightAnchors: { desk: lightAnchor, entry: entryLightAnchor },
    setLampLevel(value) { lamp.emissiveIntensity = value; },
    dispose() {
      root.removeFromParent();
      for (const resource of owned) resource.dispose();
      owned.clear();
    },
  };
}
