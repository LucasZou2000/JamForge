import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { Raycaster, Scene, Vector3 } from 'three';
import { createWorld } from './world.js';
import { quayZ } from './world-ground.js';

const scene = new Scene();
const world = createWorld(scene);
scene.updateMatrixWorld(true);
after(() => world.dispose());

const route = [
  [0, 14],
  [3, 10],
  [0, -8],
  [0, -35],
  [-7, -42],
  [6, -49],
];
const meshes = scene.getObjectByName('Tidewatch coast').children;
const ground = meshes.filter((mesh) => mesh.name.startsWith('Land '));

test('the quest route fits a one-metre body in both directions and follows rendered terrain', () => {
  const ray = new Raycaster();
  const down = new Vector3(0, -1, 0);
  for (const points of [route, [...route].reverse()]) {
    for (let k = 1; k < points.length; k++) {
      const [ax, az] = points[k - 1],
        [bx, bz] = points[k];
      const dx = bx - ax,
        dz = bz - az,
        length = Math.hypot(dx, dz);
      const steps = Math.ceil(length / 0.13);
      let previous = world.heightAt(ax, az);
      for (let i = 0; i <= steps; i++) {
        const t = i / steps,
          x = ax + dx * t,
          z = az + dz * t;
        for (const lateral of [-0.6, 0, 0.6]) {
          assert.ok(
            world.canStand(x + (lateral * dz) / length, z - (lateral * dx) / length, 0.5),
            `Blocked at ${x}, ${z}`,
          );
        }
        const h = world.heightAt(x, z);
        assert.ok(Math.abs(h - previous) < 0.08, `Terrain step at ${x}, ${z}`);
        previous = h;
        if (i % 11 === 0) {
          ray.set(new Vector3(x, 40, z), down);
          const hit = ray.intersectObjects(ground, false)[0];
          assert.ok(hit && Math.abs(hit.point.y - h) < 0.00001, `Terrain mismatch at ${x}, ${z}`);
        }
      }
    }
  }
});

test('gate piers, the hall, shore and extents block movement while the dock and gate remain open', () => {
  for (const x of [-2.6, 0, 2.6]) assert.ok(world.canStand(x, -8.5, 0.5));
  for (const x of [-40, -34, -29, -26, -22]) assert.ok(world.canStand(x, 5.4, 0.48));
  for (let x = -39.5; x <= 0; x += 0.05) assert.ok(world.canStand(x, quayZ(x), 0.65));
  for (const [x, z] of [
    [-28.7, 6.68],
    [-36.9, 4.14],
    [-5.69, -8.5],
    [5.69, -8.5],
    [12, -8.5],
    [-10.1, 14],
    [10.8, 13.1],
    [-20.5, -0.5],
    [11.5, -39.7],
    [-54, -7],
    [-50, -37],
    [56, 8],
    [6, -76],
    [0, 39],
  ])
    assert.equal(world.canStand(x, z, 0.32), false);
});

test('changing view distance and crossing the gate change the visible spatial batches', () => {
  const active = () => new Set(meshes.filter((mesh) => mesh.visible));
  world.updateView(0, 14);
  world.setViewDistance(55);
  const near = active();
  world.setViewDistance(95);
  const standard = active();
  world.setViewDistance(145);
  const distant = active();
  assert.ok(near.size < standard.size && standard.size < distant.size);
  assert.ok([...near].every((mesh) => standard.has(mesh)));
  world.setViewDistance(55);
  world.updateView(0, -42);
  assert.ok([...active()].some((mesh) => !near.has(mesh)));
  assert.ok(
    meshes
      .filter((mesh) => mesh.name.startsWith('Surface '))
      .every((mesh) => !mesh.castShadow && mesh.receiveShadow),
  );
});
