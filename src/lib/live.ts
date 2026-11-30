import github from "../data/github.json";
import wakatime from "../data/wakatime.json";

export interface LiveFigures {
  contributions: number | null; publicRepos: number | null; stars: number | null;
  hours7d: number | null; topLanguage: string | null;
  weeks: number[] | null;
  githubAt: string;
  wakatimeAt: string;
}

const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);

export function liveFigures(): LiveFigures {
  const w = github.weeks as unknown;
  const weeks = Array.isArray(w) && w.length === 52 && w.every((n) => typeof n === "number" && Number.isFinite(n)) ? (w as number[]) : null;
  return {
    contributions: num(github.contributionsLastYear),
    publicRepos: num(github.publicRepos),
    stars: num(github.stars),
    hours7d: num(wakatime.hoursLast7Days),
    topLanguage: typeof wakatime.topLanguage === "string" ? wakatime.topLanguage : null,
    weeks,
    githubAt: github.fetchedAt,
    wakatimeAt: wakatime.fetchedAt,
  };
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function day(iso: string): string {
  const d = new Date(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

// A range label: "Hours, 7 days" → "Hours, 7 days to 29 Nov 2026".
export function dated(label: string, iso: string): string {
  return `${label} to ${day(iso)}`;
}

// A point-in-time label: "Public repos" → "Public repos, 29 Nov 2026".
export function datedAt(label: string, iso: string): string {
  return `${label}, ${day(iso)}`;
}
