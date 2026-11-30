from iso import *

NAME = "lg-input-switcher"
rows = read_parts(NAME)

F = Fig(262, 212, .6)
F.out = []
for hx0, hy0, lab in ((-390, -60, "A"), (-240, 60, "B")):
    F.box(hx0, hx0 + 84, hy0, hy0 + 84, 0, 28, "", "h", None)
    F.circ(hx0 + 14, hy0 + 84, 14, 4, "t", True, plane="y")
    F.poly3([(hx0 + 30, hy0 + 84, 18), (hx0 + 70, hy0 + 84, 18)], "w")
    F.poly3([(hx0 + 30, hy0 + 84, 10), (hx0 + 70, hy0 + 84, 10)], "w")
hosts = F.out[:]
F.out = []
F.box(28, 52, -40, -14, 8, 120, "t", "h", None)
F.box(-30, 110, -60, 10, 0, 8, "", "h", None)
F.box(-110, 190, -12, 0, 112, 290, "", "h", None)
F.face([(-98, 0, 122), (178, 0, 122), (178, 0, 280), (-98, 0, 280)], "t")
F.face([(-82, 0, 170), (50, 0, 170), (50, 0, 266), (-82, 0, 266)], "w")
F.poly3([(-82, 0, 254), (50, 0, 254)], "w")
for zz in (238, 226, 214):
    F.poly3([(-70, 0, zz), (10, 0, zz)], "w")
mon = F.out[:]
F.out = []
F.face([(88, 0, 142), (168, 0, 142), (168, 0, 214), (88, 0, 214)], "t")
for zz in (196, 178, 160):
    F.circ(102, 0, zz, 5, "t", True, plane="y")
    F.poly3([(114, 0, zz), (158, 0, zz)], "t")
F.circ(102, 0, 196, 2.5, "fk", False, plane="y")
widget = F.out[:]
F.out = []
F.box(30, 120, 140, 190, 0, 24, "", "h", None)
F.circ(46, 190, 13, 3.5, "fk", False, plane="y")
F.circ(60, 190, 13, 3.5, "t", True, plane="y")
F.face([(88, 190, 8), (110, 190, 8), (110, 190, 18), (88, 190, 18)], "t")
kvm = F.out[:]
F.out = []
F.box(190, 330, 170, 214, 0, 6, "", "h", None)
for i in range(1, 3):
    F.poly3([(198, 170 + i * 14, 6), (322, 170 + i * 14, 6)], "w")
F.cyl(372, 196, 0, 8, 11, "", "h")
inp = F.out[:]


def floor(pts):
    return F.d([(x, y, 0) for x, y in pts], False)


usb = [
    floor([(-306, 0), (-200, 30), (-110, 150), (30, 160)]),
    floor([(-198, 144), (-60, 172), (30, 175)]),
    floor([(190, 192), (150, 175), (120, 170)]),
    floor([(361, 196), (300, 150), (120, 150)]),
]
cab = "".join(f'<path class="t" d="{d}" pathLength="1"/>' for d in usb)
vid1 = f'<path d="{floor([(-156, 90), (-80, 60), (0, 30), (30, 10)])}" pathLength="1"/>'
ddc = f'<path class="b" d="{floor([(-306, -40), (-160, -40), (-40, -30), (28, -27)])}" pathLength="1"/>'
body = [g(hosts, "4", 0), g([cab, vid1], None, .5, "pt"), g([ddc], "6", .6), g(mon, "1", .2), g(widget, "2", .9), g(kvm, "3", .5), g(inp, "5", .7)]
tg = {"1": F.P(190, -6, 250), "2": F.P(168, 0, 190), "3": F.P(120, 165, 12), "4": F.P(-348, 24, 28),
      "5": F.P(260, 214, 3), "6": F.P(-160, -40, 0)}
cos = [callout(1, 414, 40, *tg["1"], "1", 1.6, rows), callout(2, 414, 140, *tg["2"], "2", 1.7, rows), callout(3, 150, 372, *tg["3"], "3", 1.8, rows),
       callout(4, 26, 150, *tg["4"], "4", 1.9, rows), callout(5, 414, 320, *tg["5"], "5", 2.0, rows), callout(6, 150, 36, *tg["6"], "6", 2.1, rows)]
save(NAME, 440, 400, "Isometric drawing: two mini PCs share an LG monitor and a USB KVM; the monitor input follows the KVM over DDC/CI.", body, cos)
