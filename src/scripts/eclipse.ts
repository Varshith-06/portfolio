// The Day | Night show. A moon (or a sun) leaves the button that was pressed,
// arcs to the middle of the screen, flares, then bursts over the page and
// takes the new theme with it.
//
// Two layers share one edge. The page is a view transition: a polygon clips
// the new theme's picture. The light is a WebGL canvas above it: corona,
// moon or sun, stars. Both get the edge from path() and wobble(), so they
// stay together. Without WebGL the page still changes, just without the light.

const REVEAL = 1500; // ms until the new theme covers the page
const TAIL = { night: 1700, day: 900 }; // stars, or embers, linger this long
const POINTS = 120;
const FRAMES = 60;

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const smooth = (lo: number, hi: number, v: number) => {
  const k = clamp((v - lo) / (hi - lo));
  return k * k * (3 - 2 * k);
};

/** The edge's ripple at an angle. The shader has the same line. */
const wobble = (a: number, t: number, seed: number) =>
  0.5 * Math.sin(3 * a + seed + t * 1.7) +
  0.3 * Math.sin(5 * a - seed * 2 - t * 2.3) +
  0.2 * Math.sin(11 * a + seed * 3 + t * 3.1);

type Edge = { x: number; y: number; r: number; amp: number; burst: number };

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

// Distances are CSS pixels. `s` is the distance outside the edge. Compiled
// once per direction, with NIGHT 1 or 0, so a press only waits for its half.
const FRAG = `
precision highp float;
uniform sampler2D uNoise;
uniform vec2 uRes, uC;
uniform float uScale, uR, uAmp, uT, uBurst, uFlare, uBead, uTail, uSeed;
vec3 col = vec3(0.);
float al = 0.;

void over(vec3 c, float a) { a = clamp(a, 0., 1.); col = mix(col, c, a); al = mix(al, 1., a); }
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float fbm(vec2 p) { return texture2D(uNoise, p / 16.).r; }
float wobble(float a) {
  return .5 * sin(3. * a + uSeed + uT * 1.7) + .3 * sin(5. * a - uSeed * 2. - uT * 2.3) + .2 * sin(11. * a + uSeed * 3. + uT * 3.1);
}
// A point of light with four thin spikes.
float glint(vec2 v, float size, float arm) {
  float g = exp(-dot(v, v) / (size * size));
  vec2 q = abs(v);
  return g + .7 * (exp(-q.x / .8 - q.y / arm) + exp(-q.y / .8 - q.x / arm));
}
float stars(vec2 P, float cell, float keep, float size, float arm) {
  vec2 g = floor(P / cell), f = (fract(P / cell) - .5) * cell;
  float h = hash(g + uSeed);
  if (h > keep) return 0.;
  vec2 o = (vec2(hash(g + 17.1), hash(g + 41.7)) - .5) * cell * .5;
  float tw = .55 + .45 * sin(uT * (5. + 60. * h) + h * 400.);
  return tw * glint(f - o, size, arm);
}
float meteor(vec2 P, vec2 from, float start, float len) {
  float k = (uT - start) / .55;
  if (k < 0. || k > 1.) return 0.;
  vec2 dir = normalize(vec2(-1., .42));
  vec2 v = P - (from + dir * k * 720.);
  float along = dot(v, -dir), side = abs(dot(v, vec2(-dir.y, dir.x)));
  if (along < -6.) return 0.;
  float tail = clamp(1. - along / len, 0., 1.);
  return sin(k * 3.1416) * tail * tail * exp(-side / (.6 + 1.6 * tail));
}

void main() {
  vec2 P = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uScale;
  vec2 view = uRes / uScale;
  vec2 v = P - uC;
  float d = length(v), a = atan(v.y, v.x);
  vec2 n = v / max(d, .001);
  float b = uR * (1. + uAmp * wobble(a));
  float s = d - b;
  float big = smoothstep(120., 700., uR);
  float body = 1. - smoothstep(0., .22, uBurst);
  float live = smoothstep(0., 14., uR);

  // Streamers: noise that is steady along each ray and drifts slowly.
  float warp = fbm(P * .006 + vec2(0., -uT * .5));
  float fine = fbm(n * 9. + warp * .9 + uSeed + uT * .22);
  float wide = fbm(n * 26. + warp * 1.6 - uSeed - uT * .3);
  float ray = mix(fine, wide, big);
  ray = smoothstep(.22, .8, ray);

  if (s > 0.) {
#if NIGHT
    // The day goes dim, as it does before totality; then dusk rides the edge.
    over(vec3(.10, .055, .20), .62 * uFlare * (1. - .35 * exp(-s / 320.)));
    float x = s / (mix(uR * 2.6, 430., big) * (.3 + 1.15 * ray));
    vec3 c = mix(vec3(1., .95, .80), vec3(1., .70, .26), smoothstep(0., .14, x));
    c = mix(c, vec3(.96, .33, .20), smoothstep(.12, .38, x));
    c = mix(c, vec3(.62, .17, .58), smoothstep(.34, .68, x));
    c = mix(c, vec3(.22, .13, .50), smoothstep(.62, 1., x));
    over(c, live * pow(clamp(1. - x, 0., 1.), 1.35));
#else
    // Sunrise over a dark page: light adds up.
    float reach = mix(uR * 3.4, 620., big);
    float x = s / (reach * (.3 + 1.1 * ray));
    vec3 c = mix(vec3(1., .93, .72), vec3(1., .64, .20), smoothstep(0., .22, x));
    c = mix(c, vec3(.93, .27, .22), smoothstep(.2, .55, x));
    c = mix(c, vec3(.30, .16, .52), smoothstep(.5, 1., x));
    float g = live * pow(clamp(1. - x, 0., 1.), 1.6);
    over(c, g * .92);
    col += live * uFlare * vec3(.95, .50, .20) * .42 * exp(-s / (reach * .9));
#endif
  } else {
    float in_ = -s;
    float z = sqrt(clamp(1. - d * d / max(b * b, 1.), 0., 1.));
#if NIGHT
    // The moon, lit only by earthshine.
    float sea = fbm(v / max(uR, 1.) * 2.4 + uSeed);
    float pit = fbm(v / max(uR, 1.) * 7. - uSeed);
    vec3 m = vec3(.035, .042, .062) + vec3(.15, .18, .27) * smoothstep(.3, .72, sea * .7 + pit * .35) * (.25 + .75 * z);
    over(m, body);
    float shine = exp(-in_ / mix(uR * .16, 90., big));
    col += live * vec3(.30, .46, 1.) * shine * mix(.55, .75, big);
    // Stars catch fire as the edge passes them.
    float lit = (1. - body) * uTail;
    if (lit > .001) {
      float st = stars(P, 46., .42, 1.05, 1.5) * .75 + stars(P + 31., 118., .5, 1.5, 7.) + stars(P + 77., 290., .55, 2.3, 24.) * 1.3;
      st *= lit * (1. + 2.6 * exp(-in_ / 110.));
      st += uTail * 1.5 * meteor(P, view * vec2(.86, .10), 1.08, 260.);
      st += uTail * 1.1 * meteor(P, view * vec2(.52, .04), 1.55, 190.);
      vec3 tint = mix(vec3(.70, .82, 1.), vec3(1., .90, .74), hash(floor(P / 118.)));
      col += tint * st;
      al = max(al, min(st, 1.) * .6);
      // A breath of aurora behind the front.
      float au = fbm(vec2(P.x * .006 + warp * 1.4, P.y * .0016 - uT * .35));
      col += lit * smoothstep(.45, .85, au) * exp(-in_ / 420.) * mix(vec3(.10, .55, .48), vec3(.34, .22, .78), warp) * .55;
    }
#else
    // The sun: boiling, darker at the limb.
    float cell = fbm(v / max(uR, 1.) * 5. + vec2(uT * .9, -uT * .6) + fbm(v / max(uR, 1.) * 9. - uT) * .8);
    vec3 sun = mix(vec3(.98, .46, .08), vec3(1., .86, .42), smoothstep(.25, .7, cell));
    sun = mix(sun, vec3(1., .98, .90), smoothstep(.5, 1., z) * .62);
    over(sun, body);
    over(vec3(1., .74, .30), .85 * live * exp(-in_ / mix(uR * .1, 130., big)) * (.55 + .45 * ray));
    float lit = (1. - body) * uTail;
    if (lit > .001) {
      vec2 Q = P + vec2(sin(uT * 1.4 + P.y * .01) * 8., uT * 46.);
      float em = stars(Q, 74., .4, 1.7, 4.) + stars(Q * 1.02 + 51., 190., .5, 2.6, 15.);
      over(mix(vec3(.93, .47, .06), vec3(1., .72, .16), hash(floor(Q / 74.))), em * lit * (.55 + 1.6 * exp(-in_ / 200.)));
    }
#endif
  }

  // The edge itself, white hot, with a little colour split on either side.
  float w = mix(1.6, 4., big);
  over(vec3(1., .985, .94), live * exp(-abs(s) / w));
  col += live * (NIGHT == 1 ? .5 : .15) * vec3(exp(-abs(s - w * 2.4) / w), exp(-abs(s) / w) * .3, exp(-abs(s + w * 2.4) / w));

#if NIGHT
  // The diamond ring: one bead of sun at the moon's edge, before the burst.
  float bead = uBead;
  if (bead > .001) {
    vec2 q = P - (uC + uR * vec2(-.77, .64));
    float e = length(q);
    vec2 t = abs(mat2(.924, .383, -.383, .924) * q);
    float arm = uR * (.35 + .5 * uBead), thin = uR * .022;
    float cross_ = exp(-t.x / thin - t.y / arm) + exp(-t.y / thin - t.x / arm);
    col += bead * vec3(1., .74, .42) * .55 * exp(-e / (uR * .38));
    over(vec3(1., .985, .94), bead * (1.5 * exp(-e * e / (uR * uR * .022)) + cross_));
  }
#endif

  gl_FragColor = vec4(col, al);
}`;

const UNIFORMS = ['uRes', 'uC', 'uScale', 'uR', 'uAmp', 'uT', 'uBurst', 'uFlare', 'uBead', 'uTail', 'uSeed'] as const;
type Uniforms = Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;
type Program = { prog: WebGLProgram; u?: Uniforms; ok?: boolean };
type Stage = {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  parallel: { COMPLETION_STATUS_KHR: number } | null;
  programs: { night?: Program; day?: Program };
};

let stage: Stage | null | undefined; // undefined: not tried yet; null: no WebGL

/** Four octaves of value noise that tile, so the shader reads one texel
 *  where it would have to compute (and compile) all of them. */
function noiseTexture(size = 256, cells = 16): Uint8Array {
  const out = new Uint8Array(size * size);
  const sum = new Float32Array(size * size);
  for (let o = 0, amp = 0.5; o < 4; o++, amp /= 2) {
    const n = cells << o;
    const grid = Float32Array.from({ length: n * n }, () => Math.random());
    const step = n / size;
    for (let y = 0; y < size; y++) {
      const gy = Math.floor(y * step);
      const fy = smooth(0, 1, y * step - gy);
      const r0 = gy * n;
      const r1 = ((gy + 1) % n) * n;
      for (let x = 0; x < size; x++) {
        const gx = Math.floor(x * step);
        const fx = smooth(0, 1, x * step - gx);
        const g1 = (gx + 1) % n;
        const top = mix(grid[r0 + gx]!, grid[r0 + g1]!, fx);
        const bottom = mix(grid[r1 + gx]!, grid[r1 + g1]!, fx);
        sum[y * size + x]! += amp * mix(top, bottom, fy);
      }
    }
  }
  for (let i = 0; i < out.length; i++) out[i] = sum[i]! * 255;
  return out;
}

function openStage(): Stage | null {
  if (stage !== undefined) return stage;
  stage = null;
  const canvas = document.createElement('canvas');
  canvas.className = 'theme-fx';
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false, stencil: false });
  if (!gl) return null;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 256, 256, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, noiseTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  canvas.addEventListener('webglcontextlost', () => {
    canvas.remove();
    stage = undefined;
  });
  stage = { canvas, gl, parallel: gl.getExtension('KHR_parallel_shader_compile'), programs: {} };
  return stage;
}

/** Start compiling one direction's shader. Returns at once: nothing here
 *  waits for the compiler. Called when a press looks likely. */
export function warmEclipse(night: boolean): void {
  const s = openStage();
  const key = night ? 'night' : 'day';
  if (!s || s.programs[key]) return;
  const { gl } = s;
  const prog = gl.createProgram();
  const sources = [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, `#define NIGHT ${night ? 1 : 0}\n${FRAG}`],
  ] as const;
  for (const [type, src] of sources) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(prog, sh);
  }
  gl.bindAttribLocation(prog, 0, 'p');
  gl.linkProgram(prog);
  s.programs[key] = { prog };
}

/** Resolves when the shader is ready, or after `limit` ms without it. */
export async function eclipseReady(night: boolean, limit = 900): Promise<void> {
  warmEclipse(night);
  const program = stage?.programs[night ? 'night' : 'day'];
  if (!stage?.parallel || !program) return;
  const { gl, parallel } = stage;
  const start = performance.now();
  while (!gl.getProgramParameter(program.prog, parallel.COMPLETION_STATUS_KHR)) {
    if (performance.now() - start > limit) return;
    await new Promise((r) => setTimeout(r, 10));
  }
}

/** The compiled shader, or null if it failed or isn't ready yet. */
function useProgram(night: boolean): Uniforms | null {
  const program = stage?.programs[night ? 'night' : 'day'];
  if (!stage || !program) return null;
  const { gl, parallel } = stage;
  if (program.ok === undefined) {
    if (parallel && !gl.getProgramParameter(program.prog, parallel.COMPLETION_STATUS_KHR)) return null;
    program.ok = Boolean(gl.getProgramParameter(program.prog, gl.LINK_STATUS));
    if (program.ok) {
      program.u = {} as Uniforms;
      for (const name of UNIFORMS) program.u[name] = gl.getUniformLocation(program.prog, name);
    }
  }
  if (!program.ok) return null;
  gl.useProgram(program.prog);
  return program.u!;
}

let run = 0;

export class Eclipse {
  private readonly id = ++run; // a newer show stops this one
  private readonly seed = Math.random() * 6.28;
  private readonly w = window.innerWidth;
  private readonly h = window.innerHeight;
  private readonly stage: Stage | null;
  private readonly u: Uniforms | null;
  private quality = 1;
  private reveal?: Animation;

  constructor(
    private readonly x: number,
    private readonly y: number,
    private readonly night: boolean,
  ) {
    this.u = useProgram(night);
    this.stage = this.u ? stage! : null;
  }

  /** Where the edge is at `ms`. */
  private path(ms: number): Edge {
    const k = clamp(ms / REVEAL);
    const tx = this.w / 2;
    const ty = this.h * 0.44;
    const size = clamp(Math.min(this.w, this.h) * 0.13, 56, 130);
    // Out of the button, down, and up into place.
    const go = smooth(0.02, 0.42, k) * 0.9 + clamp(k / 0.42) * 0.1;
    const cx = mix(this.x, tx, 0.35);
    const cy = ty + this.h * 0.3;
    const x = mix(mix(this.x, cx, go), mix(cx, tx, go), go);
    const y = mix(mix(this.y, cy, go), mix(cy, ty, go), go);
    // It draws in a little before it bursts.
    const grown = (1 - (1 - clamp(k / 0.36)) ** 3) * (1 - 0.14 * smooth(0.4, 0.54, k));
    const burst = clamp((k - 0.53) / 0.47);
    const amp = 0.05 * smooth(0.05, 0.5, burst);
    const far = (1.06 * Math.hypot(Math.max(tx, this.w - tx), Math.max(ty, this.h - ty))) / (1 - 0.05);
    return { x, y, r: size * grown + (far - size * 0.86) * burst ** 2.1, amp, burst };
  }

  /** Put the canvas in the page; part of the view transition's update. */
  mount(): void {
    if (!this.stage) return;
    this.resize();
    document.body.append(this.stage.canvas);
  }

  /** Runs once the transition's pictures exist. */
  play(): void {
    const root = document.documentElement;
    // On phones the picture of the page starts above the visible part, under
    // the address bar. The canvas's own picture says by how much.
    let dx = 0;
    let dy = 0;
    if (this.stage) {
      try {
        const m = new DOMMatrix(getComputedStyle(root, '::view-transition-group(theme-fx)').transform);
        dx = m.e;
        dy = m.f;
      } catch {
        /* no offset to read: the two already line up */
      }
    }
    const clipPath = Array.from({ length: FRAMES + 1 }, (_, i) => {
      const ms = (i / FRAMES) * REVEAL;
      const e = this.path(ms);
      const pts = Array.from({ length: POINTS }, (_, j) => {
        const a = (j / POINTS) * 2 * Math.PI;
        const r = e.r * (1 + e.amp * wobble(a, ms / 1000, this.seed));
        return `${(e.x + dx + r * Math.cos(a)).toFixed(1)}px ${(e.y + dy + r * Math.sin(a)).toFixed(1)}px`;
      });
      return `polygon(${pts.join(',')})`;
    });
    this.reveal = root.animate(
      { clipPath },
      { duration: REVEAL, fill: 'both', pseudoElement: '::view-transition-new(root)' },
    );
    if (this.stage) this.light(this.reveal);
  }

  /** The transition is over: drop its animation, which would otherwise wait
   *  for the next one. The light fades out by itself. */
  done(): void {
    this.reveal?.cancel();
  }

  /** Draw the light until it fades. It follows the reveal's clock, then its own. */
  private light(reveal: Animation): void {
    const { canvas } = this.stage!;
    const end = REVEAL + (this.night ? TAIL.night : TAIL.day);
    let after = 0;
    let last = 0;
    let slow = 0;
    const frame = (now: number) => {
      if (this.id !== run) return;
      let ms = Number(reveal.currentTime ?? REVEAL);
      if (ms >= REVEAL) {
        after ||= now;
        ms = REVEAL + now - after;
      }
      if (ms >= end || !canvas.isConnected) {
        canvas.remove();
        warmEclipse(!this.night); // the next press goes the other way
        return;
      }
      // A slow GPU gets a coarser picture rather than a choppy one.
      slow = last && now - last > 26 ? slow + 1 : 0;
      last = now;
      if (slow >= 3 && this.quality > 0.4) {
        this.quality *= 0.6;
        slow = 0;
        this.resize();
      }
      this.draw(ms, end);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  private resize(): void {
    const { canvas, gl } = this.stage!;
    const css = this.w * this.h;
    const scale = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(2.6e6 / css)) * this.quality;
    canvas.width = Math.round(document.documentElement.clientWidth * scale);
    canvas.height = Math.round(this.h * scale);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  private draw(ms: number, end: number): void {
    const { canvas, gl } = this.stage!;
    const u = this.u!;
    const e = this.path(ms);
    const k = ms / REVEAL;
    gl.uniform2f(u.uRes, canvas.width, canvas.height);
    gl.uniform2f(u.uC, e.x, e.y);
    gl.uniform1f(u.uScale, canvas.height / this.h);
    gl.uniform1f(u.uR, e.r);
    gl.uniform1f(u.uAmp, e.amp);
    gl.uniform1f(u.uT, ms / 1000);
    gl.uniform1f(u.uBurst, e.burst);
    gl.uniform1f(u.uFlare, smooth(0.12, 0.5, k));
    gl.uniform1f(u.uBead, smooth(0.36, 0.5, k) * (1 - smooth(0.54, 0.62, k)));
    gl.uniform1f(u.uTail, 1 - smooth(REVEAL * 0.9, end, ms));
    gl.uniform1f(u.uSeed, this.seed);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
