import Figure from "./Figure";
import MiniParts from "./MiniParts";
import { partsFor } from "../lib/parts";

export interface ProjectEntryProps {
  slug: string;
  name: string;
  meta: string;
  line: string;
  figure: string;
  writeup?: string;
  repo?: string;
}

export default function ProjectEntry({ slug, name, meta, line, figure, writeup, repo }: ProjectEntryProps) {
  return (
    <article className="proj hl" id={slug}>
      <Figure name={figure} />
      <div className="info">
        <h3>{writeup ? <a href={writeup}>{name}</a> : name}</h3>
        <p className="meta">{meta}</p>
        <p>{line}</p>
        {writeup && <a className="go" href={writeup}>Full write-up</a>}
        {repo && <a className="go" href={repo}>Source</a>}
      </div>
      <MiniParts rows={partsFor(figure)} />
    </article>
  );
}
