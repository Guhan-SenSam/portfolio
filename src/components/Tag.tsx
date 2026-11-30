import { cx } from "../lib/cx";

export interface TagProps { label: "Patent" | "Published" | "Presented"; red?: boolean; }

export default function Tag({ label, red }: TagProps) {
  return <span className={cx("tag", red && "red")}>{label}</span>;
}
