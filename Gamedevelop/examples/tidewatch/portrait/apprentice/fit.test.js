import test from 'node:test';
import assert from 'node:assert/strict';
import { Box3, Ray, Vector3 } from 'three';
import { apprentice } from './apprentice.js';

// Work in posed mesh coordinates. The bail should meet the hand, while the frame, glass
// and bail must have clear space around the moving sleeve.
function trianglesFor(model, region, vertices) {
  const triangles = [];
  const bounds = new Box3();
  const [first, end] = model.userData.fitRegions[region];
  const indices = model.geometry.index;
  for (let offset = first; offset < end; offset += 3) {
    const points = [0, 1, 2].map((corner) => {
      const id = indices.getX(offset + corner);
      if (!vertices.has(id)) vertices.set(id, model.getVertexPosition(id, new Vector3()));
      return vertices.get(id);
    });
    const box = new Box3().setFromPoints(points);
    bounds.union(box);
    triangles.push({ points, box });
  }
  return { triangles, bounds };
}

const ray = new Ray();
const hit = new Vector3();
function edgesCross(points, target) {
  for (let edge = 0; edge < 3; edge++) {
    ray.origin.copy(points[edge]);
    ray.direction.subVectors(points[(edge + 1) % 3], ray.origin);
    const length = ray.direction.length();
    if (length < 1e-8) continue;
    ray.direction.divideScalar(length);
    if (ray.intersectTriangle(...target, false, hit) && ray.origin.distanceTo(hit) <= length + 1e-8)
      return true;
  }
  return false;
}

function crosses(a, b) {
  if (!a.bounds.intersectsBox(b.bounds)) return false;
  return a.triangles.some((left) =>
    b.triangles.some(
      (right) =>
        left.box.intersectsBox(right.box) &&
        (edgesCross(left.points, right.points) || edgesCross(right.points, left.points)),
    ),
  );
}

test('the sling stays on the clothing', () => {
  const { repairs } = apprentice().measure();
  assert.equal(repairs.strapCovered, 0, 'part of the front of the sling is buried');
  assert.ok(repairs.strapRadialP95M < 0.013, 'the sling stands off the clothing');
});

for (const handStyle of ['detailed', 'round']) {
  test(handStyle + ' grip stays on the bail through the lift with a clear sleeve', () => {
    const { model, pose } = apprentice({ handStyle });
    // The bail, hinge ears and cap are rigid on the same bone.
    pose(0);
    const rest = new Map();
    for (const hinge of ['leftHinge', 'rightHinge']) {
      const ear = trianglesFor(model, hinge, rest);
      assert.ok(crosses(ear, trianglesFor(model, 'cap', rest)), hinge + ' detached from cap');
      assert.ok(crosses(ear, trianglesFor(model, 'bail', rest)), hinge + ' detached from handle');
    }
    for (let lift = 0; lift <= 100; lift++) {
      pose(lift / 100);
      const vertices = new Map();
      const region = (name) => trianglesFor(model, name, vertices);
      const sleeve = region('sleeve');
      const hand = region('hand');
      assert.equal(crosses(region('lamp'), sleeve), false, 'sleeve collision at ' + lift + '%');
      assert.ok(crosses(region('bail'), hand), 'lost grip at ' + lift + '%');
      assert.ok(crosses(hand, sleeve), 'open wrist at ' + lift + '%');
    }
  });
}
