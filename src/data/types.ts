// Shared content types. All site copy lives in typed files under src/data/,
// so it can be edited without touching components.

export type Receipt = { repo: string; path: string; note?: string; url: string };

export type Metric = {
  label: string;
  value: string;
  before?: string;
  unit?: string;
  receipt?: Receipt;
  /** Numbers with no public source are marked as coming from the resume. */
  source?: 'from resume';
};

export type SectionId = 'work' | 'corrections' | 'papers' | 'experience' | 'more' | 'now' | 'honors';

export type ProjectId =
  | 'bluffhouse'
  | 'waybill'
  | 'vinu'
  | 'gpu-kernels'
  | 'vanishing-window'
  | 'terracast';

export type FigureId = 'vinu' | 'waybill' | 'bluffhouse' | 'gpu' | 'vanishing' | 'terracast';

export type ReadoutId = 'wer' | 'calls' | 'gflops' | 'speak';

export type Link = { label: string; href: string; external?: boolean };

/** One extra sentence per card: a caveat on most projects, a surprise or a
 *  method note on others. Shown without a label; the kind sets its colour. */
export type Note = {
  kind: 'catch' | 'surprise' | 'method';
  text: string;
  receipt?: Receipt;
};

export type Project = {
  id: ProjectId;
  /** SPECIMEN 01 to 06 for flagships. */
  specimen?: string;
  title: string;
  /** Short name for tables and links. */
  name: string;
  kicker: string;
  dates: string;
  status?: 'Accepted' | 'Under review' | 'Preprint' | 'Preliminary';
  stack: string[];
  /** The sentence under the card title. */
  lead: string;
  metrics: { research: Metric[]; engineering: Metric[] };
  note?: Note;
  figure?: FigureId;
  /** Projects with a case study page at /work/<id>. */
  caseStudy: boolean;
  links: Link[];
};

export type Correction = {
  project: string;
  projectHref: string;
  struck: string;
  correct: string;
  why: string;
  receipt: Receipt;
};

export type Paper = {
  id: string;
  title: string;
  authors: string[];
  /** Index into authors of Varshith's name, shown in bold. */
  me: number;
  venue: string;
  status: 'Accepted' | 'Under review' | 'Preprint';
  links: Link[];
  bibtex: string;
};

export type LedgerEntry = {
  dates: string;
  role: string;
  org: string;
  advisor?: string;
  bullets: { text: string; source?: 'from resume' }[];
  kind: 'work' | 'education';
};

export type MoreWorkChip = 'LLMs & agents' | 'Vision' | 'Applied ML' | 'Systems' | 'Hardware' | 'Neuro';

export type MoreWorkRow = {
  id: string;
  name: string;
  chip: MoreWorkChip;
  what: string;
  result: string;
  receipt?: Receipt;
  /** Rows whose repo is private: the result comes from the resume. */
  source?: 'from resume';
  stack: string;
  repo: string;
  links: Link[];
};

export type NowRow = { pid: string; process: string; state: 'RUNNING' | 'PAUSED' | 'IN REVIEW' | 'ACCEPTED'; notes: string };

export type ToolboxRow = { tools: string; where: Link[] };

export type Honor = { text: string; source?: 'from resume' };
