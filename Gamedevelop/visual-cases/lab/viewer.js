import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {crossing, paving} from './terrain.js';
import {sightline, toon, bloom, posts} from './studies.js';
import {views} from './views.js';

const params = new URLSearchParams(location.search);
const id = params.get('case') ?? Object.keys(views)[0];
const study = views[id];
if (!study) throw new Error('Unknown case: ' + id);
const changed = params.get('variant') === 'treatment';
const view = params.get('view') ?? study.views[0];
if (!study.views.includes(view)) throw new Error('Unknown view: ' + view);
const variants = ['control', 'treatment'];
function selector(selectorId, field, values, labels, current) {
  const el = document.getElementById(selectorId);
  for (const [i, value] of values.entries()) el.add(new Option(labels[i], value));
  el.value = current;
  el.onchange = () => {
    if (field === 'case') { params.delete('view'); params.delete('variant'); }
    params.set(field, el.value);
    location.search = params.toString();
  };
}
selector('study', 'case', Object.keys(views), Object.values(views).map(s => s.title), id);
selector('variant', 'variant', variants, study.labels, variants[Number(changed)]);
selector('view', 'view', study.views, study.views, view);
document.querySelector('nav').hidden = params.has('capture');

const canvas = document.querySelector('canvas');
const renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: false});
renderer.setPixelRatio(1);
renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1;
renderer.info.autoReset = false;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#bacac8');
const sky = new THREE.HemisphereLight('#e6f2ff', '#b8a17c', 1.05);
sky.name = 'sky'; scene.add(sky);
const sun = new THREE.DirectionalLight('#fff0d5', 2.15);
sun.position.set(-4, 7, 4); sun.name = 'sun'; scene.add(sun);
const camera = new THREE.PerspectiveCamera(54, canvas.width / canvas.height, 0.08, 120);
const aim = new THREE.Vector3(), origin = new THREE.Vector3();
function setView(eye, target, fov) {
  camera.fov = fov; camera.updateProjectionMatrix();
  origin.fromArray(eye); aim.fromArray(target);
  camera.position.copy(origin); camera.lookAt(aim);
}
const mat = color => new THREE.MeshStandardMaterial({color, roughness: 0.92});
function mesh(geometry, material, at) {
  const obj = new THREE.Mesh(geometry, material);
  obj.position.fromArray(at); scene.add(obj);
  return obj;
}
const box = (size, material, at) => mesh(new THREE.BoxGeometry(...size), material, at);
const builders = {
  'terrain-shared-crossing': crossing, 'surface-world-phase': paving, 'camera-return-sightline': sightline,
  'style-toon-bands': toon, 'lighting-signal-bloom': bloom, 'render-repeated-posts': posts
};
const probes = builders[id]({scene, changed, view, camera, setView, mesh, box, mat});
let composer;
if (id === 'lighting-signal-bloom') {
  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const pass = new UnrealBloomPass(new THREE.Vector2(canvas.width, canvas.height), probes.strength, probes.radius, probes.threshold);
  pass.enabled = changed; composer.addPass(pass);
  composer.addPass(new OutputPass());
}
function draw() {
  renderer.info.reset();
  if (composer) composer.render(0); else renderer.render(scene, camera);
}
function fit() {
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  camera.aspect = canvas.width / canvas.height;
  camera.updateProjectionMatrix();
  if (composer) composer.setSize(canvas.width, canvas.height);
  draw();
}
const gl = renderer.getContext();
function snapshot() {
  draw();
  const driver = gl.getExtension('WEBGL_debug_renderer_info');
  return {three: THREE.REVISION, gpu: driver ? gl.getParameter(driver.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
    buffer: [canvas.width, canvas.height], dpr: renderer.getPixelRatio(),
    camera: {eye: origin.toArray(), aim: aim.toArray(), fov: camera.fov},
    calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, probes};
}

// Synchronous readback makes each sample include the rendered output becoming available on the CPU.
function measure() {
  const samples = [], pixel = new Uint8Array(4);
  for (let lap = 0; lap < 3; lap++) {
    for (let i = 0; i < 24; i++) {
      camera.position.copy(origin);
      camera.position.x += 0.45 * Math.sin(i * Math.PI / 12);
      camera.lookAt(aim);
      const start = performance.now();
      draw();
      gl.readPixels(canvas.width >> 1, canvas.height >> 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      if (lap > 0) samples.push(performance.now() - start);
    }
  }
  camera.position.copy(origin); camera.lookAt(aim); draw();
  samples.sort((a, b) => a - b);
  const percentile = p => +samples[Math.ceil(p * samples.length) - 1].toFixed(2);
  return {warmup: 24, samples: samples.length, medianMs: percentile(0.50), p95Ms: percentile(0.95)};
}
fit();
window.addEventListener('resize', fit);
window.visualCase = {snapshot, measure};
