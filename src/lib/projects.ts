import { tinkering } from "../data/tinkering";
import { shipped } from "../data/shipped";
import type { ProjectFacts } from "../data/types";

export function findProject(slug: string): { facts: ProjectFacts; sheet: "tinkering" | "shipped"; index: number } | undefined {
  const t = tinkering.findIndex((p) => p.slug === slug);
  if (t >= 0) return { facts: tinkering[t], sheet: "tinkering", index: t };
  const s = shipped.findIndex((p) => p.slug === slug);
  if (s >= 0) return { facts: shipped[s], sheet: "shipped", index: s };
  return undefined;
}

export function writeUpOrder(slugs: string[]): string[] {
  const rank = (slug: string): number => {
    const found = findProject(slug);
    if (!found) return Number.MAX_SAFE_INTEGER;
    return (found.sheet === "tinkering" ? 0 : tinkering.length) + found.index;
  };
  return [...slugs].sort((a, b) => rank(a) - rank(b));
}
