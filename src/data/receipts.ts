import type { Receipt } from './types';

export const GITHUB = 'https://github.com/Varshith-06';

/** A receipt: the file in a public repo that a number comes from. Every repo uses `main`. */
export function receipt(repo: string, path: string, note?: string): Receipt {
  const encoded = path
    .split('/')
    .map((part) => encodeURIComponent(part))
    .join('/');
  return { repo, path, note, url: `${GITHUB}/${repo}/blob/main/${encoded}` };
}

export function repoUrl(repo: string): string {
  return `${GITHUB}/${repo}`;
}

// Receipts used in more than one place.
export const R = {
  vinuWer: receipt('Vinu', 'results/wer.csv', 'row: lora-4k · test_fleurs · norm_te'),
  vinuWerBasic: receipt('Vinu', 'results/wer.csv', 'row: lora-4k · test_fleurs · whisper_basic'),
  vinuBench: receipt('Vinu', 'results/bench.csv', 'row: ct2-int8-cpu'),
  vinuBenchGpu: receipt('Vinu', 'results/bench.csv', 'rows: hf-fp16-gpu vs ct2-float16-gpu'),
  vinuReadme: receipt('Vinu', 'README.md'),
  vinuDeploy: receipt('Vinu', 'README.md', '§ Deployment: CTranslate2 truncation'),
  bluffPaper: receipt('bluffhouse', 'paper/main.pdf'),
  bluffReadme: receipt('bluffhouse', 'README.md'),
  waybillPaper: receipt(
    'Waybill',
    'Crash_Testing_LLM_Agent_Recovery__Repeated_Calls__Wrong_Replies_and_the_Waybill_Runtime.pdf',
  ),
  waybillReadme: receipt('Waybill', 'README.md'),
  gpuLadder: receipt('matmul-gpu', 'results/exp1_ladder.csv', 'N = 4096'),
  gpuReadme: receipt('matmul-gpu', 'README.md'),
  cpuReadme: receipt('matmul-cpu', 'README.md'),
  vwResults: receipt('thevanishingwindow', 'RESULTS.md'),
  vwCurve: receipt('thevanishingwindow', 'results/e2_top/v_curve.csv'),
  vwSaturation: receipt('thevanishingwindow', 'results/e2_top/saturation.csv'),
  tcPaper: receipt('terracast', 'paper/comsnets_2027/COMSNETS_2027.tex', 'abstract'),
  tcPlanner: receipt('terracast', 'outputs/planner/run.log', 'h = 7: ours vs Today (Liu et al.)'),
  tcReadme: receipt('terracast', 'README.md'),
} as const;

/** How MDX names a receipt: a key into R, or a repo and path. A note overrides R's. */
export type ReceiptRef = { r?: keyof typeof R; repo?: string; path?: string; note?: string };

export function resolveReceipt({ r, repo, path, note }: ReceiptRef): Receipt {
  if (r) {
    const base = R[r];
    return note ? { ...base, note } : base;
  }
  if (!repo || !path) throw new Error('A receipt needs r, or repo and path');
  return receipt(repo, path, note);
}
