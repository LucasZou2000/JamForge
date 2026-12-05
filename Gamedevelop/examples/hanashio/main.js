import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createHouse } from './house.js';
import { createGarden } from './garden.js';
import { createPost } from './post.js';
import { createSea } from './sea.js';
import { createCoastDetails } from './coast.js';
import { createDistance,createLife } from './atmosphere.js';

const $=s=>document.querySelector(s), canvas=$('#scene');
const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
renderer.outputColorSpace=T.SRGBColorSpace;
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFShadowMap;
renderer.shadowMap.autoUpdate=false;
const scene=new T.Scene();
scene.background=new T.Color(0xc2e2df);
scene.fog=new T.Fog(0xcde2dc,23,72);
scene.add(new T.HemisphereLight(0xfff6e5,0x99adc7,1.24));
const sun=new T.DirectionalLight(0xffe9c9,2.25);
sun.position.set(-8.5,13.8,8);sun.target.position.set(-.6,.3,0);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-11,right:11,bottom:-9.5,top:10.5,near:.8,far:40});
sun.shadow.normalBias=.022;sun.shadow.bias=-.00016;
scene.add(sun,sun.target);
const house=createHouse();house.position.set(-2.8,0,-1.5);
const garden=createGarden(),water=createSea(),coast=createCoastDetails(),life=createLife();
scene.add(house,garden,water.root,coast.root,life.root,createDistance());
renderer.shadowMap.needsUpdate=true;

const overviewCamera=new T.OrthographicCamera(-10,10,6,-6,.15,130);
const walkCamera=new T.PerspectiveCamera(46,1,.15,130);
let camera=overviewCamera;
const orbit=new OrbitControls(camera,canvas);
orbit.enablePan=false;orbit.minZoom=.70;orbit.maxZoom=2.5;orbit.minDistance=2.6;orbit.maxDistance=18;
orbit.minPolarAngle=.28;orbit.maxPolarAngle=Math.PI*.478;
orbit.rotateSpeed=.69;orbit.zoomSpeed=.72;
const post=createPost(renderer);
const views={
  island:{focus:[-.40,2.20,.35],offset:[6.6,7.4,17.4],width:21.0,height:10.4},
  porch:{focus:[-2.85,1.83,-.2],offset:[2.65,1.17,8.4],fov:43},
  bridge:{focus:[.80,1.12,.72],offset:[3.70,1.23,6.1],fov:48},
};
const looks=new Set(['raw','clear','paper']);
const names={raw:'原图',clear:'晴绘',paper:'柔彩'};
const params=new URLSearchParams(location.search);
const view=params.get('view'), look=params.get('look');
const state={view:Object.hasOwn(views,view)?view:'island',look:looks.has(look)?look:'clear',split:params.has('split'),paused:params.has('still'),time:4};
if(state.look==='raw')state.split=false;
if(params.has('clean'))document.body.classList.add('clean');
function resize(){
  const spec=views[state.view],w=innerWidth,h=innerHeight,a=w/h;
  if(camera.isOrthographicCamera){
    const height=Math.max(spec.height,spec.width/a);
    Object.assign(camera,{left:-height*a/2,right:height*a/2,top:height/2,bottom:-height/2});
  } else {
    camera.aspect=a;camera.fov=Math.min(76,Math.max(spec.fov,T.MathUtils.radToDeg(2*Math.atan(.50/a))));
  }
  camera.updateProjectionMatrix();renderer.setSize(w,h,false);post.setSize(w,h);
}
function resetView(){
  const v=views[state.view];camera=state.view==='island'?overviewCamera:walkCamera;orbit.object=camera;camera.zoom=1;
  orbit.target.fromArray(v.focus);camera.position.fromArray(v.offset).add(orbit.target);
  resize();orbit.update();
}
function sync(){
  document.querySelectorAll('[data-look]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.look===state.look));
  document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===state.view));
  $('#split').setAttribute('aria-pressed',state.split);$('#split').disabled=state.look==='raw';
  $('#divide').hidden=!state.split;$('#split-look').textContent=names[state.look];
  $('#pause').setAttribute('aria-pressed',state.paused);$('#pause').textContent=state.paused?'播放':'暂停';$('#pause').setAttribute('aria-label',state.paused?'播放动画':'暂停动画');
}
for(const b of document.querySelectorAll('[data-look]'))b.onclick=()=>{state.look=b.dataset.look;if(state.look==='raw')state.split=false;sync();};
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>{state.view=b.dataset.view;resetView();sync();};
$('#split').onclick=()=>{state.split=!state.split;sync();};
$('#pause').onclick=()=>{state.paused=!state.paused;sync();};
addEventListener('resize',resize);resetView();sync();
let last=performance.now(),frame=0;
function render(now){
  if(!state.paused)state.time+=Math.min(.075,Math.max(0,(now-last)*.001));last=now;
  water.update(state.time);coast.update(state.time);life.update(state.time);
  renderer.info.autoReset=false;renderer.info.reset();
  post.render(scene,camera,state);if(frame++===0){$('#boot').hidden=true;canvas.dataset.ready='true'}
  requestAnimationFrame(render);
}
if(params.has('review'))window.hanashioReview=()=>({view:state.view,look:state.look,split:state.split,paused:state.paused,time:state.time,frame,position:camera.position.toArray(),target:orbit.target.toArray(),zoom:camera.zoom,triangles:renderer.info.render.triangles});
requestAnimationFrame(render);
