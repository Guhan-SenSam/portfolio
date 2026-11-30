import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './helpers.mjs';

const { tinkering } = await import('../src/data/tinkering.ts');
const { shipped } = await import('../src/data/shipped.ts');
const SLUG = /^[a-z0-9-]+$/;

test('slugs are kebab-case and unique across tinkering and shipped', () => {
  const all = [...tinkering, ...shipped].map((p) => p.slug);
  for (const s of all) assert.match(s, SLUG, `slug "${s}"`);
  const dup = all.filter((s, i) => all.indexOf(s) !== i);
  assert.deepEqual(dup, [], `duplicate slugs: ${dup}`);
});

test('every write-up Markdown file is named for exactly one slug and has line and year', () => {
  const dir = join(ROOT, 'src/content/projects');
  if (!existsSync(dir)) return;
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.md'))) {
    const slug = f.slice(0, -3);
    const t = tinkering.filter((p) => p.slug === slug);
    const s = shipped.filter((p) => p.slug === slug);
    assert.equal(t.length + s.length, 1, `${f}: slug "${slug}" must be in exactly one of tinkering/shipped (found ${t.length + s.length})`);
    const entry = t[0] ?? s[0];
    assert.ok(entry.line, `${slug}: missing line`);
    assert.ok(entry.year, `${slug}: missing year`);
  }
});

test('every figure SVG has a parts file with the same data-p ids', () => {
  const dir = join(ROOT, 'tools/figures/svg');
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.svg'))) {
    const name = f.slice(0, -4);
    const partsFile = join(ROOT, 'src/data/parts', `${name}.json`);
    assert.ok(existsSync(partsFile), `${name}: src/data/parts/${name}.json is missing`);
    const svg = new Set([...readFileSync(join(dir, f), 'utf8').matchAll(/\bdata-p="([^"]+)"/g)].map((m) => m[1]));
    const parts = JSON.parse(readFileSync(partsFile, 'utf8'));
    const ids = new Set((Array.isArray(parts) ? parts : parts.parts ?? Object.values(parts)).map((p) => String(p.id)));
    assert.deepEqual([...svg].sort(), [...ids].sort(), `${name}: SVG data-p ids differ from parts file ids`);
    const groups = new Set([...readFileSync(join(dir, f), 'utf8').matchAll(/<g class="pt" data-p="([^"]+)"/g)].map((m) => m[1]));
    assert.deepEqual([...ids].filter((id) => !groups.has(id)), [], `${name}: parts without a <g class="pt" data-p> group`);
  }
});
