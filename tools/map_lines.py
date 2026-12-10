"""Draws the thin line design behind the home-page map and writes public/assets/map-lines.svg.

Run from the project folder:  python3 tools/map_lines.py
The stops below must match STOPS in components/DestinationMap.tsx (same 1480 x 832 map).
Every line is clipped so it never runs through a circle or its label; pieces shorter than about 50 px are dropped.
"""
import math, re
HX, HY = 740, 500
ORB = {  # name: (x, y, size, label)
    'problem': (176, 205, 164, 'PROBLEM & RESEARCH'), 'ai': (470, 299, 140, 'AI & SOUND'),
    'electronics': (1010, 283, 140, 'ELECTRONICS'), 'timeline': (1290, 176, 164, 'TIMELINE'),
    'team': (1206, 454, 118, 'TEAM')}
SOLID, SOFT = .4, .3          # one shade for solid lines, one for dotted/tick marks
rad = math.radians

def blocked(x, y):
    for cx, cy, sz, lab in ORB.values():
        if math.hypot(x - cx, y - cy) < sz / 2 + 40: return True
        w = len(lab) * 12.7 / 2 + 12
        if abs(x - cx) < w and sz / 2 + 4 < y - cy < sz / 2 + 44: return True
    if 575 < x < 905 and 548 < y < 622: return True      # habitat label
    return False

def runs(pts):
    out, cur = [], []
    for p in pts:
        if blocked(*p):
            if len(cur) > 24: out.append(cur)
            cur = []
        else: cur.append(p)
    if len(cur) > 24: out.append(cur)
    return out

dot = lambda x, y, r=2.2: f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="#fff" stroke="none" opacity=".8"/>'
def dia(x, y, k=6, inner=False):
    d = lambda k: f'<path d="M{x-k:.1f} {y:.1f} L{x:.1f} {y-k:.1f} L{x+k:.1f} {y:.1f} L{x:.1f} {y+k:.1f}Z" opacity="{SOLID}"/>'
    return d(k) + (d(k * .5) if inner else '')
def poly(pts, dash='', op=SOLID, ends=True):
    o = ''
    for r in runs(pts):
        o += '<path d="M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in r) + f'" {dash} opacity="{op}"/>'
        if ends: o += dot(*r[0]) + dot(*r[-1])
    return o
def arcpts(cx, cy, r, a0, a1, step=.4):
    n = max(2, int(abs(a1 - a0) / step)); return [(cx + math.cos(rad(a0 + (a1 - a0) * i / n)) * r, cy + math.sin(rad(a0 + (a1 - a0) * i / n)) * r) for i in range(n + 1)]
def linepts(x0, y0, x1, y1):
    n = max(2, int(math.hypot(x1 - x0, y1 - y0) / 2)); return [(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n) for i in range(n + 1)]
def ticks(cx, cy, r, a0, a1, step, l, major=None):
    o = ''; a = a0
    while a <= a1 + 1e-6:
        x0, y0 = cx + math.cos(rad(a)) * r, cy + math.sin(rad(a)) * r
        ll = l * (2 if major and round(a - a0) % major == 0 else 1)
        if not blocked(x0, y0): o += f'<line x1="{x0:.1f}" y1="{y0:.1f}" x2="{cx+math.cos(rad(a))*(r+ll):.1f}" y2="{cy+math.sin(rad(a))*(r+ll):.1f}" opacity="{SOFT}"/>'
        a += step
    return o
def rawarc(cx, cy, r, a0, a1, extra):
    x0, y0 = cx + math.cos(rad(a0)) * r, cy + math.sin(rad(a0)) * r; x1, y1 = cx + math.cos(rad(a1)) * r, cy + math.sin(rad(a1)) * r
    return f'<path d="M{x0:.1f} {y0:.1f} A{r} {r} 0 {1 if (a1-a0) % 360 > 180 else 0} 1 {x1:.1f} {y1:.1f}" {extra}/>', (x0, y0), (x1, y1)

g = ''
# habitat dial
g += f'<circle cx="{HX}" cy="{HY}" r="150" opacity="{SOLID}"/>' + ticks(HX, HY, 150, 0, 355, 5, 5, major=45) + f'<circle cx="{HX}" cy="{HY}" r="186" stroke-dasharray="1 7" opacity="{SOLID}"/>'
for a in (-135, -45, 45, 135):
    p, e0, e1 = rawarc(HX, HY, 206, a - 12, a + 12, f'opacity="{SOLID}"'); g += p + dot(*e0) + dot(*e1)
# level axis with a diamond at each side
g += poly(linepts(78, 372, HX - 222, 372)) + poly(linepts(HX + 222, 372, 1402, 372)) + dia(52, 372, 17, True) + dia(1428, 372, 17, True)
g += f'<path d="M96 364 V380 M1384 364 V380 M112 367 V377 M1368 367 V377" opacity="{SOFT}"/>'
# center line from the emblem to the dial
EX, EY = 740, 62
g += poly(linepts(EX, EY + 38, EX, 192), ends=False) + dia(EX, 200, 8) + poly(linepts(EX, 208, EX, HY - 196), ends=False) + dot(EX, HY - 196)
# orbit arcs around the habitat
g += poly(arcpts(HX, HY, 300, -128, -93.5)) + poly(arcpts(HX, HY, 300, -86.5, -52)) + ticks(HX, HY, 300, -124, -56, 4, 5)
g += poly(arcpts(HX, HY, 400, -138, -94), 'stroke-dasharray="2 7"', SOLID) + poly(arcpts(HX, HY, 400, -86, -42), 'stroke-dasharray="2 7"', SOLID)
# connectors: habitat to the three near stops, then on to the two far stops
for k in ('ai', 'electronics', 'team'):
    x, y = ORB[k][:2]; a = math.atan2(y - HY, x - HX); g += poly(linepts(HX + math.cos(a) * 214, HY + math.sin(a) * 214, x, y))
g += poly(linepts(*ORB['problem'][:2], *ORB['ai'][:2])) + poly(linepts(*ORB['timeline'][:2], *ORB['electronics'][:2]))
# open ring and dotted ring around each stop
START = {'problem': 20, 'ai': 200, 'electronics': -30, 'timeline': 150, 'team': 60}
for k, (x, y, sz, _) in ORB.items():
    r = sz / 2 + 22; a0 = START[k]
    p, e0, e1 = rawarc(x, y, r, a0, a0 + 235, f'opacity="{SOLID}"'); g += p + dot(*e0) + dot(*e1)
    g += rawarc(x, y, r + 11, a0 + 250, a0 + 345, f'stroke-dasharray="1 6" opacity="{SOLID}"')[0]
# emblem
g += f'<circle cx="{EX}" cy="{EY}" r="24" opacity="{SOLID}"/>' + ''.join(f'<line x1="{EX+math.cos(rad(a))*30:.1f}" y1="{EY+math.sin(rad(a))*30:.1f}" x2="{EX+math.cos(rad(a))*34:.1f}" y2="{EY+math.sin(rad(a))*34:.1f}" opacity="{SOFT}"/>' for a in range(0, 360, 15))
pts = ' '.join(f'{EX+math.cos(rad(-90+i*45))*(20 if i%2==0 else 6):.1f},{EY+math.sin(rad(-90+i*45))*(20 if i%2==0 else 6):.1f}' for i in range(8))
g += f'<polygon points="{pts}" opacity=".8"/><path d="M{EX-150} {EY} H{EX-44}" opacity="{SOLID}"/>' + dia(EX - 156, EY, 4)
# horizon arc, level marks low on the Moon, corner brackets
g += rawarc(740, 1458, 1010, -128, -52, f'opacity="{SOFT}"')[0] + ''.join(f'<line x1="{740+math.cos(rad(a))*1010:.1f}" y1="{1458+math.sin(rad(a))*1010:.1f}" x2="{740+math.cos(rad(a))*1017:.1f}" y2="{1458+math.sin(rad(a))*1017:.1f}" opacity="{SOFT}"/>' for a in range(-126, -53, 3))
# (kept low, at y = 786, so they clear the Floor 2 button and its label)
for sx in (-1, 1): g += f'<path d="M{HX+sx*250} 786 H{HX+sx*390}" opacity="{SOLID}"/><path d="M{HX+sx*402} 786 H{HX+sx*460}" stroke-dasharray="3 5" opacity="{SOLID}"/>' + dia(HX + sx * 244, 786, 4)
for x, y, sx, sy in ((30, 118, 1, 1), (1450, 118, -1, 1), (30, 790, 1, -1), (1450, 790, -1, -1)): g += f'<path d="M{x} {y+sy*26} V{y} H{x+sx*26}" opacity="{SOLID}"/><path d="M{x+sx*36} {y} H{x+sx*70}" stroke-dasharray="3 5" opacity="{SOLID}"/>'
svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1480 832" fill="none" stroke="#fff" stroke-width="1">'
       '<style>*{vector-effect:non-scaling-stroke}</style>' + g + '</svg>')
open('public/assets/map-lines.svg', 'w').write(svg)
# The home page draws these as hairlines with no end dots, no corner brackets and no small star
# (the sun medallion in components/SunCrest.tsx sits at the top instead).
svg = re.sub(r'<circle[^>]*fill="#fff"[^>]*/>', '', svg)
svg = re.sub(r'<polygon[^>]*/>', '', svg)
svg = re.sub(r'<circle cx="740" cy="62"[^>]*/>', '', svg)
svg = re.sub(r'<path d="M(30|1450|66|1414) (118|144|790|764)[^>]*/>', '', svg)
svg = svg.replace('stroke-width="1"', 'stroke-width="0.7"', 1)
open('public/assets/map-lines.svg', 'w').write(svg)
print('map-lines.svg', len(svg), 'bytes')
