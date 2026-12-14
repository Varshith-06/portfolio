// Things that happen once when they scroll into view: figures draw, strike
// lines draw, and numbers count up. Under reduced motion everything shows
// its final state at once.

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const NUM = /^([^0-9]*)([0-9][0-9,]*(?:\.[0-9]+)?)([^0-9]*)$/;

type Count = { el: HTMLElement; text: string; m: RegExpExecArray };

/** Count up a batch: read every width first, then write, so the batch
 *  costs one layout rather than one per number. */
function countUp(els: HTMLElement[]): void {
  const jobs: Count[] = [];
  for (const el of els) {
    const text = el.textContent ?? '';
    const m = NUM.exec(text.trim());
    if (m) jobs.push({ el, text, m });
  }
  const widths = jobs.map((j) => j.el.getBoundingClientRect().width);
  jobs.forEach((j, i) => run(j, widths[i]!));
}

function run({ el, text, m }: Count, width: number): void {
  const [, pre = '', digits = '', post = ''] = m;
  const target = Number(digits.replace(/,/g, ''));
  if (!Number.isFinite(target) || target === 0) return;
  const decimals = digits.includes('.') ? digits.split('.')[1]!.length : 0;
  const commas = digits.includes(',');
  const fmt = (v: number) =>
    v.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      useGrouping: commas,
    });
  // Hold the final width so nothing around the number moves.
  el.style.minWidth = `${width}px`;
  const start = performance.now();
  const dur = 400;
  const tick = (now: number) => {
    const t = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = `${pre}${fmt(target * eased)}${post}`;
    if (t < 1) requestAnimationFrame(tick);
    else {
      el.textContent = text;
      el.style.minWidth = '';
    }
  };
  requestAnimationFrame(tick);
}

let io: IntersectionObserver | null = null;


export function initObserve(): void {
  io?.disconnect();
  const targets = document.querySelectorAll('[data-fig], [data-strike], [data-count]');
  if (reduced() || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.setAttribute('data-inview', ''));
    return;
  }
  io = new IntersectionObserver(
    (entries) => {
      const counts: HTMLElement[] = [];
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io?.unobserve(e.target);
        if (e.target instanceof HTMLElement && e.target.hasAttribute('data-count')) counts.push(e.target);
      }
      if (counts.length) countUp(counts);
      for (const e of entries) if (e.isIntersecting) e.target.setAttribute('data-inview', '');
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.15 },
  );
  targets.forEach((el) => io!.observe(el));
}

// The header gets its hairline once the page scrolls.
let headerIo: IntersectionObserver | null = null;
export function initHeader(): void {
  headerIo?.disconnect();
  // Rendered in Base.astro and styled in base.css.
  const sentinel = document.getElementById('top-sentinel');
  if (!sentinel) return;
  headerIo = new IntersectionObserver(([e]) => {
    document.documentElement.classList.toggle('is-scrolled', !e!.isIntersecting);
  });
  headerIo.observe(sentinel);
}
