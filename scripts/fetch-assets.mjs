// Pull figures, paper PDFs and the Bluffhouse replay from the public repos.
// Run once (npm run fetch:assets) and commit the results, so the build never
// depends on GitHub. Pass --force to download files that already exist.
// The bluffhouse and terracast PDFs carry no title or author in their repos;
// both were added to the copies here, so --force would lose them.
import { mkdir, writeFile, access } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const RAW = 'https://raw.githubusercontent.com/Varshith-06';
const force = process.argv.includes('--force');

/** [repo, path in repo, destination relative to the project root] */
const ASSETS = [
  ['bluffhouse', 'demos/replay-theater.png', 'src/assets/bluffhouse/replay-theater.png'],
  ['bluffhouse', 'demos/mode6-full-manipulation.html', 'public/demos/bluffhouse-replay.html'],
  ['bluffhouse', 'paper/main.pdf', 'public/papers/bluffhouse.pdf'],
  [
    'Waybill',
    'Crash_Testing_LLM_Agent_Recovery__Repeated_Calls__Wrong_Replies_and_the_Waybill_Runtime.pdf',
    'public/papers/waybill.pdf',
  ],
  ['terracast', 'paper/comsnets_2027/manuscript.pdf', 'public/papers/terracast.pdf'],
  ['Vinu', 'results/wer_vs_rtfx.png', 'src/assets/vinu/wer_vs_rtfx.png'],
  ['matmul-gpu', 'results/exp1_ladder.png', 'src/assets/gpu/exp1_ladder.png'],
  ['matmul-gpu', 'results/exp2_coalescing.png', 'src/assets/gpu/exp2_coalescing.png'],
  ['matmul-gpu', 'results/exp6_roofline.png', 'src/assets/gpu/exp6_roofline.png'],
  ['matmul-gpu', 'results/exp7_attention.png', 'src/assets/gpu/exp7_attention.png'],
  ['matmul-cpu', 'results/exp2_loop_orders.png', 'src/assets/gpu/exp2_loop_orders.png'],
  ['thevanishingwindow', 'results/e1_pilot.png', 'src/assets/vanishing/e1_pilot.png'],
  ['thevanishingwindow', 'results/e2_saturation.png', 'src/assets/vanishing/e2_saturation.png'],
  ['terracast', 'outputs/forecasting/figures/f2_leaderboard_h7.png', 'src/assets/terracast/f2_leaderboard_h7.png'],
];

const exists = (p) =>
  access(p).then(
    () => true,
    () => false,
  );

let fetched = 0;
let failed = 0;
for (const [repo, path, dest] of ASSETS) {
  const target = join(ROOT, dest);
  if (!force && (await exists(target))) {
    console.log(`skip   ${dest}`);
    continue;
  }
  const src = `${RAW}/${repo}/main/${path.split('/').map(encodeURIComponent).join('/')}`;
  const res = await fetch(src);
  if (!res.ok) {
    console.error(`FAIL   ${res.status} ${src}`);
    failed++;
    continue;
  }
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, Buffer.from(await res.arrayBuffer()));
  console.log(`fetch  ${dest}`);
  fetched++;
}
console.log(`${fetched} fetched, ${failed} failed`);
if (failed) process.exit(1);
