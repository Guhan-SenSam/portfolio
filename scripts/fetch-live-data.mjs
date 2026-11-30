import { readFile, writeFile, rename } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const OUT = new URL("../src/data/", import.meta.url);
const USER = "Guhan-SenSam";
const WAKA_BASE = "https://wakatime.com/share/@Guhan_SenSam";
const WAKA = {
  languages: "33db55be-a0d0-498c-aded-382cd7a00fd6",
  grandTotal: "5500c961-878c-4799-8445-9534e3e1de7c",
  daily: "a2e32bd2-5bbe-4932-b495-c9f0bf944c30",
  editors: "4af3bb27-40f5-4575-b0a8-0bcd6e7db556",
};
const WEEKS = 52;
const DAY = 86400000;

const simulate = process.env.LIVE_DATA_SIMULATE_FAIL ?? "";
const simulated = (source) => simulate === "1" || simulate.split(",").includes(source);

async function get(url, json = true) {
  const res = await fetch(url, { headers: { "User-Agent": "static-site-build" }, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`${url} HTTP ${res.status}`);
  return json ? res.json() : res.text();
}

const isoDay = (ms) => new Date(ms).toISOString().slice(0, 10);

// Daily counts come from tooltip text only; data-level is a colour bucket, not a count.
export function parseContributions(html, fetchedAt) {
  const dateOf = new Map();
  for (const m of html.matchAll(/data-date="(\d{4}-\d{2}-\d{2})"[^>]*?id="(contribution-day-component-\d+-\d+)"/g)) dateOf.set(m[2], m[1]);
  const counts = new Map();
  for (const m of html.matchAll(/for="(contribution-day-component-\d+-\d+)"[^>]*>\s*(No|[\d,]+) contributions? on /g)) {
    const date = dateOf.get(m[1]);
    if (date) counts.set(date, m[2] === "No" ? 0 : Number(m[2].replace(/,/g, "")));
  }
  const yearly = html.match(/([\d,]+)\s+contributions?\s+in the last year/);
  const total = yearly ? Number(yearly[1].replace(/,/g, "")) : null;
  if (total === null) return { total, weeks: null };

  const end = Date.parse(`${fetchedAt.slice(0, 10)}T00:00:00Z`);
  const start = end - (WEEKS * 7 - 1) * DAY;
  const weeks = [];
  for (let w = 0; w < WEEKS; w++) {
    let s = 0;
    for (let d = 0; d < 7; d++) {
      const n = counts.get(isoDay(start + (w * 7 + d) * DAY));
      if (n === undefined) return { total, weeks: null };
      s += n;
    }
    weeks.push(s);
  }
  // The headline can include contributions the tooltips do not show, so allow it to exceed the day sum by up to 5%.
  const parsed = [...counts.values()].reduce((a, b) => a + b, 0);
  return { total, weeks: parsed <= total && total - parsed <= total * 0.05 ? weeks : null };
}

async function fetchGithub() {
  if (simulated("github")) throw new Error("simulated failure");
  const fetchedAt = new Date().toISOString();
  const user = await get(`https://api.github.com/users/${USER}`);
  const repos = await get(`https://api.github.com/users/${USER}/repos?per_page=100&type=owner`);
  if (!Array.isArray(repos) || !Number.isInteger(user.public_repos) || !Number.isInteger(user.followers)) throw new Error("unexpected GitHub shape");
  let contributionsLastYear = null;
  let weeks = null;
  try {
    ({ total: contributionsLastYear, weeks } = parseContributions(await get(`https://github.com/users/${USER}/contributions`, false), fetchedAt));
  } catch (e) {
    console.warn(`  contributions page: ${e.message}`);
  }
  if (contributionsLastYear !== null && weeks === null) console.warn("  contributions: weekly series failed its checks");
  return {
    fetchedAt,
    publicRepos: user.public_repos,
    followers: user.followers,
    // Stars are summed over public repos the user owns, forks excluded.
    stars: repos.filter((r) => !r.fork).reduce((s, r) => s + r.stargazers_count, 0),
    contributionsLastYear,
    weeks,
  };
}

async function fetchWakatime() {
  if (simulated("wakatime")) throw new Error("simulated failure");
  const fetchedAt = new Date().toISOString();
  const files = {};
  for (const [key, id] of Object.entries(WAKA)) files[key] = (await get(`${WAKA_BASE}/${id}.json`))?.data;
  const days = files.daily;
  const langs = files.languages;
  if (!Array.isArray(days) || !days.length || !Array.isArray(langs) || !langs.length || !files.grandTotal || !Array.isArray(files.editors)) throw new Error("unexpected WakaTime shape");
  const seconds = days.reduce((s, d) => s + d.grand_total.total_seconds, 0);
  const top = langs.filter((l) => l.name !== "Other").sort((a, b) => b.percent - a.percent)[0];
  return {
    fetchedAt,
    hoursLast7Days: Math.round(seconds / 360) / 10,
    topLanguage: top ? top.name : null,
  };
}

async function writeAtomic(name, data) {
  const tmp = new URL(`${name}.tmp`, OUT);
  await writeFile(tmp, JSON.stringify(data, null, 2) + "\n");
  await rename(tmp, new URL(name, OUT));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  let failed = 0;
  for (const [name, fn] of [["github.json", fetchGithub], ["wakatime.json", fetchWakatime]]) {
    try {
      await writeAtomic(name, await fn());
      console.log(`[live-data] ${name}: updated`);
    } catch (e) {
      failed++;
      let prev = "none";
      try { prev = JSON.parse(await readFile(new URL(name, OUT), "utf8")).fetchedAt; } catch { /* no previous file */ }
      console.warn(`[live-data] ${name}: failed (${e.message}); kept the committed file (fetchedAt ${prev})`);
    }
  }
  if (failed && process.env.LIVE_DATA_STRICT === "1") process.exit(1);
}
