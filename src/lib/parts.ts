import type { PartsRow } from "../components/PartsTable";

const files = import.meta.glob<PartsRow[]>("/src/data/parts/*.json", { import: "default", eager: true });
const parts: Record<string, PartsRow[]> = Object.fromEntries(
  Object.entries(files).map(([path, rows]) => [path.slice(path.lastIndexOf("/") + 1, -".json".length), rows]),
);

export function partsFor(name: string): PartsRow[] {
  const rows = parts[name];
  if (!rows) throw new Error(`No parts file src/data/parts/${name}.json`);
  return rows;
}
