export interface SheetHeadProps { id: string; title: string; lede?: string; }

export default function SheetHead({ id, title, lede }: SheetHeadProps) {
  return (
    <div className="head-row">
      <h2 id={id}>{title}</h2>
      {lede && <p className="lede">{lede}</p>}
    </div>
  );
}
