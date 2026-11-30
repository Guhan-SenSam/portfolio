export interface PendingProps { text: string; }

export default function Pending({ text }: PendingProps) {
  return <span className="pending">{text}</span>;
}
