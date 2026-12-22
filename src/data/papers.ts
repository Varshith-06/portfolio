import type { Paper } from './types';
import { repoUrl } from './receipts';
import { url } from '../lib/url';

// Most important first. Author lists exactly as published. `me` marks Varshith's name for bold.

export const papers: Paper[] = [
  {
    id: 'waybill',
    title: 'Crash Testing LLM Agent Recovery: Repeated Calls, Wrong Replies and the Waybill Runtime',
    authors: ['S. V. Paluru'],
    me: 0,
    venue: 'AGENT Workshop @ ICSE 2027 (CORE Ranking: A*)',
    status: 'Accepted',
    links: [
      { label: 'PDF', href: url('/papers/waybill.pdf') },
      { label: 'Code', href: repoUrl('Waybill'), external: true },
    ],
    bibtex: `@inproceedings{paluru2027waybill,
  title     = {Crash Testing LLM Agent Recovery: Repeated Calls, Wrong Replies and the Waybill Runtime},
  author    = {Paluru, Sai Varshith},
  booktitle = {AGENT Workshop at ICSE},
  year      = {2027},
  note      = {Accepted}
}`,
  },
  {
    id: 'terrain',
    title: 'Modeling Terrain-Vehicle Interaction for Off-Road Mobility Assessment',
    authors: ['S. V. Paluru', 'S. Patil', 'A. Singh', 'Y. S. Patel', 'P. Ranjan'],
    me: 0,
    venue: 'MINDS Workshop @ COMSNETS 2027',
    status: 'Accepted',
    // TODO(Varshith): add the PDF (paper/comsnets_2027/manuscript.pdf) once you approve posting it.
    links: [{ label: 'Code', href: repoUrl('terracast'), external: true }],
    bibtex: `@inproceedings{paluru2027terrain,
  title     = {Modeling Terrain-Vehicle Interaction for Off-Road Mobility Assessment},
  author    = {Paluru, Sai Varshith and Patil, S. and Singh, A. and Patel, Y. S. and Ranjan, P.},
  booktitle = {MINDS Workshop at COMSNETS},
  year      = {2027},
  note      = {Accepted}
}`,
  },
  {
    id: 'bluffhouse',
    title: 'Affordance Is Not Adoption: Judge-Free Evaluation of Social Behaviour in Multi-Agent LLM Poker',
    authors: ['S. V. Paluru', 'H. Chadalavada'],
    me: 0,
    venue: 'Preprint, 2026',
    status: 'Preprint',
    links: [
      { label: 'PDF', href: url('/papers/bluffhouse.pdf') },
      { label: 'Code', href: repoUrl('bluffhouse'), external: true },
    ],
    bibtex: `@misc{paluru2026bluffhouse,
  title  = {Affordance Is Not Adoption: Judge-Free Evaluation of Social Behaviour in Multi-Agent LLM Poker},
  author = {Paluru, Sai Varshith and Chadalavada, H.},
  year   = {2026},
  note   = {Preprint}
}`,
  },
];
