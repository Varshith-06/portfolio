import type { NowRow } from './types';

// A ps-style table: a nod to the process monitor on the GitHub profile.
export const nowUpdated = 'December 2026';

export const nowRows: NowRow[] = [
  {
    pid: '0001',
    process: 'cbn-lab/sleep-eeg',
    state: 'RUNNING',
    notes: 'Do explanations of sleep-based disease-risk models hold across clinical sites and hardware? IIT Bombay',
  },
  {
    pid: '0002',
    process: 'vanishing-window',
    state: 'RUNNING',
    notes: 'When does an RL-trained model decide to cheat its unit tests?',
  },
  {
    pid: '0003',
    process: 'reconsider',
    state: 'RUNNING',
    notes: 'Do reasoning models drop a strategy when it is only worse, not wrong?',
  },
  {
    pid: '0004',
    process: 'sintent',
    state: 'PAUSED',
    notes: 'Intent vs consequence monitors for agents; pilot done, 960 episodes',
  },
  { pid: '0005', process: 'waybill-paper', state: 'IN REVIEW', notes: 'AGENT Workshop @ ICSE 2027' },
  { pid: '0006', process: 'terracast-paper', state: 'ACCEPTED', notes: 'MINDS Workshop @ COMSNETS 2027' },
];
