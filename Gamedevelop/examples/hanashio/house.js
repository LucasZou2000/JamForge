import * as THREE from 'three';

// All coordinates are in metres. +Z faces the veranda and +X is the moon-window gable.
const C = {
  foundation: 0x797d77, plaster: 0xf6e5bc, gable: 0xf8ebcf,
  timber: 0x644735, shadowWood: 0x513c32, cedar: 0xac744a, beam: 0x845737,
  cedarLight: 0xd09b67, bamboo: 0xcfad73, brass: 0xc49b58,
  roofShade: 0x30545a, roof: 0x427176, tileRims: 0x528487,
  ricePaper: 0xffdf99, coral: 0xd96653, ivory: 0xffedd0, ink: 0x345350,
};

function masonry() {
  const buffers = new Map();
  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const drum = new THREE.CylinderGeometry(1, 1, 1, 12, 1);
  const roundWindow = new THREE.CylinderGeometry(1, 1, 1, 48, 1);
  const ball = new THREE.SphereGeometry(1, 14, 8);
  const transform = new THREE.Object3D();
  const p = new THREE.Vector3(), n = new THREE.Vector3(), normalMatrix = new THREE.Matrix3();
  const tint = new THREE.Color();
  const up = new THREE.Vector3(0, 1, 0);

  function batch(glow) {
    if (!buffers.has(glow)) buffers.set(glow, { pos: [], norm: [], rgb: [], index: [] });
    return buffers.get(glow);
  }

  function add(geometry, xyz, scale, orientation, hex, glow = false) {
    const data = batch(glow);
    transform.position.fromArray(xyz);
    transform.scale.fromArray(scale);
    if (orientation.isQuaternion) transform.quaternion.copy(orientation);
    else transform.rotation.set(...orientation);
    transform.updateMatrix();
    normalMatrix.getNormalMatrix(transform.matrix);
    tint.setHex(hex);
    const position = geometry.getAttribute('position'), normal = geometry.getAttribute('normal');
    const offset = data.pos.length / 3;
    for (let i = 0; i < position.count; i++) {
      p.fromBufferAttribute(position, i).applyMatrix4(transform.matrix);
      n.fromBufferAttribute(normal, i).applyNormalMatrix(normalMatrix);
      data.pos.push(p.x, p.y, p.z);
      data.norm.push(n.x, n.y, n.z);
      data.rgb.push(tint.r, tint.g, tint.b);
    }
    if (geometry.index) {
      for (const i of geometry.index.array) data.index.push(offset + i);
    } else {
      for (let i = 0; i < position.count; i++) data.index.push(offset + i);
    }
  }

  const zero = [0, 0, 0];
  function box(x, y, z, w, h, d, color, rot = zero, glow = false) {
    add(unitBox, [x, y, z], [w, h, d], rot, color, glow);
  }
  function sphere(x, y, z, w, h, d, color, rot = zero, glow = false) {
    add(ball, [x, y, z], [w, h, d], rot, color, glow);
  }
  function rod(a, b, radius, color, square = false) {
    const start = new THREE.Vector3(...a), end = new THREE.Vector3(...b);
    const length = start.distanceTo(end), center = start.clone().lerp(end, 0.5);
    const q = new THREE.Quaternion().setFromUnitVectors(up, end.sub(start).normalize());
    const tube = radius > .45 ? roundWindow : drum;
    add(square ? unitBox : tube, center.toArray(), [radius, length, radius], q, color);
  }
  function sheet(a, b, c, d, color) {
    const data = batch(false), start = data.pos.length / 3;
    // Cross the diagonals to average both triangle normals on the shallow tile pans.
    p.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]);
    n.set(d[0] - b[0], d[1] - b[1], d[2] - b[2]);
    p.cross(n).normalize();
    tint.setHex(color);
    for (const vertex of [a, b, c, d]) {
      data.pos.push(...vertex);
      data.norm.push(p.x, p.y, p.z);
      data.rgb.push(tint.r, tint.g, tint.b);
    }
    data.index.push(start, start + 1, start + 2, start, start + 2, start + 3);
  }
  function finish() {
    const group = new THREE.Group();
    group.name = 'Hanashio tea house';
    for (const [glow, data] of buffers) {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(data.pos, 3));
      geometry.setAttribute('normal', new THREE.Float32BufferAttribute(data.norm, 3));
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(data.rgb, 3));
      geometry.setIndex(data.index);
      geometry.computeBoundingSphere();
      const material = glow
        ? new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })
        : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.89, side: THREE.DoubleSide });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.name = glow ? 'Lit washi and lamp silk' : 'Tiled roof, cedar joinery and tea shop';
      mesh.castShadow = !glow;
      mesh.receiveShadow = !glow;
      group.add(mesh);
    }
    unitBox.dispose(); drum.dispose(); roundWindow.dispose(); ball.dispose();
    return group;
  }
  return { box, sphere, rod, sheet, finish };
}

function shelter(b) {
  const { box, sheet, rod, sphere } = b;
  const half = 3.17, depth = 2.45;
  const tileColors = [0x58898a, 0x527f82, 0x5a8989, 0x548487, 0x608e8e, 0x518184];
  function y(x, t) {
    const upturn = 0.16 * Math.pow(Math.abs(x) / half, 4);
    return 2.47 + 1.67 * Math.pow(Math.max(0, 1 - t), 1.55) + upturn * (0.25 + 0.75 * t);
  }
  function point(x, t, face, lift = 0) {
    return [x, y(x, t) + lift, face * t * depth];
  }
  for (const face of [-1, 1]) {
    const rows = 7, columns = 22;
    for (let row = 0; row < rows; row++) {
      const t0 = row / rows;
      const t1 = Math.min(1.012, (row + 1) / rows + 0.014);
      for (let i = 0; i < columns; i++) {
        const x0 = -half + (i * 2 * half) / columns;
        const x1 = x0 + (2 * half) / columns;
        const shade = tileColors[(i * 7 + row * 13 + Math.floor(i / 4)) % tileColors.length];
        // A shallow pan with a raised bead at its left joins the next tile without a gap.
        const profile = [[0, .035], [.12, .054], [.24, .023], [.63, .002], [1, .022]];
        for (let k = 1; k < profile.length; k++) {
          const [u, a] = profile[k - 1], [v, c] = profile[k];
          const l = x0 + u * (x1 - x0), r = x0 + v * (x1 - x0);
          const q0 = point(l, t0, face, a), q1 = point(l, t1, face, a + .023);
          const q2 = point(r, t1, face, c + .023), q3 = point(r, t0, face, c);
          if (face === 1) sheet(q0, q1, q2, q3, shade);
          else sheet(q3, q2, q1, q0, shade);
          sheet(q1, [l, q1[1] - .033, q1[2]], [r, q2[1] - .033, q2[2]], q2, C.roofShade);
        }
        if (row === rows - 1) {
          const tileX = x0 + .035, lip = y(tileX, 1);
          rod([tileX, lip + .002, face * 2.443], [tileX, lip + .002, face * 2.53], .077, C.tileRims);
          rod([tileX, lip + .002, face * 2.522], [tileX, lip + .002, face * 2.54], .043, C.roofShade);
        }
      }
    }
    for (let i = 0; i < 12; i++) {
      const l = -half + i * 2 * half / 12, r = l + 2 * half / 12;
      const l0 = point(l, 1, face, -.115), r0 = point(r, 1, face, -.115);
      sheet(point(l, 1, face), l0, r0, point(r, 1, face), C.beam);
      sheet(l0, point(l, .67, face, -.11), point(r, .67, face, -.11), r0, C.cedar);
    }
    for (let i = -11; i <= 11; i++) {
      const x = i * .26;
      rod(point(x, .66, face, -.117), point(x, .985, face, -.138), .097, C.timber, true);
    }
    for (const side of [-1, 1]) {
      const x = side * half;
      for (let k = 0; k < rows; k++) {
        const a = k / rows, c = (k + 1) / rows;
        sheet(point(x, a, face, .035), point(x, c, face, .035),
          point(x, c, face, -.09), point(x, a, face, -.09), C.cedarLight);
        rod(point(x, a, face, .043), point(x, c, face, .043), .045, C.roofShade);
      }
    }
  }

  // The ends roll up slightly at the ridge and keep a distinct profile against the sky.
  box(0, 4.135, 0, 6.4, .125, .22, C.timber);
  for (let i = 0; i < 21; i++) {
    const x = -3.23 + i * .306, height = 4.208 + .047 * (Math.abs(x) / half) ** 3;
    rod([x, height, 0], [x + .317, height, 0], .113, i % 3 ? C.roofShade : C.tileRims);
    rod([x, height, 0], [x + .035, height, 0], .12, C.tileRims);
  }
  for (const side of [-1, 1]) {
    sphere(side * 3.2, 4.29, 0, .114, .145, .108, C.roofShade);
    const x = side * 2.68;
    for (const face of [-1, 1]) {
      for (let k = 0; k < 7; k++) {
        const a = k / 10, c = (k + 1) / 10;
        sheet(point(x, a, face, -.09), [x, 2.32, face * depth * a],
          [x, 2.32, face * depth * c], point(x, c, face, -.09), C.gable);
        rod(point(x + side * .022, a, face, -.13), point(x + side * .022, c, face, -.13), .082, C.beam, true);
      }
    }
    box(x, 2.62, 0, .14, .11, 3.65, C.beam);
    box(x, 3.27, 0, .15, 1.38, .12, C.timber);
    for (const z of [-.78, .78]) box(x, 2.91, z, .14, .64, .095, C.beam);
  }
}

function lantern(b, x, y, z) {
  b.rod([x, 2.43, z], [x, y + .3, z], .014, C.ink);
  b.sphere(x, y, z, .19, .285, .19, 0xffc77c, [0, 0, 0], true);
  for (const t of [-.76, -.4, 0, .4, .76]) {
    const r = Math.sqrt(1 - t * t) * .202;
    b.rod([x, y + .28 * t, z], [x, y + .28 * t + .012, z], r, 0xc78e5b);
  }
  for (const sign of [-1, 1]) {
    b.rod([x, y + sign * .258, z], [x, y + sign * .298, z], .096, C.timber);
  }
  b.rod([x, y - .3, z], [x, y - .40, z], .017, C.coral);
}

function curtains(b, center) {
  const z = 1.94, across = .445;
  b.rod([center - .77, 2.19, z], [center + .77, 2.19, z], .029, C.bamboo);
  for (let i = -1; i <= 1; i++) {
    const cx = center + i * .462, top = 2.165, hem = 1.58 + .045 * (i + 1);
    for (let j = 0; j < 7; j++) {
      const a = j / 7, c = (j + 1) / 7;
      const wave = u => .04 * Math.sin(Math.PI * u) + .013 * Math.sin(3 * Math.PI * u);
      const pos = (u, h, fold) => [cx + (u - .5) * across, h + fold * .017 * Math.cos(u * Math.PI), z + fold * wave(u)];
      const shade = [0xc45b51, 0xce6657, 0xd26b58][i + 1];
      b.sheet(pos(a, top, .18), pos(a, hem, 1), pos(c, hem, 1), pos(c, top, .18), shade);
      b.sheet(pos(a, hem + .049, 1.02), pos(a, hem + .034, 1.02), pos(c, hem + .034, 1.02), pos(c, hem + .049, 1.02), C.ivory);
    }
    // Plum-blossom crest: five flat petals and one small warm centre.
    const yy = 1.847 + i * .045;
    for (let k = 0; k < 5; k++) {
      const a = k * Math.PI * 2 / 5;
      b.sphere(cx + .063 * Math.sin(a), yy + .063 * Math.cos(a), z + .055,
        .043, .068, .008, C.ivory, [0, 0, -a]);
    }
    b.sphere(cx, yy, z + .066, .031, .03, .009, C.brass);
  }
}

function teaTray(b, x, y, z) {
  b.box(x, y, z, .72, .038, .38, C.timber);
  b.sphere(x - .14, y + .134, z, .121, .108, .105, 0x486c61);
  b.sphere(x - .14, y + .219, z, .074, .026, .063, C.ink);
  b.sphere(x - .14, y + .251, z, .026, .027, .026, C.ink);
  b.rod([x - .234, y + .15, z], [x - .321, y + .215, z], .035, 0x486c61);
  const prev = [x - .241, y + .19, z], next = [0, 0, 0];
  for (let i = 1; i <= 8; i++) {
    const a = Math.PI - i * Math.PI / 8;
    next[0] = x - .14 + .102 * Math.cos(a);
    next[1] = y + .191 + .108 * Math.sin(a);
    next[2] = z;
    b.rod(prev, next, .014, C.timber);
    prev.splice(0, 3, ...next);
  }
  for (const side of [-1, 1]) {
    const zc = z + .089 * side;
    b.rod([x + .187, y + .021, zc], [x + .187, y + .098, zc], .047, C.ivory);
    b.rod([x + .187, y + .097, zc], [x + .187, y + .10, zc], .036, 0x967248);
  }
}

function serviceAlcove(b) {
  const { box, rod, sphere } = b;
  // The eye-level view sees three distinct planes: the split cloth at 1.94 m,
  // the vessels at 1.33 m and the hanging picture against a rear partition at 0.34 m.
  box(.02, 1.44, .23, 3.28, 1.90, .085, 0xd3ac7f);
  box(-.99, 1.45, .69, .075, 1.90, .90, 0xa7805f);
  box(.0, .64, .305, 3.25, .26, .067, 0xa27154);
  for (const x of [-.91, .47, 1.62]) box(x, 1.42, .307, .052, 1.88, .065, C.beam);

  // Linen scroll, sun over a pair of reed leaves. The image is original relief work.
  box(-.28, 1.235, .333, .43, .79, .027, 0x82968c);
  box(-.28, 1.235, .354, .35, .645, .023, 0xf2e3bc);
  rod([-.53, .835, .358], [-.03, .835, .358], .027, C.timber);
  sphere(-.32, 1.39, .373, .063, .063, .009, 0xd58468);
  rod([-.37, .981, .374], [-.19, 1.22, .374], .012, 0x586e64);
  sphere(-.345, 1.107, .375, .031, .093, .011, 0x659085, [0, 0, -.64]);
  sphere(-.233, 1.109, .38, .029, .08, .011, 0x527b75, [0, 0, -.91]);

  // The counter has an open footwell so the ceramics don't read as paint on a partition.
  box(.25, .84, 1.26, 1.96, .105, .50, C.cedarLight);
  box(.25, .75, 1.385, 1.90, .13, .12, C.beam);
  for (const x of [-.59, 1.09]) box(x, .64, 1.19, .094, .35, .28, C.timber);
  function canister(x, z, w, h, color) {
    const mid = .893 + .45 * h;
    sphere(x, mid, z, w, h * .50, w * .92, color);
    rod([x, .895, z], [x, mid, z], w * .76, color);
    rod([x, mid + h * .26, z], [x, mid + h * .44, z], w * .67, color);
    rod([x, mid + h * .44, z], [x, mid + h * .51, z], w * .73, C.brass);
    sphere(x, mid + h * .54, z, w * .23, h * .055, w * .23, C.timber);
  }
  canister(-.19, 1.29, .168, .37, 0x68a8a2);
  canister(.205, 1.35, .132, .29, 0xf5e6ca);
  rod([.205, .994, 1.35], [.205, 1.012, 1.35], .135, 0x6b99a1);
  sphere(.66, 1.005, 1.25, .093, .126, .087, 0x516e79);
  rod([.66, 1.05, 1.25], [.654, 1.145, 1.25], .046, 0x516e79);
  rod([.655, 1.11, 1.25], [.73, 1.374, 1.24], .012, C.timber);
  rod([.69, 1.22, 1.25], [.59, 1.307, 1.25], .009, C.timber);
  sphere(.738, 1.355, 1.24, .053, .027, .023, 0xa0a978, [0, 0, .60]);
  sphere(.596, 1.31, 1.25, .037, .033, .03, 0xe89b86);
}

function facade(b) {
  const { box, rod, sphere } = b;
  box(0, .17, 0, 5.32, .34, 3.46, C.foundation);
  box(0, .40, 0, 5.48, .18, 3.65, C.timber);
  box(0, 1.43, -1.65, 5.34, 1.91, .13, C.plaster);
  for (const side of [-1, 1]) {
    const x = side * 2.62;
    box(x, 1.43, 0, .13, 1.91, 3.42, C.plaster);
    for (const z of [-1.65, -.92, .89, 1.65]) box(x, 1.43, z, .17, 1.96, .104, C.timber);
    box(x, .69, 0, .17, .36, 3.4, C.cedar);
    box(x, 2.3, 0, .2, .18, 3.57, C.timber);
    // A round lattice moon window faces the side path.
    rod([x, 1.50, -.03], [x + side * .105, 1.50, -.03], .676, C.timber);
    rod([x + side * .106, 1.50, -.03], [x + side * .115, 1.50, -.03], .601, C.ricePaper);
    for (let j = -2; j <= 2; j++) {
      const off = j * .19, extent = 2 * Math.sqrt(.596 ** 2 - off ** 2);
      box(x + side * .122, 1.50, -.03 + off, .023, extent, .023, C.beam);
      box(x + side * .125, 1.50 + off, -.03, .023, .023, extent, C.beam);
    }
  }

  for (let i = 0; i < 24; i++) {
    const x = (i - 11.5) * .254;
    box(x, .333, 2.00, .249, .107, 1.65, [0xc68e5e, 0xc19062, 0xc9996b, 0xc38d5c][i % 4]);
  }
  box(0, .247, 2.80, 6.13, .103, .112, C.beam);
  for (const x of [-2.77, 0, 2.77]) box(x, .12, 2.67, .22, .24, .22, C.timber);
  box(.80, .085, 3.13, 1.57, .17, .34, C.cedar);
  box(.80, .163, 2.94, 1.57, .21, .34, C.cedarLight);

  box(0, .469, 0, 5.33, .043, 3.39, C.cedar);
  serviceAlcove(b);
  for (const [x, w] of [[-1.47, 2.28], [1.97, .99]]) {
    box(x, 1.38, 1.70, w, 1.77, .095, C.timber);
    box(x, 1.42, 1.758, w - .095, 1.55, .025, C.ricePaper);
    box(x, .755, 1.786, w - .09, .277, .028, C.cedar);
    for (let k = 0; k <= Math.round(w / .35); k++) {
      const nx = x - w * .472 + k * (w * .944 / Math.round(w / .35));
      box(nx, 1.47, 1.784, .022, 1.46, .034, C.beam);
    }
    for (let j = 0; j < 4; j++) box(x, 1.00 + j * .333, 1.79, w - .07, .028, .039, C.beam);
    box(x, 2.16, 1.79, w + .026, .104, .082, C.timber);
  }
  for (const x of [-2.63, -.30, 1.47, 2.63]) box(x, 1.43, 1.74, .139, 1.95, .139, C.timber);
  box(0, 2.28, 1.72, 5.49, .205, .19, C.timber);
  box(0, 2.42, 1.71, 5.51, .09, .256, C.cedarLight);
  box(0, 2.29, -1.69, 5.49, .19, .18, C.timber);

  curtains(b, .60);
  lantern(b, -2.52, 1.81, 2.07);
  lantern(b, 1.67, 1.81, 2.07);
  // A tea setting and bench leave the entry and its stair clear.
  box(-1.53, .694, 2.22, 1.48, .078, .475, C.cedarLight);
  for (const x of [-2.06, -.99]) box(x, .524, 2.22, .093, .273, .34, C.beam);
  teaTray(b, -1.61, .754, 2.22);
  box(-1.09, .751, 2.26, .35, .035, .29, 0x87a293);
  for (const x of [-2.90, -2.16, 2.13, 2.90]) box(x, .71, 2.66, .104, .71, .104, C.beam);
  for (const x of [-2.53, 2.51]) {
    box(x, 1.035, 2.66, .82, .076, .109, C.cedarLight);
    box(x, .799, 2.66, .79, .045, .057, C.beam);
  }
}

export function createHouse() {
  const builder = masonry();
  facade(builder);
  shelter(builder);
  return builder.finish();
}
