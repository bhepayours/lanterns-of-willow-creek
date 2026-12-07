// The Lanterns of Willow Creek — make.fun "best point-and-click game" entrypoint.
//
// The game itself lives in game/: a point-and-click adventure that runs offline in a
// desktop browser, plain static files, no libraries and no network requests. You play
// Mira, the keeper of the lanterns in Willow Creek, bringing the light back to a
// village gone dark: 8 rooms to explore, 4 NPCs to meet, 15 items to find and
// combine, 6 quests to finish, 4 world events that change the village, and 8+
// interactions along the way. Screenshots live in screenshots/ (the first by name is
// the cover), and game/src/shots.js is the script that takes them.
//
// What this file does: it stages the entry for the judge. It copies game/ and
// screenshots/ from next to this file into the output directory — /output inside the
// grader's container, or MAKEFUN_OUTPUT_DIR when you run it locally — and writes
// output/dossier.json there with the vendored make.fun library. If the library
// refuses the entry, this file prints every refusal it can find and exits 1 instead
// of writing a dossier.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  buildDossier,
  type DossierCaps,
} from './vendor/makefun-game.ts';

// The scorer's caps for this bounty (reference/gate.json). Only text_max_bytes
// changes the dossier's bytes; the other limits exist so a local run refuses
// anything the scorer would refuse: at most 4 screenshots of 256 KiB each, at most
// 993 files totalling 48 MiB under game/, and no path under game/ longer than 1000
// bytes. game/ also counts against /output's own 1000-entry cap, next to
// screenshots/ and dossier.json itself.
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const SOURCE_DIR = fileURLToPath(new URL('.', import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const fmt = (n: number): string => n.toLocaleString('en-US');

main();

function main(): void {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  stageEntryFiles();
  warnAboutLanternsInputs();
  try {
    writeFileSync(join(OUTPUT_DIR, 'dossier.json'), buildDossier(OUTPUT_DIR, CAPS));
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    // buildDossier stops at the first refusal it meets; print every refusal we can
    // find, each with the path and the cap it breaks, then exit 1. The grader keeps
    // a run's output, so a local run is where you read this before you submit.
    console.error(describeRefusals(OUTPUT_DIR, CAPS, err));
    process.exitCode = 1;
  }
}

// Copy the whole entry — the game and its screenshots — into the output directory.
function stageEntryFiles(): void {
  cpSync(join(SOURCE_DIR, 'game'), join(OUTPUT_DIR, 'game'), { recursive: true });
  mkdirSync(join(OUTPUT_DIR, 'screenshots'), { recursive: true });
  const shots = join(SOURCE_DIR, 'screenshots');
  if (existsSync(shots)) cpSync(shots, join(OUTPUT_DIR, 'screenshots'), { recursive: true });
}

// Light checks specific to this game: Mira needs her village and her screenshots.
// These only warn. buildDossier is the authority on what is refused, so a warning
// here never changes whether the entry is accepted.
function warnAboutLanternsInputs(): void {
  if (!existsSync(join(OUTPUT_DIR, 'game', 'index.html'))) {
    console.error('lanterns: game/index.html is missing — Mira has no village to walk into; buildDossier will refuse this entry.');
  }
  const shotsDir = join(OUTPUT_DIR, 'screenshots');
  let shots: string[];
  try {
    shots = readdirSync(shotsDir).filter((name) => !name.startsWith('.'));
  } catch {
    console.error('lanterns: screenshots/ cannot be read — the judge needs at least one screenshot.');
    return;
  }
  if (shots.length === 0) {
    console.error('lanterns: screenshots/ is empty — add the title, play, dialog and ending shots.');
  }
}

// ---- refusal reporting ----

// Every refusal buildDossier would make of `dir` under `caps`, one line each.
// buildDossier itself stops at the first, so this walks the same ground and lists
// them all: a cap ("dossier cap:") with the path over it and what was measured, or
// another rule a file breaks ("dossier:"). It reads only directory listings and
// each screenshot's first bytes.
function findRefusals(dir: string, caps: DossierCaps): string[] {
  return [...scanGameTree(dir, caps), ...scanScreenshots(dir, caps)];
}

function scanGameTree(dir: string, caps: DossierCaps): string[] {
  const problems: string[] = [];
  const gameDir = join(dir, 'game');
  const maxFiles = caps.game_max_files ?? Infinity;
  const maxBytes = caps.game_max_bytes ?? Infinity;
  const maxPathBytes = caps.game_path_max_bytes ?? GAME_PATH_MAX_BYTES;

  let rootStat;
  try {
    rootStat = lstatSync(gameDir);
  } catch {
    rootStat = undefined;
  }
  if (!rootStat?.isDirectory()) {
    problems.push('dossier: game/ is missing or not a directory (it is a directory of static files, with index.html at its root)');
    return problems;
  }

  const files: { rel: string; bytes: number }[] = [];
  const directories: string[] = [];
  const overlong: string[] = [];
  const perTopLevel = new Map<string, number>();
  let entries = 0;

  // Walk the tree the way buildDossier walks it: every file, directory and link
  // is an entry, and the files' sizes are summed.
  const walk = (rel: string): void => {
    const abs = rel === '' ? gameDir : join(gameDir, rel);
    const shown = rel === '' ? 'game/' : `game/${rel}/`;
    let listing;
    try {
      listing = readdirSync(abs, { withFileTypes: true });
    } catch {
      problems.push(`dossier: ${shown} cannot be read`);
      return;
    }
    for (const entry of listing) {
      const relPath = rel === '' ? entry.name : `${rel}/${entry.name}`;
      const pathBytes = Buffer.byteLength(relPath);
      if (pathBytes > maxPathBytes) {
        overlong.push(`dossier cap: game/${relPath} is a path of ${fmt(pathBytes)} bytes (max ${fmt(maxPathBytes)})`);
      }
      entries++;
      if (rel !== '') perTopLevel.set(relPath.split('/')[0]!, (perTopLevel.get(relPath.split('/')[0]!) ?? 0) + 1);
      const stat = lstatSync(join(gameDir, relPath));
      if (stat.isDirectory()) {
        directories.push(relPath);
        walk(relPath);
      } else if (stat.isFile()) {
        files.push({ rel: relPath, bytes: stat.size });
      } else {
        problems.push(`dossier: game/${relPath} is a symbolic link or special file (game/ holds plain files and directories only)`);
      }
    }
  };
  walk('');

  problems.push(...overlong.slice(0, 5));
  if (overlong.length > 5) {
    problems.push(`dossier cap: ... and ${fmt(overlong.length - 5)} more paths under game/ over ${fmt(maxPathBytes)} bytes`);
  }
  if (entries > maxFiles) {
    // Where a count over the cap comes from: the three fullest top-level folders.
    const fullest = [...perTopLevel.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([top, count]) => `game/${top}/ (${fmt(count)})`);
    problems.push(
      `dossier cap: game/ has ${fmt(entries)} files and directories (max ${fmt(maxFiles)})${fullest.length > 0 ? `; the most in ${fullest.join(', ')}` : ''}`,
    );
  }
  const totalBytes = files.reduce((sum, f) => sum + f.bytes, 0);
  if (totalBytes > maxBytes) {
    const largest = [...files]
      .sort((a, b) => b.bytes - a.bytes)
      .slice(0, 3)
      .map((f) => `game/${f.rel} (${fmt(f.bytes)} bytes)`);
    problems.push(`dossier cap: game/'s files come to ${fmt(totalBytes)} bytes (max ${fmt(maxBytes)}); the largest: ${largest.join(', ')}`);
  }
  const index = files.find((f) => f.rel === 'index.html');
  if (directories.includes('index.html')) {
    problems.push('dossier: game/index.html is a directory, not the page');
  } else if (index === undefined) {
    problems.push("dossier: game/index.html is missing (the page a browser opens, at game/'s root)");
  } else if (index.bytes > INDEX_HTML_MAX_BYTES) {
    problems.push(`dossier cap: game/index.html is ${fmt(index.bytes)} bytes (max ${fmt(INDEX_HTML_MAX_BYTES)})`);
  }
  return problems;
}

function scanScreenshots(dir: string, caps: DossierCaps): string[] {
  const problems: string[] = [];
  const shotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);

  let rootStat;
  try {
    rootStat = lstatSync(shotsDir);
  } catch {
    rootStat = undefined;
  }
  if (!rootStat?.isDirectory()) {
    problems.push('dossier: screenshots/ is missing or not a directory (it holds your PNG or JPEG screenshots, the first by name the cover)');
    return problems;
  }

  // screenshots/ as buildDossier reads it: its plain files whose names do not
  // start with '.', in name order.
  let names: string[];
  try {
    names = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
  } catch {
    problems.push('dossier: screenshots/ cannot be read');
    return problems;
  }
  if (names.length === 0) problems.push('dossier: screenshots/ holds no image (the first by name is the cover)');
  if (names.length > maxShots) {
    problems.push(`dossier cap: screenshots/ has ${fmt(names.length)} files (max ${fmt(maxShots)}): ${names.join(', ')}`);
  }
  const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  for (const name of names) {
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
      problems.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
    }
    const shotPath = join(shotsDir, name);
    const bytes = lstatSync(shotPath).size;
    if (bytes > maxShotBytes) {
      problems.push(`dossier cap: screenshots/${name} is ${fmt(bytes)} bytes (max ${fmt(maxShotBytes)})`);
    }
    const head = readFileSync(shotPath).subarray(0, 8);
    const isPng = head.equals(pngMagic);
    const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
    if (!isPng && !isJpeg) {
      problems.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG (screenshots/ holds only the images: keep a file such as shots.json beside it)`);
    }
  }
  return problems;
}

// What main.ts prints on stderr when buildDossier refuses: every refusal
// findRefusals finds, then buildDossier's own words.
function describeRefusals(dir: string, caps: DossierCaps, err: Error): string {
  let found: string[] = [];
  try {
    found = findRefusals(dir, caps);
  } catch {
    // A file that went away mid-scan: buildDossier's own words below still name what it refused.
  }
  if (found.length === 0) return `main.ts: no dossier.json written: ${err.message}`;
  const noun = found.length === 1 ? '1 reason' : `${found.length} reasons`;
  return [
    `main.ts: no dossier.json written: buildDossier refuses this entry (${noun}):`,
    ...found.map((line) => `  ${line}`),
    `(buildDossier stopped at the first it met: ${err.message})`,
  ].join('\n');
}
