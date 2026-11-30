import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { ROOT } from './helpers.mjs';

test('build.py reproduces every committed SVG byte for byte and builds nothing uncommitted', () => {
  const out = mkdtempSync(join(tmpdir(), 'figs-'));
  try {
    const r = spawnSync('python3', ['tools/figures/build.py', '--out', out], { cwd: ROOT, encoding: 'utf8' });
    assert.equal(r.status, 0, `build.py failed:\n${r.stderr}`);
    const committed = join(ROOT, 'tools/figures/svg');
    const built = readdirSync(out).filter((n) => n.endsWith('.svg'));
    const have = readdirSync(committed).filter((n) => n.endsWith('.svg'));
    for (const n of built) assert.ok(have.includes(n), `${n} is built but not committed in tools/figures/svg/`);
    for (const n of have) {
      assert.ok(existsSync(join(out, n)), `${n} is committed but build.py does not build it`);
      assert.ok(readFileSync(join(out, n)).equals(readFileSync(join(committed, n))), `${n} is stale: run npm run figures -- ${n.slice(0, -4)}`);
    }
  } finally { rmSync(out, { recursive: true, force: true }); }
});
