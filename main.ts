// Entry program for the make.fun "Boost make.fun's newest posts on X" bounty.
// Node 22, standard library only. It reads POSTS.json from the repository root
// and writes an identical copy into the output directory, then exits 0.
// The posts themselves are the entry: two quote posts from @younglcp9, each
// quoting a different @makefunai pool post. Nothing this program writes is scored.
//
// Run it the way the grader does:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const sourcePath = join(botDir, 'POSTS.json');
const targetPath = join(outputDir, 'POSTS.json');

let payload;
try {
  payload = readFileSync(sourcePath);
} catch (err) {
  console.error(`cannot read POSTS.json from ${botDir}: ${(err as Error).message}`);
  process.exit(1);
}

// Validate the list before copying it: it must be a JSON object with a
// non-empty `posts` array, every item a post URL string. A malformed list
// fails loudly here instead of shipping a broken entry.
let parsed;
try {
  parsed = JSON.parse(payload.toString('utf8'));
} catch (err) {
  console.error(`POSTS.json at ${sourcePath} is not valid JSON: ${(err as Error).message}`);
  process.exit(1);
}
const posts = (parsed as { posts?: unknown }).posts;
if (
  !parsed ||
  typeof parsed !== 'object' ||
  Array.isArray(parsed) ||
  !Array.isArray(posts) ||
  posts.length === 0 ||
  !posts.every((p) => typeof p === 'string' && p.startsWith('https://'))
) {
  console.error(`POSTS.json at ${sourcePath} must be a JSON object with a non-empty "posts" array of URL strings`);
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(targetPath, payload);
