import * as THREE from 'three';
import { createPressKit, measurePose } from './press.js';

const canvas = document.querySelector('canvas');
const form = document.querySelector('form');
const button = form.querySelector('button');
const status = form.querySelector('output');
const manual = new URLSearchParams(location.search).has('capture');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xd7d2bb);
scene.fog = new THREE.FogExp2(0xd7d2bb, 0.075);
const camera = new THREE.PerspectiveCamera(42, 1, 0.04, 30);
const target = new THREE.Vector3(-0.18, 1.31, 0);
camera.position.set(0.97, 1.62, 2.12);
camera.lookAt(target);
scene.add(new THREE.HemisphereLight(0xfff4d4, 0x889a91, 1.8));
const sun = new THREE.DirectionalLight(0xffead1, 2.4);
sun.position.set(-3, 6, 4);
sun.castShadow = true;
Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.1, far: 15 });
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.normalBias = 0.004;
sun.shadow.bias = -0.0004;
scene.add(sun);

const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: 0xc0bba0 }));
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);
const kit = createPressKit();
const primary = kit.createPress();
const witness = kit.createPress();
witness.root.position.set(-1.47, 0, -0.48);
witness.root.rotation.y = -0.18;
scene.add(primary.root, witness.root);

function render() {
  renderer.render(scene, camera);
}
function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  render();
}
function start() {
  if (primary.start()) {
    status.value = 'Stamping';
    button.disabled = true;
  }
}
function step(seconds) {
  const events = primary.update(seconds);
  if (events.includes('contact')) status.value = 'Clay marked';
  if (events.includes('ready')) {
    status.value = 'Ready';
    button.disabled = false;
  }
  render();
  return events;
}
form.addEventListener('submit', event => {
  event.preventDefault();
  start();
});
addEventListener('resize', resize);
resize();
if (manual) {
  form.remove();
  const gl = renderer.getContext();
  const driver = gl.getExtension('WEBGL_debug_renderer_info');
  // Capture drives the same instance, delta clock and draw path as the button.
  window.pressReview = {
    start,
    step,
    pose: () => ({ primary: measurePose(primary.root), witness: measurePose(witness.root) }),
    view: {
      eye: camera.position.toArray(), target: target.toArray(), verticalFov: camera.fov,
      threeRevision: THREE.REVISION,
      glRenderer: gl.getParameter(driver ? driver.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
    },
  };
} else {
  let previousTime;
  renderer.setAnimationLoop(now => {
    step(previousTime === undefined ? 0 : (now - previousTime) / 1000);
    previousTime = now;
  });
  document.addEventListener('visibilitychange', () => { previousTime = undefined; });
}
