// Exercise the shipped single-file viewer, compare decoded pixel buffers and save visual evidence.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const [htmlArg, output] = process.argv.slice(2);
if (!htmlArg || !output) throw new Error('Usage: node review.mjs PATH_TO_HTML NEW_DIRECTORY');
const file = resolve(htmlArg),
  source = pathToFileURL(file).href;
await mkdir(output);
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const errors = [],
  requests = new Set(),
  photos = {},
  measurements = {};
try {
  const ctx = await browser.newContext({
    viewport: { width: 1180, height: 740 },
    deviceScaleFactor: 1,
    offline: true,
  });
  const page = await ctx.newPage();
  const watch = (tab) => {
    tab.on('pageerror', (e) => errors.push(e.message));
    tab.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    tab.on('request', (r) => requests.add(new URL(r.url()).protocol));
  };
  watch(page);
  await page.goto(source + '?still&review');
  await page.waitForSelector('canvas[data-ready=true]');
  await page.addStyleTag({
    content:
      'body.review-picture header,body.review-picture footer,body.review-picture .cameras,body.review-picture #divide{visibility:hidden}',
  });
  const probe = () => page.evaluate(() => window.hanashioReview());
  const settle = () =>
    page.evaluate(
      () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok()))),
    );
  async function shot() {
    await page.evaluate(() => document.body.classList.add('review-picture'));
    await settle();
    const img = await page.screenshot({ type: 'png' });
    await page.evaluate(() => document.body.classList.remove('review-picture'));
    return img;
  }
  for (const view of ['island', 'porch', 'bridge', 'cart']) {
    await page.locator('[data-view="' + view + '"]').click();
    const images = {};
    for (const look of ['raw', 'clear', 'paper']) {
      await page.locator('[data-look="' + look + '"]').click();
      images[look] = (await shot()).toString('base64');
      photos[view + '-' + look] = images[look];
      const s = await probe();
      assert.equal(s.look, look);
      assert.equal(s.view, view);
      assert.equal(s.time, 4);
    }
    await page.locator('#split').click();
    images.split = (await shot()).toString('base64');
    await page.locator('[data-look="clear"]').click();
    images.clearSplit = (await shot()).toString('base64');
    const result = await page.evaluate(async (images) => {
      const frames = {};
      for (const [name, data] of Object.entries(images)) {
        const img = await createImageBitmap(await (await fetch('data:image/png;base64,' + data)).blob());
        const c = document.createElement('canvas');
        c.width = img.width;
        c.height = img.height;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0);
        frames[name] = { w: c.width, h: c.height, p: ctx.getImageData(0, 0, c.width, c.height).data };
        img.close();
      }
      const { w, h } = frames.raw,
        count = w * h;
      const tally = {
        clearVsRaw: 0,
        paperVsRaw: 0,
        styledDifference: 0,
        splitLeftMax: 0,
        splitRightMax: 0,
        clearSplitLeftMax: 0,
        clearSplitRightMax: 0,
      };
      for (let px = 0; px < count; px++) {
        const left = px % w < w / 2;
        for (let ch = 0; ch < 3; ch++) {
          const i = px * 4 + ch,
            r = frames.raw.p[i],
            c = frames.clear.p[i],
            p = frames.paper.p[i];
          tally.clearVsRaw += Math.abs(c - r);
          tally.paperVsRaw += Math.abs(p - r);
          tally.styledDifference += Math.abs(c - p);
          const clearKey = left ? 'clearSplitLeftMax' : 'clearSplitRightMax';
          tally[clearKey] = Math.max(tally[clearKey], Math.abs(frames.clearSplit.p[i] - (left ? r : c)));
          const k = left ? 'splitLeftMax' : 'splitRightMax';
          tally[k] = Math.max(tally[k], Math.abs(frames.split.p[i] - (left ? r : p)));
        }
      }
      for (const k of ['clearVsRaw', 'paperVsRaw', 'styledDifference'])
        tally[k] = +(tally[k] / (count * 3)).toFixed(3);
      return tally;
    }, images);
    assert.equal(result.clearSplitLeftMax, 0);
    assert.equal(result.clearSplitRightMax, 0);
    assert.equal(result.splitLeftMax, 0);
    assert.equal(result.splitRightMax, 0);
    assert.ok(result.styledDifference > 1);
    measurements[view] = result;
    await page.locator('#split').click();
    console.log(view, result);
  }
  const encoder = await ctx.newPage();
  for (const [name, data] of Object.entries(photos)) {
    const jpg = await encoder.evaluate(async (s) => {
      const a = await createImageBitmap(await (await fetch('data:image/png;base64,' + s)).blob());
      const c = document.createElement('canvas');
      c.width = a.width;
      c.height = a.height;
      c.getContext('2d').drawImage(a, 0, 0);
      a.close();
      return c.toDataURL('image/jpeg', 0.94).split(',')[1];
    }, data);
    await writeFile(join(output, name + '.jpg'), Buffer.from(jpg, 'base64'));
  }
  const board = await encoder.evaluate(async (pictures) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1536;
    canvas.height = 590;
    const c = canvas.getContext('2d');
    c.fillStyle = '#f4f0dc';
    c.fillRect(0, 0, canvas.width, canvas.height);
    const labels = ['原图', '晴绘', '柔彩'];
    for (const [i, look] of ['raw', 'clear', 'paper'].entries()) {
      const x = i * 512;
      for (const [r, view] of ['island', 'porch'].entries()) {
        const img = await createImageBitmap(
          await (await fetch('data:image/png;base64,' + pictures[view + '-' + look])).blob(),
        );
        const h = r === 0 ? 620 : 480,
          w = (h * 510) / 269;
        c.drawImage(img, (img.width - w) / 2, r === 0 ? 48 : 154, w, h, x, 48 + r * 270, 510, 269);
        img.close();
      }
      c.fillStyle = '#2b443f';
      c.font = '600 24px "Songti SC",serif';
      c.fillText(labels[i], x + 18, 32);
    }
    return canvas.toDataURL('image/jpeg', 0.94).split(',')[1];
  }, photos);
  await writeFile(join(output, 'comparison.jpg'), Buffer.from(board, 'base64'));
  await encoder.close();
  await page.bringToFront();
  const orig = await probe();
  await page.mouse.move(600, 330);
  await page.mouse.down();
  await page.mouse.move(676, 355, { steps: 4 });
  await page.mouse.up();
  await settle();
  assert.notDeepEqual((await probe()).position, orig.position);
  await page.locator('#pause').click();
  await settle();
  assert.ok((await probe()).time > orig.time);
  await page.locator('[data-look="raw"]').click();
  assert.ok(await page.locator('#split').isDisabled());
  await ctx.close();
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
    offline: true,
  });
  const phone = await mobile.newPage();
  watch(phone);
  await phone.goto(source);
  await phone.waitForSelector('canvas[data-ready=true]');
  assert.equal(await phone.evaluate(() => typeof window.hanashioReview), 'undefined');
  await phone.locator('[data-view="porch"]').tap();
  await phone.locator('[data-look="paper"]').tap();
  await phone.locator('#split').tap();
  await phone.locator('#pause').tap();
  assert.equal(await phone.locator('#split').getAttribute('aria-pressed'), 'true');
  assert.equal(await phone.locator('#pause').getAttribute('aria-pressed'), 'true');
  await phone.screenshot({ path: join(output, 'phone.jpg'), type: 'jpeg', quality: 88 });
  await mobile.close();
  assert.deepEqual(errors, []);
  assert.ok([...requests].every((p) => ['file:', 'data:', 'about:'].includes(p)));
  const report = {
    htmlSha256: createHash('sha256')
      .update(await readFile(file))
      .digest('hex'),
    browser: browser.version(),
    viewport: [1180, 740],
    renderer: 'SwiftShader',
    fixedTimeSeconds: 4,
    measurements,
    phoneViewport: [390, 844],
    requestSchemes: [...requests],
    errors,
  };
  await writeFile(join(output, 'measurements.json'), JSON.stringify(report, null, 2) + '\n');
} finally {
  await browser.close();
}
