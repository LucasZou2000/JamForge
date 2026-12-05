import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

function silhouette(points, front, color) {
  const shape = new T.Shape();
  shape.moveTo(points[0][0], -3);
  shape.lineTo(...points[0]);
  for (let i = 1; i < points.length - 1; i++) {
    const a = points[i],
      b = points[i + 1];
    shape.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
  }
  shape.lineTo(...points.at(-1));
  shape.lineTo(points.at(-1)[0], -3);
  shape.closePath();
  const mesh = new T.Mesh(
    new T.ShapeGeometry(shape),
    new T.MeshBasicMaterial({ color, side: T.DoubleSide }),
  );
  mesh.position.z = front;
  return mesh;
}
export function createDistance() {
  const root = new T.Group();
  root.add(
    silhouette(
      [
        [-53, -0.5],
        [-46, 1.6],
        [-41, 2.3],
        [-37, 3.2],
        [-33, 3.3],
        [-29, 5.0],
        [-25, 4.5],
        [-20, 3.05],
        [-16, 2.9],
        [-13, 1.6],
        [-6, -0.8],
      ],
      -28,
      0x9dbbb6,
    ),
  );
  root.add(
    silhouette(
      [
        [-32, -1],
        [-29, 1.1],
        [-23, 1.4],
        [-19, 2.6],
        [-15, 2.4],
        [-11, 0.7],
        [-6, 0.1],
        [-3, -1],
      ],
      -21,
      0x84a99f,
    ),
  );
  root.add(
    silhouette(
      [
        [1, -0.7],
        [6, 0.1],
        [10, 1.2],
        [12, 2.25],
        [15, 2.35],
        [17, 3.7],
        [21, 3.5],
        [26, 2.5],
        [30, 1.4],
        [38, -0.7],
      ],
      -30,
      0xb3c8be,
    ),
  );
  const cloudParts = [];
  function cloud(x, y, z, sx, sy, sz, tilt) {
    const g = new T.SphereGeometry(1, 16, 10);
    g.scale(sx, sy, sz);
    g.rotateZ(tilt);
    g.translate(x, y, z);
    cloudParts.push(g);
  }
  for (const [cx, cy, cz, s] of [
    [-16, 8, -35, 1.2],
    [9, 10, -44, 1.35],
    [-41, 8, -18, 1],
  ]) {
    for (const [x, y, a, b] of [
      [-3, 0, 2.8, 0.45],
      [-1.7, 0.35, 2, 1],
      [0.2, 0.7, 1.55, 1.35],
      [1.6, 0.35, 1.9, 0.9],
      [3, 0, 2.4, 0.4],
    ]) {
      cloud(cx + x * s, cy + y * s, cz, a * s, b * s, 0.7 * s, 0.07);
    }
  }
  const clouds = new T.Mesh(mergeGeometries(cloudParts), new T.MeshBasicMaterial({ color: 0xfff7df }));
  cloudParts.forEach((g) => g.dispose());
  root.add(clouds);
  return root;
}
function fish() {
  const g = new T.Group(),
    body = new T.SphereGeometry(1, 12, 8);
  const shape = (color, s, x, y, z) => {
    const m = new T.Mesh(body, new T.MeshStandardMaterial({ color, roughness: 0.94 }));
    m.scale.set(...s);
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };
  shape(0xefcf9f, [0.104, 0.024, 0.28], 0, 0, 0);
  shape(0xe77845, [0.081, 0.013, 0.068], -0.014, 0.02, 0.09);
  shape(0xd7663d, [0.061, 0.009, 0.055], 0.015, 0.021, -0.055);
  shape(0xe1ac79, [0.07, 0.01, 0.075], 0, 0.004, -0.26);
  shape(0xe8ca97, [0.057, 0.009, 0.056], -0.084, 0, 0.035).rotation.y = 0.52;
  shape(0xe8ca97, [0.057, 0.009, 0.056], 0.084, 0, 0.035).rotation.y = -0.52;
  return g;
}
export function createLife() {
  const root = new T.Group(),
    koi = [fish(), fish()];
  root.add(...koi);
  const shape = new T.Shape();
  shape.moveTo(0, -0.09);
  shape.bezierCurveTo(-0.072, -0.043, -0.075, 0.075, -0.021, 0.103);
  shape.lineTo(0, 0.079);
  shape.lineTo(0.024, 0.102);
  shape.bezierCurveTo(0.079, 0.057, 0.062, -0.038, 0, -0.09);
  const petals = new T.InstancedMesh(
    new T.ShapeGeometry(shape),
    new T.MeshBasicMaterial({ color: 0xffb5bf, side: T.DoubleSide }),
    32,
  );
  petals.frustumCulled = false;
  root.add(petals);
  const matrix = new T.Object3D();
  return {
    root,
    update(t) {
      koi.forEach((k, i) => {
        const a = 0.41 * t + i * 2.4,
          z = 2.8 + 0.85 * Math.sin(a),
          x = 1.92 + 0.28 * Math.cos(a) + 0.25 * Math.sin(z);
        k.position.set(x, -0.603 + i * 0.002, z);
        k.rotation.y = Math.atan2(
          -0.28 * Math.sin(a) + 0.25 * Math.cos(z) * 0.85 * Math.cos(a),
          0.85 * Math.cos(a),
        );
        k.scale.setScalar(1 - i * 0.23);
      });
      for (let i = 0; i < petals.count; i++) {
        const age = (t * (0.065 + 0.008 * (i % 4)) + i * 0.61803399) % 1,
          angle = i * 11.74;
        matrix.position.set(
          -5.4 + 1.8 * Math.cos(angle) + 3.6 * age + 0.23 * Math.sin(t + angle),
          0.1 + 4.3 * (1 - age),
          -2.2 + 2 * Math.sin(angle) + 2.9 * age + 0.26 * Math.cos(angle + t * 0.8),
        );
        matrix.rotation.set(t * (0.55 + (i % 3) * 0.13) + angle, age * 7 + angle, angle + age * 2);
        matrix.scale.setScalar((0.4 + 0.24 * (i % 3)) * Math.min(1, age * 12, (1 - age) * 13));
        matrix.updateMatrix();
        petals.setMatrixAt(i, matrix.matrix);
      }
      petals.instanceMatrix.needsUpdate = true;
    },
  };
}
