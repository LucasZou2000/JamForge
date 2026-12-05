// Capture natural rAF cadence while two offline Tidewatch builds follow the same walking route.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [baseline, final, destination] = process.argv.slice(2);
if (!destination)
  throw new Error('Usage: node sunny-walk-profile.mjs BASELINE.html FINAL.html NEW_OUTPUT_DIR');
const require = process.env.PLAYWRIGHT_ROOT
  ? createRequire(join(resolve(process.env.PLAYWRIGHT_ROOT), 'bench.cjs'))
  : createRequire(import.meta.url);
const { chromium } = require('playwright');
const files = { baseline, sunny: final };
const route = { x: 0, startZ: 14, turnZ: -26 };
const out = resolve(destination);
await mkdir(out);
const sha = async (path) =>
  createHash('sha256')
    .update(await readFile(path))
    .digest('hex');
function stats(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const at = (p) => sorted[Math.ceil(sorted.length * p) - 1];
  return {
    intervals: sorted.length,
    medianMs: at(0.5),
    p95Ms: at(0.95),
    over33Ms: sorted.filter((v) => v > 33).length,
    maxMs: at(1),
  };
}

function install() {
  const read = () => {
    const { state, yaw, camera, far, scene } = window.tidewatchReview();
    return { x: state.x, z: state.z, hp: state.hp, zone: state.zone, yaw, camera, far, scene };
  };
  window.walkRead = read;
  // Schedule on real browser rAF without wrapping the production callback, GPU or clocks.
  window.walkBegin = (target) => {
    const origin = read();
    const sign = Math.sign(target - origin.z);
    const samples = [],
      trace = [];
    const maxWallMs = 15000;
    let previous,
      started,
      current = origin,
      count = 0;
    const completion = new Promise((resolve, reject) => {
      function tick(stamp) {
        if (started === undefined) started = stamp;
        if (previous !== undefined) samples.push(Math.round((stamp - previous) * 1000) / 1000);
        previous = stamp;
        count++;
        // Collect positions sparsely over most of the route, then check each frame near the endpoint.
        if (count === 1 || count % 8 === 0 || Math.abs(target - current.z) < 1.3) {
          current = read();
          trace.push([count, current.x, current.z]);
          if ((current.z - target) * sign >= -1e-6) {
            const travel = Math.hypot(current.x - origin.x, current.z - origin.z);
            resolve({ origin, end: current, travel, trace, samples });
            return;
          }
        }
        if (stamp - started > maxWallMs) {
          reject(new Error('Route stalled at ' + JSON.stringify(current)));
          return;
        }
        requestAnimationFrame(tick);
      }
      window.addEventListener('keydown', () => requestAnimationFrame(tick), { once: true });
    });
    // The driver starts the sampler with the same trusted W keypress that starts the character.
    window.walkDone = completion;
  };
}

const report = {
  method:
    'Native Chrome requestAnimationFrame timestamp intervals during normal game updates. Read-only position probes, no clock replacement, forced readback or instrumentation of render submissions. These intervals approximate presentation cadence; they do not measure actual screen presentation or isolate GPU time.',
  route,
  viewport: [1152, 720],
  dpr: 1,
  warmupMs: 1600,
  order: ['baseline', 'sunny', 'sunny', 'baseline'],
  rounds: [],
  baselineSha256: await sha(baseline),
  finalSha256: await sha(final),
};
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
report.browser = browser.version();
try {
  for (const [index, build] of report.order.entries()) {
    const ctx = await browser.newContext({
      viewport: { width: 1152, height: 720 },
      deviceScaleFactor: 1,
      offline: true,
    });
    try {
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.addInitScript((route) => {
        localStorage.setItem(
          'jamforge.tidewatch.v1',
          JSON.stringify({
            version: 1,
            cameraYaw: 0,
            viewDistance: 95,
            player: {
              x: route.x,
              z: route.startZ,
              yaw: 0,
              hp: 77,
              level: 1,
              xp: 0,
              loot: 0,
              quest: 'available',
            },
          }),
        );
      }, route);
      await page.goto(pathToFileURL(resolve(files[build])).href + '?review');
      await page.waitForSelector('#play[data-ready=true]');
      await page.evaluate(install);
      const hardware = await page.evaluate(() => {
        const gl = document.querySelector('#play').getContext('webgl2');
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        return {
          gpu: gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
          dpr: devicePixelRatio,
          visible: document.visibilityState,
        };
      });
      assert.equal(hardware.visible, 'visible');
      assert.equal(hardware.dpr, 1);
      if (process.env.BENCHMARK_RENDERER)
        assert.match(hardware.gpu, new RegExp(process.env.BENCHMARK_RENDERER, 'i'));
      if (report.renderer) assert.equal(hardware.gpu, report.renderer);
      report.renderer = hardware.gpu;
      await page.waitForTimeout(report.warmupMs);
      const start = await page.evaluate(() => window.walkRead());
      assert.deepEqual([start.x, start.z, start.yaw, start.far], [0, 14, 0, 95]);
      const walk = async (target) => {
        await page.evaluate((target) => window.walkBegin(target), target);
        await page.keyboard.down('w');
        let leg;
        try {
          leg = await page.evaluate(() => window.walkDone);
        } finally {
          await page.keyboard.up('w');
        }
        assert.ok(leg.samples.length > 50 && leg.samples.every((v) => v > 0));
        assert.ok(leg.travel >= 39.7 && leg.travel <= 40.5);
        assert.ok(Math.abs(leg.end.x) < 0.12 && Math.abs(leg.end.z - target) < 0.35);
        assert.equal(leg.end.hp, 77);
        assert.equal(leg.end.scene, start.scene);
        return { ...leg, stats: stats(leg.samples) };
      };
      const outward = await walk(route.turnZ);
      // Drag using the real orbit control, turn toward the skyline and walk forward through the gate again.
      await page.mouse.move(900, 350);
      await page.mouse.down();
      await page.mouse.move(900 - Math.PI / 0.005, 350, { steps: 7 });
      await page.mouse.up();
      const turned = await page.evaluate(() => window.walkRead());
      assert.ok(Math.abs(turned.yaw - Math.PI) < 0.005, 'Return camera yaw ' + turned.yaw);
      const returning = await walk(route.startZ);
      assert.notEqual(outward.end.zone, start.zone);
      assert.equal(returning.end.zone, start.zone);
      assert.deepEqual(errors, []);
      report.rounds.push({
        index: index + 1,
        build,
        outward,
        returning,
        combined: stats([...outward.samples, ...returning.samples]),
      });
      console.log(index + 1, build, JSON.stringify([outward.stats, returning.stats]));
      await writeFile(join(out, 'measurements.json'), JSON.stringify(report, null, 2) + '\n');
    } finally {
      await ctx.close();
    }
  }
  report.pooled = {};
  for (const build of ['baseline', 'sunny']) {
    const rounds = report.rounds.filter((r) => r.build === build);
    const outward = rounds.flatMap((r) => r.outward.samples);
    const returning = rounds.flatMap((r) => r.returning.samples);
    report.pooled[build] = {
      outward: stats(outward),
      returning: stats(returning),
      combined: stats([...outward, ...returning]),
    };
  }
  await writeFile(join(out, 'measurements.json'), JSON.stringify(report, null, 2) + '\n');
} finally {
  await browser.close();
}
