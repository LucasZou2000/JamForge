import * as T from 'three';
export function createBlockKit() {
  const cube = new T.BoxGeometry();
  function makeBuilding(variant) {
    const root = new T.Group(),
      colliders = [];
    function box(x, y, z, w, h, d, color) {
      const o = new T.Mesh(cube, new T.MeshStandardMaterial({ color }));
      o.scale.set(w, h, d);
      o.position.set(x, y, z);
      root.add(o);
      colliders.push({ min: [x - w / 2, y - h / 2, z - d / 2], max: [x + w / 2, y + h / 2, z + d / 2] });
      return o;
    }
    for (const side of [-1, 1]) {
      box(side * 2.94, 1.4, 0, 0.12, 2.8, 4, 0xe6d6ae);
      box(side * 1.87, 1.4, 1.95, 2.24, 2.8, 0.1, 0xe6d6ae);
    }
    box(0, 1.4, -1.95, 6, 2.8, 0.1, 0xe6d6ae);
    const roof = box(0, 3, 0, 6.4, 0.4, 4.4, variant === 'dispatch' ? 0xa94f35 : 0xb97349);
    return { root, roof, colliders, anchors: { door: [0, 0, 2], pickup: [0, 1.07, -1.34] } };
  }
  return { makeBuilding };
}
