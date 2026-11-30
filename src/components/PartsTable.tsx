export interface PartsRow {
  id: string;
  partNo: string;
  name: string;
  note: string;
  qty: string;
  href?: string;
}
export interface PartsTableProps {
  caption: string;
  descHead?: string;
  rows: PartsRow[];
}

export default function PartsTable({ caption, descHead = "Description · sheet", rows }: PartsTableProps) {
  return (
    <table className="plist">
      <caption>{caption}</caption>
      <thead><tr><th>Ref</th><th className="pnh">Part no.</th><th>{descHead}</th><th>Qty</th></tr></thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.id} className="row" data-p={r.id} tabIndex={r.href ? undefined : 0}>
            <td className="ref">{r.id}</td>
            <td className="pn">{r.partNo}</td>
            <td className="desc">{r.href ? <a href={r.href}><b>{r.name}</b></a> : <b>{r.name}</b>}<span>{r.note}</span></td>
            <td className="qty">{r.qty}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
