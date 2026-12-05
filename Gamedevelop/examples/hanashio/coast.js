import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const up = new T.Vector3(0, 1, 0);
const v = (x, y, z) => new T.Vector3(x, y, z);

// Bake static colors and transforms so that piping, planks and fittings share one draw.
function workshop() {
  const parts = [];
  function piece(geometry, color, x, y, z, rotation, scale) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    if (g !== geometry) geometry.dispose();
    for (const attr of Object.keys(g.attributes))
      if (!['position', 'normal'].includes(attr)) g.deleteAttribute(attr);
    const c = new T.Color(color),
      rgb = [];
    for (let i = 0; i < g.attributes.position.count; i++) rgb.push(c.r, c.g, c.b);
    g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
    g.applyMatrix4(
      new T.Matrix4().compose(v(x, y, z), rotation || new T.Quaternion(), scale || v(1, 1, 1)),
    );
    parts.push(g);
  }
  const box = (x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0) =>
    piece(new T.BoxGeometry(w, h, d), c, x, y, z, new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)));
  const tube = (x, y, z, rt, rb, h, n, c) => piece(new T.CylinderGeometry(rt, rb, h, n), c, x, y, z);
  const rod = (a, b, r, c) => {
    const dir = b.clone().sub(a),
      len = dir.length(),
      m = a.clone().lerp(b, 0.5);
    piece(
      new T.CylinderGeometry(r, r, len, 8),
      c,
      m.x,
      m.y,
      m.z,
      new T.Quaternion().setFromUnitVectors(up, dir.normalize()),
    );
  };
  const oval = (x, y, z, sx, sy, sz, c) =>
    piece(new T.SphereGeometry(1, 14, 9), c, x, y, z, null, v(sx, sy, sz));
  function finish() {
    const g = mergeGeometries(parts);
    parts.forEach((p) => p.dispose());
    const mesh = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.88 }));
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  }
  return { piece, box, tube, rod, oval, finish };
}

function bridge(w) {
  const z = 1.35,
    lo = 0.08,
    hi = 3.32;
  const lift = (x) => 0.115 + 0.49 * Math.sin((Math.PI * (x - lo)) / (hi - lo));
  for (let i = 0; i < 19; i++) {
    const width = (hi - lo) / 19,
      x = lo + width * (i + 0.5),
      angle = Math.atan2(lift(x + 0.015) - lift(x - 0.015), 0.03);
    w.box(x, lift(x), z, width + 0.004, 0.115, 1.01, [0xdca16d, 0xe7b47e, 0xe3ab77][i % 3], 0, 0, angle);
  }
  for (const side of [-1, 1]) {
    const zz = z + side * 0.51;
    for (const off of [-0.145, 0.27, 0.52]) {
      for (let i = 0; i < 20; i++) {
        const x0 = lo + ((hi - lo) * i) / 20,
          x1 = lo + ((hi - lo) * (i + 1)) / 20;
        w.rod(
          v(x0, lift(x0) + off, zz),
          v(x1, lift(x1) + off, zz),
          off < 0 ? 0.085 : off > 0.5 ? 0.054 : 0.029,
          off < 0 ? 0x974638 : off > 0.5 ? 0xc85543 : 0xaa4a3a,
        );
      }
    }
    for (let i = 0; i <= 6; i++) {
      const x = lo + ((hi - lo) * i) / 6,
        y = lift(x);
      w.box(x, y + 0.22, zz, 0.09, 0.77, 0.095, 0xbb5341);
      w.tube(x, y + 0.645, zz, 0.052, 0.076, 0.05, 8, 0x55504b);
      if (i === 0 || i === 6) w.oval(x, y + 0.705, zz, 0.052, 0.065, 0.052, 0xbd9c58);
    }
  }
}
function beacon(w, x, z) {
  const cream = 0xf4edd9,
    blue = 0x507b7a,
    dark = 0x40595b;
  w.tube(x, 0.09, z, 0.78, 0.84, 0.24, 12, 0x9eaa9a);
  w.tube(x, 0.32, z, 0.62, 0.7, 0.33, 16, 0xe0d6bb);
  w.tube(x, 1.37, z, 0.42, 0.62, 1.9, 16, cream);
  w.tube(x, 0.69, z, 0.584, 0.606, 0.09, 16, 0x86aaa2);
  w.tube(x, 2.37, z, 0.62, 0.45, 0.16, 16, blue);
  w.tube(x, 2.49, z, 0.61, 0.63, 0.1, 16, cream);
  w.tube(x, 2.7, z, 0.3, 0.34, 0.36, 12, 0xecc982);
  w.tube(x, 2.75, z, 0.13, 0.17, 0.42, 12, 0xffedaf);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6,
      b = ((i + 1) * Math.PI) / 6,
      r = 0.53;
    w.rod(
      v(x + r * Math.cos(a), 2.53, z + r * Math.sin(a)),
      v(x + r * Math.cos(a), 2.81, z + r * Math.sin(a)),
      0.015,
      cream,
    );
    w.rod(
      v(x + r * Math.cos(a), 2.78, z + r * Math.sin(a)),
      v(x + r * Math.cos(b), 2.78, z + r * Math.sin(b)),
      0.022,
      cream,
    );
    if (i % 2 === 0)
      w.rod(
        v(x + 0.365 * Math.cos(a), 2.53, z + 0.365 * Math.sin(a)),
        v(x + 0.365 * Math.cos(a), 3, z + 0.365 * Math.sin(a)),
        0.029,
        dark,
      );
  }
  w.tube(x, 3.02, z, 0.44, 0.47, 0.085, 12, 0x843f36);
  w.tube(x, 3.2, z, 0.055, 0.54, 0.31, 12, 0xd67350);
  w.tube(x, 3.42, z, 0.022, 0.031, 0.16, 8, blue);
  w.oval(x, 3.53, z, 0.058, 0.066, 0.058, 0xc1a066);
  w.box(x, 0.68, z + 0.55, 0.35, 0.78, 0.11, 0x547e78);
  w.box(x, 0.69, z + 0.612, 0.24, 0.61, 0.034, 0x769c90);
  w.box(x, 0.76, z + 0.633, 0.13, 0.2, 0.018, 0x36545b);
  w.box(x, 1.71, z + 0.5, 0.13, 0.27, 0.035, 0x406368);
  w.box(x, 1.72, z + 0.52, 0.12, 0.02, 0.018, cream);
}
function pier(w) {
  const x = -3.45,
    lo = 3.25,
    hi = 6.45;
  for (const xx of [x - 0.48, x + 0.48]) w.box(xx, -0.13, (lo + hi) / 2, 0.15, 0.18, hi - lo, 0x8b624a);
  for (let i = 0; i < 21; i++) {
    const d = (hi - lo) / 21,
      z = lo + (i + 0.5) * d;
    w.box(
      x,
      0.015,
      z,
      1.22 + Math.sin(i * 1.8) * 0.025,
      0.12,
      d - 0.009,
      [0xca9768, 0xd4a478, 0xdfad81, 0xc99a71][i % 4],
    );
  }
  for (const xx of [x - 0.56, x + 0.56])
    for (let i = 0; i < 4; i++) {
      const z = lo + ((hi - lo) * i) / 3;
      w.tube(xx, -0.18, z, 0.078, 0.104, 1.48, 10, 0x977456);
      w.tube(xx, 0.54, z, 0.085, 0.085, 0.04, 10, 0xd9ab79);
      for (let j = 0; j < 3; j++) w.tube(xx, 0.37 + j * 0.034, z, 0.086, 0.086, 0.02, 10, 0xe5d3a9);
      if (i < 3 && xx < x) {
        const za = z + (hi - lo) / 3;
        for (let j = 0; j < 7; j++) {
          const rope = (t) => v(xx, 0.44 - 0.16 * Math.sin(t * Math.PI), z + (za - z) * t);
          w.rod(rope(j / 7), rope((j + 1) / 7), 0.014, 0xdcca9e);
        }
      }
    }
}
function boatModel() {
  const w = workshop(),
    sections = [
      [-0.98, 0.025, 0.18],
      [-0.68, 0.23, 0.075],
      [-0.23, 0.295, 0.04],
      [0.36, 0.27, 0.04],
      [0.76, 0.18, 0.09],
      [1.02, 0.018, 0.2],
    ];
  const points = [],
    colors = [];
  const tri = (a, b, c, col) => {
    points.push(...a, ...b, ...c);
    const t = new T.Color(col);
    for (let i = 0; i < 3; i++) colors.push(t.r, t.g, t.b);
  };
  for (let i = 0; i < sections.length - 1; i++)
    for (const sign of [-1, 1]) {
      const [z, a, h] = sections[i],
        [z2, b, k] = sections[i + 1];
      const line = (z, r, h) => [
        [sign * r * 0.13, h - 0.25, z],
        [sign * r * 0.77, h - 0.16, z],
        [sign * r * 0.95, h - 0.063, z],
        [sign * r, h, z],
        [sign * r * 0.84, h - 0.024, z],
      ];
      const p = line(z, a, h),
        q = line(z2, b, k);
      for (let j = 0; j < 4; j++) {
        const color = [0xad6650, 0x588c8c, 0xf5dfb1, 0xa77f56][j];
        tri(p[j], q[j], q[j + 1], color);
        tri(p[j], q[j + 1], p[j + 1], color);
      }
      w.rod(v(...p[3]), v(...q[3]), 0.019, 0x977557);
    }
  w.box(0, -0.05, 0, 0.31, 0.05, 1.35, 0x997757);
  for (const z of [-0.5, 0.05, 0.52]) w.box(0, 0.023, z, 0.42, 0.055, 0.16, 0xe8bd87);
  w.rod(v(-0.18, 0.17, -0.68), v(0.23, 0.15, 0.58), 0.02, 0xae794c);
  w.box(0.246, 0.15, 0.65, 0.11, 0.027, 0.3, 0xca9c67, 0, 0.24);
  const mesh = new T.BufferGeometry();
  mesh.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  mesh.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  mesh.computeVertexNormals();
  const hull = new T.Mesh(mesh, new T.MeshStandardMaterial({ side: T.DoubleSide, vertexColors: true }));
  hull.castShadow = true;
  const group = new T.Group();
  group.add(w.finish(), hull);
  return group;
}
export function createCoastDetails() {
  const w = workshop();
  bridge(w);
  beacon(w, 5.45, -2.82);
  pier(w);
  const rockColors = [0x89938d, 0x8e9b8f, 0x85979b, 0xa5a797];
  const reefs = [
    [-6.8, 2.9, 0.51],
    [-7.15, 3.25, 0.34],
    [-6.52, 3.52, 0.22],
    [6.68, 2.55, 0.58],
    [7.12, 2.15, 0.37],
    [6.52, 3.05, 0.24],
    [5.25, 4.0, 0.26],
    [-4.95, 4.7, 0.23],
    [1.18, 4.89, 0.32],
    [1.63, 5.11, 0.15],
  ];
  for (const [i, [x, z, r]] of reefs.entries()) {
    const rotation = new T.Quaternion().setFromEuler(new T.Euler(0.24 * i, 0.79 * i, -0.14 * i));
    w.piece(
      new T.IcosahedronGeometry(1, 0),
      rockColors[i % 4],
      x,
      -0.61 + r * 0.15,
      z,
      rotation,
      v(r * 1.25, r, r * 0.87),
    );
    if (r > 0.3)
      for (let j = 0; j < 9; j++) {
        const a = -1.85 + j * 0.22,
          b = a + 0.205;
        w.rod(
          v(x + Math.cos(a) * r * 1.65, -0.6, z + Math.sin(a) * r * 1.1),
          v(x + Math.cos(b) * r * 1.65, -0.6, z + Math.sin(b) * r * 1.1),
          0.012,
          0xc3e2cb,
        );
      }
  }
  const root = new T.Group(),
    boat = boatModel();
  boat.position.set(-2.38, -0.41, 5.89);
  boat.rotation.y = -0.31;
  root.add(w.finish(), boat);
  return {
    root,
    update(t) {
      boat.rotation.z = 0.019 * Math.sin(t * 1.7);
      boat.rotation.x = 0.022 * Math.sin(t * 1.23);
      boat.position.y = -0.41 + 0.019 * Math.sin(t * 1.6);
    },
  };
}
