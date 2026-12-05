import * as T from 'three';
import { apprentice } from './apprentice.js';
const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.outputColorSpace = T.SRGBColorSpace;
document.body.prepend(renderer.domElement);
const scene = new T.Scene();
const hand = document.getElementById('hand');
const view = document.getElementById('view');
if (new URLSearchParams(location.search).get('hand') === 'detailed') hand.value = 'detailed';
const models = new Map();
function selectHand() {
  if (!models.has(hand.value)) models.set(hand.value, apprentice({ handStyle: hand.value }));
  return models.get(hand.value);
}
let actor = selectHand();
scene.add(actor.model);
const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 30);
const gameCamera = new T.PerspectiveCamera();
const target = new T.Vector3();
const sky = new T.HemisphereLight(0xfff6da, 0x889bb3, 2.1);
scene.add(sky);
for (const [c, p, i] of [
  [0xffe0ac, [3, 5, 5], 2],
  [0x98ddd9, [-3, 2, -4], 2],
]) {
  const light = new T.DirectionalLight(c, i);
  light.position.set(...p);
  scene.add(light);
}
const canvas = renderer.domElement;
const play = document.getElementById('play');
const timeline = document.getElementById('phase');
const output = document.querySelector('output');
const duration = Number(timeline.max);
let phase = 0;
let angle = 0.22;
let compact = false;
let playing = false;
let last = 0;
let frame;
let drag;

function lift(t) {
  if (t < 1.35) return T.MathUtils.smootherstep(t, 0.42, 1.35);
  return 1 - T.MathUtils.smootherstep(t, 2.08, 3.14);
}

function draw() {
  const aspect = innerWidth / innerHeight;
  actor.pose(lift(phase));
  let activeCamera = camera;
  if (!compact && view.value === 'game') {
    // Match the unobstructed starting follow camera in Tidewatch's opening square.
    const zoom = 5.9,
      pitch = 0.07;
    gameCamera.aspect = aspect;
    gameCamera.fov = T.MathUtils.clamp(T.MathUtils.radToDeg(2 * Math.atan(0.34 / aspect)), 57, 75);
    gameCamera.updateProjectionMatrix();
    target.set(0.26 * Math.cos(angle), 1.3, -0.26 * Math.sin(angle));
    gameCamera.position
      .set(
        Math.sin(angle) * Math.cos(pitch) * zoom,
        Math.sin(pitch) * zoom + 0.45,
        Math.cos(angle) * Math.cos(pitch) * zoom,
      )
      .add(target);
    gameCamera.lookAt(target);
    activeCamera = gameCamera;
  } else {
    let height = compact ? Math.max(2.12, 1.95 / aspect) : Math.max(2.43, 2.05 / aspect);
    target.set(compact ? 0.21 : 0.18, compact ? 0.696 : 0.7, 0);
    if (!compact && view.value === 'grip') {
      actor.model.skeleton.getBoneByName('hanger').getWorldPosition(target);
      target.y -= 0.055;
      height = Math.max(0.5, 0.5 / aspect);
    } else if (!compact && view.value === 'free') {
      target.set(-0.37, 0.39, 0.15);
      height = Math.max(0.43, 0.43 / aspect);
    }
    camera.top = height / 2;
    camera.bottom = -camera.top;
    camera.right = camera.top * aspect;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    camera.position.set(5 * Math.sin(angle), 0.48, 5 * Math.cos(angle)).add(target);
    camera.lookAt(target);
  }
  renderer.render(scene, activeCamera);
  timeline.value = phase;
  output.textContent =
    phase < 0.42 || phase >= 3.14 ? '守望' : phase < 1.35 ? '举灯' : phase < 2.08 ? '示意' : '收灯';
}

function animate(now) {
  phase = (phase + Math.min((now - last) / 1000, 0.1)) % duration;
  last = now;
  draw();
  frame = requestAnimationFrame(animate);
}

function setPlaying(value) {
  cancelAnimationFrame(frame);
  playing = value;
  play.textContent = value ? '暂停' : '播放';
  if (value) {
    last = performance.now();
    frame = requestAnimationFrame(animate);
  }
}

function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  draw();
}

canvas.addEventListener('pointerdown', (event) => {
  if (!event.isPrimary || event.button !== 0) return;
  canvas.setPointerCapture(event.pointerId);
  drag = { x: event.clientX, angle, id: event.pointerId };
});
canvas.addEventListener('pointermove', (event) => {
  if (!drag || drag.id !== event.pointerId) return;
  angle = drag.angle - ((event.clientX - drag.x) * 2 * Math.PI) / canvas.clientWidth;
  draw();
});
canvas.addEventListener('lostpointercapture', () => {
  drag = null;
});

document.getElementById('spin').onclick = () => {
  angle += Math.PI / 2;
  draw();
};
hand.onchange = () => {
  scene.remove(actor.model);
  actor = selectHand();
  scene.add(actor.model);
  draw();
};
view.onchange = draw;
play.onclick = () => setPlaying(!playing);
document.getElementById('restart').onclick = () => {
  phase = 0;
  draw();
  setPlaying(true);
};
timeline.oninput = () => {
  setPlaying(false);
  phase = Number(timeline.value);
  draw();
};

window.study = {
  set(t, a = 0.22, small = false) {
    setPlaying(false);
    phase = T.MathUtils.clamp(t, 0, duration);
    angle = a;
    compact = small;
    document.body.classList.toggle('capture', small);
    draw();
  },
  measure() {
    const measurements = actor.measure();
    actor.pose(lift(phase));
    return measurements;
  },
  ready: true,
};
window.addEventListener('resize', resize);
resize();
setPlaying(true);
