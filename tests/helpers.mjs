import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const DIST = join(ROOT, 'dist');

export function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

export function builtPages() {
  const pages = walk(DIST).filter((f) => f.endsWith('.html'));
  if (!pages.length) throw new Error('dist/ has no HTML: run astro build before node --test');
  return pages.map((file) => ({ file, rel: file.slice(DIST.length + 1), html: readFileSync(file, 'utf8') }));
}

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const RAW = new Set(['script', 'style']);

// Tiny tokenizer over the built HTML: calls open(tag, attrs, stack) and close(tag).
export function scan(html, { open = () => {}, close = () => {}, text = () => {} } = {}) {
  const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w:-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>|([^<]+)/g;
  const stack = [];
  let m;
  while ((m = re.exec(html))) {
    if (m[4] !== undefined) { text(m[4], stack); continue; }
    if (!m[2]) continue;
    const tag = m[2].toLowerCase();
    if (m[1]) {
      const i = stack.map((s) => s.tag).lastIndexOf(tag);
      if (i >= 0) { const [el] = stack.splice(i); close(el); }
      continue;
    }
    const attrs = {};
    for (const a of m[3].matchAll(/([^\s=/"'>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) attrs[a[1].toLowerCase()] = a[2] ?? a[3] ?? a[4] ?? '';
    const el = { tag, attrs };
    open(el, stack);
    if (VOID.has(tag) || m[3].trim().endsWith('/')) continue;
    if (RAW.has(tag)) {
      const end = html.toLowerCase().indexOf(`</${tag}`, re.lastIndex);
      re.lastIndex = end < 0 ? html.length : end;
      continue;
    }
    stack.push(el);
  }
}

export function idsOf(html) {
  const ids = new Set();
  scan(html, { open: (el) => { if (el.attrs.id) ids.add(el.attrs.id); } });
  return ids;
}

export function classes(el) { return (el.attrs.class || '').split(/\s+/).filter(Boolean); }
