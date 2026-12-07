import sys, random, math
sys.path.insert(0, '/tmp/proc')
from px import *
from PIL import ImageDraw

OUT = sys.argv[1]
cv = Canvas(270, 480)
d = ImageDraw.Draw(cv.im)
r = random.Random(8)

cv.vgrad(0, 0, 270, 200, [P['sky0'], P['sky1'], P['sky2'], P['sky3']])
for _ in range(70):
    cv.put(r.randrange(270), r.randrange(130), r.choice([P['snow'], P['snow2'], P['lt3']]))
cv.ellipse(214, 46, 11, 11, P['lt3']); cv.ellipse(219, 42, 10, 10, P['sky0'])
cv.glow(212, 48, 30, P['lt3'], .3)
# far silhouettes (church + trees)
d.polygon([(0, 170), (0, 140), (30, 132), (60, 140), (90, 128), (130, 138), (170, 126), (210, 136), (270, 128), (270, 170)], fill=P['sky3'])
d.rectangle([150, 92, 160, 140], fill=P['sky3']); d.polygon([(147, 92), (155, 72), (163, 92)], fill=P['sky3'])
cv.vline(155, 66, 7, P['sky3']); cv.hline(153, 68, 5, P['sky3']); cv.rect(153, 100, 4, 5, P['lt2'])

def house(x, base, w, h, roof, wall, trim, door=False):
    d.rectangle([x, base - h, x + w - 1, base], fill=wall)
    # timber
    for tx in range(x, x + w, 12):
        cv.vline(tx, base - h, h, trim)
    cv.hline(x, base - h // 2, w, trim)
    d.polygon([(x - 5, base - h + 1), (x + w // 2, base - h - roof), (x + w + 4, base - h + 1)], fill=P['red1'])
    d.polygon([(x - 5, base - h + 1), (x + w // 2, base - h - roof), (x + w + 4, base - h + 1), (x + w + 4, base - h - 3), (x + w // 2, base - h - roof - 4), (x - 5, base - h - 3)], fill=P['snow'])
    d.line([(x - 5, base - h + 2), (x + w // 2, base - h - roof + 3), (x + w + 4, base - h + 2)], fill=P['snow2'])
    for wy in (base - h + 8, base - h // 2 + 6):
        for wx in range(x + 5, x + w - 10, 14):
            cv.rect(wx - 1, wy - 1, 10, 12, trim)
            cv.rect(wx, wy, 8, 10, P['lt2']); cv.vline(wx + 4, wy, 10, P['lt0']); cv.hline(wx, wy + 5, 8, P['lt0'])
            cv.rect(wx, wy, 3, 3, P['lt3'])
            cv.hline(wx - 1, wy + 11, 10, P['snow'])
            cv.glow(wx + 4, wy + 5, 14, P['lt2'], .35)
    if door:
        dx = x + w // 2 - 6
        cv.rect(dx, base - 20, 12, 20, P['gr1']); cv.rect(dx + 1, base - 19, 10, 19, P['gr2'])
        cv.ellipse(dx + 6, base - 13, 4, 4, P['gr3']); cv.ellipse(dx + 6, base - 13, 2, 2, P['gr2']); cv.put(dx + 6, base - 9, P['red3'])

BASE = 236
house(-10, BASE, 66, 92, 30, P['cr2'], P['wd2'], True)
house(62, BASE, 58, 76, 26, P['st2'], P['wd1'])
house(126, BASE, 70, 100, 34, P['cr3'], P['wd2'], True)
house(202, BASE, 74, 84, 30, P['red2'], P['wd1'])
# garlands between houses
for (x0, x1, y0) in ((48, 70, 172), (114, 132, 176), (190, 210, 168)):
    for i in range(x0, x1):
        t = (i - x0) / (x1 - x0)
        y = y0 + int(6 * math.sin(t * math.pi))
        cv.put(i, y, P['gr3'])
        if i % 4 == 0: cv.put(i, y + 1, [P['lt2'], P['red3']][(i // 4) % 2])

# ---- ground ----
cv.rect(0, BASE, 270, 244, P['snow2'])
# road band (cobblestone) back, sidewalk front
cv.rect(0, BASE, 270, 4, P['snow'])
for y in range(BASE + 4, 480):
    for x in range(270):
        cv.put(x, y, P['st1'])
yy = BASE + 4; rowh = 4
row = 0
while yy < 480:
    off = (row % 2) * (rowh)
    for x in range(-off, 270, rowh * 2):
        cv.rect(x + 1, yy + 1, rowh * 2 - 2, rowh - 1, P['st2'])
        cv.hline(x + 1, yy + 1, rowh * 2 - 2, P['st3'])
    yy += rowh; rowh = min(14, rowh + 1); row += 1
# snow cover with patches, more snow at edges
for y in range(BASE, 480):
    for x in range(270):
        n = (math.sin(x * .07 + y * .05) + math.sin(x * .023 - y * .09) * 1.3 + math.sin((x + y) * .11) * .6)
        edge = abs(x - 135) / 135
        v = n * .35 + edge * 1.1 - .25 + (0.5 if y < BASE + 10 else 0)
        th = (B4[y % 4][x % 4] / 16 - .5) * .12
        if v > .05 + th:
            cv.put(x, y, P['snow'] if v > .35 + th else P['snow2'])
# footprints
for k in range(10):
    fx = 60 + k * 9 + (k % 2) * 4; fy = 470 - k * 12
    cv.rect(fx, fy, 3, 4, P['snow3'])
# warm light pools from lamps
for lx in (34, 236):
    for y in range(BASE + 4, 480):
        for x in range(lx - 60, lx + 60):
            dd = math.hypot((x - lx) / 60, (y - (BASE + 60)) / 50)
            if dd < 1 and (1 - dd) * 10 > B4[y % 4][x % 4] + .5 and 0 <= x < 270:
                o = cv.px[x, y]
                if o == P['snow']: cv.px[x, y] = P['lt4']
                elif o == P['snow2']: cv.px[x, y] = P['cr']
                elif o == P['st2']: cv.px[x, y] = P['cr3']

# lamp posts
for lx in (34, 236):
    cv.rect(lx - 2, 150, 4, 112, P['ink']); cv.vline(lx - 1, 150, 112, P['st1'])
    cv.rect(lx - 5, 258, 10, 6, P['ink'])
    cv.rect(lx - 7, 130, 14, 20, P['ink']); cv.rect(lx - 5, 133, 10, 15, P['lt2']); cv.rect(lx - 3, 136, 6, 9, P['lt3'])
    d.polygon([(lx - 9, 131), (lx, 122), (lx + 9, 131)], fill=P['ink'])
    cv.hline(lx - 8, 129, 17, P['snow'])
    cv.glow(lx, 140, 34, P['lt2'], .7)
    # wreath ribbon on post
    cv.rect(lx - 3, 170, 7, 4, P['red2']); cv.rect(lx - 1, 174, 2, 4, P['red2'])

# shadow where mailbox stands (mailbox x 105..165, base 280)
cv.dith(100, 274, 70, 9, (0, 0, 0, 0), P['snow3'], lambda i, j: max(0, 1 - ((i - 135) / 35) ** 2 - ((j - 278) / 5) ** 2) * 1.6)
# small snowy bush near front corners
for (bx, by) in ((14, 430), (252, 440)):
    cv.ellipse(bx, by, 18, 12, P['gr1']); cv.ellipse(bx, by - 4, 15, 8, P['gr2'])
    cv.ellipse(bx, by - 9, 13, 4, P['snow'])
    for k in range(5): cv.rect(bx - 10 + k * 5, by - 2 + (k % 2) * 3, 2, 2, P['red3'])

snowflakes(cv, 0, 0, 270, 230, 90, 21, [P['snow'], P['snow2']])
cv.save(OUT)
print('ok')
