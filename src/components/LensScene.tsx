"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { heroProgress, orbit } from "@/lib/hero";
import { bevelledBlock, brushedTexture, dome, filmRibbon, filmTexture, turned } from "./lensGeometry";
import { blockMaterial, contactShade, floorMaterial, irisMaterial, opticMaterial, throatMaterial } from "./lensMaterials";
import { buildStudio } from "./lensStudio";

const SILVER = "#eeebf0";

/* The approved hero still is 1280 by 720. Everything here is placed from its pixels. */
const FOV = 30;
const DISTANCE = 9.42;
const UNIT = 720 / (2 * DISTANCE * Math.tan(THREE.MathUtils.degToRad(FOV / 2)));
/** Middle of the lens, and the size of the assembly, in that still. */
const CENTRE = { x: 671, y: 368 };
const FIT = 0.683;

/** Resting pose: front glass down and to the right, in three-quarter view. */
const REST = { yaw: 0.58, pitch: 0.41 };
const REST_TURN = new THREE.Quaternion().setFromEuler(new THREE.Euler(REST.pitch, REST.yaw, 0));
/** Where the iris sits inside the barrel. The camera ends just in front of it. */
const IRIS_Z = 0.32;
const APERTURE = 0.5;
const STIFFNESS = 320;
const DAMPING = 24;

/** Turns a point in the still into a position in the assembly, at depth z. */
function at(px: number, py: number, z: number) {
  const near = (DISTANCE - z * FIT) / DISTANCE;
  const cx = (CENTRE.x - 640) / UNIT;
  const cy = (360 - CENTRE.y) / UNIT;
  return new THREE.Vector3((((px - 640) / UNIT) * near - cx) / FIT, (((360 - py) / UNIT) * near - cy) / FIT, z);
}
/** A width in the still, as a vector in the assembly. */
const across = (dx: number, dy: number, dz = 0) => new THREE.Vector3(dx / UNIT / FIT, -dy / UNIT / FIT, dz);

/** The glass block, solved from its corners in the still. */
const BLOCK = { half: new THREE.Vector3(1.065, 1.3, 0.404), cut: 0.04, centre: new THREE.Vector3(-1.338, 1.369, -1.75) };
const BLOCK_TURN = new THREE.Quaternion(0.359, 0.4032, -0.0369, 0.841).normalize();

type Props = {
  word: RefObject<HTMLHeadingElement | null>;
  active: boolean;
  reduced: boolean;
  onReady: () => void;
  onLost: () => void;
};

export default function LensScene({ word, active, reduced, onReady, onLost }: Props) {
  const [dpr, setDpr] = useState(2);
  return (
    <Canvas
      frameloop={!active ? "never" : reduced ? "demand" : "always"}
      dpr={[1.25, dpr]}
      camera={{ fov: FOV, position: [0, 0, DISTANCE], near: 0.02, far: 60 }}
      gl={{ antialias: true, powerPreference: "high-performance", toneMapping: THREE.NeutralToneMapping }}
      onCreated={({ gl }) => {
        gl.transmissionResolutionScale = 0.8;
        gl.domElement.addEventListener("webglcontextlost", onLost, { once: true });
      }}
    >
      <PerformanceMonitor onDecline={() => setDpr(1.5)} onFallback={() => setDpr(1.25)} flipflops={2} />
      <Backdrop word={word} />
      <Assembly reduced={reduced} onReady={onReady} />
    </Canvas>
  );
}

/**
 * Paints the page gradient and the wordmark into the scene, at the exact place the
 * DOM draws them, so the glass can bend the letters.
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
      paintStage(ctx, size.width, size.height);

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

/** Same light as .stage-light in globals.css. */
function paintStage(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const down = ctx.createLinearGradient(0, 0, 0, h);
  for (const [stop, hex] of STAGE) down.addColorStop(stop, hex);
  ctx.fillStyle = down;
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.translate(w / 2, h * 0.4);
  ctx.scale(w * 0.46, h * 0.44);
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  glow.addColorStop(0, "rgba(255,255,253,0.95)");
  glow.addColorStop(0.45, "rgba(255,255,253,0.7)");
  glow.addColorStop(1, "rgba(255,255,253,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(-2, -2, 4, 4);
  ctx.restore();
}
const STAGE: [number, string][] = [[0, "#f8faf3"], [0.28, "#f6f9f1"], [0.42, "#eef6ed"], [0.56, "#dcf3e3"], [0.68, "#ccefd9"], [0.84, "#bdebd0"], [1, "#aee6c8"]];

const smooth = THREE.MathUtils.smoothstep;
const lerp = THREE.MathUtils.lerp;

function Assembly({ reduced, onReady }: { reduced: boolean; onReady: () => void }) {
  const invalidate = useThree((s) => s.invalidate);
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const rig = useRef<THREE.Group>(null);
  const lens = useRef<THREE.Group>(null);
  const around = useRef<THREE.Group>(null);
  const block = useRef<THREE.Mesh>(null);
  const stripLow = useRef<THREE.Group>(null);
  const stripHigh = useRef<THREE.Group>(null);
  const front = useRef<THREE.Mesh>(null);
  const spring = useRef({ yaw: REST.yaw, pitch: REST.pitch, vy: 0, vp: 0 });
  const frames = useRef(0);

  const studio = useMemo(() => buildStudio(gl), [gl]);
  useEffect(() => {
    scene.environment = studio.environment;
    invalidate();
    return () => {
      scene.environment = null;
    };
  }, [scene, studio, invalidate]);

  const geo = useMemo(
    () => ({
      flange: turned([[0.9, -1.33], [1.285, -1.33, 0.05], [1.285, -1.2, 0.03], [1.1, -1.2]]),
      rear: turned([[0.0, -1.22], [1.235, -1.22, 0.04], [1.235, -0.76, 0.04], [1.12, -0.775]]),
      grooveShade: turned([[1.15, -0.766], [1.225, -0.7565]]),
      barrelShade: turned([[1.152, -0.765], [1.152, -0.565]]),
      collarShade: turned([[1.032, 0.9], [1.032, 0.76]]),
      barrel: turned([[1.05, -0.79], [1.15, -0.79], [1.15, -0.3, 0.006], [1.144, -0.296], [1.144, -0.29], [1.15, -0.286, 0.006], [1.15, -0.08, 0.03], [1.05, -0.08]]),
      core: turned([[1.0, -0.09], [1.0, 0.62]]),
      focus: turned([
        [1.0, -0.075], [1.13, -0.075, 0.035], [1.13, 0.5, 0.05], [1.105, 0.62, 0.05], [0.98, 0.62],
      ]),
      rib: turned([[1.132, 0], [1.132, 0.013]]),
      collar: turned([[0.95, 0.585], [1.03, 0.585, 0.025], [1.03, 0.93, 0.02], [0.98, 0.93]]),
      bezel: turned([[0.98, 0.905], [1.075, 0.905, 0.03], [1.075, 1.13, 0.045], [0.985, 1.145, 0.02], [0.97, 1.11]]),
      lip: turned([[0.98, 1.12], [0.93, 1.125, 0.03], [0.862, 1.0, 0.03], [0.84, 0.93]]),
      cone: turned([[0.85, 0.99], [0.835, 0.975, 0.006], [0.815, 0.97, 0.006], [0.63, 0.875, 0.01], [0.6, 0.84]]),
      throat: turned([[0.62, 0.862], [0.565, 0.857], [0.565, 0.822], [0.525, 0.817], [0.525, 0.6], [0.51, 0.59], [0.51, 0.45], [0.5, 0.44], [0.5, 0.2]]),
      optic: dome(0.53, 0.95, 0.915),
      block: bevelledBlock(BLOCK.half, BLOCK.cut),
      stripLow: filmRibbon(
        [at(462, 403, -0.75), at(431, 415, -0.5), at(406, 441, 0), at(420, 477, 0.45), at(470, 502, 0.8), at(540, 506, 1), at(609, 493, 1.05)],
        across(13, 54),
        across(15, 66),
      ),
      stripHigh: filmRibbon(
        [at(730, 232, -1.0), at(790, 209, -1.05), at(862, 199, -0.9), at(920, 213, -0.5), at(945, 249, 0), at(925, 301, 0.45), at(857, 355, 0.8)],
        across(16, 50),
        across(18, 62),
      ),
    }),
    [],
  );

  const mat = useMemo(() => {
    const brushed = brushedTexture();
    const silver = new THREE.MeshPhysicalMaterial({
      color: SILVER, metalness: 0.88, roughness: 0.3, roughnessMap: brushed,
      clearcoat: 0.15, clearcoatRoughness: 0.35, envMapIntensity: 1,
    });
    const polished = silver.clone();
    polished.roughness = 0.2;
    const core = new THREE.MeshPhysicalMaterial({ color: "#cbeada", metalness: 0.7, roughness: 0.2, roughnessMap: brushed });
    const focus = new THREE.MeshPhysicalMaterial({
      color: "#f2fff8", transmission: 0.88, ior: 1.5, thickness: 0.8, roughness: 0.12, metalness: 0,
      attenuationColor: new THREE.Color("#aee6c8"), attenuationDistance: 2.2, clearcoat: 1, clearcoatRoughness: 0.04, specularIntensity: 1,
    });
    const flange = new THREE.MeshPhysicalMaterial({ color: "#c6ecd9", metalness: 0.1, roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.8 });
    const shade = contactShade();
    const rib = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.62 });
    const lip = new THREE.MeshPhysicalMaterial({ color: "#d2f0e0", metalness: 0.6, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.03 });
    const cone = new THREE.MeshPhysicalMaterial({ color: "#143524", metalness: 0.92, roughness: 0.3, roughnessMap: brushed, clearcoat: 1, clearcoatRoughness: 0.28, side: THREE.DoubleSide });
    const film = (frames: number) => {
      const map = filmTexture(frames);
      return new THREE.MeshPhysicalMaterial({ map, emissiveMap: map, emissive: "#ffffff", emissiveIntensity: 0.88, color: "#6a6a6a", transparent: true, roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.12, side: THREE.DoubleSide, depthWrite: false });
    };
    return {
      silver, polished, core, focus, flange, rib, shade, lip, cone, filmLow: film(5), filmHigh: film(6),
      optic: opticMaterial(studio.cube, APERTURE), block: blockMaterial(studio.cube, BLOCK.half, BLOCK.cut),
      throat: throatMaterial(), iris: irisMaterial(), floor: floorMaterial(),
    };
  }, [studio]);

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
    // On narrow screens the assembly is sized by width, and sits a little above the middle.
    const fit = Math.min(FIT, 0.74 * aspect) * (height < 480 ? 0.9 : 1);
    const tall = 1 - smooth(aspect, 0.7, 1.2);
    const small = fit / FIT;
    const homeX = (lerp(CENTRE.x - 640, -4, tall) / UNIT) * small;
    const homeY = lerp((360 - CENTRE.y) / UNIT, 0.16, tall);
    const bob = Math.sin(time * 0.9) * 0.035 * idle;
    if (rig.current) {
      rig.current.position.set(lerp(homeX, 0, face), lerp(homeY, 0, face) + bob, 0);
      rig.current.scale.setScalar(lerp(fit, 1, smooth(p, 0, 0.6)));
    }
    if (lens.current && around.current) {
      lens.current.position.set(0.07 * idle, 0.02 * idle, 0);
      lens.current.rotation.set(s.pitch + Math.sin(time * 0.6) * 0.02 * idle, s.yaw + Math.sin(time * 0.43) * 0.03 * idle, 0);
      // Block and film keep their places in the still, and turn with the lens from there.
      around.current.quaternion.copy(lens.current.quaternion).multiply(unrest);
      around.current.visible = p < 0.7;
    }
    if (stripLow.current && stripHigh.current) {
      stripLow.current.position.set(-p * 1.6, Math.sin(time * 0.7 + 1) * 0.045, 0);
      stripHigh.current.position.set(p * 1.6, Math.sin(time * 0.62 + 3) * 0.05, 0);
      stripLow.current.rotation.z = Math.sin(time * 0.5) * 0.014;
      stripHigh.current.rotation.z = Math.sin(time * 0.46 + 2) * 0.014;
    }

    // Floor, in the still's pixels, under wherever the assembly now stands.
    const pxHigh = 720 / small;
    mat.floor.uniforms.uFrame.value.set(pxHigh * aspect, pxHigh, (pxHigh * aspect) / 2, pxHigh * (0.5 - homeY / (720 / UNIT)) + 172);
    mat.floor.uniforms.uTime.value = time;
    mat.floor.uniforms.uDrift.value = orbit.px * -14 * lean;
    mat.floor.uniforms.uStrength.value = 1 - smooth(p, 0.03, 0.28);

    // Glass clears just before the camera meets it.
    const clear = 1 - smooth(p, 0.4, 0.62);
    mat.optic.uniforms.uOpacity.value = clear;
    if (front.current) front.current.visible = clear > 0;
    mat.iris.uniforms.uOpen.value = smooth(p, 0.56, 0.98);
    mat.iris.uniforms.uDay.value = smooth(p, 0.48, 0.74);
    mat.throat.uniforms.uDay.value = smooth(p, 0.6, 0.95);

    // Even zoom: distance to the iris shrinks by a constant ratio.
    const k = smooth(p, 0, 1) * 0.35 + p * 0.65;
    state.camera.position.set(0, 0, IRIS_Z + (DISTANCE - IRIS_Z) * Math.pow(0.42 / (DISTANCE - IRIS_Z), k));
    state.camera.updateMatrixWorld();
    mat.block.uniforms.uTilt.value.set(s.yaw - REST.yaw, s.pitch - REST.pitch);
    mat.block.uniforms.uView.value.multiplyMatrices(state.camera.projectionMatrix, state.camera.matrixWorldInverse);
    mat.block.uniforms.uPage.value = state.scene.background as THREE.Texture | null;

    if (frames.current < 3 && ++frames.current === 3) onReady();
    else if (frames.current < 3) invalidate();
  });

  return (
    <>
      <mesh material={mat.floor} frustumCulled={false} renderOrder={-1}><planeGeometry args={[1, 1]} /></mesh>
      <group ref={rig}>
        <group ref={lens}>
          <mesh geometry={geo.flange} material={mat.flange} />
          <mesh geometry={geo.rear} material={mat.silver} />
          <mesh geometry={geo.grooveShade} material={mat.shade} renderOrder={2} />
          <mesh geometry={geo.barrel} material={mat.silver} />
          <mesh geometry={geo.barrelShade} material={mat.shade} renderOrder={2} />
          <mesh geometry={geo.collarShade} material={mat.shade} renderOrder={2} />
          <mesh geometry={geo.core} material={mat.core} />
          <mesh geometry={geo.focus} material={mat.focus} />
          {[0.09, 0.27, 0.45].map((z) => <mesh key={z} geometry={geo.rib} material={mat.rib} position={[0, 0, z]} renderOrder={2} />)}
          <mesh geometry={geo.collar} material={mat.silver} />
          <mesh geometry={geo.bezel} material={mat.polished} />
          <mesh geometry={geo.lip} material={mat.lip} />
          <mesh geometry={geo.cone} material={mat.cone} />
          <mesh geometry={geo.throat} material={mat.throat} />
          <mesh material={mat.iris} position={[0, 0, IRIS_Z]}><circleGeometry args={[0.51, 96]} /></mesh>
          <mesh ref={front} geometry={geo.optic} material={mat.optic} renderOrder={3} />
        </group>
        <group ref={around}>
          <mesh ref={block} geometry={geo.block} material={mat.block} position={BLOCK.centre} quaternion={BLOCK_TURN} />
          <group ref={stripLow}><mesh geometry={geo.stripLow} material={mat.filmLow} renderOrder={1} /></group>
          <group ref={stripHigh}><mesh geometry={geo.stripHigh} material={mat.filmHigh} renderOrder={1} /></group>
        </group>
      </group>
    </>
  );
}

const unrest = REST_TURN.clone().invert();
