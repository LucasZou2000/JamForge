// Compare four camera policies on a detail shot of the same mounted instrument.
import assert from 'node:assert/strict';
import { Group, PerspectiveCamera, Vector3 } from 'three';

const width = 800;
const height = 450;
const eye = new Vector3(0.5, 0.7, 2.4);
const focus = new Vector3(0, 0.25, 0);
const markers = [
  new Vector3(-0.35, 0.12, 0.14),
  new Vector3(0.42, 0.48, -0.12),
  new Vector3(0.05, 0.65, 0.26),
];

function projections(mount, policy) {
  const camera = new PerspectiveCamera(42, width / height, 0.02, 200);
  const aim = focus.clone();
  camera.position.copy(eye);
  if (policy !== 'fixed-world') {
    mount.localToWorld(aim);
    if (policy === 'target-only') {
      camera.position.sub(focus).add(aim);
    } else {
      mount.localToWorld(camera.position);
      if (policy === 'mounted') camera.up.transformDirection(mount.matrixWorld);
    }
  }
  camera.lookAt(aim);
  camera.updateMatrixWorld();
  return markers.map(local => {
    const point = mount.localToWorld(local.clone()).project(camera);
    // This experiment compares visible points inside the depth range.
    assert.ok(point.z > -1 && point.z < 1);
    return [(point.x + 1) * width / 2, (1 - point.y) * height / 2];
  });
}

const reference = projections(new Group(), 'mounted');
const policies = ['fixed-world', 'target-only', 'world-up', 'mounted'];
const rows = [];
for (const pose of ['identity', 'rotated lot', 'tilted mount']) {
  const lot = new Group();
  const mount = new Group();
  lot.add(mount);
  if (pose !== 'identity') {
    lot.position.set(0.65, 0, -2.5);
    lot.rotation.y = 0.95;
    mount.position.set(0.8, 0.15, 0);
    mount.scale.setScalar(1.4);
  }
  if (pose === 'tilted mount') mount.rotation.z = 0.55;
  const errors = {};
  for (const policy of policies) {
    const observed = projections(mount, policy);
    const errorsPx = observed.map(([x, y], i) => Math.hypot(x - reference[i][0], y - reference[i][1]));
    errors[policy] = Math.max(...errorsPx);
  }
  assert.ok(errors.mounted < 1e-8);
  if (pose === 'identity') assert.ok(Object.values(errors).every(error => error < 1e-8));
  if (pose === 'rotated lot') {
    assert.ok(errors['fixed-world'] > 50 && errors['target-only'] > 10);
    assert.ok(errors['world-up'] < 1e-8);
  }
  if (pose === 'tilted mount') assert.ok(errors['world-up'] > 10);
  rows.push({ pose, ...Object.fromEntries(policies.map(name => [name, Number(errors[name].toFixed(2))])) });
}
console.table(rows);
