import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {mkdtemp, mkdir, readFile, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import * as THREE from 'three';
import {createSleeve} from './sleeve.js';

const directory = path.dirname(fileURLToPath(import.meta.url));
const library = path.resolve(directory,'../..');
const modes = ['rigid','graded'];
const examples = modes.map(createSleeve);
const [control,graded] = examples;
assert.equal(THREE.REVISION,'185');
for (const attr of ['position','color','skinIndex']) {
  assert.deepEqual(control.mesh.geometry.attributes[attr].array,graded.mesh.geometry.attributes[attr].array);
}
assert.deepEqual(control.mesh.geometry.index.array,graded.mesh.geometry.index.array);
const sampled = [];
const round = n => Number(n.toFixed(6));
let restMismatch = 0, rigidEndMismatch = 0;
for (const angle of [0,45,86,105]) {
  for (const example of examples) example.pose(angle);
  for (let row=0; row<control.rows; row++) for (let side=0; side<control.sides; side++) {
    if (angle!==0 && row!==0 && row!==control.rows-1) continue;
    const delta=control.point(row,side).distanceTo(graded.point(row,side));
    if (angle===0) restMismatch=Math.max(restMismatch,delta);
    else rigidEndMismatch=Math.max(rigidEndMismatch,delta);
  }
  const pair={degrees:angle};
  for (const [index,example] of examples.entries()) {
    pair[modes[index]]=Object.fromEntries(Object.entries(example.metrics()).map(([k,v]) => [k,round(v)]));
  }
  sampled.push(pair);
}
assert(restMismatch<1e-7 && rigidEndMismatch<1e-7);
const peak=sampled.find(p => p.degrees===86);
assert(peak.rigid.maxOuterRatio>9 && peak.graded.maxOuterRatio<1.6);
assert(peak.graded.elbowDiameterMm<peak.rigid.elbowDiameterMm);
for (const example of examples) example.dispose();

const publicFiles = {
  '/studies/character-joint-weights/index.html':path.join(directory,'index.html'),
  '/studies/character-joint-weights/sleeve.js':path.join(directory,'sleeve.js'),
  '/node_modules/three/build/three.module.js':path.join(library,'node_modules/three/build/three.module.js'),
  '/node_modules/three/build/three.core.js':path.join(library,'node_modules/three/build/three.core.js')
};
const server=createServer(async (req,res)=>{
  const file=publicFiles[req.url];
  if (!file) {res.writeHead(req.url==='/favicon.ico' ? 204 : 404).end(); return;}
  try {
    const data=await readFile(file);
    res.writeHead(200,{'Content-Type':file.endsWith('.html') ? 'text/html' : 'application/javascript'}).end(data);
  } catch {res.writeHead(500).end();}
});
const parent = path.resolve(process.argv[2] || tmpdir());
await mkdir(parent,{recursive:true});
const output=await mkdtemp(path.join(parent,'character-joint-weights-'));
await new Promise((done,fail)=>server.once('error',fail).listen(0,'127.0.0.1',done));
let browser;
try {
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH || undefined,
    args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const page=await browser.newPage({viewport:{width:800,height:412},deviceScaleFactor:1});
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text());});
  page.on('requestfailed',req=>errors.push(req.url()+' '+req.failure()?.errorText));
  await page.goto('http://127.0.0.1:'+server.address().port+'/studies/character-joint-weights/index.html');
  await page.waitForSelector('body[data-ready="yes"]');
  const slider=page.getByRole('slider');
  await slider.fill('0');
  assert.match(await page.locator('#rigid output').innerText(),/1\.00×/);
  assert.match(await page.locator('#graded output').innerText(),/1\.00×/);
  await slider.fill('86');
  assert.match(await page.locator('#rigid output').innerText(),/10\.92×/);
  assert.match(await page.locator('#graded output').innerText(),/1\.51×/);
  const pixels=await page.locator('main').screenshot({path:path.join(output,'elbow-86.png')});
  assert.deepEqual(errors,[]);
  const report={three:'0.185.0',browser:browser.version(),graphics:'ANGLE SwiftShader',dpr:1,
    rings:control.rows,verticesPerRing:control.sides,restMismatchMm:round(restMismatch*1000),
    rigidEndMismatchMm:round(rigidEndMismatch*1000),samples:sampled,browserErrors:errors,
    imageSha256:createHash('sha256').update(pixels).digest('hex')};
  await writeFile(path.join(output,'measurements.json'),JSON.stringify(report,null,2)+'\n');
  console.log(output);
} finally {
  await browser?.close();
  server.closeAllConnections();
  await new Promise(resolve=>server.close(resolve));
}
