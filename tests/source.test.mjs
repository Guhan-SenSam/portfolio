import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { ROOT, walk } from './helpers.mjs';

test('no client: directive in any .astro file', () => {
  const bad = walk(join(ROOT, 'src')).filter((f) => f.endsWith('.astro')).filter((f) => /\sclient:[a-z]+/.test(readFileSync(f, 'utf8')));
  assert.deepEqual(bad.map((f) => relative(ROOT, f)), [], 'client:* directive found');
});
