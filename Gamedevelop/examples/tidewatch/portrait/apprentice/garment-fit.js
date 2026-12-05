import * as T from 'three';

// Query the faceted shell itself. Caps, seams and the shaped shoulder are present in this triangle set.
export function shellSurface(sculpt, from = 0, to = sculpt.index.length) {
  const triangles = [];
  for (let i = from; i < to; i += 3) {
    const pts = sculpt.index.slice(i, i + 3).map((v) => new T.Vector3().fromArray(sculpt.position, v * 3));
    triangles.push({ pts, minY: Math.min(...pts.map((p) => p.y)), maxY: Math.max(...pts.map((p) => p.y)) });
  }
  const ray = new T.Ray(),
    temp = new T.Vector3();
  function cast(x, y, dx, dz) {
    ray.origin.set(x, y, 0);
    ray.direction.set(dx, 0, dz);
    let distance = 0;
    for (const { pts, minY, maxY } of triangles) {
      if (y < minY || y > maxY) continue;
      if (ray.intersectTriangle(...pts, false, temp))
        distance = Math.max(distance, ray.origin.distanceTo(temp));
    }
    return distance;
  }
  return {
    rad: (angle, y) => cast(0, y, Math.cos(angle), Math.sin(angle)),
    back: (x, y) => -cast(x, y, 0, -1),
  };
}

function addGrid(sculpt, rows, colors, rig, reverse = false, closed = false) {
  const ids = rows.map((r, row) => r.map((point, col) => sculpt.vertex(point, colors(row, col), rig)));
  const count = closed ? rows.length : rows.length - 1;
  for (let i = 0; i < count; i++) {
    const u = ids[i],
      v = ids[(i + 1) % ids.length];
    for (let j = 0; j < u.length - 1; j++) {
      if (reverse) sculpt.index.push(u[j], v[j + 1], v[j], u[j], u[j + 1], v[j + 1]);
      else sculpt.index.push(u[j], v[j], v[j + 1], u[j], v[j + 1], u[j + 1]);
    }
  }
}

// Corrections are stored in micrometres by flattened row/column index.
const wovenFit = [
  [11, 457],
  [16, 752],
  [17, 752],
  [20, 835],
  [21, 752],
  [22, 752],
  [25, 1265],
  [26, 1225],
  [28, 458],
  [29, 458],
  [30, 1265],
  [31, 1265],
  [33, 87],
  [34, 458],
  [37, 2635],
  [38, 2635],
  [42, 2691],
  [43, 2691],
  [47, 2062],
  [48, 2363],
  [51, 2445],
  [52, 2440],
  [53, 64],
  [56, 2445],
  [57, 2445],
  [60, 1123],
  [61, 1123],
  [62, 1466],
  [65, 1123],
  [66, 1123],
  [67, 327],
  [71, 437],
  [162, 3803],
  [163, 3803],
  [164, 1720],
  [166, 3855],
  [167, 4753],
  [168, 3803],
  [169, 1720],
  [170, 3152],
  [171, 4102],
  [172, 3855],
  [173, 2028],
  [175, 3152],
  [176, 3152],
  [177, 2001],
  [182, 206],
  [183, 945],
  [184, 945],
  [187, 1836],
  [188, 1836],
  [189, 945],
  [191, 1985],
  [192, 1985],
  [193, 1836],
  [195, 127],
  [196, 1985],
  [197, 1985],
  [200, 127],
  [201, 127],
  [228, 678],
  [229, 678],
  [232, 2920],
  [233, 3360],
  [234, 678],
  [237, 4954],
  [238, 4954],
  [242, 4954],
  [243, 4954],
  [246, 1306],
  [247, 3787],
  [248, 3787],
  [251, 3227],
  [252, 3205],
  [256, 7029],
  [257, 6382],
  [261, 7029],
  [262, 7029],
  [266, 5713],
  [267, 6000],
  [271, 4796],
  [272, 4782],
  [276, 4785],
  [277, 4785],
  [281, 4128],
  [282, 4128],
  [286, 4338],
  [287, 3980],
  [291, 4338],
  [292, 4338],
  [296, 5870],
  [297, 4313],
  [301, 6155],
  [302, 6155],
  [306, 4803],
  [307, 6155],
  [311, 1381],
  [312, 3312],
  [317, 2441],
  [322, 2798],
  [323, 2441],
  [327, 1573],
  [328, 1671],
  [333, 1520],
  [355, 297],
  [360, 297],
  [361, 297],
  [372, 387],
  [373, 672],
  [374, 672],
  [378, 387],
  [379, 672],
  [380, 1261],
  [381, 2210],
  [385, 978],
  [386, 2211],
  [387, 2210],
  [392, 1718],
  [393, 1718],
  [394, 752],
  [398, 1718],
  [399, 1718],
  [490, 426],
  [495, 645],
  [496, 645],
  [501, 1623],
  [502, 645],
  [506, 1310],
  [507, 1310],
  [512, 1310],
  [516, 55],
  [517, 1734],
  [518, 93],
  [521, 55],
  [522, 1734],
  [523, 1734],
  [528, 1734],
  [530, 341],
  [533, 78],
  [535, 341],
  [536, 929],
  [537, 929],
  [538, 78],
  [539, 78],
  [541, 1001],
  [542, 929],
  [546, 503],
  [547, 503],
  [551, 322],
  [552, 503],
];
export function band(sculpt, shell, rig, refit = false) {
  const N = 112,
    rows = [],
    baseRows = [],
    strand = [-1, -0.78, 0, 0.78, 1],
    colors = [0x8e4537, 0xe08a63, 0xd97453, 0xe18a62, 0x8e4537];
  function surface(t, across, top = 1) {
    const radius = 0.31,
      slope = 0.373 * Math.sin(t),
      length = Math.hypot(radius, slope);
    const angle = t - (slope * 0.044 * across) / (length * radius),
      y = 0.509 - 0.373 * Math.cos(t) + (radius * 0.044 * across) / length;
    let envelope = shell.rad(angle, y);
    if (y < 0.8) {
      for (const offset of [-0.007, 0.007]) {
        envelope = Math.max(envelope, shell.rad(angle, y + offset) - Math.abs(offset) * 0.85);
      }
    }
    const radial = envelope + (top ? 0.0036 + 0.001 * (1 - Math.abs(across)) : -0.0003);
    return new T.Vector3(Math.cos(angle) * radial, y, Math.sin(angle) * radial);
  }
  for (let i = 0; i < N; i++) {
    rows.push(strand.map((w) => surface((i * Math.PI * 2) / N, w)));
    baseRows.push(strand.map((w) => surface((i * Math.PI * 2) / N, w, 0)));
  }
  // A triangle drawn between conforming samples can still cut a convex shoulder.
  // Measure its interior and add only the local amount required for the woven facing.
  function pushOut(pt, step) {
    const f = 1 + step / Math.hypot(pt.x, pt.z);
    pt.x *= f;
    pt.z *= f;
  }
  const sums = rows.map((r) => r.map(() => 0));
  for (const substeps of refit ? [4, 10, 10] : []) {
    const adjust = rows.map((r) => r.map(() => 0));
    let worst = 0;
    for (let i = 0; i < N; i++)
      for (let j = 0; j < strand.length - 1; j++) {
        const next = (i + 1) % N;
        for (const tri of [
          [
            [i, j],
            [next, j + 1],
            [next, j],
          ],
          [
            [i, j],
            [i, j + 1],
            [next, j + 1],
          ],
        ]) {
          const [a, b, c] = tri.map(([r, k]) => rows[r][k]);
          let deficit = 0;
          for (let v = 0; v <= substeps; v++)
            for (let w = 0; w <= substeps - v; w++) {
              const u = substeps - v - w,
                px = (a.x * u + b.x * v + c.x * w) / substeps,
                py = (a.y * u + b.y * v + c.y * w) / substeps,
                pz = (a.z * u + b.z * v + c.z * w) / substeps;
              deficit = Math.max(deficit, 0.0016 + shell.rad(Math.atan2(pz, px), py) - Math.hypot(px, pz));
            }
          if (deficit > 0) for (const [r, k] of tri) adjust[r][k] = Math.max(adjust[r][k], deficit * 1.07);
          worst = Math.max(worst, deficit);
        }
      }
    if (worst < 0.00005) break;
    for (let i = 0; i < N; i++)
      for (let j = 0; j < strand.length; j++) {
        sums[i][j] += adjust[i][j];
        pushOut(rows[i][j], adjust[i][j]);
        pushOut(baseRows[i][j], adjust[i][j]);
      }
  }
  const offsets = refit ? sums.flat().flatMap((d, i) => (d > 0 ? [[i, Math.ceil(d * 1e6)]] : [])) : wovenFit;
  if (!refit)
    for (const [id, microns] of offsets) {
      const i = Math.floor(id / strand.length),
        j = id % strand.length;
      pushOut(rows[i][j], microns / 1e6);
      pushOut(baseRows[i][j], microns / 1e6);
    }
  // At the front the tangent points toward -X and the across axis roughly +Y.
  addGrid(sculpt, rows, (i, j) => colors[j], rig, true, true);
  addGrid(
    sculpt,
    baseRows.map((r) => [r[0], r[2], r.at(-1)]),
    () => colors[0],
    rig,
    false,
    true,
  );
  for (const edge of [0, strand.length - 1])
    addGrid(
      sculpt,
      rows.map((r, i) => [r[edge], baseRows[i][edge]]),
      () => colors[0],
      rig,
      edge !== 0,
      true,
    );
  return { surface, rows, strand, offsets };
}

// The trim uses the cloth vertices. It cannot float away when viewed edge-on.
export function stormTail(sculpt, shell, side, rig) {
  const stations = [
    [0.806, 0.018, 0.211, 0.0],
    [0.797, 0.02, 0.222, 0.0],
    [0.79, 0.022, 0.233, 0.0],
    [0.766, 0.03, 0.264, 0.0],
    [0.73, 0.036, 0.282, 0.003],
    [0.692, 0.042, 0.305, 0.011],
    [0.595, 0.055, 0.353, 0.038],
    [0.462, 0.085, 0.4, 0.083],
    [0.319, 0.111, 0.452, 0.126],
    [0.166, 0.166, 0.507, 0.165],
  ];
  const columns = [
    ...new Set([...Array.from({ length: 15 }, (_, n) => n / 14), 0.46, 0.49, 0.55, 0.58]),
  ].sort((a, b) => a - b);
  const outward = [],
    inside = [];
  for (let j = 0; j < stations.length; j++) {
    const [height, inner, outer, loose] = stations[j];
    const row = columns.map((t) => {
      const x = side * (inner + (outer - inner) * t);
      const y =
        height + (j === stations.length - 1 ? 0.045 * Math.sin(t * Math.PI * 1.7) - 0.047 * (1 - t) : 0);
      const curve = 0.032 * Math.sin(Math.PI * t);
      const fitted = shell.back(x, y);
      // A shaped fold flares past the waist. Its free hem intentionally stands clear of the jacket.
      const extrapolated = -0.236 + 0.105 * t * t;
      const z = j < 4 ? fitted - 0.007 : Math.min(fitted - 0.007, extrapolated - loose - curve);
      return new T.Vector3(x, y, z);
    });
    outward.push(row);
    inside.push(row.map((p) => p.clone().add(new T.Vector3(0, 0, 0.011))));
  }
  const cloth = (i, j) => {
    const u = columns[j];
    if (i <= 1) return 0x287b78;
    if (u >= 0.49 && u <= 0.55) return 0x9ad8b8;
    if (u < 0.14 || u > 0.88) return 0x398e88;
    return 0x44a198;
  };
  addGrid(sculpt, outward, cloth, rig, side === 1);
  addGrid(sculpt, inside, () => 0x307d7c, rig, side === -1);
  for (const col of [0, columns.length - 1]) {
    addGrid(
      sculpt,
      outward.map((r, i) => [r[col], inside[i][col]]),
      () => 0x317c79,
      rig,
      (side === 1) !== (col === 0),
    );
  }
  // Lower binding crosses both sides of the closed hem.
  addGrid(sculpt, [outward[0], inside[0]], () => 0x276e70, rig, side === -1);
  const end = outward.length - 1;
  addGrid(sculpt, [outward[end], inside[end]], () => 0x387f79, rig, side === 1);
}
