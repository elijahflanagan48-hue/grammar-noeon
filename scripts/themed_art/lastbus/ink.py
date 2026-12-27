"""Ink kit for «Последний рейс»: grey-tone drawing (cairo) -> halftone comic print with one red spot colour. All shapes are original."""
import math, random, cairo, cv2, numpy as np
W, H = 1650, 1100


class Page:
    def __init__(s, seed=1):
        s.rng = random.Random(seed); s.np = np.random.default_rng(seed)
        s.surf = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H); s.c = cairo.Context(s.surf)
        s.c.set_line_cap(cairo.LINE_CAP_ROUND); s.c.set_line_join(cairo.LINE_JOIN_ROUND)

    # grey: g; red spot: ('r', g)
    def ink(s, g, a=1):
        if isinstance(g, tuple): s.c.set_source_rgba(g[1], 0, 0, a)
        else: s.c.set_source_rgba(g, g, g, a)

    def poly(s, pts, g, line=None, lw=3, close=True):
        c = s.c; c.new_path(); c.move_to(*pts[0])
        for p in pts[1:]: c.line_to(*p)
        if close: c.close_path()
        if g is not None: s.ink(g); c.fill_preserve() if line is not None else c.fill()
        if line is not None: s.ink(line); c.set_line_width(lw); c.stroke()

    def rect(s, x, y, w, h, g, line=None, lw=3, r=0):
        c = s.c; c.new_path()
        if r:
            for cx, cy, a in ((x+w-r, y+r, -90), (x+w-r, y+h-r, 0), (x+r, y+h-r, 90), (x+r, y+r, 180)): c.arc(cx, cy, r, math.radians(a), math.radians(a+90))
            c.close_path()
        else: c.rectangle(x, y, w, h)
        if g is not None: s.ink(g); c.fill_preserve()
        if line is not None: s.ink(line); c.set_line_width(lw); c.stroke()
        c.new_path()

    def oval(s, x, y, rx, ry, g, rot=0, line=None, lw=3):
        c = s.c; c.save(); c.translate(x, y); c.rotate(rot); c.scale(rx, ry); c.new_path(); c.arc(0, 0, 1, 0, 6.2832); c.restore()
        if g is not None: s.ink(g); c.fill_preserve()
        if line is not None: s.ink(line); c.set_line_width(lw); c.stroke()
        c.new_path()

    def line(s, pts, g, w=3):
        c = s.c; c.new_path(); c.move_to(*pts[0])
        for p in pts[1:]: c.line_to(*p)
        s.ink(g); c.set_line_width(w); c.stroke()

    def limb(s, pts, ws, g):
        for (a, b), (wa, wb) in zip(zip(pts, pts[1:]), zip(ws, ws[1:])):
            dx, dy = b[0]-a[0], b[1]-a[1]; d = math.hypot(dx, dy) or 1; nx, ny = -dy/d, dx/d
            s.poly([(a[0]+nx*wa, a[1]+ny*wa), (b[0]+nx*wb, b[1]+ny*wb), (b[0]-nx*wb, b[1]-ny*wb), (a[0]-nx*wa, a[1]-ny*wa)], g)
            s.oval(a[0], a[1], wa, wa, g); s.oval(b[0], b[1], wb, wb, g)

    # numpy access for washes
    def arr(s):
        s.surf.flush(); return np.ndarray((H, W, 4), np.uint8, s.surf.get_data())

    def wash(s, fn):
        a = s.arr(); f = a[..., :3].astype(np.float32)/255; f = np.clip(fn(f), 0, 1); a[..., :3] = (f*255).astype(np.uint8); s.surf.mark_dirty()

    def fbm(s, sx=5, sy=3, oct=5):
        out = np.zeros((H, W), np.float32); amp = 1; tot = 0
        for o in range(oct):
            n = s.np.random((sy*2**o+2, sx*2**o+2)).astype(np.float32); out += amp*cv2.resize(n, (W, H), interpolation=cv2.INTER_CUBIC); tot += amp; amp *= .5
        return out/tot

    def sky(s, top, low, cloud=.35, horizon=700, sx=4, sy=5):
        n = s.fbm(sx, sy, 6); y = np.linspace(0, H, H)[:, None]/horizon
        g = top+(low-top)*np.clip(y, 0, 1)**1.4 + (n-.5)*cloud*2
        s.wash(lambda f: np.repeat(g[..., None], 3, 2))

    def glow(s, x, y, r, k, red=False, sy=1):
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); d = np.exp(-(((xx-x)/r)**2+((yy-y)/(r*sy))**2))*k
        def f(a):
            if red: a[..., 2] += d; a[..., 0] *= 1-np.clip(d, 0, 1); a[..., 1] *= 1-np.clip(d, 0, 1); return a
            return a+d[..., None]
        s.wash(f)

    def fog(s, y0, y1, g, k):
        n = s.fbm(4, 8, 4); y = np.arange(H)[:, None]; m = np.clip((y-y0)/(y1-y0+1), 0, 1)*np.clip((y1+(y1-y0)*.6-y)/((y1-y0)*.6), 0, 1)
        m = np.clip(m*k*(.45+n*1.1), 0, 1)[..., None]; s.wash(lambda f: f*(1-m)+g*m)

    def beam(s, pts, k, blur=30):
        m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.array(pts, np.int32)], 255); m = cv2.GaussianBlur(m, (0, 0), blur).astype(np.float32)/255*k
        s.wash(lambda f: f+m[..., None]*(1-f*.4))

    def rain(s, n, g=.8, L=60, slant=.22):
        for _ in range(n):
            x, y = s.rng.random()*W*1.1, s.rng.random()*H; l = L*(.4+s.rng.random()); s.line([(x, y), (x-l*slant, y+l)], g, s.rng.choice((1, 1.4, 2)))

    def spatter(s, x, y, r, n, g):
        for _ in range(n):
            a = s.rng.random()*6.28; d = r*s.rng.random()**.6; k = max(.8, 9*s.rng.random()**5); s.oval(x+math.cos(a)*d, y+math.sin(a)*d, k, k*s.rng.uniform(.7, 1), g)

    def frame(s, k=.55):
        """rough brush vignette in black"""
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); e = np.minimum(np.minimum(xx, W-xx)/W, np.minimum(yy, H-yy)/H*.8)
        n = s.fbm(14, 9, 4); m = np.clip((.10-e)/.10+(n-.5)*.9, 0, 1)*k; s.wash(lambda f: f*(1-m[..., None]))

    def save(s, path, cell=6.4, gain=1.0):
        a = s.arr()[..., :3].astype(np.float32)/255; red = np.clip(a[..., 2]-a[..., 1], 0, 1); isred = red > .13; g = np.where(isred, a[..., 2], a.mean(2))*gain
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); wob = (s.fbm(90, 60, 2)-.5)*5; wob2 = (s.fbm(90, 60, 2)-.5)*5
        g = cv2.remap(g.astype(np.float32), xx+wob, yy+wob2, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); r = cv2.remap(isred.astype(np.float32), xx+wob, yy+wob2, cv2.INTER_LINEAR)
        def screen(an):
            t = math.radians(an); u, v = xx*math.cos(t)+yy*math.sin(t), -xx*math.sin(t)+yy*math.cos(t); return (np.cos(u*2*math.pi/cell)+np.cos(v*2*math.pi/cell))/4
        # five inks: black, deep, mid, light, paper; the dot screen blends neighbours
        lev = np.array([[15, 14, 16], [58, 58, 64], [116, 115, 118], [178, 175, 170], [236, 230, 217]], np.float32)
        rl = np.array([[20, 8, 10], [92, 14, 16], [158, 22, 22], [204, 38, 30], [232, 74, 54]], np.float32)
        q = np.clip(g, 0, 1)*4+screen(38)*.95; lo = np.clip(np.floor(q), 0, 4); fr = np.clip((q-lo-.42)*7, 0, 1); lo = lo.astype(int); hi = np.minimum(lo+1, 4)
        out = lev[lo]*(1-fr[..., None])+lev[hi]*fr[..., None]; ro = rl[lo]*(1-fr[..., None])+rl[hi]*fr[..., None]
        out = out*(1-r[..., None])+ro*r[..., None]
        out += (s.fbm(200, 130, 2)[..., None]-.5)*14
        cv2.imwrite(path, cv2.cvtColor(np.clip(out, 0, 255).astype(np.uint8), cv2.COLOR_RGB2BGR), [cv2.IMWRITE_WEBP_QUALITY, 74] if path.endswith('webp') else [])


# ---------- figures: feet at (x, y), height h, facing d (+1 right) ----------
def person(p, x, y, h, d=1, g=.05, kind='coat', rim=None, stride=.10, arm=0, prop=None, red=None):
    if rim is not None:
        for ox, oy in ((-3*d, -2), (-2*d, 0)): person(p, x+ox, y+oy, h, d, rim, kind, None, stride, arm, prop, None)
    X = lambda u: x+u*h*d
    Y = lambda v: y-v*h
    P = lambda *q: [(X(a), Y(b)) for a, b in q]
    for k in (-1, 1):   # legs + boots
        p.limb(P((.02*k, .50), (.03*k+stride*k*.5, .27), (stride*k*.85, .04)), [h*.052, h*.040, h*.030], g)
        p.poly(P((stride*k*.85-.035, .06), (stride*k*.85+.03, .06), (stride*k*.85+.085, .015), (stride*k*.85+.085, 0), (stride*k*.85-.04, 0)), g)
    slim = kind in ('kid', 'jacket')
    if kind == 'long':
        p.poly(P((-.075, .83), (.07, .83), (.10, .60), (.12, .26), (.05, .22), (0, .25), (-.07, .21), (-.13, .25), (-.10, .60)), g)
    else:
        w = .085 if slim else .10
        p.poly(P((-w, .82), (w*.9, .82), (w*1.05, .62), (w*.95, .45), (-w, .45), (-w*1.1, .62)), g)
    p.poly(P((-.045, .80), (-.03, .88), (.035, .88), (.05, .80)), g)
    p.oval(X(.012), Y(.925), h*.052, h*.066, g)
    p.poly(P((.05, .935), (.075, .912), (.05, .90)), g)   # nose
    if kind == 'long': p.poly(P((-.035, .985), (-.085, .95), (-.11, .85), (-.075, .78), (-.05, .86)), g)   # loose hair
    if kind == 'jacket': p.oval(X(-.045), Y(.985), h*.028, h*.028, g); p.poly(P((-.10, .84), (.08, .84), (.09, .79), (-.10, .79)), g)   # bun, collar
    if kind == 'coat': p.poly(P((-.055, .965), (.05, .965), (.10, .945), (.10, .955), (.055, .975), (.045, 1.01), (-.05, 1.01)), g)   # driver's flat cap
    if kind == 'kid':
        p.poly(P((-.07, .82), (-.08, .92), (-.045, 1.0), (.03, 1.0), (.045, .965), (-.02, .95), (-.03, .84)), g)   # hood
        p.rect(min(X(-.21), X(-.08)), Y(.80), .13*h, .27*h, g, r=.03*h); p.line(P((-.17, .80), (-.20, 1.16)), g, max(1.5, h*.008))   # radio pack with aerial
    if red is not None:
        if kind == 'long': p.poly(P((-.06, .84), (.055, .84), (.06, .80), (-.06, .79)), red); p.poly(P((-.05, .80), (-.02, .80), (-.05, .64), (-.085, .66)), red)
        elif kind == 'kid': p.rect(min(X(-.19), X(-.10)), Y(.74), .09*h, .05*h, red)
        elif kind == 'jacket': p.rect(min(X(-.02), X(.05)), Y(.70), .07*h, .07*h, red)
        else: p.poly(P((-.055, .972), (.05, .972), (.05, .985), (-.052, .985)), red)
    # arms
    far = P((-.05, .79), (-.09, .62), (-.05, .48)); p.limb(far, [h*.034, h*.028, h*.022], g)
    if arm == 1: near = P((.05, .79), (.17, .70), (.31, .73))
    elif arm == 2: near = P((.05, .79), (.12, .66), (.06, .84))
    else: near = P((.055, .79), (.10, .62), (.09, .46))
    p.limb(near, [h*.034, h*.028, h*.020], g); hx, hy = near[-1]
    if prop == 'torch': p.line([(hx, hy), (hx+.06*h*d, hy-.005*h)], g, h*.028)
    if prop == 'spanner': p.line([(hx, hy), (hx+.05*h*d, hy+.20*h)], g, h*.018); p.oval(hx+.055*h*d, hy+.22*h, h*.024, h*.024, g)
    if prop == 'bag': p.rect(hx-.07*h, hy, .15*h, .12*h, g, r=.015*h)
    if prop == 'case':
        p.rect(hx-.08*h, hy+.02*h, .17*h, .12*h, g, r=.015*h)
        if red is not None: p.rect(hx-.08*h, hy+.065*h, .17*h, .03*h, red)
    return hx, hy


def walker(p, x, y, h, d=1, g=.05, seed=0, rim=None, reach=None):
    """The infected: broken posture, no faces, no gore."""
    if rim is not None: walker(p, x-3*d, y-2, h, d, rim, seed, None, reach)
    r = random.Random(seed); lean = r.uniform(.06, .17); reach = r.random() < .5 if reach is None else reach; st = r.uniform(.08, .15); tilt = r.uniform(-.05, .07); sh = r.uniform(-.03, .03)
    P = lambda *q: [(x+a*h*d, y-b*h) for a, b in q]
    p.limb(P((-.02, .48), (-.03-st*.3, .25), (-st*1.3, .02)), [h*.045, h*.034, h*.024], g); p.limb(P((.03, .48), (.06+st*.4, .27), (st*.6, .02)), [h*.045, h*.036, h*.026], g)
    p.poly(P((-st*1.3-.05, .0), (-st*1.3+.03, .0), (-st*1.3+.03, .035), (-st*1.3-.03, .04)), g); p.poly(P((st*.6-.03, 0), (st*.6+.075, 0), (st*.6+.05, .03), (st*.6-.02, .05)), g)
    t = [(-.085, .46), (-.10+lean*.5, .64), (-.10+lean, .80+sh), (.09+lean, .80-sh), (.09+lean*.6, .62), (.09, .43), (.05, .40), (.02, .45), (-.03, .39)]
    p.poly(P(*t), g)
    hx, hy = .03+lean+tilt, .885-abs(tilt)*.4
    p.limb(P((lean, .79), (hx-.01, hy-.03)), [h*.032, h*.026], g); c = P((hx+.02, hy))[0]; p.oval(c[0], c[1], h*.050, h*.064, g, rot=(tilt*4+.35)*d)
    p.poly(P((hx+.03, hy-.02), (hx+.075, hy-.045), (hx+.02, hy-.065)), g)   # slack jaw
    for k in range(5): a = r.uniform(-.05, .03); p.line(P((hx+a+.01, hy+.05), (hx+a-.02, hy+.05-r.uniform(.06, .12))), g, max(1, h*.007))
    s1, s2 = (-.08+lean, .78+sh), (.08+lean, .78-sh)
    if reach: arms = [(s2, (.20+lean, .68), (.34+lean, .70+r.uniform(-.06, .06))), (s1, (.12+lean, .62), (.27+lean, .60+r.uniform(-.05, .05)))]
    else: arms = [(s2, (.13+lean, .60), (.15+lean, .42)), (s1, (-.10+lean*.6, .58), (-.05+lean*.4, .38))]
    for a in arms:
        q = P(*a); p.limb(q, [h*.032, h*.025, h*.017], g); ex, ey = q[2]
        for f in (-.03, 0, .03): p.line([(ex, ey), (ex+(.045*h*d if reach else f*h*.6), ey+(f*h+.012*h if reach else .05*h))], g, max(1.2, h*.009))
    for k in range(4): a = -.07+k*.045; p.poly(P((a, .45), (a+.035, .45), (a+.015+r.uniform(-.02, .02), .45-r.uniform(.04, .10))), g)   # torn hem


def dog(p, x, y, h, d=1, g=.05, rim=None, red=None, sit=False):
    if rim is not None: dog(p, x-3*d, y-2, h, d, rim)
    P = lambda *q: [(x+a*h*d, y-b*h) for a, b in q]
    for a in (-.42, -.30, .30, .40): p.limb(P((a, .5), (a-.03 if a < 0 else a, .25), (a+.02, .03)), [h*.09, h*.055, h*.045], g)
    p.poly(P((-.50, .74), (.0, .70), (.42, .80), (.50, .60), (.40, .38), (0, .42), (-.42, .40), (-.54, .55)), g)
    p.limb(P((.40, .68), (.56, .92)), [h*.14, h*.11], g); p.oval(*P((.60, .98))[0], h*.16, h*.14, g); p.poly(P((.66, 1.04), (.92, .95), (.92, .87), (.66, .86)), g)
    p.poly(P((.46, 1.06), (.50, 1.28), (.62, 1.10)), g); p.poly(P((.58, 1.08), (.68, 1.24), (.70, 1.06)), g)
    p.limb(P((-.50, .68), (-.70, .82), (-.76, 1.02)), [h*.055, h*.045, h*.025], g)
    if red is not None: p.line(P((.40, .84), (.57, .78)), red, h*.07)


def bus(p, x, y, s, d=1, lit=True, body=('r', .62), back=False):
    """Old double-decker, route 29, windows boarded. x = left edge, y = ground, s = length."""
    L, HH = s, s*.47; top = y-HH-s*.035; dark = .04
    p.oval(x+L/2, y+2, L*.53, s*.022, 0.02)
    p.rect(x, top, L, HH, body, dark, s*.007, r=s*.03)
    shade = ('r', body[1]*.62) if isinstance(body, tuple) else body*.6
    p.rect(x+s*.008, top+HH*.80, L-s*.016, HH*.19, shade); p.rect(x+s*.006, top+HH*.455, L-s*.012, HH*.055, .82, dark, s*.003)
    p.rect(x+s*.03, top-s*.028, L*.55, s*.026, .20, dark, s*.004); p.rect(x+L*.2, top-s*.055, L*.16, s*.03, .35, dark, s*.004); p.rect(x+L*.38, top-s*.05, L*.1, s*.024, .5, dark, s*.004)   # roof rack
    for row, (yy, hh) in enumerate(((.11, .27), (.56, .235))):
        n = 6
        for k in range(n):
            wx = x+L*(.045+k*.157); ww = L*.128
            if row == 1 and ((d > 0 and k == 0) or (d < 0 and k == n-1)):   # rear platform door
                p.rect(wx, top+HH*.56, ww*.8, HH*.42, .06, dark, s*.004); continue
            on = lit and (k+row) % 3 != 1
            p.rect(wx, top+HH*yy, ww, HH*hh, .88 if on else .13, dark, s*.005, r=s*.007)
            if (k*7+row*3) % 4 == 0:
                for b in (.12, .55): p.poly([(wx-3, top+HH*(yy+hh*b)), (wx+ww+3, top+HH*(yy+hh*(b-.08))), (wx+ww+3, top+HH*(yy+hh*(b+.2))), (wx-3, top+HH*(yy+hh*(b+.28)))], .42, dark, s*.0035)
            elif not on: p.line([(wx+ww*.2, top+HH*(yy+hh*.8)), (wx+ww*.5, top+HH*(yy+hh*.2))], .35, s*.004)
    fx = x+L*.80 if d > 0 else x+L*.05
    p.rect(fx, top+HH*.015, L*.15, HH*.085, .05, dark, 2); p.c.select_font_face('DejaVu Sans', 0, 1); p.c.set_font_size(HH*.085); p.ink(.95); p.c.move_to(fx+L*.05, top+HH*.088); p.c.show_text('29'); p.c.new_path()
    for w in (.21, .78):
        cx = x+L*w; p.oval(cx, y-s*.045, s*.070, s*.070, .03); p.oval(cx, y-s*.045, s*.048, s*.048, .10); p.oval(cx, y-s*.045, s*.026, s*.026, .45, 0, .04, 3)
    hx = x+L-s*.006 if d > 0 else x+s*.006; p.rect(hx-(s*.018 if d > 0 else 0), y-s*.105, s*.018, s*.04, .97, dark, 2)
    p.line([(x+(L if d > 0 else 0), y-s*.055), (x+(L if d > 0 else 0)+d*s*.02, y-s*.055)], .3, s*.02)
    for k in range(26): xx = x+L*p.rng.random(); yy = y-HH*(.02+.2*p.rng.random()); p.oval(xx, yy, s*.006*p.rng.random(), s*.004*p.rng.random(), dark)
    return hx, y-s*.085


def building(p, x, y, w, h, g, win=.7, lit=.04, broken=.25):
    r = p.rng; tops = [(x, y), (x, y-h)]
    if r.random() < broken:
        n = 7
        for k in range(1, n): tops.append((x+w*k/n, y-h+h*.16*r.random()))
        tops += [(x+w, y-h*.86)]
    else: tops += [(x+w, y-h)]
    p.poly(tops+[(x+w, y)], g, max(0, g-.12), 3)
    cw, ch = w/max(3, round(w/42)), 46; n = round(w/cw)
    for j in range(int(h*.84//ch)):
        for i in range(n):
            wx, wy = x+cw*(i+.22), y-h*.84+j*ch
            if r.random() < win: p.rect(wx, wy, cw*.55, ch*.6, .92 if r.random() < lit else max(.02, g-.13-r.random()*.05))
    if r.random() < .5: ax = x+w*r.uniform(.2, .8); p.line([(ax, y-h+4), (ax, y-h-r.uniform(30, 80))], max(0, g-.1), 3)


def car(p, x, y, s, g=.3, d=1, door=False):
    X = lambda u: x+(u if d > 0 else 1-u)*s
    q = [(0, 0), (.0, .16), (.04, .21), (.18, .24), (.32, .39), (.66, .40), (.82, .24), (.97, .20), (1, .12), (1, 0)]
    p.oval(x+s/2, y+3, s*.54, s*.035, .02); p.poly([(X(a), y-s*(b+.06)) for a, b in q], g, .03, s*.012)
    p.poly([(X(a), y-s*(b+.06)) for a, b in ((.23, .245), (.335, .36), (.47, .365), (.47, .245))], .08, .03, 3); p.poly([(X(a), y-s*(b+.06)) for a, b in ((.50, .245), (.50, .365), (.645, .365), (.76, .245))], .08, .03, 3)
    p.line([(X(.485), y-s*.29), (X(.485), y-s*.09)], .05, 3); p.line([(X(.03), y-s*.20), (X(.97), y-s*.19)], min(1, g+.22), 3)
    if door: p.poly([(X(.50), y-s*.08), (X(.30), y-s*.02), (X(.33), y-s*.30), (X(.50), y-s*.31)], g*.75, .03, 4)
    for w in (.2, .8): p.oval(X(w), y-s*.075, s*.082, s*.082, .03); p.oval(X(w), y-s*.075, s*.04, s*.04, .4, 0, .03, 3)


def tree(p, x, y, h, w, g, seed=0, depth=5):
    r = random.Random(seed)
    def br(x, y, a, l, w, n):
        x2, y2 = x+math.cos(a)*l, y+math.sin(a)*l; p.limb([(x, y), (x2, y2)], [w, w*.68], g)
        if n:
            for _ in range(r.choice((2, 2, 3))): br(x2, y2, a+r.uniform(-.75, .75), l*r.uniform(.60, .82), w*.62, n-1)
    p.poly([(x-w*2.1, y+6), (x-w, y-h*.08), (x+w, y-h*.08), (x+w*2.4, y+6)], g); br(x, y, -math.pi/2+r.uniform(-.08, .08), h*.36, w, depth)


def birds(p, x, y, n, sp, g=.04):
    for _ in range(n):
        a, b = x+p.rng.gauss(0, sp), y+p.rng.gauss(0, sp*.4); s = p.rng.uniform(6, 15); k = p.rng.uniform(.2, .7); p.line([(a-s, b-s*k), (a-s*.4, b-s*.15), (a, b), (a+s*.4, b-s*.2), (a+s, b-s*k)], g, 2.6)
