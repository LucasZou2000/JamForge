// Compare production offline builds. No game objects are written by the benchmark.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [before, after, destination] = process.argv.slice(2);
if (!before || !after || !destination)
  throw new Error('Usage: node sunny-benchmark.mjs BASELINE.html FINAL.html NEW_OUTPUT_DIRECTORY');
const require = process.env.PLAYWRIGHT_ROOT
  ? createRequire(join(resolve(process.env.PLAYWRIGHT_ROOT), 'benchmark.cjs'))
  : createRequire(import.meta.url);
const { chromium } = require('playwright');
const out = resolve(destination);
await mkdir(out);
const fixture = (x, z, yaw, range) => ({
  version: 1,
  cameraYaw: yaw,
  viewDistance: range,
  player: { x, z, yaw, hp: 77, level: 1, xp: 0, loot: 0, quest: 'available' },
});
const views = [
  { id: 'square', size: [1152, 720], save: fixture(0, 14, 0, 95) },
  { id: 'market', size: [1152, 720], save: fixture(0, 12.5, 0.8, 55) },
  { id: 'return', size: [1152, 720], save: fixture(0, -13, Math.PI, 145) },
  { id: 'portrait', size: [390, 844], save: fixture(0, 12.5, 0.8, 55) },
];
const variants = [
  { id: 'baseline', file: before, query: 'review' },
  { id: 'sunny', file: after, query: 'review' },
  { id: 'fullPlants', file: after, query: 'review&fullPlants' },
];
const SAMPLES = 25,
  ROUNDS = 3;
const expectedRenderer = process.env.BENCHMARK_RENDERER
  ? new RegExp(process.env.BENCHMARK_RENDERER, 'i')
  : null;
const quantile = (values, p) => {
  const sorted = [...values].sort((a, b) => a - b);
  return Number(sorted[Math.ceil(sorted.length * p) - 1].toFixed(3));
};
const timings = (times) => ({ medianMs: quantile(times, 0.5), p95Ms: quantile(times, 0.95) });

// Keep a real clock for timing. Game-frame timestamps and its sea/actor clocks follow the test clock.
function installClock(save) {
  const realNow = performance.now.bind(performance);
  let time = 0,
    sequence = 0;
  const callbacks = new Map();
  Object.defineProperty(performance, 'now', { value: () => time, configurable: true });
  window.requestAnimationFrame = (callback) => {
    callbacks.set(++sequence, callback);
    return sequence;
  };
  window.cancelAnimationFrame = (id) => callbacks.delete(id);
  localStorage.setItem('jamforge.tidewatch.v1', JSON.stringify(save));
  const step = (advance = 0) => {
    time += advance;
    const frame = Array.from(callbacks.values());
    callbacks.clear();
    if (!frame.length) throw new Error('Missing game frame');
    for (const fn of frame) fn(time);
  };
  const wrap = () => {
    const canvas = document.querySelector('#play');
    const gl = canvas.getContext('webgl2');
    const pixel = new Uint8Array(4);
    const flush = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    const probe = () => {
      const v = window.tidewatchReview();
      return {
        player: [v.state.x, v.state.z],
        yaw: v.yaw,
        camera: v.camera,
        far: v.far,
        framing: v.framing,
        hp: v.state.hp,
        quest: v.state.quest,
        skinned: v.skinned,
        simulationMs: time,
      };
    };
    function measure(size) {
      const result = [];
      for (let i = 0; i < size; i++) {
        const start = realNow();
        step();
        flush();
        result.push(realNow() - start);
      }
      return result;
    }
    // Isolate counting from timing; capture draws for the entire finished frame, including full-screen passes.
    function submissions() {
      const count = { calls: 0, triangles: 0 };
      const methods = ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced'];
      const originals = methods.map((name) => gl[name]);
      try {
        methods.forEach((name, i) => {
          gl[name] = function (...a) {
            const n = name.includes('Arrays') ? a[2] : a[1];
            const instances = name.includes('Instanced') ? a.at(-1) : 1;
            const perInstance =
              a[0] === gl.TRIANGLES
                ? n / 3
                : a[0] === gl.TRIANGLE_STRIP || a[0] === gl.TRIANGLE_FAN
                  ? Math.max(0, n - 2)
                  : 0;
            count.calls++;
            count.triangles += perInstance * instances;
            return originals[i].apply(gl, a);
          };
        });
        step();
        flush();
      } finally {
        methods.forEach((name, i) => {
          gl[name] = originals[i];
        });
      }
      return count;
    }
    function picture() {
      step();
      const { width, height } = canvas;
      const pixels = new Uint8Array(width * height * 4);
      gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      let hash = 2166136261;
      for (const channel of pixels) hash = Math.imul(hash ^ channel, 16777619);
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      return {
        hash: (hash >>> 0).toString(16),
        renderer: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
        buffer: [width, height],
        data: canvas.toDataURL('image/jpeg', 0.93).split(',')[1],
      };
    }
    return { measure, submissions, probe, picture };
  };
  window.costFixture = { step, wrap };
}

const sha = async (path) =>
  createHash('sha256')
    .update(await readFile(path))
    .digest('hex');
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: [
    '--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows',
    '--disable-background-timer-throttling',
  ],
});
const report = {
  browser: browser.version(),
  renderer: null,
  devicePixelRatio: 1,
  baselineSha256: await sha(before),
  finalSha256: await sha(after),
  method:
    'Stationary production frame callback with cached shadows. Native elapsed time includes JavaScript, GPU completion synchronized by one-pixel readPixels and readback. Excludes compositor, vsync, cold program creation and moving-shadow updates.',
  rounds: ROUNDS,
  samplesPerRound: SAMPLES,
  warmupFrames: 24,
  frozenSimulationMs: 500,
  views: {},
};
try {
  for (const view of views) {
    const [width, height] = view.size,
      instances = [],
      observations = {};
    let pose;
    try {
      for (const v of variants) {
        const ctx = await browser.newContext({
          viewport: { width, height },
          deviceScaleFactor: 1,
          offline: true,
        });
        const page = await ctx.newPage();
        instances.push({ ctx, page, id: v.id });
        const errors = [];
        page.on('pageerror', (e) => errors.push(e.message));
        page.on('console', (m) => {
          if (m.type() === 'error') errors.push(m.text());
        });
        await page.addInitScript(installClock, view.save);
        await page.goto(pathToFileURL(resolve(v.file)).href + '?' + v.query);
        await page.waitForFunction(() => typeof window.tidewatchReview === 'function', undefined, {
          polling: 40,
          timeout: 30000,
        });
        await page.evaluate(() => {
          for (let i = 0; i < 30; i++) window.costFixture.step(1000 / 60);
          window.costFrame = window.costFixture.wrap();
          window.costFrame.measure(24);
        });
        const state = await page.evaluate(() => window.costFrame.probe());
        assert.deepEqual(
          state.player,
          [view.save.player.x, view.save.player.z],
          view.id + ' restored player',
        );
        assert.equal(state.yaw, view.save.cameraYaw);
        assert.equal(state.far, view.save.viewDistance);
        assert.ok(Math.abs(state.simulationMs - 500) < 1e-9);
        if (pose) assert.deepEqual(state, pose, view.id + ' camera and game state');
        else pose = state;
        const counts = await page.evaluate(() => window.costFrame.submissions());
        assert.ok(counts.calls > 1 && counts.triangles > 1000, 'Failed to observe WebGL draws');
        const pic = await page.evaluate(() => window.costFrame.picture());
        assert.deepEqual(pic.buffer, view.size);
        assert.equal(typeof pic.renderer, 'string', 'Unmasked renderer unavailable');
        if (expectedRenderer) assert.match(pic.renderer, expectedRenderer);
        if (report.renderer) assert.equal(pic.renderer, report.renderer);
        else report.renderer = pic.renderer;
        await writeFile(join(out, view.id + '-' + v.id + '.jpg'), Buffer.from(pic.data, 'base64'));
        observations[v.id] = { ...counts, framebufferHash: pic.hash, series: [], errors };
      }
      const orders = [];
      for (let round = 0; round < ROUNDS; round++) {
        const order = [];
        for (let offset = 0; offset < instances.length; offset++) {
          const { page, id } = instances[(offset + round) % instances.length];
          await page.bringToFront();
          const samples = await page.evaluate((n) => {
            window.costFrame.measure(3);
            return window.costFrame.measure(n);
          }, SAMPLES);
          assert.ok(samples.every((v) => Number.isFinite(v) && v > 0));
          observations[id].series.push({ ...timings(samples), samples });
          order.push(id);
        }
        orders.push(order);
      }
      for (const { page, id } of instances) {
        const o = observations[id];
        assert.deepEqual(await page.evaluate(() => window.costFrame.probe()), pose);
        const final = await page.evaluate(() => window.costFrame.picture().hash);
        assert.equal(final, o.framebufferHash, view.id + ' ' + id + ' repeated frozen frame');
        assert.deepEqual(o.errors, []);
        Object.assign(o, timings(o.series.flatMap((s) => s.samples)));
      }
      report.views[view.id] = { viewport: view.size, pose, orders, variants: observations };
      console.log(
        view.id,
        Object.fromEntries(
          Object.entries(observations).map(([k, v]) => [k, [v.calls, v.triangles, v.medianMs, v.p95Ms]]),
        ),
      );
      await writeFile(join(out, 'measurements.json'), JSON.stringify(report, null, 2) + '\n');
    } finally {
      for (const { ctx } of instances) await ctx.close();
    }
  }
} finally {
  await browser.close();
}
