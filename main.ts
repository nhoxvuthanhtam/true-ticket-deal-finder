// True Ticket — the Black Friday honesty board (black-friday-deal-finder-01).
// The site is this directory's app/ folder: plain static files (ES modules,
// CSS, the deals as data in app/deals.js) that a browser opens at
// app/index.html and that load nothing over the network; each deal links out
// to its store. This program hands the entry in: it copies app/ and
// screenshots/ from beside this file to /output and writes /output/dossier.json
// with buildDossier from vendor/makefun-frontend.ts, which stays byte for byte
// the kit's copy — the scorer rebuilds the dossier with its own copy and
// compares. Serve the site locally with `node serve.ts`, then open
// http://localhost:8080. Outside the grader, MAKEFUN_OUTPUT_DIR stands in
// for /output:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files and directories in app/ or
// 16 MiB of app files: app/ counts beside /output's own 1000-entry cap, its screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);

// A maker's receipt, printed for the local check only (the grader compares
// /output's bytes, never this line): what was handed in, and how big it is.
import { statSync } from 'node:fs';
console.log(`True Ticket handed in: dossier.json ${statSync(join(out, 'dossier.json')).size} bytes, app/ and screenshots/ copied to ${out}`);
