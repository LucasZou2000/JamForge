import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const files = new Map(['/three.module.js', '/three.core.js'].map(path =>
  [path, new URL('./node_modules/three/build' + path, import.meta.url)]));
const server = createServer(async (request, response) => {
  if (request.url === '/') {
    response.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'});
    response.end('<!doctype html><canvas></canvas>');
    return;
  }
  if (!files.has(request.url)) { response.writeHead(404).end(); return; }
  response.setHeader('Content-Type', 'text/javascript');
  response.end(await readFile(files.get(request.url)));
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
let browser;
try {
  browser = await chromium.launch({executablePath: process.env.CHROME_PATH || undefined,
    args: ['--enable-unsafe-swiftshader']});
  const page = await browser.newPage();
  await page.goto('http://127.0.0.1:' + server.address().port);
  const proof = await page.evaluate(async () => {
    const T = await import('/three.module.js');
    const renderer = new T.WebGLRenderer({canvas: document.querySelector('canvas')});
    renderer.setSize(32, 32);
    const world = new T.Scene(), camera = new T.PerspectiveCamera(50, 1, 0.1, 10);
    const box = new T.Mesh(new T.BoxGeometry(), new T.MeshBasicMaterial({color: 0x00ff00}));
    world.add(box); camera.position.z = 3; renderer.render(world, camera);
    const gl = renderer.getContext(), pixel = new Uint8Array(4);
    gl.readPixels(16, 16, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    return {revision: T.REVISION, draws: renderer.info.render.calls, pixel: [...pixel]};
  });
  if (proof.revision !== '185' || proof.draws !== 1 || proof.pixel[1] < 200)
    throw new Error('Unexpected WebGL result ' + JSON.stringify(proof));
  console.log(browser.version(), proof);
} finally {
  await browser?.close();
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
