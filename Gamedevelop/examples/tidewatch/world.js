import { WorldArt } from './world-art.js';
import { buildGround, heightAt, onLand } from './world-ground.js';
import { buildTown } from './world-town.js';
import { buildMoor } from './world-moor.js';

/** Build the original Tidewatch harbour and moor into a caller-owned, lit Three.js scene. */
export function createWorld(scene, options) {
  const art = new WorldArt(scene, options);
  buildGround(art);
  buildTown(art);
  buildMoor(art);
  art.finish();
  return {
    heightAt,
    canStand(x, z, radius = 0.34) {
      return (
        Number.isFinite(x) &&
        Number.isFinite(z) &&
        Number.isFinite(radius) &&
        radius >= 0 &&
        onLand(x, z, radius) &&
        art.clear(x, z, radius)
      );
    },
    setViewDistance(metres) {
      art.setViewDistance(metres);
    },
    updateView(x, z) {
      return art.updateView(x, z);
    },
    dispose() {
      art.dispose();
    },
  };
}
