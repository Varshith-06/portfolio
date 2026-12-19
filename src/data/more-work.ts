import type { MoreWorkChip, MoreWorkRow } from './types';
import { receipt, repoUrl } from './receipts';

export const chips: ('All' | MoreWorkChip)[] = ['All', 'LLMs & agents', 'Vision', 'Applied ML'];

const row = ({
  demo,
  report,
  ...r
}: Omit<MoreWorkRow, 'links'> & { demo?: string; report?: string }): MoreWorkRow => ({
  ...r,
  links: [
    { label: 'Code', href: repoUrl(r.repo), external: true },
    ...(report ? [{ label: 'Report', href: report, external: true }] : []),
    ...(demo ? [{ label: 'Demo', href: demo, external: true }] : []),
  ],
});

// Only the stronger smaller projects, research first. Left out on purpose:
// AASF_project (a team repo), Website-Summarizer-Chrome-Extension (early work),
// autoemail and AWDashboard (no longer public), and since 2026-12-19, to keep
// the list short: 2048onSteroids, SmartDustbin, EEG, evalpro, eliplayer, and
// reconsider (no results yet; it stays in the Now table).
export const moreWork: MoreWorkRow[] = [
  row({
    id: 'snowball',
    name: 'Snowball or blind spot?',
    chip: 'LLMs & agents',
    what: "Does chain-of-thought hurt a vision-language model because early mistakes snowball? Edits to Qwen2.5-VL's own counting trace on 600 CLEVR questions",
    result:
      'CoT drops accuracy from 98.7% to 90.8%, but only 15–25% of wrong answers carry an earlier error forward; 64% have both counts right',
    receipt: receipt('snowball', 'README.md'),
    note: "The planned control, the true count written as a word, wasn't neutral: it doubled the next count's error, so the model's own trace became the baseline.",
    stack: 'Qwen2.5-VL 3B and 7B, Transformers, CLEVR, Kaggle T4',
    repo: 'snowball',
    report: receipt('snowball', 'report/report.pdf').url,
  }),
  row({
    id: 'sintent',
    name: 'sintent',
    chip: 'LLMs & agents',
    what: 'Pre-registered pilot: do intent monitors and consequence monitors catch different agent failures?',
    result: '960 episodes on Qwen3.5-9B; a sandbox caught all 18 forged-approval violations, an activation probe 57%',
    receipt: receipt('sintent', 'README.md', '§ Results (960 episodes)'),
    stack: 'llama.cpp, Transformers, LDA probes',
    repo: 'sintent',
  }),
  row({
    id: 'cutoff',
    name: 'The Cutoff, Not the Resampling',
    chip: 'Applied ML',
    what: 'What SMOTE-based credit scoring costs in real dollars, on 162,570 Lending Club loans',
    result:
      'The standard pipeline never beats a lender with no model; ranking by F1 reverses the profit ranking (Spearman −0.90)',
    receipt: receipt('BE', 'README.md'),
    stack: 'scikit-learn, imbalanced-learn, LaTeX',
    repo: 'BE',
  }),
  row({
    id: 'timeout',
    name: 'Timeout',
    chip: 'Vision',
    what: "Pause an NBA broadcast and it draws the offense's best next action, scored in expected points",
    result: 'Right or defensible 86% of the time against 40% for the best simple rule; about 5× less regret; 100 tests',
    receipt: receipt('timeout', 'README.md'),
    note: "Low reprojection error only proves a court calibration is self-consistent, so I also check that the court's scale is physically plausible.",
    stack: 'PyTorch, LightGBM, OpenCV, SportVU tracking',
    repo: 'timeout',
    // The S3 demo answered on 2026-12-14. It is served over plain HTTP.
    // TODO(Varshith): move the demo to HTTPS, or drop this link.
    demo: 'http://timeout-webapp-516633645639.s3-website.ap-south-1.amazonaws.com',
  }),
  {
    // The amlc repo is private, so this row has no link and its numbers
    // carry no receipt.
    // TODO(Varshith): make the amlc repo public, or keep this row without a link.
    id: 'entity-matching',
    name: 'Entity matching',
    chip: 'Applied ML',
    what: 'Amazon ML Challenge 2026: match 1.73M businesses to 9.97M noisy multilingual records',
    result: '0.988 macro F0.5 with retrieval, LightGBM and cross-encoders; rank 252 of 89,400+',
    source: 'from resume',
    stack: 'LightGBM, XLM-R, e5 retrieval, cross-encoders',
    repo: 'amlc',
    links: [],
  },
  row({
    id: 'fashionindex',
    name: 'FashionIndex',
    chip: 'Vision',
    what: 'Text-to-image fashion search that handles "red tie and white shirt" vs the reverse; a Glance (InMobi) ML intern assignment',
    result: 'Mean P@5 0.76 against 0.56 for CLIP and 0.68 for FashionCLIP',
    receipt: receipt('FashionIndex', 'README.md'),
    stack: 'FashionCLIP, dense retrieval, structured reranker',
    repo: 'FashionIndex',
  }),
];
