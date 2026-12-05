import * as THREE from "three";

const renderer = new THREE.WebGLRenderer({
  canvas: document.querySelector("canvas"),
  antialias: false,
  preserveDrawingBuffer: true,
});
renderer.setSize(640, 360);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xc3d3cf);
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(320, 150),
  new THREE.MeshBasicMaterial({ color: 0x708e88 }),
);
ground.rotation.x = -Math.PI / 2;
scene.add(ground, new THREE.HemisphereLight(0xfff7d8, 0x5c696a, 1.8));
const sun = new THREE.DirectionalLight(0xffefd5, 2.0);
sun.position.set(-3, 6, 4);
scene.add(sun);
const shape = new THREE.CylinderGeometry(0.14, 0.25, 2, 6);
const paint = new THREE.MeshStandardMaterial({ color: 0xb5502c, roughness: 1 });
const centres = [-72, -24, 24, 72];
const cells = centres.map((x, cell) =>
  Array.from({ length: 64 }, (_, i) => {
    const h = 1 + (i % 3) / 8;
    const transform = new THREE.Object3D();
    transform.position.set(
      x + ((i % 8) - 3.5) * 1.3,
      h,
      (Math.floor(i / 8) - 3.5) * 1.5,
    );
    transform.rotation.y = (i + cell) * 0.25;
    transform.scale.y = h;
    transform.updateMatrix();
    return transform.matrix.clone();
  }),
);
function batch(matrices) {
  const mesh = new THREE.InstancedMesh(shape, paint, matrices.length);
  matrices.forEach((matrix, index) => mesh.setMatrixAt(index, matrix));
  mesh.computeBoundingSphere();
  return mesh;
}
const groups = Object.fromEntries(
  ["objects", "global", "cells"].map((name) => [name, new THREE.Group()]),
);
for (const matrix of cells.flat()) {
  const object = new THREE.Mesh(shape, paint);
  object.matrixAutoUpdate = false;
  object.matrix.copy(matrix);
  groups.objects.add(object);
}
groups.global.add(batch(cells.flat()));
for (const matrices of cells) groups.cells.add(batch(matrices));
scene.add(...Object.values(groups));
const camera = new THREE.OrthographicCamera();
function render(view, method) {
  for (const [name, group] of Object.entries(groups))
    group.visible = name === method;
  const x = { west: -72, east: 72, channel: 0, overview: 0 }[view];
  const width = view === "overview" ? 176 : 19;
  camera.left = -width / 2;
  camera.right = width / 2;
  camera.top = (width * 9) / 32;
  camera.bottom = -camera.top;
  camera.near = 0.1;
  camera.far = 250;
  camera.position.set(
    x,
    view === "overview" ? 60 : 13,
    view === "overview" ? 75 : 17,
  );
  camera.lookAt(x, 0.6, 0);
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  const { calls, triangles } = renderer.info.render;
  document.querySelector("output").textContent =
    calls + " calls, " + triangles + " triangles";
  return { calls, triangles };
}
const view = document.querySelector("#view"),
  method = document.querySelector("#method");
for (const input of [view, method])
  input.addEventListener("change", () => render(view.value, method.value));
render(view.value, method.value);
window.compareBeaconPass = (pose, strategy) => {
  const counts = render(pose, strategy);
  const gl = renderer.getContext(),
    bytes = new Uint8Array(640 * 360 * 4);
  gl.readPixels(0, 0, 640, 360, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
  return { counts, bytes };
};
