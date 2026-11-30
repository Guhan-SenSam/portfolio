const SCRIPT = `(() => {
  const root = document.documentElement;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!still) root.classList.add("js");
  document.addEventListener("DOMContentLoaded", () => {
    const tabs = document.querySelectorAll(".thumbs a[href^='#']");
    const spy = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) tabs.forEach((t) => t.setAttribute("aria-current", String(t.hash === "#" + e.target.id)));
    }, { rootMargin: "-40% 0px -55% 0px" });
    document.querySelectorAll("main > section[id]").forEach((s) => spy.observe(s));
    if (still) return;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); }
    }, { threshold: 0.2 });
    document.querySelectorAll(".fig").forEach((f) => io.observe(f));
  });
})();`;

export default function InlineScript() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
