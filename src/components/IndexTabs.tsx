import { sheetHref, type PageKind, type SheetId } from "../lib/site";

export interface IndexTabsProps {
  page: PageKind;
  current?: SheetId;
}

const TABS: { code: string; label: string; id: SheetId }[] = [
  { code: "W-1", label: "Who", id: "top" }, { code: "T-1", label: "Built", id: "tinkering" },
  { code: "S-1", label: "Shipped", id: "shipped" }, { code: "R-1", label: "Papers", id: "research" },
  { code: "H-1", label: "Record", id: "record" }, { code: "L-1", label: "Live", id: "live" },
  { code: "C-1", label: "Contact", id: "contact" },
];

export default function IndexTabs({ page, current }: IndexTabsProps) {
  return (
    <nav className="thumbs" aria-label="Sheet index">
      {TABS.map((t) => (
        <a key={t.code} href={sheetHref(page, t.id)} aria-current={current === t.id ? "true" : undefined}><b>{t.code}</b><span>{t.label}</span></a>
      ))}
    </nav>
  );
}
