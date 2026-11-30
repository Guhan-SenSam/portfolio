export interface StepsProps { steps: string[]; }

export default function Steps({ steps }: StepsProps) {
  return <ol className="steps">{steps.map((s, i) => <li key={i}>{s}</li>)}</ol>;
}
