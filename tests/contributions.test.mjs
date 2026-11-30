import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './helpers.mjs';

const { parseContributions } = await import('../scripts/fetch-live-data.mjs');
const cell = readFileSync(join(ROOT, 'tests/fixtures/contribution-cell.html'), 'utf8');
const DAY = 86400000;
const FETCHED = '2026-06-30T12:00:00.000Z';
const WEEKS = 52;

// One saved cell pair, repeated for every day of the window ending on FETCHED; countOf(i) -> number of contributions, or null to omit the cell.
function page(total, countOf, levelOf = () => 0) {
  const end = Date.parse('2026-06-30T00:00:00Z');
  const start = end - (WEEKS * 7 - 1) * DAY;
  let html = `<h2>${total} contributions in the last year</h2>\n`;
  for (let i = 0; i < WEEKS * 7; i++) {
    const n = countOf(i);
    if (n === null) continue;
    const date = new Date(start + i * DAY).toISOString().slice(0, 10);
    const text = n === 0 ? 'No contributions' : `${n} contribution${n === 1 ? '' : 's'}`;
    html += cell.replaceAll('{ix}', String(i % 7)).replaceAll('{w}', String(Math.floor(i / 7))).replaceAll('{d}', String(i % 7))
      .replaceAll('{date}', date).replaceAll('{level}', String(levelOf(i))).replaceAll('{text}', text).replaceAll('{month}', 'June').replaceAll('{dayth}', '1st');
  }
  return html;
}

test('weekly sums come from the tooltip counts, whatever data-level says', () => {
  const html = page(WEEKS * 7 * 2, () => 2, (i) => i % 5);
  const r = parseContributions(html, FETCHED);
  assert.equal(r.total, WEEKS * 7 * 2);
  assert.equal(r.weeks.length, WEEKS);
  assert.ok(r.weeks.every((w) => w === 14), 'every week should sum 7 x 2');
});

test('"No contributions on" counts as zero and "1 contribution on" as one', () => {
  const html = page(WEEKS, (i) => (i % 7 === 0 ? 1 : 0), () => 4);
  const r = parseContributions(html, FETCHED);
  assert.deepEqual(r.weeks, Array(WEEKS).fill(1));
});

test('a missing day yields null weeks and keeps the total', () => {
  const r = parseContributions(page(500, (i) => (i === 100 ? null : 1)), FETCHED);
  assert.equal(r.total, 500);
  assert.equal(r.weeks, null);
});
