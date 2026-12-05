import { Group } from 'three';

// Each lot is [variant, worldX, worldZ, yaw]. The ensemble is rooted at its dispatch threshold lot.
// Resolve terrain and occupied transforms once for this static placement; rebuild them for a different site.
export function createSettlement(kit, lots, heightAt) {
  const origin = lots.find(([variant]) => variant === 'dispatch');
  if (!origin) throw new Error('A dispatch lot supplies the settlement datum');
  const root = new Group();
  root.name = 'Potters yard';
  root.position.set(origin[1], heightAt(origin[1], origin[2]), origin[2]);
  const buildings = lots.map(([variant, x, z, yaw]) => {
    const building = kit.makeBuilding(variant);
    building.root.position.set(x - root.position.x, heightAt(x, z) - root.position.y, z - root.position.z);
    building.root.rotation.y = yaw;
    root.add(building.root);
    return { ...building, variant, x, z, yaw };
  });
  root.updateMatrixWorld(true);
  for (const building of buildings) building.inverse = building.root.matrixWorld.clone().invert();
  return { root, buildings, dispatch: buildings.find((b) => b.variant === 'dispatch') };
}
