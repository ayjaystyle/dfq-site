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

/** Camera and hit point in the lens's own space, for the shaders that trace rays. */
const localView = /* glsl */ `
  varying vec3 vPos;
  varying vec3 vNorm;
  varying vec3 vEye;
  void main() {
    vPos = position;
    vNorm = normal;
    vEye = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/**
 * One disc that is both the iris and what lies behind it. It sits unseen behind the
 * front glass at rest, and opens onto the page once the camera is inside.
 */
export function irisMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { uOpen: { value: 0 }, uDay: { value: 0 }, uPage: { value: color("#fcfff4") } },
    vertexShader: pass,
    fragmentShader: /* glsl */ `
      varying vec3 vPos;
      uniform float uOpen, uDay;
      uniform vec3 uPage;
      const float N = 9.0;
      const float TAU = 6.2831853;
      void main() {
        vec2 p = vPos.xy;
        float r = length(p);
        float a = atan(p.y, p.x) + 0.5 + uOpen * 1.1;
        float seg = TAU / N;
        float edge = r * cos(mod(a, seg) - seg * 0.5);
        float hole = mix(0.10, 0.60, uOpen);
        float aa = fwidth(edge) * 1.2;
        float blade = smoothstep(hole - aa, hole + aa, edge);

        // Near-black blades. Each overlaps the next along a curved seam.
        float f = fract((a + (r - hole) * 2.4) / seg);
        vec3 metal = mix(vec3(0.004, 0.007, 0.005), vec3(0.022, 0.028, 0.025), f * f);
        metal *= 1.0 - 0.7 * smoothstep(0.03, 0.0, f);
        metal += uPage * 0.07 * smoothstep(0.02, 0.0, edge - hole) * uDay;
        gl_FragColor = vec4(mix(mix(vec3(0.004), uPage, uDay), metal, blade), 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}

/** Stepped inside of the barrel: obsidian at rest, lit by the page as the iris opens. */
export function throatMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { uDay: { value: 0 }, uPage: { value: color("#fcfff4") }, uDark: { value: color("#050c06") } },
    vertexShader: localView,
    fragmentShader: /* glsl */ `
      varying vec3 vPos;
      varying vec3 vNorm;
      varying vec3 vEye;
      uniform float uDay;
      uniform vec3 uPage, uDark;
      void main() {
        vec3 v = normalize(vEye - vPos);
        float rim = pow(1.0 - abs(dot(normalize(vNorm), v)), 3.0);
        float depth = clamp((0.85 - vPos.z) / 0.6, 0.0, 1.0);
        vec3 c = uDark * 1.4 + vec3(0.10, 0.15, 0.12) * rim * 0.22;
        c = mix(c, uPage, uDay * smoothstep(0.35, 1.0, depth) * 0.9);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}

/** Soft shadow where one part meets the next. Fades along the part, from its first edge. */
export function contactShade() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `varying float vAlong; void main() { vAlong = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying float vAlong; void main() { float a = 1.0 - smoothstep(0.0, 0.14, vAlong); gl_FragColor = vec4(0.10, 0.10, 0.14, a * a * 0.62); }`,
    side: THREE.DoubleSide,
  });
}

/**
 * The front optic. Behind the first surface, rays run down a black, stepped chamber
 * and cross five coated elements. Each element mirrors the studio at its own size and
 * in its own coating colour, which is what makes a real lens look deep.
 */
export function opticMaterial(cube: THREE.Texture, aperture: number) {
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { uCube: { value: cube }, uAperture: { value: aperture }, uOpacity: { value: 1 } },
    vertexShader: localView,
    fragmentShader: /* glsl */ `
      varying vec3 vPos;
      varying vec3 vNorm;
      varying vec3 vEye;
      uniform mat4 modelMatrix;
      uniform samplerCube uCube;
      uniform float uAperture, uOpacity;

      vec3 studio(vec3 localDir, float blur) {
        return textureLod(uCube, normalize(mat3(modelMatrix) * localDir), blur).rgb;
      }

      // Reflection from one coated element: vertex depth z, curvature R (sign sets the side), radius a.
      vec3 element(vec3 o, vec3 d, float z, float R, float a, vec3 coat, float blur) {
        vec3 c = vec3(0.0, 0.0, z - R);
        vec3 oc = o - c;
        float b = dot(oc, d);
        float disc = b * b - dot(oc, oc) + R * R;
        if (disc < 0.0) return vec3(0.0);
        float t = R > 0.0 ? -b - sqrt(disc) : -b + sqrt(disc);
        vec3 q = o + d * t;
        float rad = length(q.xy) / a;
        float inside = smoothstep(1.0, 0.96, rad);
        vec3 n = normalize(q - c) * sign(R);
        vec3 r = reflect(d, n);
        float f = 0.5 + 1.6 * pow(1.0 - abs(dot(n, d)), 3.0);
        vec3 light = min(studio(r, blur), vec3(2.4));
        // Only the lamps read in a coated surface; the dim room stays black.
        light *= smoothstep(0.35, 2.4, max(light.r, max(light.g, light.b)));
        // The ground rim of the glass catches a thin line of light.
        float side = pow(max(dot(normalize(q.xy + 1e-5), normalize(vec2(0.75, -0.65))), 0.0), 2.0)
                   + 0.55 * pow(max(dot(normalize(q.xy + 1e-5), normalize(vec2(-0.6, 0.8))), 0.0), 5.0);
        float w = fwidth(rad) * 1.3 + 0.006;
        float line = smoothstep(w, 0.0, abs(rad - 0.965)) * side;
        return coat * (light * f * inside + line * 0.75);
      }

      void main() {
        vec3 d = normalize(vPos - vEye);
        vec3 n = normalize(vNorm);
        vec3 o = vPos;
        vec3 i = refract(d, n, 1.0 / 1.5);

        // Stepped chamber, painted from the back to the front so near rings cover far ones.
        vec3 dark = vec3(0.0011, 0.0026, 0.0013);
        vec3 bronze = vec3(0.30, 0.128, 0.092);
        vec3 c = vec3(0.0005, 0.0007, 0.0006);
        const float K = 9.0;
        for (float k = K; k >= 0.0; k -= 1.0) {
          float s = (k + 0.42 * sin(k * 2.7 + 0.6)) / K;
          float z = 0.72 - 0.34 * s;
          float ring = uAperture * mix(0.94, 0.20, pow(s, 0.8));
          vec2 q = (o + i * ((z - o.z) / i.z)).xy;
          float rad = length(q);
          vec2 u = q / max(rad, 1e-4);
          float aa = fwidth(rad) + 0.0015;
          float wall = smoothstep(ring - aa, ring + aa, rad);
          // Light from the upper left lands on the lower right of each step.
          float lit = pow(max(dot(u, normalize(vec2(0.62, -0.78))), 0.0), 1.7);
          float back = pow(max(dot(u, normalize(vec2(-0.7, 0.7))), 0.0), 4.0);
          float deep = smoothstep(0.0, 0.35, s) * smoothstep(1.02, 0.6, s);
          vec3 paint = dark + bronze * deep * (0.105 * lit + 0.014 * back + 0.010);
          c = mix(c, paint, wall);
          float keen = 0.25 + 0.75 * fract(sin(k * 12.99 + 1.7) * 43.7);
          c += mix(bronze, vec3(0.7, 0.5, 0.38), 0.35) * smoothstep(aa * 1.5, 0.0, abs(rad - ring)) * (0.30 * lit + 0.20 * back + 0.02) * keen;
        }

        float A = uAperture;
        c += element(o, i, 0.60,  0.80, A * 0.88, vec3(1.00, 0.52, 0.30), 3.2) * 0.060;
        c += element(o, i, 0.46, -0.95, A * 0.76, vec3(0.92, 0.42, 0.22), 3.6) * 0.070;
        c += element(o, i, 0.34,  0.42, A * 0.62, vec3(0.20, 0.72, 0.44), 3.0) * 0.030;
        c += element(o, i, 0.20, -0.50, A * 0.50, vec3(1.00, 0.50, 0.30), 2.6) * 0.085;
        c += element(o, i, 0.06,  0.26, A * 0.34, vec3(1.00, 0.72, 0.58), 1.4) * 0.160;

        // Two pinpoints: the lamp itself, seen deep in the glass.
        vec2 g = (o + i * ((0.30 - o.z) / i.z)).xy / A;
        c += vec3(1.0, 0.74, 0.62) * (0.85 * exp(-dot(g - vec2(-0.26, 0.24), g - vec2(-0.26, 0.24)) * 900.0) + 0.7 * exp(-dot(g - vec2(-0.40, 0.10), g - vec2(-0.40, 0.10)) * 2600.0));

        // First surface: clear glass, with the soft box as a curved glare.
        float fres = 0.035 + 0.22 * pow(1.0 - max(dot(-d, n), 0.0), 5.0);
        c += min(studio(reflect(d, n), 2.6), vec3(4.0)) * fres * vec3(0.94, 0.98, 1.0) * 0.8;

        gl_FragColor = vec4(c, uOpacity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
}

/**
 * Solid mint glass block. Each pixel follows its ray in, bounces it off the inner
 * faces and lets it out again onto the page or the studio, so the far edges and
 * facets show through the front.
 */
export function blockMaterial(cube: THREE.Texture, half: THREE.Vector3, cut: number) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uCube: { value: cube },
      uPage: { value: null as THREE.Texture | null },
      uTint: { value: color("#a9d9c0") },
      uView: { value: new THREE.Matrix4() },
      uHalf: { value: half },
      uCut: { value: cut },
      uBounces: { value: 6 },
      uTilt: { value: new THREE.Vector2() },
    },
    vertexShader: localView,
    fragmentShader: /* glsl */ `
      varying vec3 vPos;
      varying vec3 vNorm;
      varying vec3 vEye;
      uniform mat4 modelMatrix;
      uniform samplerCube uCube;
      uniform sampler2D uPage;
      uniform vec3 uTint;
      uniform mat4 uView;
      uniform vec3 uHalf;
      uniform vec2 uTilt;
      uniform float uCut, uBounces;
      const float IOR = 1.52;
      const float R2 = 0.70710678;
      const float R3 = 0.57735027;

      // The block has 26 faces, but they come in mirrored pairs along 13 axes: 3 flat sides,
      // 6 bevels and 4 corners. Each group is one vector, so no loop over the planes is needed.
      vec4 corners(vec3 v) { return vec4(v.x + v.y + v.z, v.x + v.y - v.z, v.x - v.y + v.z, -v.x + v.y + v.z); }
      float least(vec3 v) { return min(v.x, min(v.y, v.z)); }
      float least(vec4 v) { return min(min(v.x, v.y), min(v.z, v.w)); }
      vec3 pick(vec3 v, float m) { return v.x == m ? vec3(1.0, 0.0, 0.0) : v.y == m ? vec3(0.0, 1.0, 0.0) : vec3(0.0, 0.0, 1.0); }

      // Distance from p along d to the way out, and the face it leaves by.
      float leave(vec3 p, vec3 d, vec3 bevel, float corner, out vec3 face) {
        vec3 da = d + d.yzx, db = d - d.yzx;
        vec4 dc = corners(d);
        vec3 t1 = (uHalf - sign(d) * p) / max(abs(d), 1e-4);
        vec3 t2 = (bevel - sign(da) * (p + p.yzx)) / max(abs(da), 1e-4);
        vec3 t3 = (bevel - sign(db) * (p - p.yzx)) / max(abs(db), 1e-4);
        vec4 t4 = (vec4(corner) - sign(dc) * corners(p)) / max(abs(dc), 1e-4);
        float m1 = least(t1), m2 = least(t2), m3 = least(t3), m4 = least(t4);
        float t = min(min(m1, m2), min(m3, m4));
        if (t == m1) face = pick(t1, m1);
        else if (t == m2) { vec3 k = pick(t2, m2); face = (k + k.zxy) * R2; }
        else if (t == m3) { vec3 k = pick(t3, m3); face = (k - k.zxy) * R2; }
        else face = (t4.x == m4 ? vec3(1.0) : t4.y == m4 ? vec3(1.0, 1.0, -1.0) : t4.z == m4 ? vec3(1.0, -1.0, 1.0) : vec3(-1.0, 1.0, 1.0)) * R3;
        if (dot(face, d) < 0.0) face = -face;
        return max(t, 0.0);
      }

      // Distance from p to the nearest other face. With "slant" it is measured along the face p is on.
      float toEdge(vec3 p, vec3 face, vec3 bevel, float corner, float slant) {
        vec3 a1 = abs(face), a2 = abs(face + face.yzx) * R2, a3 = abs(face - face.yzx) * R2;
        vec4 a4 = abs(corners(face)) * R3;
        vec3 e1 = (uHalf - abs(p)) / mix(vec3(1.0), sqrt(max(1.0 - a1 * a1, 1e-6)), slant) + step(0.999, a1) * 1e3;
        vec3 e2 = (bevel - abs(p + p.yzx)) * R2 / mix(vec3(1.0), sqrt(max(1.0 - a2 * a2, 1e-6)), slant) + step(0.999, a2) * 1e3;
        vec3 e3 = (bevel - abs(p - p.yzx)) * R2 / mix(vec3(1.0), sqrt(max(1.0 - a3 * a3, 1e-6)), slant) + step(0.999, a3) * 1e3;
        vec4 e4 = (vec4(corner) - abs(corners(p))) * R3 / mix(vec4(1.0), sqrt(max(1.0 - a4 * a4, 1e-6)), slant) + step(0.999, a4) * 1e3;
        return min(min(least(e1), least(e2)), min(least(e3), least(e4)));
      }

      vec3 outside(vec3 p, vec3 d) {
        vec3 w = normalize(mat3(modelMatrix) * d);
        // A bright tent around the block keeps its inner faces pale.
        vec3 room = mix(min(textureLod(uCube, w, 2.5).rgb * 1.2, vec3(1.5)) * vec3(0.84, 1.0, 0.92), vec3(0.84, 0.965, 0.90), 0.5);
        if (w.z > -0.04) return room;
        vec3 at = (modelMatrix * vec4(p, 1.0)).xyz;
        at += w * ((-4.5 - at.z) / w.z);
        vec4 clip = uView * vec4(at, 1.0);
        vec2 uv = clip.xy / clip.w * 0.5 + 0.5;
        vec3 page = mix(texture2D(uPage, clamp(uv, 0.002, 0.998)).rgb, vec3(0.90, 0.97, 0.935), 0.72);
        vec2 over = max(abs(uv - 0.5) - 0.5, 0.0);
        float seen = smoothstep(0.04, 0.45, -w.z) * smoothstep(0.7, 0.0, max(over.x, over.y));
        return mix(room, page, seen);
      }

      float bell(float x, float w) { return exp(-x * x / (w * w)); }
      float schlick(float c) { return 0.0426 + 0.9574 * pow(1.0 - c, 5.0); }

      void main() {
        vec3 n = normalize(vNorm);
        vec3 d = normalize(vPos - vEye);
        float f = schlick(max(dot(-d, n), 0.0));
        vec3 c = min(textureLod(uCube, normalize(mat3(modelMatrix) * reflect(d, n)), 1.5).rgb, vec3(5.0)) * f;
        // The polished bevels carry a bright line of overhead light.
        vec3 m = abs(n);
        float bevel = 1.0 - smoothstep(0.90, 0.97, max(m.x, max(m.y, m.z)));
        vec3 up = normalize(mat3(modelMatrix) * n);
        float lit = pow(max(dot(up, normalize(vec3(-0.35, 0.75, 0.55))), 0.0), 2.0);
        // The edge between the two shaded faces burns white; the ones around the front stay mint.
        float crest = smoothstep(0.35, 0.1, m.z);
        c = mix(c, mix(uTint * vec3(0.92, 1.0, 0.96), vec3(1.0), 0.25 + 0.75 * max(crest, lit * 0.7)), bevel * 0.86);
        vec3 through = vec3(1.0 - f) * (1.0 - 0.80 * bevel);
        vec3 p = vPos;
        d = refract(d, n, 1.0 / IOR);

        vec3 bevelReach = uHalf + uHalf.yzx - uCut;
        float cornerReach = uHalf.x + uHalf.y + uHalf.z - 2.0 * uCut;
        for (float bounce = 0.0; bounce < 6.0; bounce++) {
          if (bounce >= uBounces) break;
          vec3 face;
          float t = leave(p, d, bevelReach, cornerReach, face);
          p += d * t;
          through *= pow(uTint, vec3(t * 0.18));

          // A cut edge catches light, inside as well as outside.
          float near = toEdge(p, face, bevelReach, cornerReach, 0.0);
          c += through * smoothstep(0.012, 0.0, near) * 0.13;

          vec3 o = refract(d, -face, IOR);
          if (dot(o, o) > 0.0) {
            float g = schlick(max(dot(o, face), 0.0));
            c += through * (1.0 - g) * outside(p, o);
            through *= g;
          }
          d = reflect(d, -face);
          if (max(through.r, max(through.g, through.b)) < 0.03) break;
        }
        c += through * outside(p, d) * 0.9;

        // Polished glass this thick gathers the room into slow gradients, with folded facets at the far corners.
        {
          vec3 h = vPos / uHalf;
          float slide = uTilt.x * 1.1 - uTilt.y * 0.8;
          float tone = 0.7;
          float hold = 0.0;
          if (m.x > 0.97) {
            float fold = smoothstep(-0.60, -0.64, h.y + h.z * 0.10);
            tone = 0.46 + 0.62 * bell(h.y + 0.46 + slide, 0.26) + 0.34 * bell(h.y - 0.95 + slide, 0.30) - 0.34 * smoothstep(0.1, 1.0, h.z) * smoothstep(-0.5, 0.3, h.y) + 0.14 * bell(h.z + 0.55 + h.y * 0.5 + slide, 0.22);
            float facet = 0.42 + 0.60 * bell(h.y + 0.76 - h.z * 0.10 + slide * 0.4, 0.05) + 0.50 * bell(h.z + 0.30 + h.y * 0.8 + 0.6, 0.20);
            tone = mix(tone, facet, fold);
            hold = 0.74;
          }
          if (m.y > 0.97) {
            float fold = smoothstep(0.50, 0.53, h.x + h.z * 0.16);
            tone = 0.62 - 0.22 * bell(h.x + 0.15 + slide, 0.45) + 0.42 * bell(h.x - 0.42 + h.z * 0.3 + slide, 0.12) + 0.22 * smoothstep(0.2, 1.0, h.z);
            float facet = 0.36 + 0.66 * bell(h.x - 0.72 + h.z * 0.28 + slide * 0.4, 0.055) + 0.40 * bell(h.x - 0.95 - h.z * 0.12, 0.08);
            tone = mix(tone, facet, fold);
            hold = 0.70;
          }
          vec3 deep = uTint * vec3(0.32, 0.55, 0.45);
          c = mix(c, mix(deep, vec3(0.90, 0.985, 0.945), clamp(tone, 0.0, 1.1)), hold);
        }

        // Soft box sheens on the flat faces. They slide as the block turns.
        vec3 q = vPos / uHalf;
        float go = uTilt.x * 1.3 - uTilt.y * 0.9;
        float sheen = 0.0;
        if (m.z > 0.97) sheen = 0.22 + 0.50 * bell(q.x - 0.40 + q.y * 0.16 + go, 0.09) + 0.30 * bell(q.x + 0.15 + q.y * 0.55 + go, 0.42);
        // Through the front face, the far side walls show as darker green bands.
        if (m.z > 0.97) {
          float wall = smoothstep(0.64, 0.67, q.x + q.y * 0.05);
          float ledge = smoothstep(-0.80, -0.83, q.y - q.x * 0.04) * (1.0 - wall);
          float ripple = 0.55 + 0.45 * sin(q.y * 9.0 + q.x * 5.0 + go * 4.0);
          c = mix(c, uTint * vec3(0.46, 0.64, 0.55), wall * (0.22 + 0.60 * ripple) + ledge * 0.34);
          // The far corner itself, a bright seam between the bands and the clear face.
          c = mix(c, vec3(1.0), 0.55 * bell(q.x + q.y * 0.05 - 0.655, 0.012));
        }
        c = mix(c, vec3(0.97, 1.0, 0.985), sheen * 0.85);

        // Where two polished planes meet there is a hairline of white, with a thin green line inside it.
        float rim = toEdge(vPos, n, bevelReach, cornerReach, 1.0);
        c = mix(c, uTint * vec3(0.42, 0.62, 0.52), smoothstep(0.034, 0.012, rim) * 0.42 * (1.0 - bevel));
        c = mix(c, vec3(1.0), smoothstep(0.013, 0.003, rim) * 0.7);
        c = max(c, uTint * 0.52);
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
}

/**
 * Floor light and shadow, drawn in the layout's own pixels (1280 by 720, origin at the
 * lens foot) behind everything else. Rays are placed one by one, so none of them
 * can turn into a starburst.
 */
const LAYOUT = /* glsl */ `
  uniform vec4 uFrame; // width and height of the view, then the lens foot, in layout pixels
  vec4 place(vec2 px) {
    vec2 at = (px + uFrame.zw) / uFrame.xy;
    return vec4(at.x * 2.0 - 1.0, 1.0 - at.y * 2.0, 0.99999, 1.0);
  }
`;

/** Values both floor materials read. */
export function floorUniforms() {
  return { uStrength: { value: 1 }, uTime: { value: 0 }, uFrame: { value: new THREE.Vector4(1280, 720, 640, 540) }, uDrift: { value: 0 } };
}
export type FloorUniforms = ReturnType<typeof floorUniforms>;

/** The pool of shadow and its ring. The quad covers only the area they reach. */
export function floorMaterial(uniforms: FloorUniforms) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    uniforms,
    vertexShader: /* glsl */ `
      varying vec2 vPx;
      ${LAYOUT}
      void main() {
        vPx = mix(vec2(-780.0, -280.0), vec2(780.0, 330.0), vec2(uv.x, 1.0 - uv.y));
        gl_Position = place(vPx);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 vPx;
      uniform float uStrength;
      void over(inout vec4 base, vec4 top) {
        float a = top.a + base.a * (1.0 - top.a);
        base.rgb = (top.rgb * top.a + base.rgb * base.a * (1.0 - top.a)) / max(a, 1e-4);
        base.a = a;
      }

      void main() {
        vec2 p = vPx;
        // Shadow: a deep soft pool under the lens, and the ring its round body throws.
        vec2 pool = (p - vec2(112.0, 42.0)) / vec2(190.0, 54.0);
        float soft = exp(-dot(pool, pool) * 1.05) * 0.84;
        vec2 e = (p - vec2(-8.0, 26.0)) / vec2(208.0, 57.0);
        float el = length(e);
        float ang = atan(e.y, e.x);
        float arc = exp(-pow((el - 1.0) / 0.115, 2.0));
        float round = ang < -1.5 ? ang + 6.2831853 : ang;
        float ring = arc * smoothstep(0.35, 1.7, round) * smoothstep(3.95, 3.0, round) * 0.42;
        vec2 halo = (p - vec2(10.0, 0.0)) / vec2(330.0, 120.0);
        float glow = exp(-dot(halo, halo)) * 0.62;
        vec4 c = vec4(vec3(0.985, 1.0, 0.985), glow);
        over(c, vec4(0.30, 0.475, 0.39, max(soft, ring)));

        // Bright edge along the ring, as from a wine glass foot.
        float lip = exp(-pow((el - 0.90) / 0.035, 2.0)) * smoothstep(0.7, 1.5, ang) * smoothstep(3.0, 2.0, ang);
        over(c, vec4(1.0, 0.985, 0.94, lip * 0.42));
        gl_FragColor = vec4(c.rgb, c.a * uStrength);
      }
    `,
  });
}

/** From x, y, to x, y, width at both ends, strength, which side is warm, phase of the glint. */
const RAYS = [
  [-62, 10, -330, 150, 7, 25, 0.8, -1, 0],
  [-40, 52, -245, 190, 7, 24, 0.6, 1, 1.7],
  [-14, 26, -118, 180, 8, 27, 0.78, -1, 2.9],
  [-225, -4, -440, 34, 3, 10, 0.7, -1, 4.1],
  [-280, 26, -500, 66, 5, 15, 0.45, 1, 5.2],
  [-120, 10, -300, 92, 3, 9, 0.7, 1, 2.4],
  [-52, 30, -300, 196, 3, 11, 0.55, -1, 5.8],
  [-4, 40, -62, 186, 4, 14, 0.55, -1, 3.9],
  [48, -10, 385, 176, 7, 25, 0.95, 1, 0.8],
  [66, -6, 330, 92, 5, 13, 0.62, -1, 3.3],
  [84, 30, 236, 146, 4, 9, 0.6, 1, 2.2],
  [168, -14, 520, 72, 5, 16, 0.85, -1, 1.1],
  [120, -20, 410, 18, 2.5, 7, 0.75, -1, 4.6],
];

/** One narrow quad per ray, so a ray costs only the pixels it lights. Drawn in this order. */
export function rayGeometry() {
  const g = new THREE.InstancedBufferGeometry();
  const quad = new THREE.PlaneGeometry(1, 1);
  g.setAttribute("position", quad.getAttribute("position"));
  g.setAttribute("uv", quad.getAttribute("uv"));
  g.setIndex(quad.getIndex());
  g.instanceCount = RAYS.length;
  g.setAttribute("aLine", new THREE.InstancedBufferAttribute(new Float32Array(RAYS.flatMap((r) => r.slice(0, 4))), 4));
  g.setAttribute("aLook", new THREE.InstancedBufferAttribute(new Float32Array(RAYS.flatMap((r) => r.slice(4, 8))), 4));
  g.setAttribute("aPhase", new THREE.InstancedBufferAttribute(new Float32Array(RAYS.map((r) => r[8])), 1));
  return g;
}

export function rayMaterial(uniforms: FloorUniforms) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    side: THREE.DoubleSide,
    forceSinglePass: true,
    uniforms,
    vertexShader: /* glsl */ `
      attribute vec4 aLine, aLook;
      attribute float aPhase;
      uniform float uDrift, uTime;
      varying vec2 vPx;
      flat varying vec4 vLine, vLook;
      flat varying float vGlint;
      ${LAYOUT}
      void main() {
        vLine = aLine + vec4(0.0, 0.0, uDrift, 0.0);
        vLook = aLook;
        vGlint = 0.88 + 0.12 * sin(uTime * 0.55 + aPhase);
        vec2 ab = vLine.zw - vLine.xy;
        vec2 u = normalize(ab);
        float s = mix(-0.05, 1.12, uv.y);
        float w = mix(aLook.x, aLook.y, clamp(s, 0.0, 1.3)) * 1.3;
        vPx = vLine.xy + ab * s + vec2(u.y, -u.x) * (uv.x * 2.0 - 1.0) * 2.0 * max(w, aLook.x * 1.3);
        gl_Position = place(vPx);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 vPx;
      flat varying vec4 vLine, vLook;
      flat varying float vGlint;
      uniform float uStrength;

      // Pearl core with gold on one side and cyan to violet on the other.
      void main() {
        vec2 ab = vLine.zw - vLine.xy;
        float len = length(ab);
        vec2 u = ab / len;
        vec2 q = vPx - vLine.xy;
        float s = dot(q, u) / len;
        float x = (q.x * u.y - q.y * u.x) / (mix(vLook.x, vLook.y, clamp(s, 0.0, 1.3)) * 1.3) * vLook.w;
        float body = exp(-pow(abs(x), 2.4) * 1.5);
        float run = smoothstep(-0.05, 0.28, s) * (1.0 - smoothstep(0.45, 1.12, s));
        vec3 warm = mix(vec3(1.0, 0.74, 0.74), vec3(1.0, 0.87, 0.80), smoothstep(-1.25, -0.4, x));
        vec3 cool = mix(vec3(0.74, 0.95, 1.0), vec3(0.74, 0.78, 1.0), smoothstep(0.45, 1.1, x));
        vec3 c = mix(warm, vec3(1.0, 1.0, 0.99), smoothstep(-0.55, -0.05, x));
        c = mix(c, cool, smoothstep(0.05, 0.5, x));
        gl_FragColor = vec4(c, body * run * vLook.z * vGlint * uStrength);
      }
    `,
  });
}
