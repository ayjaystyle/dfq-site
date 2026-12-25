const HOME = 46; // how firmly it returns
const DRAG = 3.2; // how soon it comes to rest
const THICK = 24; // smooths small wrinkles and leaves the long waves alone
const PUSH = 5200; // how firmly the pointer holds it
const STEP = 1 / 240;

/** A stretched skin: a row of points, each pulled home and to its neighbours. `loop` joins the ends. */
export class Skin {
  /** How far each point is from home, and how fast it moves. */
  readonly u: Float32Array;
  readonly v: Float32Array;
  /** Set for each frame: a free push, and where the pointer holds the skin (`grip` is the side, or 0). */
  readonly push: Float32Array;
  readonly want: Float32Array;
  readonly grip: Float32Array;
  /** It never goes past these. */
  readonly lo: Float32Array;
  readonly hi: Float32Array;
  private pull: number;
  private owed = 0;

  /** `spacing` and `speed` are in pixels: ripples travel at the same pace however many points there are. */
  constructor(readonly n: number, private loop: boolean, spacing: number, speed: number, private home = HOME, private drag = DRAG) {
    const row = () => new Float32Array(n);
    this.u = row();
    this.v = row();
    this.push = row();
    this.want = row();
    this.grip = row();
    this.lo = row();
    this.hi = row();
    this.pull = Math.min((speed / spacing) ** 2, 12000); // more would not hold at this step
  }

  /** Moves the skin on. Returns the speed of its fastest point. */
  move(seconds: number) {
    const { n, u, v, push, want, grip, lo, hi, loop, pull, home, drag } = this;
    let fastest = 0;
    for (this.owed += seconds; this.owed >= STEP; this.owed -= STEP) {
      fastest = 0;
      for (let i = 0; i < n; i++) {
        const a = u[i > 0 ? i - 1 : loop ? n - 1 : 0];
        const b = u[i < n - 1 ? i + 1 : loop ? 0 : i];
        const va = v[i > 0 ? i - 1 : loop ? n - 1 : 0];
        const vb = v[i < n - 1 ? i + 1 : loop ? 0 : i];
        let force = THICK * (va + vb - 2 * v[i]) + push[i] - home * u[i] - drag * v[i] + pull * (a + b - 2 * u[i]);
        const reach = want[i] - u[i];
        if (reach * grip[i] > 0) force += PUSH * reach - 90 * v[i];
        v[i] += force * STEP;
      }
      for (let i = 0; i < n; i++) {
        u[i] += v[i] * STEP;
        if (u[i] > hi[i] || u[i] < lo[i]) {
          u[i] = u[i] > hi[i] ? hi[i] : lo[i];
          v[i] *= -0.3;
        }
        fastest = Math.max(fastest, Math.abs(v[i]));
      }
    }
    return fastest;
  }

  /** The largest distance from home. */
  bend() {
    let most = 0;
    for (let i = 0; i < this.n; i++) most = Math.max(most, Math.abs(this.u[i]));
    return most;
  }
}

/** Moves `value` toward `goal` at the same pace on every screen. Returns what is left to go. */
export function follow(value: Float32Array, i: number, goal: number, pace: number) {
  const left = goal - value[i];
  value[i] += left * pace;
  return Math.abs(left);
}
