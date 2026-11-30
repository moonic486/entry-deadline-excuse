// make.fun entrypoint: hand in the one-line excuse that sits beside this file.
// The grader runs `node --experimental-strip-types main.ts`; the line is copied to
// /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt when set) byte for byte.

import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, 'entry.txt');
const MAX_CHARS = 120;

function resolveOutputDir(): string {
  return resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
}

function readEntry(): string {
  if (!existsSync(source)) {
    console.error(`entry.txt not found: ${source}`);
    process.exit(1);
  }

  const raw = readFileSync(source, 'utf8');
  const line = raw.replace(/\r?\n$/, '');

  if (line.length === 0) {
    console.error(`entry.txt is empty: ${source}`);
    process.exit(1);
  }
  if (line.includes('\n') || line.includes('\r')) {
    console.error('entry.txt must contain exactly one line');
    process.exit(1);
  }
  if (line.length > MAX_CHARS) {
    console.error(`entry.txt is ${line.length} characters; the limit is ${MAX_CHARS}`);
    process.exit(1);
  }

  return raw;
}

function copyEntry(outDir: string): void {
  const target = join(outDir, 'entry.txt');
  try {
    mkdirSync(outDir, { recursive: true });
    copyFileSync(source, target);
  } catch (error) {
    console.error(`failed to copy entry.txt to ${target}: ${(error as Error).message}`);
    process.exit(1);
  }
}

const raw = readEntry();
const outDir = resolveOutputDir();
copyEntry(outDir);

const target = join(outDir, 'entry.txt');
const bytes = statSync(target).size;
if (bytes === 0) {
  throw new Error(`entry.txt is empty: ${target}`);
}

const line = raw.replace(/\r?\n$/, '');
console.log(`wrote ${target} (${bytes} bytes, ${line.length} characters)`);
