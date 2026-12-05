import * as T from 'three';
import { apprentice } from './apprentice.js';
const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.outputColorSpace = T.SRGBColorSpace;
document.body.prepend(renderer.domElement);
const scene = new T.Scene();
const actor = apprentice();
scene.add(actor.model);
const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 30);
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
const zoom = document.getElementById('zoom');
const timeline = document.getElementById('phase');
const output = document.querySelector('output');
const duration = Number(timeline.max);
let phase = 0;
let angle = 0.22;
let compact = false;
let close = false;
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
  const height = compact ? Math.max(2.12, 1.95 / aspect) : Math.max(2.43, 2.05 / aspect);
  camera.top = height / (close && !compact ? 3.05 : 2);
  camera.bottom = -camera.top;
  camera.right = camera.top * aspect;
  camera.left = -camera.right;
  camera.updateProjectionMatrix();
  const x = compact ? 0.21 : 0.18;
  const y = compact ? 0.696 : 0.7;
  camera.position.set(x + 5 * Math.sin(angle), y + 0.48, 5 * Math.cos(angle));
  camera.lookAt(x, y, 0);
  actor.pose(lift(phase));
  renderer.render(scene, camera);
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
zoom.onclick = () => {
  close = !close;
  zoom.setAttribute('aria-pressed', String(close));
  draw();
};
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
    close = false;
    zoom.setAttribute('aria-pressed', 'false');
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
