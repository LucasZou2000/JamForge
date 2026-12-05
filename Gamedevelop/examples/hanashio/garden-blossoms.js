import * as THREE from 'three';
import { TAU, point, tint, random } from './garden-shapes.js';

// An original twig-length blossom stamp. Each painted floret has five coloured
// petals and a seed centre. Gaps between florets survive alpha testing at the rim.
function blossomStamp() {
  const n = 128,
    data = new Uint8Array(n * n * 4),
    rng = random(71309);
  function spot(cx, cy, rx, ry, angle, color) {
    const co = Math.cos(angle),
      si = Math.sin(angle),
      size = Math.max(rx, ry) + 1;
    for (let y = Math.max(0, Math.floor(cy - size)); y <= Math.min(n - 1, Math.ceil(cy + size)); y++) {
      for (let x = Math.max(0, Math.floor(cx - size)); x <= Math.min(n - 1, Math.ceil(cx + size)); x++) {
        const dx = x - cx,
          dy = y - cy,
          u = (co * dx + si * dy) / rx,
          v = (-si * dx + co * dy) / ry;
        const d = u * u + v * v;
        if (d >= 1) continue;
        const i = (y * n + x) * 4;
        data[i] = color[0];
        data[i + 1] = color[1];
        data[i + 2] = color[2];
        data[i + 3] = Math.max(data[i + 3], Math.min(255, Math.round((1 - d) * 1280)));
      }
    }
  }
  const knots = [
    [0.22, 0.43, 0.14],
    [0.39, 0.57, 0.22],
    [0.56, 0.49, 0.22],
    [0.73, 0.63, 0.15],
    [0.81, 0.41, 0.11],
    [0.41, 0.29, 0.1],
    [0.63, 0.28, 0.085],
  ];
  for (const [gx, gy, extent] of knots) {
    const total = Math.round(9 + extent * 45);
    for (let k = 0; k < total; k++) {
      const a = rng() * TAU,
        r = Math.sqrt(rng()) * extent;
      const x = (gx + Math.cos(a) * r) * n,
        y = (gy + Math.sin(a) * r) * n;
      const scale = 2.5 + 2.6 * rng(),
        rot = rng() * TAU;
      const t = Math.max(0, Math.min(1, 0.13 + 0.38 * rng() + 0.42 * gy + 0.21 * Math.sin(a)));
      const col = [Math.round(228 + 27 * t), Math.round(148 + 75 * t), Math.round(171 + 65 * t)];
      for (let p = 0; p < 5; p++) {
        const d = rot + (p * TAU) / 5;
        spot(
          x + Math.cos(d) * scale * 0.58,
          y + Math.sin(d) * scale * 0.58,
          scale * 0.86,
          scale * 0.56,
          d,
          col,
        );
      }
      if (scale > 4.1) spot(x, y, 0.72, 0.72, 0, [255, 214, 171]);
    }
  }
  const tex = new THREE.DataTexture(data, n, n, THREE.RGBAFormat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export class BlossomBrush {
  constructor() {
    this.positions = [];
    this.colors = [];
    this.uvs = [];
    this.indices = [];
  }
  spray(c, w, h, turn, tilt, color) {
    const u = point(Math.cos(turn) * w, 0, -Math.sin(turn) * w);
    const v = point(
      Math.sin(turn) * Math.cos(tilt) * h,
      Math.sin(tilt) * h,
      Math.cos(turn) * Math.cos(tilt) * h,
    );
    const idx = this.positions.length / 3;
    for (const [s, t] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      const p = c.clone().addScaledVector(u, s).addScaledVector(v, t);
      this.positions.push(p.x, p.y, p.z);
      this.colors.push(color.r, color.g, color.b);
      this.uvs.push((s + 1) / 2, (t + 1) / 2);
    }
    this.indices.push(idx, idx + 1, idx + 2, idx, idx + 2, idx + 3);
  }
  cloud(c, s, rng) {
    const seed = rng() * 20;
    for (let i = 0; i < 102; i++) {
      const a = rng() * TAU,
        up = 2 * rng() - 1,
        cp = Math.sqrt(1 - up * up);
      const r = (0.63 + 0.4 * Math.cbrt(rng())) * (1 + 0.11 * Math.sin(5 * a + up * 2 + seed));
      const dx = cp * Math.cos(a),
        dz = cp * Math.sin(a);
      const pos = point(c.x + s.x * r * dx, c.y + s.y * r * up, c.z + s.z * r * dz);
      // Neighbouring sprays share value. This gives the whole branch a light and shadow
      // shape while the stamp carries the small floral detail and perforated edges.
      const light = Math.min(
        1,
        Math.max(0, 0.51 + 0.34 * up - 0.23 * dx + 0.12 * dz + 0.1 * Math.sin(4 * a + seed) + 0.11 * rng()),
      );
      const color = tint(0xaa6f94, 0xfff3ed, light);
      const size = (0.28 + 0.32 * rng()) * Math.sqrt(s.x * s.z);
      this.spray(pos, size, size * (0.53 + 0.33 * rng()), a + rng() * 0.9, 0.14 + rng() * 1.32, color);
    }
  }
  mesh() {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(this.uvs, 2));
    geometry.setIndex(this.indices);
    geometry.computeBoundingSphere();
    const material = new THREE.MeshBasicMaterial({
      map: blossomStamp(),
      vertexColors: true,
      side: THREE.DoubleSide,
      alphaTest: 0.36,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = 'Brush-painted cherry sprays';
    mesh.castShadow = true;
    return mesh;
  }
}
