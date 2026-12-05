import assert from 'node:assert/strict';
import test from 'node:test';
import { Matrix4, Scene } from 'three';
import { WorldArt } from './world-art.js';

test('plant instances retain their placement across LOD changes, culling and return', (t) => {
  const scene = new Scene();
  const art = new WorldArt(scene);
  t.after(() => art.dispose());
  const placements = [[0, 0, 0, 0], [50, 2, 0, Math.PI / 2]];
  art.plant('tree', placements,
    p => p.box(0, 0, 0, 1, 2, 1, '#769642'),
    p => p.face([[0, 0, 0], [1, 0, 0], [0, 2, 0]], '#769642'));
  art.finish();
  art.setViewDistance(50);

  const nearMesh = scene.getObjectByName('tree near');
  const farMesh = scene.getObjectByName('tree far');
  const transforms = placements.map(([x, y, z, yaw]) =>
    new Matrix4().makeRotationY(yaw).setPosition(x, y, z).elements.map(Math.fround));
  function check(viewX, near, far) {
    art.updateView(viewX, 0);
    for (const [mesh, indices] of [[nearMesh, near], [farMesh, far]]) {
      const label = `${mesh.name} at x=${viewX}`;
      assert.ok(mesh.isInstancedMesh, label);
      assert.equal(mesh.count, indices.length, label);
      assert.equal(mesh.visible, indices.length > 0, label);
      indices.forEach((index, slot) => {
        const matrix = new Matrix4();
        mesh.getMatrixAt(slot, matrix);
        assert.deepEqual(matrix.elements, transforms[index], label);
      });
    }
  }

  check(0, [0], [1]);
  check(24, [0], [1]);
  check(25, [], [0, 1]);
  check(23, [], [0, 1]);
  check(22, [0], [1]);
  check(50, [1], [0]);
  check(110, [], []);
  check(50, [1], [0]);
  check(0, [0], [1]);
});
