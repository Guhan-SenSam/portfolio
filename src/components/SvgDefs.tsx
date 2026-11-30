export default function SvgDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        <pattern id="h" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><path d="M0 0V4" stroke="#121a24" strokeWidth=".8" /></pattern>
        <pattern id="h2" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><path d="M0 0V6" stroke="#121a24" strokeWidth=".5" /></pattern>
        <pattern id="grid" width="13.23" height="11" patternUnits="userSpaceOnUse" x="56" y="24"><path d="M13.23 0V11M0 11H13.23" fill="none" stroke="#121a24" strokeOpacity=".28" strokeWidth=".6" /></pattern>
      </defs>
    </svg>
  );
}
