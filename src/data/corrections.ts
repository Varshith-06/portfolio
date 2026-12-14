import type { Correction } from './types';
import { R, receipt, repoUrl } from './receipts';
import { url } from '../lib/url';

export const correctionsIntro =
  'Most of my debugging time goes into numbers that look too good or too bad. Six I caught.';

export const corrections: Correction[] = [
  {
    project: 'Vinu',
    projectHref: url('/work/vinu/'),
    struck: '13.3% WER',
    correct: '32.4% WER',
    why: "Whisper's stock normaliser turns every Telugu vowel sign into a space, splitting each word into easy-to-match fragments. I wrote a script-safe normaliser and report both.",
    receipt: R.vinuWerBasic,
  },
  {
    project: 'Bluffhouse',
    projectHref: url('/work/bluffhouse/'),
    struck: '27.7% of replies were silence',
    correct: 'They were parse faults',
    why: 'A schema collision logged off-schema replies as deliberate silence. With non-decisions instrumented separately, models still took 0 of 1,725 chances to speak, by choice.',
    receipt: R.bluffPaper,
  },
  {
    project: 'Vinu',
    projectHref: url('/work/vinu/'),
    struck: '42.0% WER',
    correct: '32.0% WER',
    why: 'CTranslate2 4.8.3 generates only half the maximum length by default, so 103 of 471 Telugu transcripts were cut short, many mid-word.',
    receipt: R.vinuDeploy,
  },
  {
    project: 'Waybill',
    projectHref: url('/work/waybill/'),
    struck: 'Providers deduplicate retried calls by idempotency key',
    correct: 'None of the four services I probed did',
    why: "So a crash mid-call means a second, silent model call. Waybill keeps the reply in a courier process instead.",
    receipt: R.waybillPaper,
  },
  {
    project: 'Vanishing Window',
    projectHref: url('/work/vanishing-window/'),
    struck: "RL moves the decision to cheat out of a text monitor's reach (my hypothesis)",
    correct: "It didn't (preliminary)",
    why: 'Across 8 checkpoints, 512 tokens of text still decide about a third of the remaining variance.',
    receipt: R.vwResults,
  },
  {
    project: 'Timeout',
    projectHref: repoUrl('timeout'),
    struck: 'Low reprojection error means a correct court calibration',
    correct: 'It measures self-consistency, not correctness',
    why: 'A keypoint model can hallucinate consistent landmarks. I added a physical plausibility check on court scale.',
    receipt: receipt('timeout', 'README.md'),
  },
];
