import * as T from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { gardenSurface } from './garden.js';

const waterY = -0.62;
export function createSea() {
  // The bank shape comes from the same height function that built the visible island.
  const n = 164;
  const pixels = new Uint8Array(n * n);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1) - 0.5) * 21,
        z = (j / (n - 1) - 0.5) * 18;
      pixels[j * n + i] = Math.round(255 * T.MathUtils.clamp((waterY - gardenSurface(x, z)) / 1.15, 0, 1));
    }
  const depth = new T.DataTexture(pixels, n, n, T.RedFormat);
  depth.minFilter = depth.magFilter = T.LinearFilter;
  depth.needsUpdate = true;
  const uniforms = {
    uTime: { value: 0 },
    bank: { value: null },
    color: { value: null },
    tDiffuse: { value: null },
    textureMatrix: { value: null },
  };
  // Work in linear light. The final scene resolve owns tone mapping and display conversion.
  const shader = {
    uniforms,
    vertexShader: `
  varying vec3 pos;varying vec4 reflectedUv;uniform mat4 textureMatrix;
  void main(){reflectedUv=textureMatrix*vec4(position,1.);vec4 w=modelMatrix*vec4(position,1.);pos=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `
  uniform float uTime;uniform sampler2D bank;uniform sampler2D tDiffuse;varying vec4 reflectedUv;
  varying vec3 pos;
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
  void main(){
    vec2 p=pos.xz;float t=uTime;vec2 uv=p/vec2(21.,18.)+.5;
    float depth=texture2D(bank,uv).r;
    float shoreMask=1.-smoothstep(.47,.5,max(abs(uv.x-.5),abs(uv.y-.5)));
    depth=mix(1.,depth,shoreMask);
    float c=noise(p*.38+vec2(t*.045,0.));
    float d=mix(c,noise(p*.86-vec2(.03,.018)*t),.26);
    vec3 base=mix(vec3(.055,.46,.49),vec3(.13,.63,.63),smoothstep(.12,.88,d));
    base=mix(vec3(.46,.78,.64),base,smoothstep(.0,.89,depth));
    vec2 reflectUv=reflectedUv.xy/reflectedUv.w;
    reflectUv+=.0032*vec2(sin(p.y*4.4+t)+.35*sin(p.x*5.-t*.7),sin(p.x*2.6+p.y*3.8-t));
    vec3 reflected=texture2D(tDiffuse,clamp(reflectUv,.001,.999)).rgb;
    float bankDistance=length(p*vec2(.80,1.));
    float mirror=smoothstep(.04,.68,depth)*(.17+.12*(1.-smoothstep(5.,13.,bankDistance)));
    base=mix(base,clamp(reflected,0.,1.)*vec3(.72,.91,.93),mirror);
    float seam=sin(p.y*11.+p.x*1.1+2.5*sin(p.x*1.9+p.y*1.5+t*.55)+t*1.35);
    float glints=smoothstep(.87,.985,seam)*smoothstep(.54,.79,noise(p*vec2(.73,3.4)+vec2(.28*t,0.)));
    float farFade=1.-smoothstep(10.,33.,length(p));
    base+=vec3(.15,.13,.09)*glints*(.07+.93*farFade);
    float edge=depth+(.040+.031*sin(t*1.6+p.y*3.8))*sin(p.x*6.+p.y*4.+t*1.2);
    float crest=(1.-smoothstep(.018,.075,abs(edge-.13-.032*sin(t*1.15))))*shoreMask;
    float echo=(1.-smoothstep(.008,.046,abs(edge-.30+.047*sin(t*1.1+p.y*.9))))*smoothstep(.31,.69,c)*shoreMask;
    base=mix(base,vec3(.84,.91,.76),clamp(.80*crest+.42*echo,0.,1.));
    float atmosphere=smoothstep(14.,54.,length(p));
    base=mix(base,vec3(.55,.77,.78),atmosphere);
    gl_FragColor=vec4(base,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`,
  };
  const sea = new Reflector(new T.PlaneGeometry(190, 190), {
    shader,
    textureWidth: 512,
    textureHeight: 512,
    multisample: 0,
    clipBias: 0.0005,
  });
  sea.material.uniforms.bank.value = depth;
  sea.rotation.x = -Math.PI / 2;
  sea.position.y = waterY;
  const drawReflection = sea.onBeforeRender.bind(sea);
  const oldCamera = new T.Matrix4(),
    oldProjection = new T.Matrix4();
  let bucket = -1;
  sea.onBeforeRender = (r, s, c, ...rest) => {
    const next = Math.floor(sea.material.uniforms.uTime.value * 4);
    if (next === bucket && oldCamera.equals(c.matrixWorld) && oldProjection.equals(c.projectionMatrix))
      return;
    drawReflection(r, s, c, ...rest);
    bucket = next;
    oldCamera.copy(c.matrixWorld);
    oldProjection.copy(c.projectionMatrix);
  };
  return {
    root: sea,
    update(t) {
      sea.material.uniforms.uTime.value = t;
    },
  };
}
