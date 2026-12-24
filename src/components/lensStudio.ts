import * as THREE from "three";

/**
 * The photo studio the lens stands in: a dim room with soft boxes overhead and at the
 * sides. Rendered once, for the metal (PMREM) and for the traced glass (cube map).
 * The object sits at the origin and the camera looks down -z.
 */
function softbox(color: string, power: number, feather: number) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    uniforms: { uColor: { value: new THREE.Color(color).multiplyScalar(power) }, uFeather: { value: feather } },
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      varying vec2 vUv; uniform vec3 uColor; uniform float uFeather;
      void main() {
        vec2 d = min(vUv, 1.0 - vUv);
        float a = smoothstep(0.0, uFeather, d.x) * smoothstep(0.0, uFeather, d.y);
        gl_FragColor = vec4(uColor, a);
      }`,
  });
}

type Box = { at: [number, number, number]; size: [number, number]; power: number; color?: string; feather?: number };

/**
 * At rest the barrel leans away from the camera, so its flank mirrors a ring of
 * directions behind it. The first four boxes sit on that ring, in the order they
 * read from the top of the barrel to its underside.
 */
const BOXES: Box[] = [
  { at: [-0.2, 4.7, -5.6], size: [3.4, 0.9], power: 1.7, feather: 0.4 },
  { at: [-4.5, 5.2, -2.0], size: [4.2, 6], power: 3.1, feather: 0.5 },
  { at: [-6.6, 0.2, -3.4], size: [0.55, 4.6], power: 1.5, color: "#f7f4ff", feather: 0.4 },
  { at: [-4.2, -3.2, -5.0], size: [2.2, 1.0], power: 1.1, color: "#e4f6ec", feather: 0.45 },
  // Right side: lights the face of the bezel and the clear ring inside it.
  { at: [6.4, -3.4, 1.6], size: [3.4, 3.6], power: 1.7, color: "#fbfaff", feather: 0.4 },
  { at: [7, 2.6, -1.4], size: [1.1, 6], power: 3, color: "#fffaf2", feather: 0.35 },
  // Small and hot: the streak along the bottom of the black cone.
  { at: [6.1, 4.2, 1.0], size: [1.0, 1.3], power: 9, feather: 0.6 },
  // Key above the camera, left: the glare on the front glass.
  { at: [-3.4, 4.6, 6], size: [3.6, 2.4], power: 5.5, feather: 0.25 },
  // Overhead, for the top faces.
  { at: [1.5, 6.6, 1.5], size: [6, 3], power: 3, feather: 0.3 },
];

export function buildStudio(gl: THREE.WebGLRenderer) {
  const scene = new THREE.Scene();
  const shade = (hex: string, k: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k), side: THREE.BackSide, toneMapped: false });
  const wall = (hex: string, k: number) => shade(hex, k);
  // +x, -x, +y, -y, +z (behind the camera), -z (behind the lens)
  const room = new THREE.Mesh(new THREE.BoxGeometry(18, 14, 18), [wall("#e6e5ea", 0.72), wall("#e0dee5", 0.55), wall("#f1f0f4", 0.8), wall("#c4e4d3", 0.5), wall("#c3cdc8", 0.3), wall("#e2dee8", 0.7)]);
  scene.add(room);
  for (const b of BOXES) {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(...b.size), softbox(b.color ?? "#ffffff", b.power, b.feather ?? 0.2));
    mesh.position.set(...b.at);
    mesh.lookAt(0, 0, 0);
    scene.add(mesh);
  }

  const pmrem = new THREE.PMREMGenerator(gl);
  const environment = pmrem.fromScene(scene, 0.015, 0.1, 40);
  pmrem.dispose();

  const cube = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const toneMapping = gl.toneMapping;
  gl.toneMapping = THREE.NoToneMapping;
  new THREE.CubeCamera(0.1, 40, cube).update(gl, scene);
  gl.toneMapping = toneMapping;

  scene.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.geometry.dispose();
    for (const m of [o.material].flat()) m.dispose();
  });
  return {
    environment: environment.texture,
    cube: cube.texture,
    dispose: () => {
      environment.dispose();
      cube.dispose();
    },
  };
}

export type Studio = ReturnType<typeof buildStudio>;
