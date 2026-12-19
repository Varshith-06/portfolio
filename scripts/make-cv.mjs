// npm run make:cv — builds cv/cv.tex into public/cv.pdf with pdflatex
// (MiKTeX or TeX Live). Aux files go to a temporary folder.
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const src = join(root, 'cv', 'cv.tex');
const out = join(root, 'public', 'cv.pdf');

const tmp = mkdtempSync(join(tmpdir(), 'cv-'));
try {
  try {
    execFileSync(
      'pdflatex',
      ['-interaction=nonstopmode', '-halt-on-error', `-output-directory=${tmp}`, src],
      { stdio: 'ignore' },
    );
  } catch (err) {
    if (err.code === 'ENOENT') {
      console.error('pdflatex not found. Install MiKTeX or TeX Live.');
    } else {
      const log = readFileSync(join(tmp, 'cv.log'), 'utf8');
      const at = log.indexOf('\n!');
      console.error(at >= 0 ? log.slice(at, at + 1500) : log.slice(-1500));
    }
    process.exit(1);
  }
  copyFileSync(join(tmp, 'cv.pdf'), out);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
console.log(`Wrote ${out}`);
