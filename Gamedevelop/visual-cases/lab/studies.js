import * as THREE from 'three';

function distanceMarker(ctx, x, z, home) {
  const {box, mat, mesh} = ctx;
  const stone = mat('#d2b391'), cap = mat(home ? '#9f4939' : '#e1b84e');
  box([0.78, 2.6, 0.78], stone, [x, 1.3, z]);
  box([1.02, 0.14, 1.02], cap, [x, 2.56, z]);
  const top = mesh(new THREE.ConeGeometry(0.76, 1.1, home ? 4 : 7), cap, [x, 3.18, z]);
  top.rotation.y = Math.PI / 4;
}

// Both poses look along the same existing path, at the two directions' own targets.
export function sightline(ctx) {
  const {scene, changed, view, box, mat, setView} = ctx;
  box([26, 0.3, 38], mat('#8a8b61'), [0, -0.16, 0]);
  const pathTop = 0;
  box([2.5, 0.08, 35], mat('#c8ac83'), [0, pathTop - 0.04, 0]);
  const fence = mat('#866d51');
  for (const z of [-8, -4, 0, 4, 8]) {
    for (const x of [-1.7, 1.7]) box([0.19, 0.85, 0.19], fence, [x, 0.42, z]);
  }
  distanceMarker(ctx, 2.9, 10, true);
  distanceMarker(ctx, -2.5, -10, false);
  // A stack of drying frames on the shoulder occupies the home sightline at one approach.
  const stackX = changed ? 5.2 : 2.14;
  const rack = new THREE.Group();
  rack.position.set(stackX, 0, 4.8);
  scene.add(rack);
  for (let k = 0; k < 7; k++) {
    const board = box([1.82, 0.42, 0.65], mat(k % 2 ? '#875f4b' : '#a17358'), [0, 0.30 + k * 0.429, 0]);
    rack.add(board);
  }
  for (const x of [-0.74, 0.74]) rack.add(box([0.14, 3.21, 0.18], fence, [x, 1.62, 0.37]));
  const outbound = view === 'outbound';
  const eye = new THREE.Vector3(0, pathTop + 1.62, outbound ? 4.8 : -4.8);
  const target = new THREE.Vector3(outbound ? -2.5 : 2.9, 3.23, outbound ? -10 : 10);
  setView(eye.toArray(), [target.x * 0.55, 1.76, target.z], 53);
  scene.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(), direction = new THREE.Vector3();
  const probes = [[0, 0], [-0.22, 0], [0.22, 0], [0, -0.26], [0, 0.26]];
  const clear = probes.filter(([dx, dy]) => {
    const sample = target.clone().add(new THREE.Vector3(dx, dy, 0));
    const distance = direction.subVectors(sample, eye).length();
    ray.set(eye, direction.normalize()); ray.far = distance;
    return ray.intersectObject(rack, true).length === 0;
  });
  return {view: outbound ? 'outbound' : 'return', clearRays: clear.length,
    testedRays: probes.length, rackCenterX: stackX, eyeHeightM: eye.y - pathTop};
}

export function toon({scene, changed, mesh, box, setView, mat}) {
  const levels = changed ? [48, 95, 146, 202, 250] : [48, 250];
  const ramp = new THREE.DataTexture(new Uint8Array(levels), levels.length, 1, THREE.RedFormat);
  ramp.minFilter = ramp.magFilter = THREE.NearestFilter;
  ramp.needsUpdate = true;
  const plinth = mat('#797558');
  box([16, 0.3, 15], mat('#99a38a'), [0, -0.18, 0]);
  box([4.8, 0.30, 1.9], plinth, [0, 0.15, 0]);
  box([4.92, 0.10, 1.98], mat('#d9c3a5'), [0, 0.35, 0]);
  const points = [[0.03, 0], [0.42, 0], [0.50, 0.13], [0.69, 0.51], [0.74, 0.82],
    [0.65, 1.15], [0.38, 1.37], [0.32, 1.45], [0.38, 1.49], [0.38, 1.55],
    [0.27, 1.55], [0.27, 1.46], [0.23, 1.38]];
  const pot = new THREE.LatheGeometry(points.map(p => new THREE.Vector2(...p)), 48);
  for (const [x, s, tint] of [[-1.46, 0.73, '#ddac77'], [-0.12, 1.13, '#bc6952'], [1.45, 0.87, '#a99d60']]) {
    const m = new THREE.MeshToonMaterial({color: tint, gradientMap: ramp});
    mesh(pot, m, [x, 0.40, 0]).scale.setScalar(s);
  }
  scene.background.set('#c1d0c2');
  setView([2.6, 2.05, 5.65], [0, 1.03, 0], 42);
  return {bandCount: levels.length, rampBytes: levels, latheSegments: 48};
}

export function bloom(ctx) {
  const {scene, box, mat, mesh, setView} = ctx;
  scene.background.set('#212d40');
  scene.fog = new THREE.FogExp2('#293749', 0.042);
  scene.getObjectByName('sky').intensity = 0.50;
  scene.getObjectByName('sun').intensity = 0.78;
  const wall = mat('#73665d'), timber = mat('#69554b'), paving = mat('#8e8676');
  box([29, 0.3, 35], mat('#51574e'), [0, -0.19, -2]);
  for (let i = 0; i < 15; i++) box([3.15, 0.15, 0.83], paving, [0, 0, 6.2 - i * 0.91]);
  for (const side of [-1, 1]) {
    box([0.62, 1.12, 14], wall, [side * 2.22, 0.56, -0.8]);
    for (const z of [-7, -2.2, 2.6]) box([0.66, 1.31, 0.40], timber, [side * 2.22, 0.65, z]);
  }
  const core = new THREE.MeshStandardMaterial({color: '#ffe2a8', emissive: '#ffc561', emissiveIntensity: 5});
  for (const [x, z] of [[-1.72, 0], [1.72, -4.9]]) {
    box([0.20, 1.85, 0.20], timber, [x, 0.92, z]);
    box([0.53, 0.13, 0.53], timber, [x, 1.82, z]);
    mesh(new THREE.CylinderGeometry(0.20, 0.17, 0.53, 8), core, [x, 2.11, z]);
    mesh(new THREE.ConeGeometry(0.34, 0.24, 4), timber, [x, 2.49, z]).rotation.y = Math.PI / 4;
    const light = new THREE.PointLight('#ffc680', 8.0, 6);
    light.position.set(x * 0.82, 1.95, z); scene.add(light);
  }
  setView([0.23, 1.62 + 0.075, 4.65], [-0.15, 1.72, -3.0], 53);
  return {emissiveIntensity: 5, pointLights: 2, threshold: 1.0, strength: 0.16, radius: 0.08};
}

export function posts({scene, changed, box, mat, setView}) {
  const count = 96, geometry = new THREE.CylinderGeometry(0.13, 0.18, 1.16, 5, 1, false);
  const stone = mat('#ad7051');
  box([17, 0.35, 13.0], mat('#a9a482'), [0, -0.19, 0]);
  box([1.1, 0.06, 13], mat('#d3bd98'), [0, 0.005, 0]);
  const batch = changed ? new THREE.InstancedMesh(geometry, stone, count) : null;
  const transform = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const col = i % 12, row = Math.floor(i / 12);
    transform.position.set((col - 5.5) * 1.17 + (col < 6 ? -0.23 : 0.23), 0.572, (row - 3.5) * 1.36);
    transform.rotation.y = (i % 5) * Math.PI / 9;
    transform.updateMatrix();
    if (batch) batch.setMatrixAt(i, transform.matrix);
    else {
      const marker = new THREE.Mesh(geometry, stone);
      marker.position.copy(transform.position); marker.quaternion.copy(transform.quaternion);
      scene.add(marker);
    }
  }
  if (batch) { batch.instanceMatrix.needsUpdate = true; batch.computeBoundingSphere(); scene.add(batch); }
  setView([10.2, 8.5, 13.3], [0, 0.26, 0], 53);
  return {placements: count, sourceTrianglesPerPost: geometry.index.count / 3,
    perInstanceBufferBytes: batch ? batch.instanceMatrix.array.byteLength : 0};
}
