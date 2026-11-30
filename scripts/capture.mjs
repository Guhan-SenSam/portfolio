// Evidence run: builds, serves dist/ through wrangler dev, drives headless Chrome over raw CDP.
// Usage (under the lock): npm run capture -- --thread <t> --key <k> --pages /,/projects/sperax-walkpad [--reduced-png] 
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';

const HOST = process.env.HOST ?? '127.0.0.1';
const ALL_WIDTHS = [320, 360, 390, 1024, 1280, 1440];
const SHOTS = [{ w: 390, h: 844, dpr: 2 }, { w: 1024, h: 768, dpr: 1 }, { w: 1440, h: 900, dpr: 1 }];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : undefined; };
const thread = opt('thread'), key = opt('key'), pages = (opt('pages') ?? '/').split(',').map((s) => s.trim()).filter(Boolean);
const reducedPng = args.includes('--reduced-png');
const WIDTHS = opt('widths') ? opt('widths').split(',').map(Number) : ALL_WIDTHS;
const noShots = args.includes('--no-shots');
if (!thread || !key) { console.error('usage: npm run capture -- --thread <t> --key <k> --pages /,/projects/sperax-walkpad [--reduced-png]'); process.exit(2); }
if (!process.env.PORTFOLIO_LOCK) { console.error('capture: run under the lock: scripts/with-lock.sh capture npm run capture -- ...'); process.exit(2); }

const root = resolve(import.meta.dirname, '..');
const outDir = join(root, '.captures', thread, key);
mkdirSync(outDir, { recursive: true });
const pageName = (p) => (p === '/' ? 'home' : p.replace(/\/+$/, '').split('/').pop());

const freePort = () => new Promise((res) => { const s = createServer(); s.listen(0, HOST, () => { const p = s.address().port; s.close(() => res(p)); }); });

const b = spawnSync('npx', ['astro', 'build'], { cwd: root, stdio: 'inherit', env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' } });
if (b.status !== 0) { console.error('capture: build failed'); process.exit(1); }

const children = [];
const cleanup = () => { for (const c of children) try { c.kill(); } catch { /* gone */ } };
process.on('exit', cleanup);
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(130));

const webPort = await freePort();
children.push(spawn('npx', ['wrangler', 'dev', '--ip', HOST, '--port', String(webPort), '--show-interactive-dev-session=false'], { cwd: root, stdio: 'ignore', env: { ...process.env, WRANGLER_SEND_METRICS: 'false' } }));
const base = `http://${HOST}:${webPort}`;
for (let i = 0; ; i++) {
  try { await fetch(base + '/'); break; } catch { if (i > 150) throw new Error('wrangler dev did not start'); await sleep(200); }
}

const dbgPort = await freePort();
const profile = mkdtempSync(join(tmpdir(), 'cap-chrome-'));
const chrome = spawn('google-chrome-stable', ['--headless=new', `--remote-debugging-port=${dbgPort}`, '--remote-debugging-address=127.0.0.1', '--no-first-run', '--hide-scrollbars', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
children.push(chrome);
process.on('exit', () => { try { rmSync(profile, { recursive: true, force: true, maxRetries: 3 }); } catch { /* chrome still flushing */ } });
const version = await (async () => {
  for (let i = 0; i < 80; i++) { try { return (await (await fetch(`http://127.0.0.1:${dbgPort}/json/version`)).json()).Browser; } catch { await sleep(150); } }
  throw new Error('chrome did not start');
})();
const target = (await (await fetch(`http://127.0.0.1:${dbgPort}/json`)).json()).find((t) => t.type === 'page');
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener('open', r); ws.addEventListener('error', j); });
let seq = 0; const pending = new Map();
ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); } });
const send = async (method, params = {}) => {
  const d = await new Promise((r) => { const id = ++seq; pending.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
  if (d.error) throw new Error(`${method}: ${d.error.message}`);
  return d.result;
};
const ev = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(`eval: ${r.exceptionDetails.exception?.description ?? r.exceptionDetails.text}`);
  return r.result.value;
};

await send('Page.enable');
await send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__long = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__long.push(Math.round(e.duration)); }).observe({ type: 'longtask', buffered: true }); } catch (e) { window.__longErr = String(e); }` });

const reduced = (on) => send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: on ? 'reduce' : 'no-preference' }] });
const viewport = (w, h, dpr = 1) => send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile: w < 600 });
async function open(path, w, h, dpr = 1) {
  await viewport(w, h, dpr);
  await send('Page.navigate', { url: base + path });
  for (let i = 0; i < 100; i++) { if (await ev('document.readyState').catch(() => null) === 'complete') break; await sleep(100); }
}
const running = () => ev(`document.getAnimations().filter((a) => a.playState === 'running').length`);
async function settle(maxMs = 10000) {
  const t = Date.now();
  while (Date.now() - t < maxMs) { if ((await running()) === 0) return true; await sleep(200); }
  return false;
}
async function revealFigures(h) {
  const total = await ev('document.documentElement.scrollHeight');
  for (let y = 0; y < total; y += Math.floor(h * 0.5)) { await ev(`window.scrollTo(0, ${y})`); await sleep(250); }
  await ev(`document.querySelectorAll('.fig').forEach((f) => f.scrollIntoView({ block: 'center', behavior: 'instant' }))`);
  await sleep(300);
  return settle();
}

const check = (name, value, pass, extra = {}) => ({ name, value, pass, ...extra });

const LAYOUT = `(() => {
  const out = {};
  const de = document.documentElement;
  out.scroll = [de.scrollWidth, de.clientWidth];
  const sizes = [...document.querySelectorAll('.co text')].map((t) => {
    const fs = parseFloat(getComputedStyle(t).fontSize) * t.getScreenCTM().a;
    return { fontPx: fs, boxH: t.getBoundingClientRect().height };
  });
  out.coText = sizes.length ? { count: sizes.length, minFontPx: Math.min(...sizes.map((s) => s.fontPx)), minBoxH: Math.min(...sizes.map((s) => s.boxH)) } : null;
  const bubs = [...document.querySelectorAll('.co .bub')].map((e) => e.getBoundingClientRect());
  const hits = [];
  for (let i = 0; i < bubs.length; i++) for (let j = i + 1; j < bubs.length; j++) {
    const a = bubs[i], c = bubs[j];
    const ox = Math.min(a.right, c.right) - Math.max(a.left, c.left), oy = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top);
    if (ox > 0.5 && oy > 0.5) hits.push([i, j]);
  }
  out.bubbles = { count: bubs.length, overlaps: hits };
  const rectOf = (e) => {
    if (e.matches('a.co')) { const b = e.querySelector('.bub'); if (b) return b.getBoundingClientRect(); }
    const row = e.tagName === 'A' ? e.closest('.row') : null;
    return (row ?? e).getBoundingClientRect();
  };
  const targets = [...document.querySelectorAll('a, [tabindex]')].filter((e) => {
    const cs = getComputedStyle(e);
    if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    const r = rectOf(e);
    return r.width > 0 && r.height > 0;
  }).map((e) => ({ e, r: rectOf(e) }));
  const small = [];
  for (const t of targets) {
    if (t.r.width >= 24 && t.r.height >= 24) continue;
    const cx = (t.r.left + t.r.right) / 2, cy = (t.r.top + t.r.bottom) / 2;
    const clash = targets.find((o) => {
      if (o === t || o.e.contains(t.e) || t.e.contains(o.e)) return false;
      const nx = Math.max(o.r.left, Math.min(cx, o.r.right)), ny = Math.max(o.r.top, Math.min(cy, o.r.bottom));
      return Math.hypot(nx - cx, ny - cy) < 12;
    });
    if (clash) small.push({ el: t.e.outerHTML.slice(0, 80), w: Math.round(t.r.width), h: Math.round(t.r.height), near: clash.e.outerHTML.slice(0, 60) });
  }
  out.targets = { count: targets.length, failing: small };
  return out;
})()`;

const RM = `(() => ({
  jsClass: document.documentElement.classList.contains('js'),
  dashed: [...document.querySelectorAll('.fig *')].filter((e) => parseFloat(getComputedStyle(e).strokeDashoffset) > 0.01).length,
  popsHidden: [...document.querySelectorAll('.pop')].filter((e) => parseFloat(getComputedStyle(e).opacity) < 1).length,
  animations: document.getAnimations().length,
}))()`;

async function measureWidth(path, w) {
  const h = w < 600 ? 844 : 900;
  const checks = [];
  await reduced(false);
  await open(path, w, h);
  await sleep(5000);
  const longs = await ev('window.__long');
  const run5 = await running();
  checks.push(check('animations running 5s after load', run5, run5 === 0));
  checks.push(check('long tasks in the first 5s (ms)', longs, longs.length === 0));
  const settled = await revealFigures(h);
  checks.push(check('animations settle after scrolling figures into view', await running(), settled));
  const L = await ev(LAYOUT);
  checks.push(check('scrollWidth equals clientWidth', L.scroll, L.scroll[0] === L.scroll[1]));
  checks.push(L.coText ? check('smallest .co text, computed font-size x CTM scale (px, min 11)', Math.round(L.coText.minFontPx * 100) / 100, L.coText.minFontPx >= 11, { count: L.coText.count, minBoxHeight: Math.round(L.coText.minBoxH * 100) / 100 }) : check('smallest .co text (no .co text on page)', null, true));
  if (w <= 390) {
    checks.push(check('no two .co .bub boxes intersect', L.bubbles.overlaps, L.bubbles.overlaps.length === 0, { bubbles: L.bubbles.count }));
    checks.push(check('a and [tabindex] boxes at least 24x24 or 24px clear', L.targets.failing, L.targets.failing.length === 0, { targets: L.targets.count }));
  }
  await reduced(true);
  await open(path, w, h);
  await sleep(1500);
  const rm = await ev(RM);
  checks.push(check('reduced motion: no js class', rm.jsClass, !rm.jsClass));
  checks.push(check('reduced motion: strokes with dash offset > 0.01', rm.dashed, rm.dashed === 0));
  checks.push(check('reduced motion: .pop below opacity 1', rm.popsHidden, rm.popsHidden === 0));
  checks.push(check('reduced motion: animations', rm.animations, rm.animations === 0));
  await reduced(false);
  return checks;
}

const SCOPES = `(() => [...document.querySelectorAll('.hl')].map((s, i) => ({ i, ids: [...new Set([...s.querySelectorAll('.row[data-p]')].map((r) => r.dataset.p))] })))()`;
const IS_RED = `const isRed = (c) => {
    const m = c.match(/^rgba?\\(\\s*([\\d.]+),\\s*([\\d.]+),\\s*([\\d.]+)/), q = c.match(/^color\\(srgb\\s+([\\d.]+)\\s+([\\d.]+)\\s+([\\d.]+)/);
    const v = m ? m.slice(1, 4).map(Number) : q ? q.slice(1, 4).map((n) => Number(n) * 255) : null;
    return !!v && v.every((n, k) => Math.abs(n - [195, 50, 31][k]) < 1);
  };`;
const LIT = (i, id) => `(() => {
  const scopes = [...document.querySelectorAll('.hl')];
  ${IS_RED}
  const lit = (e, prop) => isRed(getComputedStyle(e)[prop]);
  const own = scopes[${i}];
  const parts = [...own.querySelectorAll('.pt[data-p="${id}"]')], bubs = [...own.querySelectorAll('.co[data-p="${id}"] .bub')];
  const strayParts = [...own.querySelectorAll('.pt[data-p]')].filter((e) => e.dataset.p !== '${id}' && lit(e, 'color')).map((e) => e.dataset.p);
  const strayBubs = [...own.querySelectorAll('.co[data-p] .bub')].filter((e) => e.closest('.co').dataset.p !== '${id}' && lit(e, 'fill')).map((e) => e.closest('.co').dataset.p);
  const otherScopes = scopes.filter((_, k) => k !== ${i}).flatMap((s) => [...s.querySelectorAll('.pt')].filter((e) => lit(e, 'color')).concat([...s.querySelectorAll('.co .bub')].filter((e) => lit(e, 'fill')))).length;
  const white = (c) => /^rgb\\(255, 255, 255\\)$/.test(c) || /^color\\(srgb 1 1 1\\)$/.test(c);
  const tinted = (c) => c !== 'rgba(0, 0, 0, 0)' && !/\\/\\s*0\\)$/.test(c);
  const texts = [...own.querySelectorAll('.co[data-p="${id}"] text')], lds = [...own.querySelectorAll('.co[data-p="${id}"] .ld')];
  const rows = [...own.querySelectorAll('.row[data-p="${id}"]')];
  return { textsWhite: texts.filter((e) => white(getComputedStyle(e).fill)).length, texts: texts.length, ldsTwo: lds.filter((e) => getComputedStyle(e).strokeWidth === '2px').length, lds: lds.length, rowsTinted: rows.filter((e) => tinted(getComputedStyle(e).backgroundColor)).length, rows: rows.length, partColor: parts[0] && getComputedStyle(parts[0]).color, bubFill: bubs[0] && getComputedStyle(bubs[0]).fill, parts: parts.length, partsRed: parts.filter((e) => lit(e, 'color')).length, bubs: bubs.length, bubsRed: bubs.filter((e) => lit(e, 'fill')).length, strayParts, strayBubs, otherScopes };
})()`;
const judge = (s) => s.parts >= 1 && s.bubs >= 1 && s.textsWhite === s.texts && s.ldsTwo === s.lds && s.rowsTinted === s.rows && s.partsRed === s.parts && s.bubsRed === s.bubs && !s.strayParts.length && !s.strayBubs.length && s.otherScopes === 0;

async function key_(type, code, vk) { await send('Input.dispatchKeyEvent', { type, key: code, code, windowsVirtualKeyCode: vk }); }
async function pointerFocus(path) {
  await reduced(false);
  await open(path, 1440, 900);
  await sleep(800);
  await revealFigures(900);
  const scopes = await ev(SCOPES);
  const rows = [];
  for (const sc of scopes) for (const id of sc.ids) {
    const sel = `document.querySelectorAll('.hl')[${sc.i}].querySelector('.row[data-p="${id}"]')`;
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2, y: 2 });
    await ev(`${sel}.scrollIntoView({ block: 'center', behavior: 'instant' })`);
    await sleep(250);
    const c = await ev(`(() => { const r = ${sel}.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: c[0], y: c[1] });
    await sleep(350);
    const hover = await ev(LIT(sc.i, id));
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2, y: 2 });
    await sleep(350);
    const idle = await ev(`(() => { ${IS_RED} return [...document.querySelectorAll('.hl .pt, .hl .co .bub')].filter((e) => isRed(getComputedStyle(e)[e.matches('.bub') ? 'fill' : 'color'])).length; })()`);
    const tabbables = `[...document.querySelectorAll('a[href], [tabindex]:not([tabindex="-1"]), button, input, select, textarea')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; })`;
    const tgt = `(() => { const row = ${sel}; return row.matches('[tabindex]') ? row : row.querySelector('a[href]'); })()`;
    const idx = await ev(`${tabbables}.indexOf(${tgt})`);
    let focus = null, how = 'tab';
    if (idx >= 0) {
      if (idx > 0) await ev(`${tabbables}[${idx - 1}].focus()`); else await ev('document.activeElement && document.activeElement.blur()');
      await key_('keyDown', 'Tab', 9); await key_('keyUp', 'Tab', 9);
      await sleep(350);
      const there = await ev(`(() => { const row = ${sel}; return row.contains(document.activeElement); })()`);
      if (!there) how = 'tab missed the row';
      else focus = await ev(LIT(sc.i, id));
    } else how = 'row is not focusable (no tabindex, no link)';
    await ev('document.activeElement && document.activeElement.blur()');
    const bc = await ev(`(() => { const b = document.querySelectorAll('.hl')[${sc.i}].querySelector('.co[data-p="${id}"] .bub'); if (!b) return null; b.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = b.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
    let callout = null;
    if (bc && sc.ids[0] === id) {
      await sleep(250);
      const bc2 = await ev(`(() => { const r = document.querySelectorAll('.hl')[${sc.i}].querySelector('.co[data-p="${id}"] .bub').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: bc2[0], y: bc2[1] });
      await sleep(350);
      callout = await ev(LIT(sc.i, id));
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2, y: 2 });
    }
    rows.push({ calloutHover: callout, calloutPass: callout ? judge(callout) : true, scope: sc.i, id, hover, hoverPass: judge(hover), idleRedParts: idle, idlePass: !idle, focus, focusHow: how, focusPass: focus ? judge(focus) : false });
  }
  return { scopes: scopes.length, rows, pass: rows.every((r) => r.hoverPass && r.idlePass && r.focusPass && r.calloutPass) && rows.length > 0 };
}

async function shoot(path, name, w, h, dpr, rm) {
  await reduced(rm);
  await open(path, w, h, dpr);
  await sleep(500);
  if (!rm) await revealFigures(h);
  await ev('window.scrollTo(0, 0)');
  const total = await ev('document.documentElement.scrollHeight');
  await viewport(w, total, dpr);
  await sleep(600);
  const settled = rm ? true : await settle(8000);
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
  writeFileSync(join(outDir, name), Buffer.from(shot.data, 'base64'));
  await reduced(false);
  return settled;
}

const result = { chrome: version, server: 'local wrangler dev, headless Chrome', thread, key, pages: {} };
let failed = 0;
for (const path of pages) {
  const name = pageName(path);
  const entry = { path, widths: {}, pointerFocus: null, screenshots: [] };
  const online = await fetch(base + path).then((r) => r.status).catch(() => 0);
  if (online !== 200) { entry.error = `GET ${path} returned ${online}`; failed++; result.pages[name] = entry; console.error(`FAIL ${path}: HTTP ${online}`); continue; }
  for (const s of noShots ? [] : SHOTS) {
    const settled = await shoot(path, `${name}-${s.w}.png`, s.w, s.h, s.dpr, false);
    entry.screenshots.push({ file: `${name}-${s.w}.png`, animationsSettled: settled });
    if (!settled) failed++;
  }
  if (reducedPng) { await shoot(path, `${name}-1440-reduced.png`, 1440, 900, 1, true); entry.screenshots.push({ file: `${name}-1440-reduced.png`, reducedMotion: true }); }
  for (const w of WIDTHS) {
    const checks = await measureWidth(path, w);
    entry.widths[w] = checks;
    for (const c of checks) if (!c.pass) { failed++; console.error(`FAIL ${name} @${w}: ${c.name} = ${JSON.stringify(c.value)}`); }
  }
  entry.pointerFocus = await pointerFocus(path);
  if (!entry.pointerFocus.pass) {
    failed++;
    for (const r of entry.pointerFocus.rows.filter((r) => !(r.hoverPass && r.idlePass && r.focusPass && r.calloutPass))) console.error(`FAIL ${name} pointer/focus scope ${r.scope} id ${r.id}: ${JSON.stringify(r)}`);
    if (!entry.pointerFocus.rows.length) console.error(`FAIL ${name}: no .hl scope with rows to test`);
  }
  console.log(`${name}: ${Object.values(entry.widths).flat().filter((c) => c.pass).length}/${Object.values(entry.widths).flat().length} width checks, pointer/focus ${entry.pointerFocus.rows.length} rows ${entry.pointerFocus.pass ? 'ok' : 'FAILED'}`);
  result.pages[name] = entry;
}
result.failed = failed;
const metricsFile = join(outDir, 'metrics.json');
try { result.pages = { ...JSON.parse(readFileSync(metricsFile, 'utf8')).pages, ...result.pages }; } catch { /* first capture of this key */ }
writeFileSync(metricsFile, JSON.stringify(result, null, 2) + '\n');
console.log(`${failed ? 'FAILED' : 'ok'}: ${failed} failing; evidence in .captures/${thread}/${key}/ (${version}, local wrangler dev)`);
ws.close();
process.exit(failed ? 1 : 0);
