import * as T from 'three';
import { lots, lotPaths, signal, trail, ground, makeGround, routeLength } from './land.js';
import { createSettlement } from './settlement.js';
import { createBlockKit } from './blockout.js';

const args = new URLSearchParams(location.search),
  blockout = args.has('blockout'),
  testing = args.has('review');
const canvas = document.querySelector('canvas');
const renderer = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: testing });
renderer.setPixelRatio(1);
renderer.setSize(innerWidth, innerHeight, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
const scene = new T.Scene();
scene.background = new T.Color(0xc2d4cc);
scene.fog = new T.FogExp2(0xbdc8c2, 0.0105);
scene.add(new T.HemisphereLight(0xdcebf0, 0xc5a18c, 1.64));
const sun = new T.DirectionalLight(0xffe6c9, 2.55);
sun.position.set(-36, 49, 24);
sun.castShadow = !args.has('noShadows');
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -49, right: 49, top: 40, bottom: -40, far: 130 });
sun.shadow.normalBias = 0.035;
scene.add(sun, sun.target);
const camera = new T.PerspectiveCamera(65, innerWidth / innerHeight, 0.035, 220);
scene.add(makeGround(blockout));
const kit = blockout ? createBlockKit() : (await import('./kit.js')).createBuildingKit();
const { root: settlement, buildings, dispatch } = createSettlement(kit, lots, ground);
scene.add(settlement);
const paper = document.createElement('canvas');
paper.width = 128;
paper.height = 88;
const ink = paper.getContext('2d');
ink.fillStyle = '#f5ddb0';
ink.fillRect(0, 0, 128, 88);
ink.strokeStyle = '#987659';
ink.strokeRect(4, 4, 120, 80);
for (let line = 0; line < 4; line++) {
  ink.beginPath();
  for (let x = 5; x < 122; x += 2) ink.lineTo(x, 14 + line * 17 + 5 * Math.sin(x * 0.08 + line));
  ink.stroke();
}
ink.strokeStyle = '#9e442e';
ink.lineWidth = 3;
ink.beginPath();
ink.moveTo(11, 66);
ink.bezierCurveTo(46, 72, 47, 15, 85, 29);
ink.lineTo(111, 14);
ink.stroke();
const map = new T.CanvasTexture(paper);
map.colorSpace = T.SRGBColorSpace;
const card = new T.Mesh(
  new T.PlaneGeometry(0.44, 0.3),
  new T.MeshStandardMaterial({ map, roughness: 1, side: T.DoubleSide }),
);
card.position.fromArray(dispatch.anchors.pickup);
card.rotation.set(-Math.PI / 2, 0, -0.2);
dispatch.root.add(card);
const signalY = ground(...signal);
const blockers = [];
if (blockout) {
  const mast = new T.Mesh(new T.ConeGeometry(0.95, 6, 5), new T.MeshStandardMaterial({ color: 0xf6ae30 }));
  mast.scale.set(0.23, 1, 0.23);
  mast.position.set(signal[0], signalY + 3, signal[1]);
  blockers.push({ x: signal[0], z: signal[1], r: 0.23 });
  scene.add(mast);
} else {
  const { dressWorld } = await import('./landscape.js');
  blockers.push(...dressWorld(scene, { expanded: args.has('expanded') }));
}
const p = new T.Vector3(),
  body = { radius: 0.3, height: 1.8, eye: 1.62 };
function canStand(x, z) {
  if (x < -42 || x > 49 || z < -29 || z > 32) return false;
  const floor = ground(x, z);
  for (const b of buildings) {
    if (Math.abs(b.x - x) > 6 || Math.abs(b.z - z) > 6) continue;
    p.set(x, floor, z).applyMatrix4(b.inverse);
    for (const { min, max } of b.colliders) {
      if (max[1] <= p.y + 0.045 || min[1] >= p.y + body.height) continue;
      const dx = p.x - T.MathUtils.clamp(p.x, min[0], max[0]),
        dz = p.z - T.MathUtils.clamp(p.z, min[2], max[2]);
      if (dx * dx + dz * dz < body.radius ** 2) return false;
    }
  }
  return !blockers.some((b) => (x - b.x) ** 2 + (z - b.z) ** 2 < (b.r + body.radius) ** 2);
}
const player = { x: lots[0][1], z: lots[0][2], yaw: 0, pitch: 0, stage: 0 };
const instructions = [
  'Collect the survey card from the dispatch desk.',
  'Follow the cart track to the yellow quarry signal.',
  'Return the signed card to the dispatch desk.',
  'Survey delivered.',
];
const pickup = dispatch.root.localToWorld(new T.Vector3(...dispatch.anchors.pickup));
function updateQuest() {
  document.querySelector('#quest').textContent = instructions[player.stage];
  card.visible = player.stage === 0 || player.stage === 3;
}
function interact() {
  const atSignal = player.stage === 1,
    target = atSignal ? signal : [pickup.x, pickup.z];
  if (!atSignal) {
    const local = p.set(player.x, ground(player.x, player.z), player.z).applyMatrix4(dispatch.inverse);
    if (Math.abs(local.x) > 2.9 || Math.abs(local.z) > 1.9) return;
  }
  if (player.stage < 3 && Math.hypot(player.x - target[0], player.z - target[1]) < 2.5) {
    player.stage++;
    updateQuest();
  }
}
function reset() {
  Object.assign(player, { x: lots[0][1], z: lots[0][2] + 0.18, yaw: 0, pitch: -0.19, stage: 0 });
  updateQuest();
}
function eyes() {
  camera.fov = 65;
  camera.updateProjectionMatrix();
  camera.position.set(player.x, ground(player.x, player.z) + body.eye, player.z);
  camera.rotation.order = 'YXZ';
  camera.rotation.set(player.pitch, player.yaw, 0);
}
function advance(dx, dz) {
  // Substeps bound collision and grade tests during long frames.
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.09));
  let moved = true;
  for (let i = 0; i < n; i++) {
    const x = player.x + dx / n,
      z = player.z + dz / n;
    if (
      !canStand(x, z) ||
      Math.abs(ground(x, z) - ground(player.x, player.z)) > (Math.hypot(dx, dz) / n) * 0.78 + 0.004
    ) {
      moved = false;
      break;
    }
    player.x = x;
    player.z = z;
  }
  return moved;
}
const keys = new Set();
let dragging = false,
  posed = false;
window.addEventListener('keydown', (e) => {
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
  keys.add(e.code);
  if (e.repeat) return;
  if (e.code === 'KeyE') interact();
  if (e.code === 'KeyR') {
    posed = false;
    reset();
  }
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
window.addEventListener('blur', () => keys.clear());
canvas.addEventListener('pointerdown', (e) => {
  dragging = true;
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointerup', () => (dragging = false));
canvas.addEventListener('pointercancel', () => (dragging = false));
canvas.addEventListener('pointermove', (e) => {
  if (dragging) {
    player.yaw -= e.movementX * 0.005;
    player.pitch = T.MathUtils.clamp(player.pitch - e.movementY * 0.004, -1.25, 1.25);
  }
});
function input(dt) {
  player.yaw += (+keys.has('ArrowLeft') - +keys.has('ArrowRight')) * dt * 2;
  const f = +(keys.has('KeyW') || keys.has('ArrowUp')) - +(keys.has('KeyS') || keys.has('ArrowDown'));
  const s = +keys.has('KeyD') - +keys.has('KeyA'),
    scale = (dt * 4) / Math.max(1, Math.hypot(f, s));
  if (f || s)
    advance(
      (-Math.sin(player.yaw) * f + Math.cos(player.yaw) * s) * scale,
      (-Math.cos(player.yaw) * f - Math.sin(player.yaw) * s) * scale,
    );
}
const views = {
  workshopPath: [[-1, 7.2, 8.5], [-6.3, 0.7, 15], 47],
  overview: [[-41, 37, 48], [1, 0.6, 2], 51],
  opposite: [[49, 29, -45], [2, 1, 3], 52],
  interior: [[-24, 0.0, 8.65], [-24, 1, 6.4], 70],
  outward: [[-24, 0, 7.3], [-23.5, 1.5, 14], 65],
  cutaway: [[-21.3, 7.7, 11.2], [-24, 0.4, 8], 50],
  threshold: [[-23.65, 0, 11.9], [-24, 1, 6.6], 63],
  yardOut: [[-9.5, 0, 13], [-2.3, 1.4, 7], 65],
  yardHome: [[-3.4, 0, 7.8], [-13.7, 1.4, 15], 65],
  hollowOut: [[11.9, 0, 3.4], [25.6, 2.8, -7.2], 65],
  hollowHome: [[16.3, 0, 0.4], [1, 1.9, 5.8], 65],
  signal: [[28.9, 0, -7], [38.7, 6.3, -9.2], 65],
  returnYard: [[-20, 0, 14.3], [-24, 1.4, 8.5], 65],
};
function showRoof(visible) {
  if (dispatch.roof.visible === visible) return;
  dispatch.roof.visible = visible;
  renderer.shadowMap.needsUpdate = true;
}
function view(name) {
  const [origin, target, fov] = views[name];
  posed = true;
  showRoof(name !== 'cutaway');
  camera.position.fromArray(origin);
  if (origin[1] === 0) camera.position.y = ground(origin[0], origin[2]) + body.eye;
  camera.fov = fov;
  camera.updateProjectionMatrix();
  camera.lookAt(...target);
  if (renderer.shadowMap.needsUpdate) renderer.render(scene, camera);
  renderer.render(scene, camera);
}
function walkTest() {
  reset();
  const trips = [];
  for (const direction of [1, -1]) {
    const nodes = direction === 1 ? trail : [...trail].reverse();
    let maxGrade = 0,
      length = 0,
      minimumSide = Infinity;
    const failed = [],
      sideFailures = [];
    for (let i = 1; i < nodes.length; i++) {
      const a = nodes[i - 1],
        b = nodes[i],
        dx = b.x - a.x,
        dz = b.z - a.z,
        h = Math.hypot(dx, dz);
      maxGrade = Math.max(maxGrade, Math.abs(ground(b.x, b.z) - ground(a.x, a.z)) / h);
      length += h;
      if (!advance(b.x - player.x, b.z - player.z)) failed.push(i);
      for (const side of [-1, 1]) {
        const clearance = canStand(b.x + ((side * dz) / h) * 0.32, b.z - ((side * dx) / h) * 0.32);
        if (!clearance) sideFailures.push({ i, side, x: b.x, z: b.z });
        minimumSide = Math.min(minimumSide, clearance ? 0.32 : 0);
      }
    }
    trips.push({ direction, length, maxGrade, minimumSide, failed, sideFailures });
  }
  reset();
  return trips;
}
function checkSignal() {
  const [x, z] = signal,
    approaches = [];
  for (const side of [-1, 1]) {
    Object.assign(player, { x, z: z + side * 1.95, stage: 1 });
    const clearStart = canStand(player.x, player.z);
    const moved = advance(0, -side * 1.27);
    interact();
    approaches.push({
      side,
      clearStart,
      moved,
      distance: Math.hypot(player.x - x, player.z - z),
      stage: player.stage,
    });
  }
  Object.assign(player, { x: 35.2, z: -8.4, stage: 1 });
  interact();
  const result = { approaches, farStage: player.stage, mastBlocked: !canStand(x, z) };
  reset();
  return result;
}
function checkLots() {
  const results = buildings.map((b, i) => {
    const points = [0.15, 1.25, 1.98, 2.48, 2.9].map((z) => b.root.localToWorld(new T.Vector3(0, 0, z)));
    const legs = [lotPaths[i], [...lotPaths[i]].reverse()].map((nodes) => {
      player.x = nodes[0].x;
      player.z = nodes[0].y;
      const failed = [];
      for (let n = 1; n < nodes.length; n++) {
        const target = nodes[n];
        if (!advance(target.x - player.x, target.y - player.z)) {
          failed.push([player.x, player.z]);
          break;
        }
      }
      return failed;
    });
    return {
      variant: lots[i][0],
      x: b.x,
      z: b.z,
      yaw: b.yaw,
      connectorFailures: legs,
      passage: points.every((v) => canStand(v.x, v.z)) && legs.every((f) => f.length === 0),
      sillError: Math.abs(points[2].y - ground(points[2].x, points[2].z)),
    };
  });
  reset();
  return results;
}
function bench() {
  posed = true;
  showRoof(true);
  camera.fov = 65;
  camera.updateProjectionMatrix();
  const times = [],
    gl = renderer.getContext(),
    pixel = new Uint8Array(4);
  for (let pass = 0; pass < 4; pass++) {
    for (let i = 2; i < trail.length - 6; i += 12) {
      const a = trail[i],
        b = trail[i + 5];
      camera.position.set(a.x, ground(a.x, a.z) + body.eye, a.z);
      camera.lookAt(b.x, ground(b.x, b.z) + body.eye, b.z);
      const begin = performance.now();
      renderer.render(scene, camera);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      if (pass) times.push(performance.now() - begin);
    }
  }
  times.sort((a, b) => a - b);
  return {
    samples: times.length,
    warmupPoses: 15,
    medianMs: times[Math.floor(times.length / 2)],
    p95Ms: times[Math.ceil(times.length * 0.95) - 1],
  };
}
if (testing) {
  document.querySelector('aside').hidden = !args.has('hud');
  window.review = {
    view,
    names: Object.keys(views),
    walkTest,
    checkLots,
    checkSignal,
    bench,
    routeLength,
    player,
    canStand,
    renderer,
    scene,
    camera,
    enterPlay() {
      showRoof(true);
      posed = false;
      reset();
      eyes();
    },
    step: input,
    face(x, z) {
      player.yaw = Math.atan2(player.x - x, player.z - z);
    },
    trail: trail.map((v) => [v.x, v.z]),
  };
}
reset();
eyes();
window.addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
});
let previous = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - previous) / 1000);
  previous = now;
  if (!posed) {
    if (!testing) input(dt);
    eyes();
  }
  renderer.render(scene, camera);
  canvas.dataset.ready = 'true';
  if (!testing || !posed) requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
