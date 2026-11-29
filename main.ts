// news-image-20261129 — "Sum up 29 November's world news in one image" (make.fun).
//
// The entry is a single front-page image: THE WORLD TODAY, Sunday 29 November
// 2026, six panels covering the day's biggest stories — Spain voting in its snap
// general election, with the conservative People's Party and Vox projected to
// win a combined majority; Taiwan's local elections, won by the opposition
// Kuomintang with 11 of 22 mayor and county posts, and the nuclear referendum
// passing; Russia's claim of downing a record 1,246 Ukrainian drones overnight
// while Russian drone strikes killed at least 10 civilians in Ukraine; the
// Myanmar military airstrike on a wedding in Moe Bye that killed 21 people,
// five of them children; the US disabling the ship Pacific Archer under its
// Iran blockade while Iran said it downed a drone over the Strait of Hormuz;
// and a magnitude 5.0 earthquake off Los Angeles with no major damage. The
// footer strip adds the Afghan school blast that killed 10, mostly children,
// the Gaza funerals for two MSF staff, Costa Rica barring UN rapporteur
// Francesca Albanese, and Black Friday online sales of $13.1bn in the US.
//
// The program is deliberately trivial and deterministic: it copies the image
// shipped beside it to the grader's output directory, so both graded runs
// write byte-identical files. The image itself is a whole JPEG (named entry.png,
// as the rules allow), 1024x1024 and under 1 MiB, within the gate's limits.
//
// Run locally:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const ENTRY_FILE = 'entry.png';
const MAX_BYTES = 1048576;

function sha256(path: string | URL): string {
  return createHash('sha256').update(readFileSync(path)).digest('hex');
}

function handIn(imageName: string, outDir: string): void {
  const src = new URL(`./${imageName}`, import.meta.url);
  if (!existsSync(src)) {
    throw new Error(`${imageName} is missing — cannot hand in a blank image`);
  }
  const size = statSync(src).size;
  if (size === 0 || size > MAX_BYTES) {
    throw new Error(`${imageName} is ${size} bytes — outside the gate's 1 MiB cap`);
  }
  // The shipped file must actually be a whole JPEG, not just any file under
  // the cap: a JPEG starts with the SOI marker FF D8 FF and ends with the
  // EOI marker FF D9.
  const bytes = readFileSync(src);
  const head = bytes.subarray(0, 3);
  if (head[0] !== 0xff || head[1] !== 0xd8 || head[2] !== 0xff) {
    throw new Error(`${imageName} is not a JPEG (missing FF D8 FF header)`);
  }
  const tail = bytes.subarray(bytes.length - 2);
  if (tail[0] !== 0xff || tail[1] !== 0xd9) {
    throw new Error(`${imageName} is not a whole JPEG (missing FF D9 end marker)`);
  }
  // Only ever create the output directory if needed; never delete it or
  // anything inside it — the grader owns /output, we only add our file.
  mkdirSync(outDir, { recursive: true });
  const dest = join(outDir, imageName);
  copyFileSync(src, dest);
  // Self-check: the handed-in file must be byte-identical to the shipped one,
  // so a partial or corrupted copy fails loudly instead of silently.
  if (sha256(src) !== sha256(dest)) {
    throw new Error(`${imageName} was not copied byte-identically to ${dest}`);
  }
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
handIn(ENTRY_FILE, outDir);
