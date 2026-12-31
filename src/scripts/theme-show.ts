// The Day | Night sweep. A burning edge comes in from the button's side of
// the screen and crosses the page. The parts of the page don't wait for it:
// each one changes in its own way and at its own moment, some just ahead of
// the edge, most a little behind, so pieces of day hang on in the night.
//
// It is one view transition. The page is the root picture, clipped by the
// edge. Each visible part in PARTS gets a name, and so a picture of its own,
// which one of the moves below animates.
import { type Edge, Light, clamp, mix, ripple, smooth } from './theme-light';

const SWEEP = 1050; // ms for the edge to cross the screen
const MOST = 44; // parts per sweep, nearest the edge first

type Part = {
  name: string;
  el: HTMLElement;
  box: DOMRect;
  move: Move;
  /** When it starts, and how long it takes. */
  at: number;
  ms: number;
  /** Counts parts of the same kind, so neighbours can alternate. */
  i: number;
  /** The colour behind it, before and after. */
  was: string;
  is: string;
  press: { x: number; y: number };
  /** The show's animations, to be dropped when it ends. */
  running: Animation[];
};
type Move = (p: Part) => void;

/* ---------- animation helpers ---------- */

type Layer = 'group' | 'old' | 'new';

function animate(p: Part, layer: Layer, frames: PropertyIndexedKeyframes | Keyframe[], opts: KeyframeAnimationOptions = {}): void {
  p.running.push(
    document.documentElement.animate(frames, {
      delay: p.at,
      duration: p.ms,
      easing: 'cubic-bezier(0.6, 0, 0.2, 1)',
      fill: 'both',
      ...opts,
      pseudoElement: `::view-transition-${layer}(${p.name})`,
    }),
  );
}

type Cell = [left: number, top: number, right: number, bottom: number]; // in %

/** Uncover the new picture cell by cell. One polygon visits every cell and
 *  returns to the corner each time, so the paths between them have no area. */
function uncover(p: Part, frames: number, cells: (k: number) => Cell[], easing = 'linear'): void {
  // A little past the sides, so no hairline of the old picture is left there.
  const f = (v: number) => `${(v >= 99.99 ? 102 : v).toFixed(2)}%`;
  const clipPath = Array.from({ length: frames + 1 }, (_, i) => {
    const pts = cells(i / frames).map(
      ([l, t, r, b]) => `${f(l)} ${f(t)},${f(r)} ${f(t)},${f(r)} ${f(b)},${f(l)} ${f(b)},${f(l)} ${f(t)},0% 0%`,
    );
    return `polygon(0% 0%,${pts.join(',')})`;
  });
  animate(p, 'new', { clipPath }, { easing });
}

const range = <T>(n: number, f: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => f(i));

/* ---------- the moves ---------- */

/** A circle from the button that was pressed. */
const iris: Move = (p) => {
  const at = `${p.press.x - p.box.left}px ${p.press.y - p.box.top}px`;
  animate(p, 'new', { clipPath: [`circle(0px at ${at})`, `circle(${p.box.width * 1.05}px at ${at})`] });
};

/** Tall blinds that turn one after another, from the edge's side. */
const blinds: Move = (p) => {
  const n = Math.max(6, Math.round(p.box.width / 34));
  const w = 100 / n;
  uncover(p, 16, (k) =>
    range(n, (i) => {
      const open = smooth(0, 0.45, k - ((n - 1 - i) / n) * 0.55);
      return [w * (i + 1 - open * 1.02), 0, w * (i + 1), 100];
    }),
  );
};

/** Slats that drop open together, top first. */
const shutter: Move = (p) => {
  const n = clamp(Math.round(p.box.height / 22), 4, 24);
  const h = 100 / n;
  uncover(p, 16, (k) => range(n, (i) => [0, h * i, 100, h * (i + smooth(0, 0.5, k - (i / n) * 0.5) * 1.02)]));
};

/** Typed out again, line by line. */
const retype: Move = (p) => {
  const line = parseFloat(getComputedStyle(p.el).lineHeight) || 24;
  const lines = clamp(Math.round(p.box.height / line), 1, 14);
  const h = 100 / lines;
  const keys = clamp(Math.round(70 / lines), 8, 26);
  uncover(
    p,
    lines * keys,
    (k) => {
      const done = Math.min(Math.floor(k * lines + 1e-6), lines);
      const x = done === lines ? 0 : (k * lines - done) * 100;
      return [
        [0, 0, 100, h * done],
        [0, h * done, x, h * done + (x ? h : 0)],
      ];
    },
    `steps(${lines * keys})`,
  );
};

/** Tiles that pop in, in no order. */
const mosaic: Move = (p) => {
  const cols = clamp(Math.round(p.box.width / 52), 3, 16);
  const rows = clamp(Math.round(p.box.height / 52), 1, 9);
  const when = range(cols * rows, () => Math.random() * 0.68);
  const [w, h] = [100 / cols, 100 / rows];
  uncover(p, 14, (k) =>
    when.map((t, i) => {
      const half = smooth(0, 0.3, k - t) * 0.505;
      const cx = w * ((i % cols) + 0.5);
      const cy = h * (Math.floor(i / cols) + 0.5);
      return [cx - w * half, cy - h * half, cx + w * half, cy + h * half];
    }),
  );
};

/** A diamond that opens from the middle. */
const diamond: Move = (p) => {
  const at = (r: number) => `polygon(50% ${50 - r}%,${50 + r}% 50%,50% ${50 + r}%,${50 - r}% 50%)`;
  animate(p, 'new', { clipPath: [at(0), at(102)] });
};

/** The old one rolls out and the new one rolls in, like an odometer. */
const roll: Move = (p) => {
  const up = p.i % 2 ? -1 : 1;
  animate(p, 'group', { overflow: ['clip', 'clip'] });
  animate(p, 'old', { transform: ['none', `translateY(${-101 * up}%)`] });
  animate(p, 'new', { transform: [`translateY(${101 * up}%)`, 'none'] });
};

/** Pushed out sideways by the new one. Neighbours go opposite ways. */
const push: Move = (p) => {
  const dir = p.i % 2 ? 1 : -1;
  animate(p, 'group', { overflow: ['clip', 'clip'] });
  animate(p, 'old', { transform: ['none', `translateX(${101 * dir}%)`] });
  animate(p, 'new', { transform: [`translateX(${-101 * dir}%)`, 'none'] });
};

/** A small flap falls, as on a departures board: the old one turns edge-on,
 *  then the new one turns in. */
const flap: Move = (p) => {
  const t = (deg: number) => `perspective(500px) rotateX(${deg}deg)`;
  const half = p.ms / 2;
  animate(p, 'old', { transform: [t(0), t(-90)] }, { duration: half, easing: 'cubic-bezier(0.5, 0, 0.9, 0.5)' });
  animate(p, 'new', { transform: [t(90), t(0)] }, { duration: half, delay: p.at + half, easing: 'cubic-bezier(0.1, 0.6, 0.3, 1.15)' });
};

/** An old screen switched off and on. */
const crt: Move = (p) => {
  const line = 'scale(1, 0.006)';
  const half = p.ms / 2;
  animate(p, 'old', { transform: ['none', line, 'scale(0, 0.006)'], filter: ['none', 'brightness(3)', 'brightness(5)'], offset: [0, 0.75, 1] }, { duration: half, easing: 'ease-in' });
  animate(
    p,
    'new',
    { transform: ['scale(0, 0.006)', line, 'none'], filter: ['brightness(5)', 'brightness(3)', 'none'], offset: [0, 0.25, 1] },
    { duration: half, delay: p.at + half, easing: 'ease-out' },
  );
};

/* ---------- who does what ---------- */

/** Selector, move, lag behind the edge in ms (below 0: ahead), length in ms,
 *  and the least time between the starts of two of them, if it matters. */
const PARTS: [string, Move, number, number, number?][] = [
  ['.hdr', iris, -9999, 620], // starts with the press
  // Home
  ['.hero__name', blinds, 20, 780],
  ['.hero__line, .hero__status', retype, 60, 620],
  ['.hero__meta', retype, -60, 520],
  ['.hero__actions > li', flap, 40, 480],
  ['.hero__readouts', diamond, -120, 640],
  ['.readout', roll, 240, 520],
  ['.sec__margin', mosaic, 80, 560],
  ['.sec__title', roll, -80, 520],
  ['.paper', push, 60, 620],
  ['.card', push, 40, 760, 180],
  ['.ledger__row', shutter, 60, 600],
  ['.mw__row', flap, 60, 560],
  ['.ps', crt, 80, 760],
  ['.hon__col', shutter, 60, 640],
  ['.foot', mosaic, -40, 760],
  // Case studies
  ['.cs__head', push, 20, 720],
  ['.cs__toc', retype, 60, 620],
  ['.cs__lede', retype, 40, 700],
  ['.cs__sheet', diamond, 40, 680],
  ['.cs__figure', mosaic, 40, 760],
  ['.cs__body > h2, .cs__body > h3', roll, -60, 480],
  ['.cs__body > p:not(.cs-source)', retype, 60, 560],
  ['.cs-source', push, 120, 460],
  ['.cs__body > :is(ul, ol, pre, .table-scroll)', shutter, 60, 620],
  ['.cs__next', push, 40, 620],
];

/** The first solid colour behind an element. */
function ground(el: Element | null): string {
  for (let e = el; e; e = e.parentElement) {
    const c = getComputedStyle(e).backgroundColor;
    if (c !== 'transparent' && !/,\s*0\)$|\/\s*0\)$/.test(c)) return c;
  }
  return 'transparent';
}

let shows = 0;
let latest: ThemeShow | null = null;

export class ThemeShow {
  private readonly seed = Math.random() * 6.28;
  private readonly w = window.innerWidth;
  private readonly h = window.innerHeight;
  private readonly light: Light | null;
  private readonly parts: Part[] = [];
  private readonly running: Animation[] = [];
  private readonly named = new Set<HTMLElement>();
  private readonly id = ++shows;
  private readonly from: Edge;
  private readonly to: number;

  constructor(
    private readonly x: number,
    private readonly y: number,
    night: boolean,
  ) {
    this.light = Light.make(night, this.seed);
    // The arc's centre: out past the button and far off the screen, so the
    // edge comes in from that side as one long, nearly straight front.
    const [dx, dy] = [x - this.w / 2, y - this.h / 2];
    const len = Math.hypot(dx, dy) || 1;
    const out = 2 * Math.hypot(this.w, this.h);
    const cx = x + (dx / len) * out;
    const cy = y + (dy / len) * out;
    const near = Math.hypot(cx - clamp(cx, 0, this.w), cy - clamp(cy, 0, this.h));
    const far = Math.hypot(Math.max(cx, this.w - cx), Math.max(cy, this.h - cy));
    this.from = { x: cx, y: cy, r: near - 40 };
    this.to = far + 50;
  }

  private readonly edge = (ms: number): Edge => {
    const k = clamp(ms / SWEEP);
    return { ...this.from, r: mix(this.from.r, this.to, 0.45 * k + 0.55 * smooth(0, 1, k)) };
  };

  /** When the edge gets to a point. */
  private reaches(x: number, y: number): number {
    const d = Math.hypot(x - this.from.x, y - this.from.y);
    let ms = 0;
    while (ms < SWEEP && this.edge(ms).r < d) ms += 10;
    return ms;
  }

  /** Name the parts on screen, before the old pictures are taken. */
  before(): void {
    for (const [selector, move, lag, ms, gap = 0] of PARTS) {
      const kind: Part[] = [];
      let i = 0;
      for (const el of document.querySelectorAll<HTMLElement>(selector)) {
        const box = el.getBoundingClientRect();
        if (!box.width || !box.height || box.bottom < 0 || box.top > this.h) continue;
        // Its middle, as far as it can be seen.
        const y = (Math.max(0, box.top) + Math.min(this.h, box.bottom)) / 2;
        const at = Math.max(0, this.reaches(box.left + box.width / 2, y) + lag + (Math.random() - 0.35) * 200);
        kind.push({ name: '', el, box, move, at, ms, i: i++, was: ground(el), is: '', press: { x: this.x, y: this.y }, running: this.running });
      }
      kind.sort((a, b) => a.at - b.at);
      for (let n = 1; n < kind.length; n++) kind[n]!.at = Math.max(kind[n]!.at, kind[n - 1]!.at + gap);
      this.parts.push(...kind);
    }
    this.parts.sort((a, b) => a.at - b.at).splice(MOST);
    // Everything above only reads, and this only writes, so the page's styles
    // are worked out once. Names meant for page changes are off for now.
    latest?.unname(); // a second press overlaps the first
    latest = this;
    for (const el of document.querySelectorAll<HTMLElement>('[data-astro-transition-scope]')) this.name(el, 'none');
    this.parts.forEach((p, n) => {
      p.name = `part-${this.id}-${n}`;
      this.name(p.el, p.name);
    });
  }

  private name(el: HTMLElement, name: string): void {
    el.style.setProperty('view-transition-name', name);
    this.named.add(el);
  }

  private unname(): void {
    for (const el of this.named) {
      el.style.removeProperty('view-transition-name');
      if (!el.getAttribute('style')) el.removeAttribute('style');
    }
    this.named.clear();
  }

  /** The new theme is on: the last step of the transition's update. */
  after(): void {
    // The new pictures are live: colours that fade by themselves would show.
    for (const a of document.getAnimations()) if (a instanceof CSSTransition) a.cancel();
    for (const p of this.parts) p.is = ground(p.el);
    this.light?.mount();
  }

  /** Runs once the transition's pictures exist. */
  play(): void {
    const root = document.documentElement;
    // On phones the picture of the page starts above the visible part, under
    // the address bar. The canvas's own picture says by how much.
    let dx = 0;
    let dy = 0;
    if (this.light) {
      try {
        const m = new DOMMatrix(getComputedStyle(root, '::view-transition-group(theme-fx)').transform);
        dx = m.e;
        dy = m.f;
      } catch {
        /* no offset to read: the two already line up */
      }
    }
    const { x, y } = this.from;
    // Only the arc that can cross the screen, closed off at the centre.
    const mid = Math.atan2(this.h / 2 - y, this.w / 2 - x);
    const half = Math.asin((Math.hypot(this.w, this.h) / 2 + 80) / Math.hypot(this.h / 2 - y, this.w / 2 - x));
    const clipPath = range(43, (i) => {
      const ms = (i / 42) * SWEEP;
      const { r } = this.edge(ms);
      const arc = range(97, (j) => {
        const a = mid + (j / 48 - 1) * half;
        const d = r + ripple(a, ms / 1000, this.seed);
        return `${(x + dx + d * Math.cos(a)).toFixed(1)}px ${(y + dy + d * Math.sin(a)).toFixed(1)}px`;
      });
      return `polygon(${(x + dx).toFixed(1)}px ${(y + dy).toFixed(1)}px,${arc.join(',')})`;
    });
    const sweep = root.animate({ clipPath }, { duration: SWEEP, fill: 'both', pseudoElement: '::view-transition-new(root)' });
    this.running.push(sweep);

    for (const p of this.parts) {
      const end = p.at + p.ms;
      // Each picture stands on the colour that was behind it. That fades in
      // before anything moves and out once the page behind has caught up.
      animate(p, 'old', { backgroundColor: ['transparent', p.was] }, { delay: 0, duration: 60, easing: 'linear' });
      animate(p, 'old', { opacity: [1, 0] }, { delay: end, duration: 1 });
      animate(p, 'new', { backgroundColor: [p.is, 'transparent'] }, { delay: Math.max(end, SWEEP), duration: 120, easing: 'linear' });
      p.move(p);
    }
    this.light?.burn(sweep, SWEEP, this.edge);
  }

  /** The transition is over, or was cut short. The light fades by itself. */
  done(): void {
    this.unname();
    this.light?.drop();
    for (const a of this.running) a.cancel();
  }
}
