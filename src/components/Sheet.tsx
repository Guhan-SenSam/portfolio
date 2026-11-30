import type { ReactNode } from "react";
import { cx } from "../lib/cx";
import FigureBar, { type FigureBarProps } from "./FigureBar";

export interface SheetProps {
  id: string;
  bar: FigureBarProps;
  headingId: string;
  linked?: boolean;
  bodyClassName?: string;
  children: ReactNode;
}

export default function Sheet({ id, bar, headingId, linked, bodyClassName, children }: SheetProps) {
  return (
    <section className={cx("sheet", linked && "hl")} id={id} aria-labelledby={headingId}>
      <FigureBar {...bar} />
      <div className={cx("sheet-body", bodyClassName)}>{children}</div>
    </section>
  );
}
