// Client entry. Custom elements register once; page-level setup runs on
// every page load, including after a view-transition navigation.
import { initHeader, initObserve } from './observe';

document.addEventListener('astro:page-load', () => {
  initObserve();
  initHeader();
});
