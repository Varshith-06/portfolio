import type { MoreWorkChip, MoreWorkRow } from './types';
import { receipt, repoUrl } from './receipts';

export const chips: ('All' | MoreWorkChip)[] = [
  'All',
  'LLMs & agents',
  'Vision',
  'Applied ML',
  'Systems',
  'Hardware',
  'Neuro',
];

const row = (r: Omit<MoreWorkRow, 'links'> & { demo?: string }): MoreWorkRow => ({
  ...r,
  links: [
    { label: 'Code', href: repoUrl(r.repo), external: true },
    ...(r.demo ? [{ label: 'Demo', href: r.demo, external: true }] : []),
  ],
});

// Left out on purpose: AASF_project (a team repo), Website-Summarizer-Chrome-Extension
// (early work), and autoemail and AWDashboard (no longer public).
// TODO(Varshith): add any of the left-out projects back?
export const moreWork: MoreWorkRow[] = [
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
    id: 'reconsider',
    name: 'reconsider',
    chip: 'LLMs & agents',
    what: "Harness testing whether reasoning models drop a strategy when it's only worse, not wrong",
    result: 'Harness and tests done; pilot configured for Qwen3 1.7B, 4B and 8B',
    receipt: receipt('reconsider', 'README.md'),
    stack: 'vLLM, Hugging Face, Kaggle',
    repo: 'reconsider',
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
    id: 'evalpro',
    name: 'EvalPro',
    chip: 'Systems',
    what: 'Smart India Hackathon 2026: a course analytics platform whose sensor is an auto-grader',
    result: '128 tests; the demo course is graded by the real sandbox, not fixtures',
    receipt: receipt('evalpro', 'README.md'),
    stack: 'FastAPI, Python',
    repo: 'evalpro',
  }),
  row({
    id: '2048',
    name: '2048 on Steroids',
    chip: 'Applied ML',
    what: '2048 where a CNN predicts your move and spawns each tile where it hurts most',
    result: 'Survival down 67% and score down 76% over 100 games',
    receipt: receipt('2048onSteroids', 'README.md'),
    stack: 'React, Django, Keras',
    repo: '2048onSteroids',
  }),
  row({
    id: 'smartdustbin',
    name: 'Smart Dustbin',
    chip: 'Hardware',
    what: 'A camera-and-ESP32 bin that sorts waste into four compartments (EE104 hardware workshop)',
    result: 'Four bins; camera classification drives a motorised carousel and trapdoor',
    receipt: receipt('SmartDustbin', 'README.md'),
    stack: 'ESP32, Arduino, Python',
    repo: 'SmartDustbin',
  }),
  row({
    id: 'eeg',
    name: 'EEG with MNE',
    chip: 'Neuro',
    what: 'ERP pipeline and motor-imagery decoding with CSP and LDA, including a cross-subject test',
    result: 'Groundwork for the CBN Lab sleep-EEG work',
    stack: 'MNE-Python, scikit-learn',
    repo: 'EEG',
  }),
];
