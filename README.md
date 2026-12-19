# Sai Varshith Paluru — portfolio

A datasheet with receipts. Every number on the site links to the file it came
from in one of my repos. One page, research first: papers, then the six
projects (research ones first), then experience and the rest.

Live: https://varshith-06.github.io/portfolio/

Built with Astro 5, plain CSS and a few small custom elements. No UI kit, no
analytics, no third-party scripts.

## Run it

```sh
npm install
npm run dev              # http://localhost:4321
npm run build            # static site in dist/
npm run preview
npm run check:receipts   # after a build: every receipt URL must return 200
npm run make:og          # redraws public/og.png from src/data
npm run make:cv          # prints cv/cv.html to public/cv.pdf (needs Chrome or Edge)
```

`SITE_URL` sets the canonical host (default `https://varshith-06.github.io`).
`BASE_PATH` sets the path the site is served under (default `/`). The Pages
workflow builds with `BASE_PATH=/portfolio`, because this repo is `portfolio`.

To serve at the root instead, rename the repo to `Varshith-06.github.io`,
delete the `BASE_PATH` line in `.github/workflows/pages.yml`, and run
`BASE_PATH=/ npm run make:og` so the card shows the new address.

## Where things live

| What | Where |
| --- | --- |
| All words and numbers | `src/data/*.ts` |
| Home page order (sections, cards, readouts) | `src/data/home.ts` |
| Receipt URLs | `src/data/receipts.ts` |
| Case studies | `src/content/work/*.mdx` |
| Figures (hand-built SVG) | `src/components/figures/` |
| Interactions | `src/scripts/` |
| Print stylesheet | `src/styles/print.css` |
| Receipt footnotes for print | `scripts/receipt-footnotes.mjs` (runs after the build) |
| The CV (`public/cv.pdf`) | `cv/cv.html`, printed by `scripts/make-cv.mjs` |

## Open items

These are marked `TODO(Varshith)` in the code. The site ships with safe
placeholders until they are decided.

- [ ] Pick the final hero line — `src/data/site.ts`
- [ ] Confirm the status line: roles, season, remote or on-site — `src/data/site.ts`
- [ ] Terracast: exact project months — `src/data/projects.ts`
- [ ] Terracast: OK to post the COMSNETS manuscript PDF before camera-ready? — `src/data/projects.ts`, `src/data/papers.ts`
- [ ] Vinu: is the fine-tuned model on Hugging Face? — `src/data/projects.ts`
- [ ] Entity matching: make the `amlc` repo public, or keep its More work row without a link — `src/data/more-work.ts`
- [ ] Timeout: move the demo to HTTPS, or drop the link — `src/data/more-work.ts`
- [ ] Add any left-out projects back to More work? — `src/data/more-work.ts`
- [ ] Other profiles (Scholar, ORCID, X)? Only email, GitHub and LinkedIn are linked now.

After the first deploy: add the site link to LinkedIn and the resume header.
(The GitHub profile README already links it.)

## Privacy

The original resume PDF is git-ignored because it carries a phone number.
`public/cv.pdf` is built from `cv/cv.html`, which leaves it out. No phone
number appears anywhere on the site.
