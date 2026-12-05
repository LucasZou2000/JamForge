// Finish opaque game surfaces in the existing forward pass, before display conversion.
// The HUD, sky gradient, translucent effects and open water keep their own color paths.
export function applySunnyFinish(material) {
  const previous = material.onBeforeCompile;
  const previousKey = material.customProgramCacheKey();
  material.onBeforeCompile = function (shader, renderer) {
    previous.call(this, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <tonemapping_fragment>',
      `#include <tonemapping_fragment>
       vec3 painted = gl_FragColor.rgb;
       float value = dot(painted, vec3(0.2126, 0.7152, 0.0722));
       float shade = 1.0 - smoothstep(0.05, 0.52, value);
       painted = mix(vec3(value), painted, 1.12);
       painted *= mix(vec3(.90,.96,1.095), vec3(1.025,1.015,.98), smoothstep(.08,.80,value));
       painted += shade * vec3(.002,.004,.012);
       float band = sqrt(max(value,0.0)) * 8.0;
       painted *= 1.0 + .075 * (smoothstep(.12,.88,fract(band)) - fract(band));
       gl_FragColor.rgb = max(vec3(0.0),painted);`,
    );
  };
  material.customProgramCacheKey = () => previousKey + ':sunny';
  return material;
}

export const daylight = {
  sky: 0xfff5e5,
  ground: 0xb4c7da,
  skyIntensity: 1.72,
  sun: 0xffedcf,
  sunIntensity: 2.12,
  exposure: 1.04,
};
