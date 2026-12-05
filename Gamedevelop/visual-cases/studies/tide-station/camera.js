import * as THREE from 'three';

// Fit the corners at their own camera depths. A sphere-only fit leaves too
// much space around wide assets. A height-only fit clips in portrait.
export function framePerspective(camera, bounds, direction, margin = 1.14) {
  if (bounds.isEmpty()) throw new Error('Cannot frame an empty asset');
  const focus = bounds.getCenter(new THREE.Vector3());
  const towardEye = new THREE.Vector3(...direction).normalize();
  const right = new THREE.Vector3().crossVectors(camera.up, towardEye).normalize();
  if (!right.lengthSq()) throw new Error('Use a view direction off the camera up axis');
  const up = new THREE.Vector3().crossVectors(towardEye, right);
  const tanY = Math.tan(THREE.MathUtils.degToRad(camera.getEffectiveFOV()) / 2);
  const tanX = tanY * camera.aspect;
  const corner = new THREE.Vector3();
  const padding = bounds.getSize(new THREE.Vector3()).length() * 0.03;
  let distance = padding;
  for (const x of [bounds.min.x, bounds.max.x]) {
    for (const y of [bounds.min.y, bounds.max.y]) {
      for (const z of [bounds.min.z, bounds.max.z]) {
        corner.set(x, y, z).sub(focus);
        const reach = Math.max(Math.abs(corner.dot(right)) / tanX, Math.abs(corner.dot(up)) / tanY);
        distance = Math.max(distance, corner.dot(towardEye) + Math.max(padding, margin * reach));
      }
    }
  }
  camera.position.copy(focus).addScaledVector(towardEye, distance);
  camera.lookAt(focus);
  return focus;
}
