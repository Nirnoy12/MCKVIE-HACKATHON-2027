/** Shader pieces used in more than one place */

export const noise3 = /* glsl */ `
  float hash3(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
  float noise3(vec3 p){
    vec3 i = floor(p), f = fract(p);
    f = f * f * (3. - 2. * f);
    vec2 e = vec2(0, 1);
    return mix(
      mix(mix(hash3(i), hash3(i + e.yxx), f.x), mix(hash3(i + e.xyx), hash3(i + e.yyx), f.x), f.y),
      mix(mix(hash3(i + e.xxy), hash3(i + e.yxy), f.x), mix(hash3(i + e.xyy), hash3(i + e.yyy), f.x), f.y), f.z);
  }
`;

/** The page's colour scale: black, violet, magenta, pink, pale pink for 0 to 1 and a little over */
export const magma = /* glsl */ `
  vec3 magma(float h){
    vec3 c = mix(vec3(.043, .005, .162), vec3(.235, .018, .330), smoothstep(0., .35, h));
    c = mix(c, vec3(.640, .045, .330), smoothstep(.3, .65, h));
    c = mix(c, vec3(1., .165, .400), smoothstep(.6, .92, h));
    return mix(c, vec3(1., .66, .82), smoothstep(.95, 1.25, h));
  }
`;
