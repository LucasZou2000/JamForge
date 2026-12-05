// With Tidewatch served locally, run: node portrait/apprentice/hand-study.mjs NEW_DIRECTORY GAME_URL
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { chromium } from 'playwright';

const [output, gameUrl] = process.argv.slice(2);
if (!output || !gameUrl) throw new Error('Pass a new output directory and the locally served Tidewatch URL.');
const out = resolve(output);
await mkdir(out);
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  channel: process.env.CHROME_PATH ? undefined : process.env.CAPTURE_CHANNEL || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
});
const report = { browser: browser.version(), cameras: [] };
const styles = ['detailed', 'round'];
const errors = [];
try {
  for (const [width, height] of [
    [1152, 720],
    [390, 844],
  ]) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('requestfailed', (r) => errors.push(r.url() + ' ' + r.failure()?.errorText));
    await page.goto(new URL('?review', gameUrl).href);
    await page.waitForFunction(
      () => window.tidewatchReview || document.querySelector('#boot')?.textContent.startsWith('无法'),
      undefined, { timeout: 60_000 },
    );
    const bootError = await page.evaluate(() => window.tidewatchReview ? '' : document.querySelector('#boot').textContent);
    assert.equal(bootError, '');
    // Capture the actual opening camera and world during this isolated browser run.
    // Only this page replaces the player with a mounted bust. The shipped game never imports this fixture.
    const capture = await page.evaluate(async (styles) => {
      const T = await import('three');
      const { apprentice } = await import('./portrait/apprentice/apprentice.js');
      const { applySunnyFinish } = await import('./sunny-light.js');
      const { scene, camera, renderer } = await new Promise((resolve) => {
        const previous = T.Scene.prototype.onAfterRender;
        const descriptor = Object.getOwnPropertyDescriptor(T.Scene.prototype, 'onAfterRender');
        T.Scene.prototype.onAfterRender = function (renderer, scene, camera, ...rest) {
          previous.call(this, renderer, scene, camera, ...rest);
          if (!scene.getObjectByName('Tidewatch player')) return;
          if (descriptor) Object.defineProperty(T.Scene.prototype, 'onAfterRender', descriptor);
          else delete T.Scene.prototype.onAfterRender;
          resolve({ scene, camera, renderer });
        };
      });
      const player = scene.getObjectByName('Tidewatch player');
      player.visible = false;
      const pedestal = new T.Mesh(
        new T.CylinderGeometry(0.29, 0.35, 0.36, 16),
        new T.MeshStandardMaterial({ color: 0x665846 }),
      );
      pedestal.position.copy(player.position);
      pedestal.position.y += 0.18;
      pedestal.castShadow = pedestal.receiveShadow = true;
      scene.add(pedestal);
      const w = renderer.domElement.width,
        h = renderer.domElement.height;
      const bitmap = document.createElement('canvas');
      bitmap.width = w;
      bitmap.height = h;
      const ctx = bitmap.getContext('2d', { willReadFrequently: true });
      const samples = {};
      const frames = [];
      for (const handStyle of styles) {
        const { model, pose } = apprentice({ handStyle });
        model.position.copy(player.position);
        model.position.y += 0.46; // The base of the coat is 0.10 m below its origin.
        model.rotation.y = 0.28;
        applySunnyFinish(model.material);
        scene.add(model);
        pose(1);
        renderer.shadowMap.needsUpdate = true;
        renderer.render(scene, camera);
        ctx.drawImage(renderer.domElement, 0, 0);
        frames.push(ctx.getImageData(0, 0, w, h).data);
        const g = model.geometry;
        function bounds(first, end) {
          const lo = new T.Vector2(Infinity, Infinity),
            hi = new T.Vector2(-Infinity, -Infinity);
          const point = new T.Vector3(),
            pixel = new T.Vector2();
          const ids = new Set(g.index.array.subarray(first, end));
          for (const id of ids) {
            model.localToWorld(model.getVertexPosition(id, point)).project(camera);
            pixel.set(((point.x + 1) * w) / 2, ((1 - point.y) * h) / 2);
            lo.min(pixel);
            hi.max(pixel);
          }
          return [Math.floor(lo.x), Math.floor(lo.y), Math.ceil(hi.x), Math.ceil(hi.y)];
        }
        function part(name) {
          const [first, end] = model.userData.fitRegions[name];
          return {
            vertices: new Set(g.index.array.subarray(first, end)).size,
            triangles: (end - first) / 3,
            bounds: bounds(first, end),
          };
        }
        samples[handStyle] = {
          png: bitmap.toDataURL('image/png').split(',')[1],
          triangles: g.index.count / 3,
          vertices: g.attributes.position.count,
          bones: model.skeleton.bones.length,
          hand: part('hand'),
          freeHand: part('freeHand'),
          body: bounds(0, g.index.count),
          sceneDraws: renderer.info.render.calls,
        };
        scene.remove(model);
        model.geometry.dispose();
        model.material.dispose();
        model.skeleton.dispose();
      }
      const boxes = styles.map((s) => samples[s].hand.bounds);
      const [left, top, right, bottom] = [
        Math.min(...boxes.map((b) => b[0])),
        Math.min(...boxes.map((b) => b[1])),
        Math.max(...boxes.map((b) => b[2])),
        Math.max(...boxes.map((b) => b[3])),
      ];
      let changed = 0;
      for (let y = top; y < bottom; y++)
        for (let x = left; x < right; x++) {
          const i = (y * w + x) * 4;
          if ([0, 1, 2].some((c) => Math.abs(frames[0][i + c] - frames[1][i + c]) > 8)) changed++;
        }
      return {
        width: w,
        height: h,
        camera: camera.position.toArray(),
        fov: camera.fov,
        samples,
        gripComparison: { pixelBounds: [left, top, right, bottom], pixelsChangedByMoreThan8: changed },
      };
    }, styles);
    assert.equal(capture.width, width);
    assert.equal(capture.height, height);
    assert.ok(capture.gripComparison.pixelsChangedByMoreThan8 > 0);
    assert.equal(capture.samples.round.sceneDraws, capture.samples.detailed.sceneDraws);
    for (const hand of styles) {
      const sample = capture.samples[hand];
      await writeFile(join(out, 'square-' + width + '-' + hand + '.png'), Buffer.from(sample.png, 'base64'));
      delete sample.png;
    }
    report.cameras.push(capture);
    await page.close();
  }
  const page = await browser.newPage({ viewport: { width: 440, height: 400 }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(new URL('portrait/apprentice/index.html', gameUrl).href);
  await page.waitForFunction(() => window.study?.ready);
  await page.addStyleTag({ content: 'header, footer {visibility:hidden}' });
  for (const hand of styles) {
    for (const [name, view, t, angle] of [
      ['middle', 'grip', 0.89, 0.28],
      ['raised', 'grip', 1.7, 0.28],
      ['rest', 'free', 0, -0.24],
    ]) {
      await page.evaluate(
        ({ hand, view, t, angle }) => {
          for (const [selector, value] of [
            ['hand', hand],
            ['view', view],
          ]) {
            const select = document.getElementById(selector);
            select.value = value;
            select.dispatchEvent(new Event('change'));
          }
          window.study.set(t, angle);
        },
        { hand, view, t, angle },
      );
      await page.screenshot({ path: join(out, name + '-' + hand + '.png') });
    }
  }
  assert.deepEqual(errors, []);
  await writeFile(join(out, 'hand-study.json'), JSON.stringify({ ...report, errors }, null, 2) + '\n');
  console.log(out, '— two gameplay cameras and six matched details');
} catch (error) {
  if (errors.length) console.error(errors.join('\n'));
  throw error;
} finally {
  await browser.close();
}
