import type { TinkeringProject } from "../data/types";
import Sheet from "../components/Sheet";
import SheetHead from "../components/SheetHead";
import ProjectEntry from "../components/ProjectEntry";
import OtherParts from "../components/OtherParts";

export default function TinkeringSheet({ projects, writeups, github }: { projects: TinkeringProject[]; writeups: string[]; github: string }) {
  const drawn = projects.filter((p) => p.drawn);
  const others = projects.filter((p) => !p.drawn).map((p) => ({
    slug: p.slug,
    partNo: p.partNo,
    name: p.name,
    line: p.line,
    repo: p.repo ? `${github}/${p.repo}` : undefined,
    qty: p.stars ? `${p.year} · ${p.stars} stars` : [p.language, p.year].filter(Boolean).join(" · "),
  }));
  const half = Math.ceil(others.length / 2);
  return (
    <Sheet id="tinkering" headingId="h-t" bar={{ label: "Fig. 2–5", title: "Tinkering, open source", code: "T-1" }}>
      <SheetHead id="h-t" title="Open-source parts." lede="Twelve projects for the hardware I own. Four are drawn; the rest are listed." />
      <div className="projects">
        {drawn.map((p, i) => (
          <ProjectEntry
            key={p.slug}
            slug={p.slug}
            name={p.name}
            figure={p.slug}
            meta={[`Fig. ${i + 2}`, p.language, p.year, p.stars ? `${p.stars} stars` : undefined].filter(Boolean).join(" · ")}
            line={p.line}
            writeup={writeups.includes(p.slug) ? `/projects/${p.slug}` : undefined}
            repo={p.repo ? `${github}/${p.repo}` : undefined}
          />
        ))}
      </div>
      <OtherParts title="Further parts, not drawn" columns={[others.slice(0, half), others.slice(half)]} />
    </Sheet>
  );
}
