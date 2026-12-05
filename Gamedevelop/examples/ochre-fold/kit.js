// Ochre Fold pottery buildings. Metres, +Y up, +Z front, finished floor at y = 0.
import * as THREE from 'three';

const EAVE = 2.78,
  RIDGE = 4.38,
  SLOPE = (RIDGE - EAVE) / 3;
const HALF_DOOR = 0.8,
  SPRING = 2.2,
  ARCH_RISE = 0.3;
const PI = Math.PI;
const C = {
  plaster: 0xe6cfac,
  lime: 0xf4ddba,
  buff: 0xc7a382,
  stone: 0xb29879,
  mortar: 0x8e7961,
  brown: 0x644536,
  wood: 0x986f4b,
  honey: 0xb58b5b,
  dark: 0x503c33,
  iron: 0x434943,
  green: 0x47766b,
  sea: 0x649086,
  deep: 0x345951,
  slip: 0xe9ce98,
  clay: 0xb85d3c,
  russet: 0x91452f,
  gold: 0xe6aa4f,
  ink: 0x3a504a,
  paper: 0xe5ca94
};
const clays = [0xb96343, 0xc4714b, 0xb15b40, 0xb76545, 0xc77c51, 0xa8563b];
const stones = [0xb59c80, 0xc2a789, 0xb69b7d, 0xcab196, 0xa68e74];
const woods = [C.wood, 0xa07852, 0xb0865e, 0x8e684b];

// Only finished, named modules and the pantile are uploaded. Authoring shapes never enter a scene.
function shapes() {
  const box = new THREE.BoxGeometry(),
    drum = new THREE.CylinderGeometry(1, 1, 1, 16);
  const hoop = new THREE.TorusGeometry(1, 0.13, 5, 16);
  const profiles = {
    jug: [
      [0, 0],
      [0.19, 0],
      [0.22, 0.07],
      [0.34, 0.2],
      [0.38, 0.46],
      [0.35, 0.63],
      [0.24, 0.77],
      [0.15, 0.81],
      [0.15, 0.94],
      [0.19, 0.955],
      [0.19, 1],
      [0.125, 1],
      [0.12, 0.94],
      [0.12, 0.83]
    ],
    crock: [
      [0, 0],
      [0.25, 0],
      [0.28, 0.06],
      [0.46, 0.28],
      [0.49, 0.57],
      [0.43, 0.78],
      [0.31, 0.87],
      [0.32, 0.92],
      [0.37, 0.95],
      [0.365, 1],
      [0.29, 1],
      [0.27, 0.94],
      [0.27, 0.88]
    ],
    bowl: [
      [0, 0],
      [0.3, 0],
      [0.32, 0.08],
      [0.35, 0.15],
      [0.56, 0.39],
      [0.69, 0.72],
      [0.72, 0.92],
      [0.76, 0.95],
      [0.76, 1],
      [0.68, 1],
      [0.65, 0.88],
      [0.5, 0.5],
      [0.28, 0.24],
      [0, 0.23]
    ]
  };
  const pots = Object.fromEntries(
    Object.entries(profiles).map(([name, profile]) => [
      name,
      new THREE.LatheGeometry(
        profile.map(([r, y]) => new THREE.Vector2(r, y)),
        18
      )
    ])
  );
  return { box, drum, hoop, pots };
}

function extrusion(points, depth) {
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
}

// Bake rigid detail into its inspectable module. Other placements share that module's buffers.
class Part {
  constructor(primitives) {
    this.shapes = primitives;
    this.vertices = [];
    this.normals = [];
    this.colors = [];
    this.indices = [];
    this.boxes = [];
    this.point = new THREE.Vector3();
    this.normal = new THREE.Vector3();
    this.matrix = new THREE.Matrix4();
    this.normalMatrix = new THREE.Matrix3();
    this.color = new THREE.Color();
    this.rotation = new THREE.Quaternion();
  }
  stamp(shape, color, position, scale = [1, 1, 1], rotation = [0, 0, 0]) {
    const q = rotation.isQuaternion ? rotation : this.rotation.setFromEuler(new THREE.Euler(...rotation));
    this.matrix.compose(new THREE.Vector3(...position), q, new THREE.Vector3(...scale));
    this.normalMatrix.getNormalMatrix(this.matrix);
    this.color.setHex(color);
    const rgb = this.color.toArray().map((v) => Math.round(v * 255));
    const p = shape.attributes.position,
      n = shape.attributes.normal,
      base = this.vertices.length / 3;
    for (let i = 0; i < p.count; i++) {
      this.point.fromBufferAttribute(p, i).applyMatrix4(this.matrix);
      this.normal.fromBufferAttribute(n, i).applyNormalMatrix(this.normalMatrix);
      this.vertices.push(this.point.x, this.point.y, this.point.z);
      this.normals.push(this.normal.x, this.normal.y, this.normal.z);
      this.colors.push(...rgb);
    }
    if (shape.index) for (const i of shape.index.array) this.indices.push(base + i);
    else for (let i = 0; i < p.count; i++) this.indices.push(base + i);
  }
  box(x, y, z, w, h, d, color, rx = 0, ry = 0, rz = 0) {
    this.stamp(this.shapes.box, color, [x, y, z], [w, h, d], [rx, ry, rz]);
  }
  occupy(x, y, z, w, h, d) {
    this.boxes.push({ min: [x - w / 2, y - h / 2, z - d / 2], max: [x + w / 2, y + h / 2, z + d / 2] });
  }
  solid(x, y, z, w, h, d, color) {
    this.box(x, y, z, w, h, d, color);
    this.occupy(x, y, z, w, h, d);
  }
  beam(a, b, w, d, color) {
    const start = new THREE.Vector3(...a),
      end = new THREE.Vector3(...b);
    const axis = end.clone().sub(start),
      length = axis.length();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.normalize());
    this.stamp(this.shapes.box, color, start.lerp(end, 0.5).toArray(), [w, length, d], q);
  }
  profile(points, depth, color, z = 0) {
    const shape = extrusion(points, depth);
    this.stamp(shape, color, [0, 0, z]);
    shape.dispose();
  }
  drum(x, y, z, rx, len, rz, color, rotation = [0, 0, 0]) {
    this.stamp(this.shapes.drum, color, [x, y, z], [rx, len, rz], rotation);
  }
  finish(name) {
    const g = new THREE.BufferGeometry();
    g.name = name;
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.vertices, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.normals, 3));
    g.setAttribute('color', new THREE.Uint8BufferAttribute(this.colors, 3, true));
    g.setIndex(this.indices);
    g.computeBoundingBox();
    g.computeBoundingSphere();
    return { geometry: g, boxes: this.boxes };
  }
}

function floor(p) {
  p.box(0, -0.16, 0, 6, 0.3, 4, C.mortar);
  p.occupy(0, -0.155, 0, 6, 0.31, 4);
  for (let row = 0; row < 8; row++) {
    const start = -3 - (row % 2) * 0.42;
    for (let i = 0; start + i * 0.84 < 3; i++) {
      const left = Math.max(-3, start + i * 0.84),
        right = Math.min(3, start + (i + 1) * 0.84);
      if (right - left > 0.02)
        p.box(
          (left + right) / 2,
          -0.012,
          (row - 3.5) * 0.5,
          right - left - 0.013,
          0.024,
          0.488,
          [0xc3a783, 0xc9ad88, 0xbca180, 0xcfb692][(row * 3 + i * 7) % 4]
        );
    }
  }
}

function masonry(p, start, end, z) {
  for (let row = 0; row < 2; row++) {
    let x = start,
      k = row;
    while (x < end - 0.08) {
      const width = Math.min(
        end - x,
        [0.55, 0.66, 0.42, 0.73, 0.47][(k * 3 + row) % 5] - (x === start && row ? 0.22 : 0)
      );
      p.box(x + width / 2, 0.087 + row * 0.166, z, width - 0.012, 0.155, 0.047, stones[(k * 3 + row) % 5]);
      x += width;
      k++;
    }
  }
}

// The same depth-bearing panel reads inside and outside. Sash rails leave the aperture open.
function windowTrim(p, x, width) {
  const sill = 1.04,
    head = 2.05,
    h = head - sill,
    y = (head + sill) / 2;
  for (const s of [-1, 1]) {
    p.box(x + s * (width / 2 + 0.025), y, 0, 0.065, h + 0.12, 0.25, C.honey);
    p.box(x + s * (width / 2 + 0.076), y, 0.125, 0.05, h + 0.16, 0.075, C.lime);
  }
  p.box(x, sill - 0.035, 0.025, width + 0.23, 0.09, 0.34, C.stone);
  p.box(x, head + 0.025, 0, width + 0.14, 0.08, 0.25, C.honey);
  p.box(x, y, -0.055, 0.039, h, 0.055, C.wood);
  p.box(x, y + 0.12, -0.055, width, 0.032, 0.055, C.wood);
  // Paint the outward face of each folded shutter in three boards with two iron straps.
  const sw = width * 0.38;
  for (const s of [-1, 1]) {
    const tilt = -s * 0.22,
      cx = x + s * (width / 2 + 0.09 + sw * 0.47);
    for (let i = 0; i < 3; i++)
      p.box(
        cx + ((i - 1) * sw) / 3,
        y,
        0.17 - (((i - 1) * sw) / 3) * Math.sin(tilt),
        sw / 3 - 0.008,
        h - 0.015,
        0.055,
        [C.green, 0x568478, 0x48776c][i],
        0,
        tilt
      );
    for (const yOffset of [-0.28, 0.28]) p.box(cx, y + yOffset, 0.206, sw + 0.032, 0.035, 0.026, C.iron, 0, tilt);
  }
}

// Make wall solids from the spaces between local openings, including their low sills and lintels.
function wallPanel(p, width, holes) {
  let edge = -width / 2;
  for (const [x, w, low, high] of holes) {
    const left = x - w / 2,
      right = x + w / 2;
    if (left > edge) p.solid((edge + left) / 2, EAVE / 2, 0, left - edge, EAVE, 0.2, C.plaster);
    if (low > 0) p.solid(x, low / 2, 0, w, low, 0.2, C.plaster);
    if (high < EAVE) p.solid(x, (high + EAVE) / 2, 0, w, EAVE - high, 0.2, C.plaster);
    edge = right;
  }
  if (edge < width / 2) p.solid((edge + width / 2) / 2, EAVE / 2, 0, width / 2 - edge, EAVE, 0.2, C.plaster);
}

function gable(p) {
  p.profile(
    [
      [-3, EAVE],
      [3, EAVE],
      [0, RIDGE - 0.035]
    ],
    0.2,
    C.plaster,
    -0.1
  );
  p.box(0, EAVE + 0.05, 0.108, 5.92, 0.105, 0.08, C.wood);
  p.box(0, EAVE + 0.05, -0.108, 5.92, 0.105, 0.08, C.wood);
  // The roof seat stays with the walls in a cutaway.
  for (const s of [-1, 1]) {
    p.beam([s * 2.92, EAVE + 0.025, 0.11], [0, RIDGE - 0.045, 0.11], 0.1, 0.105, C.honey);
    p.beam([s * 2.92, EAVE + 0.025, -0.11], [0, RIDGE - 0.045, -0.11], 0.1, 0.105, C.wood);
  }
}

function front(p) {
  // Panel center is at z = 1.9 after placement. The facade surface is at z = 2.
  const sideX = 1.99,
    sideW = 0.78;
  wallPanel(p, 6, [
    [-sideX, sideW, 1.04, 2.05],
    [0, HALF_DOOR * 2, 0, EAVE],
    [sideX, sideW, 1.04, 2.05]
  ]);
  const arc = (t) => [HALF_DOOR * Math.cos(t), SPRING + ARCH_RISE * Math.sin(t)];
  const crown = [];
  for (let i = 0; i <= 12; i++) crown.push(arc((PI * i) / 12));
  crown.push([-HALF_DOOR, EAVE], [HALF_DOOR, EAVE]);
  p.profile(crown, 0.2, C.plaster, -0.1);
  // Conservative boxes along the curve retain a person-height straight opening below the arch.
  for (let i = 0; i < 12; i++) {
    const a = arc((i * PI) / 12),
      b = arc(((i + 1) * PI) / 12),
      low = Math.min(a[1], b[1]);
    p.occupy((a[0] + b[0]) / 2, (EAVE + low) / 2, 0, a[0] - b[0], EAVE - low, 0.2);
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const h = SPRING / 6;
      p.solid(s * (HALF_DOOR + 0.085), (i + 0.5) * h, 0, 0.17, h - 0.009, 0.29, stones[(i + 2) % 5]);
    }
    masonry(p, s === -1 ? -3 : 0.99, s === -1 ? -0.99 : 3, 0.111);
    windowTrim(p, s * sideX, sideW);
  }
  for (let i = 0; i < 11; i++) {
    const a = (i * PI) / 11 + 0.009,
      b = ((i + 1) * PI) / 11 - 0.009;
    const outer = (t) => [
      (HALF_DOOR + 0.18) * Math.cos(t),
      SPRING + (ARCH_RISE + (i === 5 ? 0.235 : 0.17)) * Math.sin(t)
    ];
    p.profile(
      [arc(a), arc(b), outer(b), outer(a)],
      i === 5 ? 0.34 : 0.29,
      stones[(i + 1) % 5],
      i === 5 ? -0.17 : -0.145
    );
  }
  gable(p);
}

function sideWall(p) {
  wallPanel(p, 3.6, [[0, 1.22, 1.04, 2.05]]);
  windowTrim(p, 0, 1.22);
  masonry(p, -1.8, 1.8, 0.11);
  p.box(0, 2.62, 0.115, 3.6, 0.115, 0.08, C.wood);
  p.box(0, 0.33, -0.108, 3.6, 0.09, 0.055, C.wood);
}

function rear(p) {
  wallPanel(p, 6, []);
  masonry(p, -3, 3, 0.11);
  gable(p);
  // An exterior timber drying rack and shuttered loft give the returning walker a finished back.
  p.box(0, 3.17, 0.119, 0.7, 0.46, 0.055, C.dark);
  for (let i = -2; i <= 2; i++) p.box(i * 0.132, 3.17, 0.16, 0.124, 0.415, 0.05, i % 2 ? C.green : C.sea);
  p.box(0, 3.15, 0.195, 0.69, 0.053, 0.024, C.iron);
  for (const x of [-2.55, 2.55]) {
    p.box(x, 1.1, 0.13, 0.095, 2.19, 0.12, C.honey);
    for (const y of [0.72, 1.38]) p.box(x, y, 0.23, 0.085, 0.09, 0.27, C.wood);
  }
  for (const y of [0.72, 1.38]) p.box(0, y, 0.28, 5.22, 0.095, 0.095, C.wood);
  p.occupy(0, 1.04, 0.19, 5.24, 0.8, 0.26);
}

function roofTimber(p) {
  const run = 3.25,
    pitch = Math.atan(SLOPE),
    length = run / Math.cos(pitch);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const x = ((i + 0.5) * run) / 6;
      p.occupy(s * x, RIDGE - x * SLOPE - 0.04, 0, run / 6, (SLOPE * run) / 6 + 0.23, 4.67);
    }
    p.box((s * run) / 2, RIDGE - (run * SLOPE) / 2 - 0.065, 0, length, 0.135, 4.67, C.wood, 0, 0, -s * pitch);
    for (let j = 0; j < 7; j++) {
      const x = 0.25 + j * 0.47;
      p.box(s * x, RIDGE - x * SLOPE - 0.138, 0, 0.036, 0.024, 4.58, C.honey, 0, 0, -s * pitch);
    }
    p.box(s * 3.235, RIDGE - 3.235 * SLOPE - 0.072, 0, 0.11, 0.2, 4.75, C.brown);
    for (const z of [-2.3, -1.6, -0.77, 0.11, 0.96, 1.72, 2.3])
      p.beam([s * 3.23, RIDGE - 3.23 * SLOPE - 0.135, z], [0, RIDGE - 0.15, z], 0.104, 0.11, C.brown);
  }
  for (const z of [-1.6, 0.11, 1.72]) {
    p.occupy(0, 2.77, z, 5.87, 0.13, 0.135);
    p.box(0, 2.77, z, 5.87, 0.13, 0.135, C.wood);
    p.box(0, 3.48, z, 0.1, 1.3, 0.11, C.wood);
    for (const s of [-1, 1]) p.beam([s * 1.8, 2.82, z], [s * 0.87, 3.68, z], 0.082, 0.09, C.honey);
  }
  for (let i = 0; i < 11; i++) {
    const z = (i - 5) * 0.43;
    p.drum(0, RIDGE + 0.07, z, 0.135, 0.451, 0.135, clays[(i * 3 + 2) % 6], [PI / 2, 0, 0]);
    p.drum(0, RIDGE + 0.071, z + 0.193, 0.145, 0.044, 0.144, clays[(i + 1) % 6], [PI / 2, 0, 0]);
  }
}

// A tapered clay pantile with a raised roll and a beveled drip edge. +X runs downhill.
function pantile() {
  const vertices = [],
    indices = [];
  const sections = [
    [-0.5, 0.89, -0.012],
    [0.38, 1, 0.029],
    [0.485, 0.99, 0.037],
    [0.5, 0.97, 0.012]
  ];
  const folds = [
    [-0.5, 0.01],
    [-0.36, -0.003],
    [-0.15, -0.009],
    [0.1, 0.0],
    [0.28, 0.045],
    [0.41, 0.061],
    [0.5, 0.033]
  ];
  for (const [x, width, rise] of sections) for (const [z, curl] of folds) vertices.push(x, rise + curl, z * width);
  const cols = folds.length;
  for (let j = 0; j < sections.length - 1; j++)
    for (let i = 0; i < cols - 1; i++) {
      const k = j * cols + i;
      indices.push(k, k + 1, k + cols, k + 1, k + cols + 1, k + cols);
    }
  const geometry = new THREE.BufferGeometry();
  geometry.name = 'Channel pantile';
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const white = new Uint8Array(vertices.length).fill(255);
  geometry.setAttribute('color', new THREE.Uint8BufferAttribute(white, 3, true));
  return geometry;
}

function tileLayout() {
  const tiles = [],
    pitch = Math.atan(SLOPE),
    rows = 9,
    span = 2.345,
    run = 3.26;
  const depth = (2 * span) / 13,
    step = run / rows,
    stamp = new THREE.Object3D();
  for (const side of [-1, 1])
    for (let row = 0; row < rows; row++) {
      const x = (row + 0.5) * step;
      for (let i = 0; i < 14; i++) {
        const edge = -span + (i - (row % 2) / 2) * depth,
          from = Math.max(-span, edge),
          to = Math.min(span, edge + depth);
        if (to - from < 0.025) continue;
        stamp.position.set(side * x, RIDGE - x * SLOPE + 0.047, (from + to) / 2);
        stamp.rotation.set(0, side < 0 ? PI : 0, -pitch, 'YXZ');
        stamp.scale.set((step + 0.094) / Math.cos(pitch), 1, to - from - 0.009);
        stamp.updateMatrix();
        const hash = (row * 29 + i * 47 + (side + 1) * 19) ^ ((i + row * 7) * (i + 1) * 13);
        tiles.push({ matrix: stamp.matrix.clone(), color: new THREE.Color(clays[(hash >>> 0) % clays.length]) });
      }
    }
  return tiles;
}

function flatMark(p, points, z, color) {
  const base = p.vertices.length / 3;
  const rgb = p.color
    .setHex(color)
    .toArray()
    .map((v) => Math.round(v * 255));
  for (const [x, y] of points) {
    p.vertices.push(x, y, z);
    p.normals.push(0, 0, 1);
    p.colors.push(...rgb);
  }
  for (let i = 1; i < points.length - 1; i++) p.indices.push(base, base + i, base + i + 1);
}
function stripe(p, a, b, width, z, color) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    f = width / (2 * Math.hypot(dx, dy)),
    x = -dy * f,
    y = dx * f;
  flatMark(
    p,
    [
      [a[0] - x, a[1] - y],
      [b[0] - x, b[1] - y],
      [b[0] + x, b[1] + y],
      [a[0] + x, a[1] + y]
    ],
    z,
    color
  );
}
function line(p, points, width, z, color) {
  for (let i = 1; i < points.length; i++) stripe(p, points[i - 1], points[i], width, z, color);
}

// Five-row signwriter's alphabet. The paint lives on the front face of the board.
const letters = {
  A: [2, 5, 7, 5, 5],
  C: [3, 4, 4, 4, 3],
  D: [6, 5, 5, 5, 6],
  E: [7, 4, 6, 4, 7],
  H: [5, 5, 7, 5, 5],
  I: [7, 2, 2, 2, 7],
  K: [5, 5, 6, 5, 5],
  L: [4, 4, 4, 4, 7],
  N: [9, 13, 11, 9, 9],
  O: [2, 5, 5, 5, 2],
  P: [6, 5, 6, 4, 4],
  R: [6, 5, 6, 5, 5],
  S: [3, 4, 2, 1, 6],
  T: [7, 2, 2, 2, 2],
  U: [5, 5, 5, 5, 7],
  W: [17, 17, 21, 21, 10],
  Y: [5, 5, 2, 2, 2]
};
function lettering(p, word, x, y, z, size, color) {
  const wide = { N: 4, W: 5, ' ': 2 };
  const widths = [...word].map((ch) => wide[ch] ?? 3);
  let left = x - (widths.reduce((n, w) => n + w + 1, -1) * size) / 2;
  for (const [c, ch] of [...word].entries()) {
    if (ch !== ' ')
      for (const [row, bits] of letters[ch].entries()) {
        for (let col = 0; col < widths[c]; col++)
          if (bits & (1 << (widths[c] - col - 1))) {
            const l = left + col * size,
              b = y + (4 - row) * size;
            flatMark(
              p,
              [
                [l, b],
                [l + size, b],
                [l + size, b + size],
                [l, b + size]
              ],
              z,
              color
            );
          }
      }
    left += (widths[c] + 1) * size;
  }
}

function pot(p, x, y, z, h, kind, color, accent, handles = false) {
  p.stamp(p.shapes.pots[kind], color, [x, y, z], [h, h, h]);
  const shoulder = {
    jug: [
      [0.344, 0.645],
      [0.32, 0.686],
      [0.314, 0.695]
    ],
    crock: [
      [0.445, 0.745],
      [0.424, 0.79],
      [0.417, 0.798]
    ],
    bowl: [
      [0.69, 0.705],
      [0.699, 0.756],
      [0.702, 0.773]
    ]
  }[kind];
  const ring = new THREE.LatheGeometry(
    shoulder.map(([r, dy]) => new THREE.Vector2(r, dy)),
    18
  );
  p.stamp(ring, accent, [x, y, z], [h, h, h]);
  ring.dispose();
  if (handles)
    for (const s of [-1, 1])
      p.stamp(
        p.shapes.hoop,
        color,
        [x + s * h * 0.296, y + h * 0.677, z],
        [h * 0.165, h * 0.186, h * 0.18],
        [0, 0, -s * 0.22]
      );
}

function table(p, x, z, w, d, top) {
  for (const s of [-1, 1])
    for (const t of [-1, 1]) p.box(x + s * (w / 2 - 0.09), top / 2, z + t * (d / 2 - 0.07), 0.1, top, 0.1, C.wood);
  for (const s of [-1, 1]) {
    p.box(x, top - 0.135, z + s * (d / 2 - 0.06), w - 0.11, 0.14, 0.075, C.brown);
    p.box(x, 0.22, z + s * (d / 2 - 0.065), w - 0.13, 0.065, 0.07, C.honey);
  }
  for (let i = 0; i < 4; i++)
    p.box(x, top - 0.039, z + ((i - 1.5) * d) / 4, w, 0.078, d / 4 - 0.006, woods[(i + 1) % 4]);
  p.occupy(x, top / 2, z, w, top, d);
}

function shelves(p, x, z, w, variant, side) {
  for (const s of [-1, 1]) p.box(x + s * (w / 2 - 0.04), 1.13, z - 0.11, 0.085, 2.26, 0.095, C.wood);
  p.occupy(x, 1.11, z, w, 2.22, 0.4);
  const palette = variant === 'store' ? [C.russet, C.clay, C.wood] : [C.sea, C.clay, C.green];
  for (let row = 0; row < 3; row++) {
    const top = 0.48 + row * 0.648;
    p.box(x, top - 0.035, z, w, 0.07, 0.41, woods[(row + 1) % 4]);
    for (const s of [-1, 1])
      p.beam(
        [x + s * (w / 2 - 0.09), top - 0.2, z - 0.13],
        [x + s * (w / 2 - 0.09), top - 0.055, z + 0.135],
        0.05,
        0.052,
        C.brown
      );
    for (let i = 0; i < 3; i++) {
      const n = (i + row + (side < 0 ? 1 : 0)) % 3,
        kind = ['jug', 'crock', 'bowl'][n],
        dx = (i - 1) * w * 0.293;
      const h = (n === 2 ? 0.2 : n === 0 ? 0.37 : 0.3) * (1 + ((i + row) % 2) * 0.09);
      pot(p, x + dx, top, z + 0.015, h, kind, palette[(i + row) % 3], C.slip, n === 0);
    }
  }
}

function routeBoard(p) {
  p.box(0, 1.91, -1.744, 2.2, 1.16, 0.078, C.brown);
  p.box(0, 1.91, -1.698, 2.1, 1.065, 0.024, C.paper);
  // Chalk terraces, fields and a creek outline the two ends of the runner's route.
  flatMark(
    p,
    [
      [-1.01, 1.52],
      [-0.65, 1.48],
      [-0.43, 1.6],
      [-0.57, 1.75],
      [-0.91, 1.76]
    ],
    -1.682,
    0xc9c295
  );
  flatMark(
    p,
    [
      [0.24, 2.15],
      [0.55, 2.0],
      [0.96, 2.13],
      [0.99, 2.33],
      [0.51, 2.32]
    ],
    -1.682,
    0xc2b68b
  );
  for (let n = 0; n < 3; n++) {
    let d = n * 0.052;
    line(
      p,
      [
        [-0.99, 2.24 - d],
        [-0.77, 2.17 - d],
        [-0.59, 2.21 - d],
        [-0.38, 2.13 - d],
        [-0.19, 2.11 - d]
      ],
      0.013,
      -1.677,
      0xb09e79
    );
    line(
      p,
      [
        [0.2, 1.57 + d],
        [0.38, 1.52 + d],
        [0.63, 1.54 + d],
        [0.77, 1.6 + d],
        [0.99, 1.6 + d]
      ],
      0.012,
      -1.677,
      0xbb9f75
    );
  }
  line(
    p,
    [
      [-0.96, 1.81],
      [-0.73, 1.76],
      [-0.56, 1.83],
      [-0.34, 1.82],
      [-0.12, 1.93],
      [0.09, 1.94],
      [0.29, 2.03],
      [0.63, 2.07],
      [1, 2.2]
    ],
    0.026,
    -1.672,
    0x74918a
  );
  const road = [
    [-0.72, 1.61],
    [-0.55, 1.68],
    [-0.3, 1.68],
    [-0.16, 1.79],
    [0.06, 1.81],
    [0.19, 1.94],
    [0.39, 1.95],
    [0.54, 2.09],
    [0.78, 2.13]
  ];
  line(p, road, 0.057, -1.667, C.paper);
  line(p, road, 0.026, -1.661, C.russet);
  const disc = (x, y, r, depth, color) => p.drum(x, y, depth, r, 0.009, r, color, [PI / 2, 0, 0]);
  for (const [x, y] of [road[0], road.at(-1)]) {
    disc(x, y, 0.068, -1.653, C.deep);
    disc(x, y, 0.034, -1.647, C.gold);
  }
  p.box(-0.42, 2.3, -1.67, 1.09, 0.162, 0.025, C.deep);
  lettering(p, 'CHALK RUN', -0.42, 2.251, -1.65, 0.02, C.slip);
  lettering(p, 'POTTERY', -0.69, 1.45, -1.66, 0.015, C.ink);
  lettering(p, 'HOLLOW', 0.64, 2.268, -1.66, 0.015, C.ink);
  // The map repeats the silhouettes seen along the walk, including the two kiln stacks.
  for (const [x, h] of [
    [-0.92, 0.1],
    [-0.85, 0.14]
  ]) {
    flatMark(
      p,
      [
        [x, 1.57],
        [x + 0.045, 1.57],
        [x + 0.038, 1.57 + h],
        [x + 0.008, 1.57 + h]
      ],
      -1.655,
      C.russet
    );
    stripe(p, [x - 0.004, 1.57 + h], [x + 0.049, 1.57 + h], 0.013, -1.65, C.ink);
  }
  line(
    p,
    [
      [0.86, 2.1],
      [0.895, 2.228],
      [0.93, 2.1]
    ],
    0.015,
    -1.654,
    C.ink
  );
  flatMark(
    p,
    [
      [0.895, 2.19],
      [0.925, 2.225],
      [0.895, 2.252],
      [0.865, 2.225]
    ],
    -1.65,
    C.gold
  );
  for (let i = 0; i < 4; i++) {
    const x = 0.42 + i * 0.115;
    stripe(p, [x, 1.443], [x + 0.115, 1.443], 0.014, -1.664, i % 2 ? C.wood : C.ink);
    stripe(p, [x, 1.427], [x, 1.463], 0.009, -1.664, C.ink);
  }
  for (const x of [-1.02, 1.02]) for (const y of [1.414, 2.41]) disc(x, y, 0.022, -1.674, C.iron);
}

function toolRail(p, x, y, z) {
  p.box(x, y, z, 0.75, 0.076, 0.07, C.wood);
  for (let i = 0; i < 4; i++) {
    const dx = x + (i - 1.5) * 0.162,
      h = 0.24 + (i % 3) * 0.058;
    p.box(dx, y - h / 2, z + 0.056, 0.035, h, 0.04, C.honey);
    if (i % 2 === 0) p.stamp(p.shapes.hoop, C.iron, [dx, y - h, z + 0.061], [0.045, 0.066, 0.055]);
    else p.box(dx, y - h, z + 0.06, 0.081, 0.085, 0.025, C.iron, 0, 0, (i - 2) * 0.12);
  }
}

function crate(p, x, y, z, w, h, d) {
  p.box(x, y + h / 2, z, w - 0.045, h - 0.028, d - 0.045, C.brown);
  for (let i = 0; i < 3; i++)
    for (const s of [-1, 1]) {
      p.box(x, y + ((i + 0.5) * h) / 3, z + s * (d / 2 - 0.018), w, h / 3 - 0.012, 0.04, woods[(i + (s + 1)) % 4]);
      p.box(x + s * (w / 2 - 0.018), y + ((i + 0.5) * h) / 3, z, 0.042, h / 3 - 0.012, d, woods[(i + 1) % 4]);
    }
  for (const s of [-1, 1]) p.box(x + s * (w / 2 - 0.06), y + h / 2, z + d / 2, 0.06, h, 0.035, C.honey);
  p.beam(
    [x - w / 2 + 0.085, y + 0.045, z + d / 2 + 0.016],
    [x + w / 2 - 0.085, y + h - 0.045, z + d / 2 + 0.016],
    0.053,
    0.038,
    C.wood
  );
  p.occupy(x, y + h / 2, z, w, h, d);
}

function room(p, variant) {
  for (const s of [-1, 1]) shelves(p, s * 2.06, -1.55, 1.14, variant, s);
  if (variant === 'dispatch') {
    routeBoard(p);
    table(p, 0, -1.43, 2.17, 0.68, 0.95);
    p.box(-0.71, 1.001, -1.48, 0.34, 0.1, 0.23, C.green);
    p.box(-0.71, 1.059, -1.48, 0.37, 0.031, 0.255, C.deep);
    p.drum(-0.71, 1.086, -1.48, 0.04, 0.024, 0.04, C.gold);
    pot(p, 0.79, 0.95, -1.52, 0.186, 'crock', C.sea, C.slip);
    for (let i = 0; i < 3; i++)
      p.box(0.79 + (i - 1) * 0.024, 1.146, -1.52, 0.018, 0.17, 0.018, i === 1 ? C.paper : C.wood, 0, 0, (i - 1) * 0.17);
    // A wood rule and stop sit along the front edge, leaving the center clear for the route card.
    p.box(-0.54, 0.955, -1.135, 0.65, 0.008, 0.043, C.honey);
    for (let i = 0; i <= 12; i++) p.box(-0.84 + i * 0.05, 0.961, -1.143, 0.004, 0.004, i % 3 ? 0.014 : 0.027, C.dark);
    p.box(0, 0.76, -1.064, 0.86, 0.165, 0.028, C.wood);
    p.box(0, 0.77, -1.04, 0.19, 0.03, 0.04, C.iron);
  } else if (variant === 'workshop') {
    table(p, 0.54, -1.46, 1.45, 0.63, 0.89);
    toolRail(p, 0.42, 1.83, -1.73);
    for (let i = 0; i < 5; i++)
      pot(p, 0.08 + i * 0.2, 0.89, -1.48, 0.15 + (i % 2) * 0.09, 'bowl', i % 2 ? C.clay : C.russet, C.slip);
    // A kick wheel has a low flywheel, spindle, head and a wet pot at working height.
    p.drum(-0.79, 0.16, -1.2, 0.38, 0.13, 0.38, C.brown);
    p.drum(-0.79, 0.45, -1.2, 0.1, 0.58, 0.1, C.iron);
    p.drum(-0.79, 0.75, -1.2, 0.32, 0.075, 0.32, C.stone);
    pot(p, -0.79, 0.79, -1.2, 0.41, 'crock', C.russet, C.clay);
    p.occupy(-0.79, 0.6, -1.2, 0.78, 1.2, 0.78);
    for (let i = 0; i < 3; i++) {
      const a = (i * PI * 2) / 3;
      p.beam(
        [-1.43 + Math.cos(a) * 0.18, 0.045, -0.91 + Math.sin(a) * 0.18],
        [-1.43 + Math.cos(a) * 0.11, 0.45, -0.91 + Math.sin(a) * 0.11],
        0.055,
        0.055,
        C.wood
      );
    }
    p.drum(-1.43, 0.46, -0.91, 0.206, 0.07, 0.206, C.honey);
    p.occupy(-1.43, 0.25, -0.91, 0.42, 0.5, 0.42);
  } else {
    crate(p, -0.67, 0, -1.43, 0.89, 0.44, 0.64);
    crate(p, -0.64, 0.44, -1.48, 0.7, 0.38, 0.5);
    crate(p, 0.41, 0, -1.41, 1.02, 0.57, 0.6);
    pot(p, 0.25, 0.57, -1.44, 0.46, 'jug', C.green, C.slip, true);
    pot(p, 0.62, 0.57, -1.4, 0.37, 'jug', C.clay, C.slip, true);
    p.box(0, 1.7, -1.738, 1.41, 0.44, 0.071, C.brown);
    p.box(0, 1.7, -1.69, 1.33, 0.36, 0.031, C.deep);
    lettering(p, 'STORES', 0, 1.611, -1.668, 0.037, C.slip);
  }
}

function frontage(p, variant) {
  const dispatch = variant === 'dispatch',
    workshop = variant === 'workshop';
  const color = dispatch ? C.deep : workshop ? C.russet : C.green;
  const sign = dispatch ? 'DISPATCH' : workshop ? 'POTTERY' : 'STORES';
  p.box(0, 3.07, 2.066, 1.74, 0.4, 0.105, C.brown);
  p.box(0, 3.07, 2.126, 1.64, 0.319, 0.03, color);
  lettering(p, sign, 0, 2.986, 2.149, 0.034, C.slip);
  for (const x of [-0.786, 0.786]) p.drum(x, 3.07, 2.15, 0.024, 0.022, 0.024, C.gold, [PI / 2, 0, 0]);
  // The ochre survey diamond, kiln flame and hoist distinguish the three gables at a distance.
  if (dispatch) {
    // A bell on a wrought bracket can be rung from beside the arch.
    p.box(-1.24, 2.2, 2.1, 0.061, 0.36, 0.074, C.iron);
    p.box(-1.24, 2.34, 2.27, 0.055, 0.048, 0.41, C.iron);
    p.beam([-1.24, 2.11, 2.13], [-1.24, 2.32, 2.41], 0.033, 0.038, C.iron);
    const bell = new THREE.LatheGeometry(
      [
        [0.106, 0],
        [0.115, 0.025],
        [0.079, 0.05],
        [0.06, 0.132],
        [0.031, 0.153],
        [0, 0.157]
      ].map(([r, y]) => new THREE.Vector2(r, y)),
      16
    );
    p.stamp(bell, C.gold, [-1.24, 2.15, 2.425]);
    bell.dispose();
    p.drum(-1.24, 2.142, 2.425, 0.024, 0.054, 0.024, C.iron);
    p.occupy(-1.24, 2.25, 2.25, 0.24, 0.36, 0.47);
    const y = 3.58;
    flatMark(
      p,
      [
        [0, y - 0.245],
        [0.19, y],
        [0, y + 0.245],
        [-0.19, y]
      ],
      2.018,
      C.wood
    );
    flatMark(
      p,
      [
        [0, y - 0.181],
        [0.136, y],
        [0, y + 0.181],
        [-0.136, y]
      ],
      2.025,
      C.gold
    );
    line(
      p,
      [
        [-0.057, y - 0.081],
        [0, y + 0.066],
        [0.059, y - 0.081]
      ],
      0.025,
      2.03,
      C.deep
    );
  } else if (workshop) {
    p.drum(0, 3.59, 2.02, 0.225, 0.045, 0.225, C.russet, [PI / 2, 0, 0]);
    // A drying ledge carries firing samples on the sunny side of the shop.
    p.box(1.98, 0.84, 2.16, 1.19, 0.062, 0.31, C.wood);
    for (const x of [1.53, 2.43]) p.beam([x, 0.59, 2.03], [x, 0.82, 2.25], 0.057, 0.06, C.honey);
    for (let i = 0; i < 4; i++) pot(p, 1.55 + i * 0.28, 0.871, 2.17, 0.18, 'bowl', i % 2 ? C.clay : C.sea, C.slip);
    p.occupy(1.98, 0.85, 2.17, 1.22, 0.49, 0.32);
    flatMark(
      p,
      [
        [-0.1, 3.51],
        [0.01, 3.43],
        [0.1, 3.54],
        [0.03, 3.73],
        [0.0, 3.62],
        [-0.045, 3.69]
      ],
      2.047,
      C.gold
    );
  } else {
    crate(p, -1.94, 0, 2.225, 0.89, 0.44, 0.54);
    pot(p, -2.09, 0.44, 2.23, 0.38, 'jug', C.green, C.slip, true);
    pot(p, -1.77, 0.44, 2.23, 0.29, 'crock', C.russet, C.slip);
    p.occupy(-1.94, 0.63, 2.23, 0.75, 0.38, 0.42);
    p.box(0, 3.57, 2.06, 0.63, 0.54, 0.1, C.brown);
    for (let i = 0; i < 5; i++) p.box((i - 2) * 0.115, 3.57, 2.125, 0.108, 0.48, 0.036, i % 2 ? C.green : C.sea);
    p.box(0, 3.84, 2.23, 0.095, 0.1, 0.63, C.wood);
    p.drum(0, 3.77, 2.48, 0.083, 0.066, 0.083, C.iron, [0, 0, PI / 2]);
    p.box(0.035, 3.58, 2.48, 0.018, 0.33, 0.018, C.honey);
  }
  const s = workshop ? -1 : 1,
    x = s * 1.36,
    z = 2.23;
  const ware = dispatch ? C.sea : workshop ? C.russet : C.wood;
  pot(p, x, 0, z, 0.68, 'crock', ware, C.slip, true);
  pot(p, x + s * 0.44, 0, z + 0.12, 0.49, 'jug', C.clay, C.slip, true);
  p.occupy(x + s * 0.18, 0.34, z + 0.05, 1.0, 0.68, 0.7);
}

function chimney(p, variant) {
  const workshop = variant === 'workshop',
    x = workshop ? -1.46 : 1.76,
    z = workshop ? -0.38 : -1.14;
  if (variant === 'store') return;
  const w = workshop ? 0.68 : 0.37,
    d = workshop ? 0.65 : 0.38,
    bottom = RIDGE - Math.abs(x) * SLOPE - 0.29;
  const top = workshop ? 5.12 : 4.27,
    height = top - bottom;
  p.box(x, (bottom + top) / 2, z, w, height, d, workshop ? C.russet : C.plaster);
  if (workshop)
    for (let row = 0; row < 6; row++) {
      const cy = top - 0.13 - row * 0.2;
      p.box(x, cy, z, w + 0.013, 0.019, d + 0.013, C.buff);
      for (const s of [-1, 1])
        p.box(x + s * (row % 2 ? 0.16 : 0.02), cy - 0.09, z + (s * d) / 2, 0.018, 0.16, 0.018, C.buff);
    }
  p.box(x, top - 0.06, z, w + 0.1, 0.11, d + 0.1, C.wood);
  const flues = workshop ? 2 : 1;
  for (let i = 0; i < flues; i++) {
    const dx = x + (i - (flues - 1) / 2) * 0.31,
      h = workshop ? 0.31 - i * 0.08 : 0.23,
      r = workshop ? 0.127 : 0.105;
    p.drum(dx, top + h / 2, z, r, h, r, C.clay);
    p.drum(dx, top + h - 0.015, z, r + 0.025, 0.067, r + 0.025, C.russet);
    p.drum(dx, top + h + 0.019, z, r * 0.81, 0.008, r * 0.81, C.dark);
  }
  p.occupy(x, (bottom + top) / 2, z, w + 0.1, height, d + 0.1);
}

export function createBuildingKit() {
  const primitives = shapes(),
    parts = new Map(),
    tile = pantile(),
    layout = tileLayout();
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0 });
  material.name = 'Limewash, fired clay and oiled timber';
  const tileMeshes = new Set();
  let disposed = false;

  function loadPart(name, build) {
    if (!parts.has(name)) {
      const source = new Part(primitives);
      build(source);
      parts.set(name, source.finish(name));
    }
    return parts.get(name);
  }
  function makeBuilding(variant) {
    if (disposed) throw new Error('This pottery kit has been disposed.');
    if (!['dispatch', 'workshop', 'store'].includes(variant))
      throw new RangeError('Unknown pottery building: ' + variant);
    const root = new THREE.Group(),
      roof = new THREE.Group(),
      colliders = [];
    root.name = 'Pottery ' + variant;
    roof.name = 'Removable roof';
    root.add(roof);

    function mount(name, recipe, parent = root, x = 0, z = 0, yaw = 0) {
      const { geometry, boxes } = loadPart(name, recipe),
        mesh = new THREE.Mesh(geometry, material);
      mesh.name = name;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.position.set(x, 0, z);
      mesh.rotation.y = yaw;
      mesh.updateMatrix();
      parent.add(mesh);
      for (const bounds of boxes) {
        const box = new THREE.Box3(new THREE.Vector3(...bounds.min), new THREE.Vector3(...bounds.max));
        box.applyMatrix4(mesh.matrix);
        colliders.push({ min: box.min.toArray(), max: box.max.toArray() });
      }
    }
    mount('Flagstone floor', floor);
    mount('Arch and windows', front, root, 0, 1.9);
    mount('Rear gable and rack', rear, root, 0, -1.9, PI);
    mount('Shuttered side bay', sideWall, root, -2.9, 0, -PI / 2);
    mount('Shuttered side bay', sideWall, root, 2.9, 0, PI / 2);
    mount(variant + ' fittings', (p) => room(p, variant));
    mount(variant + ' street sign and pots', (p) => frontage(p, variant));
    mount('Roof boards, ties and ridge', roofTimber, roof);
    if (variant !== 'store') mount(variant + ' flues', (p) => chimney(p, variant), roof);
    const field = new THREE.InstancedMesh(tile, material, layout.length);
    field.name = 'Overlapping pantiles';
    field.castShadow = true;
    field.receiveShadow = true;
    for (const [i, stamp] of layout.entries()) {
      field.setMatrixAt(i, stamp.matrix);
      field.setColorAt(i, stamp.color);
    }
    field.instanceMatrix.needsUpdate = true;
    field.instanceColor.needsUpdate = true;
    field.computeBoundingBox();
    field.computeBoundingSphere();
    roof.add(field);
    tileMeshes.add(field);
    const anchors = { door: [0, 0, 2], inside: [0, 0, 0], outside: [0, 0, 2.65] };
    if (variant === 'dispatch') anchors.pickup = [0, 0.96, -1.34];
    return { root, roof, anchors, colliders };
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    for (const mesh of tileMeshes) mesh.dispose();
    for (const part of parts.values()) part.geometry.dispose();
    for (const shape of [primitives.box, primitives.drum, primitives.hoop, ...Object.values(primitives.pots)])
      shape.dispose();
    tile.dispose();
    material.dispose();
    tileMeshes.clear();
    parts.clear();
  }
  return { makeBuilding, dispose };
}
