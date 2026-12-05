import * as T from 'three';

const fullscreenVertex = /* glsl */`
  varying vec2 uvScreen;
  void main() {
    uvScreen = position.xy * 0.5 + 0.5;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const extractLight = /* glsl */`
  varying vec2 uvScreen;
  uniform sampler2D picture;
  uniform vec2 footprint;

  vec3 bright(vec2 offset) {
    vec3 light = texture2D(picture, uvScreen + footprint * offset).rgb;
    float energy = dot(light, vec3(0.2126, 0.7152, 0.0722));
    return light * smoothstep(0.95, 1.8, energy);
  }

  void main() {
    vec3 sum = bright(vec2(-1.0, -1.0)) + bright(vec2(1.0, -1.0))
             + bright(vec2(-1.0,  1.0)) + bright(vec2(1.0,  1.0));
    gl_FragColor = vec4(sum * 0.25, 1.0);
  }
`;

const spreadLight = /* glsl */`
  varying vec2 uvScreen;
  uniform sampler2D picture;
  uniform vec2 stride;

  void main() {
    vec3 sum = texture2D(picture, uvScreen).rgb * 0.227027;
    sum += texture2D(picture, uvScreen + stride * 1.384615).rgb * 0.316216;
    sum += texture2D(picture, uvScreen - stride * 1.384615).rgb * 0.316216;
    sum += texture2D(picture, uvScreen + stride * 3.230769).rgb * 0.070270;
    sum += texture2D(picture, uvScreen - stride * 3.230769).rgb * 0.070270;
    gl_FragColor = vec4(sum, 1.0);
  }
`;

const finishPicture = /* glsl */`
  varying vec2 uvScreen;
  uniform sampler2D picture;
  uniform sampler2D depthMap;
  uniform sampler2D softLight;
  uniform vec2 pixel;
  uniform vec2 clipPlanes;
  uniform float ortho;
  uniform float look;
  uniform float split;
  uniform float clearBackground;
  uniform float density;

  float viewDepth(vec2 uv) {
    float d = texture2D(depthMap, uv).x;
    float n = clipPlanes.x;
    float f = clipPlanes.y;
    return mix(n * f / (f - d * (f - n)), mix(n, f, d), ortho);
  }

  // The near side of a discontinuity carries the line. Opposing samples
  // cancel a local slope, leaving distant shoreline and roof planes quiet.
  float contour() {
    float z = viewDepth(uvScreen);
    vec2 dx = vec2(pixel.x, 0.0);
    vec2 dy = vec2(0.0, pixel.y);
    float edgeX = viewDepth(uvScreen + dx) + viewDepth(uvScreen - dx) - 2.0 * z;
    float edgeY = viewDepth(uvScreen + dy) + viewDepth(uvScreen - dy) - 2.0 * z;
    return smoothstep(0.004, 0.047, max(edgeX, edgeY) / max(0.5, z));
  }

  float hash(vec2 p) {
    vec3 v = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    v += dot(v, v.yzx + 33.33);
    return fract((v.x + v.y) * v.z);
  }

  float mottling(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y) - 0.5;
  }

  // Pigment settles on the darker side of a painted boundary, including a
  // roof joint or window lattice whose depth barely changes.
  float pigmentEdge(vec3 center) {
    vec2 dx = vec2(pixel.x, 0.0);
    vec2 dy = vec2(0.0, pixel.y);
    vec3 around = 0.25 * (texture2D(picture, uvScreen + dx).rgb + texture2D(picture, uvScreen - dx).rgb
                        + texture2D(picture, uvScreen + dy).rgb + texture2D(picture, uvScreen - dy).rgb);
    vec3 weights = vec3(0.2126, 0.7152, 0.0722);
    float value = dot(center, weights);
    return smoothstep(0.10, 0.72, dot(around - center, weights) / (value + 0.055));
  }

  void main() {
    vec4 source = texture2D(picture, uvScreen);
    float sky = step(0.999999, texture2D(depthMap, uvScreen).x);
    bool styled = look > 0.5 && (split < 0.5 || uvScreen.x >= 0.5);
    float paper = step(1.5, look);
    vec3 light = source.rgb;
    if (styled) light += texture2D(softLight, uvScreen).rgb * mix(0.05, 0.085, paper);
    gl_FragColor = vec4(light, source.a);
    #ifdef TONE_MAPPING
      // A plain scene clear colour goes straight to the framebuffer in the built-in renderer.
      if (sky * clearBackground < 0.5) gl_FragColor.rgb = toneMapping(gl_FragColor.rgb);
    #endif
    if (styled) {
      vec3 c = gl_FragColor.rgb;
      float value = dot(c, vec3(0.2126, 0.7152, 0.0722));
      float shadow = 1.0 - smoothstep(0.06, 0.55, value);
      float sun = smoothstep(0.20, 0.88, value);

      // Preserve local material colours through the warm light and lavender shade.
      c = mix(vec3(value), c, mix(1.18, 0.89, paper));
      float clearContrast = mix(0.68, 1.045, smoothstep(0.035, 0.60, value));
      c *= mix(clearContrast, 1.0, paper);
      c *= mix(vec3(0.93, 0.99, 1.10), vec3(1.045, 1.018, 0.975), sun);
      c += shadow * mix(vec3(0.004, 0.008, 0.019), vec3(0.035, 0.022, 0.055), paper);

      // Shallow tonal shelves in paint. Keep sky gradients continuous.
      float tone = sqrt(max(value, 0.0));
      float stops = mix(8.0, 6.0, paper);
      float band = tone * stops;
      float shaped = (floor(band) + smoothstep(0.10, 0.90, fract(band))) / stops;
      c *= 1.0 + (shaped - tone) * mix(0.64, 1.28, paper) * (1.0 - sky);

      float edge = contour();
      vec3 ink = c * vec3(0.29, 0.34, 0.42) + vec3(0.004, 0.007, 0.014);
      c = mix(c, ink, edge * mix(0.53, 0.60, paper));
      if (paper > 0.5) {
        vec2 sheet = gl_FragCoord.xy / density;
        float tooth = hash(floor(sheet)) - 0.5;
        float fibre = mottling(sheet * vec2(0.17, 0.48));
        float wash = mottling(sheet * 0.035);
        c = c * vec3(1.012, 0.956, 0.887) + vec3(0.037, 0.016, 0.014);
        c = mix(c, c * vec3(0.45, 0.41, 0.53), 0.55 * pigmentEdge(source.rgb));
        c += (0.018 * tooth + 0.029 * fibre + 0.039 * wash) * (0.22 + 0.78 * sqrt(max(value, 0.0)));
      }
      gl_FragColor.rgb = clamp(c, 0.0, 1.0);
    }
    #include <colorspace_fragment>
  }
`;

function screenMaterial(fragmentShader, uniforms, toneMapped = false) {
  return new T.ShaderMaterial({
    vertexShader: fullscreenVertex, fragmentShader, uniforms, toneMapped,
    blending: T.NoBlending, depthTest: false, depthWrite: false,
  });
}

export function createPost(renderer) {
  const hdr = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float');
  const type = hdr ? T.HalfFloatType : T.UnsignedByteType;
  const sceneTarget = new T.WebGLRenderTarget(1, 1, {
    type, samples: Math.min(4, renderer.capabilities.samples),
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
  });
  const glow = new T.WebGLRenderTarget(1, 1, { type, depthBuffer: false });
  const spread = glow.clone();
  const triangle = new T.BufferGeometry();
  triangle.setAttribute('position', new T.Float32BufferAttribute([-1,-1,0, 3,-1,0, -1,3,0], 3));
  const extract = screenMaterial(extractLight, {
    picture: { value: sceneTarget.texture }, footprint: { value: new T.Vector2() },
  });
  const blur = screenMaterial(spreadLight, {
    picture: { value: glow.texture }, stride: { value: new T.Vector2() },
  });
  const uniforms = {
    picture: { value: sceneTarget.texture }, depthMap: { value: sceneTarget.depthTexture },
    softLight: { value: glow.texture }, pixel: { value: new T.Vector2() },
    clipPlanes: { value: new T.Vector2() }, ortho: { value: 0 }, look: { value: 0 },
    split: { value: 0 }, clearBackground: { value: 0 }, density: { value: 1 },
  };
  const composite = screenMaterial(finishPicture, uniforms, true);
  const quad = new T.Mesh(triangle, composite);
  quad.frustumCulled = false;
  const screen = new T.Scene();
  screen.add(quad);
  const lens = new T.Camera();

  function pass(material, target) {
    quad.material = material;
    renderer.setRenderTarget(target);
    renderer.render(screen, lens);
  }

  function setSize(width, height) {
    const ratio = renderer.getPixelRatio();
    const w = Math.max(1, Math.floor(width * ratio));
    const h = Math.max(1, Math.floor(height * ratio));
    sceneTarget.setSize(w, h);
    const lowWidth = Math.max(1, Math.ceil(w / 4));
    const lowHeight = Math.max(1, Math.ceil(h / 4));
    glow.setSize(lowWidth, lowHeight);
    spread.setSize(lowWidth, lowHeight);
    extract.uniforms.footprint.value.set(0.9 / w, 0.9 / h);
    uniforms.pixel.value.set(Math.max(1, ratio) / w, Math.max(1, ratio) / h);
    uniforms.density.value = ratio;
  }
  const size = renderer.getSize(new T.Vector2());
  setSize(size.x, size.y);

  function render(scene, camera, { look = 'clear', split = false } = {}) {
    uniforms.look.value = look === 'paper' ? 2 : look === 'raw' ? 0 : 1;
    uniforms.split.value = Number(split);
    uniforms.clipPlanes.value.set(camera.near, camera.far);
    uniforms.ortho.value = Number(camera.isOrthographicCamera === true);
    uniforms.clearBackground.value = Number(!scene.background || scene.background.isColor === true);
    const destination = renderer.getRenderTarget();
    renderer.setRenderTarget(sceneTarget);
    renderer.render(scene, camera);
    if (uniforms.look.value > 0) {
      pass(extract, glow);
      blur.uniforms.picture.value = glow.texture;
      blur.uniforms.stride.value.set(1 / glow.width, 0);
      pass(blur, spread);
      blur.uniforms.picture.value = spread.texture;
      blur.uniforms.stride.value.set(0, 1 / glow.height);
      pass(blur, glow);
    }
    pass(composite, destination);
  }

  function dispose() {
    triangle.dispose();
    for (const material of [extract, blur, composite]) material.dispose();
    for (const target of [sceneTarget, glow, spread]) target.dispose();
  }
  return { render, setSize, dispose };
}
