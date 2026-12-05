import { chromium } from 'playwright';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { cpus, platform, arch } from 'node:os';
import path from 'node:path';
const [out, mode = 'final'] = process.argv.slice(2);
if (!out || !['final', 'expanded', 'noShadows', 'blockout'].includes(mode))
  throw Error('Usage: npm run capture -- NEW_OUTPUT_DIR [blockout|final|expanded|noShadows]');
await mkdir(out); // reserve each run
const sceneFiles = [
  'index.html',
  'main.js',
  'land.js',
  'blockout.js',
  'settlement.js',
  ...(mode === 'blockout' ? [] : ['landscape.js', 'kit.js']),
];
const runtimeFiles = ['three.module.js', 'three.core.js'].map((name) => 'node_modules/three/build/' + name);
const payload = new Map();
for (const file of [...sceneFiles, ...runtimeFiles]) {
  payload.set('/' + file, await readFile(new URL(file, import.meta.url)));
}
const server = createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const key = url.pathname === '/' ? '/index.html' : url.pathname;
  const bytes = payload.get(key);
  if (!bytes) {
    res.writeHead(404).end();
    return;
  }
  res
    .writeHead(200, {
      'Content-Type': key.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/javascript',
      'Cache-Control': 'no-store',
    })
    .end(bytes);
});
await new Promise((resolve, reject) => {
  server.once('error', reject);
  server.listen(0, '127.0.0.1', resolve);
});
const origin = 'http://127.0.0.1:' + server.address().port;
let browser;
try {
  browser = await chromium.launch({
    ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}),
    args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'],
  });
  const page = await browser.newPage({ viewport: { width: 1100, height: 640 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('response', (res) => {
    if (res.status() >= 400) errors.push(res.status() + ' ' + res.url());
  });
  await page.goto(origin + '/?review&' + mode);
  await page.waitForSelector('[data-ready=true]', { timeout: 60000 });
  const report = { mode, browser: browser.version(), host: [platform(), arch(), cpus()[0].model], errors };
  report.sourceSha256 = {};
  for (const [key, bytes] of payload)
    report.sourceSha256[key.slice(1)] = createHash('sha256').update(bytes).digest('hex');
  report.sourceSha256['capture.mjs'] = createHash('sha256')
    .update(await readFile(new URL('capture.mjs', import.meta.url)))
    .digest('hex');
  report.signal = await page.evaluate(() => review.checkSignal());
  if (
    !report.signal.mastBlocked ||
    report.signal.farStage !== 1 ||
    report.signal.approaches.some((a) => !a.clearStart || !a.moved || a.stage !== 2)
  )
    throw Error('Signal acceptance: ' + JSON.stringify(report.signal));
  report.lots = await page.evaluate(() => review.checkLots());
  if (report.lots.some((b) => !b.passage)) throw Error(JSON.stringify(report.lots));
  report.walk = await page.evaluate(() => review.walkTest());
  // Real keyboard events and the same movement update used by animation frames.
  await page.evaluate(() => review.enterPlay());
  await page.keyboard.press('e');
  const stages = [await page.evaluate(() => review.player.stage)];
  for (const direction of [1, -1]) {
    await page.keyboard.down('w');
    await page.evaluate((dir) => {
      const r = review,
        nodes = dir === 1 ? r.trail : [...r.trail].reverse();
      for (const [x, z] of nodes) {
        const dist = Math.hypot(x - r.player.x, z - r.player.z);
        r.face(x, z);
        r.step(dist / 4);
        if (Math.hypot(x - r.player.x, z - r.player.z) > 0.002) throw Error('Movement blocked at ' + [x, z]);
      }
    }, direction);
    await page.keyboard.up('w');
    await page.keyboard.press('e');
    stages.push(await page.evaluate(() => review.player.stage));
  }
  report.questStages = stages;
  await page.keyboard.press('r');
  const names = await page.evaluate(() => review.names);
  report.views = {};
  for (const name of mode === 'expanded' ? ['hollowOut'] : mode === 'noShadows' ? ['yardHome'] : names) {
    report.views[name] = await page.evaluate((n) => {
      review.view(n);
      const { renderer, camera } = review,
        gl = renderer.getContext(),
        debug = gl.getExtension('WEBGL_debug_renderer_info');
      return {
        position: camera.position.toArray(),
        quaternion: camera.quaternion.toArray(),
        fov: camera.fov,
        viewport: [gl.drawingBufferWidth, gl.drawingBufferHeight],
        calls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        gpu: debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : null,
      };
    }, name);
    await page.screenshot({ path: path.join(out, name + '.png') });
  }
  if (['final', 'expanded'].includes(mode)) report.routeTiming = await page.evaluate(() => review.bench());
  if (mode === 'final') {
    await page.goto(origin + '/');
    await page.waitForSelector('[data-ready=true]');
    const quest = page.locator('#quest');
    const start = await quest.innerText();
    await page.screenshot({ path: path.join(out, 'gameplay.png') });
    await page.keyboard.press('e');
    const afterE = await quest.innerText();
    await page.keyboard.press('r');
    report.playableEntry = { start, afterE, reset: await quest.innerText() };
    if (!afterE.includes('yellow quarry signal') || report.playableEntry.reset !== start) {
      throw Error('Default play entry failed pickup/reset');
    }
  }
  await writeFile(path.join(out, 'report.json'), JSON.stringify(report, null, 2) + '\n');
  if (
    errors.length ||
    String(stages) !== '1,2,3' ||
    report.lots.some((b) => !b.passage || b.sillError > 0.02) ||
    report.walk.some((trip) => trip.failed.length || trip.minimumSide === 0)
  )
    throw Error(JSON.stringify({ errors, walk: report.walk }));
} finally {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
}
