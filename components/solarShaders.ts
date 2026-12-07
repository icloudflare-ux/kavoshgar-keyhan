// Stylized animated photosphere; not observational data or an MHD simulation.
export const solarVertex = `
varying vec3 vSurface;
varying vec3 vNormal;
varying vec3 vView;
void main() {
  vSurface = normalize(position);
  vNormal = normalize(normalMatrix * normal);
  vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
  vView = -viewPosition.xyz;
  gl_Position = projectionMatrix * viewPosition;
}`;

const noise = `
float solarHash(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float solarNoise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(solarHash(i), solarHash(i + vec3(1,0,0)), f.x),
                 mix(solarHash(i + vec3(0,1,0)), solarHash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(solarHash(i + vec3(0,0,1)), solarHash(i + vec3(1,0,1)), f.x),
                 mix(solarHash(i + vec3(0,1,1)), solarHash(i + vec3(1,1,1)), f.x), f.y), f.z);
}`;

export const solarFragment = `
uniform float activityTime;
varying vec3 vSurface;
varying vec3 vNormal;
varying vec3 vView;
${noise}
void main() {
  float t = activityTime * 0.12;
  vec3 p = normalize(vSurface);
  vec3 flow = vec3(solarNoise(p * 9.0 + t), solarNoise(p * 9.0 - t + 14.0), solarNoise(p * 9.0 + 27.0 + t));
  float cells = solarNoise(p * 110.0 + flow * 2.4 + vec3(0.0, t * 0.7, 0.0));
  float medium = solarNoise(p * 38.0 + flow * 1.5);
  float activityField = solarNoise(p * 7.0 + flow * 0.7);
  float seams = smoothstep(0.10, 0.90, cells);
  vec3 color = mix(vec3(0.83, 0.23, 0.022), vec3(1.0, 0.53, 0.12), seams);
  color = mix(color, vec3(1.0, 0.73, 0.30), smoothstep(0.60, 0.91, medium) * 0.45);
  float spots = smoothstep(0.80, 0.92, activityField) * (1.0 - smoothstep(0.18, 0.55, abs(p.y)));
  color *= 1.0 - spots * 0.65;
  float mu = max(dot(normalize(vNormal), normalize(vView)), 0.0);
  color *= 0.40 + 0.60 * pow(mu, 0.38);
  gl_FragColor = vec4(color, 1.0);
  #include <colorspace_fragment>
}`;

export const coronaFragment = `
uniform float activityTime;
varying vec3 vSurface;
varying vec3 vNormal;
varying vec3 vView;
${noise}
void main() {
  float edge = 1.0 - abs(dot(normalize(vNormal), normalize(vView)));
  float structure = solarNoise(vSurface * 32.0 + activityTime * 0.08);
  float alpha = pow(edge, 5.0) * (0.035 + structure * 0.10);
  gl_FragColor = vec4(1.0, 0.37, 0.045, alpha);
  #include <colorspace_fragment>
}`;

// Soft, flowing prominence filaments, rather than opaque yellow tubes.
export const filamentVertex = `
varying vec2 filamentUv;
void main() {
  filamentUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
export const filamentFragment = `
uniform float activityTime;
uniform float strength;
uniform float seed;
varying vec2 filamentUv;
void main() {
  float along = filamentUv.x;
  float crossSection = pow(max(sin(filamentUv.y * 3.14159265), 0.0), 1.5);
  float flow = 0.5 + 0.5 * sin(along * 38.0 - activityTime * 2.0 + seed);
  float envelope = pow(max(sin(along * 3.14159265), 0.0), 0.4);
  float alpha = crossSection * envelope * strength * (0.3 + flow * 0.7);
  vec3 color = mix(vec3(1.0, 0.16, 0.015), vec3(1.0, 0.59, 0.16), flow * 0.6);
  gl_FragColor = vec4(color, alpha);
  #include <colorspace_fragment>
}`;
