import assert from 'node:assert/strict';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { resolve, join } from 'node:path';
import { chromium } from 'playwright';

const [file, out] = process.argv.slice(2);
if (!file || !out) throw Error('Usage: node gallery-review.mjs VIEWER.html NEW_OUTPUT_DIR');
await mkdir(out);
const url = pathToFileURL(resolve(file));
function assertFramed(view, margin) {
  assert.ok(view.maxAbsNdc.x > 0 && view.maxAbsNdc.x <= margin + 1e-6, view.id + ' horizontal framing');
  assert.ok(view.maxAbsNdc.y > 0 && view.maxAbsNdc.y <= margin + 1e-6, view.id + ' vertical framing');
}
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const summary = {
  browser: browser.version(),
  htmlSha256: createHash('sha256')
    .update(await readFile(file))
    .digest('hex'),
  assets: {},
  mobileFraming: {},
  errors: [],
};
try {
  const context = await browser.newContext({
    viewport: { width: 1120, height: 740 },
    deviceScaleFactor: 1,
    offline: true,
  });
  const page = await context.newPage();
  const observe = (tab) => {
    tab.on('pageerror', (e) => summary.errors.push(e.message));
    tab.on('requestfailed', (req) => summary.errors.push(req.url()));
    tab.on('console', (msg) => {
      if (msg.type() === 'error') summary.errors.push(msg.text());
    });
  };
  observe(page);
  await page.goto(url.href + '?review');
  await page.waitForSelector('#piece[data-ready=true]');
  const settle = () =>
    page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await page.addStyleTag({ content: '.picture .camera,.picture footer{visibility:hidden}' });
  const ids = await page.locator('[data-asset]').evaluateAll((e) => e.map((b) => b.dataset.asset));
  assert.deepEqual(ids, ['skiff', 'rack', 'carps', 'stall', 'crate', 'post', 'lantern', 'mikan', 'flowers']);
  for (const id of ids) {
    await page.locator('[data-asset="' + id + '"]').click();
    await page.locator('[data-mode=close]').click();
    await settle();
    const near = await page.evaluate(() => window.assetReview());
    assert.equal(near.id, id);
    assert.ok(near.triangles > 0);
    assertFramed(near, 0.84);
    await page.evaluate(() => document.body.classList.add('picture'));
    await settle();
    await page.locator('#piece').screenshot({ path: join(out, id + '.jpg'), type: 'jpeg', quality: 92 });
    await page.evaluate(() => document.body.classList.remove('picture'));
    await page.locator('[data-mode=street]').click();
    await settle();
    const street = await page.evaluate(() => window.assetReview());
    assert.ok(Math.abs(street.distance - 8) < 1e-6);
    if (id !== 'carps') assert.equal(street.fov, 36);
    assertFramed(street, 0.94);
    await page.evaluate(() => document.body.classList.add('picture'));
    await settle();
    await page.locator('#piece').screenshot({ path: join(out, id + '-8m.jpg'), type: 'jpeg', quality: 92 });
    await page.evaluate(() => document.body.classList.remove('picture'));
    summary.assets[id] = { near, street };
    if (['skiff', 'rack', 'carps'].includes(id)) {
      await page.locator('[data-mode=close]').click();
      await settle();
      const canvas = page.locator('#piece');
      const frame = await canvas.boundingBox();
      const start = { x: frame.x + frame.width * 0.73, y: frame.y + frame.height * 0.47 };
      await page.mouse.move(start.x, start.y);
      await page.mouse.down();
      await page.mouse.move(start.x - frame.height * 0.49, start.y, { steps: 12 });
      await page.mouse.up();
      await settle();
      const rear = await page.evaluate(() => window.assetReview());
      assert.ok(near.camera[0] * rear.camera[0] + near.camera[2] * rear.camera[2] < 0, id + ' reverse azimuth');
      assertFramed(rear, 0.92);
      await page.evaluate(() => document.body.classList.add('picture'));
      await settle();
      await canvas.screenshot({ path: join(out, id + '-rear.jpg'), type: 'jpeg', quality: 92 });
      await page.evaluate(() => document.body.classList.remove('picture'));
      summary.assets[id].rear = rear;
    }
  }
  await page.locator('[data-asset=skiff]').click();
  await page.locator('[data-mode=close]').click();
  await settle();
  await page.screenshot({ path: join(out, 'catalog-desktop.jpg'), type: 'jpeg', quality: 90 });
  const oldDistance = (await page.evaluate(() => window.assetReview())).distance;
  await page.mouse.move(700, 340);
  await page.mouse.wheel(0, -150);
  await settle();
  assert.notEqual((await page.evaluate(() => window.assetReview())).distance, oldDistance);
  await context.close();
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    hasTouch: true,
    isMobile: true,
    offline: true,
  });
  const touch = await mobile.newPage();
  observe(touch);
  await touch.goto(url.href);
  await touch.waitForSelector('canvas[data-ready=true]');
  await touch.locator('[data-asset=flowers]').tap();
  assert.equal(await touch.locator('#title').textContent(), '绣球花丛');
  assert.equal(await touch.evaluate(() => typeof window.assetReview), 'undefined');
  assert.ok(await touch.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await touch.screenshot({ path: join(out, 'catalog-mobile.jpg'), type: 'jpeg', quality: 90 });
  await touch.goto(url.href + '?review');
  await touch.waitForSelector('canvas[data-ready=true]');
  for (const id of ['stall', 'mikan', 'skiff', 'rack', 'carps']) {
    await touch.locator('[data-asset="' + id + '"]').tap();
    await touch.locator('[data-mode=close]').tap();
    const close = await touch.evaluate(() => window.assetReview());
    assert.equal(close.id, id);
    assertFramed(close, 0.84);
    await touch.locator('[data-mode=street]').tap();
    const street = await touch.evaluate(() => window.assetReview());
    assert.equal(street.mode, 'street');
    assert.ok(Math.abs(street.distance - 8) < 1e-6);
    assertFramed(street, 0.94);
    summary.mobileFraming[id] = { close, street };
  }
  await mobile.close();
  assert.deepEqual(summary.errors, []);
  await writeFile(join(out, 'measurements.json'), JSON.stringify(summary, null, 2) + '\n');
} finally {
  await browser.close();
}
