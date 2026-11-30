export interface ContributionsChartProps {
  weeks: number[] | null;
  caption: string;
}

const X0 = 56, X1 = 744, TOP = 24, BASE = 200;
// specimen trace, in viewBox y units, drawn only when weeks is null
const SPECIMEN_Y = [176, 170, 172, 160, 164, 150, 158, 140, 146, 128, 136, 150, 142, 120, 112, 126, 118, 104, 116, 132, 124, 108, 96, 112, 128, 140,
  132, 118, 100, 92, 106, 84, 96, 110, 102, 88, 72, 84, 98, 90, 76, 64, 80, 94, 86, 70, 58, 74, 66, 52, 64, 56];

export default function ContributionsChart({ weeks, caption }: ContributionsChartProps) {
  const ys = weeks ? weeks.map((w) => BASE - (BASE - TOP) * w / Math.max(1, ...weeks)) : SPECIMEN_Y;
  const d = ys.map((y, i) => `${i ? "L" : "M"}${(X0 + i * (X1 - X0) / (ys.length - 1)).toFixed(1)} ${y.toFixed(1)}`).join(" ");
  return (
    <figure className="fig">
      <div className="art">
        <svg viewBox="0 0 760 230" data-vbw="760" role="img"
             aria-label={weeks ? "Strip chart of weekly GitHub contributions over the last 52 weeks." : "Specimen strip chart; the weekly GitHub counts were not available at build time."}>
          <g className="pt" style={{ ["--d" as string]: "0s" }}>
            <rect className="fl" x={X0} y={TOP} width={X1 - X0} height={BASE - TOP} fill="url(#grid)" />
            <path className="t" d={`M${X0} ${TOP}H${X1}V${BASE}H${X0}Z`} pathLength={1} />
            <path className="w" d={`M${X0} 68H${X1}M${X0} 112H${X1}M${X0} 156H${X1}`} pathLength={1} />
          </g>
          <g className="pt" style={{ ["--d" as string]: "0.4s" }}><path className="tr" d={d} pathLength={1} /></g>
          <g className="txt">
            <text className="lb" x={X0} y="218">-52 WK</text>
            <text className="lb" x="400" y="218" style={{ textAnchor: "middle" }}>-26 WK</text>
            <text className="lb" x={X1} y="218" style={{ textAnchor: "end" }}>BUILD</text>
            <text className="lb" x={X0 - 8} y="28" style={{ textAnchor: "end" }}>HI</text>
            <text className="lb" x={X0 - 8} y="198" style={{ textAnchor: "end" }}>0</text>
            {!weeks && <text className="lb" x={X0 + 10} y="40" style={{ fill: "var(--red)" }}>SPECIMEN TRACE</text>}
          </g>
        </svg>
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
