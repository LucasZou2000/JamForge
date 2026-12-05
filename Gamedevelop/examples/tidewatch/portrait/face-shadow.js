// Original shadow boundaries drawn across a face in bind-space UVs (bottom to top).
// List the horizontal position of the lit edge at five heights for each light yaw.
import * as T from 'three';

const heights = [0, 0.24, 0.44, 0.62, 1];
const curves = [
  [1.2, 1.2, 1.2, 1.2, 1.2],
  [0.93, 0.8, 0.91, 0.78, 0.88],
  [0.57, 0.43, 0.67, 0.49, 0.6],
  [0.21, 0.12, 0.32, 0.19, 0.27],
  [-0.2, -0.2, -0.2, -0.2, -0.2],
];

// Rounded contour through the five art handles; resolve the distance to its short chords.
const boundaries = curves.map((curve) => {
  const points = [[curve[0], heights[0]]];
  for (let i = 1; i < heights.length; i++) {
    for (let step = 1; step <= 8; step++) {
      const t = step / 8;
      points.push([
        T.MathUtils.lerp(curve[i - 1], curve[i], t * t * (3 - 2 * t)),
        T.MathUtils.lerp(heights[i - 1], heights[i], t),
      ]);
    }
  }
  return points;
});

function signedDistance(u, v, edge) {
  let squared = Infinity;
  let lit = false;
  for (let i = 1; i < edge.length; i++) {
    const [x, y] = edge[i - 1],
      [nextX, nextY] = edge[i];
    const dx = nextX - x,
      dy = nextY - y;
    const t = T.MathUtils.clamp(((u - x) * dx + (v - y) * dy) / (dx * dx + dy * dy), 0, 1);
    squared = Math.min(squared, (u - x - t * dx) ** 2 + (v - y - t * dy) ** 2);
    if (v >= y && v <= nextY) lit = u < x + ((v - y) * dx) / dy;
  }
  return Math.sqrt(squared) * (lit ? 1 : -1);
}

// The stored value is the crossing angle, interpolated from adjacent distance fields.
export function makeFaceThreshold(size = 64) {
  const data = new Uint8Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) / size,
        v = (y + 0.5) / size;
      let before = signedDistance(u, v, boundaries[0]);
      for (let i = 1; i < curves.length; i++) {
        const after = signedDistance(u, v, boundaries[i]);
        if (after <= 0) {
          const time = (i - 1 + before / (before - after)) / (curves.length - 1);
          data[y * size + x] = Math.round(255 * time);
          break;
        }
        before = after;
      }
    }
  }
  return data;
}

export function attachFaceShadow(mesh, ordinary, painted) {
  const patch = mesh.geometry.userData.facePatch;
  if (!patch) throw new Error('The selected mesh has no authored face patch.');
  const positions = mesh.geometry.getAttribute('position');
  const values = new Float32Array(positions.count * 3);
  for (let i = patch.vertexStart; i < patch.vertexStart + patch.vertexCount; i++) {
    values[3 * i] = (positions.getX(i) - patch.minX) / (patch.maxX - patch.minX);
    values[3 * i + 1] = (positions.getY(i) - patch.minY) / (patch.maxY - patch.minY);
    values[3 * i + 2] = T.MathUtils.smoothstep(-positions.getZ(i), 0.02, 0.09);
  }
  mesh.geometry.setAttribute('faceProjection', new T.BufferAttribute(values, 3));
  const texture = new T.DataTexture(makeFaceThreshold(), 64, 64, T.RedFormat);
  texture.minFilter = texture.magFilter = T.LinearFilter;
  texture.needsUpdate = true;
  const azimuth = { value: new T.Vector2() };
  const head = mesh.skeleton.getBoneByName('Head');
  const inverse = new T.Quaternion(),
    local = new T.Vector3();
  const light = { value: new T.Vector3() };
  for (const [material, method] of [
    [ordinary, 'normal'],
    [painted, 'map'],
  ]) {
    const previous = material.onBeforeCompile;
    const key = material.customProgramCacheKey();
    // Both treatments use the same skin, shadow colour, width of the border and key light.
    const coverage =
      method === 'map'
        ? `
      vec2 uv = vec2(mix(faceUV.x, 1.-faceUV.x, faceAzimuth.y),faceUV.y);
      float edge = texture2D(faceThreshold, uv).r - faceAzimuth.x;`
        : `
      vec3 viewLight = (viewMatrix * vec4(faceLight,0.)).xyz;
      float edge = dot(normal, viewLight) * .5;`;
    material.onBeforeCompile = function (shader, renderer) {
      previous.call(this, shader, renderer);
      Object.assign(shader.uniforms, {
        faceThreshold: { value: texture },
        faceAzimuth: azimuth,
        faceLight: light,
      });
      shader.vertexShader =
        'attribute vec3 faceProjection; varying vec3 faceUV;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nfaceUV=faceProjection;',
        );
      shader.fragmentShader =
        'uniform sampler2D faceThreshold; uniform vec2 faceAzimuth; uniform vec3 faceLight; varying vec3 faceUV;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
          if (faceUV.z > 0.) {
            ${coverage}
            float feather = max(fwidth(edge), .012);
            float lit = smoothstep(-feather, feather, edge);
            vec3 band = mix(vec3(.65,.45,.48), vec3(1.06,1.00,.94),lit);
            outgoingLight = mix(outgoingLight, diffuseColor.rgb * band, faceUV.z);
          }
          #include <opaque_fragment>`,
        );
    };
    material.customProgramCacheKey = () => key + ':portrait-' + method;
  }
  painted.addEventListener('dispose', () => texture.dispose());
  return (toLight) => {
    light.value.copy(toLight);
    head.getWorldQuaternion(inverse).invert();
    local.copy(toLight).applyQuaternion(inverse);
    azimuth.value.set(Math.atan2(Math.abs(local.x), -local.z) / Math.PI, local.x > 0 ? 1 : 0);
    return T.MathUtils.radToDeg(Math.atan2(local.x, -local.z));
  };
}
