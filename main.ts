// Petal & Pendulum — The Glasshouse Atlas (Node 22, standard library only).
// A spot-the-difference game of sixteen procedural glasshouse plates, 148
// differences and eight kinds of lie, in plain static files under game/:
// index.html plus ES modules, no library, no network request, no build step.
// This program hands the entry in: it copies game/ and screenshots/ from
// beside this file to /output and writes /output/dossier.json with the
// vendored make.fun library, exactly as the kit's starter does. The copy is
// deterministic — same repository, same bytes, every run.
//
// Serve it locally with any static server rooted at game/, then open the page.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: only text_max_bytes shapes the dossier bytes; the
// others refuse an entry the scorer would refuse, so a local run fails here
// first with a readable reason instead of at the gate.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  console.error(refusalHints(out));
  process.exitCode = 1;
}

/** Plain-language hints for the caps buildDossier enforces, so a refused
 * local run says what to fix: screenshot count and size, game file count,
 * total bytes, and the presence of game/index.html. */
function refusalHints(dir: string): string {
  return [
    'Check, in order:',
    `  - ${join(dir, 'game', 'index.html')} exists and is at most 1 MiB`,
    '  - game/ holds at most 993 files and directories and 48 MiB in all',
    '  - screenshots/ holds 3 or 4 PNG/JPEG files, each at most 256 KiB',
    '  - every path under game/ is at most 1000 UTF-8 bytes',
  ].join('\n');
}
