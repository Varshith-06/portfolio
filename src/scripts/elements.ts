// The small custom elements: theme toggle, figure toggles and tabs, the
// BibTeX copy button, the more-work filter, and the lazy replay frame. Each
// upgrades markup that already works (or reads) without JS.

import { lightReady, warmLight } from './theme-light';
import { ThemeShow } from './theme-show';

const KEY_THEME = 'theme';
const THEME_COLOR = { light: '#F3F0E8', dark: '#0E1013' } as const;

type Theme = keyof typeof THEME_COLOR;

function storedTheme(): Theme | null {
  try {
    const t = localStorage.getItem(KEY_THEME);
    return t === 'light' || t === 'dark' ? t : null;
  } catch {
    return null;
  }
}

const systemTheme = (): Theme => (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

export function applyTheme(t: Theme): void {
  document.documentElement.setAttribute('data-theme', t);
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((m) => (m.content = THEME_COLOR[t]));
  document
    .querySelectorAll<HTMLButtonElement>('theme-toggle [data-set-theme]')
    .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setTheme === t)));
}

/* ---------- theme ---------- */

let revealing: ViewTransition | null = null;
let presses = 0;
let waiting: Theme | null = null; // pressed, but the light isn't ready yet
let leaving = false; // a page change is under way

/** Switch themes with a sweep that comes in from the side of `from`
 *  (theme-show.ts, and "Theme change" in base.css). Switches at once where
 *  view transitions are missing or motion is reduced. */
async function revealTheme(t: Theme, from: HTMLElement): Promise<void> {
  const press = ++presses;
  const root = document.documentElement;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (root.getAttribute('data-theme') === t || calm || leaving || !document.startViewTransition) {
    applyTheme(t);
    return;
  }
  waiting = t;
  await lightReady(t === 'dark');
  if (press !== presses) return; // pressed again meanwhile, or left the page
  waiting = null;
  const b = from.getBoundingClientRect();
  const show = new ThemeShow(b.left + b.width / 2, b.top + b.height / 2, t === 'dark');
  show.before();

  const vt = document.startViewTransition(() => {
    root.setAttribute('data-theme-change', '');
    applyTheme(t);
    show.after();
  });
  revealing = vt;
  vt.ready.then(
    () => show.play(),
    () => {}, // cut short by a second press or a page change
  );
  void vt.finished.finally(() => {
    show.done();
    if (revealing !== vt) return; // a newer switch is still running
    revealing = null;
    root.removeAttribute('data-theme-change');
  });
}

// While the sweep runs, clicks miss the parts that move: Chrome and Safari
// aim every one at <html>, Firefox at whatever is behind. End the sweep then,
// and hand the click to what is really under the pointer.
const CLICKABLE = 'a, button, summary, label, input';
document.addEventListener('click', (e) => {
  if (!revealing || e.detail > 1 || !(e.target instanceof Element) || e.target.closest(CLICKABLE)) return;
  revealing.skipTransition();
  document
    .elementFromPoint(e.clientX, e.clientY)
    ?.closest(CLICKABLE)
    ?.dispatchEvent(new MouseEvent('click', e));
});

// A page change has a transition of its own, so the theme doesn't start one.
document.addEventListener('astro:before-preparation', () => {
  leaving = true;
  if (!waiting) return;
  presses++;
  applyTheme(waiting);
  waiting = null;
});
document.addEventListener('astro:page-load', () => {
  leaving = false;
});

/** Day | Night. The highlight comes from CSS (data-theme); this keeps
 *  aria-pressed in step and stores the choice. */
class ThemeToggle extends HTMLElement {
  connectedCallback(): void {
    if (this.dataset.ready) return;
    this.dataset.ready = '1';
    const current = document.documentElement.getAttribute('data-theme');
    for (const b of this.querySelectorAll<HTMLButtonElement>('[data-set-theme]')) {
      const on = String(b.dataset.setTheme === current);
      if (b.getAttribute('aria-pressed') !== on) b.setAttribute('aria-pressed', on);
    }
    for (const sign of ['pointerenter', 'pointerdown', 'focusin']) {
      this.addEventListener(
        sign,
        () => warmLight(document.documentElement.getAttribute('data-theme') !== 'dark'),
        { passive: true },
      );
    }
    this.addEventListener('click', (e) => {
      const btn = (e.target as Element).closest<HTMLButtonElement>('[data-set-theme]');
      const next = btn?.dataset.setTheme;
      if (next !== 'light' && next !== 'dark') return;
      try {
        localStorage.setItem(KEY_THEME, next);
      } catch {
        /* private mode: the choice lasts for this page only */
      }
      void revealTheme(next, btn!);
    });
  }
}

/* ---------- figure toggles ---------- */

class FigToggle extends HTMLElement {
  connectedCallback(): void {
    if (this.dataset.ready) return;
    this.dataset.ready = '1';
    this.addEventListener('click', (e) => {
      const btn = (e.target as Element).closest<HTMLButtonElement>('button');
      if (!btn || !this.contains(btn)) return;
      const cycle = btn.dataset.toggleStates?.split(' ');
      if (cycle) {
        const next = cycle[(cycle.indexOf(this.dataset.state ?? '') + 1) % cycle.length]!;
        this.set(next);
        btn.setAttribute('aria-pressed', String(next !== cycle[0]));
      } else if (btn.dataset.setState) {
        this.set(btn.dataset.setState);
        this.querySelectorAll<HTMLButtonElement>('[data-set-state]').forEach((b) =>
          b.setAttribute('aria-pressed', String(b === btn)),
        );
      }
    });
  }

  set(state: string): void {
    this.dataset.state = state;
    const label = this.getAttribute(`data-label-${state}`);
    const out = this.querySelector('.fig__state');
    if (label && out) out.textContent = label;
  }
}

/* ---------- tabs ---------- */

class FigTabs extends HTMLElement {
  connectedCallback(): void {
    if (this.dataset.ready) return;
    this.dataset.ready = '1';
    const tabs = [...this.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
    const select = (tab: HTMLButtonElement, focus: boolean) => {
      for (const t of tabs) {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      }
      // Panels show by data-state in CSS (figures.css).
      this.dataset.state = tab.dataset.tab ?? '';
      if (focus) tab.focus();
    };
    for (const t of tabs) t.addEventListener('click', () => select(t, false));
    this.addEventListener('keydown', (e) => {
      const i = tabs.indexOf(document.activeElement as HTMLButtonElement);
      if (i < 0) return;
      let j = -1;
      if (e.key === 'ArrowRight') j = (i + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') j = 0;
      else if (e.key === 'End') j = tabs.length - 1;
      if (j < 0) return;
      e.preventDefault();
      select(tabs[j]!, true);
    });
  }
}

/* ---------- BibTeX ---------- */

class CopyBibtex extends HTMLElement {
  connectedCallback(): void {
    const btn = this.querySelector<HTMLButtonElement>('.bib__btn');
    if (!btn || btn.dataset.ready) return;
    btn.dataset.ready = '1';
    const status = this.querySelector<HTMLElement>('.bib__status');
    const code = this.querySelector('code');
    let timer = 0;
    btn.addEventListener('click', async () => {
      const text = code?.textContent ?? '';
      clearTimeout(timer);
      try {
        await navigator.clipboard.writeText(text);
        if (status) status.textContent = 'Copied';
      } catch {
        // No clipboard access: show the entry so it can be copied by hand.
        const details = this.querySelector<HTMLDetailsElement>('.bib__details');
        if (details) {
          details.style.display = 'block';
          details.open = true;
        }
        if (status) status.textContent = 'Copy it from the box below';
      }
      timer = window.setTimeout(() => status && (status.textContent = ''), 3000);
    });
  }
}

/* ---------- email ---------- */

// A mailto: link does nothing when the visitor has no mail app set up,
// which is common with webmail. So a click also copies the address and
// says so; a mail app, if there is one, still opens.
class CopyEmail extends HTMLElement {
  connectedCallback(): void {
    const link = this.querySelector<HTMLAnchorElement>('a[href^="mailto:"]');
    if (!link || link.dataset.ready) return;
    link.dataset.ready = '1';
    const status = this.querySelector<HTMLElement>('[data-copy-status]');
    let timer = 0;
    link.addEventListener('click', async () => {
      const address = decodeURIComponent(link.href.slice('mailto:'.length).split('?')[0]);
      try {
        await navigator.clipboard.writeText(address);
      } catch {
        return; // No clipboard access: the mailto link is all there is.
      }
      clearTimeout(timer);
      this.toggleAttribute('data-copied', true);
      if (status) status.textContent = status.dataset.copyStatus || `Copied ${address}`;
      timer = window.setTimeout(() => {
        this.removeAttribute('data-copied');
        if (status) status.textContent = '';
      }, 2500);
    });
  }
}

/* ---------- more-work filter ---------- */

class ChipFilter extends HTMLElement {
  connectedCallback(): void {
    if (this.dataset.ready) return;
    this.dataset.ready = '1';
    this.addEventListener('click', (e) => {
      const chip = (e.target as Element).closest<HTMLButtonElement>('button[data-chip]');
      if (!chip || chip.getAttribute('aria-pressed') === 'true') return;
      const update = () => this.filter(chip);
      const vt = (document as Document & { startViewTransition?: (cb: () => void) => unknown }).startViewTransition;
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (vt && !calm) vt.call(document, update);
      else update();
    });
  }

  filter(chip: HTMLButtonElement): void {
    const value = chip.dataset.chip ?? 'All';
    this.dataset.filter = value;
    this.querySelectorAll<HTMLButtonElement>('button[data-chip]').forEach((b) =>
      b.setAttribute('aria-pressed', String(b === chip)),
    );
    let shown = 0;
    this.querySelectorAll<HTMLElement>('.mw__row').forEach((row) => {
      const on = value === 'All' || row.dataset.chip === value;
      row.hidden = !on;
      if (on) shown++;
    });
    const status = this.querySelector('[data-filter-status]');
    if (status) status.textContent = value === 'All' ? `Showing all ${shown} projects` : `Showing ${shown} in ${value}`;
  }
}

/* ---------- lazy replay frame ---------- */

class LazyFrame extends HTMLElement {
  connectedCallback(): void {
    if (this.dataset.ready) return;
    this.dataset.ready = '1';
    const poster = this.querySelector<HTMLAnchorElement>('a');
    poster?.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return; // let "open in new tab" work
      e.preventDefault();
      const frame = document.createElement('iframe');
      frame.src = this.dataset.src ?? poster.href;
      frame.title = this.dataset.title ?? 'Replay';
      frame.loading = 'lazy';
      frame.setAttribute('allow', 'fullscreen');
      poster.replaceWith(frame);
      frame.focus();
    });
  }
}

export function defineElements(): void {
  const defs: [string, CustomElementConstructor][] = [
    ['theme-toggle', ThemeToggle],
    ['fig-toggle', FigToggle],
    ['fig-tabs', FigTabs],
    ['copy-bibtex', CopyBibtex],
    ['copy-email', CopyEmail],
    ['chip-filter', ChipFilter],
    ['lazy-frame', LazyFrame],
  ];
  for (const [name, ctor] of defs) if (!customElements.get(name)) customElements.define(name, ctor);

  // Follow the system theme until the reader picks one.
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (!storedTheme()) applyTheme(systemTheme());
  });
}
