import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const [assets, out, boardPath] = process.argv.slice(2);
if (!assets || !out) throw new Error('Pass the Assets directory and an output JSON path.');
const pkg = process.env.APPEARANCE_DEPS || resolve(here, '../../../Gamedevelop/examples/ochre-fold');
const require = createRequire(join(resolve(pkg), 'package.json'));
const { chromium } = require('playwright');
const threeRoot = dirname(dirname(require.resolve('three')));
const rows = readFileSync(join(here, '../visual-asset-scouting/Assets.tsv'), 'utf8').trimEnd().split('\n');
const columns = rows.shift().split('\t');
const folders = new Map(rows.map(row => {
  const cells = row.split('\t');
  return [cells[0], join(assets, cells[columns.indexOf('local_dir')])];
}));
const inputs = new Map();
function resource(url, id, file, mime, member) {
  const path = join(folders.get(id), file);
  const data = member ? execFileSync('unzip', ['-p', path, member], {maxBuffer: 12_000_000}) : readFileSync(path);
  inputs.set(url, {id, file, member, mime, data});
}
const paving = 'PavingStones149_1K-JPG';
for (const map of ['Color', 'NormalGL', 'NormalDX']) {
  resource('/paving-' + map, 'M02', 'files/' + paving + '.zip', 'image/jpeg', paving + '_' + map + '.jpg');
}
const metal = 'Metal032_1K-JPG';
for (const map of ['Color', 'Roughness', 'Metalness']) {
  resource('/metal-' + map, 'M08', 'files/' + metal + '.zip', 'image/jpeg', metal + '_' + map + '.jpg');
}
resource('/blast', 'V13', 'files/rc_art_-_fire_smoke_animations.zip', 'image/png',
  'RC Art - Fire Smoke Animations/Sprites/FireBlast_RefSheet.png');
resource('/rounded', 'R04', 'source/examples/jsm/geometries/RoundedBoxGeometry.js', 'text/javascript');
resource('/suzanne', 'F01', 'source/examples/models/json/suzanne_buffergeometry.json', 'application/json');
resource('/sky', 'L14', 'files/kloofendal_overcast_1k.hdr', 'application/octet-stream');

const importMap = {imports: {three: '/three/build/three.module.js', 'three/addons/': '/three/examples/jsm/'}};
const html = '<!doctype html><link rel="icon" href="data:,"><script type="importmap">' +
  JSON.stringify(importMap) + '</script><canvas></canvas>';
const server = createServer((req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  try {
    if (path === '/') { res.setHeader('Content-Type', 'text/html'); res.end(html); return; }
    if (inputs.has(path)) {
      const {mime, data} = inputs.get(path);
      res.setHeader('Content-Type', mime); res.end(data); return;
    }
    if (path.startsWith('/three/') && path.endsWith('.js')) {
      const file = resolve(threeRoot, '.' + path.slice('/three'.length));
      if (file.startsWith(threeRoot + sep)) {
        res.setHeader('Content-Type', 'text/javascript'); res.end(readFileSync(file)); return;
      }
    }
  } catch { /* Report an unavailable resource to the client. */ }
  res.writeHead(404).end();
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
let browser;
try {
  browser = await chromium.launch({
    channel: 'chrome',
    executablePath: process.env.CHROME_BIN || undefined,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
  });
  const page = await browser.newPage({viewport: {width: 320, height: 240}, deviceScaleFactor: 1});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('http://127.0.0.1:' + server.address().port);
  const report = await page.evaluate(async wantBoard => {
    const T = await import('three');
    const { RoundedBoxGeometry } = await import('/rounded');
    const { HDRLoader } = await import('three/addons/loaders/HDRLoader.js');
    const { mergeGeometries } = await import('three/addons/utils/BufferGeometryUtils.js');
    const width = 320, height = 240;
    const renderer = new T.WebGLRenderer({canvas: document.querySelector('canvas'), antialias: false});
    renderer.setPixelRatio(1);
    renderer.setSize(width, height, false);
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    const gl = renderer.getContext();
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const textureLoader = new T.TextureLoader();
    function scene() {
      const group = new T.Scene();
      group.background = new T.Color(0x232b34);
      return group;
    }
    function keyLight(group, fill, key) {
      group.add(new T.AmbientLight(0xffffff, fill));
      const lamp = new T.DirectionalLight(0xffffff, key);
      lamp.position.set(-0.65, 0.9, 0.72);
      group.add(lamp);
    }
    function camera(span, x = 0, y = 0, z = 8) {
      const cam = new T.OrthographicCamera(-span * width / height, span * width / height, span, -span, 0.1, 100);
      cam.position.set(x, y, z);
      cam.lookAt(0, 0, 0);
      cam.updateMatrixWorld();
      return cam;
    }
    function capture(group, cam) {
      renderer.render(group, cam);
      const pixels = new Uint8Array(width * height * 4);
      gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      const background = pixels.slice(0, 3);
      let visible = 0, sum = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        if (background.some((channel, n) => channel !== pixels[i + n])) {
          visible++; sum += (pixels[i] + pixels[i+1] + pixels[i+2]) / 3;
        }
      }
      return {pixels, summary: {calls: renderer.info.render.calls, triangles: renderer.info.render.triangles,
        foregroundPixels: visible, meanForegroundRGB: visible ? +(sum / visible).toFixed(3) : 0}};
    }
    function difference(a, b) {
      let changed = 0, distance = 0, max = 0;
      for (let i = 0; i < a.pixels.length; i += 4) {
        let peak = 0;
        for (let channel = 0; channel < 3; channel++) {
          const d = Math.abs(a.pixels[i + channel] - b.pixels[i + channel]);
          distance += d; peak = Math.max(peak, d);
        }
        max = Math.max(max, peak);
        if (peak > 3) changed++;
      }
      return {pixelsOver3: changed, meanAbsoluteChannelDelta: +(distance / (width * height * 3)).toFixed(4), maxChannelDelta: max};
    }
    const results = {};
    const boardRows = [];
    function pair(leftLabel, left, rightLabel, right) {
      if (wantBoard) boardRows.push([{label: leftLabel, pixels: left.pixels}, {label: rightLabel, pixels: right.pixels}]);
    }
    function makeBoard() {
      if (!wantBoard) return undefined;
      const padding = 12, rowHeight = height + 38;
      const board = document.createElement('canvas');
      board.width = width * 2 + padding * 3;
      board.height = rowHeight * boardRows.length + padding;
      const context = board.getContext('2d');
      context.fillStyle = '#f6f4ee';
      context.fillRect(0, 0, board.width, board.height);
      context.fillStyle = '#232b34';
      context.font = 'bold 15px system-ui';
      boardRows.forEach((row, y) => row.forEach(({label, pixels}, x) => {
        const image = context.createImageData(width, height);
        for (let scan = 0; scan < height; scan++) {
          const start = (height - scan - 1) * width * 4;
          image.data.set(pixels.subarray(start, start + width * 4), scan * width * 4);
        }
        const left = padding + x * (width + padding), top = padding + y * rowHeight;
        context.fillText(label, left, top + 16);
        context.putImageData(image, left, top + 25);
      }));
      return board.toDataURL('image/png').split(',')[1];
    }
    {
      const world = scene(), cam = camera(1.16);
      keyLight(world, 0.13, 2.4);
      const [color, normalGL, normalDX] = await Promise.all(['Color', 'NormalGL', 'NormalDX'].map(
        type => textureLoader.loadAsync('/paving-' + type)));
      color.colorSpace = T.SRGBColorSpace;
      const material = new T.MeshStandardMaterial({map: color, roughness: 0.82, normalMap: normalGL});
      world.add(new T.Mesh(new T.PlaneGeometry(2.8, 1.4), material));
      const baseline = capture(world, cam);
      material.normalMap = normalDX;
      const wrong = capture(world, cam);
      material.normalScale.y = -1;
      const corrected = capture(world, cam);
      pair('M02 · DirectX normal used as GL', wrong, 'M02 · OpenGL reference', baseline);
      results.pavingNormals = {gl: baseline.summary, dxUncorrected: difference(baseline, wrong),
        dxWithInvertedY: difference(baseline, corrected)};
    }
    {
      const world = scene();
      keyLight(world, 0.45, 2.3);
      const material = new T.MeshStandardMaterial({color: 0xe69851, roughness: 0.38});
      const mesh = new T.Mesh(new RoundedBoxGeometry(2, 1.4, 0.9, 1, 0.27), material);
      const fine = new RoundedBoxGeometry(2, 1.4, 0.9, 4, 0.27);
      const coarse = mesh.geometry;
      world.add(mesh);
      results.roundedBox = [];
      for (const span of [1.05, 5.25]) {
        const cam = camera(span, 4, 3, 5);
        mesh.geometry = coarse;
        const a = capture(world, cam);
        mesh.geometry = fine;
        const b = capture(world, cam);
        if (span === 1.05) pair('R04 · 1 segment, 108 triangles', a, 'R04 · 4 segments, 972 triangles', b);
        results.roundedBox.push({orthographicHalfHeight: span, segments1: a.summary, segments4: b.summary, difference: difference(a, b)});
      }
    }
    {
      const world = scene(), cam = camera(4);
      const geometry = await new T.BufferGeometryLoader().loadAsync('/suzanne');
      geometry.computeVertexNormals();
      const material = new T.MeshNormalMaterial();
      const transforms = Array.from({length: 48}, (_, i) => {
        const m = new T.Object3D();
        m.position.set(((i % 8) - 3.5) * 1.12, (Math.floor(i / 8) - 2.5) * 1.12, 0);
        m.rotation.y = (i % 5 - 2) * 0.08; m.scale.setScalar(0.38); m.updateMatrix();
        return m.matrix;
      });
      const expanded = new T.Group();
      for (const matrix of transforms) {
        const mesh = new T.Mesh(geometry, material);
        mesh.applyMatrix4(matrix); expanded.add(mesh);
      }
      world.add(expanded);
      const a = capture(world, cam);
      world.remove(expanded);
      const instance = new T.InstancedMesh(geometry, material, transforms.length);
      transforms.forEach((m, i) => instance.setMatrixAt(i, m));
      world.add(instance);
      const b = capture(world, cam);
      world.remove(instance);
      const combined = mergeGeometries(transforms.map(m => geometry.clone().applyMatrix4(m)));
      world.add(new T.Mesh(combined, material));
      const c = capture(world, cam);
      results.suzanne = {expanded: a.summary, instanced: b.summary, merged: c.summary,
        instanceDifference: difference(a, b), mergeDifference: difference(a, c),
        instanceMatrixBytes: instance.instanceMatrix.array.byteLength};
    }
    {
      const world = scene(), cam = camera(1.15, 2.5, 1.4, 3);
      keyLight(world, 0.08, 1.5);
      const [map, roughnessMap, metalnessMap] = await Promise.all(['Color', 'Roughness', 'Metalness'].map(
        type => textureLoader.loadAsync('/metal-' + type)));
      map.colorSpace = T.SRGBColorSpace;
      const material = new T.MeshStandardMaterial({map, roughnessMap, metalnessMap, metalness: 1, roughness: 1});
      world.add(new T.Mesh(new T.SphereGeometry(0.95, 48, 32), material));
      const a = capture(world, cam);
      const hdr = await new HDRLoader().loadAsync('/sky');
      hdr.mapping = T.EquirectangularReflectionMapping;
      world.environment = hdr;
      const b = capture(world, cam);
      pair('M08 · Key light and ambient fill', a, 'M08 + L14 · Same lights plus HDR', b);
      results.overcastMetal = {keyOnly: a.summary, withEnvironment: b.summary,
        hdrSize: [hdr.image.width, hdr.image.height], difference: difference(a, b)};
    }
    {
      const world = scene(), cam = camera(1.1);
      const texture = await textureLoader.loadAsync('/blast');
      const count = 18, authoredFPS = 15, seconds = 0.2;
      texture.colorSpace = T.SRGBColorSpace;
      texture.minFilter = texture.magFilter = T.NearestFilter;
      texture.generateMipmaps = false;
      texture.repeat.x = 1 / count;
      const material = new T.MeshBasicMaterial({map: texture, transparent: true, toneMapped: false});
      world.add(new T.Mesh(new T.PlaneGeometry(1.4, 1.4), material));
      function sample(refresh, elapsedClock) {
        const ticks = Math.round(seconds * refresh);
        const frame = elapsedClock ? Math.floor(ticks * authoredFPS / refresh) : ticks;
        texture.offset.x = frame / count;
        return {frameNumber: frame + 1, capture: capture(world, cam)};
      }
      const fixed30 = sample(30, true), fixed60 = sample(60, true);
      const tick30 = sample(30, false), tick60 = sample(60, false);
      results.flipbook = {sheetSize: [texture.image.width, texture.image.height], seconds, authoredFPS,
        elapsedFrameNumbers30and60: [fixed30.frameNumber, fixed60.frameNumber],
        tickFrameNumbers30and60: [tick30.frameNumber, tick60.frameNumber],
        elapsedClockDifference: difference(fixed30.capture, fixed60.capture),
        tickClockDifference: difference(tick30.capture, tick60.capture),
        tickClockForeground30and60: [tick30.capture.summary.foregroundPixels, tick60.capture.summary.foregroundPixels]};
    }
    return {three: T.REVISION, renderer: info && gl.getParameter(info.UNMASKED_RENDERER_WEBGL),
      viewport: [width, height], dpr: 1, antialias: false, toneMapping: 'ACESFilmic', exposure: 1, results, board: makeBoard()};
  }, Boolean(boardPath));
  assert.deepEqual(errors, []);
  const {pavingNormals, roundedBox, suzanne, overcastMetal, flipbook} = report.results;
  assert(pavingNormals.dxUncorrected.pixelsOver3 > pavingNormals.dxWithInvertedY.pixelsOver3);
  assert(roundedBox[0].segments4.triangles > roundedBox[0].segments1.triangles);
  assert.equal(suzanne.expanded.calls, 48);
  assert.equal(suzanne.instanced.calls, 1);
  assert.equal(suzanne.merged.calls, 1);
  assert.equal(suzanne.expanded.triangles, suzanne.instanced.triangles);
  assert(overcastMetal.withEnvironment.meanForegroundRGB > overcastMetal.keyOnly.meanForegroundRGB);
  assert.deepEqual(flipbook.elapsedFrameNumbers30and60, [4, 4]);
  assert.equal(flipbook.elapsedClockDifference.maxChannelDelta, 0);
  assert(flipbook.tickClockDifference.pixelsOver3 > 0);
  report.browser = await browser.version();
  report.inputs = Array.from(inputs, ([url, {id, file, member, data}]) =>
    ({url, id, file, member, sha256: createHash('sha256').update(data).digest('hex')}));
  if (boardPath) writeFileSync(boardPath, Buffer.from(report.board, 'base64'), {flag: 'wx'});
  delete report.board;
  writeFileSync(out, JSON.stringify(report, null, 2) + '\n', {flag: 'wx'});
} finally {
  if (browser) await browser.close();
  await new Promise(resolve => server.close(resolve));
}
