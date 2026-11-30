import type { ReactNode } from "react";

export interface SpecsProps { items: { label: string; value: ReactNode }[]; }

export default function Specs({ items }: SpecsProps) {
  return <dl className="specs">{items.map((s) => <div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}</dl>;
}
