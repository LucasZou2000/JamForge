import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const [file, directory] = process.argv.slice(2);
if (!directory) throw new Error('Pass the portrait HTML and a new output directory.');
await mkdir(directory);
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const errors = [];
const report = {
  browser: browser.version(),
  sha256: createHash('sha256')
    .update(await readFile(file))
    .digest('hex'),
  views: {},
};
try {
  const page = await browser.newPage({
    viewport: { width: 1000, height: 720 },
    deviceScaleFactor: 1,
    offline: true,
  });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  const url = pathToFileURL(resolve(file));
  url.search = 'review';
  await page.goto(url.href);
  await page.waitForSelector('canvas[data-ready=true]');
  async function sample(view, yaw) {
    await page.locator('[data-view=' + view + ']').click();
    await page.locator('#yaw').evaluate((e, v) => {
      e.value = String(v);
      e.dispatchEvent(new Event('input'));
    }, yaw);
    // Read the compositor's actual canvas image. The two viewports use one shared pose and camera.
    const screenshot = await page
      .locator('canvas')
      .screenshot({ style: '.titles,.divider{visibility:hidden !important}' });
    const result = await page.evaluate(async (base64) => {
      const blob = await (await fetch('data:image/png;base64,' + base64)).blob();
      const bitmap = await createImageBitmap(blob);
      const w = bitmap.width,
        h = bitmap.height,
        half = Math.floor(w / 2);
      const surface = new OffscreenCanvas(w, h),
        ctx = surface.getContext('2d');
      ctx.drawImage(bitmap, 0, 0);
      const data = ctx.getImageData(0, 0, w, h).data;
      let changed = 0,
        total = 0,
        max = 0,
        minX = half,
        minY = h,
        maxX = 0,
        maxY = 0;
      // Canvas widths are even here, so corresponding samples have the same subpixel position.
      for (let y = 0; y < h; y++)
        for (let x = 0; x < half; x++) {
          const a = (y * w + x) * 4,
            b = a + half * 4;
          const delta = Math.max(...[0, 1, 2].map((c) => Math.abs(data[a + c] - data[b + c])));
          if (delta > 5) {
            changed++;
            total += delta;
            max = Math.max(delta, max);
            minX = Math.min(minX, x);
            minY = Math.min(minY, y);
            maxX = Math.max(maxX, x);
            maxY = Math.max(maxY, y);
          }
        }
      return {
        ...window.portraitReview(),
        width: w,
        height: h,
        changed,
        max,
        mean: changed ? total / changed : 0,
        bounds: changed ? [minX, minY, maxX, maxY] : null,
      };
    }, screenshot.toString('base64'));
    assert.equal(result.width % 2, 0);
    report.views[view + '_' + yaw] = result;
    return result;
  }
  for (const yaw of [-85, 0, 85]) {
    const shot = await sample('face', yaw);
    assert.ok(shot.changed > 150 && shot.max > 20);
    assert.ok(shot.bounds[0] > 0 && shot.bounds[2] < shot.width / 2 - 1);
    if (yaw === 85) await page.screenshot({ path: join(directory, 'face.jpg'), quality: 92 });
  }
  const whole = await sample('whole', 85);
  assert.ok(whole.changed < report.views.face_85.changed);
  await page.screenshot({ path: join(directory, 'whole.jpg'), quality: 92 });
  const back = await sample('back', 85);
  // The skin patch disappears behind the actor's hair in the play camera.
  assert.ok(back.changed < whole.changed);
  await page.screenshot({ path: join(directory, 'back.jpg'), quality: 92 });
  await page.locator('[data-view=face]').click();
  const previousYaw = await page.evaluate(() => window.portraitReview().headYaw);
  await page.locator('#turn').evaluate((input) => {
    input.value = '45';
    input.dispatchEvent(new Event('input'));
  });
  const turned = await page.evaluate(() => window.portraitReview());
  assert.ok(Math.abs(Math.abs(turned.headYaw - previousYaw) - 45) < 2);
  report.headTurn = { previousYaw, newYaw: turned.headYaw, deltaActorDegrees: turned.turn };
  await page.locator('#turn').evaluate((input) => {
    input.value = '0';
    input.dispatchEvent(new Event('input'));
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('[data-view=face]').click();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.screenshot({ path: join(directory, 'portrait-phone.jpg'), quality: 90 });
  url.search = '';
  await page.goto(url.href);
  await page.waitForSelector('canvas[data-ready=true]');
  await page.locator('[data-action=walk]').click();
  await page.locator('[data-action=cast]').click();
  await page.waitForSelector('[data-action=idle][aria-pressed=true]', { timeout: 12000 });
  assert.equal(await page.evaluate(() => typeof window.portraitReview), 'undefined');
  assert.deepEqual(errors, []);
  await writeFile(join(directory, 'measurements.json'), JSON.stringify(report, null, 2) + '\n');
} finally {
  await browser.close();
}
