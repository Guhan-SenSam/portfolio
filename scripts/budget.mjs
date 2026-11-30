// The only byte counter. Fails on: >150 KB gzip for the home page, any .js in dist/, inline script >3 KB.
import { readFileSync, readdirSync, statSync, existsSync, rmSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join, relative, extname } from 'node:path';

const DIST = 'dist';
const LIMIT = 150 * 1024;
const INLINE_LIMIT = 3 * 1024;
const fails = [];
const walk = (d) => readdirSync(d).flatMap((n) => {
  const p = join(d, n);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
if (!existsSync(join(DIST, 'index.html'))) { console.error('budget: dist/index.html missing; build first'); process.exit(1); }

const pages = walk(DIST).filter((f) => f.endsWith('.html'));
const htmlOf = new Map(pages.map((p) => [p, readFileSync(p, 'utf8')]));

// @astrojs/react emits a client.*.js that no page references.
const referencedNow = (f) => [...htmlOf.values()].some((h) => h.includes('/' + relative(DIST, f).split('\\').join('/')));
for (const f of walk(DIST).filter((f) => extname(f) === '.js')) {
  if (!referencedNow(f)) { rmSync(f); console.log(`pruned unreferenced ${f}`); }
}
for (const f of walk(DIST).filter((f) => extname(f) === '.js')) fails.push(`${f}: a .js file is referenced by a page`);
for (const [p, h] of htmlOf) if (/<script\b[^>]*\bsrc=/.test(h)) fails.push(`${p}: references a script file`);

const home = htmlOf.get(join(DIST, 'index.html'));
const gz = (b) => gzipSync(b, { level: 9 }).length;
const rows = [['index.html', gz(Buffer.from(home))]];
const refs = new Set();
const addUrl = (u) => {
  const clean = u.split(/[?#]/)[0];
  if (!clean.startsWith('/') || clean.endsWith('/me.webp')) return;
  refs.add(clean);
};
for (const m of home.matchAll(/<link\b[^>]*\bhref=["']([^"']+)["']/g)) if (/\.(css|woff2?|ttf|otf)$/.test(m[1].split(/[?#]/)[0])) addUrl(m[1]);
const queue = [...refs];
const done = new Set();
while (queue.length) {
  const u = queue.pop();
  if (done.has(u)) continue;
  done.add(u);
  const f = join(DIST, u);
  if (!existsSync(f)) { fails.push(`home references ${u} but it is not in dist/`); continue; }
  if (u.endsWith('.css')) {
    for (const m of readFileSync(f, 'utf8').replace(/url\(\s*(["']?)data:[\s\S]*?\1\s*\)/g, '').matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) {
      if (m[1].startsWith('data:') || /^(#|%23)/.test(m[1])) continue;
      const n = new URL(m[1], 'http://x' + u).pathname;
      if (n.endsWith('/me.webp')) continue;
      refs.add(n); queue.push(n);
    }
  }
}
for (const u of [...refs].sort()) if (existsSync(join(DIST, u))) rows.push([u, gz(readFileSync(join(DIST, u)))]);
const total = rows.reduce((s, r) => s + r[1], 0);
const inline = [...home.matchAll(/<script\b(?![^>]*\b(?:src|type=["']application\/ld\+json["'])\b)[^>]*>([\s\S]*?)<\/script>/g)];
const inlineBytes = inline.reduce((s, m) => s + Buffer.byteLength(m[1]), 0);

for (const [n, b] of rows) console.log(`${String(b).padStart(8)} B gzip  ${n}`);
console.log(`${String(total).padStart(8)} B gzip  TOTAL (limit ${LIMIT}); inline script ${inlineBytes} B raw (limit ${INLINE_LIMIT}; already inside index.html)`);
if (total > LIMIT) fails.push(`home page is ${total} B gzip, over the ${LIMIT} B budget`);
if (inlineBytes > INLINE_LIMIT) fails.push(`inline script is ${inlineBytes} B, over ${INLINE_LIMIT} B`);
if (fails.length) { console.error('budget FAILED:\n  ' + fails.join('\n  ')); process.exit(1); }
console.log('budget ok');
