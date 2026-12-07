from PIL import Image
import math, random

B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]

def hexc(h):
    h = h.lstrip('#'); return tuple(int(h[i:i+2], 16) for i in (0, 2, 4)) + (255,)

P = {k: hexc(v) for k, v in dict(
    sky0='#121A30', sky1='#1B2740', sky2='#2A3A55', sky3='#3A4C68',
    snow='#E8E6EE', snow2='#C9CCDD', snow3='#9599B4', snow4='#6E7393',
    wd0='#2B1812', wd1='#3E241A', wd2='#55321F', wd3='#6E4428', wd4='#8C5A36', wd5='#AE7A4E',
    red0='#5E1712', red1='#7E2018', red2='#9E2A2B', red3='#C2413A', red4='#E0675A',
    gr0='#16301E', gr1='#21452A', gr2='#2C5234', gr3='#3F6E3A', gr4='#5E8E3E',
    lt0='#B8662A', lt1='#E89A3C', lt2='#F6C66A', lt3='#FFE3A0', lt4='#FFF6D8',
    cr='#F4E9D0', cr2='#DCCBA8', cr3='#B9A27C',
    ink='#2A1A12', st0='#3E4446', st1='#5E6866', st2='#7E8684', st3='#9DA3A0',
    gold0='#7A5418', gold1='#B88A2C', gold2='#E8B44A', gold3='#FFE08A',
    org0='#8A3E14', org1='#C0601E', org2='#E08A3A', org3='#F6B66A', org4='#FFE0B0',
    pk='#E89A9A',
).items()}

class Canvas:
    def __init__(s, w, h, bg=(0, 0, 0, 0)):
        s.w, s.h = w, h
        s.im = Image.new('RGBA', (w, h), bg)
        s.px = s.im.load()

    def put(s, x, y, c):
        x, y = int(x), int(y)
        if 0 <= x < s.w and 0 <= y < s.h and c is not None:
            if len(c) == 4 and c[3] < 255:
                o = s.px[x, y]; a = c[3] / 255
                s.px[x, y] = tuple(int(o[i] * (1 - a) + c[i] * a) for i in range(3)) + (max(o[3], c[3]),)
            else:
                s.px[x, y] = c

    def rect(s, x, y, w, h, c):
        for j in range(int(y), int(y + h)):
            for i in range(int(x), int(x + w)):
                s.put(i, j, c)

    def dith(s, x, y, w, h, a, b, t):
        """mix a->b by t (0..1), t may be function of (i,j)"""
        for j in range(int(y), int(y + h)):
            for i in range(int(x), int(x + w)):
                tt = t(i, j) if callable(t) else t
                s.put(i, j, b if tt * 16 > B4[j % 4][i % 4] + 0.5 else a)

    def vgrad(s, x, y, w, h, cols):
        # cols: list of colors top->bottom, dithered between steps
        n = len(cols) - 1
        for j in range(int(y), int(y + h)):
            f = (j - y) / max(1, h - 1) * n
            k = min(int(f), n - 1); t = f - k
            for i in range(int(x), int(x + w)):
                s.put(i, j, cols[k + 1] if t * 16 > B4[j % 4][i % 4] + 0.5 else cols[k])

    def hline(s, x, y, w, c):
        s.rect(x, y, w, 1, c)

    def vline(s, x, y, h, c):
        s.rect(x, y, 1, h, c)

    def frame(s, x, y, w, h, c):
        s.hline(x, y, w, c); s.hline(x, y + h - 1, w, c); s.vline(x, y, h, c); s.vline(x + w - 1, y, h, c)

    def ellipse(s, cx, cy, rx, ry, c, outline=None):
        for j in range(int(cy - ry) - 1, int(cy + ry) + 2):
            for i in range(int(cx - rx) - 1, int(cx + rx) + 2):
                d = ((i + .5 - cx) / rx) ** 2 + ((j + .5 - cy) / ry) ** 2
                if d <= 1:
                    s.put(i, j, c)
        if outline:
            for j in range(int(cy - ry) - 1, int(cy + ry) + 2):
                for i in range(int(cx - rx) - 1, int(cx + rx) + 2):
                    d = ((i + .5 - cx) / rx) ** 2 + ((j + .5 - cy) / ry) ** 2
                    if d <= 1:
                        nb = [((i + dx + .5 - cx) / rx) ** 2 + ((j + dy + .5 - cy) / ry) ** 2 for dx, dy in ((1,0),(-1,0),(0,1),(0,-1))]
                        if max(nb) > 1:
                            s.put(i, j, outline)

    def glow(s, cx, cy, r, c, strength=0.5):
        for j in range(int(cy - r), int(cy + r) + 1):
            for i in range(int(cx - r), int(cx + r) + 1):
                d = math.hypot(i - cx, j - cy) / r
                if d < 1:
                    a = (1 - d) ** 2 * strength
                    # quantize alpha to 4 levels with dithering for pixel feel
                    lvl = a * 4 + (B4[j % 4][i % 4] / 16 - .5) * .9
                    q = max(0, min(4, round(lvl))) / 4
                    if q > 0:
                        s.put(i, j, c[:3] + (int(255 * q * .55),))

    def text(s, x, y, txt, c, scale=1):
        for ch in txt:
            g = FONT.get(ch)
            if g is None:
                x += 4 * scale; continue
            for j, row in enumerate(g):
                for i, v in enumerate(row):
                    if v == '#':
                        s.rect(x + i * scale, y + j * scale, scale, scale, c)
            x += (len(g[0]) + 1) * scale

    def save(s, path, scale=1):
        im = s.im
        if scale != 1:
            im = im.resize((s.w * scale, s.h * scale), Image.NEAREST)
        im.save(path, optimize=True)

FONT = {
    'P': ['###', '#.#', '###', '#..', '#..'],
    'O': ['###', '#.#', '#.#', '#.#', '###'],
    'S': ['###', '#..', '###', '..#', '###'],
    'T': ['###', '.#.', '.#.', '.#.', '.#.'],
    'Z': ['###', '..#', '.#.', '#..', '###'],
    'z': ['##', '.#', '#.', '##'],
    'L': ['#..', '#..', '#..', '#..', '###'],
    'E': ['###', '#..', '##.', '#..', '###'],
    'R': ['##.', '#.#', '##.', '#.#', '#.#'],
    'M': ['#...#', '##.##', '#.#.#', '#...#', '#...#'],
    'A': ['.#.', '#.#', '###', '#.#', '#.#'],
    'I': ['###', '.#.', '.#.', '.#.', '###'],
    'C': ['###', '#..', '#..', '#..', '###'],
    'H': ['#.#', '#.#', '###', '#.#', '#.#'],
    'Y': ['#.#', '#.#', '.#.', '.#.', '.#.'],
    'X': ['#.#', '#.#', '.#.', '#.#', '#.#'],
}

def snowflakes(cv, x, y, w, h, n, seed, cols):
    r = random.Random(seed)
    for _ in range(n):
        i, j = x + r.randrange(w), y + r.randrange(h)
        c = r.choice(cols)
        cv.put(i, j, c)
        if r.random() < .15:
            cv.put(i + 1, j, c); cv.put(i, j + 1, c); cv.put(i + 1, j + 1, c)
