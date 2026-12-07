import sys, math
sys.path.insert(0, '/tmp/proc')
from px import *

W, H = 60, 110
cv = Canvas(W, H)
reg = set()
# shape: dome top (y 8..22), body (y 18..96), base (96..110)
for j in range(H):
    for i in range(W):
        x = i + .5
        if 18 <= j < 96 and 8 <= i < 52: reg.add((i, j))
        if j < 22 and ((x - 30) / 23) ** 2 + ((j + .5 - 22) / 14) ** 2 <= 1: reg.add((i, j))
        if 92 <= j < 98 and 5 <= i < 55: reg.add((i, j))
        if 98 <= j < 110 and 6 <= i < 54: reg.add((i, j))
for (i, j) in reg:
    if j >= 98:
        c = P['ink'] if i < 9 or i > 50 else P['st0']
        if j == 98: c = P['st1']
    elif 92 <= j < 98:
        c = P['red1']
        if j == 92: c = P['red3']
    else:
        t = (i - 8) / 44
        if t < .12: c = P['red3']
        elif t < .22: c = P['red4'] if (j % 4 == 0 and t > .14) else P['red3']
        elif t < .7: c = P['red2']
        elif t < .85: c = P['red1'] if B4[j % 4][i % 4] > 6 else P['red2']
        else: c = P['red1']
    cv.px[i, j] = c
# dome rim band
cv.rect(6, 22, 48, 5, P['red1']); cv.hline(6, 22, 48, P['red3']); cv.hline(6, 26, 48, P['red0'])
# slot
cv.rect(16, 36, 28, 6, P['red0']); cv.rect(17, 37, 26, 4, P['ink']); cv.hline(16, 42, 28, P['red3'])
cv.rect(15, 33, 30, 3, P['red3']); cv.hline(15, 33, 30, P['red4'])
# gold plaque with envelope icon
cv.rect(18, 52, 24, 16, P['gold1']); cv.rect(19, 53, 22, 14, P['gold2']); cv.hline(19, 53, 22, P['gold3'])
cv.rect(23, 56, 14, 9, P['cr']); cv.frame(23, 56, 14, 9, P['gold0'])
for k in range(7):
    cv.put(23 + k, 56 + k * 4 // 7 + 1, P['gold0']); cv.put(36 - k, 56 + k * 4 // 7 + 1, P['gold0'])
# little door seam + keyhole
cv.frame(14, 72, 32, 18, P['red1']); cv.put(40, 80, P['gold2']); cv.put(40, 81, P['ink'])
# outline
for (i, j) in reg:
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        if (i + dx, j + dy) not in reg:
            cv.px[i, j] = P['ink']
            break
# snow cap on dome
for i in range(5, 56):
    x = i + .5
    v = 1 - ((x - 30) / 25) ** 2
    if v <= 0: continue
    top = 22 - 14 * math.sqrt(max(0, 1 - ((x - 30) / 23) ** 2)) if abs(x - 30) < 23 else 22
    hh = 3 + int(2 * v) + (1 if i % 7 == 0 else 0)
    for k in range(hh):
        cv.put(i, top - 2 + k, P['snow'] if k < hh - 1 else P['snow2'])
cv.vline(10, 23, 3, P['snow']); cv.vline(48, 23, 2, P['snow'])  # drips
# holly sprig on top
for (ox, oy, fl) in ((24, 7, 1), (33, 6, -1)):
    for k in range(7):
        hh = [1, 2, 3, 3, 2, 2, 1][k]
        cv.vline(ox + k * fl, oy - hh // 2, hh, P['gr3'] if k % 2 else P['gr2'])
cv.rect(28, 4, 2, 2, P['red3']); cv.rect(30, 6, 2, 2, P['red3']); cv.put(28, 4, P['red4'])
# snow on base
cv.hline(6, 97, 48, P['snow'])
cv.save(sys.argv[1])
cv.save('/tmp/proc/mailbox_v.png', 5)
print('ok')
