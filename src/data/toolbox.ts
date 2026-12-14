import type { Link, ToolboxRow } from './types';
import { repoUrl } from './receipts';
import { url } from '../lib/url';

// Tools next to the projects where they were used: no logo cloud, no skill bars.

const P: Record<string, Link> = {
  vinu: { label: 'Vinu', href: url('/work/vinu/') },
  vw: { label: 'The Vanishing Window', href: url('/work/vanishing-window/') },
  reconsider: { label: 'reconsider', href: repoUrl('reconsider'), external: true },
  sintent: { label: 'sintent', href: repoUrl('sintent'), external: true },
  waybill: { label: 'Waybill', href: url('/work/waybill/') },
  terracast: { label: 'Terracast', href: url('/work/terracast/') },
  timeout: { label: 'Timeout', href: repoUrl('timeout'), external: true },
  britannia: { label: 'Britannia', href: url('/#experience') },
  entity: { label: 'Entity matching', href: url('/engineering/#entity-matching') },
  gpu: { label: 'GPU kernels', href: url('/work/gpu-kernels/') },
  bluffhouse: { label: 'Bluffhouse', href: url('/work/bluffhouse/') },
  evalpro: { label: 'EvalPro', href: repoUrl('evalpro'), external: true },
  cutoff: { label: 'The Cutoff', href: repoUrl('BE'), external: true },
};

export const toolbox: ToolboxRow[] = [
  { tools: 'Whisper, LoRA, CTranslate2, INT8 quantization, WER/CER', where: [P.vinu] },
  { tools: 'vLLM, Kaggle GPU jobs', where: [P.vw, P.reconsider] },
  { tools: 'llama.cpp, activation probes', where: [P.sintent] },
  { tools: 'MCP, durable execution, SQLite', where: [P.waybill] },
  { tools: 'PyTorch, Transformers', where: [P.vinu, P.terracast, P.timeout] },
  { tools: 'LightGBM, XGBoost, TFT, ARIMA', where: [P.britannia, P.terracast, P.entity] },
  { tools: 'XLM-R, e5, cross-encoders', where: [P.entity] },
  { tools: 'C++17, OpenCL, HIP, AVX2', where: [P.gpu] },
  { tools: 'FastAPI, Docker, AWS', where: [P.bluffhouse, P.evalpro, P.timeout] },
  { tools: 'Bootstrap CIs, pre-registration, duplicate designs', where: [P.vinu, P.sintent, P.bluffhouse, P.cutoff] },
];
