// Render the same game saves and input on two offline builds. The regular game
// owns the entire HUD state; the only fixture input is its persistent save slot.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const [oldFile, newFile, output] = process.argv.slice(2);
if (!output) throw Error('Usage: node hud-capture.mjs BEFORE.html AFTER.html NEW_DIRECTORY');
await mkdir(output);
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const captures = {};
const startTime = new Date('2026-12-05T00:00:00Z');
const names = ['.tw-player', '.tw-locale', '.tw-quest', '.tw-hotbar', '.tw-help', '.tw-tools'];
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');

function inspect(selectors) {
  return selectors.map((sel) => {
    const r = document.querySelector(sel).getBoundingClientRect();
    return [sel, r.left, r.top, r.right, r.bottom].map((v) => (typeof v === 'number' ? Math.round(v) : v));
  });
}
function intact(boxes, width, height) {
  for (let i = 0; i < boxes.length; i++) {
    const [id, x, y, right, bottom] = boxes[i];
    assert.ok(x >= 0 && y >= 0 && right <= width && bottom <= height, id + ' outside viewport');
    for (const [other, a, b, c, d] of boxes.slice(i + 1)) {
      assert.ok(x >= c || right <= a || y >= d || bottom <= b, id + ' overlaps ' + other);
    }
  }
}

try {
  for (const [edition, file] of [
    ['before', oldFile],
    ['after', newFile],
  ]) {
    const stats = { sha256: hash(await readFile(file)), layouts: {} };
    captures[edition] = stats;
    for (const [label, width, height, touch, combat] of [
      ['square', 1152, 720, false, false],
      ['combat', 1152, 720, false, true],
      ['phone', 390, 844, true, false],
      ['narrow', 320, 640, true, false],
      ['landscape', 844, 390, true, false],
    ]) {
      const context = await browser.newContext({
        offline: true,
        viewport: { width, height },
        deviceScaleFactor: 1,
        hasTouch: touch,
        isMobile: touch,
      });
      if (combat)
        await context.addInitScript(() => {
          localStorage.setItem(
            'jamforge.tidewatch.v1',
            JSON.stringify({
              version: 1,
              cameraYaw: 0,
              viewDistance: 95,
              player: { x: 0, z: -35, yaw: 0, hp: 50, level: 1, xp: 22, loot: 0, quest: 'active' },
            }),
          );
        });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.clock.install({ time: startTime });
      await page.goto(pathToFileURL(resolve(file)).href);
      await page.waitForSelector('#play[data-ready=true]');
      await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 250)));
      const activate = async (locator) => (touch ? locator.tap() : locator.click());
      if (combat) {
        await page.keyboard.press('Tab');
        await page.clock.fastForward(100);
        assert.ok(await page.locator('.tw-target').isVisible());
      }
      const boxes = await page.evaluate(inspect, names);
      if (edition === 'after') intact(boxes, width, height);
      stats.layouts[label] = boxes;
      const snap = (key) =>
        page.screenshot({ path: join(output, edition + '-' + key + '.jpg'), type: 'jpeg', quality: 90 });
      await snap(label);
      if (combat) {
        assert.ok(await page.locator('[data-action=heal]').isDisabled());
        await activate(page.locator('[data-action=burst]'));
        await page.clock.fastForward(100);
        const burst = page.locator('[data-action=burst]');
        assert.ok(await burst.isDisabled());
        assert.ok(await burst.locator('.tw-seconds').isVisible());
        await snap('cooldown');
        await page.clock.runFor(3000);
        assert.ok(await burst.isEnabled());
      }
      if (label === 'square' || label === 'phone' || label === 'narrow' || label === 'landscape') {
        await activate(page.locator('[data-part=questButton]'));
        await page.clock.fastForward(50);
        assert.ok(await page.locator('[role=dialog]').isVisible());
        assert.equal(await page.evaluate(() => document.activeElement?.dataset.part), 'primary');
        await snap(label + '-journal');
        await activate(page.locator('[data-part=primary]'));
        await page.clock.fastForward(50);
        assert.equal(await page.locator('[role=dialog]').isVisible(), false);
        await activate(page.locator('[data-part=help] summary'));
        assert.equal(await page.locator('[data-part=help]').getAttribute('open'), '');
        await activate(page.locator('[data-part=help] summary'));
        const view = page.locator('[data-part=viewDistance]');
        const old = await view.innerText();
        await activate(page.locator('[data-part=view]'));
        await page.clock.fastForward(100);
        assert.notEqual(await view.innerText(), old);
      }
      assert.deepEqual(errors, []);
      await context.close();
    }
  }
  await writeFile(join(output, 'measurements.json'), JSON.stringify(captures, null, 2) + '\n');
} finally {
  await browser.close();
}
