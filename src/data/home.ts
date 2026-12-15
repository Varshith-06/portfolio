import type { Metric, Project, ProjectId, ReadoutId, SectionId } from './types';
import { R } from './receipts';

// The home page: which sections, cards and readouts appear, and in what
// order. Research comes first: papers lead the page, research projects come
// before engineering ones, and each card lists research numbers first.

export const home: { sections: SectionId[]; projects: ProjectId[]; readouts: ReadoutId[] } = {
  sections: ['papers', 'work', 'corrections', 'experience', 'more', 'now', 'honors'],
  projects: ['bluffhouse', 'waybill', 'vanishing-window', 'vinu', 'terracast', 'gpu-kernels'],
  readouts: ['wer', 'speak', 'calls', 'gflops'],
};

export const sectionMeta: Record<SectionId, { label: string; title: string; note?: string }> = {
  work: {
    label: 'Work',
    title: 'Selected work',
    note: 'Six specimens. Click any underlined number to see the file it came from.',
  },
  corrections: {
    label: 'Corrections',
    title: "Numbers I didn't believe",
    note: 'The red pen is a feature.',
  },
  papers: { label: 'Papers', title: 'Papers' },
  experience: { label: 'Experience', title: 'Experience' },
  more: { label: 'More work', title: 'More work', note: 'Smaller projects. Each row links to its repo.' },
  now: { label: 'Now', title: 'Now' },
  honors: { label: 'Honors', title: 'Honors and toolbox' },
};

export type Readout = Metric & { id: ReadoutId };

export const readouts: Record<ReadoutId, Readout> = {
  wer: { id: 'wer', label: 'Telugu ASR WER', before: '154%', value: '32.4%', receipt: R.vinuWer },
  speak: {
    id: 'speak',
    label: 'Chances to speak that LLM poker agents took',
    value: '0 of 1,725',
    receipt: R.bluffPaper,
  },
  calls: {
    id: 'calls',
    label: 'Crashes that re-sent the model call',
    before: '287 of 380',
    value: '0',
    receipt: R.waybillPaper,
  },
  gflops: {
    id: 'gflops',
    label: 'FP32 GEMM on an RTX 4060',
    before: '813',
    value: '5,220',
    unit: 'GFLOPS',
    receipt: R.gpuLadder,
  },
};

const same = (a: Metric, b: Metric) =>
  a.value === b.value || (a.before !== undefined && a.before === b.value) || (b.before !== undefined && b.before === a.value);

/** Three metrics per card: two research findings, then the lead engineering number. */
export function cardMetrics(p: Project, max = 3): Metric[] {
  const r = p.metrics.research;
  const e = p.metrics.engineering;
  const pool = [r[0], r[1], e[0], r[2], e[1], e[2]];
  const out: Metric[] = [];
  for (const m of pool) {
    if (!m || out.some((o) => same(o, m))) continue;
    out.push(m);
    if (out.length === max) break;
  }
  return out;
}

/** Research numbers first, then engineering ones not already listed. */
export function allMetrics(p: Project): Metric[] {
  const out: Metric[] = [];
  for (const m of [...p.metrics.research, ...p.metrics.engineering]) if (!out.some((o) => same(o, m))) out.push(m);
  return out;
}
