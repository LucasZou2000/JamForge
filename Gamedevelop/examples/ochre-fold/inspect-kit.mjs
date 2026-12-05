// Run inside the installed Ochre Fold package. An optional new output directory enables rendered comparisons.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import * as THREE from 'three';
import { createBuildingKit } from './kit.js';

function resources(root) {
  const geometries = new Set(),
    materials = new Set(),
    batches = [];
  let meshCount = 0;
  root.traverse((mesh) => {
    if (!mesh.isMesh) return;
    meshCount++;
    geometries.add(mesh.geometry);
    materials.add(mesh.material);
    if (mesh.isInstancedMesh) batches.push(mesh);
  });
  const geometryBytes = [...geometries].reduce(
    (sum, g) =>
      sum + [...Object.values(g.attributes), g.index].reduce((bytes, a) => bytes + (a?.array.byteLength ?? 0), 0),
    0
  );
  return {
    meshCount,
    geometries: geometries.size,
    materials: materials.size,
    geometryBytes,
    tiles: batches.reduce((sum, b) => sum + b.count, 0),
    instanceBytes: batches.reduce(
      (sum, b) => sum + b.instanceMatrix.array.byteLength + b.instanceColor.array.byteLength,
      0
    ),
    sceneJsonBytes: Buffer.byteLength(JSON.stringify(root.toJSON()))
  };
}

function auditKit() {
  const kit = createBuildingKit(),
    stage = new THREE.Group(),
    variants = ['dispatch', 'workshop', 'store', 'dispatch'];
  const placements = variants.map((kind, i) => {
    const building = kit.makeBuilding(kind);
    building.root.position.set(i * 8, 0, i * 3);
    building.root.rotation.y = i * 0.41;
    stage.add(building.root);
    return building;
  });
  stage.updateMatrixWorld(true);
  const probes = placements.map(({ root, colliders, anchors }) => {
    const ray = (p, d) => {
      const origin = root.localToWorld(new THREE.Vector3(...p));
      const direction = new THREE.Vector3(...d).transformDirection(root.matrixWorld);
      return new THREE.Raycaster(origin, direction).intersectObject(root, true)[0];
    };
    let positions = 0;
    for (let ix = -10; ix <= 10; ix++)
      for (let iz = 0; iz <= 58; iz++) {
        const x = ix * 0.049,
          z = iz * 0.05;
        const blocked = colliders.some(({ min, max }) => {
          if (max[1] <= 0.0001 || min[1] >= 1.8) return false;
          const dx = x - THREE.MathUtils.clamp(x, min[0], max[0]),
            dz = z - THREE.MathUtils.clamp(z, min[2], max[2]);
          return Math.hypot(dx, dz) < 0.3;
        });
        assert.equal(blocked, false, 'Body blocked at ' + [x, z]);
        positions++;
      }
    const width = ray([0, 1, 2.001], [-1, 0, 0]).distance + ray([0, 1, 2.001], [1, 0, 0]).distance;
    const crown = 0.002 + ray([0, 0.002, 2], [0, 1, 0]).distance;
    assert.ok(width > 1.59 && crown > 2.49);
    assert.equal(ray([0, 1.62, 0], [0, 0, 1]), undefined);
    const inside = ray([0, 1.62, 0], [0, 0, -1]);
    assert.ok(inside);
    if (anchors.pickup) {
      const surface = ray(anchors.pickup, [0, -1, 0]);
      assert.ok(Math.abs(surface.distance - 0.01) < 0.0001);
    }
    return { name: root.name, positions, colliders: colliders.length, width, crown, inside: inside.object.name };
  });
  const shared = resources(stage),
    independent = stage.clone(true);
  independent.traverse((mesh) => {
    if (mesh.isMesh) {
      mesh.geometry = mesh.geometry.clone();
      mesh.material = mesh.material.clone();
    }
  });
  const control = resources(independent);
  const allocated = new Set();
  stage.traverse((mesh) => {
    if (mesh.isMesh) {
      allocated.add(mesh.geometry);
      allocated.add(mesh.material);
    }
    if (mesh.isInstancedMesh) allocated.add(mesh);
  });
  let released = 0;
  for (const item of allocated) item.addEventListener('dispose', () => released++);
  kit.dispose();
  kit.dispose();
  assert.equal(released, allocated.size);
  return { probes, shared, independent: control, released };
}

async function capture(out) {
  await mkdir(out);
  const { chromium } = await import('playwright');
  const browser = await chromium.launch({
    ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}),
    args: ['--disable-gpu', '--enable-unsafe-swiftshader']
  });
  try {
    const page = await browser.newPage({ viewport: { width: 900, height: 560 }, deviceScaleFactor: 1 });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    const threeModule = new URL(import.meta.resolve('three'));
    const files = new Map([
      ['/kit.js', new URL('./kit.js', import.meta.url)],
      ['/three.js', threeModule],
      ['/three.core.js', new URL('three.core.js', threeModule)]
    ]);
    const origin = 'http://pottery.test';
    await page.route(origin + '/**', async (route) => {
      const pathname = new URL(route.request().url()).pathname;
      if (pathname === '/')
        return route.fulfill({
          contentType: 'text/html',
          body: '<!doctype html><meta charset=utf-8><style>*{margin:0}canvas{display:block}</style><script type="importmap">{"imports":{"three":"/three.js"}}</script>'
        });
      if (pathname === '/favicon.ico') return route.fulfill({ status: 204 });
      assert.ok(files.has(pathname), 'Unexpected module ' + pathname);
      await route.fulfill({ contentType: 'text/javascript', body: await readFile(files.get(pathname)) });
    });
    await page.goto(origin);
    await page.evaluate(async () => {
      const T = await import('three'),
        { createBuildingKit } = await import('/kit.js');
      const kit = createBuildingKit(),
        renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
      document.body.append(renderer.domElement);
      renderer.setSize(innerWidth, innerHeight);
      renderer.setPixelRatio(1);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = T.PCFShadowMap;
      renderer.toneMapping = T.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.02;
      const scene = new T.Scene();
      scene.background = new T.Color(0xc4d8d0);
      scene.add(new T.HemisphereLight(0xfff1d8, 0xb89f80, 2));
      const key = new T.DirectionalLight(0xffe1b2, 2.7);
      key.position.set(-5, 8, 6);
      scene.add(key);
      key.castShadow = true;
      key.shadow.mapSize.set(2048, 2048);
      Object.assign(key.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 0.1, far: 30 });
      key.shadow.normalBias = 0.014;
      key.shadow.bias = -0.00018;
      const corners = (w, d) =>
        [
          [-w, -d],
          [w, -d],
          [w, d],
          [-w, d]
        ].map(([x, y]) => new T.Vector2(x, y));
      const yard = new T.Shape(corners(30, 30));
      yard.holes.push(new T.Path(corners(2.99, 1.99).reverse()));
      const ground = new T.Mesh(new T.ShapeGeometry(yard), new T.MeshStandardMaterial({ color: 0xb6a580 }));
      ground.rotation.x = -Math.PI / 2;
      ground.position.y = -0.003;
      ground.receiveShadow = true;
      scene.add(ground);
      const camera = new T.PerspectiveCamera(50, innerWidth / innerHeight, 0.04, 120);
      const poses = {
        front: [[7.3, 4.2, 9.4], [0, 1.9, 0], 46],
        rear: [[-7.7, 4, -7.5], [0, 2, 0], 47],
        center: [[0, 1.62, 0], [0, 1.7, -1.68], 65],
        room: [[0, 1.62, 0.68], [0, 1.59, -1.68], 65],
        door: [[0.02, 1.62, -0.65], [0, 1.45, 2.7], 65],
        cutaway: [[4, 6.5, 5.6], [0, 0.95, 0], 44]
      };
      const buildings = Object.fromEntries(
        ['dispatch', 'workshop', 'store'].map((name) => [name, kit.makeBuilding(name)])
      );
      for (const { root } of Object.values(buildings)) scene.add(root);
      window.expandTiles = () => {
        const { roof } = buildings.dispatch,
          field = roof.getObjectByName('Overlapping pantiles');
        const matrix = new T.Matrix4(),
          color = new T.Color(),
          finishes = new Map();
        for (let i = 0; i < field.count; i++) {
          field.getMatrixAt(i, matrix);
          field.getColorAt(i, color);
          const key = color.getHex();
          if (!finishes.has(key)) {
            const mat = field.material.clone();
            mat.color.copy(color);
            finishes.set(key, mat);
          }
          const single = new T.Mesh(field.geometry, finishes.get(key));
          single.matrix.copy(matrix);
          single.matrixAutoUpdate = false;
          single.castShadow = field.castShadow;
          single.receiveShadow = field.receiveShadow;
          roof.add(single);
        }
        roof.remove(field);
      };
      window.drawKit = ([kind, view]) => {
        for (const [name, { root }] of Object.entries(buildings)) root.visible = name === kind;
        buildings[kind].roof.visible = view !== 'cutaway';
        const [eye, aim, fov] = poses[view];
        camera.fov = fov;
        camera.updateProjectionMatrix();
        camera.position.fromArray(eye);
        camera.lookAt(...aim);
        renderer.render(scene, camera);
        return { eye, aim, fov, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles };
      };
      const gl = renderer.getContext(),
        ext = gl.getExtension('WEBGL_debug_renderer_info');
      window.gpu = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : null;
    });
    const views = {},
      snap = async (name, kind, pose) => {
        views[name] = await page.evaluate((args) => window.drawKit(args), [kind, pose]);
        return page.screenshot({ path: path.join(out, name + '.png') });
      };
    for (const kind of ['dispatch', 'workshop', 'store']) {
      const poses = kind === 'dispatch' ? ['rear', 'room', 'center', 'door', 'cutaway'] : ['front', 'room'];
      for (const pose of poses) await snap(kind + '-' + pose, kind, pose);
    }
    const normal = await snap('dispatch-front', 'dispatch', 'front');
    await page.evaluate(() => window.expandTiles());
    const expanded = await snap('dispatch-expanded', 'dispatch', 'front');
    const difference = await page.evaluate(
      async (data) => {
        const canvas = document.createElement('canvas');
        canvas.width = innerWidth;
        canvas.height = innerHeight;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        const [a, b] = await Promise.all(
          data.map(async (png) => {
            const img = new Image();
            img.src = 'data:image/png;base64,' + png;
            await img.decode();
            return img;
          })
        );
        const pixels = (img) => {
          ctx.drawImage(img, 0, 0);
          return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        };
        const x = pixels(a),
          y = pixels(b);
        let changed = 0,
          maxChannel = 0;
        for (let i = 0; i < x.length; i += 4) {
          const m = Math.max(Math.abs(x[i] - y[i]), Math.abs(x[i + 1] - y[i + 1]), Math.abs(x[i + 2] - y[i + 2]));
          if (m) changed++;
          maxChannel = Math.max(maxChannel, m);
        }
        return { changed, pixels: x.length / 4, maxChannel };
      },
      [normal.toString('base64'), expanded.toString('base64')]
    );
    assert.equal(views['dispatch-front'].triangles, views['dispatch-expanded'].triangles);
    assert.ok(views['dispatch-front'].calls < views['dispatch-expanded'].calls);
    assert.deepEqual(errors, []);
    return {
      browser: browser.version(),
      gpu: await page.evaluate(() => window.gpu),
      size: [900, 560],
      views,
      difference,
      errors
    };
  } finally {
    await browser.close();
  }
}

const source = await readFile(new URL('./kit.js', import.meta.url));
const report = {
  three: THREE.REVISION,
  sourceSha256: createHash('sha256').update(source).digest('hex'),
  sourceBytes: source.length,
  sourceGzipBytes: gzipSync(source).length,
  ...auditKit()
};
if (process.argv[2]) {
  report.capture = await capture(process.argv[2]);
  await writeFile(path.join(process.argv[2], 'report.json'), JSON.stringify(report, null, 2) + '\n');
}
console.log(JSON.stringify(report, null, 2));
