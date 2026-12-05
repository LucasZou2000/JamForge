import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { createPressKit, measurePose, timing } from './press.js';

function near(actual, expected, tolerance = 0.000001) {
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} differs from ${expected}`);
}

test('clay and stamp meet throughout the dwell and leave without penetration', () => {
  const kit = createPressKit();
  const press = kit.createPress();
  const parent = new THREE.Group();
  parent.position.set(4, -3, 2);
  parent.rotation.set(0.2, 1.3, 0.1);
  parent.add(press.root);
  press.root.position.set(1.1, 2.1, -2.2);
  press.root.rotation.y = 0.71;
  press.root.updateMatrix();
  const authoredPlacement = press.root.matrix.toArray();
  const rest = measurePose(press.root);
  near(rest.gapM, 0.22);
  assert.equal(press.start(), true);
  assert.equal(press.start(), false);

  let lastTime = 0;
  const events = [];
  for (let i = 1; i <= 108; i++) {
    const t = i / 100;
    for (const name of press.update(t - lastTime)) events.push([name, t]);
    lastTime = t;
    const { gapM, offsetM } = measurePose(press.root);
    assert.ok(gapM >= -0.000001 && gapM <= rest.gapM + 0.000001);
    near(offsetM, 0);
    if (t >= timing.contact && t <= timing.release) near(gapM, 0);
    if (t === 0.43 || t === 0.57) assert.ok(gapM > 0.001);
  }
  assert.deepEqual(events, [['contact', timing.contact], ['ready', timing.duration]]);
  near(measurePose(press.root).leverDeg, rest.leverDeg, 0.00001);
  near(measurePose(press.root).gapM, rest.gapM);
  assert.deepEqual(press.root.matrix.toArray(), authoredPlacement);
  assert.deepEqual(press.update(2), []);
  assert.equal(press.start(), true);
  assert.deepEqual(press.update(5), ['contact', 'ready']);
  assert.deepEqual(press.update(0), []);
  press.dispose();
  kit.dispose();
});

test('staggered copies borrow resources but keep clocks, events and removal local', () => {
  const kit = createPressKit();
  const a = kit.createPress();
  const b = kit.createPress();
  const world = new THREE.Group();
  world.add(a.root, b.root);
  const aFace = a.root.getObjectByName('StampFace');
  const bFace = b.root.getObjectByName('StampFace');
  assert.notEqual(aFace, bFace);
  assert.equal(aFace.geometry, bFace.geometry);
  assert.equal(aFace.material, bFace.material);
  let released = 0;
  for (const resource of [bFace.geometry, bFace.material]) {
    resource.addEventListener('dispose', () => released++);
  }
  assert.throws(() => kit.dispose(), /live presses/);
  a.start();
  assert.deepEqual(a.update(timing.contact), ['contact']);
  near(measurePose(a.root).gapM, 0);
  near(measurePose(b.root).gapM, 0.22);
  b.start();
  assert.deepEqual(b.update(0.24), []);
  const bPose = measurePose(b.root);
  near(bPose.gapM, 0.1452);
  a.dispose();
  a.dispose();
  assert.equal(world.children.length, 1);
  assert.equal(world.children[0], b.root);
  assert.deepEqual(a.update(1), []);
  assert.equal(a.start(), false);
  assert.deepEqual(measurePose(b.root), bPose);
  assert.equal(released, 0);
  assert.deepEqual(b.update(0.30), ['contact']);
  near(measurePose(b.root).gapM, 0);
  assert.deepEqual(b.update(1.00), ['ready']);
  near(measurePose(b.root).gapM, 0.22);
  assert.equal(b.start(), true);
  assert.deepEqual(b.update(2.0), ['contact', 'ready']);
  b.dispose();
  kit.dispose();
  kit.dispose();
  assert.equal(released, 2);
  assert.throws(() => kit.createPress(), /disposed/);
});
