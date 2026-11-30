from iso import *

rows = read_parts("hero")

F = Fig(336, 722)
P = F.P
parts = []

# 4  enclosure base (record)
F.out = []
X, Y, H, T = 150, 100, 46, 10
# outer faces
F.face([(X, Y, H), (X, Y, 0), (-X, Y, 0), (-X, Y, H)], "")
F.face([(X, -Y, H), (X, -Y, 0), (X, Y, 0), (X, Y, H)], "", "h")
# top rim (ring)
F.path(F.d([(-X, -Y, H), (X, -Y, H), (X, Y, H), (-X, Y, H)]) + " " + F.d([(-X+T, -Y+T, H), (-X+T, Y-T, H), (X-T, Y-T, H), (X-T, -Y+T, H)]), "", True, ' fill-rule="evenodd"')
# inner far walls + floor edge
F.poly3([(-X+T, Y-T, H), (-X+T, Y-T, 8), (-X+T, -Y+T, 8), (X-T, -Y+T, 8), (X-T, -Y+T, H)], "t")
F.poly3([(-X+T, -Y+T, 8), (-X+T, -Y+T, H)], "t")
F.hatch(F.d([(-X+T, -Y+T, 8), (X-T, -Y+T, 8), (X-T, -Y+T, H), (-X+T, -Y+T, H)]), "h2")
# bosses
for bx, by in [(-120, -70), (120, -70), (-120, 70), (120, 70)]:
    F.cyl(bx, by, 8, 30, 8, "t")
    F.circ(bx, by, 30, 3, "t")
# engraved plate + vents on front face
F.poly3([(-110, Y, 34), (-30, Y, 34), (-30, Y, 14), (-110, Y, 14)], "t", True)
for i in range(6):
    x = 20 + i * 18
    F.poly3([(x, Y, 32), (x + 8, Y, 32)], "w")
    F.poly3([(x, Y, 20), (x + 8, Y, 20)], "w")
base = F.out[:]

# assembly axes and screws (behind the boards)
F.out = []
for bx, by in [(-120, -70), (120, -70), (-120, 70), (120, 70)]:
    F.poly3([(bx, by, 30), (bx, by, 420)], "ax")
axes = F.out[:]
F.out = []
for bx, by in [(-120, 70), (120, 70), (120, -70)]:
    F.cyl(bx, by, 80, 116, 2.4, "t")
    F.cyl(bx, by, 116, 123, 6.5, "", None)
    F.poly3([(bx - 4, by, 123), (bx + 4, by, 123)], "t")
screws = F.out[:]

# 1  main board (tinkering)
F.out = []
z0, z1 = 180, 187
F.box(-140, 140, -90, 90, z0, z1, "", "h")
for hx, hy in [(-120, -70), (120, -70), (-120, 70), (120, 70)]:
    F.circ(hx, hy, z1, 5, "t", True)
# traces
tr = [
    [(-10, -10, z1), (40, -10, z1), (40, 40, z1), (90, 40, z1)],
    [(-10, 0, z1), (30, 0, z1), (30, 60, z1), (60, 60, z1), (60, 78, z1)],
    [(-30, 12, z1), (-30, 50, z1), (0, 50, z1), (0, 78, z1)],
    [(-50, 12, z1), (-50, 78, z1)],
    [(-75, -20, z1), (-110, -20, z1), (-110, 40, z1)],
    [(-35, -38, z1), (-35, -60, z1), (20, -60, z1)],
    [(-5, -38, z1), (-5, -50, z1), (60, -50, z1), (60, -20, z1), (100, -20, z1)],
]
for t in tr:
    F.poly3(t, "w")
# chips
F.box(-75, -15, -38, 12, z1, z1 + 9, "", "h")
for i in range(5):
    F.poly3([(-70 + i * 12, 12, z1 + 3), (-70 + i * 12, 16, z1)], "w")
F.box(20, 55, -78, -58, z1, z1 + 5, "", "h")
F.box(80, 120, 20, 55, z1, z1 + 6, "", "h")
F.box(70, 110, -45, -20, z1, z1 + 4, "", "h")
# capacitors
F.cyl(-110, -50, z1, z1 + 14, 6, "t", "h")
F.cyl(-95, -50, z1, z1 + 14, 6, "t", "h")
# pin header along the front edge
for i in range(10):
    x = -100 + i * 15
    F.poly3([(x, 80, z1), (x, 80, z1 + 12)], "")
board = F.out[:]

# 2  daughter board (shipped work)
F.out = []
z0, z1 = 304, 310
for i in range(6):
    x = 10 + i * 15
    F.poly3([(x, 12, z0), (x, 12, z0 - 14)], "t")
F.box(-10, 120, -85, 20, z0, z1, "", "h")
F.box(10, 60, -70, -30, z1, z1 + 8, "", "h")
F.box(75, 110, -10, 12, z1, z1 + 12, "", "h")
zz = [(80, -75, z1)]
for i in range(6):
    zz.append((90 + (i % 2) * 18, -75 + i * 9, z1))
F.poly3(zz, "w")
F.circ(0, 8, z1, 3.5, "t", True)
F.circ(0, -75, z1, 3.5, "t", True)
daughter = F.out[:]

# 5  display bezel (live figures)
F.out = []
z0, z1 = 424, 438
F.box(-130, 130, -88, 88, z0, z1, "", "h")
F.face([(-105, -64, z1 - 4), (105, -64, z1 - 4), (105, 64, z1 - 4), (-105, 64, z1 - 4)], "t")
for gx in range(-75, 106, 30):
    F.poly3([(gx, -64, z1 - 4), (gx, 64, z1 - 4)], "w")
for gy in (-32, 0, 32):
    F.poly3([(-105, gy, z1 - 4), (105, gy, z1 - 4)], "w")
ys = [40, 30, 34, 18, 22, 4, 10, -8, -2, -20, -14, -34, -28, -46, -40]
trace = [(-100 + i * (200 / (len(ys) - 1)), ys[i], z1 - 4) for i in range(len(ys))]
F.poly3(trace, "tr")
for by in (-50, -20, 10):
    F.circ(118, by, z1, 4, "t", True)
bezel = F.out[:]

# 6  radio module (contact)
F.out = []
z0, z1 = 548, 580
F.box(-45, 45, -32, 32, z0, z1, "", "h")
F.circ(-25, 32, z0 + 16, 4, "t", True, plane="y")
F.poly3([(-5, 32, z0 + 20), (30, 32, z0 + 20)], "w")
F.poly3([(-5, 32, z0 + 12), (22, 32, z0 + 12)], "w")
F.cyl(18, -8, z1, z1 + 10, 9, "t", "h")
coil = []
for i in range(9):
    coil.append((18 + (5 if i % 2 else -5), -8, z1 + 12 + i * 5))
F.poly3(coil, "t")
F.cyl(18, -8, z1 + 10, z1 + 120, 2.4, "")
F.circ(18, -8, z1 + 124, 5, "", True, plane="y")
radio = F.out[:]

# 3  booklet (research)
F.out = []
bx0, bx1, by0, by1, bz0, bz1 = 165, 235, -190, -85, 300, 314
F.box(bx0, bx1, by0, by1, bz0, bz1, "", None, None)
for zz_ in range(bz0 + 2, bz1, 2):
    F.poly3([(bx1, by0, zz_), (bx1, by1, zz_), (bx0, by1, zz_)], "w")
F.poly3([(bx0 + 10, by0 + 12, bz1), (bx1 - 10, by0 + 12, bz1)], "")
F.poly3([(bx0 + 10, by0 + 22, bz1), (bx1 - 24, by0 + 22, bz1)], "t")
F.face([(bx0 + 10, by0 + 36, bz1), (bx1 - 10, by0 + 36, bz1), (bx1 - 10, by1 - 14, bz1), (bx0 + 10, by1 - 14, bz1)], "t", "h")
booklet = F.out[:]

body = [
    g(base, "4", 0.0),
    g(axes, None, 0.2, "axes"),
    g(screws, None, 0.4),
    g(board, "1", 0.6),
    g(daughter, "2", 0.8),
    g(booklet, "3", 1.0),
    g(bezel, "5", 1.2),
    g(radio, "6", 1.4),
]

tgt = {
    "1": P(-45, -13, 196), "2": P(35, -50, 318), "3": P(200, -110, 314),
    "4": P(-70, 100, 24), "5": P(trace[9][0], trace[9][1], 434), "6": P(18, -8, 650),
}

cos = [
    callout(1, 34, 430, *tgt["1"], "1", 1.9, rows),
    callout(2, 726, 300, *tgt["2"], "2", 2.0, rows),
    callout(3, 726, 560, *tgt["3"], "3", 2.1, rows),
    callout(4, 34, 800, *tgt["4"], "4", 2.2, rows),
    callout(5, 34, 250, *tgt["5"], "5", 2.3, rows),
    callout(6, 640, 40, *tgt["6"], "6", 2.4, rows),
]
save("hero", 760, 860, "Exploded view of Guhan SenSam as a device: base enclosure, main board, daughter board, a booklet, display bezel and radio module, each numbered.", body, cos)
