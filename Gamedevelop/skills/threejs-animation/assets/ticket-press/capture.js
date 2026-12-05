import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdtemp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('./', import.meta.url));
const parent = resolve(process.argv[2] ?? tmpdir());
await mkdir(parent, { recursive: true });
const output = await mkdtemp(join(parent, 'ticket-press-'));
const available = new Set(['index.html', 'preview.js', 'press.js',
  'node_modules/three/build/three.module.js', 'node_modules/three/build/three.core.js']);
const server = createServer(async (request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname.slice(1) || 'index.html';
  if (!available.has(path)) {
    response.writeHead(404).end();
    return;
  }
  try {
    const bytes = await readFile(join(root, path));
    response.writeHead(200, { 'Content-Type': path.endsWith('.js') ? 'text/javascript' : 'text/html' });
    response.end(bytes);
  } catch {
    response.writeHead(500).end();
  }
});
await new Promise((accept, reject) => {
  server.once('error', reject);
  server.listen(0, '127.0.0.1', accept);
});
const url = 'http://127.0.0.1:' + server.address().port;
const viewport = { width: 456, height: 292 };
const labels = new Map([[0, 'Ready'], [0.32, 'Downstroke'], [0.50, 'Clay contact'], [0.82, 'Lift']]);
let browser;
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || undefined,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('requestfailed', request => errors.push(request.url() + ' ' + request.failure()?.errorText));
  page.on('response', response => { if (response.status() >= 400) errors.push(response.url()); });

  await page.goto(url);
  await page.waitForFunction(() => document.querySelector('canvas').width === innerWidth);
  const button = page.getByRole('button', { name: 'Stamp clay tile' });
  assert.equal(await button.evaluate(element => { element.click(); return element.disabled; }), true);
  await page.waitForFunction(() => !document.querySelector('button').disabled);

  await page.goto(url + '/?capture');
  await page.waitForFunction(() => !!window.pressReview);
  await page.evaluate(() => window.pressReview.start());
  const view = await page.evaluate(() => window.pressReview.view);
  const samples = [];
  const frames = [];
  let previous = 0;
  const rounded = number => Number(number.toFixed(6));
  for (const seconds of [0, 0.32, 0.44, 0.50, 0.56, 0.82, 1.08]) {
    const { pose, events } = await page.evaluate(delta => {
      const events = window.pressReview.step(delta);
      return { pose: window.pressReview.pose(), events };
    }, seconds - previous);
    previous = seconds;
    samples.push({ seconds, gapM: rounded(pose.primary.gapM), offsetM: rounded(pose.primary.offsetM),
      leverDeg: rounded(pose.primary.leverDeg), witnessGapM: rounded(pose.witness.gapM), events });
    assert.ok(Math.abs(pose.witness.gapM - 0.22) < 0.000001);
    if (labels.has(seconds)) {
      const bytes = await page.locator('canvas').screenshot();
      frames.push({ time: seconds.toFixed(2), label: labels.get(seconds), image: bytes.toString('base64') });
    }
  }
  assert.deepEqual(samples.flatMap(sample => sample.events), ['contact', 'ready']);
  assert.equal(samples.find(sample => sample.seconds === 0.50).gapM, 0);
  assert.equal(samples.at(-1).gapM, samples[0].gapM);
  assert.deepEqual(errors, []);

  // The sheet uses the four captured canvas images at their original pixel size.
  const width = 2 * viewport.width;
  const height = 2 * (viewport.height + 33);
  const sheet = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await sheet.setContent('<style>*{box-sizing:border-box}body{margin:0;display:grid;grid-template-columns:1fr 1fr;background:#263e37;font:15px system-ui;color:#fff4db}figure{margin:0}img{display:block;width:100%}figcaption{height:33px;padding:6px 12px}span{margin-right:14px;font-variant-numeric:tabular-nums;color:#e4c789}</style>' +
    frames.map(frame => `<figure><img src="data:image/png;base64,${frame.image}"><figcaption><span>${frame.time} s</span>${frame.label}</figcaption></figure>`).join(''));
  await sheet.evaluate(() => Promise.all(Array.from(document.images, element => element.decode())));
  await sheet.screenshot({ path: join(output, 'poses.jpg'), quality: 87 });
  const report = { caseId: 'motion-press-contact', browser: browser.version(), viewport,
    deviceScaleFactor: 1, graphics: 'ANGLE SwiftShader', ...view,
    interactiveButtonReturnedToReady: true, browserErrors: errors, samples };
  await writeFile(join(output, 'measurements.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(output);
} finally {
  try {
    await browser?.close();
  } finally {
    server.closeAllConnections();
    await new Promise(accept => server.close(accept));
  }
}
