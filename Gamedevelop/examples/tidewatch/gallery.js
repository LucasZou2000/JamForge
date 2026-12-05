import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { WorldArt } from './world-art.js';
import { daylight } from './sunny-light.js';
import { makeFishStall, makeIceCrate } from './sunny-market.js';
import { makePostBox, makeHarborLantern } from './sunny-post.js';
import { makeMikanTree, makeHydrangea } from './sunny-flora.js';
import { makeCarpBanner, makeFishingSkiff, makeNetRack } from './sunny-wharf.js';

const specimens = [
  ['skiff', '青漆木艇', '#317d79', '沿艇沿看船内座板、两把桨和艏缆桩。', makeFishingSkiff],
  ['rack', '晒网架', '#54787e', '浮子随吊绳下垂，网孔留得住背后的光。', makeNetRack],
  ['carps', '鲤鱼风幡', '#c6513d', '转到另一侧，看鱼眼、鳞纹和张开的幡口。', makeCarpBanner],
  ['stall', '蓝帘鱼铺', '#315d78', '从鱼招牌、门帘看到台面上的鲜鱼。', makeFishStall],
  ['crate', '碎冰鱼筐', '#68a7ad', '沿筐沿看鱼背、冰块和木条的层次。', makeIceCrate],
  ['post', '海港邮筒', '#cc5643', '投信口的遮檐和浅色徽记朝向街面。', makePostBox],
  ['lantern', '潮纹港灯', '#d5ad67', '从转角看灯罩、檐口与石座。', makeHarborLantern],
  ['mikan', '蜜柑树', '#dc9335', '绕过树冠，看看果实和分枝之间的空隙。', makeMikanTree],
  ['flowers', '绣球花丛', '#8c97cb', '近看四瓣小花，退到街对面看整丛花色。', makeHydrangea],
];
const q = (s) => document.querySelector(s);
const canvas = q('#piece');
const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
renderer.setClearColor(0, 0);
renderer.outputColorSpace = T.SRGBColorSpace;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = daylight.exposure;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;
const scene = new T.Scene();
scene.add(new T.HemisphereLight(daylight.sky, daylight.ground, daylight.skyIntensity));
const sun = new T.DirectionalLight(daylight.sun, daylight.sunIntensity);
sun.castShadow = true;
sun.shadow.mapSize.set(1536, 1536);
sun.shadow.normalBias = 0.009;
sun.shadow.bias = -0.00012;
scene.add(sun, sun.target);
const floor = new T.Mesh(
  new T.PlaneGeometry(100, 100),
  new T.ShadowMaterial({ color: 0x506e62, opacity: 0.24 }),
);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -0.008;
floor.receiveShadow = true;
scene.add(floor);
const camera = new T.PerspectiveCamera(36, 1, 0.05, 70);
const orbit = new OrbitControls(camera, canvas);
orbit.enablePan = false;
orbit.minPolarAngle = 0.15;
orbit.maxPolarAngle = Math.PI * 0.485;
orbit.minDistance = 0.6;
orbit.maxDistance = 18;
let art,
  entry,
  mode = 'close',
  center = new T.Vector3(),
  box = new T.Box3(),
  size = new T.Vector3(),
  pending = false;
function paint() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => {
    pending = false;
    renderer.render(scene, camera);
    canvas.dataset.ready = 'true';
    q('#boot').hidden = true;
  });
}
orbit.addEventListener('change', paint);
// Project the actual geometry so empty corners above a tree do not change its framing.
// Perspective division accounts for the depth of each canopy edge and projecting sign.
function projectedExtent() {
  camera.updateMatrixWorld();
  const transform = new T.Matrix4();
  const point = new T.Vector3();
  const extent = { x: 0, y: 0 };
  for (const mesh of art.meshes) {
    transform.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(mesh.matrixWorld);
    const positions = mesh.geometry.getAttribute('position');
    for (let i = 0; i < positions.count; i++) {
      point.fromBufferAttribute(positions, i).applyMatrix4(transform);
      extent.x = Math.max(extent.x, Math.abs(point.x));
      extent.y = Math.max(extent.y, Math.abs(point.y));
    }
  }
  return extent;
}
function frame() {
  const { width, height } = canvas.getBoundingClientRect();
  renderer.setSize(width, height, false);
  camera.aspect = width / Math.max(1, height);
  camera.fov = Math.max(36, T.MathUtils.radToDeg(2 * Math.atan(0.26 / camera.aspect)));
  const angle = entry[0] === 'skiff' ? [0.94, 0.97, 1] : [0.48, entry[0] === 'crate' ? 0.83 : 0.37, 1];
  const direction = new T.Vector3(...angle).normalize();
  const right = new T.Vector3().crossVectors(camera.up, direction).normalize();
  const up = new T.Vector3().crossVectors(direction, right);
  const slope = Math.tan(T.MathUtils.degToRad(camera.fov * 0.5));
  orbit.target.copy(center);
  orbit.target.y -= size.y * 0.055;
  let close = 1;
  // Fit the projected corners, including the near corner of an oblique awning.
  for (const x of [box.min.x, box.max.x])
    for (const y of [box.min.y, box.max.y])
      for (const z of [box.min.z, box.max.z]) {
        const corner = new T.Vector3(x, y, z).sub(orbit.target);
        const viewDepth = corner.dot(direction);
        close = Math.max(
          close,
          viewDepth + Math.abs(corner.dot(right)) / (slope * camera.aspect * 0.84),
          viewDepth + Math.abs(corner.dot(up)) / (slope * 0.8),
        );
      }
  const dist = mode === 'street' ? 8 : close;
  camera.position.copy(orbit.target).addScaledVector(direction, dist);
  camera.updateProjectionMatrix();
  orbit.update();
  if (mode === 'street') {
    const extent = projectedExtent();
    const scale = Math.max(extent.x, extent.y) / 0.94;
    if (scale > 1) {
      camera.fov = T.MathUtils.radToDeg(2 * Math.atan(slope * scale));
      camera.updateProjectionMatrix();
    }
  }
  paint();
}
function select(id) {
  entry = specimens.find((s) => s[0] === id) || specimens[0];
  art?.dispose();
  art = new WorldArt(scene);
  entry[4](art.at(0, 0, 0));
  art.finish();
  box.setFromObject(art.root);
  floor.position.y = Math.min(0, box.min.y) - 0.008;
  box.getCenter(center);
  box.getSize(size);
  sun.target.position.copy(center);
  sun.position.copy(center).add(new T.Vector3(-4.5, 8, 5));
  const spread = Math.max(size.length() * 0.77, 1.55);
  Object.assign(sun.shadow.camera, {
    left: -spread,
    right: spread,
    top: spread,
    bottom: -spread,
    near: 0.1,
    far: 25,
  });
  sun.shadow.camera.updateProjectionMatrix();
  renderer.shadowMap.needsUpdate = true;
  q('#title').textContent = entry[1];
  q('#detail').textContent = entry[3];
  q('#size').textContent = '宽 ' + size.x.toFixed(2) + ' m · 高 ' + size.y.toFixed(2) + ' m';
  for (const b of document.querySelectorAll('[data-asset]'))
    b.setAttribute('aria-pressed', String(b.dataset.asset === entry[0]));
  frame();
}
for (const [id, name, chip] of specimens) {
  const b = document.createElement('button');
  b.dataset.asset = id;
  b.type = 'button';
  b.style.setProperty('--chip', chip);
  const swatch = document.createElement('span');
  swatch.className = 'chip';
  swatch.ariaHidden = 'true';
  b.append(swatch, document.createTextNode(name));
  b.onclick = () => select(id);
  q('#catalog').append(b);
}
for (const b of document.querySelectorAll('[data-mode]'))
  b.onclick = () => {
    mode = b.dataset.mode;
    for (const other of document.querySelectorAll('[data-mode]'))
      other.setAttribute('aria-pressed', String(other === b));
    frame();
  };
const params = new URLSearchParams(location.search);
if (params.has('review'))
  window.assetReview = () => ({
    id: entry[0],
    mode,
    width: size.x,
    height: size.y,
    depth: size.z,
    draws: renderer.info.render.calls,
    triangles: art.meshes.reduce((sum, m) => sum + m.geometry.index.count / 3, 0),
    distance: camera.position.distanceTo(orbit.target),
    camera: camera.position.clone().sub(orbit.target).toArray(),
    fov: camera.fov,
    maxAbsNdc: projectedExtent(),
  });
select(params.get('asset'));
new ResizeObserver(frame).observe(canvas.parentElement);
