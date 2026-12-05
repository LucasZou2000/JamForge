import { TAU, point, tint, random, mound, branch, leaf } from './garden-shapes.js';

function weatheredStone(batch, c, s, rng, moss = true) {
  const count = 8 + Math.floor(rng() * 3),
    angles = [],
    rings = [],
    turn = rng() * TAU;
  const lean = (rng() - 0.5) * 0.6;
  for (let k = 0; k < count; k++)
    angles.push([turn + ((k + 0.36 * rng()) * TAU) / count, 0.74 + rng() * 0.31, rng()]);
  for (const [y, r] of [
    [-0.43, 0.67],
    [-0.14, 1],
    [0.47, 0.91],
    [0.7, 0.64],
  ]) {
    const ring = [];
    for (const [a, v, h] of angles) {
      const t = (y + 0.43) / 1.13,
        up = y + 0.29 * Math.sin(a) * t + 0.22 * h * t;
      ring.push(
        point(
          c.x + s.x * (Math.cos(a) * v * r + lean * t),
          c.y + s.y * up,
          c.z + s.z * (Math.sin(a) * v * r - 0.13 * t),
        ),
      );
    }
    rings.push(ring);
  }
  // Split the normals at the upper bevel and between the major cleaved stone faces.
  // Their broad, differently tilted planes remain legible from the bridge camera.
  for (let level = 1; level < rings.length; level++)
    for (let k = 0; k < count; k++) {
      const n = (k + 1) % count;
      const shade = 0.16 + 0.13 * level + 0.13 * Math.cos(angles[k][0] - 0.4) + 0.05 * angles[k][2];
      const ink = tint(0x657683, 0xaab7ae, shade);
      const light = tint(0x768891, 0xc6c8b6, shade + 0.12);
      batch.quad(
        batch.vertex(rings[level - 1][k], ink),
        batch.vertex(rings[level][k], light),
        batch.vertex(rings[level][n], light),
        batch.vertex(rings[level - 1][n], ink),
      );
    }
  const cap = rings.at(-1),
    summit = point(c.x + s.x * lean, c.y + s.y * 0.82, c.z - s.z * 0.11);
  for (let k = 0; k < count; k++) {
    const n = (k + 1) % count,
      color = tint(0x98a8a8, 0xc3c7ac, 0.39 + 0.27 * angles[k][2]);
    batch.tri(batch.vertex(cap[k], color), batch.vertex(summit, color), batch.vertex(cap[n], color));
    if (!moss || s.x < 0.28 || Math.cos(angles[k][0] - 1.08) < -0.55) continue;
    // Barycentric samples keep the moss patches and seams seated on this exact facet.
    const surface = (u, v, dy = 0.005) =>
      summit
        .clone()
        .multiplyScalar(1 - u - v)
        .addScaledVector(cap[k], u)
        .addScaledVector(cap[n], v)
        .add(point(0, dy, 0));
    for (const [u, v, extent] of [
      [0.23, 0.43, 0.24],
      [0.35, 0.24, 0.23],
      [0.52, 0.3, 0.14],
      [0.14, 0.18, 0.1],
    ]) {
      const mid = batch.vertex(surface(u, v), 0x75a158),
        edge = [];
      for (let i = 0; i < 8; i++) {
        const a = (i * TAU) / 8,
          r = extent * (0.65 + 0.35 * rng());
        edge.push(
          batch.vertex(surface(u + Math.cos(a) * r, v + Math.sin(a) * r), tint(0x548755, 0x99b66c, rng())),
        );
      }
      for (let i = 0; i < 8; i++) batch.tri(mid, edge[(i + 1) % 8], edge[i]);
    }
    if (k % 3 === 0)
      branch(
        batch,
        [
          surface(0.2, 0.05, 0.01),
          surface(0.37, 0.11, 0.01),
          surface(0.5, 0.094, 0.01),
          surface(0.62, 0.25, 0.01),
        ],
        [0.003, 0.007, 0.006, 0.002],
        0x7d8b83,
        0x88918a,
        3,
      );
  }
}

function grass(batch, c, size, rng, reeds = false) {
  const n = reeds ? 11 : 7;
  for (let i = 0; i < n; i++) {
    const a = ((i + rng() * 0.65) * TAU) / n;
    const w = (0.014 + 0.018 * rng()) * size,
      rad = (0.055 + 0.035 * rng()) * size;
    const anchor = point(c.x + rad * Math.cos(a), c.y - 0.008, c.z + rad * Math.sin(a));
    const spread = (0.055 + 0.09 * rng()) * size,
      h = (0.11 + 0.15 * rng()) * size * (reeds ? 1.8 : 1.0);
    const vector = point(Math.cos(a) * spread, h, Math.sin(a) * spread);
    leaf(batch, anchor, vector, w, 0x4c876f, tint(0x83ad6c, 0xbcd18a, rng()));
  }
}

function flower(b, c, size, rng, color) {
  const height = (0.11 + 0.16 * rng()) * size;
  const lean = (rng() - 0.5) * size * 0.14;
  const center = point(c.x + lean, c.y + height, c.z + 0.04 * size);
  const width = 0.009 * size;
  const a = b.vertex(point(c.x - width, c.y, c.z), 0x517e60),
    d = b.vertex(point(c.x + width, c.y, c.z), 0x517e60);
  const tip = b.vertex(center, 0x79aa65);
  b.tri(a, tip, d);
  leaf(b, point(c.x, c.y + 0.04, c.z), point(lean + 0.04, 0.07, 0.02), 0.016, 0x508463, 0xa4bd74);
  const angle = rng() * TAU,
    rad = (0.035 + 0.021 * rng()) * size;
  const core = b.vertex(center, 0xeab15f);
  for (let j = 0; j < 5; j++) {
    const p = angle + (TAU * j) / 5;
    const edge = (t, r) =>
      point(
        center.x + Math.cos(t) * rad * r,
        center.y + 0.013 * size + r * Math.sin(t) * 0.012 * size,
        center.z + Math.sin(t) * rad * r,
      );
    const c1 = b.vertex(edge(p - 0.35, 0.79), color),
      c2 = b.vertex(edge(p, 1.08), color),
      c3 = b.vertex(edge(p + 0.35, 0.79), color);
    b.tri(core, c1, c2);
    b.tri(core, c2, c3);
  }
}

function bush(solids, detail, c, size, rng) {
  for (let j = 0; j < 5; j++) {
    const a = TAU * rng(),
      r = size * 0.38 * rng(),
      s = size * (0.42 + 0.3 * rng());
    const p = point(c.x + r * Math.cos(a), c.y + 0.19 * s, c.z + r * Math.sin(a));
    mound(solids, p, point(s, s * 0.56, s * 0.79), 0x347864, 0x8db772, rng() * 8, 5, 0.18, 11, 5);
    for (let k = 0; k < 13; k++) {
      const b = TAU * rng(),
        distance = Math.sqrt(rng());
      const anchor = point(
        p.x + Math.cos(b) * s * distance,
        p.y + s * 0.56 * Math.sqrt(1 - distance * distance),
        p.z + Math.sin(b) * s * 0.79 * distance,
      );
      leaf(
        detail,
        anchor,
        point(Math.cos(b) * 0.16 * s, 0.1 * s, Math.sin(b) * 0.16 * s),
        0.042 * s,
        0x659b71,
        0xb5c982,
      );
    }
  }
}

function hosta(detail, c, size, rng) {
  for (let i = 0; i < 12; i++) {
    const angle = ((i + rng() * 0.66) * TAU) / 12,
      len = (0.22 + 0.21 * rng()) * size;
    leaf(
      detail,
      c,
      point(Math.cos(angle) * len, 0.18 * size + 0.12 * rng() * size, Math.sin(angle) * len),
      len * 0.24,
      0x367e70,
      tint(0x61a57e, 0xa2c987, rng()),
    );
  }
}

function iris(detail, c, rng, scale) {
  for (let i = 0; i < 7; i++) {
    const a = TAU * rng(),
      r = (0.07 + 0.14 * rng()) * scale;
    leaf(
      detail,
      c,
      point(r * Math.cos(a), (0.2 + 0.28 * rng()) * scale, r * Math.sin(a)),
      0.023 * scale,
      0x3f8271,
      0x87ab74,
    );
  }
  const head = c.clone().add(point((rng() - 0.5) * 0.14, 0.43 * scale, (rng() - 0.5) * 0.1));
  branch(detail, [c, head], [0.012 * scale, 0.01 * scale], 0x568767, 0x729962, 4);
  const theta = rng() * TAU;
  for (let j = 0; j < 3; j++) {
    const a = theta + (TAU * j) / 3;
    leaf(
      detail,
      head,
      point(Math.cos(a) * 0.116 * scale, -0.04 * scale, Math.sin(a) * 0.116 * scale),
      0.048 * scale,
      0xf1d895,
      0x9a87bc,
    );
    leaf(
      detail,
      head,
      point(Math.cos(a + 0.63) * 0.06 * scale, 0.11 * scale, Math.sin(a + 0.63) * 0.06 * scale),
      0.038 * scale,
      0xbba9cd,
      0xe8d9ec,
    );
  }
}

function stoneLantern(batch, x, z) {
  const at = (y) => point(x, y, z);
  function profile(heights, radii, sides, low, high) {
    branch(batch, heights.map(at), radii, low, high, sides);
  }
  profile([0.0, 0.08, 0.17, 0.22], [0.27, 0.3, 0.21, 0.17], 8, 0x788e89, 0xc5c4a3);
  profile([0.2, 0.27, 0.57, 0.64], [0.15, 0.12, 0.13, 0.18], 8, 0x869e95, 0xc3c5a8);
  profile([0.6, 0.66, 0.75], [0.22, 0.27, 0.23], 8, 0x728d87, 0xbdc4a5);
  profile([0.75, 0.98], [0.174, 0.174], 4, 0xe6b87d, 0xffddb0);
  for (let i = 0; i < 4; i++) {
    const a = ((i + 0.5) * Math.PI) / 2,
      px = x + 0.18 * Math.cos(a),
      pz = z + 0.18 * Math.sin(a);
    branch(batch, [point(px, 0.74, pz), point(px, 0.98, pz)], [0.043, 0.04], 0x768f8d, 0xb7b9a1, 5);
  }
  profile([0.98, 1.02, 1.08, 1.21], [0.22, 0.36, 0.32, 0.115], 8, 0x70908a, 0xc0bfa1);
  profile([1.19, 1.25, 1.31, 1.38], [0.1, 0.105, 0.085, 0.012], 8, 0x7d978d, 0xc6c2a5);
}

export function plantGarden(solids, detail, groundY, pathEdge) {
  const rng = random(231011);
  function free(x, z) {
    return (
      groundY(x, z) > -0.06 &&
      pathEdge(x, z) > 0.59 &&
      !(x > -5.92 && x < 0.19 && z > -3.54 && z < 1.45) &&
      Math.hypot(x - 5.5, z + 2.9) > 0.75
    );
  }
  const clusters = [
    [-5.95, 2.37, 1.09],
    [-6.62, 1.78, 0.65],
    [-2.1, 3.4, 0.71],
    [-0.45, 3.2, 0.9],
    [3.75, 2.63, 0.71],
    [6.75, 1.56, 0.78],
    [3.98, -1.33, 0.7],
    [-6.28, -1.18, 0.64],
    [4.66, -3.44, 0.6],
    [-0.56, -3.86, 0.72],
    [-0.1, -1.82, 0.44],
  ];
  for (const [x, z, s] of clusters) {
    for (let j = 0; j < 4; j++) {
      const a = TAU * rng(),
        d = j === 0 ? 0 : (0.46 + 0.58 * rng()) * s;
      const px = x + d * Math.cos(a),
        pz = z + d * Math.sin(a),
        sz = j === 0 ? s : (0.22 + 0.37 * rng()) * s;
      if (pathEdge(px, pz) < 0.5) continue;
      weatheredStone(
        solids,
        point(px, groundY(px, pz) + 0.14 * sz, pz),
        point(0.78 * sz, 0.43 * sz, 0.53 * sz),
        rng,
      );
    }
    for (let i = 0; i < 26; i++) {
      const a = TAU * rng(),
        d = (0.35 + 0.98 * rng()) * s,
        x1 = x + Math.cos(a) * d,
        z1 = z + Math.sin(a) * d;
      if (!free(x1, z1)) continue;
      const p = point(x1, groundY(x1, z1), z1);
      if (i % 3 === 0) grass(detail, p, 0.6 + 0.56 * rng(), rng);
      else flower(detail, p, 0.7 + 0.61 * rng(), rng, i % 7 === 0 ? 0xeaa98e : 0xfff2cb);
    }
  }
  for (const [x, z, s] of [
    [-6.18, 0.85, 1.0],
    [-5.7, 2.02, 0.62],
    [-0.63, 3.07, 0.57],
    [-2.29, 3.45, 0.44],
    [4.01, 2.13, 0.56],
    [6.64, 1.18, 0.66],
    [4.17, -1.83, 0.86],
    [4.46, -3.72, 0.68],
    [-0.71, -4.06, 0.87],
    [-6.22, -1.54, 0.76],
  ]) {
    bush(solids, detail, point(x, groundY(x, z), z), s, rng);
  }
  // Reeds hug only the wet seam. Flowering pockets leave clear spaces between them.
  for (let i = 0; i < 420; i++) {
    const x = -7.65 + 15.3 * rng(),
      z = -4.7 + 9.4 * rng(),
      y = groundY(x, z);
    if (y > -0.55 && y < -0.19 && Math.sin(x * 3.1 - z * 4.6) > 0.12)
      grass(detail, point(x, y + 0.015, z), 0.74 + 0.53 * rng(), rng, true);
    else if (free(x, z) && rng() < 0.31) grass(detail, point(x, y, z), 0.45 + 0.43 * rng(), rng);
  }
  for (const [x, z, s] of [
    [-5.2, 2.69, 1.17],
    [-5.61, 2.98, 1.04],
    [-5.77, 2.36, 0.83],
    [-1.01, 3.29, 0.97],
    [-1.38, 3.11, 0.7],
    [3.65, 2.24, 0.84],
    [3.81, 2.58, 0.66],
    [4.63, -1.63, 0.91],
    [6.2, 1.53, 0.82],
    [-0.15, -2.27, 0.76],
  ]) {
    hosta(detail, point(x, groundY(x, z), z), s, rng);
  }
  // Small coral inflorescences group the foreground planting rather than scattered dots.
  for (const [x, z] of [
    [-5.72, 2.05],
    [-0.85, 3.12],
    [4.13, -1.77],
  ]) {
    for (let k = 0; k < 26; k++) {
      const a = TAU * rng(),
        r = 0.29 * Math.sqrt(rng()),
        px = x + Math.cos(a) * r,
        pz = z + Math.sin(a) * r;
      flower(
        detail,
        point(px, groundY(px, pz) + 0.15, pz),
        0.73 + 0.55 * rng(),
        rng,
        tint(0xe58d8e, 0xffc4a3, rng()),
      );
    }
  }
  for (const [cx, cz] of [
    [-0.69, 2.55],
    [3.6, 2.06],
    [-0.55, 3.53],
    [3.89, 2.89],
  ]) {
    for (let j = 0; j < 13; j++) {
      const a = j * 2.4,
        len = Math.sqrt(rng()) * 0.4,
        px = cx + Math.cos(a) * len,
        pz = cz + Math.sin(a) * len;
      if (pathEdge(px, pz) < 0.46 || groundY(px, pz) < -0.18) continue;
      const pos = point(px, groundY(px, pz), pz);
      if (j % 3 === 0) iris(detail, pos, rng, 0.79 + 0.31 * rng());
      else {
        hosta(detail, pos, 0.43 + 0.22 * rng(), rng);
        flower(detail, pos, 1.54 + 0.67 * rng(), rng, j % 2 ? 0xffe6a2 : 0xfff6d8);
      }
    }
  }
  stoneLantern(solids, -4.73, 2.47);
  for (let i = 0; i < 64; i++) {
    const x = -6.4 + 5.4 * rng(),
      z = 1.5 + 2.65 * rng(),
      y = groundY(x, z);
    if (y < -0.18) continue;
    const a = rng() * TAU;
    leaf(
      detail,
      point(x, y + 0.02 + (pathEdge(x, z) < 0.25 ? 0.07 : 0), z),
      point(Math.cos(a) * 0.073, 0.009, Math.sin(a) * 0.07),
      0.023,
      0xe9a0ad,
      0xfbc7c6,
    );
  }
}
