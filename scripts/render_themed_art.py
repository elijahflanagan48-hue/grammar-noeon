# -*- coding: utf-8 -*-
"""Original scenery for themed tests (themed/<pack>-<scene>.webp). Everything is generated here from noise and shapes:
no stills, book art, emblems or logos of any film, series or book. Needs numpy, opencv-python, cairocffi. Run once by hand."""
from pathlib import Path
import math, random
import cairocffi as cairo, cv2, numpy as np
OUT = Path(__file__).resolve().parents[1] / 'themed'
W, H = 1800, 1200
YY = np.linspace(0, 1, H, dtype=np.float32)[:, None]
XX = np.linspace(0, 1, W, dtype=np.float32)[None, :]


def fbm(seed, sx, sy, octaves=6, gain=.5):
    r = np.random.default_rng(seed); out = np.zeros((H, W), np.float32); amp = 1; tot = 0
    for o in range(octaves):
        a, b = max(2, int(sy * 2 ** o)), max(2, int(sx * 2 ** o))
        out += amp * cv2.resize(r.random((min(b, 1) * 0 + a + 2, b + 2), dtype=np.float32), (W, H), interpolation=cv2.INTER_CUBIC)
        tot += amp; amp *= gain
    return np.clip(out / tot, 0, 1)


def rgb(h): return np.array([int(h[i:i + 2], 16) for i in (4, 2, 0)], np.float32)   # BGR


def sky(stops):
    ys = [s[0] for s in stops]; cols = np.array([rgb(s[1]) for s in stops])
    line = np.stack([np.interp(YY[:, 0], ys, cols[:, c]) for c in range(3)], 1).astype(np.float32)
    return np.repeat(line[:, None, :], W, 1)


def mix(img, col, a):
    a = np.clip(a, 0, 1)[..., None] if np.ndim(a) == 2 else a
    return img + (rgb(col) - img) * a


def glow(img, x, y, r, col, k=1.0):
    d = ((XX * W - x) ** 2 + (YY * H - y) ** 2) / (r * r)
    return img + (rgb(col))[None, None] * (np.exp(-d) * k)[..., None]


def ridge(seed, base, amp, rough=.55, peaks=5, centre=0):
    r = np.random.default_rng(seed); x = np.linspace(0, 1, W); y = np.zeros(W); a = 1; f = peaks
    for _ in range(8):
        pts = r.random(int(f) + 2); y += a * (np.interp(x * f, np.arange(len(pts)), pts) - .5); a *= rough; f *= 2
    return base - amp * y - centre * np.exp(-((x - .5) / .2) ** 2)


def land(img, top, dark, light, seed, relief=9, lightk=1.0, scale=(7, 9), fade=None):
    """A hillside under the line `top`, lit from the left with noise relief."""
    n = fbm(seed, *scale, octaves=7, gain=.58)
    rel = cv2.GaussianBlur(n, (0, 0), 1.0); pad = cv2.copyMakeBorder(rel, 7, 0, 9, 0, cv2.BORDER_REPLICATE); rel = rel - pad[:H, :W]
    shade = np.clip(.42 + rel * relief, 0, 1) * lightk
    col = rgb(dark) + (rgb(light) - rgb(dark)) * shade[..., None]
    if fade:
        depth = np.clip((YY * H - top[None, :]) / fade[1], 0, 1)
        col = col + (rgb(fade[0]) - col) * (depth ** 1.2)[..., None]
    m = np.clip(YY * H - top[None, :].astype(np.float32) + .5, 0, 1)[..., None]
    return img + (col - img) * m


def fog(img, seed, y, spread, col, k, sx=3, sy=7):
    n = fbm(seed, sx, sy, 5)
    return mix(img, col, k * np.exp(-((YY * H - y) / spread) ** 2) * np.clip((n - .28) * 2.2, 0, 1))


class Ink:
    def __init__(s):
        s.surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); s.c = cairo.Context(s.surf)
    def col(s, h, a=1):
        s.c.set_source_rgba(*[int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], a)
    def poly(s, pts, h, a=1):
        s.col(h, a); s.c.move_to(*pts[0]); [s.c.line_to(*p) for p in pts[1:]]; s.c.close_path(); s.c.fill()
    def on(s, img, blur=0):
        a = np.frombuffer(s.surf.get_data(), np.uint8).reshape(H, W, 4).astype(np.float32)
        if blur: a = cv2.GaussianBlur(a, (0, 0), blur)
        al = a[..., 3:] / 255
        return img * (1 - al) + a[..., :3]
    def light(s, img, blur, k):
        a = np.frombuffer(s.surf.get_data(), np.uint8).reshape(H, W, 4)[..., :3].copy()
        return img + cv2.GaussianBlur(a, (0, 0), blur).astype(np.float32) * k


def tower(k, x, y, w, h, body, lit, roof=None, snow=None, rng=random):
    k.poly([(x - w / 2, y), (x + w / 2, y), (x + w * .46, y - h), (x - w * .46, y - h)], body)
    k.poly([(x - w / 2, y), (x - w * .18, y), (x - w * .2, y - h), (x - w * .46, y - h)], lit, .55)
    top = w * .6
    k.poly([(x - top, y - h), (x + top, y - h), (x + top * .9, y - h + w * .3), (x - top * .9, y - h + w * .3)], body)
    n = max(3, int(w / 11)); m = 2 * top / (2 * n - 1)
    for i in range(n):
        a = x - top + 2 * i * m; k.poly([(a, y - h), (a + m, y - h), (a + m, y - h - m * 1.2), (a, y - h - m * 1.2)], body)
    if roof:
        rh = w * roof
        k.poly([(x - w * .5, y - h - 2), (x + w * .5, y - h - 2), (x, y - h - rh)], body)
        if snow: k.poly([(x - w * .5, y - h - 2), (x - w * .06, y - h - 2), (x, y - h - rh)], snow, .8)
    elif snow:
        k.poly([(x - top, y - h), (x + top, y - h), (x + top, y - h + 3), (x - top, y - h + 3)], snow, .8)


def wall(k, x0, x1, y, h, body, snow=None, m=9):
    k.poly([(x0, y), (x1, y), (x1, y - h), (x0, y - h)], body)
    x = x0
    while x < x1:
        k.poly([(x, y - h), (x + m, y - h), (x + m, y - h - m), (x, y - h - m)], body)
        if snow: k.poly([(x, y - h - m), (x + m, y - h - m), (x + m, y - h - m + 2.5), (x, y - h - m + 2.5)], snow, .8)
        x += m * 2


def windows(k, spots, col='ffb347'):
    for x, y, s in spots:
        k.col(col); k.c.rectangle(x - s / 2, y - s, s, s * 1.4); k.c.arc(x, y - s, s / 2, math.pi, 0); k.c.fill()


def pine(k, x, y, h, col, r, snow=None):
    n = 11; w = h * .21
    left, right = [], []
    for i in range(n):
        t = (i + 1) / n; yy = y - h * (1 - t * .93)
        ww = w * t * r.uniform(.82, 1.15)
        left += [(x - ww, yy + h * .028), (x - ww * .5, yy)]; right += [(x + ww * r.uniform(.9, 1.1), yy + h * .028), (x + ww * .5, yy)]
        if snow and i % 2 == 0: k.poly([(x - ww * .92, yy + h * .022), (x - ww * .2, yy - h * .035), (x + ww * .25, yy - h * .01)], snow, .5)
    k.poly([(x, y - h)] + right + [(x + w * .1, y), (x - w * .1, y)] + left[::-1], col)
    if snow:
        for i in range(2, n, 2):
            t = (i + 1) / n; yy = y - h * (1 - t * .93); ww = w * t
            k.poly([(x - ww * .85, yy + h * .02), (x - ww * .12, yy - h * .04), (x + ww * .12, yy - h * .02), (x - ww * .3, yy + h * .012)], snow, .42)


def bird(k, x, y, s, col, a=.95, flap=0):
    k.col(col, a); c = k.c; f = flap
    c.move_to(x - s, y - s * (.32 + f)); c.curve_to(x - s * .55, y - s * (.5 + f), x - s * .25, y - s * .18, x, y)
    c.curve_to(x + s * .25, y - s * .2, x + s * .6, y - s * (.55 + f), x + s * 1.02, y - s * (.3 + f))
    c.curve_to(x + s * .6, y - s * .3, x + s * .35, y + s * .04, x + s * .06, y + s * .17); c.curve_to(x - s * .3, y + s * .05, x - s * .55, y - s * .28, x - s, y - s * (.32 + f)); c.fill()


def stars(img, seed, n, ymax, k=1):
    r = np.random.default_rng(seed); lay = np.zeros((H, W), np.float32)
    for _ in range(n):
        x, y = r.integers(2, W - 2), int(r.random() ** 1.3 * ymax * H) + 1
        cv2.circle(lay, (int(x), y), 1 if r.random() < .85 else 2, float(r.uniform(60, 230)), -1, cv2.LINE_AA)
    lay = cv2.GaussianBlur(lay, (0, 0), .8)
    return img + lay[..., None] * k


def finish(img, name, seed, vig=.5):
    d = ((XX - .5) / .72) ** 2 + ((YY - .47) / .8) ** 2
    img = img * (1 - vig * np.clip(d, 0, 1))[..., None]
    img += np.random.default_rng(seed).normal(0, 2.6, (H, W, 1)).astype(np.float32)
    OUT.mkdir(exist_ok=True)
    cv2.imwrite(str(OUT / name), np.clip(img, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 74])


def north():
    r = random.Random(4)
    img = sky([(0, '16233a'), (.25, '3a5472'), (.45, '8fa6b8'), (.56, 'd9cfc4'), (1, 'b9c7d2')])
    img = mix(img, 'e8e4de', .55 * np.clip((fbm(1, 3, 9, 6) - .47) * 3.4, 0, 1) * (1 - YY * .6))
    img = glow(img, 1240, 600, 420, '503820', 1.2)
    img = land(img, ridge(11, 560, 330, .52, 6, 60), '5d748c', 'e9eff4', 12, 11, fade=('b4c3cf', 330))
    img = fog(img, 2, 730, 110, 'd5dde3', .85)
    img = land(img, ridge(21, 740, 210, .5, 5), '43586e', 'd3dee7', 22, 10, fade=('a9bac7', 260))
    img = fog(img, 3, 860, 80, 'cfd9e1', .75)
    k = Ink(); b, l, s = '232d3b', '46566a', 'dfe8ef'
    hill = 905
    for x, y, w, h, roof in [(790, hill, 54, 190, 1.5), (1015, hill, 60, 170, 0), (850, hill, 74, 285, 1.6), (965, hill, 58, 235, 1.7), (905, hill, 96, 345, 0), (935, hill, 38, 420, 2.1)]:
        tower(k, x, y, w, h, b, l, roof, s)
    wall(k, 690, 1130, hill + 25, 95, b, s); 
    for x in (690, 1130): tower(k, x, hill + 25, 66, 150, b, l, 0, s)
    k.col('121821'); k.c.rectangle(888, hill - 22, 40, 50); k.c.arc(908, hill - 22, 20, math.pi, 0); k.c.fill()
    img = k.on(img, .6)
    g = Ink(); windows(g, [(850, 700, 9), (850, 770, 9), (905, 640, 10), (888, 700, 9), (922, 700, 9), (965, 740, 8), (935, 540, 8), (790, 780, 8), (1015, 800, 9), (690, 830, 9), (1130, 830, 9), (905, 760, 10), (908, 900, 16)])
    img = g.light(img, 16, 3.2); img = g.on(img, .7)
    img = land(img, ridge(31, 935, 60, .5, 4), '71879c', 'f1f5f8', 32, 7, fade=('8fa3b5', 300))
    img = fog(img, 5, 945, 45, 'dfe6ec', .65)
    for (n, lo, hi, base, col, sn) in [(70, 70, 140, 985, '3b4c5e', 'c9d6e0'), (46, 150, 260, 1075, '233242', 'c3d1dc'), (22, 300, 560, 1215, '101a26', '9fb2c2')]:
        k = Ink()
        for _ in range(n):
            x = r.uniform(-40, W + 40); c = abs(x - 900) / 900
            if c < .18 + (hi > 200) * .1 + (hi > 400) * .16: continue
            pine(k, x, base + r.uniform(-14, 20), r.uniform(lo, hi) * (.7 + .5 * c), col, r, sn)
        img = k.on(img, 1.6 if hi > 400 else .5)
        img = fog(img, n, base - 20, 40, 'dbe4eb', .35)
    k = Ink()
    for x, y, z, f in [(1100, 330, 30, .15), (1170, 290, 20, -.1), (1040, 400, 17, .2), (700, 370, 22, 0), (640, 420, 14, .2), (985, 250, 13, .1)]: bird(k, x, y, z, '18202c', .9, f)
    finish(k.on(img, .5), 'winter-north.webp', 1, .55)


def capital():
    r = random.Random(8)
    img = sky([(0, '2b2a4a'), (.2, '7a4a5c'), (.4, 'd9824f'), (.53, 'f8c77a'), (1, 'e09a55')])
    c = fbm(41, 3, 13, 6); img = mix(img, 'ffdca0', .8 * np.clip((c - .5) * 4, 0, 1) * np.clip(1.1 - YY * 1.5, 0, 1)); img = mix(img, '5b3550', .6 * np.clip((fbm(42, 2.5, 11, 6) - .53) * 4.5, 0, 1) * np.clip(1 - YY * 1.9, 0, 1))
    img = glow(img, 900, 600, 330, 'ffb860', .55); cv2.circle(img, (900, 585), 58, (190, 238, 255), -1, cv2.LINE_AA)
    img = glow(img, 900, 585, 110, 'ffd090', .6)
    img = land(img, ridge(43, 625, 90, .5, 4) + 40 * np.exp(-((XX[0] - .5) / .16) ** 2), 'a4604c', 'e8a468', 44, 5, fade=('dc9258', 90))
    y0 = 660; sea = np.clip((YY * H - y0) / 540, 0, 1)
    water = sky([(0, 'f0b066'), (.55, 'f0b066'), (.68, 'c4704a'), (.85, '5c3a4c'), (1, '241f38')])
    n = fbm(45, 5, 70, 5, .6); water = mix(water, 'ffe0a4', np.clip((n - .5) * 7, 0, 1) * np.exp(-((XX - .5) / (.05 + .22 * sea)) ** 2) * .95)
    water = mix(water, '33263f', np.clip((.47 - n) * 5, 0, 1) * sea)
    m = np.clip(YY * H - y0, 0, 1)[..., None]; img = img + (water - img) * m
    # city on two headlands
    def city(x0, x1, base, top, col, lit, n, scale):
        k = Ink(); xs = sorted(r.uniform(x0, x1) for _ in range(n)); g = []; hill = []
        for i in range(41):
            t = i / 40; q = t if x0 > 900 else 1 - t; hill.append((x0 + t * (x1 - x0), base + 26 - top * q ** 1.5 + r.uniform(-4, 4)))
        end = [(x1 + 40, base + 26), (x1 + 90, base + 46)] if x0 < 900 else []; start = [(x0 - 90, base + 46), (x0 - 40, base + 26)] if x0 > 900 else []
        shore = start + hill + end
        for x in xs:
            t = (x - x0) / (x1 - x0); t = t if x0 > 900 else 1 - t
            y = base - (top * t ** 1.5) + 40; h = r.uniform(50, 130) * scale * (.6 + t); w = r.uniform(26, 58) * scale
            k.poly([(x - w / 2, y + 14), (x + w / 2, y + 14), (x + w / 2, y - h), (x - w / 2, y - h)], col)
            side = 1 if x < 900 else -1
            k.poly([(x + side * w / 2, y + 14), (x + side * w * .25, y + 14), (x + side * w * .25, y - h), (x + side * w / 2, y - h)], lit, .75)
            q = r.random()
            if q < .4:
                k.col(col); k.c.arc(x, y - h, w * .46, math.pi, 0); k.c.fill(); k.poly([(x - 2, y - h - w * .4), (x + 2, y - h - w * .4), (x, y - h - w * .95)], col)
            elif q < .7: k.poly([(x - w * .6, y - h), (x + w * .6, y - h), (x, y - h - w * .8)], col)
            for _ in range(3): g.append((x + r.uniform(-.25, .25) * w, y - h + r.uniform(12, 45) * scale, 5 * scale))
        k.poly(shore + [(shore[-1][0], base + 62), (shore[0][0], base + 62)], col)
        for i in range(26):
            a, b = shore[r.randrange(len(shore) - 1)]; k.poly([(a, b + 16), (a + 30 * scale, b + 13), (a + 26 * scale, b + 19), (a + 3, b + 21)], lit, .3)
        return k, g
    for x0, x1, base, top, col, lit, n, sc in [(-40, 640, 720, 170, '8a4c49', 'f5b36c', 40, .7), (1190, 1840, 725, 200, '7c4346', 'f0a862', 40, .72), (-60, 520, 960, 270, '45283a', 'e08a52', 30, 1.2), (1300, 1860, 965, 300, '3d2437', 'd9824f', 30, 1.25)]:
        k, g = city(x0, x1, base, top, col, lit, n, sc); img = k.on(img, .6)
        w = Ink(); windows(w, g, 'ffd27a'); img = w.light(img, 7, 1.2); img = w.on(img, .5); img = fog(img, n * 7 + int(base), base - 40, 70, 'f0a868', .35)
    k = Ink()
    for x, y, s in [(760, 742, 1.0), (1085, 712, .62), (985, 838, 1.9), (640, 700, .5)]:
        k.poly([(x - 34 * s, y - 9 * s), (x + 34 * s, y - 12 * s), (x + 24 * s, y + 5 * s), (x - 26 * s, y + 5 * s)], '2c1d30')
        k.poly([(x - 1.5 * s, y - 8 * s), (x + 1.5 * s, y - 8 * s), (x + 1 * s, y - 82 * s), (x - 1 * s, y - 82 * s)], '2c1d30')
        k.col('4a2b3c'); k.c.move_to(x - 25 * s, y - 72 * s); k.c.line_to(x + 25 * s, y - 72 * s); k.c.curve_to(x + 36 * s, y - 48 * s, x + 32 * s, y - 30 * s, x + 25 * s, y - 20 * s); k.c.line_to(x - 25 * s, y - 20 * s); k.c.curve_to(x - 16 * s, y - 34 * s, x - 15 * s, y - 52 * s, x - 25 * s, y - 72 * s); k.c.fill()
    # terrace in front
    k.poly([(0, 1200), (0, 1090), (W, 1090), (W, 1200)], '1c1526'); k.poly([(0, 1090), (W, 1090), (W, 1098), (0, 1098)], 'c9764c', .8)
    for x in range(20, W, 62): k.poly([(x, 1200), (x + 24, 1200), (x + 18, 1150), (x + 24, 1104), (x, 1104), (x + 6, 1150)], '120e1b')
    for x, y, z, f in [(820, 330, 18, .1), (770, 365, 12, -.1), (1010, 300, 14, .2), (1060, 335, 10, 0)]: bird(k, x, y, z, '38223a', .85, f)
    finish(k.on(img, .6), 'winter-capital.webp', 2, .5)


def sea():
    r = random.Random(15)
    img = sky([(0, '123047'), (.22, '2f6a75'), (.4, 'c49a72'), (.52, 'f3c48b'), (1, 'e5a769')])
    img = stars(img, 3, 160, .28, .6)
    img = mix(img, 'fbe3bb', .6 * np.clip((fbm(51, 2, 15, 6) - .5) * 4, 0, 1) * np.clip(1.2 - YY * 1.9, 0, 1))
    img = glow(img, 1050, 560, 300, 'ffb870', .5); cv2.circle(img, (1050, 545), 92, (178, 226, 252), -1, cv2.LINE_AA); img = glow(img, 1050, 545, 150, 'ffcf98', .35)
    def dune(seed, base, amp, dark, light, seed2, fade):
        x = np.linspace(0, 1, W); q = np.random.default_rng(seed); y = base + 0 * x
        for f, a in ((1.3, 1), (2.9, .5), (6.1, .16)): y = y - amp * a * np.sin(x * math.pi * f + q.random() * 6.28)
        return land_dune(y, dark, light, seed2, fade)
    def land_dune(y, dark, light, s, fade):
        nonlocal img
        slope = cv2.GaussianBlur(np.gradient(y).astype(np.float32)[None], (0, 0), 6)[0]; lit = np.clip(.5 - slope * 1.9, 0, 1)
        depth = np.clip((YY * H - y[None]) / 260, 0, 1); rip = fbm(s, 6, 90, 3, .6); wave = np.sin((YY * H * .16 + fbm(s + 1, 4, 5, 4) * 34) * 1.7) * .045 * np.clip(depth * 3, 0, 1)
        sh = np.clip(lit[None] * (1 - depth * .55) + .12 + (rip - .5) * .16 + wave, 0, 1)
        col = rgb(dark) + (rgb(light) - rgb(dark)) * sh[..., None]
        m = np.clip(YY * H - y[None].astype(np.float32) + .5, 0, 1)[..., None]; img = img + (col - img) * m
    # small clay town far away
    k = Ink()
    for x, h, w in [(640, 92, 26), (742, 118, 22), (836, 84, 28)]:
        k.poly([(x - w / 2, 722), (x + w / 2, 722), (x + w * .42, 722 - h), (x - w * .42, 722 - h)], 'a86d55'); k.col('a86d55'); k.c.arc(x, 722 - h, w * .5, math.pi, 0); k.c.fill()
    for x in range(500, 960, 33): h = r.uniform(18, 62); k.poly([(x, 722), (x + 27, 722), (x + 25, 722 - h), (x + 2, 722 - h)], 'ad7258')
    img = k.on(img, .9); img = fog(img, 52, 690, 40, 'f2c28c', .6)
    dune(1, 690, 22, 'a9694c', 'f2bd80', 61, 0); img = fog(img, 53, 720, 50, 'f3c793', .5)
    dune(5, 775, 40, '8a4c3c', 'eeb072', 62, 0)
    k = Ink()                                         # camp: round tents, plain cloth
    for x, y, s in [(1180, 800, 1.1), (1270, 812, .9), (1100, 806, .75), (1355, 818, 1.2), (1450, 822, .8)]:
        k.poly([(x - 46 * s, y), (x + 46 * s, y), (x + 38 * s, y - 26 * s), (x, y - 66 * s), (x - 38 * s, y - 26 * s)], '5a3134'); k.poly([(x - 46 * s, y), (x - 38 * s, y - 26 * s), (x, y - 66 * s), (x - 8 * s, y)], 'c47b55', .85); k.poly([(x + 4 * s, y), (x + 15 * s, y), (x + 8 * s, y - 26 * s)], 'ffc46b')
        k.poly([(x - 1, y - 64 * s), (x + 1, y - 64 * s), (x + 1, y - 88 * s), (x - 1, y - 88 * s)], '3b2028'); k.poly([(x, y - 88 * s), (x + 26 * s, y - 82 * s), (x, y - 76 * s)], '8d3b34')
    img = k.on(img, .6)
    dune(9, 880, 46, '6a3535', 'dd935c', 63, 0)
    k = Ink()                                         # riders in a line
    for i in range(9):
        x = 560 + i * 62 + r.uniform(-8, 8); y = float(880 + 0); q = np.random.default_rng(9); xx = x / W; y = 880
        for f, a in ((1.3, 1), (2.9, .5), (6.1, .16)): y -= 46 * a * math.sin(xx * math.pi * f + q.random() * 6.28)
        s = .8; c = '2b1721'; y += 3
        k.col(c); k.c.save(); k.c.translate(x, y - 24 * s); k.c.scale(17 * s, 7.5 * s); k.c.arc(0, 0, 1, 0, 6.29); k.c.restore(); k.c.fill()
        for dx in (-12, -8, 9, 13): k.poly([(x + dx * s - 1.4, y), (x + dx * s + 1.4, y), (x + dx * .85 * s + 2, y - 22 * s), (x + dx * .85 * s - 2, y - 22 * s)], c)
        k.poly([(x + 10 * s, y - 27 * s), (x + 17 * s, y - 24 * s), (x + 27 * s, y - 40 * s), (x + 35 * s, y - 37 * s), (x + 34 * s, y - 42 * s), (x + 24 * s, y - 47 * s)], c)
        k.poly([(x - 6 * s, y - 27 * s), (x + 5 * s, y - 27 * s), (x + 4 * s, y - 50 * s), (x - 4 * s, y - 50 * s)], c); k.col(c); k.c.arc(x, y - 54 * s, 4.4 * s, 0, 6.29); k.c.fill()
    img = k.on(img, .5)
    dune(12, 1030, 60, '3a1f2b', 'b96a48', 64, 0); dune(17, 1165, 50, '1f1220', '7a3f38', 65, 0)
    finish(img, 'winter-sea.webp', 3, .5)


def edge():
    r = random.Random(23)
    img = sky([(0, '060b1c'), (.3, '0d1f3a'), (.55, '1d4560'), (1, '2a5a72')]); img = stars(img, 7, 620, .6, 1)
    for i, (col, x0, amp, k) in enumerate([('39e0a0', .30, .10, .8), ('4fd0d8', .52, .13, .6), ('7a6be0', .74, .09, .5)]):    # aurora
        path = x0 + amp * np.sin(YY * 5.5 + i * 2) + .08 * (fbm(71 + i, 2, 4, 4) - .5); d = XX - path
        band = np.where(d > 0, np.exp(-(d / .13) ** 2), np.exp(-(d / .022) ** 2)) * np.clip(1.25 - YY * 2.2, 0, 1) * (.45 + .9 * fbm(81 + i, 38, 2, 3))
        img = img + rgb(col) * (cv2.GaussianBlur(band.astype(np.float32), (0, 0), 5) * k * .62)[..., None]
    img = land(img, ridge(24, 700, 230, .54, 7), '16314a', '8fc0d4', 25, 9, fade=('27506a', 260)); img = fog(img, 26, 800, 80, '6fa3b8', .55)
    img = land(img, np.full(W, 930.0), '2a5067', 'a7cddb', 28, 4, scale=(4, 26)); img = fog(img, 29, 935, 40, '9cc8d8', .6)
    x = np.linspace(0, 1, W); rough = ridge(35, 0, 60, .55, 9)          # two rocky headlands around a frozen bay
    def smooth(a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
    left = 725 + 520 * smooth(.32, .50) + rough * (.12 + .88 * smooth(.31, .37) + .88 * (1 - smooth(.10, .16)))
    right = 705 + 540 * (1 - smooth(.55, .82)) + rough
    for y, sd in ((left, 36), (right, 37)): img = land(img, y, '0f2134', '8fbfd2', sd, 12, fade=('1b3a50', 330))
    img = fog(img, 38, 955, 34, '8fbccd', .5); cl = np.where(x < .5, left, right)
    top = float(cl[430])
    k = Ink(); tower(k, 430, top + 30, 74, 250, '0b1624', '27465c', 0, 'd6eaf2'); wall(k, 300, 560, top + 60, 72, '0b1624', 'd6eaf2')
    tx = 1500; t2 = float(cl[tx]); tower(k, tx, t2 + 24, 44, 130, '0d1a2a', '27465c', 1.3, 'd6eaf2'); img = k.on(img, .6)
    f = Ink(); fy = top - 226 - 14
    for dx, h, c in [(0, 62, 'ff8a2a'), (-11, 40, 'ff6a1a'), (12, 44, 'ffa040'), (1, 34, 'ffe39a')]:
        f.col(c); f.c.move_to(430 + dx - 11, fy + 14); f.c.curve_to(430 + dx - 15, fy - h * .3, 430 + dx - 2, fy - h * .5, 430 + dx + 2, fy - h); f.c.curve_to(430 + dx + 6, fy - h * .5, 430 + dx + 15, fy - h * .3, 430 + dx + 11, fy + 14); f.c.fill()
    windows(f, [(430, top - 90, 11), (430, top - 150, 9), (tx, t2 - 60, 8), (345, top + 25, 8), (515, top + 25, 8)]); img = f.light(img, 60, 2.2); img = f.light(img, 18, 1.6); img = f.on(img, 1)
    # line of torches crossing the ice
    f = Ink(); k = Ink()
    for i in range(11):
        t = i / 10; px = 760 + 230 * math.sin(t * 2.3) + t * 70; py = 962 + t ** 1.5 * 150; s = .45 + t * .9
        k.poly([(px - 6 * s, py), (px + 6 * s, py), (px + 4 * s, py - 25 * s), (px - 4 * s, py - 25 * s)], '0a131f'); k.col('0a131f'); k.c.arc(px, py - 29 * s, 4.6 * s, 0, 6.29); k.c.fill(); f.col('ffb25a'); f.c.arc(px + 9 * s, py - 31 * s, 2.7 * s, 0, 6.29); f.c.fill()
    img = k.on(img, .5); img = f.light(img, 14, 6); img = f.on(img, .8)
    img = land(img, ridge(33, 1150, 50, .5, 3), '14293d', 'a8cbd9', 34, 7); finish(img, 'winter-edge.webp', 4, .5)


def night():
    r = random.Random(31)
    img = sky([(0, '07080f'), (.35, '1a1b2c'), (.6, '4a2f34'), (.72, '8a4a34'), (1, '2a1a1c')])
    c = fbm(91, 3, 8, 7, .56); img = mix(img, '06070d', .92 * np.clip((c - .42) * 3.4, 0, 1) * np.clip(1.25 - YY * 1.1, 0, 1)); img = mix(img, 'b86a48', .5 * np.clip((fbm(92, 3, 11, 6) - .54) * 5, 0, 1) * np.exp(-((YY - .52) / .2) ** 2))
    img = glow(img, 900, 860, 520, 'a04a1c', .5)
    img = land(img, ridge(93, 760, 150, .52, 6), '1a1620', '4d3a3e', 94, 8, fade=('5a3630', 240)); img = fog(img, 95, 830, 70, '7a4632', .6)
    k = Ink(); b, l = '0b0a11', '3a2526'; y = 930
    for x, w, h, roof in [(520, 80, 230, 0), (640, 60, 300, 1.5), (1160, 60, 285, 1.5), (1280, 80, 225, 0), (780, 88, 390, 0), (1020, 88, 390, 0), (900, 120, 470, 0), (860, 36, 560, 1.9), (400, 60, 180, 1.3), (1400, 60, 180, 1.3)]: tower(k, x, y, w, h, b, l, roof)
    wall(k, 330, 1470, y + 10, 130, b, m=11); k.col('ff9a42'); k.c.rectangle(872, y - 62, 56, 80); k.c.arc(900, y - 62, 28, math.pi, 0); k.c.fill()
    k.col(b)
    for i in range(5): k.c.rectangle(879 + i * 10.5, y - 92, 3, 110)
    for i in range(6): k.c.rectangle(872, y - 74 + i * 15, 56, 3)
    k.c.fill(); img = k.on(img, .6)
    g = Ink(); pts = [(x, y - 140, 7) for x in range(350, 1460, 74) if abs(x - 900) > 40] + [(900, 560, 12), (880, 640, 10), (920, 640, 10), (900, 720, 11), (780, 610, 9), (1020, 610, 9), (780, 690, 9), (1020, 690, 9), (640, 700, 8), (1160, 700, 8), (520, 760, 9), (1280, 760, 9), (860, 430, 7)]; windows(g, pts, 'ffab4e'); g.c.rectangle(874, y - 66, 52, 78); g.c.fill()
    img = g.light(img, 34, 1.7); img = g.light(img, 9, 1.6); img = g.on(img, .8) * 1; img = k.on(img, .6) if False else img
    img = land(img, ridge(96, 955, 34, .5, 3), '0e0b10', '5a3527', 97, 8)
    k = Ink(); f = Ink(); rows = [(985, 26, .55), (1045, 17, .95), (1130, 11, 1.7)]
    for yy, n, s in rows:
        for i in range(n):
            x = (i + r.uniform(.15, .85)) * W / n
            if abs(x - 900) < 70 * s + 26: continue
            q = r.random(); yb = yy + r.uniform(-12, 14)
            if q < .5:
                k.poly([(x - 40 * s, yb), (x + 40 * s, yb), (x + 4 * s, yb - 54 * s), (x - 4 * s, yb - 54 * s)], '0d0a0f'); k.poly([(x - 40 * s, yb), (x - 18 * s, yb), (x, yb - 54 * s)], '6a3a26', .75); f.poly([(x - 6 * s, yb), (x + 6 * s, yb), (x, yb - 30 * s)], 'ff9e45')
            elif q < .78:
                for dx, h in ((-5, 13), (0, 22), (5, 15)): f.poly([(x + (dx - 4) * s, yb), (x + (dx + 4) * s, yb), (x + dx * s, yb - h * s)], 'ffb14e' if dx else 'ffe19a')
            else:
                k.poly([(x - 9 * s, yb), (x + 9 * s, yb), (x + 5 * s, yb - 36 * s), (x - 5 * s, yb - 36 * s)], '09080c'); k.col('09080c'); k.c.arc(x, yb - 41 * s, 6 * s, 0, 6.29); k.c.fill(); k.poly([(x + 12 * s, yb), (x + 13.5 * s, yb), (x + 13.5 * s, yb - 76 * s), (x + 12 * s, yb - 76 * s)], '09080c')
    img = k.on(img, .7); img = f.light(img, 48, 1.7); img = f.light(img, 13, 1.7); img = f.on(img, 1)
    f = Ink()
    for _ in range(260): x, yy = r.gauss(900, 480), r.uniform(330, 1150); f.col('ffb45c', r.uniform(.3, 1)); f.c.arc(x, yy, r.uniform(.7, 2.3), 0, 6.29); f.c.fill()
    img = f.light(img, 5, 2); img = f.on(img, .4); finish(img, 'winter-night.webp', 5, .45)


if __name__ == '__main__':
    for scene in (north, capital, sea, edge, night): scene()
    for p in sorted(OUT.glob('winter-*.webp')): print(p.name, p.stat().st_size // 1024, 'KB')
