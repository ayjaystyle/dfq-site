"use client";

import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { heroProgress, orbit } from "@/lib/hero";
import { floorLightMaterial, floorShadowMaterial, irisMaterial, throatMaterial } from "./lensMaterials";

const SILVER = "#e6dee8";
const MINT = "#aee6c8";
const DEEP = "#0d250f";

/** Resting pose: front glass toward the lower right, as in the approved still. */
const REST = { yaw: 0.62, pitch: 0.36 };
/** Where the iris sits inside the barrel. The camera ends just in front of it. */
const IRIS_Z = 0.32;
const STIFFNESS = 320;
const DAMPING = 24;

type Props = {
  word: RefObject<HTMLHeadingElement | null>;
  active: boolean;
  reduced: boolean;
  onReady: () => void;
  onLost: () => void;
};

export default function LensScene({ word, active, reduced, onReady, onLost }: Props) {
  const [dpr, setDpr] = useState(1.75);
  return (
    <Canvas
      frameloop={!active ? "never" : reduced ? "demand" : "always"}
      dpr={[1, dpr]}
      camera={{ fov: 30, position: [0, 0, 9.4], near: 0.02, far: 60 }}
      gl={{ antialias: true, powerPreference: "high-performance", toneMapping: THREE.NeutralToneMapping }}
      onCreated={({ gl }) => {
        gl.transmissionResolutionScale = 0.6;
        gl.domElement.addEventListener("webglcontextlost", onLost, { once: true });
      }}
    >
      <PerformanceMonitor onDecline={() => setDpr(1.25)} onFallback={() => setDpr(1)} flipflops={2} />
      <Backdrop word={word} />
      <Studio />
      <Lens reduced={reduced} onReady={onReady} />
    </Canvas>
  );
}

/**
 * Paints the page gradient and the wordmark into the scene, at the exact place the
 * DOM draws them, so the glass can refract the letters.
 */
function Backdrop({ word }: { word: RefObject<HTMLHeadingElement | null> }) {
  const scene = useThree((s) => s.scene);
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    const el = word.current;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!el || !ctx) return;
    const scale = Math.min(window.devicePixelRatio, 2);
    canvas.width = Math.round(size.width * scale);
    canvas.height = Math.round(size.height * scale);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.generateMipmaps = false;
    texture.minFilter = THREE.LinearFilter;
    let live = true;

    const paint = () => {
      if (!live) return;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      const light = ctx.createLinearGradient(0, 0, 0, size.height);
      light.addColorStop(0, "#fcfff4");
      light.addColorStop(0.22, "#fcfff4");
      light.addColorStop(1, "#aee6c8");
      ctx.fillStyle = light;
      ctx.fillRect(0, 0, size.width, size.height);

      const css = getComputedStyle(el);
      const range = document.createRange();
      range.selectNodeContents(el);
      const box = range.getBoundingClientRect();
      const stage = el.parentElement!.getBoundingClientRect();
      ctx.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
      ctx.letterSpacing = css.letterSpacing;
      ctx.fillStyle = css.color;
      ctx.textBaseline = "alphabetic";
      const m = ctx.measureText("AYJAY");
      const ascent = m.fontBoundingBoxAscent;
      const descent = m.fontBoundingBoxDescent;
      const middle = box.top - stage.top + box.height / 2;
      ctx.fillText("AYJAY", box.left - stage.left, middle + (ascent - descent) / 2);
      texture.needsUpdate = true;
      invalidate();
    };

    paint();
    document.fonts.ready.then(paint);
    scene.background = texture;
    return () => {
      live = false;
      scene.background = null;
      texture.dispose();
    };
  }, [scene, size, word, invalidate]);

  return null;
}

/** Soft boxes for the metal to reflect. Built in code, so nothing is fetched. */
function Studio() {
  return (
    <>
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#8a9992"]} />
        <Lightformer form="rect" intensity={3} color="#ffffff" position={[0, 6, 2]} rotation={[Math.PI / 2, 0, 0]} scale={[9, 4, 1]} />
        <Lightformer form="rect" intensity={2.1} color="#fbf7ff" position={[-6, 1.5, 2]} rotation={[0, Math.PI / 2, 0]} scale={[5, 5, 1]} />
        <Lightformer form="rect" intensity={1.7} color="#f1e9fb" position={[6, 2.5, 1]} rotation={[0, -Math.PI / 2, 0]} scale={[1.2, 6, 1]} />
        <Lightformer form="rect" intensity={2.2} color="#ffffff" position={[-1.6, 3, 7]} rotation={[0, Math.PI, 0]} scale={[2.4, 1.4, 1]} />
        <Lightformer form="rect" intensity={0.9} color={MINT} position={[0, -5, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[60, 60, 1]} />
        <Lightformer form="rect" intensity={0.12} color="#152018" position={[3.4, 0, 6]} rotation={[0, Math.PI, 0]} scale={[1.6, 7, 1]} />
        <Lightformer form="rect" intensity={0.12} color="#152018" position={[-3.6, -1, 5]} rotation={[0, Math.PI, 0]} scale={[1, 7, 1]} />
      </Environment>
      <directionalLight position={[-3, 6, 5]} intensity={0.5} color="#fffaf0" />
    </>
  );
}

/** Turned part, given as [radius, z] pairs. The lens axis is +z. */
function turned(points: [number, number][], segments = 128) {
  const g = new THREE.LatheGeometry(points.map(([r, z]) => new THREE.Vector2(r, z)), segments);
  g.rotateX(Math.PI / 2);
  return g;
}

function prismShape(grow = 0) {
  const w = 0.44 + grow;
  const h = 0.98 + grow;
  const s = new THREE.Shape();
  s.moveTo(-w, -h);
  s.lineTo(w, -h);
  s.lineTo(w, h);
  s.lineTo(-0.2, h);
  s.lineTo(-w, 0.72);
  s.closePath();
  return s;
}

/** A band of film bent around the barrel. */
function filmBand(radius: number, width: number, from: number, sweep: number) {
  const steps = 96;
  const position: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = from + sweep * t;
    const lean = 0.62 + 0.16 * Math.sin(t * Math.PI * 1.4);
    for (const side of [-0.5, 0.5]) {
      const r = radius + side * width * lean;
      position.push(Math.cos(a) * r, Math.sin(a) * r, side * width * Math.cos(lean) + 0.3 * Math.sin(t * Math.PI * 2));
      uv.push(t, side + 0.5);
    }
    if (i < steps) {
      const k = i * 2;
      index.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

function filmTexture() {
  const c = document.createElement("canvas");
  c.width = 2048;
  c.height = 256;
  const x = c.getContext("2d")!;
  x.fillStyle = "rgba(150,186,166,0.95)";
  x.fillRect(0, 0, c.width, c.height);
  const frames = 6;
  const fw = c.width / frames;
  for (let i = 0; i < frames; i++) {
    x.clearRect(i * fw + 10, 48, fw - 20, 160);
    x.fillStyle = "rgba(205,232,216,0.62)";
    x.fillRect(i * fw + 10, 48, fw - 20, 160);
  }
  const holes = 48;
  for (let i = 0; i < holes; i++) {
    const hx = (i + 0.5) * (c.width / holes) - 11;
    for (const hy of [12, 218]) {
      x.beginPath();
      x.roundRect(hx, hy, 22, 26, 5);
      x.save();
      x.clip();
      x.clearRect(hx, hy, 22, 26);
      x.restore();
    }
  }
  x.fillStyle = "rgba(255,255,255,0.95)";
  x.fillRect(0, 0, c.width, 3);
  x.fillRect(0, c.height - 3, c.width, 3);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const smooth = THREE.MathUtils.smoothstep;
const lerp = THREE.MathUtils.lerp;

function Lens({ reduced, onReady }: { reduced: boolean; onReady: () => void }) {
  const invalidate = useThree((s) => s.invalidate);
  const rig = useRef<THREE.Group>(null);
  const strips = useRef<THREE.Group>(null);
  const prism = useRef<THREE.Mesh>(null);
  const front = useRef<THREE.Mesh>(null);
  const floor = useRef<THREE.Group>(null);
  const grip = useRef<THREE.InstancedMesh>(null);
  const spring = useRef({ yaw: REST.yaw, pitch: REST.pitch, vy: 0, vp: 0 });
  const frames = useRef(0);

  const geo = useMemo(
    () => ({
      rear: turned([[0.7, -1.2], [0.94, -1.2], [0.98, -1.16], [0.98, -0.9], [1.0, -0.88]]),
      rearCap: turned([[0, -1.12], [0.72, -1.12], [0.72, -1.2]]),
      collar: turned([[1.0, -0.9], [1.26, -0.9], [1.3, -0.86], [1.3, -0.44], [1.27, -0.41], [1.27, -0.38], [1.3, -0.35], [1.3, -0.24], [1.26, -0.2], [1.16, -0.2]]),
      seam: turned([[1.15, -0.24], [1.15, 0.24]]),
      mid: turned([[1.14, -0.16], [1.19, -0.16], [1.22, -0.13], [1.22, 0.14], [1.19, 0.17], [1.14, 0.17]]),
      core: turned([[1.0, 0.16], [1.0, 0.84]]),
      glassBand: turned([[1.02, 0.2], [1.19, 0.2], [1.22, 0.23], [1.22, 0.77], [1.19, 0.8], [1.02, 0.8]]),
      frontRing: turned([[1.14, 0.83], [1.23, 0.83], [1.27, 0.87], [1.27, 1.22], [1.24, 1.26], [1.17, 1.28], [1.08, 1.26], [1.06, 1.2]]),
      throat: turned([[1.07, 1.24], [0.99, 1.1], [0.88, 1.03], [0.88, 0.98], [0.84, 0.96], [0.81, 0.8], [0.77, 0.79], [0.75, 0.64], [0.71, 0.63], [0.69, 0.48], [0.66, 0.47], [0.64, 0.34], [0.64, 0.1]]),
      dome: (() => {
        const g = new THREE.SphereGeometry(1.9, 64, 32, 0, Math.PI * 2, 0, Math.asin(0.87 / 1.9));
        g.rotateX(Math.PI / 2);
        g.translate(0, 0, 1.0 - 1.9 * Math.cos(Math.asin(0.87 / 1.9)));
        return g;
      })(),
      inner: (() => {
        const g = new THREE.SphereGeometry(1.3, 48, 24, 0, Math.PI * 2, 0, Math.asin(0.76 / 1.3));
        g.rotateX(Math.PI / 2);
        g.translate(0, 0, 0.7 - 1.3 * Math.cos(Math.asin(0.76 / 1.3)));
        return g;
      })(),
      // A slim optical plate with one clipped corner.
      prism: (() => {
        const g = new THREE.ExtrudeGeometry(prismShape(), { depth: 0.14, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4 });
        g.translate(0, 0, -0.07);
        return g;
      })(),
      prismEdge: (() => {
        const solid = new THREE.ExtrudeGeometry(prismShape(0.03), { depth: 0.2, bevelEnabled: false });
        solid.translate(0, 0, -0.1);
        const g = new THREE.EdgesGeometry(solid, 20);
        solid.dispose();
        return g;
      })(),
      stripA: filmBand(2.12, 0.62, -0.15, 1.75),
      stripB: filmBand(2.12, 0.62, Math.PI - 0.15, 1.75),
    }),
    [],
  );

  const mat = useMemo(() => {
    const silver = new THREE.MeshPhysicalMaterial({ color: SILVER, metalness: 1, roughness: 0.36, anisotropy: 0.3, anisotropyRotation: Math.PI / 2, clearcoat: 0.25, clearcoatRoughness: 0.2, side: THREE.DoubleSide });
    const seam = new THREE.MeshStandardMaterial({ color: "#5d6a62", metalness: 0.9, roughness: 0.45, side: THREE.DoubleSide });
    const core = new THREE.MeshPhysicalMaterial({ color: "#cfeedd", metalness: 0.55, roughness: 0.28 });
    const glass = new THREE.MeshPhysicalMaterial({
      color: "#f4fff9", transmission: 1, thickness: 0.55, ior: 1.36, roughness: 0.02, dispersion: 4,
      attenuationColor: new THREE.Color("#8fd9b4"), attenuationDistance: 2.6, specularIntensity: 1, clearcoat: 1, clearcoatRoughness: 0.03,
    });
    const band = glass.clone();
    band.thickness = 0.25;
    band.attenuationDistance = 0.8;
    // Clear mint, very little surface sheen: the edges and the bent light do the describing.
    const prism = glass.clone();
    prism.color.set("#effff6");
    prism.thickness = 0.5;
    prism.ior = 1.42;
    prism.dispersion = 7;
    prism.attenuationDistance = 3.2;
    prism.specularIntensity = 0.35;
    prism.clearcoat = 0;
    prism.envMapIntensity = 0.3;
    prism.transparent = true;
    prism.opacity = 0.88;
    const prismEdge = new THREE.LineBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.8, depthWrite: false });
    const cap = new THREE.MeshStandardMaterial({ color: DEEP, metalness: 0.4, roughness: 0.5, side: THREE.DoubleSide });
    // Black and additive: only reflections show, so the glass stays clear.
    const element = new THREE.MeshPhysicalMaterial({ color: "#000000", transparent: true, blending: THREE.AdditiveBlending, roughness: 0.02, metalness: 0, clearcoat: 1, clearcoatRoughness: 0, iridescence: 0.22, iridescenceIOR: 1.5, iridescenceThicknessMinimum: 180, iridescenceThicknessMaximum: 180, envMapIntensity: 0.75, depthWrite: false });
    const inner = element.clone();
    inner.specularColor.set("#ffb877");
    inner.envMapIntensity = 0.45;
    const film = new THREE.MeshPhysicalMaterial({ map: filmTexture(), transparent: true, opacity: 0.35, roughness: 0.25, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.2 });
    return { silver, seam, core, prism, prismEdge, band, cap, element, inner, film, throat: throatMaterial(), iris: irisMaterial(), light: floorLightMaterial(), shadow: floorShadowMaterial() };
  }, []);

  // Fine grip ribs around the middle ring.
  useEffect(() => {
    const mesh = grip.current;
    if (!mesh) return;
    const o = new THREE.Object3D();
    for (let i = 0; i < mesh.count; i++) {
      const a = (i / mesh.count) * Math.PI * 2;
      o.position.set(Math.cos(a) * 1.222, Math.sin(a) * 1.222, 0.005);
      o.rotation.set(0, 0, a);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  useEffect(() => {
    const wake = () => invalidate();
    window.addEventListener("lens:wake", wake);
    const stop = heroProgress.on("change", wake);
    return () => {
      window.removeEventListener("lens:wake", wake);
      stop();
    };
  }, [invalidate]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 1 / 20);
    const time = reduced ? 0 : state.clock.elapsedTime;
    const p = reduced ? 0 : heroProgress.get();
    const { width, height } = state.size;
    const aspect = width / height;

    // Drag and pointer lean, on the 320 / 24 spring, unwinding as the camera moves in.
    const face = smooth(p, 0.02, 0.5);
    const lean = reduced ? 0 : 1;
    const s = spring.current;
    const turn = Math.PI * 2;
    const nearest = Math.round((REST.yaw + orbit.yaw) / turn) * turn;
    const wantYaw = lerp(REST.yaw + orbit.yaw + orbit.px * 0.12 * lean, nearest, face);
    const wantPitch = lerp(REST.pitch + orbit.pitch + orbit.py * 0.08 * lean, 0, face);
    const steps = 4;
    for (let i = 0; i < steps; i++) {
      const h = dt / steps;
      s.vy += (STIFFNESS * (wantYaw - s.yaw) - DAMPING * s.vy) * h;
      s.vp += (STIFFNESS * (wantPitch - s.pitch) - DAMPING * s.vp) * h;
      s.yaw += s.vy * h;
      s.pitch += s.vp * h;
    }
    if (reduced && Math.abs(s.vy) + Math.abs(s.vp) + Math.abs(wantYaw - s.yaw) + Math.abs(wantPitch - s.pitch) > 0.001) invalidate();

    const idle = 1 - face;
    const fit = Math.min(0.8, 0.32 + aspect * 0.36);
    if (rig.current) {
      rig.current.rotation.set(s.pitch + Math.sin(time * 0.6) * 0.03 * idle, s.yaw + Math.sin(time * 0.43) * 0.05 * idle, -0.06 * idle);
      rig.current.position.y = lerp((aspect < 0.8 ? 0.1 : 0.2) + Math.sin(time * 0.9) * 0.05, 0, face);
      rig.current.scale.setScalar(lerp(fit, 1, smooth(p, 0, 0.6)));
    }
    if (strips.current) {
      strips.current.rotation.z = time * 0.09 + p * 1.6;
      strips.current.visible = p < 0.7;
    }
    if (prism.current) prism.current.visible = p < 0.8;
    if (floor.current) {
      floor.current.visible = p < 0.5;
      floor.current.scale.setScalar(fit);
    }
    const fade = 1 - smooth(p, 0.05, 0.4);
    mat.light.uniforms.uStrength.value = fade;
    mat.light.uniforms.uTime.value = time;
    mat.shadow.uniforms.uStrength.value = fade;

    // Glass clears just before the camera meets it.
    mat.element.opacity = 1 - smooth(p, 0.45, 0.66);
    mat.inner.opacity = 1 - smooth(p, 0.45, 0.7);
    if (front.current) front.current.visible = p < 0.7;
    mat.iris.uniforms.uOpen.value = smooth(p, 0.58, 0.98);
    mat.iris.uniforms.uDay.value = smooth(p, 0.5, 0.74);
    mat.throat.uniforms.uDay.value = smooth(p, 0.6, 0.95);

    // Even zoom: distance to the iris shrinks by a constant ratio.
    const k = smooth(p, 0, 1) * 0.35 + p * 0.65;
    state.camera.position.set(0, 0, IRIS_Z + 9.1 * Math.pow(0.42 / 9.1, k));

    if (frames.current < 3 && ++frames.current === 3) onReady();
    else if (frames.current < 3) invalidate();
  });

  return (
    <>
      <group ref={rig}>
        <mesh geometry={geo.rear} material={mat.silver} />
        <mesh geometry={geo.rearCap} material={mat.cap} />
        <mesh geometry={geo.collar} material={mat.silver} />
        <mesh geometry={geo.seam} material={mat.seam} />
        <mesh geometry={geo.mid} material={mat.silver} />
        <instancedMesh ref={grip} args={[undefined, undefined, 120]} material={mat.silver}>
          <boxGeometry args={[0.03, 0.032, 0.2]} />
        </instancedMesh>
        <mesh geometry={geo.core} material={mat.core} />
        <mesh geometry={geo.glassBand} material={mat.band} />
        <mesh geometry={geo.frontRing} material={mat.silver} />
        <mesh geometry={geo.throat} material={mat.throat} />
        <mesh material={mat.iris} position={[0, 0, IRIS_Z]}><circleGeometry args={[0.66, 96]} /></mesh>
        <mesh geometry={geo.inner} material={mat.inner} renderOrder={2} />
        <mesh ref={front} geometry={geo.dome} material={mat.element} renderOrder={3} />
        <mesh ref={prism} geometry={geo.prism} material={mat.prism} position={[-0.72, 1.0, -1.45]} rotation={[0.16, 0.42, -0.12]}>
          <lineSegments geometry={geo.prismEdge} material={mat.prismEdge} renderOrder={1} />
        </mesh>
        <group ref={strips} position={[0, 0, -0.15]} rotation={[0.06, -0.05, 0]}>
          <mesh geometry={geo.stripA} material={mat.film} renderOrder={1} />
          <mesh geometry={geo.stripB} material={mat.film} renderOrder={1} />
        </group>
      </group>
      <group ref={floor} position={[0, -1.72, 0]} rotation={[0.3, 0, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} material={mat.shadow}><planeGeometry args={[14, 9]} /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} material={mat.light}><planeGeometry args={[14, 9]} /></mesh>
      </group>
    </>
  );
}
