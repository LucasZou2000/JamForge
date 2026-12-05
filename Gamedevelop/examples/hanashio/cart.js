import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const cedar = 0xa56442, endgrain = 0xc48d56, timber = 0x613f36;
const indigo = 0x24595d, bronze = 0x4b4842, brass = 0xd2a363;
const rice = 0xffeac9, matcha = 0x9cb168, sakura = 0xe9919c;
const vector = ([x, y, z]) => new THREE.Vector3(x, y, z);

// A parked dango yatai. The service side is +Z and the tow handles point right.
export function createCart() {
  const cart = new THREE.Group();
  cart.name = 'Hana-mochi sweets cart';
  const solids = [], cloth = [], glaze = [];

  function add(geometry, color, batch = solids) {
    const flat = geometry.index ? geometry.toNonIndexed() : geometry;
    if (geometry !== flat) geometry.dispose();
    flat.deleteAttribute('uv');
    const count = flat.getAttribute('position').count;
    const colors = new Float32Array(count * 3);
    const tint = new THREE.Color(color);
    for (let i = 0; i < count; i++) tint.toArray(colors, i * 3);
    flat.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    batch.push(flat);
  }

  function box(center, size, color) {
    add(new THREE.BoxGeometry(...size).translate(...center), color);
  }

  function pole(start, end, r1, r2, color, sides = 10, batch = solids) {
    const from = vector(start), to = vector(end);
    const axis = to.clone().sub(from);
    const geo = new THREE.CylinderGeometry(r2, r1, axis.length(), sides);
    geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.normalize()));
    add(geo.translate(...from.lerp(to, 0.5).toArray()), color, batch);
  }

  function oval(center, radii, color, batch = glaze) {
    add(new THREE.SphereGeometry(1, 16, 10).scale(...radii).translate(...center), color, batch);
  }

  function surface(points, indices, color) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    add(geo, color, cloth);
  }

  // The iron tire and the stepped felloe share a flat tread where they meet the lawn.
  function wheel(z) {
    const cx = -0.31, cy = 0.285;
    function rim(profile, color) {
      const points = profile.map(([r, depth]) => new THREE.Vector2(r, depth));
      const geo = new THREE.LatheGeometry(points, 32).rotateX(Math.PI / 2);
      add(geo.translate(cx, cy, z), color);
    }
    rim([[0.277, -0.027], [0.285, -0.021], [0.285, 0.021], [0.277, 0.027]], bronze);
    rim([[0.278, 0.025], [0.251, 0.028], [0.245, 0.019], [0.245, -0.019],
         [0.251, -0.028], [0.278, -0.025]], cedar);
    for (let k = 0; k < 9; k++) {
      const a = k * 2 * Math.PI / 9 + 0.12;
      const along = r => [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z];
      pole(along(0.045), along(0.253), 0.016, 0.011, endgrain, 6);
    }
    pole([cx, cy, z - 0.047], [cx, cy, z + 0.047], 0.054, 0.054, timber);
    for (const sign of [-1, 1]) {
      pole([cx, cy, z + 0.046 * sign], [cx, cy, z + 0.057 * sign], 0.032, 0.022, brass);
    }
  }

  wheel(-0.287);
  wheel(0.298);
  pole([-0.31, 0.285, -0.32], [-0.31, 0.285, 0.32], 0.026, 0.026, bronze);
  for (const z of [-0.204, 0.204]) {
    box([-0.31, 0.35, z], [0.091, 0.14, 0.083], timber);
    box([-0.061, 0.427, z], [0.99, 0.065, 0.064], timber);
    pole([0.355, 0.438, z], [0.315, 0.019, z], 0.025, 0.025, cedar, 8);
    pole([0.315, 0.055, z], [0.313, 0.004, z], 0.027, 0.028, bronze, 8);
    pole([0.349, 0.516, z], [0.780, 0.649, z * 1.13], 0.025, 0.022, endgrain, 10);
    pole([0.692, 0.622, z * 1.10], [0.799, 0.654, z * 1.14], 0.025, 0.023, timber);
  }
  box([-0.08, 0.583, 0], [1.00, 0.27, 0.451], cedar);
  const boards = [0xb27b54, 0xb67f57, 0xad7451, 0xb78459, 0xb07954];
  for (let i = 0; i < 5; i++) {
    for (const z of [-0.23, 0.23]) box([-0.476 + i * 0.197, 0.591, z], [0.189, 0.239, 0.015], boards[i]);
  }
  for (const x of [-0.579, 0.418]) {
    for (const z of [-0.227, 0.227]) box([x, 0.589, z], [0.046, 0.284, 0.046], timber);
  }
  // Shallow sliding cabinet doors on the vendor's side.
  for (const [x, shade] of [[-0.318, 0xa87250], [0.155, 0xb78154]]) {
    box([x, 0.586, -0.247], [0.447, 0.214, 0.019], shade);
    for (const y of [0.495, 0.677]) box([x, y, -0.26], [0.444, 0.015, 0.008], endgrain);
    oval([x + 0.143, 0.608, -0.259], [0.013, 0.027, 0.004], timber, solids);
  }
  box([-0.074, 0.741, 0], [1.165, 0.056, 0.613], timber);
  for (let i = 0; i < 3; i++) box([-0.075, 0.777, (i - 1) * 0.20], [1.17, 0.028, 0.197], 0xc99868);

  // Two indigo skirts leave the big wheel exposed. A resist-dyed diagonal skewer
  // is repeated on the right panel at a scale readable from the path.
  for (const [x, width, drop] of [[0.046, 0.205, 0.181], [0.273, 0.228, 0.209]]) {
    const left = x - width / 2, right = x + width / 2;
    const y = 0.746 - drop;
    surface([[left, 0.746, 0.284], [right, 0.746, 0.284], [right - 0.004, y + 0.013, 0.299],
      [x + 0.012, y, 0.310], [left + 0.004, y + 0.005, 0.297]], [0, 4, 3, 0, 3, 1, 1, 3, 2], indigo);
    surface([[left + 0.012, y + 0.022, 0.299], [x + 0.012, y + 0.017, 0.310], [right - 0.012, y + 0.030, 0.300],
      [left + 0.012, y + 0.029, 0.299], [x + 0.012, y + 0.024, 0.310], [right - 0.012, y + 0.037, 0.300]],
    [0, 1, 3, 1, 4, 3, 1, 2, 4, 2, 5, 4], 0x8da99c);
  }
  pole([0.226, 0.599, 0.312], [0.309, 0.702, 0.301], 0.005, 0.005, rice, 6);
  for (let i = 0; i < 3; i++) oval([0.253 + 0.022 * i, 0.635 + 0.028 * i, 0.305], [0.018, 0.018, 0.005], rice);
  box([0.15, 0.743, 0.295], [0.46, 0.025, 0.026], cedar);

  // A tilted, elliptical bangasa. Each paper bay is taut on the bamboo spine and
  // sags between spines. The broad indigo border follows that paper fold.
  const cx = -0.165, peak = 1.801, cz = -0.043, bays = 18;
  const top = [cx, peak, cz], foot = [0.005, 0.659, -0.184];
  pole(foot, top, 0.018, 0.013, endgrain, 12);
  pole([0.002, 0.667, -0.181], [-0.019, 0.817, -0.162], 0.024, 0.024, bronze);
  function umbrella(a, r, fold) {
    return [cx + Math.cos(a) * 0.627 * r, peak - 0.095 * r - 0.119 * r * r
      + 0.046 * Math.cos(a) * r - fold * (0.006 * r + 0.013 * r * r),
    cz + Math.sin(a) * 0.410 * r];
  }
  const bands = [0.035, 0.22, 0.67, 0.72, 0.93, 0.956, 1];
  const paper = [0xe3c187, 0xeacb96, 0xefcf97, 0xe6c58e];
  for (let i = 0; i < bays; i++) {
    const a = i * 2 * Math.PI / bays, b = (i + 1) * 2 * Math.PI / bays;
    const bandColors = [paper[i % paper.length], paper[i % paper.length], 0x93ab94,
      i % 3 === 0 ? 0x387574 : 0x31696b, 0xc2c2a3, 0x28585a];
    for (let k = 0; k < bands.length - 1; k++) {
      const lo = bands[k], hi = bands[k + 1];
      const points = [umbrella(a, lo, 0), umbrella((a + b) / 2, lo, 1), umbrella(b, lo, 0),
        umbrella(a, hi, 0), umbrella((a + b) / 2, hi, 1), umbrella(b, hi, 0)];
      surface(points, [0, 1, 4, 0, 4, 3, 1, 2, 5, 1, 5, 4], bandColors[k]);
    }
    const rib = r => { const point = umbrella(a, r, 0); point[1] -= 0.007; return point; };
    pole(rib(0.025), rib(0.60), 0.0055, 0.004, endgrain, 5);
    pole(rib(0.60), rib(1.014), 0.004, 0.005, endgrain, 5);
    if (i % 2 === 0) pole([-0.134, 1.601, -0.068], rib(0.55), 0.0048, 0.0055, cedar, 6);
  }
  pole([cx, peak - 0.011, cz], [cx, peak + 0.016, cz], 0.034, 0.018, bronze);
  oval([cx, peak + 0.019, cz], [0.017, 0.011, 0.017], brass);

  // A folded washi lantern hangs off the left rib, balanced by the shop's dango finial.
  const lx = -0.637, lz = 0.049;
  pole([lx, 1.613, lz], [lx, 1.472, lz], 0.005, 0.005, timber, 6);
  const folds = [[0.020, 1.202], [0.053, 1.216]];
  for (let i = 0; i <= 10; i++) {
    const y = 1.231 + 0.019 * i;
    const r = 0.058 + 0.023 * Math.sin(Math.PI * i / 10);
    folds.push([r, y], [r + 0.004, y + 0.006]);
  }
  folds.push([0.050, 1.442], [0.025, 1.448]);
  add(new THREE.LatheGeometry(folds.map(([r, y]) => new THREE.Vector2(r, y)), 20).translate(lx, 0, lz), 0xea9b79);
  // The five-petal plum print wraps around the curved paper, so it also reads from behind.
  function printPoint(theta, y) {
    const i = folds.findIndex(([, height]) => height >= y);
    const [r0, y0] = folds[i - 1], [r1, y1] = folds[i];
    const r = THREE.MathUtils.lerp(r0, r1, (y - y0) / (y1 - y0)) + 0.0012;
    return [lx + Math.sin(theta) * r, y, lz + Math.cos(theta) * r];
  }
  for (let face = 0; face < 3; face++) {
    for (let petal = 0; petal < 5; petal++) {
      const a = petal * 2 * Math.PI / 5;
      const points = [[0.005, 0], [0.019, -0.010], [0.030, -0.008], [0.033, 0.001],
        [0.029, 0.009], [0.018, 0.010]].map(([v, u]) => {
        const horizontal = Math.sin(a) * v + Math.cos(a) * u;
        const vertical = Math.cos(a) * v - Math.sin(a) * u;
        return printPoint(face * 2 * Math.PI / 3 + horizontal / 0.083, 1.334 + vertical);
      });
      surface(points, [0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5], 0xffe4ba);
    }
  }
  pole([lx, 1.196, lz], [lx, 1.216, lz], 0.036, 0.054, timber, 16);
  pole([lx, 1.439, lz], [lx, 1.462, lz], 0.055, 0.034, timber, 16);
  pole([lx, 1.196, lz], [lx - 0.006, 1.147, lz], 0.006, 0.004, cedar, 7);
  pole([lx - 0.006, 1.155, lz], [lx - 0.011, 1.127, lz], 0.004, 0.011, 0xac7053, 7);
  const skewerBase = [0.346, 0.804, -0.137], skewerTop = [0.597, 1.548, -0.096];
  pole(skewerBase, skewerTop, 0.013, 0.009, endgrain, 10);
  pole([0.35, 0.789, -0.14], [0.35, 0.885, -0.14], 0.049, 0.033, indigo);
  for (const [i, tint] of [matcha, rice, sakura].entries()) {
    const location = vector(skewerBase).lerp(vector(skewerTop), 0.49 + i * 0.174);
    oval(location.toArray(), [0.078, 0.070, 0.073], tint);
  }

  // Lacquer tray lined with a bamboo leaf. Three servings show their bare handles.
  box([-0.253, 0.810, 0.084], [0.524, 0.033, 0.278], 0x653d37);
  for (const z of [-0.059, 0.226]) box([-0.253, 0.830, z], [0.544, 0.034, 0.015], 0x8e4d42);
  for (const x of [-0.517, 0.011]) box([x, 0.830, 0.083], [0.014, 0.034, 0.280], 0x8e4d42);
  oval([-0.260, 0.831, 0.080], [0.237, 0.007, 0.114], 0x71885a);
  for (let i = 0; i < 3; i++) {
    const z = -0.010 + i * 0.086;
    pole([-0.456, 0.855, z], [-0.073 + 0.014 * i, 0.855, z + 0.016], 0.004, 0.004, endgrain, 6);
    for (const [j, tint] of [sakura, rice, matcha].entries()) {
      oval([-0.411 + 0.080 * j + 0.011 * i, 0.865, z + j * 0.004], [0.043, 0.034, 0.040], tint);
    }
  }
  // Nested bamboo steamer and a celadon tea cup.
  const bx = 0.246, bz = 0.097;
  pole([bx, 0.792, bz], [bx, 0.963, bz], 0.120, 0.121, 0xd2a367, 28);
  for (const y of [0.806, 0.872, 0.938]) pole([bx, y, bz], [bx, y + 0.014, bz], 0.124, 0.125, cedar, 28);
  pole([bx, 0.957, bz], [bx, 0.973, bz], 0.127, 0.121, 0xe0b676, 28);
  for (let i = -2; i <= 2; i++) {
    const dx = 0.034 * i, half = Math.sqrt(0.101 ** 2 - dx ** 2);
    pole([bx + dx, 0.975, bz - half], [bx + dx, 0.975, bz + half], 0.003, 0.003, endgrain, 5);
  }
  const handle = new THREE.TorusGeometry(0.026, 0.0055, 6, 12, Math.PI);
  add(handle.translate(bx, 0.976, bz), timber);
  const cup = new THREE.LatheGeometry([[0.020, 0], [0.025, 0.006], [0.046, 0.065], [0.044, 0.069], [0.037, 0.064], [0.026, 0.028]]
    .map(([r, y]) => new THREE.Vector2(r, y)), 16);
  add(cup.translate(-0.258, 0.790, -0.164), 0x80ada1, glaze);
  pole([-0.258, 0.842, -0.164], [-0.258, 0.844, -0.164], 0.035, 0.035, 0x80753e, 16, glaze);

  for (const [parts, name, roughness, side] of [
    [solids, 'Cedar, bamboo and ironwork', 0.88, THREE.FrontSide],
    [cloth, 'Paper parasol and dyed noren', 0.96, THREE.DoubleSide],
    [glaze, 'Ceramics and sweets', 0.54, THREE.FrontSide],
  ]) {
    const mesh = new THREE.Mesh(mergeGeometries(parts), new THREE.MeshStandardMaterial({ vertexColors: true, roughness, side }));
    parts.forEach(g => g.dispose());
    mesh.name = name;
    mesh.castShadow = mesh.receiveShadow = true;
    cart.add(mesh);
  }
  return cart;
}
