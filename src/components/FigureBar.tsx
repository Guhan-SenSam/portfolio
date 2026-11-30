export interface FigureBarProps {
  label: string;
  title: string;
  code: string;
}

export default function FigureBar({ label, title, code }: FigureBarProps) {
  return <div className="sheet-head"><span>{label}&nbsp;&nbsp;{title}</span><span className="num">{code}</span></div>;
}
