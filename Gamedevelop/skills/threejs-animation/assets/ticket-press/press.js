import * as THREE from 'three';

export const timing = Object.freeze({ contact: 0.44, release: 0.56, duration: 1.08 });

const tileTop = 1.00;
const travel = 0.22;
const gearRadius = 0.132;
const restAngle = 1.91;
const keys = [0, 0.12, 0.24, 0.36, timing.contact, timing.release, 0.70, 0.88, 1, timing.duration];
const strokes = [0, 0.04, 0.34, 0.84, 1, 1, 0.72, 0.20, 0.03, 0];

function makeClip() {
  const height = strokes.map(fraction => tileTop + travel * (1 - fraction));
  const angle = strokes.map(fraction => restAngle - travel * fraction / gearRadius);
  return new THREE.AnimationClip('Stamp', timing.duration, [
    new THREE.NumberKeyframeTrack('Ram.position[y]', keys, height),
    new THREE.NumberKeyframeTrack('Lever.rotation[z]', keys, angle),
  ]);
}

export function createPressKit() {
  const box = new THREE.BoxGeometry();
  const cylinder = new THREE.CylinderGeometry(0.5, 0.5, 1, 24);
  const knob = new THREE.SphereGeometry(0.5, 16, 10);
  const palette = {
    iron: 0x275852, edge: 0x143c3b, brass: 0xc3954d, steel: 0x99a8a3,
    wood: 0xb67e4e, darkWood: 0x83543b, clay: 0xb85c3f,
  };
  const materials = Object.fromEntries(Object.entries(palette).map(([name, color]) =>
    [name, new THREE.MeshStandardMaterial({ color, roughness: 0.76 })]));
  const clip = makeClip();
  let instances = 0;
  let released = false;

  function mesh(parent, name, geometry, finish, position, dimensions) {
    const part = new THREE.Mesh(geometry, materials[finish]);
    part.name = name;
    part.position.fromArray(position);
    part.scale.fromArray(dimensions);
    part.castShadow = true;
    part.receiveShadow = true;
    parent.add(part);
    return part;
  }

  function createPress() {
    if (released) throw new Error('The press kit has been disposed');
    const root = new THREE.Group();
    root.name = 'TicketPress';
    const fixed = (name, finish, p, d) => mesh(root, name, box, finish, p, d);

    for (const x of [-0.47, 0.47]) {
      for (const z of [-0.25, 0.25]) {
        fixed('BenchLeg', 'darkWood', [x, 0.375, z], [0.11, 0.75, 0.10]);
      }
      fixed('EndRail', 'wood', [x, 0.55, 0], [0.09, 0.10, 0.57]);
    }
    fixed('Stretcher', 'darkWood', [0, 0.25, 0], [1.00, 0.065, 0.075]);
    fixed('BenchFront', 'darkWood', [0, 0.705, 0.26], [1.02, 0.12, 0.075]);
    fixed('BenchTop', 'wood', [0, 0.77, 0], [1.16, 0.10, 0.71]);

    fixed('PressFoot', 'edge', [-0.07, 0.855, -0.015], [0.76, 0.07, 0.49]);
    fixed('Bed', 'iron', [-0.06, 0.915, -0.02], [0.65, 0.05, 0.38]);
    fixed('Platen', 'steel', [0.055, 0.9525, 0.012], [0.40, 0.025, 0.31]);
    fixed('ClayTile', 'clay', [0.055, tileTop - 0.0175, 0.012], [0.35, 0.035, 0.26]);
    fixed('BackStandard', 'iron', [-0.30, 1.18, -0.12], [0.18, 0.56, 0.22]);
    const brace = fixed('FrameBrace', 'edge', [-0.20, 1.36, -0.13], [0.25, 0.09, 0.16]);
    brace.rotation.z = 0.52;
    fixed('Bridge', 'iron', [-0.105, 1.50, -0.09], [0.55, 0.15, 0.20]);
    fixed('Guide', 'iron', [0.055, 1.49, 0.012], [0.18, 0.12, 0.19]);
    fixed('Bearing', 'edge', [-0.115, 1.48, 0.035], [0.18, 0.19, 0.16]);

    const ram = new THREE.Group();
    ram.name = 'Ram';
    ram.position.set(0.055, tileTop + travel, 0.012);
    root.add(ram);
    mesh(ram, 'StampFace', box, 'brass', [0, 0.018, 0], [0.245, 0.036, 0.17]);
    mesh(ram, 'Jaw', box, 'edge', [0, 0.055, 0], [0.28, 0.044, 0.20]);
    mesh(ram, 'Rack', box, 'steel', [0, 0.34, 0], [0.073, 0.54, 0.08]);
    const toothPitch = 2 * Math.PI * gearRadius / 16;
    for (let i = 0; i < 10; i++) {
      mesh(ram, 'RackTooth', box, 'brass', [-0.041, 0.095 + i * toothPitch, 0.036],
        [0.014, 0.019, 0.06]);
    }

    const lever = new THREE.Group();
    lever.name = 'Lever';
    lever.position.set(-0.115, 1.48, 0.035);
    lever.rotation.z = restAngle;
    root.add(lever);
    const axle = (name, finish, z, diameter, depth) => {
      const wheel = mesh(lever, name, cylinder, finish, [0, 0, z], [diameter, depth, diameter]);
      wheel.rotation.x = Math.PI / 2;
    };
    axle('Pinion', 'brass', 0.037, 2 * gearRadius, 0.055);
    for (let i = 0; i < 16; i++) {
      const angle = i * Math.PI / 8;
      const tooth = mesh(lever, 'PinionTooth', box, 'brass',
        [gearRadius * Math.cos(angle), gearRadius * Math.sin(angle), 0.037],
        [0.022, 0.032, 0.051]);
      tooth.rotation.z = angle;
    }
    axle('Hub', 'edge', 0.086, 0.115, 0.078);
    mesh(lever, 'Arm', box, 'iron', [0.25, 0, 0.12], [0.50, 0.045, 0.042]);
    mesh(lever, 'Ferrule', box, 'brass', [0.44, 0, 0.12], [0.045, 0.055, 0.055]);
    mesh(lever, 'Grip', knob, 'darkWood', [0.535, 0, 0.12], [0.18, 0.085, 0.085]);
    axle('AxleCap', 'brass', 0.152, 0.07, 0.018);

    const mixer = new THREE.AnimationMixer(root);
    const action = mixer.clipAction(clip).setLoop(THREE.LoopOnce, 1);
    action.clampWhenFinished = true;
    let elapsed = 0;
    let running = false;
    let removed = false;
    instances++;
    return {
      root,
      start() {
        if (running || removed) return false;
        elapsed = 0;
        running = true;
        action.reset().play();
        mixer.update(0);
        return true;
      },
      update(seconds) {
        if (!Number.isFinite(seconds) || seconds < 0) throw new RangeError('Expected finite nonnegative seconds');
        if (!running) return [];
        const previous = elapsed;
        elapsed = Math.min(timing.duration, previous + seconds);
        mixer.update(elapsed - previous);
        const events = [];
        if (previous < timing.contact && elapsed >= timing.contact) events.push('contact');
        if (elapsed >= timing.duration) {
          running = false;
          events.push('ready');
        }
        return events;
      },
      dispose() {
        if (removed) return;
        running = false;
        removed = true;
        mixer.stopAllAction();
        mixer.uncacheRoot(root);
        root.removeFromParent();
        instances--;
      },
    };
  }

  function dispose() {
    if (released) return;
    if (instances) throw new Error('Remove live presses before disposing their shared resources');
    released = true;
    for (const geometry of [box, cylinder, knob]) geometry.dispose();
    for (const material of Object.values(materials)) material.dispose();
  }
  return { createPress, dispose };
}

// A unit box's points at y = ±0.5 are the actual rendered face centres.
// Convert both through the full hierarchy into the consumer's placement frame.
export function measurePose(root) {
  function face(name, side) {
    const part = root.getObjectByName(name);
    return root.worldToLocal(part.localToWorld(new THREE.Vector3(0, side * 0.5, 0)));
  }
  const separation = face('StampFace', -1).sub(face('ClayTile', 1));
  return {
    gapM: separation.y,
    offsetM: Math.hypot(separation.x, separation.z),
    leverDeg: THREE.MathUtils.radToDeg(root.getObjectByName('Lever').rotation.z),
  };
}
