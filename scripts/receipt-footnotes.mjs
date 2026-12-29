// Build step: number every receipt on each page and list them as footnotes.
//
// <Num> and <ReceiptLink> emit <sup class="fn-ref" data-fn="KEY" data-fn-label="...">
// placeholders. After the build, this walks every HTML file in DOM order,
// numbers each distinct receipt (the same receipt twice shares a number),
// and fills <ol data-fn-list> at the end of the page. The list is shown only
// in print, where receipts become numbered footnotes. The number goes in
// data-n and print.css draws it: as text it would run into the sentence for
// anything that reads the HTML without CSS ("10 6 agents per table").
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

// Attribute values arrive HTML-escaped and are written back as they are.
const REF = /<sup class="fn-ref" data-fn="([^"]*)" data-fn-label="([^"]*)"[^>]*><\/sup>/g;
const LIST = /<ol class="fn-list" data-fn-list[^>]*><\/ol>/;

export function numberReceipts(html) {
  const seen = new Map();
  const out = html.replace(REF, (_m, href, label) => {
    const key = `${href}|${label}`;
    if (!seen.has(key)) seen.set(key, { n: seen.size + 1, href, label });
    const { n } = seen.get(key);
    return `<sup class="fn-ref" data-n="${n}" aria-hidden="true"></sup>`;
  });
  if (!LIST.test(out)) return out;
  const items = [...seen.values()]
    .map(({ href, label }) => {
      const note = label.split(' · ').slice(2).join(' · ');
      // Every receipt is a file on github.com/Varshith-06 (main branch), so
      // print only repo/path; the list heading names the rest.
      const own = href.match(/^https:\/\/github\.com\/Varshith-06\/([^/]+)\/blob\/main\/(.+)$/);
      const shown = own ? `${own[1]}/${decodeURIComponent(own[2])}` : href.replace(/^https?:\/\//, '');
      return `<li><span class="fn-url">${shown}</span>${note ? ` <span class="fn-note">${note}</span>` : ''}</li>`;
    })
    .join('');
  const list = seen.size ? `<ol class="fn-list">${items}</ol>` : '';
  return out.replace(LIST, list);
}

export default function receiptFootnotes() {
  return {
    name: 'receipt-footnotes',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        let pages = 0;
        for await (const file of htmlFiles(root)) {
          const html = await readFile(file, 'utf8');
          const next = numberReceipts(html);
          if (next !== html) {
            await writeFile(file, next);
            pages++;
          }
        }
        logger.info(`numbered receipts on ${pages} pages`);
      },
    },
  };
}
