// FLOODMARK dossier builder. Copies the playable game and its screenshots
// into the output directory and writes the dossier the judge reads.
// The output directory itself is never deleted — in the grader it is a
// mount point, and removing it fails; we create it and write into it.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoDir = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// Fail loudly rather than hand in a dossier with missing pieces: the judge
// reads the screenshots and the playable game, so both must be present.
for (const required of ['game/index.html', 'screenshots/1-cover.jpg',
  'screenshots/2-proofs.jpg', 'screenshots/3-map.jpg', 'screenshots/4-ledger.jpg']) {
  if (!existsSync(join(repoDir, required))) {
    throw new Error('floodmark: missing deliverable ' + required);
  }
}

mkdirSync(outDir, { recursive: true });
cpSync(join(repoDir, 'game'), join(outDir, 'game'), { recursive: true });
cpSync(join(repoDir, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(repoDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log('floodmark: game + screenshots copied to ' + outDir);
console.log('floodmark: dossier.json is ' + dossier.length + ' bytes');
