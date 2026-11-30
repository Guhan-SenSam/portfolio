export interface Reading {
  label: string;
  value: string | null;
}
export interface ReadingsProps { items: Reading[]; note: string; }

export default function Readings({ items, note }: ReadingsProps) {
  return (
    <div>
      <dl className="reads">
        {items.map((r) => <div key={r.label}><dt>{r.label}</dt><dd className="num">{r.value ?? "—"}</dd></div>)}
      </dl>
      <p className="note">{note}</p>
    </div>
  );
}
