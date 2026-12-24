"use client";

import { createRoot, extend, useFrame } from "@react-three/fiber";
import { Component, useEffect, useRef, type ReactNode, type RefObject } from "react";
import * as THREE from "three";
import { heroProgress, orbit } from "@/lib/hero";
import { bevelledBlock, brushedTexture, dome, filmRibbon, filmTexture, turned } from "./lensGeometry";
import { blockMaterial, contactShade, floorMaterial, floorUniforms, irisMaterial, opticMaterial, rayGeometry, rayMaterial, throatMaterial } from "./lensMaterials";
import { buildStudio, type Studio } from "./lensStudio";
import { startLoop, sharpness } from "./lensLoop";

// Only what the scene uses. <Canvas> would register, and so download, all of three.js.
extend({ Mesh: THREE.Mesh, Group: THREE.Group, PlaneGeometry: THREE.PlaneGeometry, CircleGeometry: THREE.CircleGeometry });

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
/** Spring that turns the lens: quick to answer the pointer, and tighter still in the hand. */
const LEAN = { stiffness: 640, damping: 40 };
const HELD = { stiffness: 1600, damping: 72 };
/** Past this point the camera is inside the barrel, and only the barrel can be seen. */
const INSIDE = 0.84;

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
  reduced: boolean;
  /** Stop drawing, for example while a film covers the page. */
  hold: boolean;
  onReady: () => void;
  onLost: () => void;
};

/** What the page tells the scene. Read inside the loop, so changes never re-render anything. */
export type Live = { reduced: boolean; hold: boolean; moving: boolean };

/** Lets the page answer clicks and scrolling between the heavy steps of the start. */
const breathe = () => new Promise<void>((next) => setTimeout(next, 0));

export default function LensScene({ word, reduced, hold, onReady, onLost }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const live = useRef<Live>({ reduced, hold, moving: true }).current;

  useEffect(() => {
    live.reduced = reduced;
    live.hold = hold;
    live.moving = true;
    window.dispatchEvent(new Event("lens:wake"));
  }, [live, reduced, hold]);

  useEffect(() => {
    const box = host.current!;
    const canvas = box.appendChild(document.createElement("canvas"));
    const root = createRoot(canvas);
    const undo: (() => void)[] = [];
    let gone = false;
    const lost = () => !gone && onLost();
    canvas.addEventListener("webglcontextlost", lost);

    const start = async () => {
      const { width, height } = box.getBoundingClientRect();
      await root.configure({
        frameloop: "never",
        dpr: sharpness(width, height),
        size: { width, height, top: 0, left: 0 },
        camera: { fov: FOV, position: [0, 0, DISTANCE], near: 0.02, far: 60 },
        // Opaque: the page's own light is painted into the scene, so there is nothing to blend.
        gl: { antialias: true, alpha: false, powerPreference: "high-performance", toneMapping: THREE.NeutralToneMapping },
      });
      await breathe();
      if (gone) return;
      const store = root.render(null);
      const { gl, scene, camera } = store.getState();
      gl.transmissionResolutionScale = 0.6;
      gl.debug.checkShaderErrors = false; // asking for errors makes the page wait for every shader

      const stage = paintBackdrop(word.current!, scene);
      undo.push(stage.dispose);
      const studio = buildStudio(gl);
      undo.push(studio.dispose);
      scene.environment = studio.environment;
      stage.fit(width, height, () => window.dispatchEvent(new Event("lens:wake")));
      await breathe();
      if (gone) return;
      const parts: Parts = { geo: buildGeometry(), mat: buildMaterials(studio) };
      await breathe();
      if (gone) return;
      root.render(<Catch onError={lost}><Assembly {...parts} live={live} /></Catch>);

      // Every shader is needed twice: on screen, and for what the focus ring refracts.
      // Asked for together, the graphics driver builds them in the background.
      const screen = gl.toneMapping;
      const through = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, colorSpace: THREE.LinearSRGBColorSpace });
      gl.toneMapping = THREE.NoToneMapping;
      gl.setRenderTarget(through);
      gl.compile(scene, camera);
      gl.toneMapping = screen;
      gl.setRenderTarget(null);
      gl.compile(scene, camera);
      through.dispose();
      type Program = { isReady: () => boolean; program: WebGLProgram };
      const programs = () => (gl.info.programs ?? []) as unknown as Program[];
      for (let waited = 0; waited < 15000 && !programs().every((p) => p.isReady()); waited += 16) {
        await new Promise((next) => setTimeout(next, 16));
        if (gone) return;
      }
      const context = gl.getContext();
      if (programs().some((p) => !context.getProgramParameter(p.program, context.LINK_STATUS))) return lost();

      undo.push(startLoop({ box, canvas, store, stage, live, onReady: () => !gone && onReady() }));
    };
    start().catch(lost);

    return () => {
      gone = true;
      for (const step of undo) step();
      root.unmount();
      canvas.remove();
    };
  }, [live, word, onReady, onLost]);

  return <div ref={host} className="lens-view absolute inset-0" />;
}

/** An error in the scene hands over to the still picture. */
class Catch extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * Paints the page gradient and the wordmark into the scene, at the exact place the
 * DOM draws them, so the glass can bend the letters.
 */
function paintBackdrop(el: HTMLElement, scene: THREE.Scene) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { alpha: false })!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  scene.background = texture;
  let live = true;

  const fit = (width: number, height: number, repainted: () => void) => {
    const scale = Math.min(window.devicePixelRatio, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    texture.dispose(); // its size on the graphics card is fixed
    const paint = () => {
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      paintStage(ctx, width, height);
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
    };
    paint();
    if (document.fonts.status !== "loaded") {
      document.fonts.ready.then(() => {
        if (!live) return;
        paint();
        repainted();
      });
    }
  };
  const dispose = () => {
    live = false;
    scene.background = null;
    texture.dispose();
  };
  return { fit, dispose };
}
export type Stage = ReturnType<typeof paintBackdrop>;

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

function buildGeometry() {
  return {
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
    rays: rayGeometry(),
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
  };
}

function buildMaterials(studio: Studio) {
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
    const back = new THREE.MeshPhysicalMaterial({ map, emissiveMap: map, emissive: "#ffffff", emissiveIntensity: 0.88, color: "#6a6a6a", transparent: true, roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.12, side: THREE.BackSide, depthWrite: false });
    // Two one-sided materials: three.js rebuilds a see-through two-sided one twice on every frame.
    const face = back.clone();
    face.side = THREE.FrontSide;
    return [back, face];
  };
  const ground = floorUniforms();
  return {
    silver, polished, core, focus, flange, rib, shade, lip, cone, filmLow: film(5), filmHigh: film(6),
    optic: opticMaterial(studio.cube, APERTURE), block: blockMaterial(studio.cube, BLOCK.half, BLOCK.cut),
    throat: throatMaterial(), iris: irisMaterial(), ground, floor: floorMaterial(ground), rays: rayMaterial(ground),
  };
}

type Parts = { geo: ReturnType<typeof buildGeometry>; mat: ReturnType<typeof buildMaterials> };

function Assembly({ geo, mat, live }: Parts & { live: Live }) {
  const rig = useRef<THREE.Group>(null);
  const lens = useRef<THREE.Group>(null);
  const around = useRef<THREE.Group>(null);
  const outer = useRef<THREE.Group>(null);
  const floor = useRef<THREE.Group>(null);
  const stripLow = useRef<THREE.Group>(null);
  const stripHigh = useRef<THREE.Group>(null);
  const front = useRef<THREE.Mesh>(null);
  const spring = useRef({ yaw: REST.yaw, pitch: REST.pitch, vy: 0, vp: 0 });

  // The focus ring refracts a blurred copy of the scene, so three.js draws the solid parts twice:
  // once into that copy, then on screen. These trim each pass to what can be seen in it.
  const inBlock = (gl: THREE.WebGLRenderer) => {
    const copy = gl.getRenderTarget();
    if (copy) trimCopy(copy);
    mat.block.uniforms.uBounces.value = copy ? 2 : 6; // plenty under the blur
    mat.block.uniformsNeedUpdate = true;
  };
  /** The core shows only through the ring. */
  const copyOnly = (gl: THREE.WebGLRenderer) => geo.core.setDrawRange(0, gl.getRenderTarget() ? Infinity : 0);
  /** Parts inside the front of the barrel, which the ring never shows. */
  const screenOnly = (gl: THREE.WebGLRenderer, _s: unknown, _c: unknown, part: THREE.BufferGeometry) => part.setDrawRange(0, gl.getRenderTarget() ? 0 : Infinity);

  // The copy is needed only around the ring. Takes effect from the next frame, hence the margin.
  const ring = useRef(new THREE.Vector3()).current;
  const trimCopy = (copy: THREE.WebGLRenderTarget) => {
    if (!Object.hasOwn(copy, "setSize")) {
      // three.js "resizes" the copy on every frame, which would undo the trim.
      const { setSize } = copy;
      copy.setSize = (width, height) => {
        if (width !== copy.width || height !== copy.height) setSize.call(copy, width, height);
      };
    }
    const { width: w, height: h } = copy;
    const scale = rig.current!.scale.x;
    ring.setFromMatrixPosition(lens.current!.matrixWorld);
    const depth = view.z - ring.z - 2.1 * scale;
    copy.scissorTest = depth > 1;
    if (!copy.scissorTest) return;
    const px = h / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const reach = (2.1 * scale * px) / depth + h * 0.03;
    const x = w / 2 + (ring.x * px) / (view.z - ring.z);
    const y = h / 2 + (ring.y * px) / (view.z - ring.z);
    const left = Math.max(0, Math.floor(x - reach));
    const low = Math.max(0, Math.floor(y - reach));
    copy.scissor.set(left, low, Math.min(w, Math.ceil(x + reach)) - left, Math.min(h, Math.ceil(y + reach)) - low);
  };
  const view = useRef(new THREE.Vector3(0, 0, DISTANCE)).current;

  useFrame((state, rawDelta) => {
    const { reduced } = live;
    const dt = Math.min(rawDelta, 1 / 20);
    const time = reduced ? 0 : state.clock.elapsedTime;
    const p = reduced ? 0 : heroProgress.get();
    const { width, height } = state.size;
    const aspect = width / height;

    // Drag and pointer lean, on a spring, unwinding as the camera moves in.
    const face = smooth(p, 0.02, 0.5);
    const lean = reduced ? 0 : 1;
    const s = spring.current;
    const turn = Math.PI * 2;
    const nearest = Math.round((REST.yaw + orbit.yaw) / turn) * turn;
    const wantYaw = lerp(REST.yaw + orbit.yaw + orbit.px * 0.12 * lean, nearest, face);
    const wantPitch = lerp(REST.pitch + orbit.pitch + orbit.py * 0.08 * lean, 0, face);
    const { stiffness, damping } = orbit.held ? HELD : LEAN;
    const steps = 4;
    for (let i = 0; i < steps; i++) {
      const h = dt / steps;
      s.vy += (stiffness * (wantYaw - s.yaw) - damping * s.vy) * h;
      s.vp += (stiffness * (wantPitch - s.pitch) - damping * s.vp) * h;
      s.yaw += s.vy * h;
      s.pitch += s.vp * h;
    }
    live.moving = !reduced || Math.abs(s.vy) + Math.abs(s.vp) + Math.abs(wantYaw - s.yaw) + Math.abs(wantPitch - s.pitch) > 0.001;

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
    mat.ground.uFrame.value.set(pxHigh * aspect, pxHigh, (pxHigh * aspect) / 2, pxHigh * (0.5 - homeY / (720 / UNIT)) + 172);
    mat.ground.uTime.value = time;
    mat.ground.uDrift.value = orbit.px * -14 * lean;
    mat.ground.uStrength.value = 1 - smooth(p, 0.03, 0.28);
    if (floor.current) floor.current.visible = p < 0.28;
    // From inside, the outer parts are hidden behind the barrel. Leaving them out also skips the refraction pass.
    if (outer.current) outer.current.visible = p < INSIDE;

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
    view.copy(state.camera.position);
    mat.block.uniforms.uTilt.value.set(s.yaw - REST.yaw, s.pitch - REST.pitch);
    mat.block.uniforms.uView.value.multiplyMatrices(state.camera.projectionMatrix, state.camera.matrixWorldInverse);
    mat.block.uniforms.uPage.value = state.scene.background as THREE.Texture | null;
  });

  return (
    <>
      <group ref={floor}>
        <mesh material={mat.floor} frustumCulled={false} renderOrder={-2}><planeGeometry args={[1, 1]} /></mesh>
        <mesh geometry={geo.rays} material={mat.rays} frustumCulled={false} renderOrder={-1} />
      </group>
      <group ref={rig}>
        <group ref={lens}>
          <group ref={outer}>
            {/* Solid parts are drawn front to back, so what a part covers is never shaded. */}
            <mesh geometry={geo.flange} material={mat.flange} />
            <mesh geometry={geo.rear} material={mat.silver} renderOrder={-2} />
            <mesh geometry={geo.grooveShade} material={mat.shade} renderOrder={2} />
            <mesh geometry={geo.barrel} material={mat.silver} renderOrder={-3} />
            <mesh geometry={geo.barrelShade} material={mat.shade} renderOrder={2} />
            <mesh geometry={geo.collarShade} material={mat.shade} renderOrder={2} />
            <mesh geometry={geo.core} material={mat.core} onBeforeRender={copyOnly} />
            <mesh geometry={geo.focus} material={mat.focus} />
            {[0.09, 0.27, 0.45].map((z) => <mesh key={z} geometry={geo.rib} material={mat.rib} position={[0, 0, z]} renderOrder={2} />)}
            <mesh geometry={geo.collar} material={mat.silver} renderOrder={-4} />
            <mesh geometry={geo.bezel} material={mat.polished} renderOrder={-5} />
            <mesh onBeforeRender={screenOnly} geometry={geo.lip} material={mat.lip} renderOrder={-7} />
          </group>
          <mesh onBeforeRender={screenOnly} geometry={geo.cone} material={mat.cone} renderOrder={-6} />
          <mesh onBeforeRender={screenOnly} geometry={geo.throat} material={mat.throat} />
          <mesh material={mat.iris} position={[0, 0, IRIS_Z]} onBeforeRender={screenOnly}><circleGeometry args={[0.51, 96]} /></mesh>
          <mesh ref={front} geometry={geo.optic} material={mat.optic} renderOrder={3} />
        </group>
        <group ref={around}>
          <mesh onBeforeRender={inBlock} geometry={geo.block} material={mat.block} position={BLOCK.centre} quaternion={BLOCK_TURN} />
          <group ref={stripLow}>{mat.filmLow.map((side) => <mesh key={side.side} geometry={geo.stripLow} material={side} renderOrder={1} />)}</group>
          <group ref={stripHigh}>{mat.filmHigh.map((side) => <mesh key={side.side} geometry={geo.stripHigh} material={side} renderOrder={1} />)}</group>
        </group>
      </group>
    </>
  );
}

const unrest = REST_TURN.clone().invert();
