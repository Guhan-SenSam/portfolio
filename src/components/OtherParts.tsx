export interface OtherPart { slug: string; partNo: string; name: string; line: string; qty: string; repo?: string; }
export interface OtherPartsProps { title: string; columns: [OtherPart[], OtherPart[]]; }

export default function OtherParts({ title, columns }: OtherPartsProps) {
  return (
    <div className="others">
      <h3>{title}</h3>
      {columns.map((col, i) => col.length > 0 && (
        <ul key={i} className="olist">
          {col.map((p) => (
            <li key={p.slug} id={p.slug}>
              <span className="pn">{p.partNo}</span>
              <b>{p.repo ? <a href={p.repo}>{p.name}</a> : p.name}</b>
              <span>{p.line}</span>
              <span className="qty">{p.qty}</span>
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}
