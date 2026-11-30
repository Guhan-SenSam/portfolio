import type { ReactNode } from "react";
import { cx } from "../lib/cx";

export type CellKind = "pn" | "nm" | "qty" | "text";
export interface DataColumn { head?: string; kind: CellKind; }
export interface DataRow { key: string; id?: string; cells: (ReactNode | null)[]; }
export interface DataTableProps {
  columns: DataColumn[];
  rows: DataRow[];
  caption?: string;
}

export default function DataTable({ columns, rows, caption }: DataTableProps) {
  return (
    <div>
      {caption && <p className="cap">{caption}</p>}
      <table className="wide">
        {columns.some((c) => c.head) && <thead><tr>{columns.map((c, i) => <th key={i}>{c.head}</th>)}</tr></thead>}
        <tbody>
          {rows.map((r) => (
            <tr key={r.key} id={r.id}>
              {r.cells.map((cell, i) => {
                const k = columns[i].kind;
                const cls = cx(k !== "text" && k, cell === null && "nil");
                return <td key={i} className={cls || undefined}>{cell ?? "–"}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
