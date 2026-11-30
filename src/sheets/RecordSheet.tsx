import type { Award, RecordRow } from "../data/types";
import Sheet from "../components/Sheet";
import SheetHead from "../components/SheetHead";
import DataTable from "../components/DataTable";

export default function RecordSheet({ work, study, awards, club }: { work: RecordRow[]; study: RecordRow[]; awards: Award[]; club: RecordRow }) {
  const rows = [...work, ...study].sort((a, b) => Number(b.period.slice(0, 4)) - Number(a.period.slice(0, 4)));
  return (
    <Sheet id="record" headingId="h-h" bar={{ label: "Schedule 3", title: "Service record", code: "H-1" }}>
      <SheetHead id="h-h" title="Service record." lede="Work, study, three hackathons and one club." />
      <div className="cols">
        <DataTable
          caption="Work and study"
          columns={[{ kind: "pn" }, { kind: "nm" }, { kind: "text" }]}
          rows={rows.map((r) => ({
            key: `${r.period}-${r.unit}`,
            cells: [r.period, r.unit, r.note ? `${r.role}. ${r.note}` : `${r.role}.`],
          }))}
        />
        <div>
          <DataTable
            caption="Awards and club"
            columns={[{ kind: "qty" }, { kind: "nm" }, { kind: "pn" }]}
            rows={[
              ...awards.map((a) => ({
                key: a.name,
                cells: [a.place.startsWith("1st") ? <span className="first">{a.place}</span> : a.place, a.name, a.when],
              })),
              { key: club.unit, cells: ["Gen. Sec.", club.unit, club.period] },
            ]}
          />
          {club.note && <p className="note">{club.note}</p>}
        </div>
      </div>
    </Sheet>
  );
}
