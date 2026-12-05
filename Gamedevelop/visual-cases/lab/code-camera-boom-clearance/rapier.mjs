// Replay the sphere column with the optional Rapier 0.21.0 compatibility module.
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const modulePath = process.argv[2];
if (!modulePath) throw new Error('Pass the path to the extracted rapier.mjs module');
const { default: RAPIER } = await import(pathToFileURL(resolve(modulePath)));
await RAPIER.init();
if (RAPIER.version() !== '0.21.0') throw new Error(`Expected Rapier 0.21.0, loaded ${RAPIER.version()}`);
const scene = JSON.parse(await readFile(new URL('./obstacles.json', import.meta.url), 'utf8'));
const half = bounds => (bounds[1] - bounds[0]) / 2;
const mid = bounds => (bounds[0] + bounds[1]) / 2;

for (const [name, [x, y, z], expected] of scene.trials) {
  const world = new RAPIER.World({ x: 0, y: 0, z: 0 });
  try {
    world.createCollider(RAPIER.ColliderDesc.cuboid(half(x), half(y), half(z))
      .setTranslation(mid(x), mid(y), mid(z)));
    world.step();
    const hit = world.castShape(
      { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0, w: 1 }, { x: 0, y: 0, z: 1 },
      new RAPIER.Ball(scene.radius_m), 0, scene.boom_m, true
    );
    const distance = hit?.time_of_impact ?? null;
    const reference = expected[3];
    if (distance === null || reference === null) {
      if (distance !== reference) throw new Error(`${name}: hit/miss mismatch`);
    } else if (Math.abs(distance - reference) > 0.002) {
      throw new Error(`${name}: measured ${distance} m, expected ${reference} m within 2 mm`);
    }
    console.log(name, distance === null ? 'miss' : distance.toFixed(6));
  } finally {
    world.free();
  }
}
