from iso import *

NAME = "sperax-walkpad-exploded"
rows = read_parts(NAME)

OX, OY, SC = 410, 600, 1.0
F = Fig(OX, OY, SC)
P = F.P

# 3 frame (tray)
F.out = []
X0, X1, Y, H, T = -240, 240, 85, 22, 9
F.face([(X1, Y, H), (X1, Y, 0), (X0, Y, 0), (X0, Y, H)], "")
F.face([(X1, -Y, H), (X1, -Y, 0), (X1, Y, 0), (X1, Y, H)], "", "h")
F.path(F.d([(X0, -Y, H), (X1, -Y, H), (X1, Y, H), (X0, Y, H)]) + " " + F.d([(X0+T, -Y+T, H), (X0+T, Y-T, H), (X1-T, Y-T, H), (X1-T, -Y+T, H)]), "", True, ' fill-rule="evenodd"')
F.poly3([(X0+T, Y-T, H), (X0+T, Y-T, 6), (X0+T, -Y+T, 6), (X1-T, -Y+T, 6), (X1-T, -Y+T, H)], "t")
F.hatch(F.d([(X0+T, -Y+T, 6), (X1-T, -Y+T, 6), (X1-T, -Y+T, H), (X0+T, -Y+T, H)]), "h2")
for rx in (-130, -20, 90):
    F.poly3([(rx, -Y+T, 6), (rx, Y-T, 6)], "t")
    F.poly3([(rx + 8, -Y+T, 6), (rx + 8, Y-T, 6)], "w")
for fx in (-215, 215):
    F.box(fx - 14, fx + 14, Y - 12, Y, -10, 0, "t", None)
F.circ(X0 + 24, Y, 11, 6, "t", True, plane="y")
frame = F.out[:]

# 4 motor: horizontal cylinder along y, in the frame
F.out = []
cx, cz, r, y0, y1 = 190, 44, 20, -48, 48
back = F.circ_pts(cx, y0, cz, r, 0, 360, 28, plane="y")
front = F.circ_pts(cx, y1, cz, r, 0, 360, 28, plane="y")
# silhouette: extreme points perpendicular to the extrusion direction on screen
dirx, diry = -C, 0.5
def perp(p):
    s = P(*p)
    return s[0] * diry - s[1] * dirx
ib = max(range(28), key=lambda i: perp(back[i])); ia = min(range(28), key=lambda i: perp(back[i]))
body = [back[ia], front[ia], front[ib], back[ib]]
F.path(F.d(body), "", True)
F.hatch(F.d([back[ib], front[ib], front[(ib + 7) % 28], back[(ib + 7) % 28]]), "h")
F.poly3(front[:-1], "", True, True)
F.circ(cx, y1, cz, 7, "t", True, plane="y")
F.circ(cx, y1 + 6, cz, 4, "", True, plane="y")
for k in range(4):
    a = math.radians(45 + k * 90)
    F.poly3([(cx + 10 * math.cos(a), y1, cz + 10 * math.sin(a)), (cx + 16 * math.cos(a), y1, cz + 16 * math.sin(a))], "w")
motor = F.out[:]

# 5 controller board with radio
F.out = []
for px, py in [(80, -50), (140, 20)]:
    F.poly3([(px, py, 22), (px, py, 80)], "ax")
F.box(70, 150, -60, 30, 80, 86, "", "h")
F.box(85, 120, -45, -10, 86, 93, "", "h")
zz = [(128, -50, 86)]
for i in range(7):
    zz.append((132 + (i % 2) * 12, -50 + i * 8, 86))
F.poly3(zz, "t")
for i in range(5):
    F.poly3([(80 + i * 8, 22, 86), (80 + i * 8, 22, 92)], "t")
board = F.out[:]

# axes for the deck/belt
F.out = []
for ax_, ay in [(-220, 72), (160, 72), (160, -72), (-220, -72)]:
    F.poly3([(ax_, ay, 22), (ax_, ay, 280)], "ax")
F.poly3([(204, 0, 64), (204, 0, 380)], "ax")
axes = F.out[:]

# 2 deck board
F.out = []
F.box(-220, 160, -72, 72, 150, 164, "", "h")
for hx, hy in [(-200, 55), (140, 55), (140, -55), (-200, -55)]:
    F.circ(hx, hy, 164, 4, "t", True)
F.poly3([(-220, 72, 157), (160, 72, 157)], "w")
deck = F.out[:]

# 1 belt (loop, drawn as a thin band with slats)
F.out = []
F.box(-212, 152, -66, 66, 272, 277, "", "h")
for x in range(-196, 152, 14):
    F.poly3([(x, -66, 277), (x, 66, 277)], "w")
belt = F.out[:]

# 6 hood with console
F.out = []
F.box(168, 240, -85, 85, 380, 414, "", "h")
F.face([(182, -36, 414), (226, -36, 414), (226, 36, 414), (182, 36, 414)], "t")
F.face([(188, -28, 414), (220, -28, 414), (220, 8, 414), (188, 8, 414)], "t", "h2")
F.circ(204, 22, 414, 4.5, "t", True)
for zz_ in (398, 392):
    F.poly3([(168, 85, zz_), (210, 85, zz_)], "w")
hood = F.out[:]

# 7 phone
F.out = []
F.box(-300, -210, -110, 60, 360, 368, "", "h", None)
F.face([(-292, -100, 368), (-218, -100, 368), (-218, 52, 368), (-292, 52, 368)], "t")
F.circ(-255, -40, 368, 28, "t")
F.poly3(F.circ_pts(-255, -40, 368, 28, 150, 330, 18), "b")
for i, w in enumerate((48, 30)):
    F.poly3([(-280, 4 + i * 13, 368), (-280 + w, 4 + i * 13, 368)], "t")
F.face([(-280, 32, 368), (-230, 32, 368), (-230, 43, 368), (-280, 43, 368)], "t")
phone = F.out[:]

# 8 Health Connect
F.out = []
F.cyl(60, -330, 330, 384, 36, "", "h")
for zz_ in (348, 366):
    F.poly3(F.circ_pts(60, -330, zz_, 36, 135, -45, 16), "t")
hc = F.out[:]

a = P(-210, -20, 364)
b = P(132, -40, 92)
c = ((a[0] + b[0]) / 2 + 40, min(a[1], b[1]) - 30)
pts = quad(a, c, b)
mid = pts[7]
link = f'<path class="dsh" d="{d2(pts)}"/>' + waves(mid[0], mid[1] - 2, -90, (9, 17, 25)) + f'<circle class="fk" cx="{f(mid[0])}" cy="{f(mid[1])}" r="3.4" pathLength="1"/>'
p0 = P(-240, -110, 366)
p1 = P(24, -330, 356)
sync = f'<path class="t" d="M{f(p0[0])} {f(p0[1])} L{f(p1[0])} {f(p1[1])}" pathLength="1"/>' + arrow(p0[0], p0[1], p1[0], p1[1], 9)

parts = [g(frame, "3", 0), g(motor, "4", .3), g(board, "5", .5), g(axes, None, .6, "axes"), g(deck, "2", .7),
         g(hood, "6", .9), g(belt, "1", 1.0), g(phone, "7", 1.2), g([link], "5", 1.5), g(hc + [sync], "8", 1.4)]
tg = {"1": P(-120, 66, 274), "2": P(-100, 72, 157), "3": P(-100, 85, 11), "4": P(cx, y1, cz + 14),
      "5": P(100, -30, 93), "6": P(240, 0, 398), "7": P(-255, -40, 368), "8": P(60, -294, 357)}
pos = {"1": (40, 300), "2": (40, 430), "3": (40, 600), "4": (860, 690), "5": (860, 570), "6": (860, 300), "7": (40, 90), "8": (860, 110)}
cos = [callout(int(k), *pos[k], *tg[k], k, 2.1 + (int(k) - 1) * .08, rows) for k in pos]
save(NAME, 900, 790,
     "Exploded view of a Sperax walking pad: belt, deck board, frame, motor, controller board with Bluetooth radio and hood, with the phone running sperax-walkpad and Health Connect.",
     parts, cos)
