import * as T from 'three';
import { createWorld } from './world.js';
import { createActor } from './actors.js';
import { createHUD } from './hud.js';
import { applySunnyFinish, daylight } from './sunny-light.js';
import { createGame, WARDEN } from './game.js';

const canvas = document.querySelector('#play');
const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight, false);
renderer.shadowMap.enabled = !new URLSearchParams(location.search).has('noShadows');
renderer.shadowMap.type = T.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.outputColorSpace = T.SRGBColorSpace;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = daylight.exposure;
const scene = new T.Scene();
const horizon = new T.Color(0xd0e7e6);
scene.background = horizon;
scene.fog = new T.Fog(horizon, 46, 95);
function fieldOfView(aspect) {
  // Give the narrow screen enough horizontal sight to show the Warden from the square.
  return T.MathUtils.clamp(T.MathUtils.radToDeg(2 * Math.atan(0.34 / aspect)), 57, 75);
}
const aspect = innerWidth / innerHeight;
const camera = new T.PerspectiveCamera(fieldOfView(aspect), aspect, 0.08, 95);
const ambient = new T.HemisphereLight(daylight.sky, daylight.ground, daylight.skyIntensity);
const sun = new T.DirectionalLight(daylight.sun, daylight.sunIntensity);
sun.position.set(-38, 60, 28);
sun.target.position.set(0, 0, -14);
sun.castShadow = true;
sun.shadow.mapSize.set(1536, 1536);
Object.assign(sun.shadow.camera, { left: -58, right: 58, top: 65, bottom: -65, near: 1, far: 165 });
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.bias = -0.00018;
sun.shadow.normalBias = 0.055;
scene.add(sun.target);
scene.add(ambient, sun);
const sky = new T.Mesh(
  new T.SphereGeometry(1, 28, 14),
  new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: {
      low: { value: horizon },
      high: { value: new T.Color(0x4fa9c5) },
      sunward: { value: new T.Vector3(-0.56, 0.42, -0.72).normalize() },
    },
    vertexShader:
      'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 low,high,sunward; varying vec3 v;
 float cloud(vec2 p, vec2 at, vec2 r) { return 1.-smoothstep(.89,1.,length((p-at)/r)); }
 void main(){vec3 dir=normalize(v);float h=smoothstep(-.065,.65,dir.y);vec3 c=mix(low,high,h);
 // Overlapping lobes preserve a long, quiet lower edge behind the playable skyline.
 vec2 p=vec2(atan(dir.x,-dir.z),dir.y);
 float bank=max(cloud(p,vec2(-.44,.215),vec2(.24,.035)),cloud(p,vec2(-.47,.242),vec2(.113,.057)));
 bank=max(bank,cloud(p,vec2(-.36,.233),vec2(.075,.046)));
 float east=max(cloud(p,vec2(.43,.16),vec2(.29,.025)),cloud(p,vec2(.48,.183),vec2(.13,.045)));
 east=max(east,cloud(p,vec2(.37,.177),vec2(.092,.03)));
 c=mix(c,vec3(.88,.94,.92),.82*max(bank,east));
 float ray=max(dot(dir,sunward),0.);c+=vec3(.58,.38,.14)*pow(ray,22.)+vec3(.8,.67,.40)*smoothstep(.9982,.9989,ray);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
  }),
);
sky.renderOrder = -100;
sky.frustumCulled = false;
scene.add(sky);
const reviewParams = new URLSearchParams(location.search);
const world = createWorld(scene, { fullPlants: reviewParams.has('review') && reviewParams.has('fullPlants') });
const atWharf = canvas.dataset.start === 'wharf' || reviewParams.get('start') === 'wharf';
const storageKey = atWharf ? 'jamforge.tidewatch.wharf.v1' : 'jamforge.tidewatch.v1';
const wharfArrival = { version: 1, cameraYaw: 1.59, player: { x: -27.1, z: 5.4, yaw: 1.59 } };
let checkpoint = null;
let saveConflict = false;
let saved = null;
try {
  checkpoint = localStorage.getItem(storageKey);
  saved = JSON.parse(checkpoint);
} catch {}
const arrival = saved ?? (atWharf ? wharfArrival : null);
const game = createGame(world.canStand.bind(world), arrival);
const player = createActor('player'),
  warden = createActor('warden');
const enemies = game.mobs.map(() => createActor('beast'));
const actorMaterials = new Set();
for (const actor of [player, warden, ...enemies]) {
  actor.root.traverse((part) => {
    if (part.isMesh && part.material.isMeshStandardMaterial) actorMaterials.add(part.material);
  });
}
for (const material of actorMaterials) applySunnyFinish(material);
scene.add(player.root, warden.root, ...enemies.map((m) => m.root));
warden.root.position.set(WARDEN.x, world.heightAt(WARDEN.x, WARDEN.z), WARDEN.z);
warden.root.rotation.y = Math.PI * 0.78;
// Static terrain and architecture cast the cached shadow. Mobile actors have independent contact shadows.
for (const actor of [player, warden, ...enemies])
  actor.root.traverse((node) => {
    node.castShadow = false;
  });
let shadowX = Infinity,
  shadowZ = Infinity;
const flatMaterial = (color, opacity = 1) =>
  new T.MeshBasicMaterial({
    color,
    transparent: opacity < 1,
    opacity,
    depthWrite: false,
    side: T.DoubleSide,
  });
const ringGeometry = new T.RingGeometry(0.76, 0.81, 40);
const selection = new T.Mesh(ringGeometry, flatMaterial(0xffce71, 0.92));
selection.rotation.x = -Math.PI / 2;
scene.add(selection);
function groundShadow(radius) {
  const shadow = new T.Mesh(new T.CircleGeometry(radius, 24), flatMaterial(0x242f39, 0.21));
  shadow.rotation.x = -Math.PI / 2;
  scene.add(shadow);
  return shadow;
}
const shadows = [groundShadow(0.46), groundShadow(0.48), ...enemies.map(() => groundShadow(0.75))];
function shadowAt(mesh, x, z) {
  mesh.position.set(x, world.heightAt(x, z) + 0.048, z);
}
shadowAt(shadows[1], WARDEN.x, WARDEN.z);
function noticeTexture(text, color) {
  const image = document.createElement('canvas');
  image.width = 96;
  image.height = 96;
  const ctx = image.getContext('2d');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 76px Georgia';
  ctx.lineWidth = 9;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#443729';
  ctx.strokeText(text, 48, 49);
  ctx.fillStyle = color;
  ctx.fillText(text, 48, 49);
  const tex = new T.CanvasTexture(image);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}
const questIcons = ['!', '…', '✓'].map((text, i) => noticeTexture(text, i === 1 ? '#d7e2d8' : '#ffcf55'));
const questIcon = new T.Sprite(new T.SpriteMaterial({ map: questIcons[0], depthWrite: false }));
questIcon.scale.setScalar(0.88);
scene.add(questIcon);
const shardGeometry = new T.OctahedronGeometry(0.25);
const shards = game.mobs.map(() => {
  const gem = new T.Mesh(
    shardGeometry,
    new T.MeshStandardMaterial({
      color: 0xffae36,
      emissive: 0xff8c0f,
      emissiveIntensity: 0.9,
      roughness: 0.32,
      flatShading: true,
    }),
  );
  gem.scale.y = 1.7;
  scene.add(gem);
  return gem;
});
const sparks = [];
function emit(effect) {
  const color = { strike: 0xffdf91, burst: 0x85e8ff, level: 0xffda61, heal: 0x84ffc7, hurt: 0xff9576 }[
    effect.type
  ];
  const origin = new T.Vector3(effect.x, world.heightAt(effect.x, effect.z) + 0.85, effect.z);
  let mesh;
  if (effect.type === 'burst') {
    const from = new T.Vector3(
      effect.fromX,
      world.heightAt(effect.fromX, effect.fromZ) + 1.0,
      effect.fromZ,
    );
    const path = new T.LineCurve3(from, origin);
    mesh = new T.Mesh(new T.TubeGeometry(path, 1, 0.055, 6, false), flatMaterial(color, 0.95));
  } else {
    mesh = new T.Mesh(
      new T.TorusGeometry(effect.type === 'level' ? 0.85 : 0.48, 0.04, 6, 28),
      flatMaterial(color, 0.96),
    );
    mesh.position.copy(origin);
    mesh.rotation.x = effect.type === 'strike' ? -0.95 : -Math.PI / 2;
  }
  scene.add(mesh);
  sparks.push({ mesh, age: 0, type: effect.type });
}
function save() {
  if (saveConflict) return;
  try {
    if (localStorage.getItem(storageKey) !== checkpoint) {
      saveConflict = true;
      return;
    }
    const next = JSON.stringify({ ...game.save(), cameraYaw: yaw });
    if (next === checkpoint) return;
    localStorage.setItem(storageKey, next);
    checkpoint = next;
  } catch {}
}
let yaw = Number.isFinite(arrival?.cameraYaw) ? arrival.cameraYaw : 0,
  pitch = atWharf ? 0.25 : 0.07,
  zoom = 5.9;
let shoulder = 0;
let currentRange = null,
  followDistance = null;
const focus = new T.Vector3(),
  proposed = new T.Vector3();
function setRange(range) {
  if (range === currentRange) return;
  currentRange = range;
  camera.far = range;
  camera.updateProjectionMatrix();
  scene.fog.near = range * 0.47;
  scene.fog.far = range;
  sky.scale.setScalar(range * 0.9);
  world.setViewDistance(range);
  renderer.shadowMap.needsUpdate = true;
}
function cameraFrame(dt) {
  const p = game.player;
  focus.set(p.x, world.heightAt(p.x, p.z) + 1.3, p.z);
  const sin = Math.sin(yaw),
    cos = Math.cos(yaw);
  const inCombat = Boolean(game.mobs[game.targetId]?.hp);
  const halfWidth = zoom * (followDistance ?? 1) * Math.tan(T.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
  const goalShoulder = Math.min(inCombat ? 1.5 : 0.26, halfWidth * 0.45);
  shoulder = T.MathUtils.lerp(shoulder, goalShoulder, 1 - Math.exp(-dt * 8));
  // Keep the selected creature visible past the player, including at close range.
  for (let i = 1; i <= 5; i++) {
    const offset = (shoulder * i) / 5,
      x = p.x + cos * offset,
      z = p.z - sin * offset;
    if (!world.canStand(x, z, 0.2)) break;
    focus.x = x;
    focus.z = z;
  }
  const horizontal = Math.cos(pitch) * zoom;
  proposed.set(sin * horizontal, Math.sin(pitch) * zoom + 0.45, cos * horizontal);
  let allowed = 1;
  const steps = Math.ceil(zoom / 0.28);
  for (let i = 1; i <= steps; i++) {
    const t = i / steps,
      x = focus.x + proposed.x * t,
      z = focus.z + proposed.z * t;
    if (!world.canStand(x, z, 0.19) || focus.y + proposed.y * t < world.heightAt(x, z) + 0.24) {
      allowed = Math.max(0.1, (i - 1) / steps);
      break;
    }
  }
  if (followDistance === null || allowed < followDistance) followDistance = allowed;
  else followDistance = T.MathUtils.lerp(followDistance, allowed, 1 - Math.exp(-dt * 8));
  camera.position.copy(focus).addScaledVector(proposed, followDistance);
  camera.lookAt(focus);
  sky.position.copy(camera.position);
  if (world.updateView(p.x, p.z)) renderer.shadowMap.needsUpdate = true;
  if (Math.hypot(p.x - shadowX, p.z - shadowZ) > 12) {
    renderer.shadowMap.needsUpdate = true;
    shadowX = p.x;
    shadowZ = p.z;
  }
}
function perform(id, picked) {
  game.act(id, picked);
  refreshUI();
  save();
}
const hud = createHUD(document.querySelector('#hud'), perform);
function refreshUI() {
  const snapshot = game.snapshot(yaw);
  setRange(snapshot.viewDistance);
  if (saveConflict) snapshot.message = '其他页面已保存进度 · 刷新此页以继续存档';
  hud.render(snapshot);
}
const keys = new Set();
const shortcuts = {
  Digit1: 'strike',
  Digit2: 'burst',
  Digit3: 'heal',
  KeyE: 'interact',
  KeyJ: 'journal',
  Tab: 'target',
  KeyV: 'view',
  KeyR: 'restart',
  Escape: 'dismiss',
};
window.addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (['Tab', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code))
    e.preventDefault();
  keys.add(e.code);
  if (!e.repeat && shortcuts[e.code]) perform(shortcuts[e.code]);
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
window.addEventListener('blur', () => {
  keys.clear();
  stickX = stickY = 0;
  save();
});
window.addEventListener('pagehide', save);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    keys.clear();
    save();
  }
});
const raycaster = new T.Raycaster();
function pick(x, y) {
  const ndc = new T.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2);
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects([...enemies.map((a) => a.root), warden.root, ...shards], true);
  for (const hit of hits) {
    let root = hit.object;
    while (root && root.parent !== scene) root = root.parent;
    if (!root?.visible) continue;
    const i = enemies.findIndex((a) => a.root === root);
    if (i >= 0 && game.mobs[i].hp) {
      game.select(i);
      refreshUI();
      return;
    }
    if (root === warden.root || shards.includes(root)) {
      perform('interact', root === warden.root ? WARDEN : game.mobs[shards.indexOf(root)]);
      return;
    }
  }
}
let drag = null;
canvas.addEventListener('pointerdown', (e) => {
  if (drag) return;
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false };
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  if (drag?.id !== e.pointerId) return;
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y;
  if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 3) return;
  drag.moved = true;
  yaw -= dx * 0.005;
  pitch = T.MathUtils.clamp(pitch + dy * 0.004, -0.14, 0.95);
  drag.x = e.clientX;
  drag.y = e.clientY;
});
canvas.addEventListener('pointerup', (e) => {
  if (drag?.id === e.pointerId) {
    if (!drag.moved) pick(e.clientX, e.clientY);
    drag = null;
  }
});
canvas.addEventListener('pointercancel', () => {
  drag = null;
});
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    zoom = T.MathUtils.clamp(zoom + e.deltaY * 0.007, 2.6, 11);
  },
  { passive: false },
);
let stickX = 0,
  stickY = 0,
  stickID = null;
const stick = document.querySelector('#stick');
function stickInput(e) {
  const box = stick.getBoundingClientRect(),
    x = (e.clientX - box.left - box.width / 2) / 28,
    y = (e.clientY - box.top - box.height / 2) / 28;
  const n = Math.max(1, Math.hypot(x, y));
  stickX = x / n;
  stickY = -y / n;
  stick.firstElementChild.style.transform = 'translate(' + stickX * 22 + 'px,' + -stickY * 22 + 'px)';
}
stick.addEventListener('pointerdown', (e) => {
  stickID = e.pointerId;
  stick.setPointerCapture(stickID);
  stickInput(e);
});
stick.addEventListener('pointermove', (e) => {
  if (e.pointerId === stickID) stickInput(e);
});
function stickEnd() {
  stickX = stickY = 0;
  stickID = null;
  stick.firstElementChild.style.transform = '';
}
stick.addEventListener('pointerup', stickEnd);
stick.addEventListener('pointercancel', stickEnd);
window.addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.fov = fieldOfView(camera.aspect);
  camera.updateProjectionMatrix();
});

let elapsed = 0,
  accumulator = 0,
  last = performance.now(),
  uiDelay = 1,
  saveDelay = 0,
  lastRevision = -1;
function frame(now) {
  const dt = Math.min(0.18, Math.max(0, (now - last) / 1000));
  last = now;
  elapsed += dt;
  accumulator += dt;
  const startX = game.player.x, startZ = game.player.z;
  while (accumulator >= 1 / 60) {
    const tick = 1 / 60;
    accumulator -= tick;
    yaw += (+keys.has('ArrowLeft') - keys.has('ArrowRight')) * tick * 2;
    const forward =
      +(keys.has('KeyW') || keys.has('ArrowUp')) - +(keys.has('KeyS') || keys.has('ArrowDown')) + stickY;
    const side = +keys.has('KeyD') - keys.has('KeyA') + stickX;
    const norm = Math.max(1, Math.hypot(forward, side));
    game.tick(
      tick,
      (side * Math.cos(yaw) - forward * Math.sin(yaw)) / norm,
      (-side * Math.sin(yaw) - forward * Math.cos(yaw)) / norm,
    );
  }
  const p = game.player;
  player.root.position.set(p.x, world.heightAt(p.x, p.z), p.z);
  player.root.rotation.y = p.yaw;
  player.update(dt, game.pose, Math.hypot(p.x - startX, p.z - startZ));
  warden.update(dt, 'idle');
  shadowAt(shadows[0], p.x, p.z);
  const st = p.quest === 'available' ? 0 : p.quest === 'ready' ? 2 : 1;
  questIcon.visible = p.quest !== 'complete';
  questIcon.material.map = questIcons[st];
  questIcon.position.copy(warden.root.position);
  questIcon.position.y += 2.55 + 0.08 * Math.sin(elapsed * 2);
  for (const m of game.mobs) {
    const a = enemies[m.id],
      y = world.heightAt(m.x, m.z);
    a.root.visible = Boolean(m.hp || m.fallen < 1.6);
    a.root.position.set(m.x, y, m.z);
    a.root.rotation.y = m.yaw;
    if (a.root.visible)
      a.update(
        dt,
        !m.hp ? 'dead' : m.action > 0 ? 'attack' : m.hit > 0 ? 'hit' : m.moving ? 'walk' : 'idle',
      );
    const shadow = shadows[m.id + 2];
    shadow.visible = a.root.visible;
    if (shadow.visible) shadowAt(shadow, m.x, m.z);
    const gem = shards[m.id];
    gem.visible = m.drop;
    if (m.drop) {
      gem.position.set(m.x, y + 0.68 + Math.sin(elapsed * 3) * 0.1, m.z);
      gem.rotation.y = elapsed * 1.6;
    }
  }
  const selected = game.mobs[game.targetId];
  selection.visible = Boolean(selected?.hp);
  if (selection.visible)
    selection.position.set(selected.x, world.heightAt(selected.x, selected.z) + 0.07, selected.z);
  for (const e of game.effects.splice(0)) emit(e);
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i];
    s.age += dt;
    s.mesh.material.opacity = Math.max(0, 1 - s.age / 0.46);
    if (s.type !== 'burst') {
      s.mesh.scale.setScalar(1 + s.age * 1.8);
      s.mesh.position.y += dt * 0.6;
    }
    if (s.age >= 0.46) {
      scene.remove(s.mesh);
      s.mesh.geometry.dispose();
      s.mesh.material.dispose();
      sparks.splice(i, 1);
    }
  }
  uiDelay += dt;
  saveDelay += dt;
  if (uiDelay >= 0.09) {
    refreshUI();
    uiDelay = 0;
  }
  if (game.revision !== lastRevision || saveDelay >= 3) {
    save();
    lastRevision = game.revision;
    saveDelay = 0;
  }
  cameraFrame(dt);
  renderer.render(scene, camera);
  document.querySelector('#boot').hidden = true;
  canvas.dataset.ready = 'true';
  requestAnimationFrame(frame);
}
refreshUI();
cameraFrame(0);
if (new URLSearchParams(location.search).has('review')) {
  function screenX(root, height) {
    return root.position.clone().add(new T.Vector3(0, height, 0)).project(camera).x;
  }
  window.tidewatchReview = () => ({
    framing: {
      player: screenX(player.root, 1.3),
      warden: screenX(warden.root, 1.4),
      target: game.targetId === null ? null : screenX(enemies[game.targetId].root, 0.8),
    },
    state: game.snapshot(yaw),
    mobs: game.mobs.map((m) => ({ ...m })),
    yaw,
    camera: camera.position.toArray(),
    far: camera.far,
    scene: scene.uuid,
    skinned: scene.getObjectsByProperty('isSkinnedMesh', true).length,
    draws: renderer.info.render.calls,
    triangles: renderer.info.render.triangles,
  });
}
requestAnimationFrame(frame);
