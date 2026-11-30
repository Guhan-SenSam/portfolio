export interface BackCoverProps { left: string; right: string; }

export default function BackCover({ left, right }: BackCoverProps) {
  return <footer className="foot"><span>{left}</span><span>{right}</span></footer>;
}
