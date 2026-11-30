import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './helpers.mjs';

test('the build passes with fetch, net, tls and dns.lookup blocked', () => {
  // Inside the repo: tmp is another device and astro renames across it. Telemetry is a tool network call, switched off here and in npm run build.
  const out = join(ROOT, '.work/nonet-dist');
  try {
    const r = spawnSync('npx', ['astro', 'build', '--outDir', out], {
      cwd: ROOT, encoding: 'utf8',
      env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1', NODE_OPTIONS: '--import ./tests/no-net.mjs' },
    });
    assert.equal(r.status, 0, `build failed under no-net:\n${r.stdout}\n${r.stderr}`);
  } finally { rmSync(out, { recursive: true, force: true }); }
});
