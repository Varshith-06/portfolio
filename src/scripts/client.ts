// Client entry. Custom elements register once; page-level setup runs on
// every page load, including after a view-transition navigation.
import { defineReceipts } from './receipts';
import { defineElements } from './elements';
import { initHeader, initObserve } from './observe';

defineReceipts();
defineElements();

// Section links scroll smoothly within a page (base.css). During a page
// change the router also scrolls (to the top, a saved position, or a
// #section); those jumps stay instant, so they are flagged here.
document.addEventListener('astro:before-swap', (e) => {
  (e as Event & { newDocument: Document }).newDocument.documentElement.setAttribute('data-swapping', '');
});
// Chrome runs the router's #section scroll a little after the swap, so the
// flag stays until the new page has loaded and painted twice.
document.addEventListener('astro:page-load', () => {
  if (!document.documentElement.hasAttribute('data-swapping')) return;
  requestAnimationFrame(() =>
    requestAnimationFrame(() => document.documentElement.removeAttribute('data-swapping')),
  );
});

// The phone menu closes once a section is picked.
document.addEventListener('click', (e) => {
  const link = (e.target as Element).closest('.hdr__sheet a');
  link?.closest('details')?.removeAttribute('open');
});

document.addEventListener('astro:page-load', () => {
  initObserve();
  initHeader();
});
