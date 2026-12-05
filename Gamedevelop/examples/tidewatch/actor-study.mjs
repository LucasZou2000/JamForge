// Capture the public actor factory at reproducible poses and camera angles.
import { build } from 'esbuild';
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [destination, input] = process.argv.slice(2);
if (!destination) throw new Error('Usage: node actor-study.mjs OUTPUT_DIRECTORY [ACTOR_SOURCE_DIRECTORY]');
const source = input ? resolve(input) : fileURLToPath(new URL('.', import.meta.url));
const result = await build({
  stdin: {
    contents:
      "import * as T from 'three';import {createActor} from './actors.js';window.actorStudy={T,createActor};",
    resolveDir: source,
  },
  bundle: true,
  minify: true,
  format: 'iife',
  write: false,
});
await mkdir(destination, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
try {
  const page = await browser.newPage({ viewport: { width: 1080, height: 480 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setContent(
    '<html><style>*{box-sizing:border-box}html,body,figure{margin:0}body{display:flex;flex-wrap:wrap;background:#efe9db;color:#293b3d;font:15px Georgia,serif}figcaption{padding:11px 14px;border-top:1px solid #c6bfac}canvas,img{display:block}</style><body></body></html>',
  );
  await page.addScriptTag({ content: result.outputFiles[0].text });
  for (const mode of ['turn', 'portrait', 'action']) {
    await page.evaluate((mode) => {
      const { T, createActor } = window.actorStudy;
      const width = mode === 'action' ? 270 : 360,
        height = mode === 'portrait' ? 370 : 420;
      document.body.replaceChildren();
      const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
      r.setSize(width, height);
      r.setPixelRatio(1);
      r.toneMapping = T.ACESFilmicToneMapping;
      r.toneMappingExposure = 1.06;
      const sequence =
        mode === 'action'
          ? [
              ['Walk', [['walk', 0.47]], 0.67],
              [
                'Wind-up',
                [
                  ['walk', 0.47],
                  ['attack', 0.095],
                ],
                0.67,
              ],
              [
                'Cut',
                [
                  ['walk', 0.47],
                  ['attack', 0.216],
                ],
                0.67,
              ],
              [
                'Recover',
                [
                  ['walk', 0.47],
                  ['attack', 0.42],
                  ['walk', 0.08],
                ],
                0.67,
              ],
              [
                'Gather',
                [
                  ['idle', 0.47],
                  ['cast', 0.12],
                ],
                0.67,
              ],
              [
                'Release',
                [
                  ['idle', 0.47],
                  ['cast', 0.25],
                ],
                0.67,
              ],
              [
                'Settle',
                [
                  ['idle', 0.47],
                  ['cast', 0.42],
                  ['idle', 0.08],
                ],
                0.67,
              ],
              [
                'Return to walk',
                [
                  ['idle', 0.47],
                  ['cast', 0.42],
                  ['walk', 0.24],
                ],
                0.67,
              ],
            ]
          : (mode === 'portrait'
              ? [
                  ['Front', 0],
                  ['Three-quarter', 0.75],
                  ['Profile', 1.54],
                ]
              : [
                  ['Front / 3-4', 0.32],
                  ['Profile', 1.54],
                  ['Follow', 2.91],
                ]
            ).map(([title, a]) => [title, [['idle', 0.3]], a]);
      for (const [name, states, angle] of sequence) {
        const portrait = mode === 'portrait';
        const scene = new T.Scene();
        scene.background = new T.Color('#e7e5d6');
        const a = createActor('player');
        scene.add(a.root);
        for (const [state, duration] of states) {
          let left = duration;
          while (left > 1e-7) {
            const step = Math.min(1 / 60, left);
            a.update(step, state, state === 'walk' || state === 'attack' ? step * 4.1 : 0);
            left -= step;
          }
        }
        const extent = portrait ? 0.37 : mode === 'action' ? 1.38 : 1.13,
          aim = portrait ? 1.75 : 0.99;
        const cam = new T.OrthographicCamera(
          (-extent * width) / height,
          (extent * width) / height,
          extent,
          -extent,
          0.1,
          20,
        );
        cam.position.set(4 * Math.sin(angle), aim + (portrait ? 0.06 : 0.32), -4 * Math.cos(angle));
        cam.lookAt(0, aim, 0);
        const sky = new T.HemisphereLight('#ffefda', '#d9e1f1', 1.8);
        scene.add(sky);
        const key = new T.DirectionalLight('#fff3dc', 2.05);
        key.position.set(-2.2, 4, -3);
        const rim = new T.DirectionalLight('#ffdfb3', 0.6);
        rim.position.set(1.5, 2, 2.5);
        scene.add(key, rim);
        r.render(scene, cam);
        const fig = document.createElement('figure'),
          image = document.createElement('img'),
          cap = document.createElement('figcaption');
        image.src = r.domElement.toDataURL();
        cap.textContent = name;
        fig.append(image, cap);
        document.body.append(fig);
        a.dispose();
      }
      r.dispose();
    }, mode);
    await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
    await page.locator('body').screenshot({ path: join(destination, mode + '.jpg'), quality: 92 });
  }
  if (errors.length) throw new Error(errors.join('\n'));
} finally {
  await browser.close();
}
