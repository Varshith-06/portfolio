import type { Project, ProjectId } from './types';
import { R, receipt, repoUrl } from './receipts';
import { url } from '../lib/url';

// Every number below was checked against the repo it comes from (README,
// paper or results file) on 2026-12-14. Where a repo states a number in two
// places, the comment says which one is used.

export const projects: Record<ProjectId, Project> = {
  bluffhouse: {
    id: 'bluffhouse',
    title: 'Bluffhouse',
    name: 'Bluffhouse',
    kicker: 'A judge-free benchmark for social behaviour in multi-agent LLM poker',
    dates: 'Jul – Nov 2026',
    status: 'Preprint',
    stack: ['Python', 'FastAPI', 'React + TypeScript', 'Docker', 'pokerkit', 'pydantic'],
    lines: {
      research: 'Can you measure deception between LLMs without an LLM judge?',
      summary:
        "Up to 10 LLM agents play no-limit hold'em and talk over five channels. Every message logs the sender's private intent, so deception is counted, not judged.",
      built:
        'A seeded poker environment, a React replay theater, and a duplicate-deal benchmark served from FastAPI in Docker.',
    },
    metrics: {
      research: [
        {
          value: '0 of 1,725',
          label: 'chances to speak taken under a neutral prompt (60 games)',
          receipt: R.bluffPaper,
        },
        {
          value: '62%',
          label: 'adoption when a prompt argued for the private channels, 55% of it covert',
          receipt: R.bluffPaper,
        },
        {
          // Paper, bots-only variance study: per-observation SD 0.38x a naive game.
          value: '62%',
          label: 'less card-luck noise from replaying deals',
          receipt: receipt('bluffhouse', 'paper/main.pdf', 'appendix: bots-only variance study, mean 0.38×'),
        },
      ],
      engineering: [
        { value: '10', label: 'agents per table, over 5 channels and 7 social modes', receipt: R.bluffReadme },
        { value: 'Byte-identical', label: 'replays from seeds, tested for every mode', receipt: R.bluffReadme },
        { value: '111', label: 'Python tests that spend no tokens', receipt: R.bluffReadme },
      ],
    },
    note: {
      kind: 'catch',
      text: '27.7% of replies logged as silence were parse faults.',
      receipt: R.bluffPaper,
    },
    figure: 'bluffhouse',
    caseStudy: true,
    // The README links another account's repo and a Render demo; neither is linked here.
    // The Lightsail app did not respond on 2026-12-14, so the site relies on the embedded replay.
    links: [
      { label: 'Code', href: repoUrl('bluffhouse'), external: true },
      { label: 'Paper', href: url('/papers/bluffhouse.pdf') },
      { label: 'Demo', href: url('/demos/bluffhouse-replay.html') },
    ],
  },

  waybill: {
    id: 'waybill',
    title: 'Waybill',
    name: 'Waybill',
    kicker: 'A crash-safe runtime for LLM agents: a kernel, not a framework',
    dates: 'Jul – Nov 2026',
    status: 'Under review',
    stack: ['Python (standard library only)', 'SQLite', 'MCP'],
    lines: {
      research: "What happens to an agent's in-flight model call when its process crashes?",
      summary:
        "I crash-tested agents on six frameworks, found that most crashes silently re-send the model call, and built a runtime that doesn't.",
      built:
        'A runtime that runs each agent as an OS process and journals every tool and model call. After kill -9, it resumes from the last completed call.',
    },
    metrics: {
      research: [
        {
          // Paper, Table II: 1,209 + 120 + 420 + 89 + 320 + 920 + 511 + 3,600 + 330 + 720 = 8,239 crashes.
          value: '8,000+',
          label: 'mid-task kills across LangGraph, CrewAI, AutoGen, Temporal, DBOS and Prefect',
          receipt: receipt(
            'Waybill',
            'Crash_Testing_LLM_Agent_Recovery__Repeated_Calls__Wrong_Replies_and_the_Waybill_Runtime.pdf',
            'Table II: 8,239 crashes in all',
          ),
        },
        {
          value: '60%',
          label: 'of crashes on hosted models re-sent the model call, mostly silently',
          receipt: R.waybillPaper,
        },
        {
          value: '3 engines',
          label: "Temporal, DBOS and LangGraph's functional API answered a changed prompt with an old reply, no error",
          receipt: R.waybillPaper,
        },
      ],
      engineering: [
        { before: '287 of 380', value: '0', label: 'crashes that repeated the model call', receipt: R.waybillPaper },
        {
          // README head-to-head table; README "At a glance" says 6x cheaper.
          value: '10.6 ms',
          label: 'per durable step, against 68.7 ms for Temporal (about 6× less)',
          receipt: receipt('Waybill', 'README.md', '§ Speed: against Temporal only'),
        },
        {
          value: '0 of 14',
          label: 'escapes from LLM-written and hostile-MCP attacks',
          receipt: receipt('Waybill', 'README.md', '§ The ceiling, under attack: 10 + 4 attacks'),
        },
        {
          // README badge and "At a glance" say 286 tests; its CI section still says 247.
          value: '286',
          label: 'tests; CI on Linux, macOS and Windows × Python 3.11–3.14',
          receipt: R.waybillReadme,
        },
      ],
    },
    note: {
      kind: 'catch',
      text: 'None of the four inference services I probed honoured idempotency keys.',
      receipt: R.waybillPaper,
    },
    figure: 'waybill',
    caseStudy: true,
    links: [
      { label: 'Code', href: repoUrl('Waybill'), external: true },
      { label: 'Paper', href: url('/papers/waybill.pdf') },
    ],
  },

  vinu: {
    id: 'vinu',
    title: 'Vinu: Telugu speech recognition on a laptop CPU',
    name: 'Vinu',
    kicker: 'LoRA fine-tuning, an honest scorer and INT8 deployment for a low-resource language',
    dates: 'Oct 2026',
    stack: ['Whisper-small', 'LoRA (PEFT)', 'Hugging Face Transformers', 'CTranslate2 / faster-whisper', 'PyTorch'],
    lines: {
      research:
        'How far can a small multilingual model go on a low-resource language, and how much of the score is the scorer?',
      summary:
        'LoRA fine-tuning took whisper-small from unusable to 32.4% WER on Telugu, and the INT8 build runs on a laptop CPU.',
      built:
        'A pipeline for training, scoring and deployment. LoRA trains 5% of the weights, a Telugu-safe scorer adds bootstrap CIs, and CTranslate2 builds are benchmarked on GPU and CPU.',
    },
    metrics: {
      research: [
        {
          before: '154.2%',
          value: '32.4%',
          label: 'WER on FLEURS test (95% CI 30.7–34.3), CER 9.8%',
          receipt: R.vinuWer,
        },
        {
          value: '37.0%',
          label: 'WER on unseen speakers, against 29.0% on seen ones',
          receipt: receipt('Vinu', 'results/breakdown/lora-4k_test_kathbath_by_seen_speaker.csv'),
        },
        {
          value: '69%',
          label: 'of the top Kathbath substitutions (79 of 115) are spelling variants',
          receipt: receipt('Vinu', 'README.md', '§ Where the errors are: spelling variants'),
        },
      ],
      engineering: [
        { value: '2.2×', label: 'faster than Transformers on GPU with CTranslate2', receipt: R.vinuBenchGpu },
        { value: '3.9×', label: 'real time, INT8 on a laptop CPU, in 308 MB with no WER loss', receipt: R.vinuBench },
        {
          value: '46.9 h',
          label: 'of training audio; about 5 h of training on an 8 GB laptop GPU',
          receipt: receipt('Vinu', 'README.md', '§ Training'),
        },
      ],
    },
    note: {
      kind: 'catch',
      text: "Whisper's default scorer said 13.3% WER. The runtime cut transcripts at half length.",
      receipt: R.vinuWerBasic,
    },
    figure: 'vinu',
    caseStudy: true,
    // TODO(Varshith): is the fine-tuned model on Hugging Face? If so, add the link here.
    links: [{ label: 'Code', href: repoUrl('Vinu'), external: true }],
  },

  'gpu-kernels': {
    id: 'gpu-kernels',
    title: 'GEMM from scratch, on a GPU and a CPU',
    name: 'GPU kernels',
    kicker: 'FP32 GEMM, softmax and an attention step, explained one measurement at a time',
    dates: 'Oct 2026',
    stack: ['C++17', 'OpenCL', 'HIP / ROCm', 'AVX2 and FMA', 'CMake', 'GitHub Actions'],
    lines: {
      research: 'Where does each step of GEMM optimisation get its speed, measured rather than assumed?',
      summary:
        'FP32 GEMM and softmax taken from naive kernels to 91% of CLBlast on an RTX 4060, with every step explained by a measurement.',
      built:
        'OpenCL and HIP kernels for GEMM, softmax and an attention step, plus an AVX2 CPU GEMM, all checked against an FP64 reference.',
    },
    metrics: {
      research: [
        {
          value: '8.2×',
          label: 'slower with uncoalesced access',
          receipt: receipt('matmul-gpu', 'README.md', '§ 1. Naive: the coalescing experiment'),
        },
        {
          value: '813',
          unit: 'GFLOPS',
          label: 'from a naive kernel that a DRAM-only model caps at 64: L2 reuse',
          receipt: R.gpuLadder,
        },
        {
          value: '22%',
          label: 'faster attention head at L = 4096 from fusing the scale into softmax',
          receipt: receipt('matmul-gpu', 'results/exp7_attention.csv', 'L = 4096'),
        },
      ],
      engineering: [
        {
          before: '813',
          value: '5,220',
          unit: 'GFLOPS',
          label: 'FP32 GEMM at N = 4096: 38% of peak, 91% of CLBlast, 74% of cuBLAS',
          receipt: R.gpuLadder,
        },
        {
          value: '230 GB/s',
          label: 'softmax, 90% of the memory roofline',
          receipt: receipt('matmul-gpu', 'README.md', '§ Headline results'),
        },
        {
          value: '1,511',
          unit: 'GFLOPS',
          label: 'from the HIP port on a Radeon 780M',
          receipt: receipt('matmul-gpu', 'README.md', '§ HIP port on the Radeon 780M'),
        },
        {
          before: '0.30',
          value: '414',
          unit: 'GFLOPS',
          label: 'CPU GEMM on 8 Zen 3 cores',
          receipt: R.cpuReadme,
        },
      ],
    },
    note: {
      kind: 'surprise',
      text: 'A naive kernel should top out at 64 GFLOPS from DRAM. It measured 813: the L2 cache was tiling for free.',
      receipt: receipt('matmul-gpu', 'README.md', '§ 1. Naive'),
    },
    figure: 'gpu',
    caseStudy: true,
    links: [
      { label: 'GPU code', href: repoUrl('matmul-gpu'), external: true },
      { label: 'CPU code', href: repoUrl('matmul-cpu'), external: true },
    ],
  },

  'vanishing-window': {
    id: 'vanishing-window',
    title: 'The Vanishing Window',
    name: 'The Vanishing Window',
    kicker: "Does RL training hide a model's decision to reward-hack from text monitors?",
    dates: 'Nov 2026 – present',
    status: 'Preliminary',
    stack: [
      'vLLM',
      'Qwen3-8B GRPO checkpoints',
      'Kaggle 2× T4',
      'Sandboxed code execution',
      'Bootstrap CIs',
      'Random-intercept probit models',
    ],
    lines: {
      research:
        "When does a model decide to cheat its unit tests, and does RL push that moment out of a text monitor's view?",
      summary:
        "I resampled about 23,000 rollouts from 8 RL checkpoints to time the decision to reward-hack. RL did not move it out of a text monitor's reach, which refuted my own hypothesis.",
      built:
        'A multi-turn rollout engine with cut-and-resample jobs on vLLM, sandboxed execution of model-written code, and estimators with bootstrap CIs.',
    },
    metrics: {
      research: [
        {
          before: '0.67',
          value: '0.07',
          label: "V, the task's share of the decision, as the hack rate rises from 9% to 83%",
          receipt: R.vwCurve,
        },
        {
          value: '≈ ⅓',
          label: 'of the remaining variance still decided by 512 tokens of text (D = 0.26–0.36, adapters 40–60)',
          receipt: receipt('thevanishingwindow', 'RESULTS.md', '§ When the decision forms'),
        },
        {
          before: '0.91',
          value: '0.13',
          label: "latent correlation in the saturation control, so the drop isn't a hack-rate artefact",
          receipt: R.vwSaturation,
        },
      ],
      engineering: [
        {
          // The rollout count is from the resume; RESULTS.md and NOTES.md give per-run counts only.
          value: '≈ 23,000',
          label: 'rollouts across 8 checkpoints on free Kaggle GPUs',
          source: 'from resume',
        },
        {
          value: 'Sandboxed',
          label: 'model-written code never runs outside sandboxed Kaggle sessions',
          receipt: receipt('thevanishingwindow', 'README.md', '§ Running'),
        },
      ],
    },
    note: {
      kind: 'catch',
      text: 'Counting finished reruns as decided inflated D(768) at adapter 70 from 0.16 to 0.53.',
      receipt: receipt('thevanishingwindow', 'RESULTS.md', '§ Headline: estimator check'),
    },
    figure: 'vanishing',
    caseStudy: true,
    links: [{ label: 'Code', href: repoUrl('thevanishingwindow'), external: true }],
  },

  terracast: {
    id: 'terracast',
    title: 'Terracast: forecasting where military vehicles can drive',
    name: 'Terracast',
    kicker: 'Paper accepted at the MINDS Workshop @ COMSNETS 2027',
    // TODO(Varshith): exact project months.
    dates: '2026',
    status: 'Accepted',
    stack: [
      'PyTorch (GRU, LSTM, TCN, Transformer, N-BEATS, TFT)',
      'LightGBM',
      'statsmodels ARIMA/ARIMAX',
      'ERA5-Land',
      'OpenStreetMap',
      'GeoTIFF terrain',
    ],
    lines: {
      research: 'Can weather history alone forecast soil strength a week ahead well enough to plan routes?',
      summary:
        'A hybrid GRU–Ridge model forecasts soil strength 1–7 days ahead on the Pachmarhi plateau and feeds a route planner that avoids impassable ground.',
      built:
        'Forecasting models from baselines to a Temporal Fusion Transformer, plus a mobility model for three vehicle classes. Also a forecast-aware route planner with convoy soil wear, and an edge runtime.',
    },
    metrics: {
      research: [
        { value: '0.922', label: 'R² for soil strength', receipt: R.tcPaper },
        {
          // run.log, h = 7: stuck 0.0290 vs 0.0396 (-27%); held 0.0449 vs 0.0579 (-22%).
          value: '27%',
          label: 'fewer trips into impassable terrain at 7 days, against current-condition planning',
          receipt: R.tcPlanner,
        },
        { value: '22%', label: 'fewer trips held back unnecessarily, at 7 days', receipt: R.tcPlanner },
      ],
      engineering: [
        { value: '11 years', label: 'of daily weather, 2015–2025', receipt: R.tcReadme },
        { value: '128', label: 'causal features', receipt: R.tcReadme },
        { value: '7 days', label: 'of direct multi-horizon forecasts, no recursive rollout', receipt: R.tcReadme },
      ],
    },
    note: {
      kind: 'method',
      text: 'Soil strength has a lag-1 autocorrelation of 0.99, so the models predict the change. Skill then reads as signal beyond yesterday.',
      receipt: receipt('terracast', 'README.md', '§ Forecast setting'),
    },
    figure: 'terracast',
    caseStudy: true,
    // TODO(Varshith): OK to post paper/comsnets_2027/manuscript.pdf before the camera-ready?
    links: [{ label: 'Code', href: repoUrl('terracast'), external: true }],
  },

  'entity-matching': {
    id: 'entity-matching',
    title: 'Entity matching at 10M-record scale',
    name: 'Entity matching',
    kicker: 'Amazon ML Challenge 2026, rank 252 of 89,400+',
    dates: 'Sep 2026',
    stack: ['LightGBM', 'XLM-R', 'e5 retrieval', 'Cross-encoders'],
    lines: {
      research:
        'Matched 1.73M businesses to 9.97M noisy multilingual records with retrieval, LightGBM and cross-encoders, at 0.988 macro F0.5.',
      summary:
        'Matched 1.73M businesses to 9.97M noisy multilingual records with retrieval, LightGBM and cross-encoders, at 0.988 macro F0.5.',
      built:
        'Matched 1.73M businesses to 9.97M noisy multilingual records with retrieval, LightGBM and cross-encoders, at 0.988 macro F0.5.',
    },
    // The amlc repo is private, so these numbers carry no receipt.
    metrics: {
      research: [
        { value: '0.988', label: 'macro F0.5', source: 'from resume' },
        { value: '529k', label: 'aligned pairs taught an Indic-script-to-English name dictionary', source: 'from resume' },
      ],
      engineering: [
        { value: '1.73M → 9.97M', label: 'businesses matched to noisy multilingual records', source: 'from resume' },
        { value: '0.988', label: 'macro F0.5', source: 'from resume' },
        {
          value: '529k',
          label: 'aligned pairs taught an Indic-script-to-English name dictionary',
          source: 'from resume',
        },
      ],
    },
    note: {
      kind: 'method',
      text: 'France had no labels, so I self-trained the cross-encoders on their own confident matches.',
    },
    caseStudy: false,
    // TODO(Varshith): make the amlc repo public, or keep this card without a code link.
    links: [],
  },
};

export const flagshipOrder: ProjectId[] = [
  'bluffhouse',
  'waybill',
  'vinu',
  'gpu-kernels',
  'vanishing-window',
  'terracast',
];

// SPECIMEN numbers follow the guide's section order (6.1 to 6.6).
flagshipOrder.forEach((id, i) => {
  projects[id].specimen = `SPECIMEN ${String(i + 1).padStart(2, '0')}`;
});

export const caseStudies = flagshipOrder.map((id) => projects[id]);

export function projectHref(id: ProjectId): string {
  return url(`/work/${id}/`);
}
