// Site-wide facts. Contact details: email, GitHub and LinkedIn only.
// The phone number from the resume never appears on the site.

export const heroLines = [
  'I build ML systems, measure them, and find out when the measurement is wrong.',
  'Speech models, LLM agents and GPU kernels, with receipts.',
  'I make models faster and benchmarks honest.',
] as const;

// TODO(Varshith): pick the final hero line (section 1 of the build guide), or write your own.
export const chosenHeroLine: string = heroLines[0];

export const site = {
  name: 'Sai Varshith Paluru',
  title: 'Sai Varshith Paluru — ML research and engineering',
  /** Search results, link previews and structured data. Facts, not the hero
   *  line; keep the paper count in step with papers.ts. */
  description:
    'Math & Computing undergrad at ABV-IIITM Gwalior with two accepted papers, on LLM agents and terrain forecasting. Looking for summer 2027 ML internships.',
  ogAlt: 'Sai Varshith Paluru: ML research and engineering. Four headline numbers, each with a receipt.',

  email: 'saivarshith2006@gmail.com',
  github: 'https://github.com/Varshith-06',
  githubHandle: 'Varshith-06',
  linkedin: 'https://www.linkedin.com/in/sai-varshith-paluru/',
  linkedinHandle: 'sai-varshith-paluru',
  /** Served from public/cv.pdf: the web resume, without the phone number. */
  cv: '/cv.pdf',

  meta: [
    'B.Tech Mathematics & Computing, ABV-IIITM Gwalior',
    'CGPA 9.18',
    'Research intern, CBN Lab, IIT Bombay',
  ],
  // CGPA 9.18: from resume.

  // TODO(Varshith): confirm the status line: which roles, which season, remote or on-site.
  status: 'Looking for summer 2027 internships in ML research and ML engineering',
} as const;
