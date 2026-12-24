import * as THREE from "three";

const pass = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vPos;
  void main() {
    vUv = uv;
    vPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const color = (hex: string) => new THREE.Color(hex);

/**
 * One disc that is both the iris and what lies behind it: nine blades around an
 * opening that shows warm film glow at rest and daylight once the camera is inside.
 */
export function irisMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      uOpen: { value: 0 },
      uDay: { value: 0 },
      uPage: { value: color("#fcfff4") },
      uDeep: { value: color("#0d250f") },
    },
    vertexShader: pass,
    fragmentShader: /* glsl */ `
      varying vec3 vPos;
      uniform float uOpen, uDay;
      uniform vec3 uPage, uDeep;
      const float N = 9.0;
      const float TAU = 6.2831853;
      void main() {
        vec2 p = vPos.xy;
        float r = length(p);
        float twist = 0.5 + uOpen * 1.1;
        float a = atan(p.y, p.x) + twist;
        float seg = TAU / N;
        // Distance to the nine-sided opening.
        float edge = r * cos(mod(a, seg) - seg * 0.5);
        float hole = mix(0.24, 0.72, uOpen);
        float aa = fwidth(edge) * 1.2;
        float blade = smoothstep(hole - aa, hole + aa, edge);

        // Each blade overlaps the next along a curved seam.
        float spiral = a + (r - hole) * 2.1;
        float f = fract(spiral / seg);
        vec3 metal = mix(vec3(0.012, 0.022, 0.016), vec3(0.045, 0.075, 0.057), f * f);
        metal += vec3(0.10, 0.075, 0.045) * smoothstep(0.10, 0.0, edge - hole) * (1.0 - uDay);
        metal *= 1.0 - 0.7 * smoothstep(0.03, 0.0, f);

        vec3 glow = mix(vec3(1.0, 0.56, 0.24), vec3(0.30, 0.09, 0.03), smoothstep(0.0, 0.26, r));
        glow += vec3(0.9, 0.72, 0.5) * smoothstep(0.10, 0.0, length(p - vec2(-0.05, 0.07)));
        vec3 through = mix(glow, uPage, uDay);
        gl_FragColor = vec4(mix(through, metal, blade), 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}

/** Stepped inside of the barrel, warmed from the back, then lit by the page. */
export function throatMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { uDay: { value: 0 }, uDeep: { value: color("#0d250f") }, uPage: { value: color("#fcfff4") } },
    vertexShader: /* glsl */ `
      varying vec3 vPos;
      varying vec3 vN;
      varying vec3 vView;
      void main() {
        vPos = position;
        vN = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vView = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vPos;
      varying vec3 vN;
      varying vec3 vView;
      uniform float uDay;
      uniform vec3 uDeep, uPage;
      void main() {
        vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);
        vec3 v = normalize(vView);
        float key = max(dot(n, normalize(vec3(-0.35, 0.8, 0.5))), 0.0);
        float rim = pow(1.0 - abs(dot(n, v)), 3.0);
        float depth = clamp((1.2 - vPos.z) / 1.4, 0.0, 1.0);
        vec3 c = uDeep * (0.45 + 1.7 * key) + vec3(0.45, 0.62, 0.52) * rim * 0.16;
        c += vec3(0.42, 0.17, 0.06) * pow(depth, 2.2) * 0.34 * (1.0 - uDay);
        float lit = uDay * smoothstep(0.35, 1.0, depth);
        c = mix(c, uPage, lit * 0.9);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}

const noise = /* glsl */ `
  float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
  // Repeats every k steps, so rays close up around the full circle without a seam.
  float noise1(float x, float k) {
    float i = floor(x), f = fract(x);
    return mix(hash(mod(i, k)), hash(mod(i + 1.0, k)), f * f * (3.0 - 2.0 * f));
  }
`;

/** Light thrown on the floor by the prism: rays that split into colour toward their edges. */
export function floorLightMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uStrength: { value: 1 }, uTime: { value: 0 } },
    vertexShader: pass,
    fragmentShader: /* glsl */ `
      varying vec3 vPos;
      uniform float uStrength, uTime;
      ${noise}
      float rays(float a, float shift) {
        float x = (a + shift) / 6.2831853;
        float n = noise1(x * 41.0 + uTime * 0.05, 41.0) * 0.6 + noise1(x * 97.0 - uTime * 0.08, 97.0) * 0.4;
        return pow(smoothstep(0.42, 0.95, n), 1.5);
      }
      void main() {
        vec2 p = vPos.xy * vec2(1.0, 1.25);
        float r = length(p);
        float a = atan(p.x, -p.y);
        vec3 spectrum = vec3(rays(a, 0.0), rays(a, 0.022), rays(a, 0.044));
        float reach = smoothstep(0.7, 1.7, r) * smoothstep(4.6, 1.5, r);
        vec3 warm = vec3(1.0, 0.86, 0.62) * smoothstep(1.9, 0.6, length(p - vec2(0.5, -0.9))) * 0.16;
        vec3 c = spectrum * vec3(1.0, 0.94, 1.0) * reach * 0.62 + warm;
        gl_FragColor = vec4(c * uStrength, 1.0);
      }
    `,
  });
}

/** Soft contact shadow with the faint ring a round glass leaves. */
export function floorShadowMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uStrength: { value: 1 } },
    vertexShader: pass,
    fragmentShader: /* glsl */ `
      varying vec3 vPos;
      uniform float uStrength;
      void main() {
        vec2 p = vPos.xy;
        float d = length(p * vec2(0.62, 0.95));
        float soft = exp(-d * d * 1.5) * 0.42;
        float ring = smoothstep(0.10, 0.0, abs(length(p * vec2(0.6, 0.95)) - 1.25)) * 0.10;
        gl_FragColor = vec4(vec3(0.10, 0.26, 0.17), (soft + ring) * uStrength);
        #include <colorspace_fragment>
      }
    `,
  });
}
