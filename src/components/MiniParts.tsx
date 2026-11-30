import type { PartsRow } from "./PartsTable";

export interface MiniPartsProps { rows: PartsRow[]; }

export default function MiniParts({ rows }: MiniPartsProps) {
  return (
    <ol className="mini">
      {rows.map((r) => <li key={r.id} className="row" data-p={r.id} tabIndex={0}><b>{r.id}</b>{r.name}</li>)}
    </ol>
  );
}
