import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile, mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import * as THREE from 'three';
import {createActor} from './actors.js';

const actions = ['idle','walk','attack','cast','hit','dead'];
const vector = new THREE.Vector3();

function validate(kind) {
  const a = createActor(kind), b = createActor(kind);
  const mesh = a.root.children[0], peer = b.root.children[0];
  const {position,skinWeight,skinIndex} = mesh.geometry.attributes;
  assert(mesh.isSkinnedMesh && mesh.skeleton !== peer.skeleton);
  const scene = new THREE.Scene();
  scene.add(a.root,b.root);
  a.root.position.set(4,2,-3);
  a.root.rotation.y = .76;
  let mixed = 0;
  for (let i = 0; i < position.count; i++) {
    const weights = new THREE.Vector4().fromBufferAttribute(skinWeight,i);
    assert(Math.abs(weights.toArray().reduce((sum,n) => sum+n,0)-1)<1e-6);
    assert(weights.toArray().every(n => n>=0 && Number.isFinite(n)));
    for (let j = 0; j < 4; j++) assert(skinIndex.getComponent(i,j)<mesh.skeleton.bones.length);
    if (weights.y>0) mixed++;
  }
  assert(mixed>100);
  const frozen = peer.skeleton.bones.map(bone => bone.quaternion.clone());
  const socket = a.root.getObjectByName(kind === 'beast' ? 'Jaw' : 'HandSocket.R');
  const attached = new THREE.Object3D();
  attached.position.z = -.075;
  socket.add(attached);
  const origin = attached.getWorldPosition(new THREE.Vector3());
  const poses = new Map();
  for (const state of actions) {
    a.update(.21,state);
    scene.updateMatrixWorld(true);
    poses.set(state,attached.getWorldPosition(new THREE.Vector3()));
    for (let i = 0; i < position.count; i += 9) {
      mesh.getVertexPosition(i,vector);
      assert(vector.toArray().every(Number.isFinite));
      assert(mesh.boundingSphere.containsPoint(vector));
    }
    assert.deepEqual(a.root.position.toArray(),[4,2,-3]);
    assert.equal(a.root.rotation.y,.76);
  }
  assert(poses.get('attack').distanceTo(origin)>.11);
  assert(poses.get('walk').distanceTo(poses.get('cast'))>.04);
  assert(frozen.every((q,i) => q.angleTo(peer.skeleton.bones[i].quaternion)<1e-6));
  let freed = 0;
  for (const resource of [mesh.geometry,mesh.material]) resource.addEventListener('dispose',() => freed++);
  a.dispose();
  a.dispose();
  assert.equal(freed,2);
  assert.equal(a.root.parent,null);
  b.update(.24,'attack');
  assert(scene.children.includes(b.root));
  b.dispose();
  return {kind,vertices:position.count,triangles:mesh.geometry.index.count/3,bones:mesh.skeleton.bones.length,mixed};
}
for (const kind of ['player','warden','beast']) console.log(validate(kind));

// Optional native four-view sheet. All panels use the public actor factory.
const output = process.argv[2];
if (output) {
  const directory = path.dirname(fileURLToPath(import.meta.url));
  const publicFiles = {
    '/three.module.js':fileURLToPath(import.meta.resolve('three')),
    '/actors.js':path.join(directory,'actors.js'),
    '/actor-mesh.js':path.join(directory,'actor-mesh.js'),
    '/actor-beast.js':path.join(directory,'actor-beast.js'),
    '/actor-humanoid.js':path.join(directory,'actor-humanoid.js')
  };
  publicFiles['/three.core.js'] = path.join(path.dirname(publicFiles['/three.module.js']),'three.core.js');
  const html = `<!doctype html><html lang="en"><meta charset="utf-8">
    <style>*{box-sizing:border-box}body{margin:0;background:#20323c;font:600 14px system-ui;color:#e8e6d7}
    main{display:grid;grid-template-columns:repeat(4,1fr)}figure{margin:0}canvas{display:block}
    figcaption{padding:11px 12px 12px;letter-spacing:.035em;border-top:1px solid #688485}span{color:#abc4bf;font-weight:400}</style>
    <script type="importmap">{"imports":{"three":"/three.module.js"}}</script>
    <main></main><script type="module">
    import * as T from 'three'; import {createActor} from '/actors.js';
    const views=[['player','Courier','Front',[1.1,1.48,-3.5],.95,1.15],['player','Courier','Follow view',[.7,1.53,3.55],.95,1.15],
      ['warden','Harbour warden','Front',[-1.05,1.38,-3.6],1,1.15],['beast','Amberback','Flank',[2.7,1.52,-2.65],.64,1.4]];
    for (const [kind,name,view,eye,aim,extent] of views) {
      const scene=new T.Scene();scene.background=new T.Color('#435b61');
      const figure=document.createElement('figure'), caption=document.createElement('figcaption');
      document.querySelector('main').append(figure);
      const width=292,height=365;
      const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
      r.setSize(width,height);r.setPixelRatio(1);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
      r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.04;
      figure.append(r.domElement,caption);caption.innerHTML=name+' <span> / '+view+'</span>';
      const cam=new T.OrthographicCamera(-extent*width/height,extent*width/height,extent,-extent,.1,15);
      cam.position.set(...eye);cam.lookAt(0,aim,0);
      const sky=new T.HemisphereLight('#e6f5f5','#ac9385',1.62);scene.add(sky);
      const key=new T.DirectionalLight('#ffe4bc',2.5);key.position.set(-2,4,-3);key.castShadow=true;
      key.shadow.mapSize.set(512,512);key.shadow.camera.left=key.shadow.camera.bottom=-2;
      key.shadow.camera.right=key.shadow.camera.top=2;key.shadow.normalBias=.017;scene.add(key);
      const rim=new T.DirectionalLight('#caeff3',1.35);rim.position.set(2,2,3);scene.add(rim);
      const ground=new T.Mesh(new T.PlaneGeometry(50,50),new T.ShadowMaterial({opacity:.23}));
      ground.rotation.x=-Math.PI/2;ground.position.y=-.005;ground.receiveShadow=true;scene.add(ground);
      const a=createActor(kind);scene.add(a.root);a.update(.26,'idle');r.render(scene,cam);
    }
    document.body.dataset.ready='yes';</script></html>`;
  const server = createServer(async (req,res) => {
    try {
      if (req.url === '/') { res.setHeader('Content-Type','text/html'); res.end(html); }
      else if (publicFiles[req.url]) {res.setHeader('Content-Type','application/javascript');res.end(await readFile(publicFiles[req.url]));}
      else {res.statusCode=404;res.end();}
    } catch (err) {res.statusCode=500; res.end(String(err));}
  });
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  let browser;
  try {
    const {chromium} = await import('playwright');
    browser = await chromium.launch({executablePath:process.env.CHROME_PATH || undefined,args:['--enable-unsafe-swiftshader']});
    const page = await browser.newPage({viewport:{width:1168,height:406},deviceScaleFactor:1});
    const errors = [];
    page.on('pageerror',err => errors.push(err.message));
    await page.goto('http://127.0.0.1:'+server.address().port);
    await page.waitForSelector('body[data-ready="yes"]');
    assert.deepEqual(errors,[]);
    await mkdir(path.dirname(path.resolve(output)),{recursive:true});
    await page.locator('main').screenshot({path:output});
    console.log(output);
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}
