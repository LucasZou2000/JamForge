import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const [assetRoot, modules, chrome, sheet] = process.argv.slice(2);
if (!chrome) throw new Error('Usage: node interaction-playback.mjs ASSET_ROOT NODE_MODULES CHROME [SHEET.jpg]');
const { chromium } = await import(pathToFileURL(resolve(modules, 'playwright/index.mjs')));
const three = resolve(modules, 'three');
const intake = await readFile(new URL('../visual-asset-scouting/Assets.tsv', import.meta.url), 'utf8');
const [header, ...rows] = intake.trimEnd().split(/\r?\n/).map(line => line.split('\t'));
const localDirs = new Map(rows.map(row => [row[0], row[header.indexOf('local_dir')]]));
const files = new Map();

async function loadFile(id, name, file, member) {
  const source = join(assetRoot, localDirs.get(id), file);
  const buffer = member
    ? execFileSync('unzip', ['-p', source, member], { maxBuffer: 32 * 1024 * 1024 })
    : await readFile(source);
  files.set('/' + name + '.glb', buffer);
}

await loadFile('A02', 'movement', 'KayKit_Character_Animations_1.1.zip', '*/Rig_Medium_MovementBasic.glb');
await loadFile('A02', 'mannequin', 'KayKit_Character_Animations_1.1.zip', '*/Mannequin_Medium.glb');
await loadFile('H01', 'knight', 'source/KayKit-Character-Pack-Adventures-1.0-672074b73.zip', '*/Characters/gltf/Knight.glb');
await loadFile('H06', 'warrior', 'source/KayKit-Character-Pack-Skeletons-1.0-15b62b9ba.zip', '*/Characters/gltf/Skeleton_Warrior.glb');
await loadFile('A07', 'interpolation', 'files/glTF-Binary/InterpolationTest.glb');
await loadFile('A08', 'standard', 'Universal Animation Library 2[Standard].zip', '*/UAL2_Standard.glb');
await loadFile('A08', 'root-motion', 'Universal Animation Library 2[Standard].zip', '*/UAL2_Standard_RM.glb');
await loadFile('A13', 'cube', 'files/glTF-Binary/AnimatedMorphCube.glb');

const html = `<meta charset="utf-8"><script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script>
<style>
body { margin: 0; background: #f8f9fa; color: #24333a; font: 15px system-ui, sans-serif; }
table { padding: 12px; border-spacing: 4px; } th { font-weight: 550; padding: 4px 7px; }
tbody th { text-align: left; } img { display: block; width: 182px; height: 200px; }
</style><table><thead><tr><th>Walking_A</th></tr></thead><tbody></tbody></table>`;

const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost').pathname;
  try {
    if (url === '/') {
      res.setHeader('Content-Type', 'text/html');
      res.end(html);
    } else if (files.has(url)) {
      res.setHeader('Content-Type', 'model/gltf-binary');
      res.end(files.get(url));
    } else {
      const file = resolve(three, url.slice('/three/'.length));
      if (!url.startsWith('/three/') || !file.startsWith(three + sep) || !file.endsWith('.js')) {
        res.writeHead(404).end();
        return;
      }
      res.setHeader('Content-Type', 'text/javascript');
      res.end(await readFile(file));
    }
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
let browser;
try {
  browser = await chromium.launch({ executablePath: chrome, headless: true, args: ['--use-angle=swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  await page.goto('http://127.0.0.1:' + server.address().port);
  const results = await page.evaluate(async () => {
    const T = await import('three');
    const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
    const loader = new GLTFLoader();
    const load = name => loader.loadAsync('/' + name + '.glb');
    const out = { revision: T.REVISION, bindings: {}, scale: {}, climb: {}, weights: [] };
    const { animations } = await load('movement');
    const walk = animations.find(clip => clip.name === 'Walking_A');
    const times = [0, 0.25, 0.5, 0.75].map(phase => phase * walk.duration);
    const headRow = document.querySelector('thead tr');
    for (const time of times) headRow.appendChild(document.createElement('th')).textContent = time.toFixed(3) + ' s';

    const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(182, 200);
    const camera = new T.OrthographicCamera(-1.76, 1.76, 1.934, -1.934, 0.1, 30);
    camera.position.set(3.8, 2.27, 3.26);
    camera.lookAt(0, 1.30, 0.46);
    const scene = new T.Scene();
    scene.background = new T.Color(0xe6ebee);
    scene.add(new T.HemisphereLight(0xffffff, 0x899ab1, 2.1));
    const light = new T.DirectionalLight(0xfff2d9, 2.1);
    light.position.set(4, 6, 3);
    scene.add(light);
    const grid = new T.GridHelper(8, 16, 0xa3aeb5, 0xc5cdd1);
    grid.position.y = -0.02;
    scene.add(grid);

    for (const [name, label] of [['knight', 'H01 Knight'], ['warrior', 'H06 Warrior'], ['mannequin', '']]) {
      const actor = (await load(name)).scene;
      scene.add(actor);
      const mixer = new T.AnimationMixer(actor);
      const missing = walk.tracks.filter(track => {
        const key = T.PropertyBinding.parseTrackName(track.name).nodeName;
        return !T.PropertyBinding.findNode(actor, key);
      }).map(track => track.name);
      const sample = { resolved: walk.tracks.length - missing.length, missing, toes: [] };
      out.bindings[name] = sample;
      mixer.clipAction(walk).play();
      const row = label && document.querySelector('tbody').insertRow();
      if (row) row.appendChild(document.createElement('th')).textContent = label;
      for (const time of times) {
        mixer.setTime(time);
        actor.updateMatrixWorld(true);
        sample.toes.push({
          time,
          left: actor.getObjectByName('toesl').getWorldPosition(new T.Vector3()).toArray(),
          right: actor.getObjectByName('toesr').getWorldPosition(new T.Vector3()).toArray()
        });
        if (row) {
          renderer.render(scene, camera);
          const img = row.insertCell().appendChild(document.createElement('img'));
          img.src = renderer.domElement.toDataURL();
          await img.decode();
        }
      }
      mixer.stopAllAction();
      scene.remove(actor);
    }
    renderer.dispose();

    const interpolation = await load('interpolation');
    for (const clip of interpolation.animations.filter(clip => clip.name.endsWith('Scale'))) {
      const mixer = new T.AnimationMixer(interpolation.scene);
      mixer.clipAction(clip).play();
      const node = T.PropertyBinding.findNode(interpolation.scene, T.PropertyBinding.parseTrackName(clip.tracks[0].name).nodeName);
      out.scale[clip.name] = [0.125, 0.25, 0.375].map(time => { mixer.setTime(time); return node.scale.x; });
      mixer.stopAllAction();
    }
    for (const name of ['standard', 'root-motion']) {
      const gltf = await load(name);
      const clip = gltf.animations.find(clip => clip.name === 'ClimbUp_1m');
      const mixer = new T.AnimationMixer(gltf.scene);
      const action = mixer.clipAction(clip);
      action.clampWhenFinished = true;
      action.setLoop(T.LoopOnce, 1).play();
      out.climb[name] = [0, clip.duration / 2, clip.duration].map(time => {
        mixer.setTime(time);
        return gltf.scene.getObjectByName('root').position.toArray();
      });
    }
    const cube = await load('cube');
    const mixer = new T.AnimationMixer(cube.scene);
    mixer.clipAction(cube.animations[0]).play();
    const mesh = cube.scene.getObjectByProperty('isMesh', true);
    out.weights = [0, 1.05, 2.1, 3.15].map(time => {
      mixer.setTime(time);
      return [time, ...mesh.morphTargetInfluences];
    });
    return out;
  });
  if (sheet) await page.locator('table').screenshot({ path: sheet, type: 'jpeg', quality: 90 });
  console.log(JSON.stringify(results, null, 2));
} finally {
  if (browser) await browser.close();
  await new Promise(done => server.close(done));
}
