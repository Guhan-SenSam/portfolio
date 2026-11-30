import { figureSvg } from "../lib/figures";

export interface FigureProps {
  name: string;
  caption?: string;
}

export default function Figure({ name, caption }: FigureProps) {
  return (
    <figure className="fig">
      <div className="art" dangerouslySetInnerHTML={{ __html: figureSvg(name) }} />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
