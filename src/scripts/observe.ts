// Things that happen once when they scroll into view: figures draw, strike
// lines draw, and numbers count up. Under reduced motion everything shows
// its final state at once.

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const NUM = /^([^0-9]*)([0-9][0-9,]*(?:\.[0-9]+)?)([^0-9]*)$/;

function countUp(el: HTMLElement): void {
  const text = el.textContent ?? '';
  const m = NUM.exec(text.trim());
  if (!m) return;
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
  el.style.minWidth = `${el.getBoundingClientRect().width}px`;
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

function onEnter(el: Element): void {
  el.setAttribute('data-inview', '');
  if (el instanceof HTMLElement && el.hasAttribute('data-count') && !reduced()) countUp(el);
}

export function initObserve(): void {
  io?.disconnect();
  const targets = document.querySelectorAll('[data-fig], [data-strike], [data-count]');
  if (reduced() || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.setAttribute('data-inview', ''));
    return;
  }
  io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io?.unobserve(e.target);
        onEnter(e.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.15 },
  );
  targets.forEach((el) => io!.observe(el));
}

// The header gets its hairline once the page scrolls.
let headerIo: IntersectionObserver | null = null;
export function initHeader(): void {
  headerIo?.disconnect();
  let sentinel = document.getElementById('top-sentinel');
  if (!sentinel) {
    sentinel = document.createElement('div');
    sentinel.id = 'top-sentinel';
    sentinel.setAttribute('aria-hidden', 'true');
    sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:8px;pointer-events:none;';
    document.body.prepend(sentinel);
  }
  headerIo = new IntersectionObserver(([e]) => {
    document.documentElement.classList.toggle('is-scrolled', !e!.isIntersecting);
  });
  headerIo.observe(sentinel);
}
