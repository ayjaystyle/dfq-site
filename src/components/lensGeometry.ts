import * as THREE from "three";
import { ConvexGeometry } from "three/examples/jsm/geometries/ConvexGeometry.js";

/** [radius, z, rounding]. Corners stay crisp: only the rounding itself is shaded smooth. */
export type Profile = [number, number, number?][];

/** A part turned on a lathe around the z axis. */
export function turned(profile: Profile, segments = 160) {
  const pts = profile.map(([r, z]) => new THREE.Vector2(r, z));
  const outward = (a: THREE.Vector2, b: THREE.Vector2) => new THREE.Vector2(b.y - a.y, a.x - b.x).normalize();
  const rows: { p: THREE.Vector2; n: THREE.Vector2 }[] = [];
  pts.forEach((p, i) => {
    const before = i > 0 ? outward(pts[i - 1], p) : null;
    const after = i < pts.length - 1 ? outward(p, pts[i + 1]) : null;
    const size = profile[i][2] ?? 0;
    if (!before || !after || !size) {
      if (before) rows.push({ p, n: before });
      if (after) rows.push({ p, n: after });
      return;
    }
    const a = p.clone().add(pts[i - 1].clone().sub(p).setLength(size));
    const b = p.clone().add(pts[i + 1].clone().sub(p).setLength(size));
    const steps = 6;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const q = a.clone().multiplyScalar((1 - t) ** 2).addScaledVector(p, 2 * t * (1 - t)).addScaledVector(b, t * t);
      rows.push({ p: q, n: before.clone().lerp(after, t).normalize() });
    }
  });

  const position: number[] = [];
  const normal: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  let along = 0;
  rows.forEach(({ p, n }, k) => {
    if (k) along += p.distanceTo(rows[k - 1].p);
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      position.push(Math.cos(a) * p.x, Math.sin(a) * p.x, p.y);
      normal.push(Math.cos(a) * n.x, Math.sin(a) * n.x, n.y);
      uv.push(i / segments, along);
      if (k && i < segments) {
        const c = k * (segments + 1) + i;
        const d = c - segments - 1;
        index.push(d, d + 1, c, d + 1, c + 1, c);
      }
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  return g;
}

/** Spherical cap facing +z: `aperture` wide, its highest point at `z`. */
export function dome(aperture: number, curve: number, z: number) {
  const g = new THREE.SphereGeometry(curve, 96, 40, 0, Math.PI * 2, 0, Math.asin(aperture / curve));
  g.rotateX(Math.PI / 2);
  g.translate(0, 0, z - curve);
  return g;
}

/** Block with every edge cut at 45 degrees. Its planes are what the glass shader traces. */
export function bevelledBlock(half: THREE.Vector3, cut: number) {
  const points: THREE.Vector3[] = [];
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
    points.push(new THREE.Vector3(x * half.x, y * (half.y - cut), z * (half.z - cut)));
    points.push(new THREE.Vector3(x * (half.x - cut), y * half.y, z * (half.z - cut)));
    points.push(new THREE.Vector3(x * (half.x - cut), y * (half.y - cut), z * half.z));
  }
  return new ConvexGeometry(points);
}

/** A band of film: a smooth path, with its width given at both ends. */
export function filmRibbon(path: THREE.Vector3[], widthStart: THREE.Vector3, widthEnd: THREE.Vector3) {
  const curve = new THREE.CatmullRomCurve3(path, false, "centripetal");
  const steps = 120;
  const position: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  const w = new THREE.Vector3();
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const p = curve.getPointAt(t);
    w.lerpVectors(widthStart, widthEnd, t);
    position.push(p.x - w.x / 2, p.y - w.y / 2, p.z - w.z / 2, p.x + w.x / 2, p.y + w.y / 2, p.z + w.z / 2);
    uv.push(t, 0, t, 1);
    if (i < steps) {
      const k = i * 2;
      index.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

function canvas(width: number, height: number) {
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  return [c, c.getContext("2d")!] as const;
}

/** Fine turning marks that run around the barrel. */
export function brushedTexture() {
  const [c, x] = canvas(1024, 512);
  x.fillStyle = "rgb(212,212,212)";
  x.fillRect(0, 0, c.width, c.height);
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 5200; i++) {
    const v = rand() > 0.5 ? 255 : 120;
    x.fillStyle = `rgba(${v},${v},${v},${0.03 + rand() * 0.09})`;
    const w = 200 + rand() * 824;
    const left = rand() * c.width;
    const top = rand() * c.height;
    x.fillRect(left, top, w, 1);
    x.fillRect(left - c.width, top, w, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

/** 35mm film in frosted glass: milky borders, faint frames, clean sprocket holes. */
export function filmTexture(frames: number) {
  const [c, x] = canvas(2048, 300);
  const { width: W, height: H } = c;
  x.fillStyle = "rgba(202,211,206,0.80)";
  x.fillRect(0, 0, W, H);
  const fw = W / frames;
  for (let i = 0; i < frames; i++) {
    const left = i * fw + 7;
    const frame = x.createLinearGradient(left, 0, left + fw, H);
    frame.addColorStop(0, "rgba(178,205,190,0.60)");
    frame.addColorStop(0.55, "rgba(212,229,219,0.46)");
    frame.addColorStop(1, "rgba(172,199,184,0.60)");
    x.clearRect(left, 50, fw - 14, H - 100);
    x.fillStyle = frame;
    x.fillRect(left, 50, fw - 14, H - 100);
    x.strokeStyle = "rgba(255,255,255,0.75)";
    x.lineWidth = 2;
    x.strokeRect(left, 50, fw - 14, H - 100);
  }
  const holes = frames * 5;
  for (let i = 0; i < holes; i++) {
    const hx = (i + 0.5) * (W / holes) - 13;
    for (const hy of [13, H - 37]) {
      x.save();
      x.beginPath();
      x.roundRect(hx, hy, 26, 24, 5);
      x.clip();
      x.clearRect(hx, hy, 26, 24);
      x.fillStyle = "rgba(255,255,255,0.96)";
      x.fillRect(hx, hy, 26, 24);
      x.restore();
      x.strokeStyle = "rgba(142,168,153,0.7)";
      x.lineWidth = 1.5;
      x.beginPath();
      x.roundRect(hx, hy, 26, 24, 5);
      x.stroke();
    }
  }
  x.fillStyle = "rgba(168,190,178,0.85)";
  for (const [a, b, w, h] of [[0, 0, W, 3], [0, H - 3, W, 3], [0, 0, 5, H], [W - 5, 0, 5, H]]) x.fillRect(a, b, w, h);
  x.fillStyle = "rgba(255,255,255,0.85)";
  x.fillRect(5, 3, W - 10, 3);
  x.fillRect(5, H - 6, W - 10, 3);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
}
