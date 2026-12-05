// Rigid scenery is authored in metres, +Y up and local +Z towards a facade's street.
// Every placement writes into a spatial batch. No individual slate, stone or leaf owns a draw call.
import * as THREE from 'three';
import { applySunnyFinish } from './sunny-light.js';

export const TAU = Math.PI * 2;
export const mix = (a, b, t) => a + (b - a) * t;
export const clamp = (x, low = 0, high = 1) => Math.min(high, Math.max(low, x));
export const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export function random(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
export function blend(a, b, t) {
  const r = Math.round(mix((a >> 16) & 255, (b >> 16) & 255, t));
  const g = Math.round(mix((a >> 8) & 255, (b >> 8) & 255, t));
  const blue = Math.round(mix(a & 255, b & 255, t));
  return (r << 16) | (g << 8) | blue;
}
// Vertex colors use the renderer's linear working space. Hex palette channels are sRGB.
const linear = Float32Array.from({ length: 256 }, (_, channel) => new THREE.Color(channel << 16).r);
function addColor(values, hex) {
  values.push(linear[(hex >> 16) & 255], linear[(hex >> 8) & 255], linear[hex & 255]);
}
export const C = {
  masonry: 0xaaa99c,
  warmStone: 0xbeb6a0,
  lightStone: 0xd8cbb0,
  chalk: 0xeadcbc,
  darkStone: 0x727f7b,
  slateStone: 0x87938a,
  seam: 0x65716a,
  beam: 0x544039,
  timber: 0x805b42,
  oak: 0xa77a4c,
  lightWood: 0xc0955d,
  roofShadow: 0x203e44,
  roof: 0x306267,
  patina: 0x54847b,
  roofEdge: 0x76978a,
  burgundy: 0x773d43,
  clay: 0xa85644,
  rust: 0xb66747,
  flax: 0xe4c68c,
  night: 0x293d40,
  blueGlass: 0x548289,
  honey: 0xf0ae47,
  gold: 0xd49a45,
  shine: 0xf6d080,
  cloth: 0x216e70,
  deepCloth: 0x255256,
  copper: 0xad7746,
  iron: 0x434f50,
};
const boxGeo = new THREE.BoxGeometry(1, 1, 1);
const matrix = new THREE.Matrix4(),
  normalMatrix = new THREE.Matrix3();
const vec = new THREE.Vector3(),
  norm = new THREE.Vector3(),
  size = new THREE.Vector3();
const rotation = new THREE.Quaternion(),
  angle = new THREE.Euler(),
  up = new THREE.Vector3(0, 1, 0);
const a3 = new THREE.Vector3(),
  b3 = new THREE.Vector3();

class Batch {
  constructor() {
    this.positions = [];
    this.normals = [];
    this.colors = [];
    this.indices = [];
  }
  face(points, color) {
    const [a, b, c] = points;
    const x1 = b[0] - a[0],
      y1 = b[1] - a[1],
      z1 = b[2] - a[2];
    const x2 = c[0] - a[0],
      y2 = c[1] - a[1],
      z2 = c[2] - a[2];
    const nx = y1 * z2 - z1 * y2,
      ny = z1 * x2 - x1 * z2,
      nz = x1 * y2 - y1 * x2;
    const length = Math.hypot(nx, ny, nz);
    if (length < 1e-7) return;
    const first = this.positions.length / 3;
    for (let i = 0; i < points.length; i++) {
      this.positions.push(...points[i]);
      this.normals.push(nx / length, ny / length, nz / length);
      addColor(this.colors, Array.isArray(color) ? color[i] : color);
    }
    for (let i = 1; i + 1 < points.length; i++) this.indices.push(first, first + i, first + i + 1);
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3));
    // Normals and linear-space colors keep enough precision in signed/unsigned 16-bit attributes.
    g.setAttribute(
      'normal',
      new THREE.Int16BufferAttribute(
        this.normals.map((v) => Math.round(v * 32767)),
        3,
        true,
      ),
    );
    g.setAttribute(
      'color',
      new THREE.Uint16BufferAttribute(
        this.colors.map((v) => Math.round(v * 65535)),
        3,
        true,
      ),
    );
    g.setIndex(this.indices);
    return g;
  }
}
class Part {
  constructor(batch, x, y, z, yaw) {
    this.batch = batch;
    this.x = x;
    this.y = y;
    this.z = z;
    this.yaw = yaw;
    this.cos = Math.cos(yaw);
    this.sin = Math.sin(yaw);
  }
  point(x, y, z) {
    return [this.x + x * this.cos + z * this.sin, this.y + y, this.z + z * this.cos - x * this.sin];
  }
  at(x, y, z, yaw = 0) {
    return new Part(this.batch, ...this.point(x, y, z), this.yaw + yaw);
  }
  face(points, color) {
    this.batch.face(
      points.map((p) => this.point(...p)),
      color,
    );
  }
  stampBox(x, y, z, w, h, d, q, color) {
    matrix.compose(vec.set(x, y, z), q, size.set(w, h, d));
    normalMatrix.getNormalMatrix(matrix);
    const { positions, normals, colors, indices } = this.batch;
    const first = positions.length / 3;
    for (let i = 0; i < boxGeo.attributes.position.count; i++) {
      vec.fromBufferAttribute(boxGeo.attributes.position, i).applyMatrix4(matrix);
      positions.push(...this.point(vec.x, vec.y, vec.z));
      norm.fromBufferAttribute(boxGeo.attributes.normal, i).applyNormalMatrix(normalMatrix);
      normals.push(norm.x * this.cos + norm.z * this.sin, norm.y, norm.z * this.cos - norm.x * this.sin);
      addColor(colors, color);
    }
    for (const index of boxGeo.index.array) indices.push(first + index);
  }
  box(x, y, z, w, h, d, color, rx = 0, ry = 0, rz = 0) {
    this.stampBox(x, y, z, w, h, d, rotation.setFromEuler(angle.set(rx, ry, rz)), color);
  }
  beam(from, to, w, d, color) {
    a3.set(...from);
    b3.set(...to);
    const length = b3.sub(a3).length();
    if (length < 1e-5) return;
    const q = rotation.setFromUnitVectors(up, b3.multiplyScalar(1 / length));
    this.stampBox(
      (from[0] + to[0]) / 2,
      (from[1] + to[1]) / 2,
      (from[2] + to[2]) / 2,
      w,
      length,
      d,
      q,
      color,
    );
  }
  // Each ring is [height, X radius, Z radius, X offset, Z offset]. Colors go bottom to top.
  rings(x, y, z, profile, sides, colors, phase = 0) {
    const circles = profile.map(([h, rx, rz = rx, dx = 0, dz = 0]) => {
      return Array.from({ length: sides }, (_, i) => {
        const a = phase + (TAU * i) / sides;
        return [x + dx + Math.sin(a) * rx, y + h, z + dz + Math.cos(a) * rz];
      });
    });
    for (let j = 1; j < circles.length; j++) {
      for (let i = 0; i < sides; i++) {
        const k = (i + 1) % sides,
          lo = circles[j - 1],
          hi = circles[j];
        const c = Array.isArray(colors) ? colors[Math.min(j - 1, colors.length - 1)] : colors;
        this.face([lo[i], lo[k], hi[k], hi[i]], c);
      }
    }
    const cap = circles.at(-1);
    if (profile.at(-1)[1] > 0.001) {
      const top = Array.isArray(colors) ? colors.at(-1) : colors;
      this.face(cap, top);
    }
  }
}
export const cellSize = 16;
// A small repeating pigment field gives close-range plaster, stone and earth a common grain.
// Dominant-axis projection keeps the scale in metres on floors, walls and roofs.
function surfaceMaterial() {
  const n = 128,
    rng = random(8217),
    data = new Uint8Array(n * n * 4);
  const lattices = [4, 13, 43].map((freq) => ({
    freq,
    values: Float32Array.from({ length: freq * freq }, rng),
  }));
  function noise(layer, x, y) {
    const { freq, values } = layer,
      u = (x * freq) / n,
      v = (y * freq) / n,
      a = Math.floor(u),
      b = Math.floor(v);
    const fx = smooth(0, 1, u - a),
      fy = smooth(0, 1, v - b);
    const at = (i, j) => values[(j % freq) * freq + (i % freq)];
    return mix(mix(at(a, b), at(a + 1, b), fx), mix(at(a, b + 1), at(a + 1, b + 1), fx), fy);
  }
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const field =
        noise(lattices[0], x, y) * 0.37 +
        noise(lattices[1], x, y) * 0.3 +
        noise(lattices[2], x, y) * 0.2 +
        rng() * 0.13;
      const value = Math.round(field * 255),
        i = (y * n + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = value;
      data[i + 3] = 255;
    }
  const pigment = new THREE.DataTexture(data, n, n);
  pigment.wrapS = pigment.wrapT = THREE.RepeatWrapping;
  pigment.magFilter = THREE.LinearFilter;
  pigment.minFilter = THREE.LinearMipmapLinearFilter;
  pigment.generateMipmaps = true;
  pigment.needsUpdate = true;
  const material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.93,
    side: THREE.DoubleSide,
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.tidePigment = { value: pigment };
    const varyings = 'varying vec3 tidePoint; varying vec3 tideNormal;\n';
    shader.vertexShader =
      varyings +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n tidePoint=position; tideNormal=normal;\n #ifdef USE_INSTANCING\n tidePoint=(instanceMatrix*vec4(position,1.)).xyz; tideNormal=mat3(instanceMatrix)*normal;\n #endif\n',
      );
    shader.fragmentShader =
      'uniform sampler2D tidePigment;\n' +
      varyings +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
      vec3 axis=abs(normalize(tideNormal));
      vec2 uv=axis.y>max(axis.x,axis.z)?tidePoint.xz:(axis.x>axis.z?tidePoint.zy:tidePoint.xy);
      float grain=texture2D(tidePigment,uv*.53).r-.50;
      float grainStrength = 1.0-.76*smoothstep(16.,62.,distance(cameraPosition,tidePoint));
      diffuseColor.rgb *= 1.0+vec3(.56,.53,.49)*grain*grainStrength;`,
      );
  };
  material.addEventListener('dispose', () => pigment.dispose());
  return material;
}
function waterMaterial(clock) {
  const material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.54,
    metalness: 0.06,
    side: THREE.DoubleSide,
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.tideSeconds = clock;
    shader.vertexShader =
      'varying vec2 tideSea;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n tideSea=position.xz;',
      );
    shader.fragmentShader =
      'varying vec2 tideSea; uniform float tideSeconds;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
      float crossWave=sin(tideSea.y*1.8+tideSeconds*.71+sin(tideSea.x*.37))*.36;
      float swell=sin(tideSea.x*2.22+tideSea.y*.28+tideSeconds*.72+sin(tideSea.y*.43)*1.15)+crossWave;
      float crest=smoothstep(.93,1.33,swell)*(.6+.4*sin(tideSea.y*.63-tideSeconds*.16));
      float reach=1.-smoothstep(26.,78.,distance(cameraPosition.xz,tideSea));
      diffuseColor.rgb=diffuseColor.rgb*(1.+.071*swell*reach)+vec3(.039,.070,.071)*crest*reach;`,
      );
  };
  return material;
}
// Each repeated plant shares one vertex buffer per detail level. Keep the whole
// population bound fixed while compacting only the visible instance matrices.
class PlantPopulation {
  constructor(root, material, name, placements, factories, fullDetail) {
    this.fullDetail = fullDetail;
    this.positions = placements;
    this.levels = placements.map(() => -1);
    this.matrices = placements.map(([x, y, z, yaw]) => new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z));
    this.meshes = factories.map((make, level) => {
      const batch = new Batch();
      make(new Part(batch, 0, 0, 0, 0));
      const mesh = new THREE.InstancedMesh(batch.geometry(), material, placements.length);
      mesh.name = name + (level === 0 ? ' near' : ' far');
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      this.matrices.forEach((matrix, index) => mesh.setMatrixAt(index, matrix));
      mesh.computeBoundingSphere();
      mesh.count = 0;
      root.add(mesh);
      return mesh;
    });
  }

  update(x, z, range) {
    let changed = false;
    for (let i = 0; i < this.positions.length; i++) {
      const [px, , pz] = this.positions[i];
      const d2 = (px - x) ** 2 + (pz - z) ** 2;
      const boundary = this.levels[i] === 0 ? 24 : 22;
      const level = d2 > (range + 2.5) ** 2 ? -1 : (this.fullDetail || d2 <= boundary ** 2 ? 0 : 1);
      if (this.levels[i] !== level) {
        this.levels[i] = level;
        changed = true;
      }
    }
    if (!changed) return false;
    for (const mesh of this.meshes) mesh.count = 0;
    this.levels.forEach((level, i) => {
      if (level >= 0) {
        const mesh = this.meshes[level];
        mesh.setMatrixAt(mesh.count++, this.matrices[i]);
      }
    });
    for (const mesh of this.meshes) {
      mesh.visible = mesh.count > 0;
      mesh.instanceMatrix.needsUpdate = true;
    }
    return true;
  }

  dispose() {
    for (const mesh of this.meshes) {
      mesh.geometry.dispose();
      mesh.dispose();
    }
  }
}

export class WorldArt {
  constructor(scene, { fullPlants = false } = {}) {
    this.fullPlants = fullPlants;
    this.populations = [];
    this.root = new THREE.Group();
    this.root.name = 'Tidewatch coast';
    scene.add(this.root);
    this.material = applySunnyFinish(surfaceMaterial());
    this.seaClock = { value: 0 };
    this.waterMaterial = waterMaterial(this.seaClock);
    this.cells = new Map();
    this.meshes = [];
    this.obstacles = [];
    this.distance = 100;
    this.viewX = 0;
    this.viewZ = 14;
  }
  part(x, y, z, yaw, category) {
    // Open sea has two triangles per tile. A larger submission still culls whole offshore sectors.
    const span = category === 'Sea' ? cellSize * 3 : cellSize;
    const key = category + ' ' + Math.floor(x / span) + ',' + Math.floor(z / span);
    if (!this.cells.has(key)) this.cells.set(key, { batch: new Batch(), category });
    return new Part(this.cells.get(key).batch, x, y, z, yaw);
  }
  at(x, y, z, yaw = 0) {
    return this.part(x, y, z, yaw, 'Scenery');
  }
  surface(x, y, z, yaw = 0) {
    return this.part(x, y, z, yaw, 'Surface');
  }
  water(x, y, z) {
    return this.part(x, y, z, 0, 'Sea');
  }
  mesh(geometry, name, cast = true, material = this.material) {
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name;
    mesh.receiveShadow = true;
    mesh.castShadow = cast;
    this.root.add(mesh);
    this.meshes.push(mesh);
  }
  plant(name, placements, near, far) {
    this.populations.push(new PlantPopulation(this.root, this.material, name, placements, [near, far], this.fullPlants));
  }
  circle(x, z, r) {
    this.obstacles.push({ x, z, r });
  }
  rect(x, z, w, d, yaw = 0) {
    this.obstacles.push({ x, z, w: w / 2, d: d / 2, c: Math.cos(yaw), s: Math.sin(yaw) });
  }
  clear(x, z, radius) {
    for (const ob of this.obstacles) {
      const dx = x - ob.x,
        dz = z - ob.z;
      if (ob.r !== undefined) {
        if (dx * dx + dz * dz < (radius + ob.r) ** 2) return false;
      } else {
        const u = Math.max(0, Math.abs(dx * ob.c - dz * ob.s) - ob.w);
        const v = Math.max(0, Math.abs(dx * ob.s + dz * ob.c) - ob.d);
        if ((u === 0 && v === 0) || u * u + v * v < radius * radius) return false;
      }
    }
    return true;
  }
  finish() {
    for (const [key, { batch, category }] of this.cells) {
      this.mesh(
        batch.geometry(),
        key,
        category === 'Scenery',
        category === 'Sea' ? this.waterMaterial : this.material,
      );
    }
    this.cells.clear();
    this.updateView(this.viewX, this.viewZ, true);
  }
  updateView(x, z, force = false) {
    this.seaClock.value = performance.now() * 0.001;
    if (!force && (x - this.viewX) ** 2 + (z - this.viewZ) ** 2 < 0.36) return;
    this.viewX = x;
    this.viewZ = z;
    let changed = false;
    for (const population of this.populations) {
      if (population.update(x, z, this.distance)) changed = true;
    }
    for (const mesh of this.meshes) {
      const b = mesh.geometry.boundingBox;
      const dx = Math.max(b.min.x - x, 0, x - b.max.x),
        dz = Math.max(b.min.z - z, 0, z - b.max.z);
      mesh.visible = dx * dx + dz * dz <= this.distance * this.distance;
    }
    return changed;
  }
  setViewDistance(distance) {
    if (!(distance > 0)) return;
    this.distance = distance;
    this.updateView(this.viewX, this.viewZ, true);
  }
  dispose() {
    this.root.removeFromParent();
    for (const population of this.populations) population.dispose();
    for (const mesh of this.meshes) mesh.geometry.dispose();
    this.material.dispose();
    this.waterMaterial.dispose();
    this.meshes.length = 0;
  }
}
