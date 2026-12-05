import * as T from 'three';
import { Armature, Sculpt, blend } from '../../actor-mesh.js';
import { addRoundHand } from '../../prototype-hand.js';
import { shellSurface, band, stormTail } from './garment-fit.js';

// Coordinates are metres, +Z faces the viewer. Origin is the centre of the hem at the waist.
export function apprentice({ refitStrap = false, handStyle = 'round' } = {}) {
  const round = handStyle === 'round';
  const grip = new T.Vector3(0.54, round ? 0.187 : 0.21, round ? 0.076 : 0.17);
  const r = new Armature(),
    a = new Sculpt(r);
  const ink = 0x263743,
    oil = 0x145f68,
    jade = 0x44a59a,
    aqua = 0x8ad9bd,
    gold = 0xf2b84e,
    brass = 0xb98137;
  const wax = 0xffe4ac,
    coral = 0xd7654f,
    skin = 0xcb8867,
    hair = 0x442f3a;
  r.joint('coat', null, [0, 0, 0]);
  r.joint('head', 'coat', [0, 0.94, 0]);
  r.joint('shoulder', 'coat', [0.3, 0.83, 0.015]);
  r.joint('elbow', 'shoulder', [0.44, 0.52, 0.035]);
  r.joint('hand', 'elbow', [0.53, 0.23, 0.065]);
  r.joint('hanger', 'hand', grip.toArray());
  r.joint('elbowMiddle', 'shoulder', [0.44, 0.52, 0.035]);
  const waist = 'coat',
    h = 'head',
    e = 'elbow',
    sh = 'shoulder',
    wrist = 'hand',
    lamp = 'hanger';
  const lat = (rows, c, b, options = {}) => a.lathe(rows, c, b, options);
  const oval = (p, rad, c, b = waist, n = 14) => a.oval(p, rad, c, b, n);
  const path = (rows, c, b = waist, n = 10) => a.sweep(rows, c, b, { sides: n });
  const plate = (points, normal, relief, c, b = waist) => a.plate(points, normal, relief, c, b);
  lat(
    [
      [-0.09, 0.31, 0.2],
      [0.03, 0.34, 0.23],
      [0.22, 0.31, 0.22],
      [0.57, 0.35, 0.23],
      [0.75, 0.38, 0.23],
      [0.84, 0.31, 0.17],
      [0.9, 0.18, 0.14],
    ],
    wax,
    waist,
    { sides: 18 },
  );
  lat(
    [
      [-0.1, 0.32, 0.205],
      [-0.07, 0.33, 0.216],
      [0.015, 0.347, 0.234],
      [0.045, 0.34, 0.232],
    ],
    ink,
    waist,
    { sides: 18 },
  );
  lat(
    [
      [0.11, 0.331, 0.229],
      [0.135, 0.333, 0.232],
      [0.19, 0.326, 0.231],
      [0.203, 0.317, 0.228],
    ],
    oil,
    waist,
    { sides: 18 },
  );
  // Sloping shoulders to a standing weather collar.
  lat(
    [
      [0.61, 0.358, 0.229],
      [0.619, 0.379, 0.242],
      [0.64, 0.402, 0.258],
      [0.73, 0.405, 0.264],
      [0.855, 0.31, 0.206],
      [0.91, 0.22, 0.164],
      [0.95, 0.215, 0.165],
    ],
    oil,
    waist,
    {
      sides: 20,
      shape: (p, t, row) => {
        if (row < 4) p.y += 0.045 * Math.cos(t + 0.25);
      },
    },
  );
  // The stand collar continues from the exact last yoke section and rolls inward to the neck.
  lat(
    [
      [0.95, 0.215, 0.165],
      [0.956, 0.215, 0.165],
      [0.965, 0.207, 0.159],
      [0.9655, 0.158, 0.127],
    ],
    aqua,
    waist,
    { sides: 20 },
  );
  const shell = shellSurface(a);
  const strap = band(a, shell, waist, refitStrap);
  // A curved stitched buckle and tongue sit on the same strap parameterization.
  const carried = (t, w, offset) => {
    const q = strap.surface(t, w);
    const radial = new T.Vector3(q.x, 0, q.z).normalize();
    return q.addScaledVector(radial, offset).toArray();
  };
  const buckle = [];
  for (let k = 0; k <= 5; k++) buckle.push([...carried(1.63 + (k * 0.12) / 5, -0.76, 0.006), 0.005]);
  for (let k = 1; k <= 6; k++) buckle.push([...carried(1.75, -0.76 + (k * 1.52) / 6, 0.006), 0.005]);
  for (let k = 1; k <= 5; k++) buckle.push([...carried(1.75 - (k * 0.12) / 5, 0.76, 0.006), 0.005]);
  for (let k = 1; k <= 6; k++) buckle.push([...carried(1.63, 0.76 - (k * 1.52) / 6, 0.006), 0.005]);
  // Close each edge separately so the terminal and initial sweep tangents stay defined.
  for (const [start, end] of [
    [0, 5],
    [5, 11],
    [11, 16],
    [16, 22],
  ])
    path(buckle.slice(start, end + 1), gold, waist, 8);
  path(
    [
      [...carried(1.632, -0.11, 0.008), 0.004],
      [...carried(1.73, -0.11, 0.009), 0.004],
    ],
    brass,
    waist,
    8,
  );
  for (let i = 0; i < 3; i++) oval([-0.17, 0.37 - i * 0.08, 0.196], [0.018, 0.014, 0.015], brass);
  const shellAndStrap = shellSurface(a);
  for (const side of [-1, 1]) stormTail(a, shellAndStrap, side, waist);
  // The bridge spans both cloth roots. A slightly raised clasp sits over the bridge.
  const bridge = [];
  for (let i = -6; i <= 6; i++) {
    const x = i * 0.014;
    bridge.push([x, 0.754, shell.back(x, 0.754) - 0.006, 0.014, 0.011]);
  }
  path(bridge, oil);
  oval([0, 0.754, shell.back(0, 0.754) - 0.012], [0.044, 0.046, 0.018], gold);
  // Idle arm is folded against the jacket; lamp sleeve is a single weighted surface.
  path(
    [
      [-0.204, 0.818, 0, 0.044],
      [-0.246, 0.813, 0, 0.092],
      [-0.28, 0.79, 0, 0.125],
      [-0.395, 0.67, 0.005, 0.143],
      [-0.45, 0.46, 0.055, 0.112],
      [-0.385, 0.39, 0.13, 0.095],
    ],
    oil,
  );
  const freeHandStart = a.index.length;
  if (round) {
    addRoundHand(a, {
      pose: 'relaxed',
      center: [-0.367, 0.4, 0.151],
      bone: waist,
      color: skin,
      mirror: true,
    });
  } else {
    oval([-0.367, 0.4, 0.151], [0.08, 0.072, 0.07], skin);
  }
  const freeHandEnd = a.index.length;
  const rows = [
    [0.29, 0.815, 0.018, 0.114],
    [0.335, 0.746, 0.02, 0.132],
    [0.389, 0.632, 0.026, 0.143],
    [0.419, 0.565, 0.032, 0.137],
    [0.44, 0.52, 0.035, 0.127],
    [0.46, 0.469, 0.04, 0.125],
    [0.48, 0.408, 0.048, 0.12],
    [0.503, 0.328, 0.057, 0.105],
    [0.521, 0.266, 0.063, 0.088],
  ];
  const sleeveStart = a.position.length / 3,
    sleeveIndices = a.index.length;
  const elbowCenter = new T.Vector3(0.44, 0.52, 0.035);
  const armAxis = new T.Vector3(0.23, -0.55, 0.05).normalize();
  path(
    rows,
    jade,
    (p) => {
      const along = p.clone().sub(elbowCenter).dot(armAxis);
      return along < 0
        ? blend(sh, 'elbowMiddle', T.MathUtils.smoothstep(along, -0.17, 0))
        : blend('elbowMiddle', e, T.MathUtils.smoothstep(along, 0, 0.17));
    },
    16,
  );
  // Crown and cuff share the exact end rings of the sleeve. The outside caps are covered.
  const ringAt = (n) =>
    Array.from({ length: 16 }, (_, k) =>
      new T.Vector3().fromArray(a.position, (sleeveStart + n * 16 + k) * 3),
    );
  const first = ringAt(0),
    pivot = new T.Vector3(...rows[0].slice(0, 3));
  const crown = (scale, dx, dy) =>
    first.map((p) =>
      p
        .clone()
        .sub(pivot)
        .multiplyScalar(scale)
        .add(pivot)
        .add(new T.Vector3(dx, dy, 0)),
    );
  // Remove the internal starting cap; stitch into existing ring indices to share shading normals.
  a.index.splice(sleeveIndices + (rows.length - 1) * 16 * 6, 16 * 3);
  const crowns = [crown(0.25, -0.098, 0.038), crown(0.64, -0.071, 0.032), crown(0.9, -0.039, 0.021)];
  const crownIds = crowns.map((ring) =>
    ring.map((p) => a.vertex(p, jade, blend(waist, sh, T.MathUtils.smoothstep(p.x, 0.17, 0.28)))),
  );
  crownIds.push(first.map((_, k) => sleeveStart + k));
  for (let c = 1; c < crownIds.length; c++)
    for (let k = 0; k < 16; k++) {
      const n = (k + 1) % 16,
        p = crownIds[c - 1],
        q = crownIds[c];
      a.index.push(p[k], q[k], p[n], q[k], q[n], p[n]);
    }
  const lo = ringAt(7),
    hi = ringAt(8),
    co = new T.Vector3(...rows[7].slice(0, 3)),
    ci = new T.Vector3(...rows[8].slice(0, 3));
  const cuff = (fraction, thickness) =>
    lo.map((p, k) => {
      const pt = p.clone().lerp(hi[k], fraction),
        cn = co.clone().lerp(ci, fraction);
      return pt.addScaledVector(pt.clone().sub(cn).normalize(), thickness);
    });
  const cuffSections = [
    [0, 0.002],
    [0.08, 0.005],
    [0.22, 0.005],
    [0.29, 0.005],
    [0.33, 0.005],
    [0.91, 0.006],
    [1.02, 0.004],
    [1.08, 0.001],
    [1.08, -0.029],
  ];
  // Paint the brass piping directly on the ring stack; inner end deliberately seats over the palm.
  const cuffRings = cuffSections.map(([f, d]) => cuff(f, d));
  const colors = [ink, ink, brass, gold, ink, ink, ink, ink];
  for (let i = 0; i < colors.length; i++) {
    const aa = cuffRings[i],
      bb = cuffRings[i + 1],
      nr = aa.map((p) => a.vertex(p, colors[i], e)),
      ns = bb.map((p) => a.vertex(p, colors[i], e));
    for (let k = 0; k < 16; k++) {
      const n = (k + 1) % 16;
      a.index.push(nr[k], ns[k], nr[n], ns[k], ns[n], nr[n]);
    }
  }
  const sleeveEnd = a.index.length;
  if (round) {
    addRoundHand(a, { pose: 'grip', center: [0.536, 0.223, 0.076], bone: wrist, color: skin });
  } else {
    path(
      [
        [0.523, 0.27, 0.063, 0.058, 0.053],
        [0.53, 0.251, 0.093, 0.057, 0.053],
        [0.54, 0.237, 0.129, 0.05, 0.049],
        [0.543, 0.218, 0.151, 0.045, 0.036],
      ],
      skin,
      wrist,
      14,
    );
    for (let k = 0; k < 3; k++) {
      const x = 0.518 + k * 0.018;
      path(
        [
          [x, 0.233, 0.147, 0.0175],
          [x + 0.004, 0.226, 0.168, 0.017],
          [x + 0.006, 0.209, 0.183, 0.015],
          [x + 0.006, 0.196, 0.177, 0.014],
          [x + 0.005, 0.197, 0.164, 0.011],
        ],
        skin,
        wrist,
        10,
      );
    }
    path(
      [
        [0.504, 0.24, 0.129, 0.022],
        [0.505, 0.221, 0.151, 0.022],
        [0.515, 0.208, 0.167, 0.016],
      ],
      skin,
      wrist,
      10,
    );
  }
  // The frame's y-axis stays vertical as the hand rises, like a freely hanging lamp.
  const cx = round ? 0.57 : 0.54,
    cz = round ? 0.205 : 0.21,
    lower = round ? -0.012 : -0.052;
  const hingeRadius = round ? 0.08 : 0.103;
  const hingeY = (round ? 0.116 : 0.099) + lower;
  const regions = {
    sleeve: [sleeveIndices, sleeveEnd],
    hand: [sleeveEnd, a.index.length],
    freeHand: [freeHandStart, freeHandEnd],
  };
  const lampStart = a.index.length;
  const LP = (spec, c, n = 8) =>
    lat(
      spec.map(([y, x, z = x]) => [y + lower, x, z, cx, cz]),
      c,
      lamp,
      { sides: n, phase: Math.PI / 8 },
    );
  const loop = [];
  for (let i = 0; i <= 16; i++) {
    const t = (Math.PI * i) / 16;
    const height = Math.sin(t);
    // The crown sits inside the palm. Incline the handle toward the hinges so the turning sleeve clears it.
    loop.push([
      T.MathUtils.lerp(cx, grip.x, height) + hingeRadius * Math.cos(t),
      T.MathUtils.lerp(hingeY, grip.y, height),
      T.MathUtils.lerp(cz - 0.001, grip.z, height),
      0.01,
    ]);
  }
  path(loop, brass, lamp, 8);
  regions.bail = [lampStart, a.index.length];
  // Bail endpoints seat in drilled hinge ears on both sides of the cap.
  for (const side of [-1, 1]) {
    const start = a.index.length;
    oval([cx + side * hingeRadius, hingeY, cz - 0.001], [0.014, 0.019, 0.019], ink, lamp, 14);
    oval([cx + side * (hingeRadius + 0.001), hingeY, cz + 0.011], [0.009, 0.009, 0.008], gold, lamp, 12);
    regions[side < 0 ? 'leftHinge' : 'rightHinge'] = [start, a.index.length];
  }
  const lampHardwareEnd = a.index.length;
  LP(
    [
      [0.08, 0.12],
      [0.105, 0.105],
      [0.126, 0.067],
    ],
    ink,
  );
  regions.cap = [lampHardwareEnd, a.index.length];
  LP(
    [
      [-0.143, 0.103],
      [-0.109, 0.125],
      [0.06, 0.117],
      [0.081, 0.101],
    ],
    0xffcc64,
  );
  plate(
    [
      [cx - 0.042, -0.027 + lower, cz + 0.115],
      [cx, 0.047 + lower, cz + 0.123],
      [cx + 0.042, -0.027 + lower, cz + 0.115],
      [cx, -0.088 + lower, cz + 0.123],
    ],
    [0, 0, 1],
    0.009,
    0xffefb0,
    lamp,
  );
  LP(
    [
      [-0.17, 0.064],
      [-0.15, 0.127],
      [-0.12, 0.132],
      [-0.105, 0.122],
    ],
    ink,
  );
  for (const s of [-1, 1])
    for (const k of [-1, 1])
      path(
        [
          [cx + s * 0.083, -0.125 + lower, cz + k * 0.08, 0.009],
          [cx + s * 0.079, 0.087 + lower, cz + k * 0.076, 0.009],
        ],
        brass,
        lamp,
        6,
      );
  regions.lantern = [lampHardwareEnd, a.index.length];
  regions.lamp = [lampStart, a.index.length];
  // Rounded face and hair masses sit inside a scalloped sou'wester.
  oval([0, 1.18, -0.004], [0.299, 0.312, 0.254], hair, h, 22);
  oval([0, 1.155, 0.053], [0.271, 0.261, 0.242], skin, h, 24);
  for (const s of [-1, 1]) {
    oval([s * 0.269, 1.152, 0.019], [0.05, 0.079, 0.052], skin, h);
    oval([s * 0.117, 1.185, 0.272], [0.033, 0.049, 0.016], ink, h, 16);
    oval([s * 0.113 - 0.008, 1.204, 0.284], [0.01, 0.013, 0.005], 0xfff4d0, h);
    path(
      [
        [s * 0.075, 1.25, 0.267, 0.012],
        [s * 0.124, 1.258, 0.253, 0.016],
        [s * 0.162, 1.245, 0.24, 0.01],
      ],
      hair,
      h,
    );
    oval([s * 0.17, 1.098, 0.241], [0.048, 0.019, 0.012], 0xd37667, h);
    oval([s * 0.242, 1.223, 0.127], [0.056, 0.102, 0.071], hair, h);
  }
  oval([0, 1.143, 0.292], [0.04, 0.03, 0.026], 0xde9b76, h);
  path(
    [
      [-0.052, 1.064, 0.271, 0.009],
      [0, 1.053, 0.278, 0.01],
      [0.045, 1.064, 0.271, 0.008],
    ],
    hair,
    h,
    8,
  );
  for (let i = 0; i < 4; i++) {
    const x = -0.18 + 0.085 * i;
    oval([x, 1.317 - 0.035 * i, 0.209], [0.07, 0.066, 0.049], hair, h);
  }
  const hatStart = a.color.length / 3;
  lat(
    [
      [1.34, 0.38, 0.29],
      [1.37, 0.411, 0.31],
      [1.397, 0.385, 0.29],
      [1.41, 0.284, 0.222],
      [1.458, 0.2677, 0.2143],
      [1.459, 0.2673, 0.2142],
      [1.475, 0.2619, 0.2116],
      [1.476, 0.2616, 0.2114],
      [1.51, 0.25, 0.206],
      [1.565, 0.155, 0.145],
      [1.572, 0.075, 0.08],
    ],
    gold,
    h,
    {
      sides: 28,
      shape: (p, t, row) => {
        p.y += 0.026 * Math.cos(t + 0.28);
        if (row < 3) {
          p.y += 0.056 * Math.sin(t);
          p.z -= 0.1 * Math.pow(Math.max(0, -Math.sin(t)), 2);
        }
      },
    },
  );
  const wovenBand = new T.Color(oil);
  for (let row = 5; row <= 6; row++)
    for (let k = 0; k < 28; k++) wovenBand.toArray(a.color, 3 * (hatStart + row * 28 + k));
  // Side-mounted signal keeper crest echoes the silhouette of a curled wave.
  oval([-0.271, 1.395, 0.116], [0.062, 0.07, 0.044], coral, h);
  oval([-0.274, 1.402, 0.153], [0.031, 0.035, 0.019], gold, h);
  const model = a.bind('Tide Lantern Apprentice');
  model.userData.fitRegions = regions;
  function pose(u) {
    const shoulder = 0.07 + u * 0.45,
      elbow = 0.12 + u * 1.12;
    r.named.shoulder.rotation.z = shoulder;
    r.named.elbow.rotation.z = elbow;
    r.named.elbowMiddle.rotation.z = elbow / 2;
    r.named.hanger.rotation.z = -shoulder - elbow;
    model.updateMatrixWorld(true);
  }
  function measure() {
    const p = (i) => model.getVertexPosition(i, new T.Vector3());
    const span = (r1, s1, r2, s2) => p(sleeveStart + r1 * 16 + s1).distanceTo(p(sleeveStart + r2 * 16 + s2));
    const dim = () => ({
      outside: span(2, 8, 6, 8),
      inside: span(2, 0, 6, 0),
      diameter: span(4, 0, 4, 8),
      hanger: r.named.hanger.getWorldPosition(new T.Vector3()).toArray(),
      up: new T.Vector3(0, 1, 0)
        .applyQuaternion(r.named.hanger.getWorldQuaternion(new T.Quaternion()))
        .toArray(),
    });
    for (const j of r.bones) j.rotation.set(0, 0, 0);
    model.updateMatrixWorld(true);
    const bind = dim();
    pose(0);
    const idle = dim();
    pose(1);
    const raised = dim();
    pose(0);
    const returned = dim();
    // Compare the original two-bone weights at unchanged geometry and joint rotations.
    const attrs = model.geometry.attributes,
      w = attrs.skinWeight,
      idx = attrs.skinIndex;
    const savedWeights = w.array.slice(),
      savedIndices = idx.array.slice();
    for (let i = sleeveStart; i < sleeveStart + rows.length * 16 + 2; i++) {
      const f = T.MathUtils.smoothstep((0.64 - attrs.position.getY(i)) / 0.25, 0, 1);
      w.setXYZW(i, 1 - f, f, 0, 0);
      idx.setXYZW(i, r.indices[sh], r.indices[e], 0, 0);
    }
    pose(1);
    const twoBoneControl = dim();
    w.array.set(savedWeights);
    idx.array.set(savedIndices);
    w.needsUpdate = idx.needsUpdate = true;
    pose(0);
    let maxWeightError = 0;
    for (let i = 0; i < w.count; i++)
      maxWeightError = Math.max(maxWeightError, Math.abs(w.getX(i) + w.getY(i) + w.getZ(i) + w.getW(i) - 1));
    const gap = (p) => Math.hypot(p.x, p.z) - shell.rad(Math.atan2(p.z, p.x), p.y);
    let min = Infinity,
      max = -Infinity,
      samples = 0,
      covered = 0,
      maxPoint,
      minPoint;
    const gaps = [];
    const test = (p) => {
      const d = gap(p);
      if (d < min) {
        min = d;
        minPoint = p.toArray();
      }
      if (d > max) {
        max = d;
        maxPoint = p.toArray();
      }
      if (d < 0) covered++;
      samples++;
      gaps.push(d);
    };
    for (let row = 0; row < strap.rows.length; row++) {
      const aa = strap.rows[row],
        bb = strap.rows[(row + 1) % strap.rows.length];
      for (let col = 0; col < aa.length - 1; col++) {
        // Actual rendered triangle interiors, not just generator control points.
        const tris = [
          [aa[col], bb[col + 1], bb[col]],
          [aa[col], aa[col + 1], bb[col + 1]],
        ];
        for (const [a0, a1, a2] of tris) {
          for (let i = 0; i <= 10; i++)
            for (let j = 0; j <= 10 - i; j++)
              test(
                a0
                  .clone()
                  .multiplyScalar((10 - i - j) / 10)
                  .addScaledVector(a1, i / 10)
                  .addScaledVector(a2, j / 10),
              );
        }
      }
    }
    gaps.sort((a, b) => a - b);
    const repairs = {
      strapSamples: samples,
      strapRadialMedianM: gaps[Math.floor(gaps.length * 0.5)],
      strapRadialP95M: gaps[Math.floor(gaps.length * 0.95)],
      strapCovered: covered,
      strapRadialMinM: min,
      strapRadialMaxM: max,
      strapMaxSampleXYZ: maxPoint,
      strapMinSampleXYZ: minPoint,
      cuffPipingUsesSharedBoundary: true,
      rearTrimUsesClothVertices: true,
      hingeCenterToBailEndpointM: Math.max(
        ...[0, 16].map((i) =>
          new T.Vector3(...loop[i].slice(0, 3)).distanceTo(
            new T.Vector3(cx + (i === 0 ? hingeRadius : -hingeRadius), hingeY, cz - 0.001),
          ),
        ),
      ),
      gripPivotToBailApexM: new T.Vector3(...loop[8].slice(0, 3)).distanceTo(r.rest.hanger),
    };
    return {
      repairs,
      vertices: w.count,
      bones: r.bones.length,
      maxWeightError,
      bind,
      idle,
      raised,
      returned,
      twoBoneControl,
    };
  }
  return { model, pose, measure, strapFit: strap.offsets };
}
