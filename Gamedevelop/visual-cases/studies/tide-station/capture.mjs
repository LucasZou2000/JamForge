import { mkdir, readFile, readdir, rmdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';

const [, , jobPath, outputPath = 'test-results/model-review'] = process.argv;
if (!jobPath) throw new Error('Usage: node capture.mjs <job.json> [output-directory]');

const job = JSON.parse(await readFile(jobPath, 'utf8'));
const baseUrl = new URL(process.env.CAPTURE_BASE_URL || job.url);
const seen = new Set();
if (!job.readySelector || !Array.isArray(job.views) || !job.views.length) {
  throw new Error('The job needs a readySelector and at least one view');
}
for (const { name } of job.views) {
  if (typeof name !== 'string' || !/^[a-z0-9][a-z0-9-]*$/.test(name) || seen.has(name)) {
    throw new Error('Each view needs a unique lowercase filename stem. Got ' + name);
  }
  seen.add(name);
}

const require = createRequire(join(process.cwd(), 'package.json'));
const { chromium } = require('playwright');
const output = resolve(outputPath);
const viewport = job.viewport ?? { width: 1280, height: 720 };
const timeout = job.timeoutMs ?? 15000;

async function capture(context, view) {
  const url = new URL(baseUrl);
  for (const [key, value] of Object.entries(view.query ?? {})) url.searchParams.set(key, value);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(response.status() + ' ' + response.url());
  });
  page.on('requestfailed', (request) => {
    errors.push(request.failure()?.errorText + ' ' + request.url());
  });
  try {
    await page.goto(url.href, { waitUntil: 'load', timeout });
    const marker = page.locator(job.readySelector);
    await marker.waitFor({ state: 'visible', timeout });
    const observed = await marker.evaluate((element) => ({ ...element.dataset }));
    for (const [key, value] of Object.entries(view.expect ?? {})) {
      if (observed[key] !== String(value)) {
        throw new Error('Expected data attribute ' + key + '=' + value + ', observed ' + observed[key]);
      }
    }
    if (errors.length) throw new Error('Page reported errors');
    const file = view.name + '.png';
    await page.screenshot({ path: join(output, file), animations: 'disabled' });
    if (errors.length) throw new Error('Page reported errors while taking the screenshot');
    process.stdout.write(file + '\n');
    return { name: view.name, file, url: url.href, observed };
  } catch (error) {
    const details = [error.message, ...new Set(errors)].join('\n');
    throw new Error(view.name + ' (' + url.href + ')\n' + details);
  } finally {
    await page.close();
  }
}

await mkdir(output, { recursive: true });
const reservation = '.capture-in-progress';
const reservationPath = join(output, reservation);
try {
  await mkdir(reservationPath);
} catch (error) {
  if (error.code !== 'EEXIST') throw error;
  throw new Error('Capture output is already reserved. Choose another directory. ' + output);
}

try {
  const entries = await readdir(output);
  if (entries.some((entry) => entry !== reservation)) {
    throw new Error('Capture output already contains files. Choose an empty directory. ' + output);
  }
  const browser = await chromium.launch({
    channel: process.env.CAPTURE_CHANNEL || undefined,
    headless: process.env.CAPTURE_HEADED !== '1',
  });
  try {
    const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
    const views = [];
    for (const view of job.views) views.push(await capture(context, view));
    const report = { browser: browser.version(), viewport, deviceScaleFactor: 1, views };
    await writeFile(join(output, 'report.json'), JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
    process.stdout.write(join(output, 'report.json') + '\n');
  } finally {
    await browser.close();
  }
} finally {
  await rmdir(reservationPath);
}
