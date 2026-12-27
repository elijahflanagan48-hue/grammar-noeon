"""Original scenes for the 'coast' pack: a warm fictional shoreline of our own (no real brands, no places, vehicles or art of any game)."""
from lib import *
which = sys.argv[1]; out = sys.argv[2]; r = random.Random(17)
def flat(name, c, rough=.6, **k): return material(name, lambda n: pbr(n, c, rough, **k))
def plaster(name, c): return material(name, lambda n: pbr(n, n.mix(n.ramp(n.noise(n.scale(n.pos(), (1, 1, .3)), .5, 8, .6), [(.35, .5), (.65, 0)]), c, tuple(q * .55 for q in c)), .8, n.bump(n.noise(n.pos(), 9, 5), .15, .03)))
def box(c, size, mat, rot=0): b = Build(); b.box(c, size, rot); return b.done('box', mat)
def tube_path(pts, q, mat, n=8):
    V = []; F = []
    for i, p in enumerate(pts):
        p = Vector(p); d = (Vector(pts[min(i + 1, len(pts) - 1)]) - Vector(pts[max(i - 1, 0)])).normalized(); a = d.cross(Vector((.13, .2, 1)) if abs(d.z) < .9 else Vector((1, 0, 0))).normalized(); b = d.cross(a); w = q(i / (len(pts) - 1)) if callable(q) else q
        for j in range(n): t = TAU * j / n; V.append(tuple(p + a * w * math.cos(t) + b * w * math.sin(t)))
    for i in range(len(pts) - 1):
        for j in range(n): F.append((i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j))
    return mesh('tube', V, F, mat, smooth=True)
def palm_mesh(seed, leaf, bark, H=9.0):
    q = random.Random(seed); lean = q.uniform(.4, 1.6); V = []; F = []; M = []; n = 9; S = 22; top = None
    for i in range(S + 1):
        t = i / S; x = lean * t * t; z = H * t; w = (.21 - .10 * t) * (1 + .10 * (i % 2)) + .10 * math.exp(-t * 14)
        for j in range(n): a = TAU * j / n; V.append((x + w * math.cos(a), w * math.sin(a), z))
        top = Vector((x, 0, z))
    for i in range(S):
        for j in range(n): F.append((i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j)); M.append(1)
    for k in range(26):
        a = TAU * k / 26 * 1.0 + q.uniform(-.15, .15); up = q.uniform(-.45, 1.05); L = q.uniform(2.3, 3.0); d = Vector((math.cos(a), math.sin(a), 0)); sd = Vector((-d.y, d.x, 0)); m = 20; P = []
        for i in range(m + 1): t = i / m; P.append(top + d * L * (t * math.cos(up * .7)) + Vector((0, 0, L * (math.sin(up) * t - (.62 + .22 * up) * t * t))))
        for i in range(m):
            t = i / m; l = .62 * math.sin(min(1, t * 1.1 + .13) * math.pi) ** .6 + .05; g = (P[i + 1] - P[i]).normalized()
            for sg in (-1, 1): tip = P[i] + sd * sg * l * .8 + g * l * .55 + Vector((0, 0, -l * q.uniform(.35, .7))); j = len(V); V += [tuple(P[i]), tuple(P[i] + g * .10), tuple(tip)]; F.append((j, j + 1, j + 2)); M.append(0)
    me = bpy.data.meshes.new('palm'); me.from_pydata([tuple(v) for v in V], [], F); me.materials.append(leaf); me.materials.append(bark); me.polygons.foreach_set('material_index', M); me.update(); return me
def palms(): leaf = material('frond', lambda n: n.add('MixShader', i0=.25, i1=pbr(n, (.030, .060, .022), .5), i2=n.add('BsdfTranslucent', Color=(.09, .14, .03)))); bark = material('bark', lambda n: pbr(n, n.mix(n.noise(n.scale(n.pos(), (1, 1, 5)), 1.6, 5), (.16, .11, .075), (.06, .042, .03)), .9)); return [palm_mesh(i, leaf, bark, 8 + i) for i in range(4)]
def car(x, y, rot, col, z=0, on=True, s=1.0):
    """A plain made-up saloon: lofted sections, no maker's features."""
    R = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Scale(s, 4); paint = material('paint', lambda n: n.add('BsdfPrincipled', Base_Color=col, Roughness=.28, Metallic=.3, Coat_Weight=.8, Coat_Roughness=.06)); glass = flat('glass', (.012, .014, .018), .06); black = flat('tyre', (.012, .012, .013), .7)
    st = [(-2.3, .55, .62, .74), (-2.2, .30, .86, .86), (-1.6, .24, .93, .90), (-.9, .22, .95, .91), (0, .22, .94, .92), (.9, .22, .90, .91), (1.7, .24, .82, .89), (2.2, .30, .70, .82), (2.32, .45, .58, .70)]; V = []; F = []
    for sx, lo, hi, w in st: V += [(sx, -w, lo), (sx, -w * 1.02, (lo + hi) / 2), (sx, -w * .97, hi - .05), (sx, -w * .84, hi), (sx, w * .84, hi), (sx, w * .97, hi - .05), (sx, w * 1.02, (lo + hi) / 2), (sx, w, lo)]
    k = 8
    for i in range(len(st) - 1): F += [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for j in range(k)]
    F += [tuple(range(k)), tuple(range((len(st) - 1) * k, len(st) * k))]
    def add(V, F, m, sub=0, sm=True):
        o = mesh('car', [tuple(R @ Vector(v)) for v in V], F, m, smooth=sm)
        if sub: q = o.modifiers.new('s', 'SUBSURF'); q.levels = q.render_levels = sub
    add(V, F, paint, 2); cab = [(-1.75, .90, .74), (-1.05, 1.36, .60), (.10, 1.40, .60), (.98, .90, .74)]; V = []; [V.extend([(a, -w, h), (a, w, h)]) for a, h, w in cab]; add([(a * 1.0, b, c) for a, b, c in V], [(0, 1, 3, 2), (4, 5, 7, 6), (0, 2, 4, 6), (1, 7, 5, 3)], glass, 0, False); add([(-1.08, -.61, 1.36), (-1.08, .61, 1.36), (.13, .61, 1.41), (.13, -.61, 1.41)], [(0, 1, 2, 3)], paint)
    for a in (-1.45, 1.42):
        for sg in (-1, 1):
            V = []; F = []
            for j in range(24): t = TAU * j / 24; V += [(a + .34 * math.cos(t), sg * .93, .34 + .34 * math.sin(t)), (a + .34 * math.cos(t), sg * .70, .34 + .34 * math.sin(t))]
            F = [(2 * j, 2 * j + 1, (2 * j + 3) % 48, (2 * j + 2) % 48) for j in range(24)] + [tuple(range(0, 48, 2))]; add(V, F, black); V = [(a + .19 * math.cos(TAU * j / 20), sg * .935, .34 + .19 * math.sin(TAU * j / 20)) for j in range(20)]; add(V, [tuple(range(20))], flat('rim', (.45, .45, .47), .25, Metallic=1.0))
    red = glowmat('tail', (1, .03, .015), 14 if on else .6); white = glowmat('head', (1, .80, .52), 22 if on else .5)
    for sg in (-1, 1): add([(-2.34, sg * .42, .60), (-2.34, sg * .74, .60), (-2.31, sg * .74, .72), (-2.33, sg * .42, .72)], [(0, 1, 2, 3)], red, 0, False); add([(2.36, sg * .45, .50), (2.33, sg * .68, .50), (2.28, sg * .68, .61), (2.32, sg * .45, .61)], [(0, 1, 2, 3)], white, 0, False)
    if on:
        p = R @ Vector((-2.8, 0, .6)); lamp(p.x, p.y, p.z, 22, (1, .05, .03), .3); p = R @ Vector((3.2, 0, .55)); lamp(p.x, p.y, p.z, 120, (1, .78, .5), .25)
def text(s, loc, size, mat, rot=(1.5708, 0, 0), ext=.02, bev=0):
    c = bpy.data.curves.new('t', 'FONT'); c.body = s; c.size = size; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = ext; c.bevel_depth = bev; o = bpy.data.objects.new('t', c); o.location = loc; o.rotation_euler = rot; c.materials.append(mat); bpy.context.collection.objects.link(o); return o
def wet(name, base=(.022, .023, .026)):
    def b(n): p = n.pos(); pud = n.ramp(n.noise(p, .22, 7, .6), [(.44, .42), (.58, .05)]); return pbr(n, n.mix(n.noise(p, 14, 5, .7), base, tuple(q * 2.2 for q in base)), pud, n.bump(n.noise(p, 26, 5, .7), .12, .02))
    return material(name, b)
def sea_mat(c=(.012, .10, .115), rough=.10, amp=.5):
    def b(n): g = n.pos(); a = n.noise(n.scale(g, (.6, 1.6, 1)), .35, 8, .6, .4); return pbr(n, c, rough, n.bump(n.math('ADD', a, n.math('MULTIPLY', n.noise(n.scale(g, (.7, 1.4, 1)), 2.4, 4), .16)), amp, .5))
    return material('sea', b)
def plane(z, mat, s=4000): return mesh('pl', [(-s, -60, z), (s, -60, z), (s, s, z), (-s, s, z)], [(0, 1, 2, 3)], mat, [(-s, -60), (s, -60), (s, s), (-s, s)])
def planks(c, size, mat, n, gap=.03, along='y'):
    for i in range(n):
        if along == 'y': w = size[1] / n; box((c[0] + r.uniform(-.03, .03), c[1] - size[1] / 2 + (i + .5) * w, c[2] + r.uniform(-.008, .008)), (size[0] + r.uniform(-.06, .06), w - gap, size[2]), mat)
def tower_block(x, y, w, d, h, wall_, lit, k=.35, fl=3.4, cw=2.6, warm=None):
    box((x, y, h / 2), (w, d, h), wall_); warm = warm or lit
    for i in range(int(h / fl) - 1):
        for j in range(int(w / cw)):
            if r.random() < k: a = x - w / 2 + (j + .5) * w / int(w / cw); z = 2 + (i + .5) * fl; G[r.random() < .3].quad([(a - cw * .33, y - d / 2 - .04, z - .9), (a + cw * .33, y - d / 2 - .04, z - .9), (a + cw * .33, y - d / 2 - .04, z + .9), (a - cw * .33, y - d / 2 - .04, z + .9)], [(0, 0)] * 4)
G = {False: Build(), True: Build()}
def lights_done(a=(1, .62, .28), b=(.45, .85, 1), k=2.0): G[False].done('g1', glowmat('g1', a, k)); G[True].done('g2', glowmat('g2', b, k * .8))

if which == 'keys':
    reset(fog=(.86, .50, .30), dens=.0012, exposure=0); S = sun(-47, 11, 3.8, (1, .60, .32), 1.5)
    sky([(0, (1.0, .56, .26)), (.12, (.62, .42, .36)), (.35, (.14, .27, .38)), (1, (.02, .08, .18))], ((.22, .17, .20), (1.0, .62, .40), .44, .8), [(tuple(S), (1, .6, .25), 30, .7), (tuple(S), (1, .8, .5), 2000, 1)], k=.85)
    plane(0, sea_mat((.010, .125, .125), .08, .42)); W1 = material('wood', lambda n: pbr(n, n.mix(n.noise(n.scale(n.pos(), (9, 1, 9)), .8, 7), (.23, .16, .11), (.08, .055, .04)), .8)); PM = palms()
    def isl(x, y): return 1.9 * np.exp(-(((x + 13) / 17) ** 2 + ((y - 62) / 13) ** 2)) + 1.8 * np.exp(-(((x - 46) / 22) ** 2 + ((y - 130) / 16) ** 2)) - .55 + .12 * fbm(x, y, 3, 4)
    terrain('isl', -60, 90, 30, 170, 300, 260, isl, ground_mat('sand', (.62, .47, .32), (.44, .33, .22), None, scale=.4, bump=.3))
    planks((0, 24, .95), (2.0, 44, .07), W1, 150)
    for y in range(3, 47, 5):
        for x in (-.95, .95): b = Build(); b.tube((x, y), [(.12, -2), (.11, 1.75 if y % 2 else 1.35), (0, 1.76 if y % 2 else 1.36)], 10); b.done('post', W1)
    HX, HY = -3, 52; paint = plaster('teal', (.16, .42, .42)); white = plaster('white', (.72, .66, .58)); roof = material('tin', lambda n: pbr(n, n.mix(n.noise(n.pos(), .8, 6), (.34, .30, .28), (.20, .12, .08)), .45, n.bump(n.add('TexWave', 1, Vector=n.pos(), Scale=1.8, props=dict(bands_direction='X')), .5, .05), Metallic=.6))
    planks((HX, HY, 2.5), (13, 10, .16), W1, 30)
    for x in (-6, -2, 2, 6):
        for y in (-4.6, 0, 4.6): b = Build(); b.tube((HX + x, HY + y), [(.17, -2), (.17, 2.5)], 10); b.done('stilt', W1)
    box((HX, HY + 1, 4.1), (10.5, 6.5, 3.1), paint); b = Build(); L, Wd, z0, z1 = 6.9, 5.6, 5.5, 8.3
    for sg in (-1, 1): q = [(HX - L, HY + sg * Wd, z0), (HX + L, HY + sg * Wd, z0), (HX + 3.4, HY + .4, z1), (HX - 3.4, HY + .4, z1)]; b.quad(q if sg < 0 else q[::-1], [(0, 0)] * 4)
    for sg in (-1, 1): q = [(HX + sg * L, HY - Wd, z0), (HX + sg * L, HY + Wd, z0), (HX + sg * 3.4, HY + .4, z1)]; b.quad(q, [(0, 0)] * 3)
    b.done('roof', roof)
    for x in (-6.2, -2.1, 2.1, 6.2): box((HX + x, HY - 4.7, 4), (.16, .16, 3), white)
    for x in np.arange(-6.2, 6.3, .42):
        if abs(x) > 1: box((HX + x, HY - 4.7, 3.05), (.06, .06, .95), white)
    for sg in (-1, 1): box((HX + sg * 3.65, HY - 4.7, 3.55), (5.2, .1, .08), white)
    gw = glowmat('win', (1, .44, .11), 1.1)
    for x in (-3.4, 3.4): box((HX + x, HY - 2.28, 4.2), (1.9, .06, 1.35), gw); box((HX + x, HY - 2.33, 4.2), (.08, .06, 1.4), white); box((HX + x, HY - 2.33, 4.2), (1.95, .06, .08), white); box((HX + x, HY - 2.33, 3.45), (2.2, .14, .1), white)
    box((HX, HY - 2.28, 3.65), (1.15, .06, 2.15), white); lamp(HX, HY - 3.6, 5, 90, (1, .55, .2), .15); lamp(HX + 4, HY - 3.8, 4.6, 40, (1, .55, .2), .15)
    for i in range(14): z = 1 + i * .115; box((HX + 3 - 0, HY - 5.2 - (13 - i) * .22, z), (1.6, .26, .06), W1)
    for x, y, s in [(-14, 60, 1.05), (-18, 57, .9), (-11, 66, 1.15), (8, 62, .95), (-22, 64, 1.0), (-7, 68, 1.2), (38, 126, 1.2), (48, 132, 1.4), (55, 128, 1.1), (42, 136, 1.3), (62, 134, 1.2)]: put(r.choice(PM), x, y, float(isl(np.array(x * 1.), np.array(y * 1.))) - .2, s, r=r, tilt=.08)
    hull = flat('hull', (.66, .62, .55), .35)
    def boat(x, y, rot, s=1.0):
        R = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Scale(s, 4); V = []; F = []; m = 7; N_ = 15
        for i in range(N_):
            t = i / (N_ - 1); w = 1.05 * (1 - max(0, (t - .45) / .55) ** 2.4) + .02; top = .62 + .38 * t * t
            for j in range(m): a = j / (m - 1) * math.pi; V.append(tuple(R @ Vector((-2.8 + 5.8 * t, -w * math.cos(a), top - (top + .28) * math.sin(a) ** .6))))
        for i in range(N_ - 1):
            for j in range(m - 1): k = i * m + j; F.append((k, k + 1, k + m + 1, k + m))
        F.append(tuple(range(m))); mesh('boat', V, F, hull, smooth=True); V = [tuple(R @ Vector(p)) for p in [(-2.7, -.95, .5), (-2.7, .95, .5), (.6, .95, .5), (2.4, .2, .7), (2.4, -.2, .7), (.6, -.95, .5)]]; mesh('deck', V, [tuple(range(6))], W1)
        p = R @ Vector((-.2, 0, .95)); box(tuple(p), (.8 * s, 1.0 * s, .9 * s), hull, rot); p = R @ Vector((-3.0, 0, .7)); box(tuple(p), (.35 * s, .45 * s, .9 * s), flat('mot', (.02, .02, .022), .4), rot)
    boat(3.1, 21, 1.45, 1.0); boat(-3.0, 33, 1.7, .9); boat(24, 78, .5, 1.2); boat(70, 210, 2.6, 1.4)
    camera((.55, -3.2, 3.3), (-.4, 40, 3.3), 30)
if which == 'motel':
    reset(fog=(.10, .15, .22), dens=.003, exposure=.35); S = sun(-150, 25, .12, (.5, .65, 1), 3)
    sky([(0, (.62, .27, .16)), (.06, (.36, .22, .24)), (.22, (.07, .12, .22)), (1, (.012, .025, .065))], ((.025, .035, .06), (.34, .20, .20), .55, .9), None, k=.55)
    plane(0, wet('asphalt')); PM = palms(); wal = plaster('wall', (.50, .30, .22)); teal = plaster('teal', (.10, .30, .31)); white = plaster('trim', (.60, .54, .47)); dark = flat('dk', (.02, .02, .025), .4)
    for x in range(-22, 14, 4): box((x + 2, 21.5, .012), (.10, 5, .006), white)
    def wing(x0, n, y, rot=False):
        for f in range(2):
            z = f * 3.1
            for i in range(n):
                x = x0 + i * 4.2; P = (lambda a, b: (x + a, y + b)) if not rot else (lambda a, b: (x0 + b, y - i * 4.2 - a)); rr = 0 if not rot else math.pi / 2
                q = P(0, 3); box((q[0], q[1], z + 1.5), (4.2, 6, 3.0), wal, rr); q = P(-1.1, -.05); box((q[0], q[1], z + 1.12), (1.0, .1, 2.2), teal, rr); on = r.random() < .55; q = P(.85, -.05); box((q[0], q[1], z + 1.45), (1.7, .08, 1.15), glowmat('w', (1, .42, .11), .75) if on else dark, rr); q = P(.85, -.1); box((q[0], q[1], z + .85), (1.95, .2, .09), white, rr)
                q = P(-.2, -.28); lamp(q[0], q[1], z + 2.45, 16, (1, .52, .2), .08); box((q[0], q[1], z + 2.55), (.16, .16, .2), glowmat('lm', (1, .6, .28), 7), rr)
            L = n * 4.2; c = (x0 + L / 2 - 2.1, y - .85) if not rot else (x0 - .85, y - L / 2 + 2.1); size = (L + .4, 1.9, .2) if not rot else (1.9, L + .4, .2); box((c[0], c[1], z + 3.05), size, white)
            if f:
                e = (c[0], y - 1.72) if not rot else (x0 - 1.72, c[1]); box((e[0], e[1], z + 1.05), (L + .3, .07, .07) if not rot else (.07, L + .3, .07), teal)
                for i in range(int(L / .5)): a = -L / 2 + i * .5; p = (c[0] + a, y - 1.72) if not rot else (x0 - 1.72, c[1] + a); box((p[0], p[1], z + .5), (.04, .04, 1.05), teal)
            for i in range(n + 1): p = (x0 - 2.1 + i * 4.2, y - 1.72) if not rot else (x0 - 1.72, y + 2.1 - i * 4.2); box((p[0], p[1], z + 1.5), (.12, .12, 3), white)
    wing(-17, 8, 30); wing(19.5, 3, 28, True)
    neon = glowmat('neonA', (1, .16, .06), 3.5); neon2 = glowmat('neonB', (.05, .75, .65), 2.6); SX, SY = -6.2, 15.5
    box((SX - 1.4, SY, 3.4), (.24, .24, 6.8), dark); box((SX + 1.4, SY, 3.4), (.24, .24, 6.8), dark); box((SX, SY, 7.0), (5.6, .5, 2.0), plaster('sg', (.05, .15, .17))); text('MOTEL', (SX, SY - .30, 7.0), 1.5, neon, ext=.03); box((SX, SY, 5.45), (3.4, .4, .75), plaster('sg2', (.42, .16, .08))); text('ROOMS', (SX, SY - .25, 5.45), .55, neon2)
    fr = [(SX - 2.7, SY - .3, 6.12), (SX + 2.7, SY - .3, 6.12), (SX + 2.7, SY - .3, 7.88), (SX - 2.7, SY - .3, 7.88), (SX - 2.7, SY - .3, 6.12)]
    for a, b_ in zip(fr, fr[1:]): tube_path([a, tuple((Vector(a) + Vector(b_)) / 2), b_], .035, neon2)
    lamp(SX, SY - 1.6, 6.9, 240, (1, .22, .10), .6); lamp(SX, SY - 1.4, 5.0, 60, (.1, .85, .75), .4)
    car(3.6, 20.5, math.pi / 2 + .02, (.30, .055, .03), on=False); car(-13.5, 20.8, math.pi / 2, (.06, .14, .17), on=False); car(11.8, 20.6, -math.pi / 2, (.30, .27, .20), on=False); car(4.9, 12.5, 1.95, (.045, .05, .06), on=True)
    for x, y, s in [(-11, 26, .95), (15.2, 14, 1.05), (-21, 20, 1.1), (4, 40, 1.35), (-8, 42, 1.5), (26, 38, 1.4), (13, 42, 1.3)]: put(r.choice(PM), x, y, 0, s, r=r, tilt=.06)
    for x in (-34, -4, 26): box((x, 47, 5.5), (.24, .24, 11), dark); box((x, 47, 10.2), (2.6, .14, .14), dark)
    for k in (-1.1, 0, 1.1): tube_path([(-34 + i * 3, 47 + k * .02, 10.3 - 1.2 * (1 - ((i % 10) / 5 - 1) ** 2) + k * .02) for i in range(21)], .02, dark, 4)
    camera((1.2, -3.0, 2.0), (-.6, 20, 4.3), 27)
if which == 'city':
    reset(fog=(.14, .13, .20), dens=.0022, exposure=.3); S = sun(-160, 20, .15, (.6, .6, 1), 4)
    sky([(0, (.95, .40, .20)), (.07, (.55, .26, .26)), (.25, (.10, .13, .26)), (1, (.012, .028, .075))], ((.05, .05, .085), (.62, .30, .24), .48, .8), None, k=.6)
    plane(0, wet('road')); PM = palms(); white = plaster('w', (.62, .56, .50)); pave = plaster('pave', (.26, .22, .20)); dark = flat('dk', (.02, .02, .025), .4)
    cols = [(.12, .34, .34), (.52, .32, .20), (.50, .44, .34), (.14, .25, .36), (.48, .24, .19), (.30, .40, .28)]; neons = [(1, .32, .08), (.05, .80, .75), (1, .62, .12), (.15, .55, 1), (1, .22, .14), (.2, .9, .5)]
    box((-9.6, 90, .08), (5, 220, .16), pave); box((13.5, 90, .08), (9, 220, .16), pave)
    names = ['CORAL', 'MARLIN', 'SUNDIAL', 'PELICAN', 'LAGOON', 'ORCHID']
    for i in range(9):
        y = 12 + i * 15.5; w = 13.5; h = [15, 12, 18, 14, 21, 13, 17, 15, 19][i]; c = cols[i % 6]; nc = neons[i % 6]; wall_ = plaster('b%d' % i, c); gl = glowmat('n%d' % i, nc, 3); X = -12.2; D = 12
        box((X - D / 2, y, h / 2), (D, w, h), wall_); box((X - D / 2 + .5, y, h / 2 + 1), (D, 3.4, h + 3.2), white); box((X - D / 2 + .2, y, h + .2), (D + .8, w + .5, .4), white)
        for f in range(1, int(h / 3.3)):
            z = f * 3.3 + 1.0; box((X + .35, y, z + 1.55), (.9, w - .6, .16), white); box((X + .82, y, z + 1.55), (.05, w - .6, .07), gl)
            for j in (-5.2, -3.1, 3.1, 5.2): g = r.random(); box((X + .03, y + j, z + .3), (.08, 1.5, 1.6), glowmat('wn', (1, .46, .14), .7) if g < .5 else dark)
        box((X + 1.6, y, 3.5), (3.4, w - 2, .3), white); box((X + 3.32, y, 3.5), (.06, w - 2, .12), gl); box((X + .05, y, 1.6), (.1, 6.5, 2.7), glowmat('dr', (1, .48, .15), .9)); lamp(X + 2.3, y, 2.8, 75, (1, .58, .26), .4); lamp(X + 2.2, y, h * .6, 130, nc, 1.0)
        for sg in (-1, 1): box((X + 1.28 - .7, y + sg * 1.72, h / 2 + 2.6), (.07, .07, h - 3), gl)
        s = names[i % 6]; [text(q, (X + .72, y, h + 1.6 - k * 1.55), 1.35, glowmat('nm', nc, 3.5), rot=(1.5708, 0, 1.5708)) for k, q in enumerate(s)]
    for i in range(26): x = r.uniform(-90, 60); y = r.uniform(190, 330); w = r.uniform(14, 26); tower_block(x, y, w, 16, r.uniform(35, 105) * (1.15 if abs(x) < 40 else .8), plaster('tw', (.07, .08, .11)), None, .4)
    lights_done(k=.7)
    for i in range(13): put(r.choice(PM), 9.8 + r.uniform(-.3, .3), 7 + i * 10.5, .15, r.uniform(1.0, 1.35), r=r, tilt=.05); put(r.choice(PM), -7.7, 13 + i * 15.5, .15, r.uniform(.75, .95), r=r, tilt=.04)
    for i, (x, y, d) in enumerate([(-1.8, 15, 1), (-2.0, 34, 1), (2.6, 27, -1), (2.8, 52, -1), (-1.9, 58, 1), (2.6, 84, -1), (-1.9, 88, 1), (2.7, 120, -1)]): car(x, y, d * math.pi / 2, [(.34, .06, .03), (.05, .16, .19), (.42, .38, .30), (.05, .055, .065)][i % 4])
    for i in range(10): car(6.3, 10 + i * 6.4 + (i > 4) * 4, math.pi / 2, r.choice([(.30, .28, .24), (.05, .14, .2), (.28, .08, .05), (.03, .035, .04), (.36, .24, .06)]), on=False)
    box((.4, 90, .008), (.14, 220, .004), glowmat('ln', (.9, .6, .15), .12)); camera((.4, -4.5, 2.9), (-1.6, 40, 6.6), 27)
if which == 'swamp':
    reset(fog=(.50, .46, .30), dens=.013, exposure=-.05); S = sun(16, 13, 3.8, (1, .74, .40), 1.5)
    sky([(0, (.95, .72, .38)), (.15, (.62, .55, .38)), (.5, (.26, .34, .34)), (1, (.10, .18, .22))], ((.36, .33, .28), (.95, .78, .52), .4, .8), [(tuple(S), (1, .72, .34), 14, .9)], k=.7)
    def wm(n): g = n.pos(); w = n.ramp(n.noise(g, .16, 8, .62), [(.52, 0), (.62, 1)]); return pbr(n, n.mix(w, (.010, .017, .010), (.055, .085, .018)), n.ramp(w, [(0, .03), (1, .55)]), n.bump(n.math('ADD', n.math('MULTIPLY', n.noise(n.scale(g, (.5, 1.6, 1)), .9, 4), .35), n.math('MULTIPLY', n.math('MULTIPLY', w, n.noise(g, 22, 4)), .5)), .10, .1))
    plane(0, material('water', wm)); bark = material('bark', lambda n: pbr(n, n.mix(n.noise(n.scale(n.pos(), (3, 3, .4)), 1.5, 8, .65), (.105, .085, .065), (.025, .022, .018)), .95, n.bump(n.noise(n.scale(n.pos(), (6, 6, .5)), 1.6, 8), .9, .08))); moss = material('moss', lambda n: n.add('MixShader', i0=.5, i1=n.add('BsdfDiffuse', Color=(.13, .14, .085)), i2=n.add('BsdfTranslucent', Color=(.24, .23, .10)))); lf = material('lf', lambda n: n.add('MixShader', i0=.5, i1=n.add('BsdfDiffuse', Color=(.045, .065, .018)), i2=n.add('BsdfTranslucent', Color=(.18, .20, .04))))
    def cyp(seed):
        q = random.Random(seed); V = []; F = []; M = []; n = 22; H = 17; S_ = 26; ph = q.random() * 6
        for i in range(S_ + 1):
            t = i / S_; z = -1 + (H + 1) * t
            for j in range(n): a = TAU * j / n; rr = .34 * (1 - .72 * t) + .95 * math.exp(-t * 9.5) * (1 + .38 * math.cos(a * 6 + ph)); V.append((rr * math.cos(a) + .35 * math.sin(t * 3 + ph), rr * math.sin(a) + .3 * math.sin(t * 2.3), z))
        for i in range(S_):
            for j in range(n): F.append((i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j)); M.append(0)
        def strip(p, l, w, m):
            j = len(V); a = q.random() * TAU; d = Vector((math.cos(a), math.sin(a), 0)) * w; g = 5
            for k in range(g + 1): t = k / g; o = Vector((.12 * math.sin(t * 4 + a), .1 * math.sin(t * 3), -l * t)); V.extend([tuple(p + o - d * (1 - t * .85)), tuple(p + o + d * (1 - t * .85))])
            for k in range(g): F.append((j + 2 * k, j + 2 * k + 1, j + 2 * k + 3, j + 2 * k + 2)); M.append(m)
        for b in range(34):
            t = q.uniform(.38, .99); z = H * t; a = q.random() * TAU; L = 5.0 * (1.12 - t) ** .6 * q.uniform(.6, 1.1); p0 = Vector((.35 * math.sin(t * 3 + ph), .3 * math.sin(t * 2.3), z)); d = Vector((math.cos(a), math.sin(a), q.uniform(-.05, .28))); prev = None; m = 7
            for k in range(m + 1):
                u = k / m; c = p0 + d * L * u + Vector((0, 0, -.5 * u * u)); w = .085 * (1 - u) + .012; j = len(V); V.extend([tuple(c + Vector((0, 0, w))), tuple(c + Vector((-d.y * w, d.x * w, -w * .6))), tuple(c + Vector((d.y * w, -d.x * w, -w * .6)))])
                if prev is not None:
                    for h in range(3): F.append((prev + h, prev + (h + 1) % 3, j + (h + 1) % 3, j + h)); M.append(0)
                prev = j
                if k > 1:
                    for _ in range(3): strip(c + Vector((q.gauss(0, .12), q.gauss(0, .12), 0)), q.uniform(.5, 2.4), q.uniform(.03, .085), 1)
                    for _ in range(26): e = c + Vector((q.gauss(0, .24), q.gauss(0, .24), q.gauss(.05, .13))); j2 = len(V); s = q.uniform(.03, .08); V.extend([tuple(e), tuple(e + Vector((q.uniform(-s, s), q.uniform(-s, s), s))), tuple(e + Vector((s, q.uniform(-s, s), q.uniform(-s, s))))]); F.append((j2, j2 + 1, j2 + 2)); M.append(2)
        me = bpy.data.meshes.new('cyp'); me.from_pydata([tuple(v) for v in V], [], F); [me.materials.append(m) for m in (bark, moss, lf)]; me.polygons.foreach_set('material_index', M); me.update(); return me
    T = [cyp(i) for i in range(4)]
    for x, y, s in [(-6.5, 13, 1.0), (7.6, 16, 1.1), (-11, 21, 1.15), (12.5, 25, 1.1), (-4.8, 33, 1.0), (8.2, 37, 1.1), (-16, 34, 1.2), (19, 36, 1.2)]: put(r.choice(T), x, y, 0, s, r=r, tilt=.03)
    for i in range(90):
        y = r.uniform(42, 150); x = r.uniform(-1, 1) * (y * .75 + 6)
        if abs(x - 2 - y * .03) > 3.5 + y * .03: put(r.choice(T), x, y, 0, r.uniform(.9, 1.35), r=r, tilt=.04)
    reed = material('reed', lambda n: n.add('MixShader', i0=.45, i1=n.add('BsdfDiffuse', Color=(.10, .12, .035)), i2=n.add('BsdfTranslucent', Color=(.30, .27, .07)))); V = []; F = []
    for cx, cy, k in [(-4.6, 5.4, 150), (5.2, 6.4, 170), (-8, 10, 220), (9.4, 11.5, 220), (-10, 17, 200), (13, 18, 200), (-13, 27, 240)]:
        for _ in range(k): x, y = cx + r.gauss(0, 1.0 + cy * .05), cy + r.gauss(0, .55); h = r.uniform(.7, 1.9); a = r.random() * TAU; ln = r.uniform(.05, .5); j = len(V); V += [(x - .014 * math.cos(a), y - .014 * math.sin(a), -.1), (x + .014 * math.cos(a), y + .014 * math.sin(a), -.1), (x + ln * .4 * math.cos(a) + .01, y + ln * .4 * math.sin(a), h * .6), (x + ln * math.cos(a), y + ln * math.sin(a), h)]; F += [(j, j + 1, j + 2), (j, j + 2, j + 3)]
    mesh('reeds', V, F, reed); hull = material('old', lambda n: pbr(n, n.mix(n.noise(n.pos(), 3, 8), (.30, .33, .30), (.12, .10, .07)), .5)); dk = flat('dk', (.018, .018, .02), .5)
    R = Matrix.Translation((2.4, 14.5, .0)) @ Matrix.Rotation(1.35, 4, 'Z'); Q = lambda *p: tuple(R @ Vector(p)); V = [Q(-2.4, -1, -.1), Q(-2.4, 1, -.1), Q(1.7, 1, -.1), Q(2.5, .85, .42), Q(2.5, -.85, .42), Q(1.7, -1, -.1), Q(-2.4, -1.08, .42), Q(-2.4, 1.08, .42), Q(1.7, 1.08, .42), Q(1.7, -1.08, .42)]; mesh('hull', V, [(0, 5, 9, 6), (1, 7, 8, 2), (0, 6, 7, 1), (5, 4, 9), (2, 8, 3), (2, 3, 4, 5), (0, 1, 2, 5)], hull)
    for x in (-.4, .6): box(Q(x, 0, .62), (.55, 1.1, .1), dk, 1.35); box(Q(x - .28, 0, .95), (.08, 1.1, .6), dk, 1.35); box(Q(x, 0, .4), (.1, .1, .5), dk, 1.35)
    ring = [Q(-1.75, 1.0 * math.cos(t), 1.55 + 1.0 * math.sin(t)) for t in np.linspace(0, TAU, 40)]; tube_path(ring, .035, dk); [tube_path([Q(-1.75, 1.0 * math.cos(t), 1.55 + 1.0 * math.sin(t)), Q(-1.8, 0, 1.55), Q(-1.75, -1.0 * math.cos(t), 1.55 - 1.0 * math.sin(t))], .012, dk, 5) for t in np.linspace(0, math.pi, 9)]; box(Q(-1.45, 0, 1.2), (.7, .6, .7), dk, 1.35)
    skin = material('skin', lambda n: pbr(n, (.028, .032, .018), .35, n.bump(n.add('TexVoronoi', 0, Vector=n.pos(), Scale=26.0), .8, .03)))
    def blob(c, s, m): bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=16, location=c); o = bpy.context.object; o.scale = s; o.rotation_euler = (0, 0, .35); o.data.materials.append(m); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
    ax, ay = -1.5, 5.2; blob((ax, ay, -.01), (.22, .40, .085), skin); blob((ax + .22, ay - .62, -.02), (.11, .34, .065), skin); blob((ax + .33, ay - .9, .02), (.07, .07, .055), skin); blob((ax - .45, ay + 1.25, -.03), (.28, .8, .10), skin)
    for sg in (-1, 1): blob((ax + .02 + sg * .115, ay - .14 + sg * .04, .085), (.055, .07, .055), skin); blob((ax + .055 + sg * .125, ay - .195 + sg * .04, .098), (.022, .02, .024), glowmat('eye', (1, .55, .08), 1.6))
    camera((.1, -.5, 1.55), (.5, 20, 3.4), 27)
if which == 'highway':
    reset(fog=(.045, .075, .115), dens=.0016, exposure=.4); S = sun(-120, 30, .05, (.5, .7, 1), 4)
    sky([(0, (.34, .20, .14)), (.05, (.13, .12, .15)), (.25, (.022, .042, .075)), (1, (.006, .012, .026))], ((.010, .016, .028), (.16, .12, .11), .62, .9), None, k=.6)
    plane(-6, sea_mat((.006, .016, .024), .08, .5)); curve = lambda y: 26 * (1 - math.cos(y / 210)) ; asph = wet('road', (.016, .017, .020)); con = plaster('con', (.20, .20, .20)); st = flat('steel', (.10, .10, .11), .4, Metallic=.8); ys = np.linspace(-8, 640, 260); V = []; F = []; uv = []
    for y in ys: c = curve(y); V += [(c - 9, y, 0), (c + 9, y, 0)]
    mesh('road', V, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(ys) - 1)], asph)
    for sg in (-1, 1):
        V = []; [V.extend([(curve(y) + sg * 9, y, -.6), (curve(y) + sg * 9, y, .8), (curve(y) + sg * 9.35, y, .8), (curve(y) + sg * 9.35, y, -.6)]) for y in ys]; F = [(4 * i + j, 4 * i + j + 1, 4 * i + j + 5, 4 * i + j + 4) for i in range(len(ys) - 1) for j in range(3)]; mesh('bar', V, F, con)
    ln = material('line', lambda n: pbr(n, (.62, .60, .52), .35, Emission_Color=(1, .9, .7), Emission_Strength=.03)); yl = material('yl', lambda n: pbr(n, (.72, .42, .05), .35, Emission_Color=(1, .6, .1), Emission_Strength=.04))
    for i in range(70):
        y = i * 9.0; a = math.atan2(curve(y + 1) - curve(y), 1)
        for x in (-4.4, 4.4): box((curve(y) + x, y, .006), (.14, 3.6, .004), ln, -a)
    for x in (-.16, .16): V = []; [V.extend([(curve(y) + x - .06, y, .006), (curve(y) + x + .06, y, .006)]) for y in ys]; mesh('c', V, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(ys) - 1)], yl)
    lm = glowmat('lamp', (1, .60, .24), 26)
    for i in range(22):
        y = 9 + i * 27; sg = 1 if i % 2 else -1; c = curve(y); tube_path([(c + sg * 9.2, y, 0), (c + sg * 9.2, y, 6), (c + sg * 8.8, y, 8.4), (c + sg * 7.0, y, 9.2)], .085, st); box((c + sg * 6.5, y, 9.15), (1.1, .34, .14), st); box((c + sg * 6.5, y, 9.06), (.8, .24, .05), lm); lamp(c + sg * 6.5, y, 8.8, 1500, (1, .56, .22), .3)
        box((c, y, -4), (14, 1.6, 7.2), con)
    for i, (x, y, d, col) in enumerate([(2.3, 11, 1, (.05, .15, .17)), (6.7, 27, 1, (.03, .034, .04)), (2.2, 47, 1, (.30, .06, .03)), (6.6, 78, 1, (.3, .28, .24)), (-2.3, 33, -1, (.3, .26, .1)), (-6.6, 56, -1, (.04, .05, .06)), (-2.2, 92, -1, (.05, .12, .18)), (2.3, 120, 1, (.1, .1, .1)), (-6.7, 140, -1, (.2, .2, .2)), (6.7, 170, 1, (.1, .1, .1)), (-2.3, 200, -1, (.1, .1, .1))]): a = -math.atan2(curve(y + 1) - curve(y), 1); car(curve(y) + x, y, d * math.pi / 2 + a, col)
    for i in range(46): x = r.gauss(60, 95); y = r.uniform(640, 860); tower_block(x, y, r.uniform(18, 34), 20, r.uniform(45, 175) * math.exp(-((x - 60) / 130) ** 2) + 18, plaster('tw', (.035, .045, .065)), None, .5, 4.6, 3.6)
    lights_done((1, .60, .26), (.35, .80, 1), 1.5); rain = material('rain', lambda n: n.add('MixShader', i0=.10, i1=n.add('BsdfTransparent'), i2=n.add('BsdfDiffuse', Color=(.8, .88, 1)))); V = []; F = []
    for _ in range(5200): y = r.uniform(1.5, 60); x = r.uniform(-1, 1) * (y * .7 + 3); z = r.uniform(0, 12); j = len(V); w = .0035 + y * .0004; V += [(x - w, y, z), (x + w, y, z), (x + w + .06, y, z + .75), (x - w + .06, y, z + .75)]; F.append((j, j + 1, j + 2, j + 3))
    mesh('rain', V, F, rain); camera((.9, -4, 3.3), (3.4, 60, 5.6), 31)
render(out, 1650, 1100, 40)
