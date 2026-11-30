from iso import *

NAME = "claude-terrarium"
rows = read_parts(NAME)

L, T, R, B = 62, 34, 386, 292


def X(x):
    return round(L + (x - 30) * (R - L) / 380, 1)


win = (f'<rect x="{L}" y="{T}" width="{R-L}" height="{B-T}" rx="6" class="b f" pathLength="1"/>'
       f'<path d="M{L} {T+20}H{R}" pathLength="1"/>'
       + "".join(f'<circle class="t" cx="{L+14+i*12}" cy="{T+10}" r="3.6" pathLength="1"/>' for i in range(3))
       + f'<path class="t" d="M{L+16} {T+40}h120M{L+16} {T+52}h150M{L+16} {T+64}h84" pathLength="1"/>'
       + f'<rect class="fk" x="{L+16}" y="{T+72}" width="8" height="11" pathLength="1"/>')
sky = [(30, 262), (54, 262), (54, 254), (70, 254), (70, 246), (86, 246), (86, 254), (102, 254), (102, 262),
       (118, 262), (118, 238), (126, 238), (126, 230), (134, 230), (134, 222), (142, 222), (142, 230), (150, 230), (150, 238), (158, 238), (158, 262),
       (174, 262), (174, 234), (206, 234), (206, 262), (230, 262), (230, 226), (262, 226), (262, 262), (270, 262), (270, 190), (282, 190), (282, 262),
       (310, 262), (310, 170), (318, 170), (318, 146), (322, 146), (322, 170), (330, 170), (330, 262), (346, 262), (346, 200), (366, 200), (366, 262), (410, 262)]
skyd = "M" + " L".join(f"{X(x)} {y}" for x, y in sky)
world = (f'<path class="fl h" d="{skyd} L{X(410)} {B} L{X(30)} {B}Z"/>'
         f'<path class="b" d="{skyd}" pathLength="1"/>'
         f'<path class="t" d="M{X(182)} 242h8v8h-8zM{X(240)} 236h8v8h-8zM{X(352)} 210h6v6h-6zM{X(352)} 226h6v6h-6z" pathLength="1"/>'
         f'<path class="t" d="M{X(275)} 178h6v6h-6zM{X(281)} 164h8v8h-8zM{X(290)} 148h10v10h-10z" pathLength="1"/>')
cx0 = 200
storm = (f'<path class="f" d="M{cx0-40} 104h16v-10h34v10h18v10h10v18H{cx0-50}v-18h10z" pathLength="1"/>'
         + "".join(f'<path class="t" d="M{cx0-36+i*16} 140l-6 14" pathLength="1"/>' for i in range(6) if i != 3)
         + f'<path class="b" d="M{cx0+8} 138l-10 18h10l-8 18" pathLength="1"/>')
gx, gy0, gy1 = R - 26, T + 34, B - 54
gauge = (f'<rect class="t f" x="{gx}" y="{gy0}" width="12" height="{gy1-gy0}" pathLength="1"/>'
         f'<path class="fl h" d="M{gx} {gy0 + (gy1-gy0)*0.4}h12V{gy1}h-12Z"/>'
         + "".join(f'<path class="w" d="M{gx-5} {gy0 + (gy1-gy0)*k/4}h5" pathLength="1"/>' for k in range(1, 4)))
mx, my = R - 96, T + 32
mon = (f'<rect class="t f" x="{mx}" y="{my}" width="56" height="40" pathLength="1"/>'
       + "".join(f'<rect class="fk" x="{mx+8+i*11}" y="{my+34-h}" width="7" height="{h}" pathLength="1"/>' for i, h in enumerate((14, 24, 10, 20))))
body = [g([win], "1", 0), g([world], "2", .4), g([storm], "3", .8), g([gauge], "4", 1.0), g([mon], "5", 1.1)]
cos = [callout(1, 26, 44, L, T + 12, "1", 1.6, rows), callout(2, 26, 300, X(60), 275, "2", 1.7, rows), callout(3, 230, 24, cx0 + 6, 98, "3", 1.8, rows),
       callout(4, 418, 200, gx + 12, 190, "4", 1.9, rows), callout(5, 418, 60, mx + 56, my + 14, "5", 2.0, rows)]
save(NAME, 440, 340, "Front view: a Claude Code session window with a pixel-art world below, a storm overhead, a context gauge and a pixel system monitor.", body, cos)
