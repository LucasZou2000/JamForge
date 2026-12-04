import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createTideStation } from './model.js';
import { framePerspective } from './camera.js';

const preview = document.querySelector('main');
const canvas = preview.querySelector('canvas');
const viewInput = document.querySelector('#view');
const lookInput = document.querySelector('#look');
const bloomInput = document.querySelector('#bloom');
const status = document.querySelector('#status');
const query = new URLSearchParams(location.search);

function reportError(error) {
  preview.removeAttribute('data-preview-ready');
  preview.dataset.previewState = 'error';
  preview.querySelector('.controls').style.removeProperty('display');
  status.textContent = error.message;
  console.error(error);
}

function start() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.info.autoReset = false;

  const scene = new THREE.Scene();
  const background = new THREE.Color();
  scene.background = background;
  scene.fog = new THREE.Fog(background, 23, 62);
  const camera = new THREE.PerspectiveCamera(39, 1, 0.035, 115);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = false;
  controls.minDistance = 0.65;
  controls.maxDistance = 96;

  const sky = new THREE.HemisphereLight(0xc4e3ef, 0xa08163);
  const key = new THREE.DirectionalLight(0xffe2b9);
  key.position.set(-6, 9, 6);
  key.castShadow = true;
  const shadow = key.shadow;
  shadow.mapSize.set(1024, 1024);
  shadow.camera.near = 0.2;
  shadow.camera.far = 24;
  shadow.normalBias = 0.022;
  shadow.bias = -0.00008;
  shadow.radius = 2;
  const rim = new THREE.DirectionalLight(0x8ccfe6);
  rim.position.set(5, 4, -6);
  const deskLight = new THREE.PointLight(0xffad68, 3.2, 1.9);
  const entryLight = new THREE.PointLight(0xffad68, 7, 3.4);
  scene.add(sky, key, rim, deskLight, entryLight);

  const groundMaterial = new THREE.MeshStandardMaterial({ color: 0x91aeaa, roughness: 0.96 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), groundMaterial);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.035;
  ground.receiveShadow = true;
  scene.add(ground);

  const batching = query.get('batching') === 'expanded' ? 'expanded' : 'instanced';
  const stationOptions = { instanced: batching === 'instanced' };
  const station = createTideStation(stationOptions);
  const second = createTideStation(stationOptions);
  const quay = createQuay();
  second.root.position.set(3.30, 0, -0.84);
  second.root.rotation.y = -0.40;
  second.root.scale.setScalar(0.74);
  quay.add(second.root);
  scene.add(station.root, quay);

  const clay = new THREE.MeshStandardMaterial({ color: 0xbbbab6, roughness: 0.94 });
  const colorsByInstance = new Map();
  const glazing = [];
  scene.traverse((object) => {
    if (object.isInstancedMesh && object.instanceColor) colorsByInstance.set(object, object.instanceColor);
    if (object.name === 'Glazing') glazing.push(object);
  });
  const target = new THREE.WebGLRenderTarget(1, 1, {
    type: THREE.HalfFloatType, samples: Math.min(renderer.capabilities.maxSamples, 4),
  });
  const composer = new EffectComposer(renderer, target);
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.19, 0.19, 1.02);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  const directions = {
    hero: [1.06, 0.72, 1.43],
    front: [0, 0.12, 1],
    back: [-1, 0.42, -1.38],
    side: [1, 0.06, 0],
    roof: [0.12, 1, 0.28],
    underside: [0.96, -0.74, -1],
    section: [1.42, 1.06, 0.63],
    exploded: [0.84, 0.63, 1.42],
    map: [0.66, 0.86, 1.38],
  };
  const eyeHeight = 1.62;
  const interiorEye = station.floorY + eyeHeight;
  const eyeViews = {
    approach: { eye: [3.6, eyeHeight, 7.25], focus: [0.35, 1.95, 0.75], fov: 47 },
    interior: { eye: [0.98, interiorEye, 1.22], focus: [-0.70, 1.60, -1.10], fov: 60 },
    reverse: { eye: [-1.29, interiorEye, -0.42], focus: [0.52, 1.62, 1.76], fov: 62 },
    'map-approach': { eye: [2.13, eyeHeight, 3.35], focus: [0.4, 1.75, 0.65], fov: 62 },
  };
  const initialView = query.get('view');
  if (Object.hasOwn(directions, initialView) || Object.hasOwn(eyeViews, initialView)) viewInput.value = initialView;
  const initialLook = query.get('look');
  if (['day', 'night', 'clay'].includes(initialLook)) lookInput.value = initialLook;
  bloomInput.checked = query.get('bloom') !== 'off';
  if (query.get('capture') === '1') preview.querySelector('.controls').style.display = 'none';

  let renderPending = false;
  function requestDraw() {
    if (renderPending) return;
    renderPending = true;
    delete preview.dataset.previewReady;
    requestAnimationFrame(() => {
      renderPending = false;
      try {
        const shadowRefresh = renderer.shadowMap.needsUpdate;
        renderer.info.reset();
        if (lookInput.value === 'night') composer.render(0);
        else renderer.render(scene, camera);
        const { calls, triangles } = renderer.info.render;
        const stats = calls + ' calls · ' + triangles.toLocaleString('en-US') + ' triangles';
        if (status.textContent !== stats) status.textContent = stats;
        Object.assign(preview.dataset, {
          previewState: 'ready', previewReady: 'true',
          view: viewInput.value, look: lookInput.value, bloom: String(lookInput.value === 'night' && bloom.enabled),
          calls: String(calls), triangles: String(triangles), buffer: canvas.width + 'x' + canvas.height,
          shadowRefresh: String(shadowRefresh), batching,
        });
      } catch (error) {
        reportError(error);
      }
    });
  }

  function placeCamera() {
    const view = viewInput.value;
    const eyeView = eyeViews[view];
    camera.fov = eyeView?.fov ?? 39;
    camera.updateProjectionMatrix();
    controls.enabled = !eyeView;
    if (eyeView) {
      camera.position.copy(station.root.localToWorld(new THREE.Vector3(...eyeView.eye)));
      controls.target.copy(station.root.localToWorld(new THREE.Vector3(...eyeView.focus)));
      camera.lookAt(controls.target);
    } else {
      const bounds = new THREE.Box3().setFromObject(station.root);
      if (view === 'map') bounds.expandByObject(quay);
      controls.target.copy(framePerspective(camera, bounds, directions[view]));
      controls.update();
    }
  }

  function arrange() {
    const view = viewInput.value;
    const exploded = view === 'exploded';
    const section = view === 'section';
    const onMap = view === 'map' || view === 'map-approach';
    quay.visible = onMap;
    ground.visible = view !== 'underside';
    ground.position.y = onMap ? -0.79 : -0.035;
    station.root.position.set(onMap ? -3.30 : 0, 0, onMap ? -0.42 : 0);
    station.root.rotation.y = onMap ? 0.24 : 0;
    station.parts.shell.position.y = exploded ? 1.05 : 0;
    station.parts.roof.position.y = exploded ? 3.02 : 0;
    station.parts.interior.position.set(exploded ? 4.7 : 0, 0, 0);
    station.parts.roof.visible = !section;
    station.panels.right.visible = !section;
    const extent = onMap ? 9.5 : 5.6;
    shadow.camera.left = shadow.camera.bottom = -extent;
    shadow.camera.right = shadow.camera.top = extent;
    shadow.camera.updateProjectionMatrix();
    renderer.shadowMap.needsUpdate = true;
    placeCamera();
  }

  function light() {
    const night = lookInput.value === 'night';
    const neutral = lookInput.value === 'clay';
    background.setHex(night ? 0x182d37 : neutral ? 0xb9c0c2 : 0xa9c2c2);
    scene.fog.color.copy(background);
    groundMaterial.color.setHex(night ? 0x496269 : 0x8ca8a6);
    scene.overrideMaterial = neutral ? clay : null;
    sky.color.setHex(neutral ? 0xffffff : 0xc4e3ef);
    sky.groundColor.setHex(neutral ? 0xafb8bd : 0xa08163);
    sky.intensity = night ? 0.66 : 1.58;
    key.intensity = night ? 0.75 : 2.35;
    key.color.setHex(night ? 0xaccce2 : neutral ? 0xffffff : 0xffe2b9);
    rim.color.setHex(neutral ? 0xe4edfa : 0x8ccfe6);
    rim.intensity = night ? 1.18 : 0.72;
    deskLight.visible = entryLight.visible = night;
    station.lightAnchors.desk.getWorldPosition(deskLight.position);
    station.lightAnchors.entry.getWorldPosition(entryLight.position);
    station.setLampLevel(night ? 2.4 : 0.16);
    second.setLampLevel(night ? 2.4 : 0.16);
    for (const panel of glazing) panel.visible = !neutral;
    for (const [object, colors] of colorsByInstance) object.instanceColor = neutral ? null : colors;
    bloom.enabled = bloomInput.checked;
    bloomInput.disabled = !night;
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    renderer.setSize(width, height, false);
    composer.setSize(width, height);
    camera.aspect = width / height;
    placeCamera();
    requestDraw();
  }

  function refreshView() {
    arrange();
    light();
    requestDraw();
  }
  function refreshLook() {
    light();
    requestDraw();
  }

  viewInput.addEventListener('change', refreshView);
  lookInput.addEventListener('change', refreshLook);
  bloomInput.addEventListener('change', refreshLook);
  window.addEventListener('resize', resize);
  controls.addEventListener('change', requestDraw);
  canvas.addEventListener('webglcontextlost', () => reportError(new Error('Graphics context lost. Reload the preview.')));
  refreshView();
  resize();
}

function createQuay() {
  const quay = new THREE.Group();
  quay.name = 'Quay placement scene';
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  function slab(color, x, y, z, w, h, d, roughness = 0.9) {
    const surface = new THREE.MeshStandardMaterial({ color, roughness });
    const mesh = new THREE.Mesh(geometry, surface);
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    mesh.castShadow = mesh.receiveShadow = true;
    quay.add(mesh);
  }
  slab(0x376d77, 0, -0.63, 0, 15.6, 0.28, 9.6, 0.36);
  slab(0x565a49, 0, -0.20, -0.28, 13.2, 0.36, 6.9);
  for (const x of [-6.3, -3.1, 0, 3.1, 6.3]) {
    slab(0x5d553f, x, -0.30, 3.06, 0.26, 0.64, 0.26);
  }
  for (const x of [-6.2, 0, 6.2]) {
    slab(0x6a5744, x, 0.35, 2.95, 0.26, 0.70, 0.24);
  }
  const planks = new THREE.InstancedMesh(geometry, new THREE.MeshStandardMaterial({ roughness: 0.92 }), 24);
  const transform = new THREE.Object3D();
  const color = new THREE.Color();
  const colors = [0x8e7456, 0x937b5f, 0xa48664, 0x897861, 0x977755];
  for (let i = 0; i < planks.count; i++) {
    transform.position.set(0, -0.053, -3.58 + i * 0.287);
    transform.scale.set(13.24, 0.106, 0.278);
    transform.updateMatrix();
    planks.setMatrixAt(i, transform.matrix);
    planks.setColorAt(i, color.setHex(colors[(i * 3 + Math.floor(i / 4)) % colors.length]));
  }
  planks.instanceMatrix.needsUpdate = true;
  planks.instanceColor.needsUpdate = true;
  planks.castShadow = planks.receiveShadow = true;
  quay.add(planks);
  return quay;
}

try {
  start();
} catch (error) {
  reportError(error);
}
