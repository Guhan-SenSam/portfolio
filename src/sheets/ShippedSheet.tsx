import type { ShippedUnit } from "../data/types";
import Sheet from "../components/Sheet";
import SheetHead from "../components/SheetHead";
import DataTable from "../components/DataTable";

export default function ShippedSheet({ units, writeups }: { units: ShippedUnit[]; writeups: string[] }) {
  const rows = units.map((u) => ({
    key: u.slug,
    id: u.slug,
    cells: [
      u.partNo,
      writeups.includes(u.slug) ? <a href={`/projects/${u.slug}`}>{u.name}</a> : u.name,
      u.construction,
      u.inService ?? null,
    ],
  }));
  return (
    <Sheet id="shipped" headingId="h-s" bar={{ label: "Schedule 1", title: "Shipped product and client work", code: "S-1" }}>
      <SheetHead
        id="h-s"
        title="Shipped, in the field."
        lede="Product and client work, most of it from three years co-running Oxlac Tech."
      />
      <DataTable
        columns={[
          { head: "Part no.", kind: "pn" },
          { head: "Unit", kind: "nm" },
          { head: "Construction", kind: "text" },
          { head: "In service", kind: "qty" },
        ]}
        rows={rows}
      />
    </Sheet>
  );
}
