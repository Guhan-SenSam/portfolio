from iso import *

NAME = "gameup"
rows = read_parts(NAME)

# 1 iPhone (front view)
iphone = ('<rect class="b f" x="150" y="100" width="150" height="380" rx="28"/>'
          '<rect class="t" x="160" y="124" width="130" height="332" rx="6"/>'
          '<rect class="fk" x="205" y="108" width="40" height="10" rx="5"/>'
          '<path class="t" d="M205 468h40"/>')

# 2 Android phone (front view)
android = ('<rect class="b f" x="600" y="100" width="150" height="380" rx="14"/>'
           '<rect class="t" x="610" y="124" width="130" height="332" rx="2"/>'
           '<circle class="fk" cx="675" cy="113" r="3.5"/>'
           '<path class="t" d="M650 468h50"/>')

# 3 ranking board on the iPhone screen
rank = ""
for i in range(5):
    y = 136 + i * 62
    rank += f'<rect class="t" x="166" y="{y}" width="118" height="50" rx="4"/>'
    rank += f'<circle class="t" cx="188" cy="{y + 25}" r="9"/>'
    rank += f'<path class="w" d="M206 {y + 17}h50M206 {y + 33}h30"/>'
    rank += f'<rect class="fk" x="206" y="{y + 38}" width="{66 - i * 11}" height="4" rx="2"/>'
rank += '<path class="fl h2" d="M166 136h118v50h-118Z"/>'

# 4 chat thread on the Android screen
chat = ""
for i, (side, w) in enumerate([("l", 80), ("r", 70), ("l", 96), ("r", 56)]):
    y = 140 + i * 66
    x = 620 if side == "l" else 730 - w
    chat += f'<rect class="t f" x="{x}" y="{y}" width="{w}" height="46" rx="10"/>'
    if side == "r":
        chat += f'<path class="fl h2" d="M{x} {y}h{w}v46h-{w}Z"/>'
    chat += f'<path class="w" d="M{x + 10} {y + 16}h{w - 20}M{x + 10} {y + 30}h{(w - 20) * 2 // 3}"/>'
chat += '<rect class="t" x="620" y="414" width="86" height="28" rx="14"/><circle class="t" cx="722" cy="428" r="10"/>'
chat += '<path class="w" d="M632 428h40"/>'

# 5 real-time link: server box and the two dashed links to the phones
F = Fig(450, 330)
F.out = []
F.box(-36, 36, -36, 36, 0, 60, "", "h")
for z in (20, 40):
    F.poly3([(-36, 36, z), (36, 36, z)], "w")
    F.poly3([(36, -36, z), (36, 36, z)], "w")
F.circ(-24, 36, 10, 3, "fk", True, plane="y")
srv = F.out[:]
ll = F.P(-36, 36, 20)
rr = F.P(36, -36, 20)
link = f'<path class="dsh" d="M300 {f(ll[1])} L{f(ll[0])} {f(ll[1])}"/><path class="dsh" d="M{f(rr[0])} {f(rr[1])} L600 {f(rr[1])}"/>'
srv_top = F.P(0, 0, 60)

# 6 native module chip
G = Fig(450, 545)
G.out = []
G.box(-30, 30, -30, 30, 0, 14, "", "h")
G.face([(-14, -14, 14), (14, -14, 14), (14, 14, 14), (-14, 14, 14)], "t")
G.box(-12, 12, -12, 12, 14, 19, "", "h")
for i in range(-20, 24, 10):
    G.poly3([(i, 30, 0), (i, 30, -7)], "t")
    G.poly3([(30, i, 0), (30, i, -7)], "t")
chip = G.out[:]
c0 = G.P(30, -30, 7)
pts = quad(c0, (600, 570), (650, 480))
mod_link = f'<path class="dsh" d="{d2(pts)}"/>'
chip_top = G.P(0, 0, 19)

parts = [g([iphone], "1", 0), g([android], "2", .2), g(srv, "5", .5), g([link], "5", .8),
         g(chip, "6", .7), g([mod_link], "6", 1.0), g([rank], "3", 1.1), g([chat], "4", 1.3)]
cos = [callout(1, 60, 120, 150, 160, "1", 1.6, rows),
       callout(3, 60, 300, 176, 211, "3", 1.7, rows),
       callout(5, 450, 50, srv_top[0], srv_top[1], "5", 1.8, rows),
       callout(2, 840, 120, 750, 170, "2", 1.9, rows),
       callout(4, 840, 300, 716, 232, "4", 2.0, rows),
       callout(6, 300, 590, chip_top[0] - 8, chip_top[1], "6", 2.1, rows)]
save(NAME, 900, 640,
     "Front view of an iPhone showing a ranking list and an Android phone showing a chat thread, joined by dashed links through a server box, with a native module chip beside them.",
     parts, cos)
