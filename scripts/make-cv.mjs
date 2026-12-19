// npm run make:cv — prints cv/cv.html to public/cv.pdf with headless Chrome
// (or Edge). Chrome won't load fonts into a file:// page, so the fonts and
// the photo are inlined as data URIs into a temporary copy first.
// Set CHROME_PATH to use a browser this script doesn't find.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const src = join(root, 'cv', 'cv.html');
const out = join(root, 'public', 'cv.pdf');

const types = { '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png' };

// url(../x) in CSS and src="../x" in HTML: every relative asset reference.
const html = readFileSync(src, 'utf8').replace(/(url\(|src=")(\.\.\/[^)"]+)/g, (match, prefix, rel) => {
  const file = resolve(dirname(src), rel);
  const type = types[extname(file).toLowerCase()];
  if (!type) return match;
  if (!existsSync(file)) throw new Error(`cv.html refers to a missing file: ${rel}`);
  return `${prefix}data:${type};base64,${readFileSync(file).toString('base64')}`;
});

const browsers = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean);
const browser = browsers.find((p) => existsSync(p));
if (!browser) {
  console.error('No Chrome, Chromium or Edge found. Set CHROME_PATH.');
  process.exit(1);
}

const tmp = mkdtempSync(join(tmpdir(), 'cv-'));
try {
  const page = join(tmp, 'cv.html');
  writeFileSync(page, html);
  execFileSync(
    browser,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      `--user-data-dir=${join(tmp, 'profile')}`,
      '--no-pdf-header-footer',
      '--virtual-time-budget=10000',
      `--print-to-pdf=${out}`,
      pathToFileURL(page).href,
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] },
  );
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
console.log(`Wrote ${out}`);
