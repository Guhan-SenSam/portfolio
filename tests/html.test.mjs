import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { builtPages, walk, scan, idsOf, classes, DIST } from './helpers.mjs';

const pages = builtPages();
const byUrl = new Map(pages.map((p) => [p.rel === 'index.html' ? '/' : '/' + p.rel.replace(/\.html$/, ''), p]));

function resolveTarget(raw, fromUrl) {
  if (/^(mailto:|tel:|data:|javascript:)/i.test(raw)) return null;
  if (/^(https?:)?\/\//i.test(raw)) return null;
  const u = new URL(raw, 'http://local' + fromUrl);
  return { path: decodeURIComponent(u.pathname), hash: decodeURIComponent(u.hash.slice(1)) };
}

test('no .hl element contains another .hl', () => {
  const bad = [];
  for (const p of pages) scan(p.html, { open: (el, stack) => { if (classes(el).includes('hl') && stack.some((s) => classes(s).includes('hl'))) bad.push(`${p.rel}: nested .hl`); } });
  assert.deepEqual(bad, []);
});

test('every internal href, src and link href resolves to a built file or an id on that page', () => {
  const bad = [];
  for (const p of pages) {
    const from = p.rel === 'index.html' ? '/' : '/' + p.rel.replace(/\.html$/, '');
    scan(p.html, {
      open: (el) => {
        const attr = el.tag === 'a' || el.tag === 'link' || el.tag === 'area' ? 'href' : ['img', 'script', 'source', 'iframe', 'video', 'audio', 'track'].includes(el.tag) ? 'src' : null;
        const raw = attr && el.attrs[attr];
        if (!raw) return;
        if (el.tag === 'link' && el.attrs.rel === 'canonical') return;
        const t = resolveTarget(raw, from);
        if (!t) return;
        const norm = posix.normalize(t.path);
        let page = byUrl.get(norm.length > 1 ? norm.replace(/\/$/, '') : norm);
        const fileOk = existsSync(join(DIST, norm)) && !norm.endsWith('/');
        if (!page && !fileOk) { bad.push(`${p.rel}: <${el.tag} ${attr}="${raw}"> resolves to nothing`); return; }
        if (t.hash) {
          if (!page) { bad.push(`${p.rel}: ${raw} has a fragment on a non-page`); return; }
          if (!idsOf(page.html).has(t.hash)) bad.push(`${p.rel}: ${raw} → no id "${t.hash}" on ${norm}`);
        }
      },
    });
  }
  assert.deepEqual(bad, []);
});

test('no [PENDING text outside section#research', () => {
  const bad = [];
  for (const p of pages) {
    scan(p.html, { text: (t, stack) => { if (t.includes('[PENDING') && !stack.some((s) => s.tag === 'section' && s.attrs.id === 'research')) bad.push(`${p.rel}: ${t.trim().slice(0, 60)}`); } });
  }
  assert.deepEqual(bad, []);
});

test('no absolute http(s) URL in src, url() or <link> other than canonical', () => {
  const bad = [];
  const abs = /^(https?:)?\/\//i;
  for (const p of pages) {
    scan(p.html, {
      open: (el) => {
        if (el.attrs.src && abs.test(el.attrs.src)) bad.push(`${p.rel}: <${el.tag} src="${el.attrs.src}">`);
        if (el.attrs.srcset && /(^|[\s,])(https?:)?\/\//i.test(el.attrs.srcset)) bad.push(`${p.rel}: <${el.tag} srcset>`);
        if (el.tag === 'link' && el.attrs.rel !== 'canonical' && abs.test(el.attrs.href ?? '')) bad.push(`${p.rel}: <link rel="${el.attrs.rel}" href="${el.attrs.href}">`);
        if (el.attrs.style && /url\(\s*["']?(https?:)?\/\//i.test(el.attrs.style)) bad.push(`${p.rel}: style url() on <${el.tag}>`);
      },
    });
    for (const m of p.html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)) if (/url\(\s*["']?(https?:)?\/\//i.test(m[1])) bad.push(`${p.rel}: <style> url()`);
  }
  assert.deepEqual(bad, []);
});

test('no external url() or @import in built CSS', () => {
  const bad = [];
  for (const f of walk(DIST).filter((f) => f.endsWith('.css'))) {
    const css = readFileSync(f, 'utf8').replace(/url\(\s*(["']?)data:[\s\S]*?\1\s*\)/g, '');
    for (const m of css.matchAll(/url\(\s*["']?\s*((?:https?:)?\/\/[^"')\s]*)/gi)) bad.push(`${f.slice(DIST.length + 1)}: url(${m[1]})`);
    if (/@import\b/i.test(css)) bad.push(`${f.slice(DIST.length + 1)}: @import`);
  }
  assert.deepEqual(bad, []);
});

test('no Astro island in built HTML', () => {
  const bad = pages.filter((p) => p.html.includes('<astro-island')).map((p) => p.rel);
  assert.deepEqual(bad, [], 'astro-island found: a client:* directive slipped in');
});
