import sys, random
sys.path.insert(0, '/tmp/proc')
from px import *
from PIL import ImageDraw

OUT = sys.argv[1]
cv = Canvas(270, 480, P['gr1'])
d = ImageDraw.Draw(cv.im)
r = random.Random(5)

# ---- wallpaper ----
cv.rect(0, 0, 270, 240, P['gr1'])
for y in range(36, 176, 10):
    for x in range((y // 10) % 2 * 6, 270, 12):
        cv.put(x, y, P['gr3']); cv.put(x - 1, y + 1, P['gr2']); cv.put(x + 1, y + 1, P['gr2']); cv.put(x, y + 2, P['gr3'])
for x in range(0, 270, 24):
    cv.vline(x, 30, 146, P['gr0'])
# wainscot
cv.rect(0, 172, 270, 70, P['wd2'])
cv.hline(0, 172, 270, P['wd4']); cv.hline(0, 173, 270, P['wd5']); cv.hline(0, 176, 270, P['wd1'])
for x in range(4, 270, 38):
    cv.rect(x, 182, 30, 50, P['wd1']); cv.rect(x + 1, 183, 28, 48, P['wd2'])
    cv.hline(x + 1, 183, 28, P['wd3']); cv.vline(x + 1, 183, 48, P['wd3'])

# ---- ceiling beams ----
cv.rect(0, 0, 270, 30, P['wd1'])
for x in range(0, 270, 45):
    cv.rect(x, 0, 12, 30, P['wd0'])
cv.rect(0, 26, 270, 6, P['wd3']); cv.hline(0, 26, 270, P['wd4']); cv.hline(0, 31, 270, P['wd0'])

# ---- window (left, arched) ----
WX, WY, WW, WH = 22, 66, 44, 96
d.rectangle([WX - 4, WY + 10, WX + WW + 3, WY + WH + 4], fill=P['wd3'])
d.ellipse([WX - 4, WY - 4, WX + WW + 3, WY + 26], fill=P['wd3'])
d.rectangle([WX, WY + 10, WX + WW - 1, WY + WH], fill=P['sky1'])
d.ellipse([WX, WY, WX + WW - 1, WY + 22], fill=P['sky1'])
cv.vgrad(WX, WY + 8, WW, WH - 8, [P['sky1'], P['sky2'], P['sky3']])
d.polygon([(WX, WY + 80), (WX + 20, WY + 72), (WX + WW, WY + 78), (WX + WW, WY + WH), (WX, WY + WH)], fill=P['snow3'])
d.polygon([(WX + 26, WY + 76), (WX + 33, WY + 54), (WX + 40, WY + 76)], fill=P['gr0'])
for k in range(3): cv.hline(WX + 31 - k, WY + 60 + k * 5, 5 + k * 2, P['snow3'])
snowflakes(cv, WX, WY + 4, WW, WH - 6, 40, 4, [P['snow'], P['snow2']])
cv.rect(WX + WW // 2 - 1, WY, 3, WH, P['wd3']); cv.rect(WX, WY + 44, WW, 3, P['wd3'])
cv.rect(WX - 6, WY + WH + 2, WW + 12, 5, P['wd4']); cv.hline(WX - 6, WY + WH + 2, WW + 12, P['wd5'])
# little wreath under window? -> on wall at right of window
# ---- pigeonhole shelf ----
SX, SY, SW, SH = 80, 70, 112, 98
cv.rect(SX - 4, SY - 4, SW + 8, SH + 8, P['wd3'])
cv.frame(SX - 4, SY - 4, SW + 8, SH + 8, P['wd0'])
cv.hline(SX - 3, SY - 3, SW + 6, P['wd5'])
cols, rows = 6, 4
cw, ch = SW // cols, SH // rows
for j in range(rows):
    for i in range(cols):
        x, y = SX + i * cw, SY + j * ch
        cv.rect(x + 1, y + 1, cw - 2, ch - 2, P['wd0'])
        cv.hline(x + 1, y + 1, cw - 2, P['ink'])
        k = r.random()
        if k < .75:
            n = 1 + r.randrange(3)
            for m in range(n):
                ew = cw - 6 - r.randrange(3); eh = 6 + r.randrange(4)
                ex = x + 3 + r.randrange(2); ey = y + ch - 2 - eh - m * 3
                col = r.choice([P['cr'], P['cr'], P['cr2'], P['red2'], P['gr3'], P['snow']])
                cv.rect(ex, ey, ew, eh, col)
                cv.hline(ex, ey, ew, P['cr3'] if col in (P['cr'], P['snow']) else P['ink'])
                if col == P['cr'] and r.random() < .5:
                    cv.rect(ex + ew - 4, ey + 2, 2, 2, P['red2'])
        elif k < .9:
            # parcel with string
            pw, ph = cw - 6, ch - 8
            px_, py_ = x + 3, y + ch - 2 - ph
            cv.rect(px_, py_, pw, ph, P['cr3']); cv.hline(px_, py_, pw, P['cr2'])
            cv.vline(px_ + pw // 2, py_, ph, P['red2']); cv.hline(px_, py_ + ph // 2, pw, P['red2'])
    # shelf board
for j in range(1, rows):
    cv.rect(SX, SY + j * ch - 1, SW, 2, P['wd4'])
for i in range(1, cols):
    cv.rect(SX + i * cw - 1, SY, 2, SH, P['wd3'])
# sign
cv.rect(106, 42, 58, 20, P['gold1'])
cv.rect(108, 44, 54, 16, P['red1'])
cv.hline(108, 44, 54, P['red2'])
cv.text(118, 47, 'POST', P['cr'], 2)
cv.vline(112, 32, 10, P['gold0']); cv.vline(157, 32, 10, P['gold0'])

# ---- wreath on wall, right of shelf ----
wx, wy = 215, 70
for a in range(0, 360, 6):
    import math
    for rr in (9, 10, 11, 12):
        x = wx + math.cos(math.radians(a)) * rr; y = wy + math.sin(math.radians(a)) * rr
        cv.put(x, y, P['gr3'] if (a // 6 + rr) % 3 else P['gr2'])
for a in range(0, 360, 45):
    x = wx + math.cos(math.radians(a)) * 10.5; y = wy + math.sin(math.radians(a)) * 10.5
    cv.rect(x, y, 2, 2, P['red3'])
cv.rect(wx - 4, wy + 9, 9, 4, P['red2']); cv.rect(wx - 6, wy + 12, 3, 6, P['red2']); cv.rect(wx + 4, wy + 12, 3, 6, P['red2'])
cv.rect(wx - 1, wy + 9, 3, 4, P['red3'])

# ---- christmas tree (right) ----
TX, TB = 226, 236
cv.glow(TX, 170, 46, P['lt2'], .35)
layers = [(118, 10), (132, 15), (148, 20), (166, 25), (186, 29), (208, 33)]
for (ty, half) in layers:
    hh = 24
    d.polygon([(TX - half, ty + hh), (TX, ty), (TX + half, ty + hh)], fill=P['gr2'])
    d.line([(TX, ty), (TX + half, ty + hh)], fill=P['gr1'])
    for k in range(-half, half, 3):
        cv.put(TX + k, ty + hh, P['gr1'])
    cv.hline(TX - half + 3, ty + hh - 1, half, P['gr3'])
rr = random.Random(2)
for _ in range(40):
    y = rr.randrange(124, 232)
    half = 4 + (y - 118) * 0.29
    x = TX + rr.uniform(-half * .8, half * .8)
    c = rr.choice([P['red3'], P['lt2'], P['gold2'], P['snow'], P['red3']])
    cv.rect(x, y, 2, 2, c)
# garland spiral
for y in range(130, 230, 2):
    half = 4 + (y - 118) * 0.29
    t = ((y - 130) % 34) / 34
    x = TX - half * .8 + t * half * 1.6
    cv.put(x, y, P['gold2'])
# star
cv.rect(TX - 1, 110, 3, 9, P['gold2']); cv.rect(TX - 4, 113, 9, 3, P['gold2']); cv.put(TX, 109, P['gold3']); cv.rect(TX - 1, 113, 3, 3, P['gold3'])
cv.glow(TX, 114, 10, P['gold3'], .5)
cv.rect(TX - 3, 240, 7, 6, P['wd1'])

# ---- pendant lamps ----
for lx in (70, 200):
    cv.vline(lx, 32, 18, P['ink'])
    cv.glow(lx, 58, 40, P['lt2'], .5)
    d.polygon([(lx - 8, 58), (lx - 3, 50), (lx + 3, 50), (lx + 8, 58)], fill=P['gr2'])
    cv.hline(lx - 8, 58, 17, P['gr3'])
    cv.rect(lx - 2, 59, 5, 3, P['lt3'])

# ---- garland along ceiling ----
for i in range(0, 270):
    yy = 34 + int(6 * (1 - abs(((i % 54) / 27) - 1)))
    for k in range(-2, 2):
        cv.put(i, yy + k, P['gr2'] if (i + k) % 3 else P['gr3'])
    if i % 54 == 27:
        cv.rect(i - 3, yy, 7, 4, P['red2']); cv.rect(i - 1, yy + 1, 3, 2, P['red3']); cv.rect(i - 3, yy + 4, 2, 4, P['red2']); cv.rect(i + 2, yy + 4, 2, 4, P['red2'])
    elif i % 9 == 0:
        c = [P['lt2'], P['red3'], P['snow'], P['lt2']][(i // 9) % 4]
        cv.rect(i, yy + 1, 2, 2, c)
        cv.glow(i, yy + 1, 5, P['lt2'], .3)

# ---- floor ----
FY = 240
cv.rect(0, FY, 270, 240, P['wd2'])
VX, VY = 135, 150  # vanishing point
for k in range(-12, 13):
    xb = 135 + k * 34
    d.line([(VX + (xb - VX) * (FY - VY) / (480 - VY), FY), (xb, 480)], fill=P['wd1'])
yy = FY; step = 6
while yy < 480:
    cv.hline(0, int(yy), 270, P['wd1'])
    yy += step; step *= 1.25
cv.dith(0, FY, 270, 30, P['wd2'], P['wd1'], lambda i, j: 1 - (j - FY) / 30)
# rug
d.polygon([(60, 360), (210, 360), (236, 476), (34, 476)], fill=P['red1'])
d.polygon([(66, 365), (204, 365), (226, 470), (44, 470)], outline=P['gold1'])
d.polygon([(72, 371), (198, 371), (218, 464), (52, 464)], fill=P['red2'])
for y in range(380, 460, 14):
    for x in range(70, 210, 14):
        cv.put(x + (y // 14) % 2 * 7, y, P['gold1'])

# ---- counter ----
CX, CW, CT = 30, 210, 246
cv.dith(CX - 6, CT + 86, CW + 12, 8, (0, 0, 0, 0), (20, 10, 6, 140), .6)
cv.rect(CX, CT + 8, CW, 82, P['wd2'])
for i in range(4):
    px_ = CX + 8 + i * 50
    cv.rect(px_, CT + 18, 44, 62, P['wd1']); cv.rect(px_ + 1, CT + 19, 42, 60, P['wd3'])
    cv.rect(px_ + 4, CT + 22, 36, 54, P['wd2'])
    cv.hline(px_ + 1, CT + 19, 42, P['wd4']); cv.vline(px_ + 1, CT + 19, 60, P['wd4'])
# brass mail slot in center panels
cv.rect(CX + 88, CT + 40, 34, 8, P['gold1']); cv.rect(CX + 90, CT + 43, 30, 2, P['ink']); cv.hline(CX + 88, CT + 40, 34, P['gold3'])
cv.text(CX + 94, CT + 54, 'POST', P['gold2'])
# counter top
cv.rect(CX - 6, CT, CW + 12, 9, P['wd4'])
cv.hline(CX - 6, CT, CW + 12, P['wd5']); cv.hline(CX - 6, CT + 8, CW + 12, P['wd0'])
cv.rect(CX - 4, CT + 9, CW + 8, 2, P['wd1'])
# garland on counter front
for i in range(CX, CX + CW):
    yy = CT + 11 + int(5 * (1 - abs(((i - CX) % 52) / 26 - 1)))
    for k in range(-1, 2):
        cv.put(i, yy + k, P['gr2'] if (i + k) % 3 else P['gr3'])
    if (i - CX) % 52 == 0:
        cv.rect(i - 2, yy - 2, 5, 4, P['red3'])
# items on counter: bell
bx = 66
cv.ellipse(bx, CT - 1, 8, 2, P['gold0'])
d.pieslice([bx - 7, CT - 13, bx + 7, CT + 1], 180, 360, fill=P['gold1'])
cv.vline(bx - 4, CT - 9, 5, P['gold3']); cv.rect(bx - 1, CT - 9, 3, 2, P['gold2'])
cv.rect(bx - 1, CT - 9, 3, 2, P['gold2'])
cv.rect(bx, CT - 9, 1, 2, P['gold3'])
# stack of letters tied with ribbon
lx = 128
for m in range(4):
    cv.rect(lx - 12 + (m % 2), CT - 3 - m * 3, 26, 3, [P['cr'], P['cr2'], P['snow'], P['cr']][m])
    cv.hline(lx - 12 + (m % 2), CT - 3 - m * 3, 26, P['cr3'])
cv.vline(lx, CT - 13, 13, P['red2']); cv.rect(lx - 3, CT - 15, 7, 3, P['red3'])
# stamp & ink pad
cv.rect(156, CT - 3, 14, 3, P['ink']); cv.rect(157, CT - 3, 12, 1, P['red2'])
cv.rect(174, CT - 10, 5, 8, P['wd4']); cv.ellipse(176.5, CT - 12, 4, 2.5, P['red1'])
# poinsettia pot
px_ = 206
cv.rect(px_ - 6, CT - 9, 13, 9, P['gold1']); cv.hline(px_ - 6, CT - 9, 13, P['gold2'])
for (ox, oy) in ((-7, -14), (6, -14), (0, -19), (-4, -11), (4, -11), (0, -14)):
    cv.ellipse(px_ + ox, CT + oy, 4, 2.5, P['red2'] if oy < -12 else P['gr3'])
cv.rect(px_ - 1, CT - 15, 2, 2, P['gold2'])

cv.save(OUT)
print('ok')
