import * as THREE from 'three';

export function blend(from, to, amount) {
  if (amount <= 0) return from;
  if (amount >= 1) return to;
  return [[from, 1 - amount], [to, amount]];
}

// Axes of successive joints are authored in the same metre-space as the sculpt.
export class Armature {
  constructor() {
    this.bones = [];
    this.named = {};
    this.indices = {};
    this.rest = {};
  }

  joint(name, parent, position) {
    const bone = new THREE.Bone();
    bone.name = name;
    const absolute = new THREE.Vector3(...position);
    bone.position.copy(absolute);
    if (parent) {
      bone.position.sub(this.rest[parent]);
      this.named[parent].add(bone);
    }
    this.rest[name] = absolute;
    this.indices[name] = this.bones.length;
    this.named[name] = bone;
    this.bones.push(bone);
    return bone;
  }
}

const ringAngles = 2 * Math.PI;

// All pieces, including rigid buckles, enter one indexed skinned surface.
export class Sculpt {
  constructor(rig) {
    this.rig = rig;
    this.position = [];
    this.color = [];
    this.skinIndex = [];
    this.skinWeight = [];
    this.index = [];
    this.colors = new Map();
  }

  vertex(p, color, binding, tone = 1) {
    if (!this.colors.has(color)) this.colors.set(color, new THREE.Color(color));
    const c = this.colors.get(color);
    const index = this.position.length / 3;
    this.position.push(p.x, p.y, p.z);
    this.color.push(c.r * tone, c.g * tone, c.b * tone);
    const weights = typeof binding === 'function' ? binding(p) : binding;
    if (typeof weights === 'string') {
      this.skinIndex.push(this.rig.indices[weights], 0, 0, 0);
      this.skinWeight.push(1, 0, 0, 0);
    } else {
      for (let slot = 0; slot < 4; slot++) {
        const entry = weights[slot];
        this.skinIndex.push(entry ? this.rig.indices[entry[0]] : 0);
        this.skinWeight.push(entry ? entry[1] : 0);
      }
    }
    return index;
  }

  // The first ring's tangent goes around the starting cap clockwise from outside.
  surface(rings, color, skin) {
    const sides = rings[0].length;
    const rows = rings.map(ring => ring.map(point => this.vertex(point, color, skin)));
    for (let r = 1; r < rows.length; r++) {
      for (let k = 0; k < sides; k++) {
        const next = (k + 1) % sides;
        const a = rows[r - 1][k], b = rows[r][k], c = rows[r][next], d = rows[r - 1][next];
        this.index.push(a, b, d, b, c, d);
      }
    }
    for (const end of [0, rows.length - 1]) {
      const center = rings[end].reduce((sum, p) => sum.add(p), new THREE.Vector3()).divideScalar(sides);
      const hub = this.vertex(center, color, skin);
      for (let k = 0; k < sides; k++) {
        const next = (k + 1) % sides;
        if (end === 0) this.index.push(hub, rows[end][k], rows[end][next]);
        else this.index.push(hub, rows[end][next], rows[end][k]);
      }
    }
  }

  // Each horizontal section is [y, half-width, half-depth, centre x, centre z].
  lathe(sections, color, skin, {sides = 12, shape, phase = 0} = {}) {
    const rings = sections.map(([y, rx, rz, x = 0, z = 0], row) => {
      return Array.from({length: sides}, (_, side) => {
        const angle = phase + ringAngles * side / sides;
        const point = new THREE.Vector3(x + rx * Math.cos(angle), y, z + rz * Math.sin(angle));
        if (shape) shape(point, angle, row);
        return point;
      });
    });
    this.surface(rings, color, skin);
  }

  oval([x, y, z], [rx, ry, rz], color, skin, sides = 10) {
    const profile = [[-.98,.18], [-.76,.65], [-.34,.94], [.16,1], [.65,.78], [.96,.27]];
    this.lathe(profile.map(([dy, radius]) => [y + ry * dy, rx * radius, rz * radius, x, z]), color, skin, {sides});
  }

  // A section normal follows its path. Its two half-widths lie in that plane.
  sweep(sections, color, skin, {sides = 8, across} = {}) {
    const centers = sections.map(([x, y, z]) => new THREE.Vector3(x, y, z));
    const chord = centers.at(-1).clone().sub(centers[0]).normalize();
    const reference = across ? new THREE.Vector3(...across) :
      (Math.abs(chord.x) < .76 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1));
    const rings = sections.map((section, i) => {
      const tangent = centers[Math.min(i + 1, centers.length - 1)].clone()
        .sub(centers[Math.max(0, i - 1)]).normalize();
      const u = reference.clone().addScaledVector(tangent, -reference.dot(tangent)).normalize();
      const v = u.clone().cross(tangent);
      return Array.from({length: sides}, (_, k) => {
        const angle = ringAngles * k / sides;
        return centers[i].clone().addScaledVector(u, section[3] * Math.cos(angle))
          .addScaledVector(v, (section[4] ?? section[3]) * Math.sin(angle));
      });
    });
    this.surface(rings, color, skin);
  }

  // A convex plate with a shallow ridge and a closed, shaded rim.
  plate(corners, outward, relief, color, skin) {
    let rim = corners.map(p => new THREE.Vector3(...p));
    const normal = new THREE.Vector3(...outward).normalize();
    const centre = rim.reduce((sum,p) => sum.add(p), new THREE.Vector3()).divideScalar(rim.length);
    const area = new THREE.Vector3();
    for (let i = 0; i < rim.length; i++) {
      area.add(rim[i].clone().sub(centre).cross(rim[(i + 1) % rim.length].clone().sub(centre)));
    }
    if (area.dot(normal) < 0) rim = rim.reverse();
    const top = this.vertex(centre.clone().addScaledVector(normal, relief), color, skin, 1.07);
    const back = this.vertex(centre.clone().addScaledVector(normal, -.012), color, skin, .65);
    const frontRing = rim.map(p => this.vertex(p, color, skin));
    const backRing = rim.map(p => this.vertex(p.clone().addScaledVector(normal, -.012), color, skin, .74));
    for (let i = 0; i < rim.length; i++) {
      const j = (i + 1) % rim.length;
      this.index.push(top, frontRing[i], frontRing[j], back, backRing[j], backRing[i]);
      this.index.push(frontRing[j], frontRing[i], backRing[i], frontRing[j], backRing[i], backRing[j]);
    }
  }

  bind(name) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.position, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(this.color, 3));
    geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.skinIndex, 4));
    geometry.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.skinWeight, 4));
    geometry.setIndex(this.index);
    geometry.computeVertexNormals();
    const material = new THREE.MeshStandardMaterial({vertexColors: true, roughness: .78, metalness: .06});
    const mesh = new THREE.SkinnedMesh(geometry, material);
    mesh.name = name;
    mesh.add(this.rig.bones[0]);
    mesh.updateMatrixWorld(true);
    mesh.bind(new THREE.Skeleton(this.rig.bones));
    mesh.castShadow = mesh.receiveShadow = true;
    // Include extended arms, staff, tail and the collapsed pose in the culling volume.
    mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .9, 0), 2.6);
    return mesh;
  }
}
