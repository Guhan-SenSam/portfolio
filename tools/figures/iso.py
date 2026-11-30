"""Helpers for drawing isometric line art as SVG strings, and the writer that checks and saves a figure."""
import json
import math
import os
import re
import sys
from pathlib import Path
C = math.cos(math.radians(30))


def f(v):
    s = f"{v:.1f}"
    return s[:-2] if s.endswith(".0") else s


class Fig:
    def __init__(self, ox, oy, sc=1.0):
        self.ox, self.oy, self.sc = ox, oy, sc
        self.out = []

    # projection
    def P(self, x, y, z):
        p = (self.ox + (x - y) * C * self.sc, self.oy + ((x + y) * 0.5 - z) * self.sc)
        self.bb = getattr(self, 'bb', [1e9, 1e9, -1e9, -1e9])
        self.bb = [min(self.bb[0], p[0]), min(self.bb[1], p[1]), max(self.bb[2], p[0]), max(self.bb[3], p[1])]
        return p

    def d(self, pts3, closed=True):
        pts = [self.P(*p) for p in pts3]
        return d2(pts, closed)

    def add(self, s):
        self.out.append(s)

    # primitives
    def path(self, d, cls="", fill=False, extra=""):
        c = cls + (" f" if fill else "")
        self.add(f'<path class="{c.strip()}" d="{d}" pathLength="1"{extra}/>' if c.strip() else f'<path d="{d}" pathLength="1"{extra}/>')

    def hatch(self, d, kind="h"):
        self.add(f'<path class="fl {kind}" d="{d}"/>')

    def poly3(self, pts3, cls="", closed=False, fill=False):
        self.path(self.d(pts3, closed), cls, fill)

    def face(self, pts3, cls="", hatch=None):
        d = self.d(pts3, True)
        self.path(d, cls, True)
        if hatch:
            self.hatch(d, hatch)

    def box(self, x0, x1, y0, y1, z0, z1, cls="", hatch_r="h", hatch_l=None, top=True):
        if top:
            self.face([(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], cls)
        self.face([(x0, y1, z1), (x1, y1, z1), (x1, y1, z0), (x0, y1, z0)], cls, hatch_l)
        self.face([(x1, y0, z1), (x1, y1, z1), (x1, y1, z0), (x1, y0, z0)], cls, hatch_r)

    def circ_pts(self, cx, cy, z, r, a0=0, a1=360, n=32, plane="z"):
        pts = []
        for i in range(n + 1):
            t = math.radians(a0 + (a1 - a0) * i / n)
            if plane == "z":
                pts.append((cx + r * math.cos(t), cy + r * math.sin(t), z))
            elif plane == "y":  # circle in the x-z plane at y=cy ; z is centre height
                pts.append((cx + r * math.cos(t), cy, z + r * math.sin(t)))
            else:  # plane x: circle in y-z plane at x=cx
                pts.append((cx, cy + r * math.cos(t), z + r * math.sin(t)))
        return pts

    def circ(self, cx, cy, z, r, cls="", fill=False, plane="z"):
        self.poly3(self.circ_pts(cx, cy, z, r, plane=plane)[:-1], cls, True, fill)

    def cyl(self, cx, cy, z0, z1, r, cls="", hatch=None):
        """Vertical cylinder."""
        front = self.circ_pts(cx, cy, z0, r, 135, -45, 24)
        back = self.circ_pts(cx, cy, z1, r, -45, -225, 24)
        d = self.d(front + back, True)
        self.path(d, cls, True)
        if hatch:
            # hatch only the right half of the body
            fr = self.circ_pts(cx, cy, z0, r, 45, -45, 10)
            bk = self.circ_pts(cx, cy, z1, r, -45, 45, 10)
            self.hatch(self.d(fr + bk, True), hatch)
        self.circ(cx, cy, z1, r, cls, True)


def d2(pts, closed=False):
    s = "M" + " L".join(f"{f(x)} {f(y)}" for x, y in pts)
    return s + ("Z" if closed else "")



ROOT = Path(__file__).resolve().parents[2]
WIDTHS = {440: 19, 760: 32, 900: 37}  # viewBox width -> r_max, the largest callout radius in figure.css
CALLOUTS = []


def delay(v):
    s = f"{float(v):.2f}".rstrip("0").rstrip(".")
    return s or "0"


def g(inner, p=None, d=None, cls="pt"):
    a = f' class="{cls}"'
    if p:
        a += f' data-p="{p}"'
    if d is not None:
        a += f' style="--d:{delay(d)}s"'
    return f"<g{a}>" + "".join(inner) + "</g>"


def read_parts(name):
    path = ROOT / "src" / "data" / "parts" / f"{name}.json"
    if not path.exists():
        sys.exit(f"{name}: no parts file {path.relative_to(ROOT)}")
    return [{"id": str(r["id"]), "name": r["name"], "href": r.get("href")} for r in json.loads(path.read_text())]


def callout(n, cx, cy, tx, ty, p, d, rows, r=15):
    """Callout n at (cx, cy) with its leader to the target dot (tx, ty); name and link come from the parts row with id p."""
    row = next((x for x in rows if x["id"] == str(p)), None)
    if row is None:
        sys.exit(f"callout {n}: no row with id {p} in the parts file")
    esc = lambda v: v.replace("&", "&amp;").replace('"', "&quot;").replace("<", "&lt;")
    CALLOUTS.append({"n": n, "cx": cx, "cy": cy, "tx": tx, "ty": ty, "r": r})
    ang = math.atan2(ty - cy, tx - cx)
    sx, sy = cx + r * math.cos(ang), cy + r * math.sin(ang)
    lead = f'<path class="ld" d="M{f(sx)} {f(sy)} L{f(tx)} {f(ty)}" pathLength="1"/><circle class="dot" cx="{f(tx)}" cy="{f(ty)}" r="2.6"/>'
    bub = f'<circle class="bub" cx="{f(cx)}" cy="{f(cy)}" r="{r}"/><text x="{f(cx)}" y="{f(cy)}">{n}</text>'
    if row.get("href"):
        head = f'<a class="co" data-p="{p}" style="--d:{delay(d)}s" href="{esc(row["href"])}" aria-label="Part {n}, {esc(row["name"])}">'
        tag = "a"
    else:
        head = f'<g class="co" data-p="{p}" style="--d:{delay(d)}s">'
        tag = "g"
    return f'{head}{lead}<g class="pop">{bub}</g></{tag}>'


def _crosses(a, b):
    def orient(p, q, r):
        return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
    d1, d2_, d3, d4 = orient(*b, a[0]), orient(*b, a[1]), orient(*a, b[0]), orient(*a, b[1])
    return d1 * d2_ < 0 and d3 * d4 < 0


def check_callouts(callouts, W, H):
    """The four layout rules from 04-components.md. Returns the failures; empty means the figure passes."""
    rm = WIDTHS[W]
    bad = []
    for c in callouts:
        dist = math.hypot(c["tx"] - c["cx"], c["ty"] - c["cy"])
        if dist < rm + 6:
            bad.append(f'callout {c["n"]}: rule 2: dot is {dist:.1f} from the centre, needs at least {rm + 6}')
        if c["cx"] - rm < 0 or c["cx"] + rm > W or c["cy"] - rm < 0 or c["cy"] + rm > H:
            bad.append(f'callout {c["n"]}: rule 3: circle of radius {rm} at ({f(c["cx"])}, {f(c["cy"])}) leaves the {W} x {H} viewBox')
    leads = []
    for c in callouts:
        a = math.atan2(c["ty"] - c["cy"], c["tx"] - c["cx"])
        leads.append((c["n"], (c["cx"] + 15 * math.cos(a), c["cy"] + 15 * math.sin(a)), (c["tx"], c["ty"])))
    for i, a in enumerate(callouts):
        for b in callouts[i + 1:]:
            dist = math.hypot(a["cx"] - b["cx"], a["cy"] - b["cy"])
            if dist < 2 * rm + 4:
                bad.append(f'callouts {a["n"]} and {b["n"]}: rule 1: centres are {dist:.1f} apart, need at least {2 * rm + 4}')
    for i, a in enumerate(leads):
        for b in leads[i + 1:]:
            if _crosses(a[1:], b[1:]):
                bad.append(f"callouts {a[0]} and {b[0]}: rule 4: leaders cross")
    return bad


_ATTR = re.compile(r'([\w:-]+)="([^"]*)"')


def to_path(shape):
    """Rewrite a stroked circle, rect, ellipse, line, polyline or polygon element as <path pathLength="1">, keeping its other attributes."""
    tag = re.match(r"<(\w+)", shape).group(1)
    at = dict(_ATTR.findall(shape))
    num = lambda k, default=0.0: float(at.pop(k, default))
    if tag in ("circle", "ellipse"):
        cx, cy = num("cx"), num("cy")
        rx = num("r") if tag == "circle" else num("rx")
        ry = rx if tag == "circle" else num("ry")
        d = f"M{f(cx - rx)} {f(cy)}A{f(rx)} {f(ry)} 0 1 0 {f(cx + rx)} {f(cy)}A{f(rx)} {f(ry)} 0 1 0 {f(cx - rx)} {f(cy)}Z"
        at.pop("r", None)
    elif tag == "rect":
        x, y, w, h = num("x"), num("y"), num("width"), num("height")
        rx = at.pop("rx", None)
        ry = at.pop("ry", None)
        rx, ry = (float(rx) if rx is not None else (float(ry) if ry is not None else 0.0)), (float(ry) if ry is not None else None)
        ry = rx if ry is None else ry
        if rx or ry:
            d = (f"M{f(x + rx)} {f(y)}H{f(x + w - rx)}A{f(rx)} {f(ry)} 0 0 1 {f(x + w)} {f(y + ry)}V{f(y + h - ry)}"
                 f"A{f(rx)} {f(ry)} 0 0 1 {f(x + w - rx)} {f(y + h)}H{f(x + rx)}A{f(rx)} {f(ry)} 0 0 1 {f(x)} {f(y + h - ry)}"
                 f"V{f(y + ry)}A{f(rx)} {f(ry)} 0 0 1 {f(x + rx)} {f(y)}Z")
        else:
            d = f"M{f(x)} {f(y)}H{f(x + w)}V{f(y + h)}H{f(x)}Z"
    elif tag == "line":
        d = f"M{f(num('x1'))} {f(num('y1'))} L{f(num('x2'))} {f(num('y2'))}"
    elif tag in ("polyline", "polygon"):
        nums = [float(v) for v in re.split(r"[\s,]+", at.pop("points").strip())]
        d2s = d2(list(zip(nums[0::2], nums[1::2])), tag == "polygon")
        d = d2s
    else:
        sys.exit(f"to_path: cannot convert <{tag}>")
    at.pop("pathLength", None)
    rest = "".join(f' {k}="{v}"' for k, v in at.items())
    return f'<path{rest} d="{d}" pathLength="1"/>'


_SHAPE = re.compile(r"<(?:circle|rect|ellipse|line|polyline|polygon)\b[^>]*/>")
_PATH = re.compile(r"<path\b(?![^>]*pathLength)([^>]*?)(/?)>")
_CLS = re.compile(r'class="([^"]*)"')
_TAG = re.compile(r"<(/?)g\b[^>]*?(/?)>")


def _classes(el):
    m = _CLS.search(el)
    return set(m.group(1).split()) if m else set()


def _fix_part(part):
    s = _SHAPE.sub(lambda t: t.group(0) if "fl" in _classes(t.group(0)) else to_path(t.group(0)), part)
    return _PATH.sub(lambda t: t.group(0) if "fl" in _classes(t.group(1)) else f'<path{t.group(1)} pathLength="1"{t.group(2)}>', s)


def _undash(el):
    # A dash array is measured against pathLength, so "6 5" on pathLength 1 draws solid.
    return el.replace(' pathLength="1"', "") if _classes(el) & {"dsh", "ax"} else el


def _each_part(body, fn):
    """Apply fn to every <g class="pt"> element, nested groups included."""
    out, i = [], 0
    for m in re.finditer(r'<g class="pt"[^>]*>', body):
        if m.start() < i:
            continue
        depth, end = 0, None
        for t in _TAG.finditer(body, m.start()):
            if t.group(2):
                continue
            depth += -1 if t.group(1) else 1
            if depth == 0:
                end = t.end()
                break
        if end is None:
            sys.exit("unclosed <g class=\"pt\"> in drawing")
        out.append(body[i:m.start()])
        out.append(fn(body[m.start():end]))
        i = end
    out.append(body[i:])
    return "".join(out)


def _check_part(part):
    left = [t for t in _SHAPE.findall(part) if "fl" not in _classes(t)]
    if left:
        sys.exit(f"basic shape left unconverted in a part: {left[0][:60]}")
    return part


def arrow(x0, y0, x1, y1, s=7):
    a = math.atan2(y1 - y0, x1 - x0)
    p1 = (x1 - s * math.cos(a - .4), y1 - s * math.sin(a - .4))
    p2 = (x1 - s * math.cos(a + .4), y1 - s * math.sin(a + .4))
    return f'<path class="fk" d="M{f(x1)} {f(y1)} L{f(p1[0])} {f(p1[1])} L{f(p2[0])} {f(p2[1])}Z" pathLength="1"/>'


def quad(p0, c, p1, n=16):
    pts = []
    for i in range(n + 1):
        t = i / n
        pts.append(((1-t)**2*p0[0] + 2*(1-t)*t*c[0] + t*t*p1[0], (1-t)**2*p0[1] + 2*(1-t)*t*c[1] + t*t*p1[1]))
    return pts


def waves(cx, cy, ang, rs=(8, 15, 22)):
    s = ""
    for r in rs:
        a0, a1 = math.radians(ang - 40), math.radians(ang + 40)
        s += f'<path class="t" d="M{f(cx + r*math.cos(a0))} {f(cy + r*math.sin(a0))} A{r} {r} 0 0 1 {f(cx + r*math.cos(a1))} {f(cy + r*math.sin(a1))}" pathLength="1"/>'
    return s


def save(name, W, H, label, body, cos):
    """Write tools/figures/svg/<name>.svg (or $FIGURES_OUT/<name>.svg), or exit non-zero without writing."""
    calls, CALLOUTS[:] = list(CALLOUTS), []
    if W not in WIDTHS:
        sys.exit(f"{name}: viewBox width {W} is not one of {sorted(WIDTHS)}")
    bad = check_callouts(calls, W, H)
    if bad:
        sys.exit(f"{name}: " + "; ".join(bad))
    inner = _each_part("".join(body), lambda p: _check_part(_fix_part(p)))
    inner = re.sub(r"<(?:path|circle|rect|ellipse|line|polyline|polygon)\b[^>]*>", lambda t: _undash(t.group(0)), inner)
    esc = label.replace("&", "&amp;").replace('"', "&quot;").replace("<", "&lt;")
    svg = f'<svg viewBox="0 0 {W} {H}" data-vbw="{W}" role="img" aria-label="{esc}">' + inner + "".join(cos) + "</svg>"
    svg = re.sub(r"--d:([0-9.]+)s", lambda m: f"--d:{delay(m.group(1))}s", svg)
    drawn = set(re.findall(r'data-p="([^"]*)"', svg))
    wanted = {r["id"] for r in read_parts(name)}
    if drawn != wanted:
        sys.exit(f"{name}: data-p ids {sorted(drawn)} differ from the parts file {sorted(wanted)}")
    groups = set(re.findall(r'<g class="pt" data-p="([^"]*)"', svg))
    if wanted - groups:
        sys.exit(f"{name}: no <g class=\"pt\"> part group for ids {sorted(wanted - groups)}")
    out = Path(os.environ.get("FIGURES_OUT") or Path(__file__).resolve().parent / "svg")
    out.mkdir(parents=True, exist_ok=True)
    (out / f"{name}.svg").write_text(svg)
    print(name, len(svg))
