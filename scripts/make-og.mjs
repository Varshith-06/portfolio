// Renders public/og.png (1200×630): the svp stamp, the name in Instrument
// Serif, the hero line, and the home page's four readouts on graph paper.
//
// Text is converted to outlines with opentype.js, so the PNG looks the same
// on any machine and sharp needs no installed fonts. The words and numbers
// are loaded from src/data (through Vite, which reads the TypeScript), so the
// card cannot drift from the site. Run: npm run make:og
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';
import sharp from 'sharp';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = fileURLToPath(new URL('../public/og.png', import.meta.url));

// ---- data -----------------------------------------------------------------
const vite = await createServer({ root, logLevel: 'error', server: { middlewareMode: true }, appType: 'custom' });
const { site, chosenHeroLine } = await vite.ssrLoadModule('/src/data/site.ts');
const { lenses, readouts } = await vite.ssrLoadModule('/src/data/lenses.ts');
await vite.close();

const home = Object.values(lenses).find((l) => l.path === '/');
const cells = home.readouts.map((id) => readouts[id]);
const host = (process.env.SITE_URL ?? 'https://varshith-06.github.io').replace(/^https?:\/\//, '').replace(/\/$/, '');
const base = (process.env.BASE_PATH ?? '/portfolio').replace(/\/$/, '');
const address = `${host}${base}`;

// ---- fonts ----------------------------------------------------------------
const font = (pkg, file) => {
  const buf = readFileSync(new URL(`../node_modules/@fontsource/${pkg}/files/${file}`, import.meta.url));
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
};
const serif = font('instrument-serif', 'instrument-serif-latin-400-normal.woff');
const serifItalic = font('instrument-serif', 'instrument-serif-latin-400-italic.woff');
const sans = font('ibm-plex-sans', 'ibm-plex-sans-latin-400-normal.woff');
const mono = font('ibm-plex-mono', 'ibm-plex-mono-latin-400-normal.woff');
const monoMedium = font('ibm-plex-mono', 'ibm-plex-mono-latin-500-normal.woff');

// ---- tokens (src/styles/tokens.css, light) --------------------------------
const C = { paper: '#F3F0E8', paper2: '#FBF9F4', ink: '#15171B', ink2: '#5C5A55', rule: '#D9D3C5', signal: '#1D4ED8' };

const W = 1200;
const H = 630;
const M = 72;

const width = (f, text, size, tracking = 0) => f.getAdvanceWidth(text, size) + tracking * size * Math.max(0, text.length - 1);

/** Text as an SVG path. tracking is in em. */
function text(f, str, x, y, size, fill, tracking = 0) {
  let d = '';
  let cx = x;
  if (tracking === 0) d = f.getPath(str, x, y, size).toPathData(2);
  else
    for (const ch of str) {
      d += f.getPath(ch, cx, y, size).toPathData(2);
      cx += f.getAdvanceWidth(ch, size) + tracking * size;
    }
  return `<path d="${d}" fill="${fill}"/>`;
}

/** Greedy word wrap to a pixel width. */
function wrap(f, str, size, max, tracking = 0) {
  const lines = [];
  let line = '';
  for (const word of str.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && width(f, next, size, tracking) > max) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

// ---- graph paper ------------------------------------------------------------
const grid = [];
for (let x = 0; x <= W; x += 24) grid.push(`<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="${C.rule}" stroke-width="${x % 120 === 0 ? 1 : 0.5}" opacity="${x % 120 === 0 ? 0.9 : 0.55}"/>`);
for (let y = 0; y <= H; y += 24) grid.push(`<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${C.rule}" stroke-width="${y % 120 === 0 ? 1 : 0.5}" opacity="${y % 120 === 0 ? 0.9 : 0.55}"/>`);

// ---- stamp ------------------------------------------------------------------
const S = 76;
const stampText = 'svp';
const stampSize = S * 0.5;
const stampW = width(serifItalic, stampText, stampSize);
const stamp = `<g transform="rotate(-3 ${M + S / 2} ${60 + S / 2})">
  <rect x="${M + 1.5}" y="${61.5}" width="${S - 3}" height="${S - 3}" rx="2" fill="${C.paper2}" stroke="${C.ink}" stroke-width="3"/>
  ${text(serifItalic, stampText, M + (S - stampW) / 2, 60 + S * 0.62, stampSize, C.ink)}
</g>`;

// ---- name and line ----------------------------------------------------------
const nameSize = 104;
const nameSvg = text(serif, site.name, M - 4, 252, nameSize, C.ink, -0.01);
// One line if it fits at 26px or more; otherwise wrap at 31px.
let lineSize = 31;
while (lineSize > 26 && width(sans, chosenHeroLine, lineSize) > W - 2 * M) lineSize -= 1;
if (width(sans, chosenHeroLine, lineSize) > W - 2 * M) lineSize = 31;
const lineSvg = wrap(sans, chosenHeroLine, lineSize, W - 2 * M)
  .map((l, i) => text(sans, l, M, 308 + i * 42, lineSize, C.ink))
  .join('');

// ---- readouts ---------------------------------------------------------------
const panelY = 384;
const panelH = 180;
const colW = (W - 2 * M) / cells.length;
const readoutSvg = cells
  .map((r, i) => {
    const x = M + i * colW + 24;
    const max = colW - 40;
    const labelSize = 15;
    const label = wrap(mono, r.label.toUpperCase(), labelSize, max, 0.04)
      .slice(0, 2)
      .map((l, k) => text(mono, l, x, panelY + 40 + k * 20, labelSize, C.ink2, 0.04))
      .join('');
    let valueSize = 46;
    while (width(monoMedium, r.value, valueSize) + (r.unit ? 10 + width(mono, r.unit, 15) : 0) > max) valueSize -= 2;
    const vy = panelY + panelH - 34;
    let svg = label;
    if (r.before) {
      // The subset font has no arrow glyph, so the arrow is drawn.
      const by = vy - 50;
      const ax = x + width(mono, r.before, 22) + 10;
      svg += text(mono, r.before, x, by, 22, C.ink2);
      svg += `<path d="M ${ax} ${by - 7} h 20 m -7 -6 l 7 6 l -7 6" fill="none" stroke="${C.ink2}" stroke-width="2"/>`;
    }
    svg += text(monoMedium, r.value, x, vy, valueSize, C.ink);
    if (r.unit) svg += text(mono, r.unit.toUpperCase(), x + width(monoMedium, r.value, valueSize) + 10, vy, 15, C.ink2, 0.04);
    const rule = i > 0 ? `<line x1="${M + i * colW}" y1="${panelY + 20}" x2="${M + i * colW}" y2="${panelY + panelH - 20}" stroke="${C.rule}"/>` : '';
    return rule + svg;
  })
  .join('');

const panel = `<rect x="${M}" y="${panelY}" width="${W - 2 * M}" height="${panelH}" fill="${C.paper2}" stroke="${C.rule}" stroke-width="1.5"/>
<line x1="${M}" y1="${panelY + panelH + 3}" x2="${W - M}" y2="${panelY + panelH + 3}" stroke="${C.rule}" stroke-width="1"/>`;

// ---- footer -----------------------------------------------------------------
const footSize = 17;
const foot =
  text(mono, 'EVERY NUMBER HAS A RECEIPT', M, H - 30, footSize, C.ink2, 0.06) +
  text(mono, address, W - M - width(mono, address, footSize), H - 30, footSize, C.signal);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="${C.paper}"/>
${grid.join('\n')}
${stamp}
${nameSvg}
${lineSvg}
${panel}
${readoutSvg}
${foot}
</svg>`;

if (process.argv.includes('--svg')) writeFileSync(out.replace(/\.png$/, '.svg'), svg);
await sharp(Buffer.from(svg)).png({ compressionLevel: 9, palette: false }).toFile(out);
console.log(`wrote ${out} (${W}×${H}): ${cells.map((c) => c.value).join(', ')}`);
