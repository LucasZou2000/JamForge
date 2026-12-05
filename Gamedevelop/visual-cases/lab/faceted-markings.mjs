// Bake samples for a painted helical scale on an original tapered measuring pot.
import assert from 'node:assert/strict';
import { CylinderGeometry, Mesh, Raycaster, Vector3 } from 'three';

const bottom = 0.20;
const top = 0.42;
const height = 1;
const lift = 0.0005;
const turn = 2 * Math.PI;
const ray = new Raycaster();

for (const sides of [8, 32]) {
  const pot = new Mesh(new CylinderGeometry(top, bottom, height, sides, 1, true));
  const gaps = { cylinder: [], smooth: [], mesh: [] };
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const y = -0.44 + 0.88 * t;
    const angle = turn * (0.031 + 1.7 * t);
    const radial = new Vector3(Math.sin(angle), 0, Math.cos(angle));
    const start = radial.clone();
    start.y = y;
    ray.set(start, radial.clone().negate());
    const [hit] = ray.intersectObject(pot);
    assert.ok(hit, 'every mark must hit the outer side wall');

    const smoothRadius = bottom + (top - bottom) * (y / height + 0.5);
    // An independent horizontal section of the regular polygon gives the wall radius.
    const facetAngle = (angle % (turn / sides)) - Math.PI / sides;
    const wall = smoothRadius * Math.cos(Math.PI / sides) / Math.cos(facetAngle);
    const mark = {
      cylinder: (top + bottom) / 2 + lift,
      smooth: smoothRadius + lift,
      mesh: hit.point.dot(radial) + lift,
    };
    for (const [method, radius] of Object.entries(mark)) gaps[method].push((radius - wall) * 1000);
  }
  console.log(sides + ' sides, radial gap in millimetres');
  console.table(Object.entries(gaps).map(([method, values]) => ({
    method,
    min: Number(Math.min(...values).toFixed(3)),
    max: Number(Math.max(...values).toFixed(3)),
    buried: values.filter(value => value < 0).length,
  })));
  assert.ok(Math.min(...gaps.cylinder) < 0 && Math.max(...gaps.cylinder) > 50);
  assert.ok(Math.max(...gaps.smooth) > (sides === 8 ? 20 : 1.5));
  assert.ok(gaps.mesh.every(value => Math.abs(value - lift * 1000) < 0.0001));
  pot.geometry.dispose();
  pot.material.dispose();
}
