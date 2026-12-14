// The small custom elements: lens switch, theme toggle, figure toggles and
// tabs, the BibTeX copy button, the more-work filter, and the lazy replay
// frame. Each upgrades markup that already works (or reads) without JS.

const KEY_THEME = 'theme';
const KEY_LENS = 'lens-path';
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
  document.querySelectorAll('theme-toggle button').forEach((b) => b.setAttribute('aria-pressed', String(t === 'dark')));
}

/* ---------- theme ---------- */

class ThemeToggle extends HTMLElement {
  connectedCallback(): void {
    const btn = this.querySelector('button');
    if (!btn || btn.dataset.ready) return;
    btn.dataset.ready = '1';
    btn.setAttribute('aria-pressed', String(document.documentElement.getAttribute('data-theme') === 'dark'));
    btn.setAttribute('aria-label', 'Night mode');
    btn.addEventListener('click', () => {
      const next: Theme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(KEY_THEME, next);
      } catch {
        /* private mode: the choice lasts for this page only */
      }
      applyTheme(next);
    });
  }
}

/* ---------- lens switch ---------- */

class LensSwitch extends HTMLElement {
  connectedCallback(): void {
    if (this.dataset.ready) return;
    this.dataset.ready = '1';
    // Arrow keys move between the three options, like a segmented control.
    this.addEventListener('keydown', (e) => {
      const opts = [...this.querySelectorAll<HTMLAnchorElement>('a.lens__opt')];
      const i = opts.indexOf(document.activeElement as HTMLAnchorElement);
      if (i < 0) return;
      let j = -1;
      if (e.key === 'ArrowRight') j = (i + 1) % opts.length;
      else if (e.key === 'ArrowLeft') j = (i - 1 + opts.length) % opts.length;
      else if (e.key === 'Home') j = 0;
      else if (e.key === 'End') j = opts.length - 1;
      if (j < 0) return;
      e.preventDefault();
      opts[j]!.focus();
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
      this.dataset.state = tab.dataset.tab ?? '';
      for (const p of this.querySelectorAll<HTMLElement>('[role="tabpanel"]')) p.hidden = p.dataset.panel !== tab.dataset.tab;
      if (focus) tab.focus();
    };
    const current = tabs.find((t) => t.getAttribute('aria-selected') === 'true') ?? tabs[0];
    if (current) select(current, false);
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
    btn.textContent = 'Copy BibTeX';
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

/* ---------- lens memory: "Back to work" returns to the lens you came from ---------- */

export function rememberLens(): void {
  const page = document.querySelector<HTMLElement>('[data-lens-page]');
  if (page) {
    try {
      sessionStorage.setItem(KEY_LENS, location.pathname);
    } catch {
      /* ignore */
    }
    return;
  }
  const back = document.querySelector<HTMLAnchorElement>('a[data-back]');
  if (!back) return;
  let path: string | null = null;
  try {
    path = sessionStorage.getItem(KEY_LENS);
  } catch {
    /* ignore */
  }
  if (!path && document.referrer) {
    const ref = new URL(document.referrer);
    if (ref.origin === location.origin && !ref.pathname.includes('/work/')) path = ref.pathname;
  }
  if (!path) return;
  back.href = `${path}#${back.dataset.back}`;
  // The header's section links follow the same lens.
  document.querySelectorAll<HTMLAnchorElement>('.hdr__nav a, .hdr__sheet a').forEach((a) => {
    const hash = new URL(a.href).hash;
    if (hash) a.href = `${path}${hash}`;
  });
}

export function defineElements(): void {
  const defs: [string, CustomElementConstructor][] = [
    ['theme-toggle', ThemeToggle],
    ['lens-switch', LensSwitch],
    ['fig-toggle', FigToggle],
    ['fig-tabs', FigTabs],
    ['copy-bibtex', CopyBibtex],
    ['chip-filter', ChipFilter],
    ['lazy-frame', LazyFrame],
  ];
  for (const [name, ctor] of defs) if (!customElements.get(name)) customElements.define(name, ctor);

  // Follow the system theme until the reader picks one.
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (!storedTheme()) applyTheme(systemTheme());
  });
}
