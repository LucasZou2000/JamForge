import * as T from 'three';
import { createActor } from '../actors.js';
import { applySunnyFinish, daylight } from '../sunny-light.js';
import { attachFaceShadow } from './face-shadow.js';

const stage = document.querySelector('#stage');
const canvas = stage.querySelector('canvas');
const renderer = new T.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = daylight.exposure;
const scene = new T.Scene();
scene.background = new T.Color('#e9dfcd');
scene.add(new T.HemisphereLight('#fff4e4', '#afaabb', 1.25));
const key = new T.DirectionalLight('#ffead3', 2.25);
scene.add(key);
const actor = createActor('player');
scene.add(actor.root);
const mesh = actor.root.getObjectByProperty('isSkinnedMesh', true);
const ordinary = applySunnyFinish(mesh.material);
const painted = applySunnyFinish(mesh.material.clone());
mesh.material = painted;
const updateFaceLight = attachFaceShadow(mesh, ordinary, painted);
const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.02, 15);
const direction = new T.Vector3();
const target = new T.Vector3();
const yaw = document.querySelector('#yaw');
const angle = document.querySelector('#angle');
const turn = document.querySelector('#turn');
let previousWidth = 0,
  previousHeight = 0;
let view = 'face',
  action = 'idle',
  shotClock = 0;
const params = new URLSearchParams(location.search);
const frozen = params.has('review');
function mark(attribute, value) {
  for (const button of document.querySelectorAll('[data-' + attribute + ']'))
    button.setAttribute('aria-pressed', String(button.dataset[attribute] === value));
}
function setAction(next) {
  action = next;
  shotClock = 0;
  mark('action', next);
  actor.update(0, action);
}
function render() {
  const width = canvas.clientWidth,
    height = canvas.clientHeight;
  if (!width || !height) return;
  if (width !== previousWidth || height !== previousHeight) {
    renderer.setSize(width, height, false);
    previousWidth = width;
    previousHeight = height;
  }
  const half = Math.floor(width / 2);
  const aspect = half / height;
  const bust = view === 'face';
  const span = bust ? Math.max(0.47, 0.37 / aspect) : Math.max(1.2, 0.76 / aspect);
  Object.assign(camera, { left: -span * aspect, right: span * aspect, top: span, bottom: -span });
  camera.updateProjectionMatrix();
  target.set(0, bust ? 1.7 : 1.04, -0.01);
  camera.position.set(0.55, 0.13, view === 'back' ? 3.2 : -3.2).add(target);
  camera.lookAt(target);
  const rad = T.MathUtils.degToRad(Number(yaw.value));
  direction.set(Math.sin(rad), 0.36, -Math.cos(rad)).normalize();
  key.position.copy(direction);
  actor.root.rotation.y = T.MathUtils.degToRad(Number(turn.value));
  updateFaceLight(direction);
  renderer.setScissorTest(true);
  for (const [index, material] of [ordinary, painted].entries()) {
    mesh.material = material;
    const x = index * half,
      w = index ? width - half : half;
    renderer.setViewport(x, 0, w, height);
    renderer.setScissor(x, 0, w, height);
    renderer.render(scene, camera);
  }
  canvas.dataset.ready = 'true';
  document.querySelector('#boot').hidden = true;
}
for (const button of document.querySelectorAll('[data-view]'))
  button.onclick = () => {
    view = button.dataset.view;
    mark('view', view);
    render();
  };
for (const button of document.querySelectorAll('[data-action]'))
  button.onclick = () => {
    setAction(button.dataset.action);
    render();
  };
yaw.oninput = () => {
  angle.value = yaw.value + '°';
  render();
};
turn.oninput = () => {
  document.querySelector('#bearing').value = turn.value + '°';
  render();
};
new ResizeObserver(render).observe(stage);
actor.update(0.18, action);
let last;
function tick(now) {
  if (!document.hidden && !frozen) {
    const dt = Math.min(last === undefined ? 0 : (now - last) / 1000, 0.05);
    shotClock += dt;
    actor.update(dt, action);
    if ((action === 'cast' || action === 'attack') && shotClock > 0.76) setAction('idle');
    render();
  }
  last = now;
  if (!frozen) requestAnimationFrame(tick);
}
if (frozen)
  window.portraitReview = () => ({
    action,
    view,
    yaw: Number(yaw.value),
    turn: Number(turn.value),
    headYaw: updateFaceLight(direction),
    triangles: mesh.geometry.index.count / 3,
    faceVertices: mesh.geometry.userData.facePatch.vertexCount,
    bones: mesh.skeleton.bones.length,
    drawsPerView: renderer.info.render.calls,
  });
render();
if (!frozen) requestAnimationFrame(tick);
