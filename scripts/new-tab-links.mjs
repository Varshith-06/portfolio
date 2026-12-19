// Build step: links open in a new tab, so the portfolio stays open.
//
// After the build, every <a href> on every page gets target="_blank" and
// rel="noopener", except:
//   - same-page links (#section, skip link): a new tab would only scroll;
//   - mailto: links: a new tab would sit blank while the mail app opens;
//   - links back to the home page (the header nav on case-study pages),
//     which return to the page the visitor came from.
// A link that already names a target keeps it.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

async function* htmlFiles(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(p);
    else if (entry.name.endsWith('.html')) yield p;
  }
}

// An <a> start tag; quoted attribute values may hold '>'.
const A_TAG = /<a\s(?:[^>"']|"[^"]*"|'[^']*')*>/g;
const HREF = /\shref="([^"]*)"/;

export function openLinksInNewTab(html, base = '/') {
  const root = base.endsWith('/') ? base : `${base}/`;
  const isHome = (href) => {
    const path = href.split('#')[0];
    return path === root || path === root.slice(0, -1) || (root === '/' && path === '');
  };
  return html.replace(A_TAG, (tag) => {
    const href = tag.match(HREF)?.[1];
    if (href === undefined || /\starget=/.test(tag)) return tag;
    if (href.startsWith('#') || href.startsWith('mailto:') || isHome(href)) return tag;
    const rel = /\srel="[^"]*"/.test(tag) ? '' : ' rel="noopener"';
    return tag.replace(/^<a\s/, `<a target="_blank"${rel} `);
  });
}

export default function newTabLinks() {
  let base = '/';
  return {
    name: 'new-tab-links',
    hooks: {
      'astro:config:done': ({ config }) => {
        base = config.base;
      },
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        let pages = 0;
        for await (const file of htmlFiles(root)) {
          const html = await readFile(file, 'utf8');
          const next = openLinksInNewTab(html, base);
          if (next !== html) {
            await writeFile(file, next);
            pages++;
          }
        }
        logger.info(`new-tab links on ${pages} pages`);
      },
    },
  };
}
