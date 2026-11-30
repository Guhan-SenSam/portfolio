import math
from iso import *

NAME = "sperax-walkpad"
rows = read_parts(NAME)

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



def walkpad(name="walk", ox=232, oy=214, sc=.68):
    F = Fig(ox, oy, sc)
    # deck
    F.out = []
    for fx, fy in [(-200, 75), (190, 75), (190, -75)]:
        F.box(fx - 12, fx + 12, fy - 10, fy, -8, 0, "t", None)
    F.box(-220, 220, -75, 75, 0, 20, "", "h", None)
    F.poly3([(-220, 75, 10), (220, 75, 10)], "w")
    F.poly3([(-220, 68, 20), (155, 68, 20)], "w")
    F.poly3([(-220, -68, 20), (155, -68, 20)], "w")
    deck = F.out[:]
    F.out = []
    F.face([(-178, -62, 20), (150, -62, 20), (150, 62, 20), (-178, 62, 20)], "")
    for x in range(-160, 150, 16):
        F.poly3([(x, -62, 20), (x, 62, 20)], "w")
    F.circ(-178, 75, 10, 6, "t", True, plane="y")
    belt = F.out[:]
    F.out = []
    F.box(155, 220, -75, 75, 20, 46, "", "h", None)
    F.face([(168, -34, 46), (206, -34, 46), (206, 34, 46), (168, 34, 46)], "t")
    F.face([(174, -26, 46), (200, -26, 46), (200, 6, 46), (174, 6, 46)], "t", "h2")
    F.circ(187, 20, 46, 4, "t", True)
    console = F.out[:]
    # phone
    F.out = []
    F.box(-200, -116, -50, 104, 160, 167, "", "h", None)
    F.face([(-193, -42, 167), (-123, -42, 167), (-123, 96, 167), (-193, 96, 167)], "t")
    F.circ(-158, 10, 167, 24, "t")
    F.poly3(F.circ_pts(-158, 10, 167, 24, 150, 330, 16), "b")
    F.poly3([(-182, 52, 167), (-134, 52, 167)], "t")
    F.poly3([(-182, 64, 167), (-150, 64, 167)], "t")
    F.face([(-182, 76, 167), (-134, 76, 167), (-134, 86, 167), (-182, 86, 167)], "t")
    phone = F.out[:]
    # health connect
    F.out = []
    F.cyl(40, -230, 120, 166, 30, "", "h")
    for zz in (135, 150):
        F.poly3(F.circ_pts(40, -230, zz, 30, 135, -45, 16), "t")
    hc = F.out[:]
    # bluetooth link (screen space)
    a = F.P(-116, 30, 163)
    b = F.P(187, 0, 50)
    c = ((a[0] + b[0]) / 2, min(a[1], b[1]) - 40 * sc)
    pts = quad(a, c, b)
    mid = pts[8]
    link = f'<path class="dsh" d="{d2(pts)}"/>' + waves(mid[0], mid[1] - 2, -90) + f'<circle class="fk" cx="{f(mid[0])}" cy="{f(mid[1])}" r="3" pathLength="1"/>'
    # sync arrow phone -> HC
    p0 = F.P(-150, -50, 166)
    p1 = F.P(10, -230, 150)
    sync = f'<path class="t" d="M{f(p0[0])} {f(p0[1])} L{f(p1[0]-4)} {f(p1[1]+2)}" pathLength="1"/>' + arrow(p0[0], p0[1], p1[0] - 4, p1[1] + 2)
    body = [g(deck, "1", 0), g(belt, "2", .3), g(console, "3", .6), g(phone, "4", .8), g([link], "5", 1.1), g(hc + [sync], "6", 1.2)]
    tg = {"1": F.P(-60, 75, 12), "2": F.P(-40, 0, 20), "3": F.P(187, -10, 46), "4": F.P(-158, 10, 167),
          "5": mid, "6": F.P(40, -200, 140)}
    return F, body, tg


F, body, tg = walkpad()
cos = [callout(1, 30, 300, *tg["1"], "1", 1.7, rows), callout(2, 196, 318, *tg["2"], "2", 1.8, rows), callout(3, 412, 300, *tg["3"], "3", 1.9, rows),
       callout(4, 26, 70, *tg["4"], "4", 2.0, rows), callout(5, 258, 50, *tg["5"], "5", 2.1, rows), callout(6, 414, 34, *tg["6"], "6", 2.2, rows)]
save(NAME, 440, 340, "Isometric drawing: a phone running sperax-walkpad controls a Sperax walking pad over Bluetooth and writes steps to Health Connect.", body, cos)
