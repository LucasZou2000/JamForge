import { execFileSync } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const archive = process.argv[2];
if (!archive) throw new Error('Pass the path to rapier3d-compat-0.21.0.tgz.');
const scratch = await mkdtemp(join(tmpdir(), 'jamforge-step-'));

function traverse(RAPIER, height, autostep, requestedY) {
  const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
  world.timestep = 1 / 60;

  function fixedBox(x, y, halfWidth, halfHeight) {
    const base = world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(x, y, 0));
    world.createCollider(RAPIER.ColliderDesc.cuboid(halfWidth, halfHeight, 2), base);
  }

  try {
    fixedBox(0, -0.1, 6, 0.1);
    fixedBox(2, height / 2, 2, height / 2);
    const actor = world.createRigidBody(
      RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(-1.2, 0.76, 0)
    );
    const capsule = world.createCollider(RAPIER.ColliderDesc.capsule(0.5, 0.25), actor);
    const controller = world.createCharacterController(0.01);
    if (autostep) controller.enableAutostep(0.36, 0.2, false);
    controller.enableSnapToGround(0.15);
    world.step();

    for (let frame = 0; frame < 90; frame++) {
      controller.computeColliderMovement(capsule, { x: 0.04, y: requestedY, z: 0 });
      const allowed = controller.computedMovement();
      const current = actor.translation();
      actor.setNextKinematicTranslation({
        x: current.x + allowed.x,
        y: current.y + allowed.y,
        z: current.z + allowed.z
      });
      world.step();
    }

    const { x, y } = actor.translation();
    return { height, autostep, requestedY, finalX: +x.toFixed(4), footY: +(y - 0.75).toFixed(4) };
  } finally {
    world.free();
  }
}

try {
  const bundle = execFileSync('tar', ['-xOzf', resolve(archive), 'package/dist/rapier.mjs'], {
    maxBuffer: 16 * 1024 * 1024
  });
  const module = join(scratch, 'rapier.mjs');
  await writeFile(module, bundle);
  const { default: RAPIER } = await import(pathToFileURL(module));
  await RAPIER.init();
  const cases = [
    [0.32, false, -0.005],
    [0.32, true, -0.005],
    [0.48, true, -0.005],
    [0.32, true, -0.04]
  ];
  console.log(JSON.stringify(cases.map(args => traverse(RAPIER, ...args)), null, 2));
} finally {
  await rm(scratch, { recursive: true, force: true });
}
