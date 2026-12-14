// npm run check:receipts — requests every receipt URL in the built site and
// exits 1 on anything other than 200. Run after `npm run build`.
//
// Receipts are the links behind numbers (and the print footnotes); repo
// links from cards and case studies are checked too, since a dead "Code"
// link is the same kind of broken promise.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist', import.meta.url));

function htmlFiles(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...htmlFiles(p));
    else if (name.endsWith('.html')) out.push(p);
  }
  return out;
}

let files;
try {
  files = htmlFiles(dist);
} catch {
  console.error('No dist/ folder. Run `npm run build` first.');
  process.exit(1);
}

const decode = (s) => s.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
const urls = new Map(); // url -> first page it appears on
const pattern = /(?:href|data-fn)="(https:\/\/github\.com\/Varshith-06\/[^"#]+)"/g;
for (const f of files) {
  const html = readFileSync(f, 'utf8');
  for (const m of html.matchAll(pattern)) {
    const u = decode(m[1]);
    if (!urls.has(u)) urls.set(u, f.slice(dist.length).replace(/\\/g, '/'));
  }
}

const list = [...urls.keys()].sort();
console.log(`Checking ${list.length} GitHub URLs from ${files.length} pages…`);

async function status(u, tries = 3) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(u, { method: 'HEAD', redirect: 'manual', headers: { 'user-agent': 'portfolio-receipt-check' } });
      if (res.status === 429 || res.status >= 500) {
        await new Promise((r) => setTimeout(r, 1500 * (i + 1)));
        continue;
      }
      return res.status;
    } catch (e) {
      if (i === tries - 1) return `error: ${e.cause?.code ?? e.message}`;
    }
  }
  return 'retries exhausted';
}

const failures = [];
const queue = [...list];
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (queue.length) {
      const u = queue.shift();
      const s = await status(u);
      if (s !== 200) failures.push({ u, s, page: urls.get(u) });
    }
  }),
);

if (failures.length) {
  console.error(`\n${failures.length} receipt(s) did not return 200:`);
  for (const f of failures) console.error(`  ${f.s}  ${f.u}\n       on ${f.page}`);
  process.exit(1);
}
console.log(`All ${list.length} return 200.`);
