import * as T from 'three';
import {
  ground,
  trail,
  lots,
  chalk,
  nearTrail,
  smooth,
  signal,
  quarryApproach,
  apronDistance,
} from './land.js';

function seeded(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const white = new T.Color();
const up = new T.Vector3(0, 1, 0);
function stratum() {
  // Ring offsets give a ledge, a weather seam and a bevelled cap in one rock.
  const profile = [
      [0, 0.84],
      [0.17, 1],
      [0.46, 0.97],
      [0.49, 0.9],
      [0.52, 0.99],
      [0.82, 0.94],
      [1, 0.73],
    ],
    n = 9;
  const positions = [],
    colors = [],
    index = [];
  for (const [h, r] of profile)
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * Math.PI) / n,
        scale = r * (1 + 0.11 * Math.sin(2.2 * i + 0.4));
      positions.push(Math.cos(a) * scale, h + 0.046 * Math.sin(i * 2.3), Math.sin(a) * scale);
      const tone = h === 0.49 ? 0.66 : h === 0.46 ? 0.86 : 0.98 + 0.02 * Math.sin(i);
      colors.push(tone, tone, tone);
    }
  for (let j = 0; j < profile.length - 1; j++)
    for (let i = 0; i < n; i++) {
      const a = j * n + i,
        b = j * n + ((i + 1) % n);
      index.push(a, a + n, b, b, a + n, b + n);
    }
  for (let i = 1; i < n - 1; i++)
    index.push((profile.length - 1) * n, (profile.length - 1) * n + i + 1, (profile.length - 1) * n + i);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  g.setIndex(index);
  const flat = g.toNonIndexed();
  flat.computeVertexNormals();
  g.dispose();
  return flat;
}
function blades() {
  const positions = [];
  for (let i = 0; i < 6; i++) {
    const angle = i * 2.4,
      x = 0.38 * Math.cos(angle),
      z = 0.38 * Math.sin(angle);
    positions.push(
      x - 0.07,
      0,
      z + 0.03,
      x + 0.07,
      0,
      z - 0.03,
      x + 0.18,
      0.52 + (0.4 * (i % 3)) / 2,
      z + 0.09,
    );
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  g.computeVertexNormals();
  return g;
}
function sky(scene) {
  const dome = new T.Mesh(
    new T.SphereGeometry(170, 32, 16),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: {
        zenith: { value: new T.Color(0x608fa7) },
        haze: { value: new T.Color(0xded7c4) },
        sun: { value: new T.Vector3(-0.55, 0.55, 0.58).normalize() },
      },
      vertexShader:
        'varying vec3 dir; void main(){dir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 dir;uniform vec3 zenith,haze,sun;void main(){vec3 d=normalize(dir);float h=smoothstep(-.09,.57,d.y);float glow=pow(max(dot(d,sun),0.),16.);vec3 c=mix(haze,zenith,h)+vec3(.34,.23,.10)*glow;gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`,
    }),
  );
  dome.renderOrder = -10;
  scene.add(dome);
}
function makeRibbon(scene, offset, width, color, start, end) {
  const pos = [],
    index = [];
  for (let i = start; i <= end; i++) {
    const t = trail[i],
      d = trail[Math.min(i + 1, trail.length - 1)]
        .clone()
        .sub(trail[Math.max(0, i - 1)])
        .normalize();
    const wobble = 0.12 * Math.sin(i * 0.21) + 0.05 * Math.sin(i * 1.13),
      fade = 0.18 + 0.82 * Math.min(1, (i - start) / 5, (end - i) / 5);
    for (const side of [-1, 1]) {
      const w = offset + wobble + side * width * fade * (1 + 0.22 * Math.sin(i * 0.33));
      const x = t.x + d.z * w,
        z = t.z - d.x * w;
      pos.push(x, ground(x, z) + 0.019, z);
    }
    const k = (i - start) * 2;
    if (k >= 2) index.push(k - 2, k - 1, k, k, k - 1, k + 1);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  const m = new T.Mesh(
    g,
    new T.MeshStandardMaterial({
      color,
      side: T.DoubleSide,
      roughness: 1,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
  );
  m.receiveShadow = true;
  scene.add(m);
}
export function dressWorld(scene, { expanded }) {
  const random = seeded(8419),
    between = (a, b) => a + (b - a) * random(),
    pick = (a) => a[Math.floor(random() * a.length)];
  sky(scene);
  const geo = {
    box: new T.BoxGeometry(),
    log: new T.CylinderGeometry(0.5, 0.5, 1, 9),
    taper: new T.CylinderGeometry(0.37, 0.5, 1, 11),
    cone: new T.ConeGeometry(1, 1, 8),
    crown: new T.IcosahedronGeometry(1, 0),
    leaf: new T.IcosahedronGeometry(1, 1),
    rock: stratum(),
    grass: blades(),
    pot: new T.LatheGeometry(
      [
        [0.25, 0],
        [0.34, 0.12],
        [0.48, 0.48],
        [0.41, 0.78],
        [0.24, 0.91],
        [0.29, 0.94],
        [0.28, 1],
        [0.22, 1],
        [0.22, 0.89],
      ].map(([x, y]) => new T.Vector2(x, y)),
      10,
    ),
  };
  const batches = new Map(),
    temp = new T.Object3D(),
    blockers = [];
  function add(kind, x, y, z, sx, sy, sz, color, yaw = 0, tilt = 0, q = null) {
    temp.position.set(x, y, z);
    temp.scale.set(sx, sy, sz);
    temp.rotation.set(tilt, yaw, 0);
    if (q) temp.quaternion.copy(q);
    temp.updateMatrix();
    if (!batches.has(kind)) batches.set(kind, []);
    batches.get(kind).push([temp.matrix.clone(), color]);
  }
  function beam(a, b, width, color) {
    const av = new T.Vector3(...a),
      bv = new T.Vector3(...b),
      axis = bv.clone().sub(av),
      mid = av.add(bv).multiplyScalar(0.5);
    add(
      'box',
      mid.x,
      mid.y,
      mid.z,
      width,
      axis.length(),
      width,
      color,
      0,
      0,
      new T.Quaternion().setFromUnitVectors(up, axis.normalize()),
    );
  }
  function free(x, z, pad = 0) {
    return (
      nearTrail(x, z) > 1.68 + pad &&
      lots.every(([, lx, lz]) => Math.hypot(x - lx, z - lz) > 4.25 + pad) &&
      Math.hypot(x - quarryApproach[0], z - quarryApproach[1]) > 3.2 + pad &&
      Math.hypot(x + 6.9, z - 3.7) > 3.6 + pad
    );
  }
  // A hazy mountain chain closes both perspectives beyond the traversable basin.
  for (let i = 0; i < 64; i++) {
    const a = (i * Math.PI) / 32,
      r = between(83, 102),
      x = r * Math.cos(a),
      z = r * 0.83 * Math.sin(a);
    add(
      'crown',
      x,
      -5,
      z,
      between(12, 24),
      between(12, 22),
      between(11, 22),
      pick([0x829297, 0x96a3a0, 0x859c99]),
      a,
    );
  }
  // Long wooded ridges behind the hollow give the skyline a continuous profile.
  const ridgePos = [],
    ridgeColor = [],
    ridgeIndex = [];
  for (let i = 0; i <= 140; i++) {
    const a = (i * 2 * Math.PI) / 140,
      r = 78 + 4 * Math.sin(7 * a),
      h = 9 + 3 * Math.sin(5 * a) + 1.1 * Math.sin(13 * a);
    for (const [height, rad, tint] of [
      [-3, r - 9, 0x809389],
      [h, r, 0x95a5a0],
      [h * 0.6, r + 5, 0x98aaa5],
    ]) {
      ridgePos.push(rad * Math.cos(a), height, rad * 0.83 * Math.sin(a));
      const c = new T.Color(tint);
      ridgeColor.push(c.r, c.g, c.b);
    }
    if (i)
      for (let j = 0; j < 2; j++) {
        const k = i * 3 + j;
        ridgeIndex.push(k - 3, k, k - 2, k - 2, k, k + 1);
      }
  }
  const ridge = new T.BufferGeometry();
  ridge.setAttribute('position', new T.Float32BufferAttribute(ridgePos, 3));
  ridge.setAttribute('color', new T.Float32BufferAttribute(ridgeColor, 3));
  ridge.setIndex(ridgeIndex);
  ridge.computeVertexNormals();
  scene.add(new T.Mesh(ridge, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide })));
  function kiln(x, z, k) {
    const y = ground(x, z),
      brick = 0xa15339,
      soot = 0x503c32;
    add('log', x, y + 0.78 * k, z, 3.0 * k, 1.6 * k, 3.0 * k, brick);
    add('leaf', x, y + 1.55 * k, z, 1.55 * k, 1.36 * k, 1.55 * k, 0xb26a44, 0.3);
    add('taper', x, y + 3.18 * k, z, 1.05 * k, 2.25 * k, 1.05 * k, 0x984c32);
    for (let i = 0; i < 4; i++)
      add(
        'log',
        x,
        y + (2.3 + i * 0.55) * k,
        z,
        (1.07 - i * 0.047) * k,
        0.12 * k,
        (1.07 - i * 0.047) * k,
        i === 3 ? soot : 0xb75c3c,
      );
    for (let i = 0; i < 3; i++)
      add('log', x, y + (0.22 + i * 0.44) * k, z, 3.04 * k, 0.06 * k, 3.04 * k, 0x80543b);
    add('box', x, y + 0.49 * k, z + 1.45 * k, 0.81 * k, 0.98 * k, 0.15 * k, 0x433b2e);
    for (let i = 0; i < 9; i++) {
      const a = (i * Math.PI) / 8;
      add(
        'box',
        x + Math.cos(a) * 0.55 * k,
        y + (0.52 + Math.sin(a) * 0.54) * k,
        z + 1.48 * k,
        0.2 * k,
        0.25 * k,
        0.25 * k,
        0xc58c65,
        0,
        0,
        new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), a - Math.PI * 0.5),
      );
    }
    blockers.push({ x, z, r: 1.57 * k });
  }
  kiln(-6.8, 3.5, 1.13);
  kiln(-9.5, 1.4, 0.82);
  for (let i = 0; i < 27; i++) {
    const x = between(-11.4, -9.8),
      z = between(4.2, 5.9),
      s = between(0.29, 0.62);
    add('pot', x, ground(x, z) - 0.01, z, s, s * 1.2, s, pick([0xa75739, 0xc4824c, 0xb56947]));
  }
  // The two cart ruts change with local use; small breaks reveal the soil underneath.
  for (const [a, b] of [
    [16, 50],
    [52, 94],
    [97, 142],
    [145, 177],
  ])
    for (const side of [-1, 1]) makeRibbon(scene, 0.72 * side, 0.073, a > 94 ? 0xcbb590 : 0xab8867, a, b);
  // A two-wheeled barrow beside the kilns and staggered drying racks face the yard.
  function barrow(x, z) {
    const y = ground(x, z);
    for (const side of [-1, 1]) {
      const wx = x + side * 0.57;
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6,
          b = ((i + 1) * Math.PI) / 6;
        const rim = (t) => [wx, y + 0.43 + 0.41 * Math.cos(t), z + 0.41 * Math.sin(t)];
        beam(rim(a), rim(b), 0.072, 0x66523f);
        if (i % 2 === 0) beam([wx, y + 0.43, z], rim(a), 0.043, 0x95734c);
      }
      beam([x + side * 0.42, y + 0.6, z - 0.62], [x + side * 0.42, y + 0.86, z + 1.5], 0.09, 0x856840);
      add('box', x + side * 0.45, y + 0.79, z - 0.1, 0.09, 0.28, 1.17, 0xa48154);
    }
    for (let j = 0; j < 5; j++) add('box', x + (j - 2) * 0.2, y + 0.61, z - 0.12, 0.19, 0.08, 1.19, 0xac8a60);
    for (let j = 0; j < 3; j++)
      add('pot', x + (j - 1) * 0.23, y + 0.65, z - 0.12, 0.34, 0.44, 0.34, 0xb77752);
    blockers.push({ x, z, r: 0.78 });
  }
  barrow(-6.7, 6.45);
  for (let k = 0; k < 2; k++) {
    const x = -18.6 + k * 1.45,
      z = 8.8,
      y = ground(x, z);
    for (const side of [-1, 1])
      for (const end of [-1, 1])
        add('box', x + side * 0.48, y + 0.54, z + end * 0.34, 0.075, 1.08, 0.075, 0x75593f);
    for (const h of [0.46, 0.93]) {
      add('box', x, y + h, z, 1.13, 0.075, 0.83, 0x997755);
      for (let j = 0; j < 4; j++)
        add(
          'pot',
          x + ((j % 2) - 0.5) * 0.46,
          y + h + 0.045,
          z + (Math.floor(j / 2) - 0.5) * 0.32,
          0.25,
          0.31,
          0.25,
          j % 2 ? 0xad6745 : 0xc58a62,
        );
    }
    blockers.push({ x, z, r: 0.57 });
  }
  function pine(x, z, h) {
    const y = ground(x, z);
    add('taper', x, y + h * 0.37, z, h * 0.072, h * 0.75, h * 0.072, 0x65563e);
    const tones = pick([
      [0x395c53, 0x50766a, 0x628575],
      [0x334f4d, 0x49665b, 0x64816b],
    ]);
    for (let i = 0; i < 3; i++) {
      const tier = 0.25 + 0.21 * i,
        spread = h * (0.145 - 0.03 * i);
      for (let j = 0; j < 5; j++) {
        const angle = j * 1.2566 + i * 1.7 + x;
        add(
          'crown',
          x + spread * Math.cos(angle),
          y + h * (tier + 0.11) + 0.06 * Math.sin(angle),
          z + spread * Math.sin(angle),
          spread * 1.21,
          h * 0.135,
          spread,
          tones[i],
          angle,
          -0.11,
        );
      }
      add(
        'cone',
        x + h * 0.009 * i,
        y + h * (tier + 0.22),
        z,
        h * (0.19 - 0.043 * i),
        h * (0.46 - 0.04 * i),
        h * (0.17 - 0.038 * i),
        tones[i],
        i * 1.8 + x,
      );
    }
    if (Math.abs(x) < 50 && Math.abs(z) < 35) blockers.push({ x, z, r: h * 0.04 });
  }
  function oak(x, z, h) {
    const y = ground(x, z),
      col = pick([0x78834d, 0x829055, 0x697c51]);
    add('taper', x, y + h * 0.34, z, h * 0.085, h * 0.69, h * 0.085, 0x65513a);
    for (let j = 0; j < 5; j++) {
      const a = j * 2.4 + x,
        r = j === 0 ? 0 : h * 0.2,
        ox = x + Math.cos(a) * r,
        oz = z + Math.sin(a) * r,
        oy = y + h * (j === 0 ? 0.84 : 0.66) + between(-0.12, 0.12);
      beam([x, y + h * 0.35, z], [ox, oy, oz], h * 0.039, 0x685a41);
      add('leaf', ox, oy, oz, h * between(0.2, 0.28), h * between(0.23, 0.33), h * 0.25, col, a);
    }
    blockers.push({ x, z, r: h * 0.045 });
  }
  for (let i = 0; i < 490; i++) {
    const x = between(-54, 53),
      z = between(-39, 40);
    if (!free(x, z, 1.45)) continue;
    const grove = Math.sin(x * 0.235 + Math.cos(z * 0.19)) * Math.cos(z * 0.173) + 0.22 * Math.sin(z * 0.59);
    if (grove < -0.1 + chalk(x, z) * 0.81 || (x > 4 && Math.abs(z) < 9)) continue;
    const h = between(2.6, 6.8);
    if (x < -2 && random() < 0.73) oak(x, z, h * 0.84);
    else pine(x, z, h);
  }
  function ledge(x, z, sx, sy, sz, yaw) {
    add(
      'rock',
      x,
      ground(x, z) - sy * 0.14,
      z,
      sx,
      sy,
      sz,
      pick([0xd0c5a8, 0xc4bba2, 0xe1d5b9, 0xc9c3ad]),
      yaw,
    );
    blockers.push({ x, z, r: Math.max(sx, sz) * 1.07 });
  }
  // Exposed bedding follows the outside of the bend. Individual stones run down into the grass.
  for (let i = 0; i < 210; i++) {
    const x = between(-19, 48),
      z = between(-31, 27),
      c = chalk(x, z),
      s = between(0.34, 1.8) * (c + 0.32);
    if (!free(x, z, s * 1.3) || random() > 0.12 + 0.8 * c) continue;
    ledge(x, z, s, between(0.45, 1.6) * s, s * between(0.55, 0.92), between(-0.4, 0.5));
  }
  // A quarried bench exposes lenticular pale strata along the rising bank.
  for (let j = 0; j < 12; j++) {
    const x = 15 + j * 1.43,
      z = -8.8 - 1.9 * Math.sin(j * 0.34) - j * 0.29;
    if (free(x, z, 2.25)) ledge(x, z, between(1.65, 2.13), between(1.15, 2.0), between(0.85, 1.2), -0.22);
  }
  for (let j = 0; j < 12; j++) {
    const x = 32.4 + (j % 3) * 0.95,
      z = -11.7 + Math.floor(j / 6) * 0.86,
      y = ground(x, z);
    add(
      'box',
      x,
      y + 0.33 + 0.62 * (Math.floor(j / 3) % 2),
      z,
      0.91,
      0.62,
      0.78,
      j % 3 ? 0xd9d0b7 : 0xc4c0af,
      0.035,
    );
    if (j < 3 || (j >= 6 && j < 9)) blockers.push({ x, z, r: 0.62 });
  }
  for (let i = 0; i < 2900; i++) {
    const x = between(-42, 49),
      z = between(-31, 32),
      d = nearTrail(x, z),
      c = chalk(x, z);
    if (!free(x, z, 0.09)) continue;
    const patch = Math.sin(x * 0.69 + Math.sin(z * 0.6)) + Math.cos(z * 0.72 - x * 0.12);
    if (patch < -0.6 + c * 0.7) continue;
    const s = between(0.15, 0.72);
    if (random() < 0.25 && d > 2.4) {
      add(
        'crown',
        x,
        ground(x, z) + s * 0.38,
        z,
        s * 1.35,
        s * 0.77,
        s,
        pick([0x788255, 0x83915c, 0x8b8d5e]),
        x,
      );
    } else
      add(
        'grass',
        x,
        ground(x, z) - 0.015,
        z,
        s,
        s * between(0.8, 1.5),
        s,
        pick([0x938d53, 0xa19359, 0x818951, 0xb4a373]),
        x,
      );
  }
  // Salt-white chips in the track increase toward the cut; spacing is in metres across regions.
  for (let i = 15; i < 180; i++)
    for (let j = 0; j < 3; j++) {
      const t = trail[i],
        x = t.x + between(-2.3, 2.3),
        z = t.z + between(-2.1, 2.1),
        s = between(0.025, 0.12);
      add(
        'crown',
        x,
        ground(x, z) + s * 0.03,
        z,
        s,
        s * 0.31,
        s * 0.65,
        random() < chalk(x, z) ? 0xe6dbbc : 0xb19570,
        x,
      );
    }
  // Drying fence echoes the approach for several metres, then ends where the cart enters the hollow.
  for (const [a, b, side] of [
    [36, 61, -1],
    [72, 90, 1],
  ]) {
    let last = null;
    for (let i = a; i <= b; i += 5) {
      const t = trail[i],
        d = trail[i + 1]
          .clone()
          .sub(trail[i - 1])
          .normalize(),
        x = t.x + side * d.z * 2.65,
        z = t.z - side * d.x * 2.65,
        y = ground(x, z);
      if (apronDistance(x, z) < 0.85) {
        last = null;
        continue;
      }
      if (last) {
        // Keep the fence open where a doorway path enters the cart track.
        for (let j = 1; j < 10; j++) {
          if (
            apronDistance(T.MathUtils.lerp(last.x, x, j / 10), T.MathUtils.lerp(last.z, z, j / 10)) < 0.85
          ) {
            last = null;
            break;
          }
        }
      }
      add('box', x, y + 0.55, z, 0.13, 1.12, 0.13, 0x766342, 0.13);
      if (last)
        for (const h of [0.46, 0.85]) beam([last.x, last.y + h, last.z], [x, y + h, z], 0.08, 0x8e7954);
      if (last)
        for (let j = 1; j <= 5; j++)
          blockers.push({
            x: T.MathUtils.lerp(last.x, x, j / 6),
            z: T.MathUtils.lerp(last.z, z, j / 6),
            r: 0.11,
          });
      last = { x, y, z };
      blockers.push({ x, z, r: 0.1 });
    }
  }
  const [tx, tz] = signal,
    base = ground(tx, tz);
  // Slender tripod and two swallowtails project above the far rim from the eye-height track.
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * Math.PI) / 3,
      fx = tx + 1.35 * Math.cos(a),
      fz = tz + 1.35 * Math.sin(a);
    beam([fx, ground(fx, fz), fz], [tx, base + 5.65, tz], 0.17, 0x685033);
    blockers.push({ x: fx, z: fz, r: 0.14 });
  }
  // The mast, sign-in desk and interaction use one survey datum.
  blockers.push({ x: tx, z: tz, r: 0.23 });
  add('box', tx, base + 1.12, tz + 0.08, 0.44, 0.065, 0.38, 0x805d3f);
  add('box', tx, base + 1.16, tz + 0.12, 0.33, 0.018, 0.22, 0xf3d19c);
  add('log', tx, base + 4.5, tz, 0.21, 8.9, 0.21, 0x664b31);
  const pennant = new T.Shape();
  pennant.moveTo(0, 0);
  pennant.lineTo(3.45, -0.31);
  pennant.lineTo(2.56, -0.94);
  pennant.lineTo(3.35, -1.53);
  pennant.lineTo(0, -1.23);
  pennant.closePath();
  const flag = new T.Mesh(
    new T.ShapeGeometry(pennant),
    new T.MeshStandardMaterial({ color: 0xffb52d, roughness: 0.95, side: T.DoubleSide }),
  );
  flag.rotation.y = -1.29;
  flag.position.set(tx, base + 8.92, tz);
  flag.castShadow = true;
  scene.add(flag);
  const tail = flag.clone();
  tail.position.y -= 1.65;
  tail.scale.set(0.66, 0.4, 1);
  scene.add(tail);
  for (const [kind, items] of batches) {
    const mat = new T.MeshStandardMaterial({
      color: 0xffffff,
      flatShading: true,
      roughness: 1,
      vertexColors: !!geo[kind].attributes.color,
      side: kind === 'grass' || kind === 'pot' ? T.DoubleSide : T.FrontSide,
    });
    // The control expands only grass tufts so all other culling/shadow work stays fixed.
    if (expanded && kind === 'grass') {
      const palette = new Map();
      for (const [matrix, color] of items) {
        if (!palette.has(color)) {
          const m = mat.clone();
          m.color.setHex(color);
          palette.set(color, m);
        }
        const mesh = new T.Mesh(geo[kind], palette.get(color));
        mesh.matrix.copy(matrix);
        mesh.matrixAutoUpdate = false;
        mesh.frustumCulled = false;
        mesh.receiveShadow = true;
        scene.add(mesh);
      }
    } else {
      const mesh = new T.InstancedMesh(geo[kind], mat, items.length);
      items.forEach(([matrix, color], i) => {
        mesh.setMatrixAt(i, matrix);
        mesh.setColorAt(i, white.setHex(color));
      });
      mesh.name = kind;
      mesh.castShadow = kind !== 'grass';
      mesh.receiveShadow = true;
      mesh.frustumCulled = kind !== 'grass';
      scene.add(mesh);
    }
  }
  return blockers;
}
