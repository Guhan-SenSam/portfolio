const SCRIPT = `(() => {
  const root = document.documentElement;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!still) root.classList.add("js");
  // The paper texture is procedural SVG noise, which is slow to repaint while scrolling. Draw each tile once and tile the bitmap.
  const bake = (name, w, h, s) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = w * s; c.height = h * s;
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      c.toBlob((b) => { if (b) root.style.setProperty(name, "url(" + URL.createObjectURL(b) + ")"); });
    };
    img.src = getComputedStyle(root).getPropertyValue(name).trim().slice(5, -2);
  };
  addEventListener("load", () => {
    bake("--grain", 260, 260, Math.min(devicePixelRatio || 1, 2));
    bake("--tone", 960, 760, 1);
  });
  document.addEventListener("DOMContentLoaded", () => {
    const tabs = document.querySelectorAll(".thumbs a[href^='#']");
    const spy = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) tabs.forEach((t) => t.setAttribute("aria-current", String(t.hash === "#" + e.target.id)));
    }, { rootMargin: "-40% 0px -55% 0px" });
    document.querySelectorAll("main > section[id]").forEach((s) => spy.observe(s));
    if (still) return;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) {
        const f = e.target;
        f.classList.add("on"); io.unobserve(f);
        setTimeout(() => f.classList.add("done"), 6000);
      }
    }, { threshold: 0.2 });
    document.querySelectorAll(".fig").forEach((f) => io.observe(f));
  });
})();`;

export default function InlineScript() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
