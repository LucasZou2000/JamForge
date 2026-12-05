// Drive the shipped keyboard controls; the optional review URL exposes read-only measurements.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile, readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
const out = process.argv[2];
if (!out) throw new Error('Pass a new output directory');
await mkdir(out);
const root = fileURLToPath(new URL('./', import.meta.url));
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex');
const pins = {};
// The round-hand study ships with the portrait viewer. The public game never requests it.
const isGameAsset = (file) =>
  /\.(js|html|css)$/.test(file) && !file.endsWith('.test.js') && !file.startsWith('gallery.') && file !== 'prototype-hand.js';
for (const file of (await readdir(root)).filter(isGameAsset).sort()) {
  pins[file] = digest(await readFile(join(root, file)));
}
const offlineHash = process.argv[3] ? digest(await readFile(process.argv[3])) : null;
const files = new Map();
for (const file of [...Object.keys(pins), 'node_modules/three/build/three.module.js', 'node_modules/three/build/three.core.js']) {
  files.set('/' + file, await readFile(join(root, file)));
}
const server = createServer((req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  const file = path === '/' ? '/index.html' : path;
  const body = files.get(file);
  if (!body) {
    res.writeHead(404).end();
    return;
  }
  const type = file.endsWith('.css') ? 'text/css' : file.endsWith('.html') ? 'text/html' : 'text/javascript';
  res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' }).end(body);
});
await new Promise((ok, fail) => server.once('error', fail).listen(0, '127.0.0.1', ok));
const nativeGpu = process.env.REVIEW_GPU === 'native';
const browser = await chromium
  .launch({
    channel: process.env.CAPTURE_CHANNEL || undefined,
    executablePath: process.env.CHROME_PATH || undefined,
    args: nativeGpu ? [] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  })
  .catch((e) => {
    server.close();
    throw e;
  });
const errors = [];
const trace = [];
const softwareCaptureWaitMs = {};
async function capture(tab, filename, quality = 88) {
  if (!nativeGpu) {
    const begin = performance.now();
    // Fast-forwarded input can queue many frames ahead of SwiftShader. Drain the queued
    // WebGL work before asking the compositor to capture the canvas and the overlaid HUD.
    await tab.evaluate(() => {
      const gl = document.querySelector('#play').getContext('webgl2');
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
      if (gl.isContextLost()) throw new Error('WebGL context lost before evidence capture');
    });
    softwareCaptureWaitMs[filename] = Math.round(performance.now() - begin);
  }
  await tab.screenshot({ path: join(out, filename), type: 'jpeg', quality });
}
try {
  const { port } = server.address();
  const url = 'http://127.0.0.1:' + port + '/';
  const ctx = await browser.newContext({ viewport: { width: 1152, height: 720 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  async function ensureReady(tab) {
    try {
      await tab.waitForSelector('#play[data-ready="true"]');
    } catch (e) {
      throw new Error('Game startup failed: ' + await tab.locator('#boot').textContent() + ' / ' + errors.join(' | '), { cause: e });
    }
  }
  const initialBodies = new Map();
  function recordResponse(response) {
    const pathname = new URL(response.url()).pathname;
    const file = pathname === '/' ? 'index.html' : pathname.slice(1);
    if (Object.hasOwn(pins, file)) initialBodies.set(file, response.body().then(digest));
  }
  page.on('response', recordResponse);
  await page.goto(url);
  await ensureReady(page);
  page.off('response', recordResponse);
  for (const file of Object.keys(pins)) assert.equal(await initialBodies.get(file), pins[file], file);
  assert.equal(await page.evaluate(() => typeof window.tidewatchReview), 'undefined');
  await capture(page, 'city.jpg');
  await page.goto('about:blank');
  await page.clock.install({ time: new Date('2026-12-05T00:00:00Z') });
  await page.goto(url + '?review');
  await ensureReady(page);
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 400)));
  const probe = () => page.evaluate(() => window.tidewatchReview());
  const step = (ms = 120) => page.clock.fastForward(ms);
  async function press(key) {
    await page.keyboard.press(key);
    await step(50);
  }
  async function record(name) {
    const p = await probe();
    trace.push({
      name,
      position: [p.state.x, p.state.z],
      zone: p.state.zone,
      quest: p.state.quest,
      level: p.state.level,
      xp: p.state.xp,
      loot: p.state.loot,
      hp: p.state.hp,
      range: p.far,
      draws: p.draws,
      triangles: p.triangles,
    });
    console.log(name, p.state.quest, p.state.level, p.state.hp);
    return p;
  }
  const initial = await record('city entry');
  assert.ok(initial.skinned >= 3);
  const sceneID = initial.scene;
  await press('e');
  assert.equal((await probe()).state.dialog, null);
  await press('v');
  await step();
  assert.equal((await probe()).far, 145);
  await press('v');
  await step();
  assert.equal((await probe()).far, 55);
  await record('short view');
  await press('v');
  await step();
  const held = new Set();
  async function hold(wanted) {
    for (const k of [...held])
      if (!wanted.includes(k)) {
        await page.keyboard.up(k);
        held.delete(k);
      }
    for (const k of wanted)
      if (!held.has(k)) {
        await page.keyboard.down(k);
        held.add(k);
      }
  }
  async function turnTo(angle) {
    for (let i = 0; i < 40; i++) {
      const delta = angle - (await probe()).yaw;
      const signed = Math.atan2(Math.sin(delta), Math.cos(delta));
      if (Math.abs(signed) < 0.05) {
        await hold([]);
        return;
      }
      await hold([signed > 0 ? 'ArrowLeft' : 'ArrowRight']);
      await step(Math.max(20, Math.min(150, Math.abs(signed) * 500)));
    }
    throw new Error('camera turn timed out');
  }
  async function walk(x, z, tolerance = 0.52) {
    let previous = null,
      stalled = 0;
    for (let i = 0; i < 350; i++) {
      const { state, yaw } = await probe(),
        dx = x - state.x,
        dz = z - state.z;
      if (Math.hypot(dx, dz) <= tolerance) {
        await hold([]);
        return;
      }
      assert.ok(!state.dead, 'player died walking');
      const wanted = [];
      const side = dx * Math.cos(yaw) - dz * Math.sin(yaw);
      const forward = -dx * Math.sin(yaw) - dz * Math.cos(yaw);
      if (Math.abs(side) > 0.27) wanted.push(side > 0 ? 'd' : 'a');
      if (Math.abs(forward) > 0.27) wanted.push(forward > 0 ? 'w' : 's');
      const coord = state.x.toFixed(2) + ',' + state.z.toFixed(2);
      stalled = coord === previous ? stalled + 1 : 0;
      previous = coord;
      assert.ok(stalled < 9, 'walk blocked at ' + coord + ' towards ' + x + ',' + z);
      await hold(wanted);
      await step(Math.hypot(dx, dz) < 1.4 ? 65 : 155);
    }
    throw new Error('walk timed out');
  }
  await walk(1.4, 11.8);
  await press('e');
  assert.ok((await probe()).state.dialog);
  await press('e');
  assert.equal((await record('quest accepted')).state.quest, 'active');
  await press('j');
  assert.ok((await probe()).state.journal);
  await press('Escape');
  await walk(0, 3);
  await walk(0, -14);
  assert.equal((await record('through north gate')).state.zone, '琥珀荒原');
  await walk(0, -28);
  async function fight(id) {
    const before = await probe();
    for (let i = 0; i < 4; i++) {
      await press('Tab');
      const reached = await probe();
      if (reached.mobs[id].hp && reached.state.target) {
        // The normal auto-target picks the nearest living creature; confirm the actual damaged ID below.
        break;
      }
    }
    await press('2');
    if (id === 0) {
      await step(120);
      await capture(page, 'field.jpg');
    }
    for (let i = 0; i < 125; i++) {
      let p = await probe();
      if (!p.mobs[id].hp) break;
      if (i % 7 === 0) await press('1');
      if (i % 24 === 0) await press('2');
      if (i === 53 && p.mobs[id].hp === before.mobs[id].hp) throw new Error('target did not take damage');
      await step();
    }
    const p = await probe();
    assert.equal(p.mobs[id].hp, 0, 'enemy ' + id + ' survived');
    const drop = p.mobs[id];
    await walk(drop.x, drop.z, 1.7);
    await press('e');
    assert.equal((await probe()).mobs[id].drop, false);
  }
  await fight(0);
  assert.equal((await record('first fragment')).state.loot, 1);
  await walk(-4.6, -36);
  await fight(1);
  const ready = await record('second fragment');
  assert.equal(ready.state.quest, 'ready');
  assert.equal(ready.state.level, 2);
  assert.ok(!ready.state.skills[2].locked);
  assert.equal(ready.scene, sceneID);
  await turnTo(Math.PI);
  await walk(0, -21);
  await capture(page, 'gate-return.jpg');
  await walk(0, 3);
  await walk(1.5, 11.4);
  await press('e');
  await press('e');
  const complete = await record('reward delivered');
  assert.equal(complete.state.quest, 'complete');
  assert.equal(complete.state.loot, 0);
  assert.equal(complete.scene, sceneID);
  await capture(page, 'return.jpg');
  await page.clock.resume();
  await page.reload();
  await ensureReady(page);
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 400)));
  assert.equal((await record('restore after reload')).state.quest, 'complete');
  await turnTo(0);
  // Revisit the field after completing the quest and exercise the unlocked ability and revival.
  await walk(0, 2);
  await walk(0, -25);
  await walk(3.5, -44);
  for (let i = 0; i < 120 && (await probe()).state.hp > (await probe()).state.maxHp - 16; i++)
    await step(170);
  const wounded = await record('enemy damage');
  assert.ok(wounded.state.hp > 0 && wounded.state.hp < wounded.state.maxHp);
  await press('3');
  const healed = await record('level two heal');
  assert.ok(healed.state.hp > wounded.state.hp && healed.state.skills[2].cooldown > 0);
  for (let i = 0; i < 275 && !(await probe()).state.dead; i++) await step(170);
  assert.ok((await record('defeat')).state.dead);
  await press('r');
  const revived = await record('revival in city');
  assert.equal(revived.state.dead, false);
  assert.equal(revived.state.zone, '潮望城');
  assert.equal(revived.state.quest, 'complete');
  await ctx.close();
  // Two ordinary tabs share the slot. A stale tab closing must preserve the newer checkpoint.
  const shared = await browser.newContext({ viewport: { width: 640, height: 360 } });
  const activePage = await shared.newPage();
  const watchFailure = (tab) => {
    tab.on('pageerror', (e) => errors.push(String(e)));
    tab.on('requestfailed', (r) => errors.push(r.url() + ': ' + r.failure()?.errorText));
  };
  watchFailure(activePage);
  await activePage.clock.install();
  await activePage.bringToFront();
  await activePage.goto(url);
  await ensureReady(activePage);
  await activePage.clock.pauseAt(new Date(await activePage.evaluate(() => Date.now() + 200)));
  const stalePage = await shared.newPage();
  watchFailure(stalePage);
  await stalePage.bringToFront();
  await stalePage.goto(url);
  // Playwright shares its clock between tabs. Advance the second page through its first frame.
  await stalePage.locator('#hud > *').first().waitFor({ state: 'attached' });
  await stalePage.clock.runFor(160);
  await ensureReady(stalePage);
  await activePage.bringToFront();
  await activePage.keyboard.press('v');
  const savedRange = (tab) => tab.evaluate(() => JSON.parse(localStorage.getItem('jamforge.tidewatch.v1')).viewDistance);
  assert.equal(await savedRange(activePage), 145);
  await stalePage.goto('about:blank');
  assert.equal(await savedRange(activePage), 145);
  await shared.close();
  let offline = null;
  if (process.argv[3]) {
    const mobile = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
      deviceScaleFactor: 1,
      offline: true,
    });
    const handset = await mobile.newPage();
    const requests = [];
    handset.on('request', (r) => requests.push(r.url().split(':')[0]));
    handset.on('pageerror', (e) => errors.push(String(e)));
    const file = pathToFileURL(resolve(process.argv[3])).href;
    await handset.goto(file);
    await ensureReady(handset);
    await capture(handset, 'phone.jpg', 86);
    await handset.locator('button[data-action="journal"]').first().tap();
    await handset.locator('.tw-paper-actions [data-part="primary"]').tap();
    await handset.goto('about:blank');
    await handset.clock.install();
    await handset.goto(file + '?review');
    await ensureReady(handset);
    await handset.clock.pauseAt(new Date(await handset.evaluate(() => Date.now() + 400)));
    const box = await handset.locator('#stick').boundingBox();
    assert.ok(box);
    const cdp = await mobile.newCDPSession(handset);
    const phoneProbe = () => handset.evaluate(() => window.tidewatchReview());
    const phoneStart = await phoneProbe();
    const before = phoneStart.state.z;
    assert.ok(Math.abs(phoneStart.framing.warden) < 0.94, 'opening Warden outside the phone frame');
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 - 24 }],
    });
    for (let i = 0; i < 4; i++) await handset.clock.fastForward(100);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    const after = (await phoneProbe()).state.z;
    assert.ok(before - after > 1.0, 'touch joystick did not move the player');
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 - 28 }],
    });
    for (let i = 0; i < 65 && (await phoneProbe()).state.z > -28; i++) await handset.clock.fastForward(160);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    assert.ok((await phoneProbe()).state.z < -27, 'touch route failed to cross the gate');
    await handset.locator('button[data-action="target"]').tap({ force: true });
    for (let i = 0; i < 8; i++) await handset.clock.fastForward(120);
    const phoneFight = await phoneProbe();
    assert.ok(phoneFight.state.target);
    assert.ok(Math.abs(phoneFight.framing.player) < 0.62 && Math.abs(phoneFight.framing.target) < 0.86,
      'phone combat should keep both the player and target on screen');
    await capture(handset, 'phone-combat.jpg', 86);
    assert.ok(requests.every((scheme) => scheme === 'file' || scheme === 'data' || scheme === 'about'));
    offline = {
      viewport: [390, 844],
      network: 'offline',
      htmlSha256: offlineHash,
      requestSchemes: [...new Set(requests)],
      touchTravelMetres: before - after,
      combatFrameNDC: phoneFight.framing,
    };
    await mobile.close();
    assert.equal(digest(await readFile(process.argv[3])), offlineHash);
  }
  for (const [file, expected] of Object.entries(pins)) {
    assert.equal(digest(await readFile(join(root, file))), expected, 'source changed during replay: ' + file);
  }
  assert.deepEqual(errors, []);
  await writeFile(
    join(out, 'run.json'),
    JSON.stringify(
      {
        browser: browser.version(),
        viewport: [1152, 720],
        mode: 'normal public keyboard controls; review clock drives display time; ' + (nativeGpu ? 'browser default WebGL' : 'software WebGL') + '; no frame-time claim',
        ...(!nativeGpu && { softwareCaptureWaitMs }),
        skinned: initial.skinned,
        trace,
        staleTabPreservedSave: true,
        servedSha256: pins,
        offline,
        errors,
      },
      null,
      2,
    ) + '\n',
  );
  console.log(join(out, 'run.json'));
} finally {
  await browser.close();
  server.close();
}
