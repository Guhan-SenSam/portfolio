import type { ResearchItem } from "../data/types";
import Sheet from "../components/Sheet";
import SheetHead from "../components/SheetHead";
import DataTable from "../components/DataTable";
import Tag from "../components/Tag";
import Pending from "../components/Pending";

const tagFor = {
  patent: <Tag label="Patent" red />,
  published: <Tag label="Published" />,
  presented: <Tag label="Presented" />,
};

export default function ResearchSheet({ items }: { items: ResearchItem[] }) {
  const rows = items.map((r) => ({
    key: r.partNo,
    cells: [
      r.partNo,
      tagFor[r.kind],
      r.title,
      <>
        {r.where}
        {r.href && <> <a href={r.href}>DOI</a></>}
        {r.pending && <> <Pending text={r.pending} /></>}
      </>,
    ],
  }));
  return (
    <Sheet id="research" headingId="h-r" bar={{ label: "Schedule 2", title: "Papers and patent", code: "R-1" }}>
      <SheetHead
        id="h-r"
        title="Papers and a patent."
        lede="One paper in print, one presented, one patent application in India."
      />
      <DataTable
        columns={[
          { head: "Part no.", kind: "pn" },
          { head: "Type", kind: "text" },
          { head: "Title", kind: "nm" },
          { head: "Where and when", kind: "text" },
        ]}
        rows={rows}
      />
    </Sheet>
  );
}
