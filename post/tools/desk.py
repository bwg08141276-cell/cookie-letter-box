import sys, random
sys.path.insert(0, '/tmp/proc')
from px import *
from PIL import ImageDraw

OUT = sys.argv[1]
cv = Canvas(270, 480, P['wd1'])
d = ImageDraw.Draw(cv.im)
r = random.Random(3)

# ---- wall: vertical boards ----
for x in range(0, 270, 18):
    cv.rect(x, 0, 18, 215, P['wd1'])
    cv.vline(x, 0, 215, P['wd0'])
    cv.vline(x + 1, 0, 215, P['wd2'])
    for k in range(6):
        gx = x + 4 + r.randrange(12); gy = r.randrange(200)
        cv.vline(gx, gy, 6 + r.randrange(14), P['wd0'])
# wall darker toward top (vignette)
cv.dith(0, 0, 270, 40, P['wd1'], P['wd0'], lambda i, j: (1 - j / 40) * .9)

# ---- window ----
WX, WY, WW, WH = 46, 22, 178, 170
cv.rect(WX - 6, WY - 6, WW + 12, WH + 12, P['wd3'])
cv.frame(WX - 6, WY - 6, WW + 12, WH + 12, P['wd0'])
cv.hline(WX - 5, WY - 5, WW + 10, P['wd5'])
gx, gy, gw, gh = WX + 4, WY + 4, WW - 8, WH - 8
cv.vgrad(gx, gy, gw, gh, [P['sky0'], P['sky1'], P['sky2'], P['sky3']])
# moon
cv.ellipse(gx + 132, gy + 22, 9, 9, P['lt3'])
cv.ellipse(gx + 136, gy + 19, 8, 8, P['sky1'])
cv.glow(gx + 130, gy + 24, 26, P['lt3'], .35)
# stars
for _ in range(40):
    cv.put(gx + r.randrange(gw), gy + r.randrange(70), r.choice([P['snow'], P['snow2'], P['lt3']]))
# distant hill + trees
d.polygon([(gx, gy + 112), (gx + 40, gy + 100), (gx + 90, gy + 108), (gx + 140, gy + 96), (gx + gw, gy + 104), (gx + gw, gy + gh), (gx, gy + gh)], fill=P['snow4'])
for tx in (gx + 8, gx + 22, gx + 150, gx + 160):
    th = 18 + r.randrange(8); ty = gy + 104 - th
    d.polygon([(tx, ty + th), (tx + 6, ty), (tx + 12, ty + th)], fill=P['gr0'])
    cv.put(tx + 6, ty, P['snow2']); cv.hline(tx + 4, ty + 6, 4, P['snow3']); cv.hline(tx + 3, ty + 12, 6, P['snow3'])
# houses
def house(x, base, w, h, roof, wall):
    d.rectangle([x, base - h, x + w - 1, base], fill=wall)
    d.polygon([(x - 3, base - h), (x + w // 2, base - h - roof), (x + w + 2, base - h)], fill=P['snow2'])
    d.line([(x - 3, base - h), (x + w // 2, base - h - roof), (x + w + 2, base - h)], fill=P['snow'])
    for wx in range(x + 3, x + w - 5, 9):
        cv.rect(wx, base - h + 5, 5, 6, P['lt2']); cv.put(wx + 2, base - h + 5, P['lt1']); cv.hline(wx, base - h + 8, 5, P['lt1'])
    cv.glow(x + w // 2, base - h + 8, 14, P['lt2'], .3)
house(gx + 30, gy + 138, 30, 20, 12, P['wd2'])
house(gx + 66, gy + 134, 22, 16, 10, P['st1'])
house(gx + 96, gy + 140, 34, 24, 14, P['red1'])
house(gx + 136, gy + 136, 26, 18, 11, P['wd3'])
d.rectangle([gx, gy + 140, gx + gw - 1, gy + gh - 1], fill=P['snow3'])
cv.dith(gx, gy + 140, gw, gh - 140, P['snow3'], P['snow2'], lambda i, j: (j - gy - 140) / 22)
snowflakes(cv, gx, gy, gw, gh, 180, 11, [P['snow'], P['snow'], P['snow2']])
# frost on glass corners
def frost(cx, cy, sx, sy):
    for j in range(22):
        for i in range(22):
            dd = (i * i + j * j) ** .5 / 22
            if dd < 1:
                cv.dith(cx + sx * i, cy + sy * j, 1, 1, (0, 0, 0, 0), P['snow'] [:3] + (150,), (1 - dd) ** 1.6)
for (cx, cy, sx, sy) in ((gx, gy, 1, 1), (gx + gw - 1, gy, -1, 1), (gx, gy + gh - 1, 1, -1), (gx + gw - 1, gy + gh - 1, -1, -1)):
    frost(cx, cy, sx, sy)
# mullions
mx = gx + gw // 2 - 2; my = gy + gh // 2 - 8
cv.rect(mx, gy, 4, gh, P['wd3']); cv.vline(mx, gy, gh, P['wd4']); cv.vline(mx + 3, gy, gh, P['wd1'])
cv.rect(gx, my, gw, 4, P['wd3']); cv.hline(gx, my, gw, P['wd4']); cv.hline(gx, my + 3, gw, P['wd1'])
# snow piled on mullion and bottom
for (x0, w0, y0) in ((gx, gw, my - 1), (gx, gw, gy + gh - 3)):
    for i in range(x0, x0 + w0):
        hh = 2 + (1 if (i * 7) % 5 == 0 else 0)
        cv.vline(i, y0 - hh + 1, hh, P['snow'])
# sill
cv.rect(WX - 10, WY + WH + 4, WW + 20, 8, P['wd4'])
cv.hline(WX - 10, WY + WH + 4, WW + 20, P['wd5'])
cv.hline(WX - 10, WY + WH + 11, WW + 20, P['wd0'])

# ---- curtains ----
def curtain(x0, w, flip):
    for i in range(w):
        band = (i // 3) % 3
        c = [P['red1'], P['red2'], P['red3']][band] if band != 2 or i % 3 else P['red2']
        for y in range(8, 206):
            # gathered in at tie (y=120)
            pinch = int(max(0, 1 - abs(y - 120) / 50) * w * .45)
            xi = x0 + i if not flip else x0 + w - 1 - i
            edge = x0 + w - 1 - pinch if not flip else x0 + pinch
            if (not flip and xi <= edge) or (flip and xi >= edge):
                cv.put(xi, y, c)
    # shading along inner edge
    for y in range(8, 206):
        pinch = int(max(0, 1 - abs(y - 120) / 50) * w * .45)
        e = x0 + w - 1 - pinch if not flip else x0 + pinch
        cv.put(e, y, P['red0'])
    # tie
    tx = x0 if not flip else x0 + int(w * .45)
    cv.rect(tx, 117, int(w * .55) + 1, 5, P['gold1']); cv.hline(tx, 117, int(w * .55) + 1, P['gold2'])
curtain(22, 34, False)
curtain(214, 34, True)
# rod
cv.rect(16, 6, 238, 3, P['gold1']); cv.hline(16, 6, 238, P['gold2'])
cv.ellipse(16, 7, 3, 3, P['gold2']); cv.ellipse(254, 7, 3, 3, P['gold2'])
# garland with lights
for i in range(30, 241):
    yy = 12 + int(5 * abs(((i - 30) % 70) / 35 - 1) * -1 + 5)
    for k in range(-2, 3):
        cv.put(i, yy + k, P['gr2'] if (i + k) % 3 else P['gr3'])
    cv.put(i, yy - 2, P['gr1'])
    if i % 9 == 0:
        c = [P['red3'], P['lt2'], P['red3'], P['snow']][(i // 9) % 4]
        cv.rect(i, yy, 2, 2, c)
        cv.glow(i, yy, 6, P['lt2'], .3)

# ---- desk ----
DY = 214
cv.rect(0, DY - 4, 270, 4, P['wd0'])
for y in range(DY, 480):
    for x in range(270):
        cv.put(x, y, P['wd2'])
# planks horizontal with grain
r2 = random.Random(9)
py = DY
while py < 462:
    ph = 30 + r2.randrange(10)
    cv.hline(0, py, 270, P['wd1'])
    for k in range(14):
        sx = r2.randrange(270); sy = py + 3 + r2.randrange(max(1, ph - 6)); ln = 20 + r2.randrange(60)
        cv.hline(sx, sy, ln, P['wd1'] if k % 3 else P['wd3'])
    # knot
    kx, ky = r2.randrange(20, 250), py + ph // 2
    cv.ellipse(kx, ky, 4, 2, P['wd1']); cv.ellipse(kx, ky, 2, 1, P['wd0'])
    py += ph
# window light falling on desk (trapezoid, dithered)
for y in range(DY, 400):
    t = (y - DY) / (400 - DY)
    x0 = int(60 - t * 40); x1 = int(210 + t * 40)
    for x in range(x0, x1):
        edge = min(x - x0, x1 - x) / 20
        a = (1 - t) * .55 * min(1, edge)
        if a * 16 > B4[y % 4][x % 4] + .5:
            o = cv.px[x, y]
            cv.px[x, y] = P['wd3'] if o == P['wd2'] else (P['wd4'] if o == P['wd3'] else P['wd2'])
# front edge
cv.rect(0, 462, 270, 18, P['wd1'])
cv.hline(0, 462, 270, P['wd5'])
cv.hline(0, 463, 270, P['wd4'])
cv.hline(0, 466, 270, P['wd0'])
# wall-desk shadow
cv.dith(0, DY, 270, 6, P['wd2'], P['wd0'], lambda i, j: 1 - (j - DY) / 6)

# ---- candle (left back) ----
cx = 36
cv.glow(cx, 186, 34, P['lt2'], .7)
cv.ellipse(cx, 214, 9, 3, P['gold0']); cv.ellipse(cx, 213, 8, 2, P['gold1']); cv.hline(cx - 6, 212, 12, P['gold2'])
cv.rect(cx - 3, 190, 7, 22, P['cr']); cv.vline(cx + 3, 190, 22, P['cr2']); cv.vline(cx - 3, 190, 22, P['snow'])
cv.rect(cx - 3, 190, 7, 2, P['cr2'])
cv.put(cx - 1, 192, P['cr']); cv.vline(cx - 2, 191, 5, P['cr'])
cv.vline(cx, 186, 4, P['ink'])
cv.ellipse(cx + .5, 182, 2.2, 4, P['lt1']); cv.ellipse(cx + .5, 183, 1.2, 2.5, P['lt3'])

# ---- inkwell + quill (right back) ----
ix = 236
cv.ellipse(ix, 214, 8, 2.5, P['wd0'])
cv.rect(ix - 6, 202, 13, 11, P['ink']); cv.rect(ix - 4, 199, 9, 4, P['ink'])
cv.vline(ix - 5, 203, 9, P['st1']); cv.rect(ix - 3, 197, 7, 2, P['gold1'])
for k in range(28):
    qx = ix + 1 + k * .55; qy = 198 - k
    w = 1 if k < 6 else (3 if k < 22 else 2)
    for t in range(w):
        cv.put(qx + t, qy, P['cr'] if t else P['cr2'])
    cv.put(qx - 1, qy, P['cr3'] if k > 6 else None)

# ---- holly sprig near front left ----
def leaf(x, y, flip):
    for k in range(9):
        hh = [1, 2, 3, 3, 3, 3, 2, 2, 1][k]
        xx = x + (k if not flip else -k)
        cv.vline(xx, y - hh // 2, hh, P['gr3'] if k % 3 else P['gr2'])
    cv.hline(min(x, x + (8 if not flip else -8)), y, 9, P['gr1'])
leaf(18, 448, False); leaf(30, 450, True); leaf(16, 442, False)
for (bx, by) in ((22, 447), (25, 449), (21, 451)):
    cv.rect(bx, by, 2, 2, P['red3']); cv.put(bx, by, P['red4'])

cv.save(OUT)
print('ok')
