import type { LensId, Metric, Project, ProjectId, ReadoutId, SectionId } from './types';
import { R } from './receipts';
import { chosenHeroLine } from './site';

// One site, two readers. The three home pages render the same content;
// everything that differs between lenses lives here.

export type Lens = {
  id: LensId;
  label: string;
  path: string;
  /** Short description for the page's meta description and title. */
  title: string;
  hero: string;
  sections: SectionId[];
  projects: ProjectId[];
  /** Which project line leads each card. */
  lead: 'research' | 'summary' | 'built';
  metrics: 'research' | 'mixed' | 'engineering';
  readouts: ReadoutId[];
  /** Flagships that drop into the More work index in this lens, first. */
  moreWorkFirst: ProjectId[];
};

export const lenses: Record<LensId, Lens> = {
  research: {
    id: 'research',
    label: 'Research',
    path: '/research/',
    title: 'Research',
    hero: 'I study how LLM agents and speech models behave under careful measurement, and what breaks the measurement.',
    sections: ['papers', 'work', 'corrections', 'experience', 'more', 'now', 'honors'],
    projects: ['bluffhouse', 'waybill', 'vanishing-window', 'vinu', 'terracast', 'gpu-kernels'],
    lead: 'research',
    metrics: 'research',
    readouts: ['wer', 'speak', 'v', 'calls'],
    moreWorkFirst: [],
  },
  both: {
    id: 'both',
    label: 'Both',
    path: '/',
    title: 'ML research and engineering',
    hero: chosenHeroLine,
    sections: ['work', 'corrections', 'papers', 'experience', 'more', 'now', 'honors'],
    projects: ['waybill', 'vinu', 'bluffhouse', 'gpu-kernels', 'vanishing-window', 'terracast'],
    lead: 'summary',
    metrics: 'mixed',
    readouts: ['wer', 'calls', 'gflops', 'speak'],
    moreWorkFirst: [],
  },
  engineering: {
    id: 'engineering',
    label: 'Engineering',
    path: '/engineering/',
    title: 'Engineering',
    hero: "I ship fast, crash-safe ML systems: INT8 speech on a laptop CPU, agent runtimes that survive kill -9, GEMM at 91% of CLBlast.",
    sections: ['work', 'experience', 'corrections', 'more', 'papers', 'now', 'honors'],
    projects: ['waybill', 'vinu', 'gpu-kernels', 'bluffhouse', 'entity-matching', 'terracast'],
    lead: 'built',
    metrics: 'engineering',
    readouts: ['wer', 'calls', 'gflops', 'rtf'],
    moreWorkFirst: ['vanishing-window'],
  },
};

export const lensOrder: LensId[] = ['research', 'both', 'engineering'];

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
  speak: {
    id: 'speak',
    label: 'Chances to speak that LLM poker agents took',
    value: '0 of 1,725',
    receipt: R.bluffPaper,
  },
  v: {
    id: 'v',
    label: "V, the task's share of the decision to reward-hack",
    before: '0.67',
    value: '0.07',
    receipt: R.vwCurve,
  },
  rtf: {
    id: 'rtf',
    label: 'Telugu ASR, INT8 on a laptop CPU',
    value: '3.9×',
    unit: 'real time',
    receipt: R.vinuBench,
  },
};

export function leadLine(p: Project, lens: Lens): string {
  return p.lines[lens.lead];
}

const same = (a: Metric, b: Metric) =>
  a.value === b.value || (a.before !== undefined && a.before === b.value) || (b.before !== undefined && b.before === a.value);

/** Two or three metrics per card: findings, performance, or a mix of both. */
export function cardMetrics(p: Project, lens: Lens, max = 3): Metric[] {
  const r = p.metrics.research;
  const e = p.metrics.engineering;
  const pool =
    lens.metrics === 'research' ? r : lens.metrics === 'engineering' ? e : [r[0], e[0], r[1], e[1], r[2], e[2]];
  const out: Metric[] = [];
  for (const m of pool) {
    if (!m || out.some((o) => same(o, m))) continue;
    out.push(m);
    if (out.length === max) break;
  }
  return out;
}
