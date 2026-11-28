// Entry point for the Black Friday Deal Finder (Node 22+, standard library only).
// The site itself is the static app/ folder beside this file. This program hands the entry in:
// it copies app/ and screenshots/ to the output directory (/output in the grader, or
// $MAKEFUN_OUTPUT_DIR locally) and writes dossier.json there with the vendored make.fun library.
// vendor/makefun-frontend.ts is left exactly as shipped — the scorer compares dossier.json
// byte for byte against its own copy.
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outDir, { recursive: true });
cpSync(join(here, "app"), join(outDir, "app"), { recursive: true });
mkdirSync(join(outDir, "screenshots"), { recursive: true });
const shotsDir = join(here, "screenshots");
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(outDir, "screenshots"), { recursive: true });
}

// Caps mirror the scorer's gate: at most 4 screenshots of 256 KiB each, app/ at most 993
// files/directories and 16 MiB, dossier text capped at 163840 bytes.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outDir, "dossier.json"), dossier);
console.log(`dossier.json written to ${join(outDir, "dossier.json")}`);
