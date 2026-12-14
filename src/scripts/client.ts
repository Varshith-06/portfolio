// Client entry. Custom elements register once; page-level setup runs on
// every page load, including after a view-transition navigation.
import { defineReceipts } from './receipts';
import { defineElements, rememberLens } from './elements';
import { initHeader, initObserve } from './observe';

defineReceipts();
defineElements();

document.addEventListener('astro:page-load', () => {
  rememberLens();
  initObserve();
  initHeader();
});
