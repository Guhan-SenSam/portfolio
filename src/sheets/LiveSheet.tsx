import type { LiveFigures } from "../lib/live";
import Sheet from "../components/Sheet";
import SheetHead from "../components/SheetHead";
import Readings, { type Reading } from "../components/Readings";
import ContributionsChart from "../figures/ContributionsChart";

export default function LiveSheet({ live, readings }: { live: LiveFigures; readings: Reading[] }) {
  return (
    <Sheet id="live" headingId="h-l" bar={{ label: "Fig. 6", title: "Live figures", code: "L-1" }}>
      <SheetHead id="h-l" title="Live figures." lede="Read from GitHub and WakaTime before each release. Nothing loads while you read." />
      <div className="live">
        <ContributionsChart weeks={live.weeks} caption={"Fig. 6  GitHub contributions per week, last 52 weeks."} />
        <Readings
          items={readings}
          note="Figures as of the last release."
        />
      </div>
    </Sheet>
  );
}
