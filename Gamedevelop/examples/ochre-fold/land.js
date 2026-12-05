import * as T from 'three';

export const lots = [
  ['dispatch', -24, 8, 0],
  ['workshop', -15, 6.6, -0.26],
  ['store', -15.7, 20.9, 3.02],
  ['workshop', -5.9, 17.8, 2.68],
  ['store', -28.9, 18.1, 1.94],
];
export const signal = [39.3, -10];
export const quarryApproach = [37.5, -8.4];
const points = [
  [-24, 8],
  [-24, 9.8],
  [-24, 10.85],
  [-23.87, 11.55],
  [-21.5, 13.8],
  [-16, 14.2],
  [-9, 12.8],
  [-4, 8],
  [2, 4.7],
  [9, 4.1],
  [15, 1.8],
  [20, -3.5],
  [25.8, -7.1],
  [31, -6.5],
  quarryApproach,
];
const curve = new T.CatmullRomCurve3(points.map(([x, z]) => new T.Vector3(x, 0, z)));
export const trail = curve.getSpacedPoints(180);
export const routeLength = curve.getLength();
export const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
export const mix = T.MathUtils.lerp;
export const chalk = (x, z) => smooth(0, 30, x + 2 * Math.sin(z * 0.26));
export function nearTrail(x, z) {
  let best = Infinity;
  for (let i = 1; i < trail.length; i += 3) {
    const a = trail[i - 1],
      b = trail[Math.min(i + 2, trail.length - 1)];
    const dx = b.x - a.x,
      dz = b.z - a.z,
      t = T.MathUtils.clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz), 0, 1);
    best = Math.min(best, (x - a.x - t * dx) ** 2 + (z - a.z - t * dz) ** 2);
  }
  return Math.sqrt(best);
}
function field(x, z) {
  const d = nearTrail(x, z),
    c = chalk(x, z);
  const bench = 2.5 * smooth(-6, 26, x) - 1.25 * smooth(24, 41, x);
  const ripple = Math.sin(x * 0.16 + z * 0.05) * 0.58 + Math.sin(z * 0.24 - x * 0.08) * 0.37;
  const banks = smooth(3, 13, d) * (1.3 + ripple + 2.3 * c) + smooth(11, 23, d) * (1 + ripple) * 1.8;
  let y = bench + banks + smooth(2, 5, d) * ripple * 0.22;
  // A shared terrace under each foundation includes the threshold apron.
  for (const [, lx, lz] of lots) {
    const dist = Math.hypot(x - lx, z - lz);
    y = mix(0, y, smooth(4.45, 7.4, dist));
  }
  return y;
}
const step = 0.75,
  nx = 168,
  nz = 128,
  left = -64,
  north = -47;
const heights = new Float32Array((nx + 1) * (nz + 1));
for (let j = 0; j <= nz; j++)
  for (let i = 0; i <= nx; i++) heights[j * (nx + 1) + i] = field(left + i * step, north + j * step);
export function ground(x, z) {
  const u = T.MathUtils.clamp((x - left) / step, 0, nx - 0.00001),
    v = T.MathUtils.clamp((z - north) / step, 0, nz - 0.00001);
  const i = Math.floor(u),
    j = Math.floor(v),
    a = u - i,
    b = v - j,
    k = j * (nx + 1) + i;
  const nw = heights[k],
    ne = heights[k + 1],
    sw = heights[k + nx + 1],
    se = heights[k + nx + 2];
  return a + b < 1 ? nw + a * (ne - nw) + b * (sw - nw) : se + (1 - a) * (sw - se) + (1 - b) * (ne - se);
}
// Short footpaths connect each threshold to the cart track, including rotated lots.
export const lotPaths = lots.map(([, x, z, yaw], i) => {
  if (i === 0) return trail.slice(0, 11).map((t) => new T.Vector2(t.x, t.z));
  const ahead = (d) => new T.Vector2(x + d * Math.sin(yaw), z + d * Math.cos(yaw));
  const landing = ahead(3.85);
  const distance = (t) => (t.x - landing.x) ** 2 + (t.z - landing.y) ** 2;
  const track = trail.reduce((a, b) => (distance(a) < distance(b) ? a : b));
  return [ahead(0), ahead(2), landing, new T.Vector2(track.x, track.z)];
});
export function apronDistance(x, z) {
  let nearest = Infinity;
  for (const path of lotPaths.slice(1))
    for (let i = 2; i < path.length; i++) {
      const a = path[i - 1],
        b = path[i],
        dx = b.x - a.x,
        dz = b.y - a.y;
      const t = T.MathUtils.clamp(((x - a.x) * dx + (z - a.y) * dz) / (dx * dx + dz * dz), 0, 1);
      nearest = Math.min(nearest, Math.hypot(x - a.x - t * dx, z - a.y - t * dz));
    }
  return nearest;
}
export function makeGround(blockout) {
  const pos = [],
    colors = [],
    index = [];
  const loam = new T.Color();
  const grass = new T.Color(),
    dirt = new T.Color(),
    col = new T.Color();
  for (let j = 0; j <= nz; j++)
    for (let i = 0; i <= nx; i++) {
      const x = left + i * step,
        z = north + j * step,
        d = nearTrail(x, z),
        c = chalk(x, z);
      const patch = (Math.sin(x * 0.9 + Math.sin(z * 0.42)) + Math.sin(z * 0.58 + x * 0.27)) * 0.5;
      grass
        .setHex(0x92925e)
        .lerp(loam.setHex(0xb8a582), 0.26 + 0.23 * patch)
        .lerp(loam.setHex(0xd2c8ac), c * (0.68 + 0.23 * patch));
      dirt.setHex(0xbc916a).lerp(loam.setHex(0xdfd1ae), c);
      const road = 1 - smooth(1.32 + 0.18 * patch, 2.37 + 0.31 * patch, d);
      col.copy(grass).lerp(dirt, Math.max(road, (1 - smooth(0.43, 1.46, apronDistance(x, z))) * 0.88));
      if (blockout) col.setHex(road > 0.45 ? 0xc7ab85 : 0x8d9978);
      col.multiplyScalar(1 + 0.045 * patch + 0.025 * Math.sin(x * 11.1 + z * 22.5));
      pos.push(x, heights[j * (nx + 1) + i], z);
      colors.push(col.r, col.g, col.b);
      if (i < nx && j < nz) {
        const k = j * (nx + 1) + i;
        index.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2);
      }
    }
  // Roll the visible land into the distant ridge beyond the playable rectangle.
  const rim = [];
  for (let i = 0; i <= nx; i++) rim.push(i);
  for (let j = 1; j <= nz; j++) rim.push(j * (nx + 1) + nx);
  for (let i = nx - 1; i >= 0; i--) rim.push(nz * (nx + 1) + i);
  for (let j = nz - 1; j > 0; j--) rim.push(j * (nx + 1));
  const outsideStart = pos.length / 3;
  rim.forEach((k, i) => {
    const [x, y, z] = pos.slice(3 * k, 3 * k + 3);
    pos.push(x * 1.8, y * 0.5 + 3.5, z * 1.8);
    const c = new T.Color(0x9d9d7d);
    colors.push(c.r, c.g, c.b);
    const next = (i + 1) % rim.length;
    index.push(k, rim[next], outsideStart + i, rim[next], outsideStart + next, outsideStart + i);
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  if (!blockout) {
    // The finished floor supplies the surface inside the rotated foundation.
    material.onBeforeCompile = (shader) => {
      shader.uniforms.lots = {
        value: lots.map(([, x, z, a]) => new T.Vector4(x, z, Math.cos(a), Math.sin(a))),
      };
      shader.vertexShader =
        'varying vec2 lotXZ;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n lotXZ=position.xz;',
        );
      shader.fragmentShader =
        'varying vec2 lotXZ; uniform vec4 lots[' +
        lots.length +
        '];\n' +
        shader.fragmentShader.replace(
          '#include <clipping_planes_fragment>',
          `#include <clipping_planes_fragment>
        for(int i=0;i<${lots.length};i++){
          vec4 b=lots[i];vec2 d=lotXZ-b.xy;
          vec2 local=abs(vec2(dot(d,vec2(b.z,-b.w)),dot(d,b.wz)));
          if(local.x<2.999 && local.y<1.999) discard;
        }`,
        );
    };
  }
  const m = new T.Mesh(g, material);
  m.receiveShadow = true;
  m.name = 'continuous terrain';
  return m;
}
