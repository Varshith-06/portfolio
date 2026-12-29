// <receipt-num>: a number with a receipt. Without JS it is a link to the
// file. With JS that same link acts as a button that opens a small popover,
// styled like a thermal-paper receipt:
//
//   RECEIPT
//   Vinu · results/wer.csv
//   row: lora-4k · test_fleurs · norm_te
//   open on GitHub ↗
//
// Ctrl, Cmd, Shift and middle clicks still open the file itself.
//
// Opens on hover (fine pointers), keyboard focus or tap. Closes on Esc,
// outside click or blur. The popover sits right after its button in the
// DOM, so Tab moves from the button into its link. It is shown in the top
// layer (popover="manual") so a transformed or clipping ancestor, such as a
// card lifting on hover, can never offset, clip or cover it.

let open: ReceiptNum | null = null;
let uid = 0;

const canPopover = typeof HTMLElement !== 'undefined' && 'showPopover' in HTMLElement.prototype;

const hoverable = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const ARROW =
  '<svg width="0.85em" height="0.85em" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square"/></svg>';

class ReceiptNum extends HTMLElement {
  private btn: HTMLAnchorElement | null = null;
  private pop: HTMLElement | null = null;
  private href = '';
  private hoverTimer = 0;
  private pinned = false;
  private closing = false;

  connectedCallback(): void {
    if (this.btn) return;
    // Only attributes change here, so wiring it up costs no layout.
    const btn = this.querySelector<HTMLAnchorElement>(':scope > a.rnum__link');
    if (!btn) return;
    this.href = this.dataset.href ?? '';
    this.btn = btn;
    btn.setAttribute('role', 'button');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', this.dataset.label ?? '');
    btn.removeAttribute('title'); // the popover says the same

    // Enter clicks a link by itself; a button also answers to Space.
    btn.addEventListener('keydown', (e) => {
      if (e.key !== ' ') return;
      e.preventDefault();
      btn.click();
    });
    btn.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      if (this.pop && this.pinned) this.close(false);
      else {
        this.pinned = true;
        this.show();
      }
    });
    btn.addEventListener('focus', () => {
      if (!this.closing && btn.matches(':focus-visible')) this.show();
    });
    this.addEventListener('focusout', (e) => {
      if (this.closing) return;
      const next = e.relatedTarget as Node | null;
      if (!next || !this.contains(next)) this.close(false);
    });
    this.addEventListener('mouseenter', () => {
      if (!hoverable()) return;
      clearTimeout(this.hoverTimer);
      this.hoverTimer = window.setTimeout(() => this.show(), 120);
    });
    this.addEventListener('mouseleave', () => {
      if (!hoverable()) return;
      clearTimeout(this.hoverTimer);
      if (!this.pinned) this.hoverTimer = window.setTimeout(() => this.close(false), 180);
    });
  }

  disconnectedCallback(): void {
    if (open === this) this.close(false);
  }

  show(): void {
    if (!this.btn) return;
    if (open && open !== this) open.close(false);
    if (!this.pop) {
      const pop = document.createElement('span');
      pop.className = 'receipt';
      pop.id = `receipt-pop-${++uid}`;
      pop.setAttribute('role', 'note');
      if (canPopover) pop.setAttribute('popover', 'manual');
      const repo = this.dataset.repo ?? '';
      const path = this.dataset.path ?? '';
      const note = this.dataset.note;
      pop.innerHTML = `<span class="receipt__head" aria-hidden="true"><span>RECEIPT</span><span>✓</span></span>
        <span class="receipt__src"></span>
        ${note ? '<span class="receipt__note"></span>' : ''}
        <a class="receipt__open" target="_blank" rel="noopener">open on GitHub ${ARROW}</a>`;
      (pop.querySelector('.receipt__src') as HTMLElement).textContent = `${repo} · ${path}`;
      if (note) (pop.querySelector('.receipt__note') as HTMLElement).textContent = note;
      const a = pop.querySelector('a') as HTMLAnchorElement;
      a.href = this.href;
      a.setAttribute('aria-label', `Open ${repo}/${path} on GitHub (new tab)`);
      this.btn.after(pop);
      this.btn.setAttribute('aria-controls', pop.id);
      this.btn.setAttribute('aria-describedby', pop.id);
      this.pop = pop;
      pop.addEventListener('mouseenter', () => clearTimeout(this.hoverTimer));
    }
    if (canPopover && !this.pop.matches(':popover-open')) this.pop.showPopover();
    this.btn.setAttribute('aria-expanded', 'true');
    open = this;
    this.place();
  }

  close(returnFocus: boolean): void {
    // Re-entrant safe: removing a focused popover link fires focusout, which
    // would call close() again mid-removal. Focus moves back to the number
    // before the popover goes, so nothing is left focused inside it.
    if (this.closing) return;
    this.closing = true;
    try {
      clearTimeout(this.hoverTimer);
      this.pinned = false;
      const pop = this.pop;
      this.pop = null;
      if (open === this) open = null;
      if (this.btn) {
        this.btn.setAttribute('aria-expanded', 'false');
        this.btn.removeAttribute('aria-controls');
        this.btn.removeAttribute('aria-describedby');
        if (returnFocus) this.btn.focus();
      }
      pop?.remove();
    } finally {
      this.closing = false;
    }
  }

  place(): void {
    if (!this.btn || !this.pop) return;
    const r = this.btn.getBoundingClientRect();
    const p = this.pop.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const gap = 6;
    const left = Math.min(Math.max(8, r.left), vw - p.width - 8);
    const below = r.bottom + gap + p.height <= vh - 8 || r.top < p.height + gap + 8;
    const top = below ? r.bottom + gap : r.top - gap - p.height;
    this.pop.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
  }
}

export function defineReceipts(): void {
  if (customElements.get('receipt-num')) return;
  customElements.define('receipt-num', ReceiptNum);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open) {
      const inside = open.contains(document.activeElement);
      open.close(inside || open.matches(':focus-within'));
    }
  });
  document.addEventListener('pointerdown', (e) => {
    if (open && !open.contains(e.target as Node)) open.close(false);
  });
  const reflow = () => open?.place();
  window.addEventListener('scroll', reflow, { passive: true });
  window.addEventListener('resize', reflow);
  document.addEventListener('astro:before-swap', () => open?.close(false));
}
