import type { person } from "../data/person";
import PartsTable, { type PartsRow } from "../components/PartsTable";
import type { PageKind } from "../lib/site";
import Sheet from "../components/Sheet";
import Figure from "../components/Figure";
import WhoFields from "../components/WhoFields";

export default function WhoSheet({ person: p, parts }: { person: typeof person; parts: PartsRow[]; page: PageKind }) {
  return (
    <Sheet id="top" headingId="h-who" linked bodyClassName="hero" bar={{ label: "Fig. 1", title: "General assembly", code: "W-1" }}>
      <Figure name="hero" caption="Each numbered part opens its sheet." />
      <div>
        <h1 id="h-who">Guhan <em>SenSam.</em></h1>
        <p className="lede">{p.lede}</p>
        <WhoFields
          photo={{ src: "/me.webp", alt: p.photoAlt, width: 640, height: 800 }}
          fields={[
            { label: "Based", value: p.based },
            { label: "Study", value: p.study },
            { label: "Work", value: p.work },
            { label: "Runs", value: p.runs },
          ]}
        />
      </div>
      <PartsTable caption="Parts list — Fig. 1 / six assemblies" rows={parts} />
    </Sheet>
  );
}
