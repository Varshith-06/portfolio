// The light of the Day | Night sweep (theme-show.ts): a thin bright line that
// crosses the page. Going into the night it leaves stars behind; coming out
// of it, it wipes them away. Drawn with WebGL on a canvas above the page.
// Without WebGL the sweep still runs, unlit.

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const smooth = (lo: number, hi: number, v: number) => {
  const k = clamp((v - lo) / (hi - lo));
  return k * k * (3 - 2 * k);
};

/** The edge is an arc around a point off the screen, `r` away from it. */
export type Edge = { x: number; y: number; r: number };

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

// Distances are CSS pixels. `s` is the distance outside the edge. Compiled
// once per direction, with NIGHT 1 or 0, so a press only waits for its half.
const FRAG = `
precision highp float;
uniform vec2 uRes, uC;
uniform float uScale, uR, uT, uIn, uTail, uSeed;
vec3 col = vec3(0.);
float al = 0.;

void over(vec3 c, float a) { a = clamp(a, 0., 1.); col = mix(col, c, a); al = mix(al, 1., a); }
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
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

float sky(vec2 P) {
  return stars(P, 46., .42, 1.05, 1.5) * .75 + stars(P + 31., 118., .5, 1.5, 7.) + stars(P + 77., 290., .55, 2.3, 24.) * 1.3;
}

void main() {
  vec2 P = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uScale;
  vec2 view = uRes / uScale;
  float s = length(P - uC) - uR;
  float st = 0.;

#if NIGHT
  if (s > 0.) {
    // The day dims a little just before the line gets there.
    over(vec3(.05, .07, .16), .3 * uIn * exp(-s / 90.));
  } else {
    col += uIn * vec3(.30, .46, 1.) * .55 * exp(s / 70.);
    // Stars light up as the line passes them.
    st = sky(P) * (1. + 2.6 * exp(s / 110.));
    st += 1.5 * meteor(P, view * vec2(.86, .10), .6, 260.) + 1.1 * meteor(P, view * vec2(.52, .04), 1.1, 190.);
    st *= uTail;
  }
#else
  if (s > 0.) {
    // First light on a dark page, with the last stars still out.
    col += uIn * vec3(.62, .74, 1.) * .42 * exp(-s / 90.);
    st = sky(P) * uIn;
  } else {
    over(vec3(1.), .7 * uIn * exp(s / 60.));
  }
#endif
  col += mix(vec3(.70, .82, 1.), vec3(1., .95, .88), hash(floor(P / 118.))) * st;
  al = max(al, min(st, 1.) * .6);

  // The line itself.
  over(vec3(1.), uIn * exp(-abs(s) / 2.6));

  gl_FragColor = vec4(col, al);
}`;

const UNIFORMS = ['uRes', 'uC', 'uScale', 'uR', 'uT', 'uIn', 'uTail', 'uSeed'] as const;
type Uniforms = Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;
type Program = { prog: WebGLProgram; u?: Uniforms; ok?: boolean };
type Stage = {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  parallel: { COMPLETION_STATUS_KHR: number } | null;
  programs: { night?: Program; day?: Program };
};

let stage: Stage | null | undefined; // undefined: not tried yet; null: no WebGL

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
  canvas.addEventListener('webglcontextlost', () => {
    canvas.remove();
    stage = undefined;
  });
  stage = { canvas, gl, parallel: gl.getExtension('KHR_parallel_shader_compile'), programs: {} };
  return stage;
}

/** Start compiling one direction's shader. Returns at once: nothing here
 *  waits for the compiler. Called when a press looks likely. */
export function warmLight(night: boolean): void {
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
export async function lightReady(night: boolean, limit = 900): Promise<void> {
  warmLight(night);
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

const TAIL = { night: 1700, day: 250 }; // the stars, or just the glow, linger this long
let run = 0; // a newer light stops the one before it

export class Light {
  private readonly id = ++run;
  private readonly w = window.innerWidth;
  private readonly h = window.innerHeight;
  private quality = 1;
  private lit = false;
  private readonly seed = Math.random() * 6.28;

  private constructor(
    private readonly stage: Stage,
    private readonly u: Uniforms,
    private readonly night: boolean,
  ) {}

  /** Null without WebGL. Also puts out any light still burning. */
  static make(night: boolean): Light | null {
    const u = useProgram(night);
    if (!u) run++;
    return u ? new Light(stage!, u, night) : null;
  }

  mount(): void {
    this.resize();
    document.body.append(this.stage.canvas);
  }

  /** For a sweep that was cut short before it could light up. */
  drop(): void {
    if (this.id === run && !this.lit) this.stage.canvas.remove();
  }

  /** Follow the sweep's clock, then linger. */
  burn(sweep: Animation, length: number, edge: (ms: number) => Edge): void {
    this.lit = true;
    const { canvas } = this.stage;
    const end = length + (this.night ? TAIL.night : TAIL.day);
    let after = 0;
    let last = 0;
    let slow = 0;
    const frame = (now: number) => {
      if (this.id !== run) return;
      let ms = Number(sweep.currentTime ?? length);
      if (ms >= length) {
        after ||= now;
        ms = length + now - after;
      }
      if (ms >= end || !canvas.isConnected) {
        canvas.remove();
        warmLight(!this.night); // the next press goes the other way
        return;
      }
      // A slow GPU gets a coarser picture rather than a choppy one.
      slow = last && now - last > 26 ? slow + 1 : 0;
      last = now;
      if (slow >= 3 && this.quality > 0.5) {
        this.quality *= 0.7;
        slow = 0;
        this.resize();
      }
      this.draw(edge(ms), ms, 1 - smooth(length * 0.9, end, ms));
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  private resize(): void {
    const { canvas, gl } = this.stage;
    const scale = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(2.6e6 / (this.w * this.h))) * this.quality;
    canvas.width = Math.round(document.documentElement.clientWidth * scale);
    canvas.height = Math.round(this.h * scale);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  private draw(e: Edge, ms: number, tail: number): void {
    const { canvas, gl } = this.stage;
    const u = this.u;
    gl.uniform2f(u.uRes, canvas.width, canvas.height);
    gl.uniform2f(u.uC, e.x, e.y);
    gl.uniform1f(u.uScale, canvas.height / this.h);
    gl.uniform1f(u.uR, e.r);
    gl.uniform1f(u.uT, ms / 1000);
    gl.uniform1f(u.uIn, smooth(0, 160, ms) * tail);
    gl.uniform1f(u.uTail, tail);
    gl.uniform1f(u.uSeed, this.seed);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
