import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { ROOT } from './helpers.mjs';

test('no-net.mjs blocks fetch, net.connect, tls.connect and dns.lookup', () => {
  const code = `
    const net = await import('node:net'), tls = await import('node:tls'), dns = await import('node:dns');
    const r = [];
    for (const [n, f] of [['fetch', () => fetch('http://127.0.0.1:9')], ['net.connect', () => net.default.connect(9, '127.0.0.1')],
      ['net.createConnection', () => net.default.createConnection(9)], ['tls.connect', () => tls.default.connect(9)], ['dns.lookup', () => dns.default.lookup('x', () => {})]]) {
      try { await f(); r.push(n + ':open'); } catch (e) { r.push(/no-net/.test(e.message) ? n + ':blocked' : n + ':other'); }
    }
    console.log(r.join(' '));`;
  const r = spawnSync('node', ['--import', './tests/no-net.mjs', '--input-type=module', '-e', code], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(r.stdout.trim(), 'fetch:blocked net.connect:blocked net.createConnection:blocked tls.connect:blocked dns.lookup:blocked', r.stderr);
});
