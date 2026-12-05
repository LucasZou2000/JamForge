import * as THREE from 'three';

export const TAU = 2 * Math.PI;
export const point = (x, y, z) => new THREE.Vector3(x, y, z);
export function random(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
export const tint = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), THREE.MathUtils.clamp(t, 0, 1));

// Separate vertices between authored pieces keep the rounded surface normals independent.
export class GardenBatch {
  constructor() {
    this.positions = [];
    this.colors = [];
    this.indices = [];
    this.color = new THREE.Color();
  }
  vertex(p, color) {
    const id = this.positions.length / 3;
    this.positions.push(p.x, p.y, p.z);
    this.color.set(color);
    this.colors.push(this.color.r, this.color.g, this.color.b);
    return id;
  }
  tri(a, b, c) {
    this.indices.push(a, b, c);
  }
  quad(a, b, c, d) {
    this.indices.push(a, b, c, a, c, d);
  }
  mesh(name, doubleSided = false) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3));
    geometry.setIndex(this.indices);
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.96,
      side: doubleSided ? THREE.DoubleSide : THREE.FrontSide,
    });
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.name = name;
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  }
}

// A path through unequal cross-sections gives roots, limbs and bare twigs a continuous taper.
export function branch(batch, joints, radii, dark, light, sides = 8) {
  let prior;
  for (let j = 0; j < joints.length; j++) {
    const p = joints[j];
    const tangent = joints[Math.min(j + 1, joints.length - 1)]
      .clone()
      .sub(joints[Math.max(0, j - 1)])
      .normalize();
    const guide = Math.abs(tangent.z) > 0.88 ? point(1, 0, 0) : point(0, 0, 1);
    const u = guide.cross(tangent).normalize();
    const v = tangent.clone().cross(u);
    const ring = [];
    for (let k = 0; k < sides; k++) {
      const theta = (TAU * k) / sides;
      const pos = p
        .clone()
        .addScaledVector(u, radii[j] * Math.cos(theta))
        .addScaledVector(v, radii[j] * Math.sin(theta));
      ring.push(
        batch.vertex(pos, tint(dark, light, 0.27 + 0.23 * Math.cos(theta + 0.5) + (0.3 * j) / joints.length)),
      );
    }
    if (prior)
      for (let k = 0; k < sides; k++)
        batch.quad(prior[k], prior[(k + 1) % sides], ring[(k + 1) % sides], ring[k]);
    prior = ring;
  }
  const cap = batch.vertex(joints.at(-1), light);
  for (let k = 0; k < sides; k++) batch.tri(prior[k], prior[(k + 1) % sides], cap);
}

// Broad lobes interrupt the silhouette. A second, shorter rhythm breaks the smooth elliptic edge.
export function mound(batch, c, s, low, high, seed, lobes = 5, rough = 0.13, sides = 16, rows = 8) {
  const bottom = batch.vertex(point(c.x, c.y - s.y, c.z), low);
  let last;
  for (let j = 1; j < rows; j++) {
    const phi = (Math.PI * j) / rows - Math.PI / 2;
    const cp = Math.cos(phi),
      sp = Math.sin(phi);
    const ring = [];
    for (let i = 0; i < sides; i++) {
      const a = (TAU * i) / sides;
      const relief =
        1 +
        rough *
          (0.7 * Math.sin(lobes * a + 2 * sp + seed) +
            0.42 * Math.cos(3 * a - 4 * sp + 1.8 * seed) +
            0.22 * Math.sin(8 * a + 5 * phi + seed));
      const p = point(
        c.x + s.x * cp * relief * Math.cos(a),
        c.y + s.y * (sp + cp * rough * 0.62 * Math.sin(3 * a + seed)),
        c.z + s.z * cp * relief * Math.sin(a),
      );
      const shade =
        0.27 +
        0.53 * (sp * 0.5 + 0.5) +
        0.19 * Math.sin(a + 0.4) * cp +
        0.14 * Math.sin(a * lobes + sp + seed);
      ring.push(batch.vertex(p, tint(low, high, shade)));
    }
    for (let k = 0; k < sides; k++) {
      const n = (k + 1) % sides;
      if (last) batch.quad(last[k], ring[k], ring[n], last[n]);
      else batch.tri(bottom, ring[k], ring[n]);
    }
    last = ring;
  }
  const top = batch.vertex(point(c.x, c.y + s.y, c.z), high);
  for (let k = 0; k < sides; k++) batch.tri(last[k], top, last[(k + 1) % sides]);
}

// A lanceolate blade or petal with a raised midrib and a pointed tip.
export function leaf(batch, anchor, vector, width, low, high, angle = 0) {
  const chord = Math.hypot(vector.x, vector.z);
  const across =
    chord > 0.001
      ? point(-vector.z / chord, 0, vector.x / chord)
      : point(Math.cos(angle), 0, Math.sin(angle));
  const mid = anchor.clone().addScaledVector(vector, 0.48);
  const a = batch.vertex(anchor, low);
  const b = batch.vertex(mid.clone().addScaledVector(across, width), high);
  const c = batch.vertex(anchor.clone().add(vector), high);
  const d = batch.vertex(mid.clone().addScaledVector(across, -width), high);
  mid.y += 0.32 * width;
  const e = batch.vertex(mid, tint(low, high, 0.77));
  batch.tri(a, b, e);
  batch.tri(b, c, e);
  batch.tri(c, d, e);
  batch.tri(d, a, e);
}
