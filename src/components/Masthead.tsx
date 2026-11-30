import { sheetHref, type PageKind } from "../lib/site";

export interface MastheadProps { page: PageKind; }

const LINKS = [
  { label: "Projects", id: "tinkering" }, { label: "Shipped", id: "shipped" }, { label: "Papers", id: "research" },
  { label: "Record", id: "record" }, { label: "Contact", id: "contact" },
];

export default function Masthead({ page }: MastheadProps) {
  return (
    <header className="mast">
      <a className="logo" href={sheetHref(page, "top")} aria-label="Guhan SenSam, home"><b>GS<span>.</span></b></a>
      <nav aria-label="Sheets">
        {LINKS.map((l) => <a key={l.id} href={sheetHref(page, l.id)}>{l.label}</a>)}
      </nav>
    </header>
  );
}
