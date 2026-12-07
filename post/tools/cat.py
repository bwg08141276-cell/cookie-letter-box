import sys
sys.path.insert(0, '/tmp/proc')
from px import *
from PIL import Image

FW, FH = 64, 44

def inell(i, j, cx, cy, rx, ry):
    return ((i + .5 - cx) / rx) ** 2 + ((j + .5 - cy) / ry) ** 2 <= 1

def intri(i, j, a, b, c):
    x, y = i + .5, j + .5
    def s(p, q, r): return (p[0] - r[0]) * (q[1] - r[1]) - (q[0] - r[0]) * (p[1] - r[1])
    d1, d2, d3 = s((x, y), a, b), s((x, y), b, c), s((x, y), c, a)
    neg = d1 < 0 or d2 < 0 or d3 < 0; pos = d1 > 0 or d2 > 0 or d3 > 0
    return not (neg and pos)

def frame(breath, zz):
    cv = Canvas(FW, FH)
    by = 27 - breath * .7; bry = 12.5 + breath * .7; brx = 19
    hx, hy = 16, 29.5 - breath * .3
    cv.ellipse(34, 40.5, 27, 3, (20, 10, 6, 120))
    reg = {}
    for j in range(FH):
        for i in range(FW):
            r = None
            # tail curls around front-right of body
            if inell(i, j, 42, 37.5, 16, 3.4) and j >= 35 and i > 24:
                r = 'tail'
            if inell(i, j, 36, by, brx, bry) and j < 39:
                r = 'body'
            if inell(i, j, hx, hy, 9.5, 8.5):
                r = 'head'
            if intri(i, j, (7, hy - 4), (9, hy - 13), (14, hy - 6)) or intri(i, j, (17, hy - 7), (22, hy - 14), (24, hy - 4)):
                r = 'ear'
            if inell(i, j, 23, 37, 5, 2.6):
                r = 'paw'
            if r: reg[(i, j)] = r
    for (i, j), r in reg.items():
        if r == 'body':
            t = (j - (by - bry)) / (2 * bry)
            c = P['org3'] if t < .22 else (P['org2'] if t < .62 else P['org1'])
            if .18 < t < .26 and B4[j % 4][i % 4] > 7: c = P['org2']
            if .58 < t < .66 and B4[j % 4][i % 4] > 7: c = P['org2']
        elif r == 'head':
            t = (j - (hy - 8.5)) / 17
            c = P['org3'] if t < .25 else (P['org2'] if t < .7 else P['org1'])
        elif r == 'ear':
            c = P['org2']
        elif r == 'tail':
            c = P['org1'] if i < 54 else P['org4']
        else:
            c = P['org4']
        cv.px[i, j] = c
    # stripes on back
    for sx in (30, 37, 44, 51):
        for k in range(4):
            if (sx + k // 2, int(by - bry) + 1 + k) in reg:
                cv.put(sx + k // 2, int(by - bry) + 1 + k, P['org1'])
    for k in range(3): cv.put(28 + k * 9, 38, P['org0'])
    # inner ears
    cv.put(10, int(hy - 8), P['pk']); cv.put(10, int(hy - 7), P['pk']); cv.put(21, int(hy - 9), P['pk']); cv.put(21, int(hy - 8), P['pk'])
    cv.vline(15, int(hy - 8), 3, P['org1']); cv.vline(17, int(hy - 8), 2, P['org1'])
    # muzzle
    cv.ellipse(13, hy + 4, 4.5, 2.8, P['org4'])
    # closed eyes
    for ex in (9, 17):
        ey = int(hy)
        cv.put(ex, ey, P['ink']); cv.put(ex + 1, ey + 1, P['ink']); cv.put(ex + 2, ey + 1, P['ink']); cv.put(ex + 3, ey, P['ink'])
    cv.put(13, int(hy + 3), P['pk'])
    # outline
    for (i, j) in reg:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if (i + dx, j + dy) not in reg:
                cv.px[i, j] = P['org0']
                break
    if zz:
        cv.text(38, 4, 'z', P['cr'])
        if zz > 1: cv.text(47, 0, 'Z', P['cr'])
    return cv.im

sheet = Image.new('RGBA', (FW * 2, FH))
sheet.paste(frame(0, 1), (0, 0))
sheet.paste(frame(1, 2), (FW, 0))
sheet.save(sys.argv[1])
sheet.resize((FW * 2 * 6, FH * 6), Image.NEAREST).save('/tmp/proc/cat_v.png')
print('ok')
