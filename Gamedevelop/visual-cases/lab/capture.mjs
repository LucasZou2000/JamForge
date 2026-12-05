import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {extname, join, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {platform, arch, release} from 'node:os';
import {chromium} from 'playwright';
import {views} from './views.js';

const [output, onlyCase] = process.argv.slice(2);
if (!output || (onlyCase && !views[onlyCase])) {
  throw new Error('Usage: node lab/capture.mjs NEW_OUTPUT_DIRECTORY [CASE_ID]');
}
const root = fileURLToPath(new URL('../', import.meta.url)), out = resolve(output);
await mkdir(out);
const mime = {'.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json'};
const server = createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const path = resolve(root, '.' + pathname);
    if (!path.startsWith(resolve(root) + sep)) { res.writeHead(403).end(); return; }
    const data = await readFile(path);
    res.writeHead(200, {'Content-Type': mime[extname(path)] ?? 'application/octet-stream'}).end(data);
  } catch { res.writeHead(404).end(); }
});
await new Promise((done, fail) => server.once('error', fail).listen(0, '127.0.0.1', done));
const origin = 'http://127.0.0.1:' + server.address().port;
const viewport = {width: 640, height: 360};
let browser;
try {
  browser = await chromium.launch({channel: process.env.CAPTURE_CHANNEL || undefined,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']});
  const report = {browser: browser.version(), os: [platform(), release(), arch()].join(' '),
    backend: 'ANGLE / SwiftShader requested', viewport, dpr: 1, toneMapping: 'ACESFilmic', exposure: 1,
    shadowMaps: false, pixelDifference: 'maximum absolute RGB channel delta > 3 on full-size PNGs',
    timings: 'one warm-up and two measured laps of 24 fixed camera offsets, CPU wall time through synchronous one-pixel readback, milliseconds',
    pairs: []};
  const sourceHashes = {};
  for (const file of ['package-lock.json', 'lab/index.html', 'lab/terrain.js', 'lab/studies.js', 'lab/views.js', 'lab/viewer.js']) {
    sourceHashes[file] = createHash('sha256').update(await readFile(join(root, file))).digest('hex');
  }
  report.renderSourceSha256 = sourceHashes;

  const launchPage = await browser.newPage({viewport, deviceScaleFactor: 1});
  await launchPage.goto(origin + '/lab/index.html');
  await launchPage.waitForFunction(() => Boolean(window.visualCase));
  assert.ok(await launchPage.locator('nav').isVisible());
  await launchPage.selectOption('#study', 'camera-return-sightline');
  await launchPage.selectOption('#variant', 'treatment');
  await launchPage.selectOption('#view', 'outbound');
  await launchPage.waitForFunction(() => window.visualCase?.snapshot().probes.view === 'outbound');
  const ordinary = await launchPage.evaluate(() => window.visualCase.snapshot().probes);
  assert.equal(ordinary.clearRays, 5);
  assert.equal(ordinary.rackCenterX, 5.2);
  await launchPage.close();
  for (const [id, study] of Object.entries(views)) {
    if (onlyCase && id !== onlyCase) continue;
    for (const view of study.views) {
      const pair = {id, view}, frames = [];
      for (const variant of ['control', 'treatment']) {
        const page = await browser.newPage({viewport, deviceScaleFactor: 1});
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
        page.on('requestfailed', req => errors.push(req.url() + ' ' + req.failure().errorText));
        const query = new URLSearchParams({case: id, view, variant, capture: '1'});
        await page.goto(origin + '/lab/index.html?' + query);
        await page.waitForFunction(() => Boolean(window.visualCase), null, {timeout: 15000});
        const frame = await page.evaluate(() => window.visualCase.snapshot());
        assert.deepEqual(frame.buffer, [640, 360]);
        assert.equal(frame.three, '185'); assert.equal(frame.dpr, 1);
        assert.ok(frame.triangles > 0 && frame.calls > 0);
        report.gpu = frame.gpu;
        const filename = [id, view, variant].join('-') + '.png';
        const image = await page.locator('canvas').screenshot({path: join(out, filename)});
        frames.push('data:image/png;base64,' + image.toString('base64'));
        const {calls, triangles, probes} = frame;
        pair[variant] = {calls, triangles, probes};
        if (variant === 'control') pair.camera = frame.camera;
        else assert.deepEqual(pair.camera, frame.camera);
        if (id === 'render-repeated-posts' || id === 'lighting-signal-bloom') {
          pair[variant].timing = await page.evaluate(() => window.visualCase.measure());
        }
        assert.deepEqual(errors, []);
        await page.close();
      }
      const board = await browser.newPage();
      const comparison = await board.evaluate(async ({images, labels}) => {
        const photos = await Promise.all(images.map(async src => {
          const img = new Image(); img.src = src; await img.decode(); return img;
        }));
        const w = photos[0].width, h = photos[0].height;
        const source = document.createElement('canvas'); source.width = w; source.height = h;
        const ctx = source.getContext('2d', {willReadFrequently: true});
        const pixels = photos.map(photo => {
          ctx.drawImage(photo, 0, 0); return ctx.getImageData(0, 0, w, h).data;
        });
        let changed = 0;
        const levels = new Set();
        for (let i = 0; i < pixels[0].length; i += 4) {
          const a = pixels[0], b = pixels[1];
          if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i+1] - b[i+1]), Math.abs(a[i+2] - b[i+2])) > 3) changed++;
          levels.add(a[i] * 65536 + a[i+1] * 256 + a[i+2]);
        }
        const thumb = document.createElement('canvas');
        thumb.width = 960; thumb.height = 300;
        const paint = thumb.getContext('2d');
        paint.fillStyle = '#292f2b'; paint.fillRect(0, 0, 960, 300);
        paint.fillStyle = '#f3eee5'; paint.font = '16px system-ui';
        for (let k = 0; k < 2; k++) {
          paint.fillText(labels[k], k * 480 + 12, 21);
          paint.drawImage(photos[k], k * 480, 30, 480, 270);
        }
        return {changed, colors: levels.size, comparison: thumb.toDataURL('image/webp', 0.86)};
      }, {images: frames, labels: study.labels});
      await board.close();
      assert.ok(comparison.colors > 25, 'Nearly blank rendered output');
      pair.changedPixels = comparison.changed;
      const suffix = study.views.length > 1 ? '-' + view : '';
      pair.image = id + suffix + '.webp';
      await writeFile(join(out, pair.image), Buffer.from(comparison.comparison.split(',')[1], 'base64'));

      const a = pair.control, b = pair.treatment;
      if (id === 'terrain-shared-crossing') {
        assert.equal(a.probes.maxEdgeStepM, 0); assert.equal(b.probes.maxEdgeStepM, 0);
        assert.ok(a.probes.weightJumpAcross1cm === 1 && b.probes.weightJumpAcross1cm < 0.01);
      }
      if (id === 'surface-world-phase') assert.ok(a.probes.edgePhaseM > 0.5 && b.probes.edgePhaseM < 0.001);
      if (id === 'camera-return-sightline') {
        assert.equal(a.probes.clearRays, view === 'return' ? 0 : 5); assert.equal(b.probes.clearRays, 5);
      }
      if (id === 'render-repeated-posts') {
        assert.equal(a.calls - b.calls, 95); assert.equal(a.triangles, b.triangles);
        assert.ok(comparison.changed < viewport.width * viewport.height * 0.002);
      }
      if (id === 'style-toon-bands') assert.equal(a.triangles, b.triangles);
      if (id === 'lighting-signal-bloom') assert.ok(b.calls > a.calls);
      if (!(id === 'render-repeated-posts' || (id === 'camera-return-sightline' && view === 'outbound'))) {
        assert.ok(comparison.changed > 100, 'Expected a visible difference');
      }
      report.pairs.push(pair);
      console.log(id, view, 'draws', a.calls, '→', b.calls, 'pixels changed', pair.changedPixels);
    }
  }
  await writeFile(join(out, 'results.json'), JSON.stringify(report, null, 2) + '\n');
} finally {
  await browser?.close();
  await new Promise(done => server.close(done));
}
