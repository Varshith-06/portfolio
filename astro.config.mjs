// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import receiptFootnotes from './scripts/receipt-footnotes.mjs';
import newTabLinks from './scripts/new-tab-links.mjs';

// The canonical host. Set the same SITE_URL on every host that serves this
// build, so they all emit the same canonical tag.
const SITE_URL = process.env.SITE_URL ?? 'https://varshith-06.github.io';

// The path the site is served under. GitHub Pages serves the `portfolio`
// repo at /portfolio, so the Pages workflow sets BASE_PATH=/portfolio.
// A repo named Varshith-06.github.io (or Vercel) serves at the root: '/'.
const BASE_PATH = process.env.BASE_PATH ?? '/';

export default defineConfig({
  site: SITE_URL,
  base: BASE_PATH,
  output: 'static',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  markdown: { syntaxHighlight: false },
  integrations: [mdx(), sitemap(), receiptFootnotes(), newTabLinks()],
  devToolbar: { enabled: false },
});
