from iso import *

NAME = "software-foundry"
rows = read_parts(NAME)

F = Fig(430, 290)
P = F.P


def term(cx, cy, z, w=26, h=22, lines=2, mark=None):
    x0, x1, y0, y1 = cx - w / 2, cx + w / 2, cy - 4, cy + 4
    F.box(x0, x1, y0, y1, z, z + h, "", "h")
    F.face([(x0 + 3, y1, z + h - 3), (x1 - 3, y1, z + h - 3), (x1 - 3, y1, z + 3), (x0 + 3, y1, z + 3)], "t")
    for i in range(lines):
        F.poly3([(x0 + 6, y1, z + h - 8 - i * 5), (x1 - 8 - i * 4, y1, z + h - 8 - i * 5)], "w")
    if mark == "ring":
        F.circ(cx, y1, z + 9, 4, "t", plane="y")
    elif mark == "bar":
        F.poly3([(x0 + 6, y1, z + 6), (x1 - 6, y1, z + 6)], "t")


def desk(x0, x1, y0, y1, h=22):
    F.box(x0, x1, y0, y1, 0, h, "", "h")
    for lx in (x0 + 4, x1 - 4):
        F.poly3([(lx, y1, 0), (lx, y1, h)], "w")


# 7 issue tracker: a board of cards at the back
F.out = []
bx0, bx1, by = -150, -40, -215
F.box(bx0, bx1, by, by + 6, 40, 110, "", "h")
for i in range(3):
    cx0 = bx0 + 8 + i * 34
    F.poly3([(cx0, by + 6, 104), (cx0, by + 6, 46)], "w")
    for j in range(3 - (i % 2)):
        F.face([(cx0 + 4, by + 6, 98 - j * 20), (cx0 + 26, by + 6, 98 - j * 20), (cx0 + 26, by + 6, 82 - j * 20), (cx0 + 4, by + 6, 82 - j * 20)], "t")
for lx in (bx0 + 14, bx1 - 14):
    F.poly3([(lx, by + 3, 0), (lx, by + 3, 40)], "")
tracker = F.out[:]

# 1 orchestrator: desk and console
F.out = []
desk(-350, -270, -45, 45)
term(-310, 0, 22, 54, 40, 3)
F.box(-292, -278, 20, 36, 22, 26, "", "h")
orch = F.out[:]

# 2 debate panel: round table with three debater terminals
F.out = []
F.cyl(-170, 0, 0, 24, 62, "", "h")
for tx, ty, mk in [(-190, -42, None), (-140, -30, "ring"), (-200, 20, "bar")]:
    term(tx, ty, 24, 24, 20, 2, mk)
debate = F.out[:]

# 3 thread masters
F.out = []
masters = [(0, -105), (0, 0), (0, 105)]
for mx, my in masters:
    F.box(mx - 10, mx + 10, my - 8, my + 8, 0, 26, "", "h")
    term(mx, my, 26, 26, 20, 2)
tm = F.out[:]

# 4 workers: small boxes stacked in front of each master
F.out = []
for mx, my in masters:
    for wx, n in [(46, 2), (82, 1)]:
        for k in range(n):
            F.box(wx - 11, wx + 11, my - 11, my + 11, k * 18, k * 18 + 18, "", "h")
            F.poly3([(wx - 5, my + 11, k * 18 + 9), (wx + 5, my + 11, k * 18 + 9)], "w")
workers = F.out[:]

# 5 reviewer station
F.out = []
desk(170, 230, -45, 45)
term(200, -18, 22, 28, 22, 2, "ring")
F.cyl(200, 24, 22, 28, 9, "t")
F.circ(200, 24, 36, 11, "t", True, plane="y")
F.poly3([(206, 24, 28), (214, 24, 24)], "t")
reviewer = F.out[:]

# 6 running product: an app window
F.out = []
F.box(300, 312, -50, 50, 0, 8, "", "h")
F.box(298, 308, -42, 42, 8, 118, "", "h")
F.face([(308, -36, 112), (308, 36, 112), (308, 36, 18), (308, -36, 18)], "t", "h2")
F.face([(308, -36, 112), (308, 36, 112), (308, 36, 98), (308, -36, 98)], "t")
for k in range(3):
    F.circ(308, -28 + k * 8, 105, 2.2, "t", plane="x")
for i in range(4):
    F.poly3([(308, -28, 84 - i * 12), (308, 14 - (i % 2) * 14, 84 - i * 12)], "w")
product = F.out[:]

# axes
F.out = []
links = []
a = P(-310, 0, 50)
b = P(-170, 0, 50)
links.append(d2(quad(a, ((a[0] + b[0]) / 2, min(a[1], b[1]) - 40), b)))
a = P(-170, 0, 50)
b = P(0, -105, 50)
links.append(d2(quad(a, ((a[0] + b[0]) / 2, min(a[1], b[1]) - 50), b)))
a = P(0, 0, 50)
b = P(200, 0, 50)
links.append(d2(quad(a, ((a[0] + b[0]) / 2, min(a[1], b[1]) - 60), b)))
a = P(200, -18, 60)
b = P(308, 0, 80)
links.append(d2(quad(a, ((a[0] + b[0]) / 2, min(a[1], b[1]) - 30), b)))
link = [f'<path class="dsh" d="{d}"/>' for d in links]

parts = [g(tracker, "7", 0), g(orch, "1", .2), g(debate, "2", .5), g(tm, "3", .8), g(workers, "4", 1.0),
         g(reviewer, "5", 1.2), g(product, "6", 1.4), g(link, None, 1.6)]

tg = {"1": P(-310, 4, 40), "2": P(-170, 0, 24), "3": P(0, 105, 40), "4": P(82, 105, 18),
      "5": P(200, 4, 44), "6": P(308, 20, 70), "7": P(-95, -209, 85)}
pos = {"1": (50, 60), "2": (230, 45), "3": (150, 450), "4": (340, 480), "5": (570, 470), "6": (850, 340), "7": (680, 45)}
cos = [callout(int(k), *pos[k], *tg[k], k, 2.0 + (int(k) - 1) * .08, rows) for k in pos]
save(NAME, 900, 520,
     "A software foundry run: an orchestrator console, a debate table with three debater terminals, three thread masters each with a stack of workers, a reviewer station inspecting a running product, and an issue tracker board.",
     parts, cos)
