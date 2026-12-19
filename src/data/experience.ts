import type { LedgerEntry } from './types';

// No public repo backs these, so every number here is from the resume.

export const ledger: LedgerEntry[] = [
  {
    kind: 'work',
    dates: 'Oct 2026 – present',
    role: 'Research Intern',
    org: 'CBN Lab, IIT Bombay',
    advisor: 'Prof. Rashmi Gupta',
    bullets: [
      {
        text: 'Testing whether explanations of sleep-based disease-risk models hold across clinical sites and recording hardware, and whether they match what the models actually rely on.',
      },
      { text: 'One of 2 interns selected.', source: 'from resume' },
    ],
  },
  {
    kind: 'work',
    dates: 'May – Jun 2026',
    role: 'Data Science Intern',
    org: 'Britannia Industries',
    bullets: [
      {
        text: "Shipped a RAG assistant used by 200 operations staff that cut each manager's daily reporting by about 30 minutes.",
        source: 'from resume',
      },
      {
        text: 'Forecast demand for 4,000 SKUs across 1,000+ warehouses at about 4% MAPE with LightGBM, XGBoost, TFT and ARIMA.',
        source: 'from resume',
      },
    ],
  },
  {
    kind: 'education',
    dates: '2024 – 2028',
    role: 'B.Tech, Mathematics and Computing (3rd year)',
    org: 'ABV-IIITM Gwalior',
    bullets: [{ text: 'CGPA 9.18 / 10', source: 'from resume' }],
  },
];
