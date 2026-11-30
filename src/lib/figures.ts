const files = import.meta.glob<string>("/tools/figures/svg/*.svg", { query: "?raw", import: "default", eager: true });

const figures: Record<string, string> = Object.fromEntries(
  Object.entries(files).map(([path, svg]) => [path.slice(path.lastIndexOf("/") + 1, -".svg".length), svg]),
);

export const figureNames: string[] = Object.keys(figures).sort();

export function figureSvg(name: string): string {
  const svg = figures[name];
  if (!svg) throw new Error(`No figure "${name}" in tools/figures/svg/ (have: ${figureNames.join(", ")})`);
  return svg;
}
