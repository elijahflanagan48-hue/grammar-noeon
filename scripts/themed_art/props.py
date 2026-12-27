"""Four quiet interiors between the chapters: all props are plain and of our own design."""
from lib import *
which = sys.argv[1]; r = random.Random(21)
reset(dens=0, exposure=.2)
def wood_mat(a=(.10, .052, .028), b_=(.028, .015, .010), axis=(1, 9, 9), k=1.0, rough=.45):
    def b(n):
        p = n.add('TexCoord', 3); v = n.scale(p, tuple(q * k for q in axis)); a1 = n.noise(v, 2.2, 10, .62, 1.6); f = n.noise(n.scale(p, tuple(q * k * 3 for q in axis)), 7, 6, .7); w = n.ramp(a1, [(.34, 0), (.52, .7), (.66, 1)]); sc = n.noise(p, 3 * k, 8, .7)
        return pbr(n, n.mix(w, b_, a), n.math('ADD', rough - .12, n.math('MULTIPLY', sc, .35)), n.bump(n.math('ADD', n.math('MULTIPLY', w, .6), n.math('MULTIPLY', f, .5)), .35, .01))
    return material('wood', b)
def metal(col, rough=.32, dent=.12):
    return material('metal', lambda n: pbr(n, n.mix(n.ramp(n.noise(n.add('TexCoord', 3), 14, 8, .7), [(.42, 0), (.7, 1)]), col, tuple(c * .3 for c in col)), n.math('ADD', rough, n.math('MULTIPLY', n.math('SUBTRACT', n.noise(n.add('TexCoord', 3), 30, 6), .5), .3)), n.bump(n.noise(n.add('TexCoord', 3), 18, 3), dent, .01), Metallic=1.0))
def lathe(c, prof, mat, n=64, s=1.0): b = Build(); b.tube((c[0], c[1]), [(q * s, c[2] + z * s) for q, z in prof], n); o = b.done('lathe', mat, True); weld(o); return o
def weld(o, d=1e-5):
    import bmesh; bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=d); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
wax = material('wax', lambda n: n.add('BsdfPrincipled', Base_Color=(.72, .58, .38), Roughness=.45, Subsurface_Weight=.6, Subsurface_Radius=(.03, .012, .005), Subsurface_Scale=1.0, Emission_Color=(1, .38, .10), Emission_Strength=n.math('MULTIPLY', n.math('POWER', n.sep(n.add('TexCoord', 0))[2], 4), .55)))
fl = glowmat('flame', (1, .42, .10), 16); core = glowmat('core', (1, .66, .30), 26); wick = material('wick', lambda n: pbr(n, (.01, .008, .007), .9))
def candle(x, y, z, h, q=.024, k=1.0):
    n = 40; V = []; F = []; ph = r.random() * 6; L = 14
    for j in range(L + 1):
        t = j / L
        for i in range(n): a = TAU * i / n; d = 1 + .05 * math.sin(a * 5 + ph) * t + (.16 * max(0, math.sin(a * 3 + ph * 2)) ** 5) * math.exp(-((t - .66) / .28) ** 2); e = q * d * (1.12 - .1 * t) - (.006 * (j == L)); V.append((x + e * math.cos(a), y + e * math.sin(a), z + h * t + .006 * math.sin(a * 2 + ph) * (t > .9)))
    for j in range(L):
        for i in range(n): F.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
    V.append((x, y, z + h - .008)); F += [(L * n + i, L * n + (i + 1) % n, len(V) - 1) for i in range(n)]; mesh('candle', V, F, wax, smooth=True)
    lathe((x, y, z + h - .01), [(.0016, 0), (.0014, .022)], wick, 8); lathe((x, y, z + h + .006), [(0, 0), (.0062, .009), (.0074, .017), (.0050, .032), (.0018, .046), (0, .054)], fl, 20); lamp(x, y, z + h + .035, 1.15 * k, (1, .46, .16), .012)
def holder(x, y, z, mat, h=.10): lathe((x, y, z), [(0, 0), (.062, 0), (.064, .006), (.05, .013), (.016, .024), (.010, .04), (.014, h * .5), (.009, h * .62), (.012, h * .9), (.036, h), (.038, h + .008), (.0, h + .006)], mat); return z + h + .006
def goblet(x, y, z, mat, wine=True):
    lathe((x, y, z), [(0, 0), (.036, 0), (.037, .004), (.012, .014), (.007, .035), (.012, .05), (.007, .062), (.018, .075), (.036, .096), (.041, .125), (.040, .152), (.0375, .152), (.038, .125), (.032, .099), (0, .088)], mat)
    if wine: lathe((x, y, z + .137), [(0, 0), (.0385, 0)], material('wine', lambda n: pbr(n, (.05, .002, .004), .04)))
def plate(x, y, z, mat, s=1): lathe((x, y, z), [(0, .004), (.075, .004), (.09, .012), (.125, .017), (.127, .02), (.09, .016), (.075, .008), (0, .008)], mat, s=s)
def slab(c, size, mat, bev=.004, rot=0):
    b = Build(); b.box((0, 0, 0), size); o = b.done('slab', mat); weld(o); o.data.polygons.foreach_set('use_smooth', [False] * len(o.data.polygons)); o.location = c; o.rotation_euler[2] = rot; m = o.modifiers.new('b', 'BEVEL'); m.width = bev; m.segments = 3; return o
pew = metal((.42, .40, .37), .30); brass = metal((.55, .34, .13), .28)
def parchment(name, W, H, seed, extra, z=0, curl=.02, rot=0, at_=(0, 0)):
    nx, ny = 160, 120; x = np.linspace(-W / 2, W / 2, nx); y = np.linspace(-H / 2, H / 2, ny); X, Y = np.meshgrid(x, y); e = (fbm(X * 9 + 5, Y * 9, seed, 5) - .5) * .022; X2 = X + e * (np.abs(X) / W * 2) ** 6; Y2 = Y + e * (np.abs(Y) / H * 2) ** 6
    Z = z + .003 + .007 * fbm(X * 5, Y * 5, seed + 9, 4) + curl * np.clip((np.abs(X) / (W / 2) - .84) / .16, 0, 1) ** 2 + curl * .5 * np.clip((np.abs(Y) / (H / 2) - .9) / .1, 0, 1) ** 2; c, d = math.cos(rot), math.sin(rot); V = np.stack([X2 * c - Y2 * d + at_[0], X2 * d + Y2 * c + at_[1], Z], -1).reshape(-1, 3)
    F = [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)]; uv = [(V_ % nx / (nx - 1), V_ // nx / (ny - 1)) for f in F for V_ in f]
    img = extra
    def b(n):
        u = n.add('UVMap'); p = n.add('TexCoord', 3); st = n.noise(p, 3.5, 8, .6); base = n.mix(n.ramp(st, [(.35, 0), (.7, 1)]), (.52, .37, .20), (.33, .20, .095)); s = n.sep(u); edge = n.math('MINIMUM', n.math('MINIMUM', s[0], n.math('SUBTRACT', 1, s[0])), n.math('MINIMUM', s[1], n.math('SUBTRACT', 1, s[1]))); base = n.mix(n.ramp(n.math('ADD', edge, n.math('MULTIPLY', n.math('SUBTRACT', st, .5), .1)), [(0, .85), (.11, 0)]), base, (.12, .06, .025))
        t = n.n.new('ShaderNodeTexImage'); t.image = img; n.l.new(u, t.inputs[0]); col = n.mix(n.math('MULTIPLY', n.math('SUBTRACT', 1, t.outputs[0]), .86), base, (.045, .022, .012)); return pbr(n, col, .85, n.bump(n.noise(p, 40, 6), .16, .004))
    o = mesh(name, V.tolist(), F, material(name, b), uv, True); m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = .0012; return o
def ink(draw, w=2400, h=1800):
    import cv2; a = np.full((h, w), 255, np.uint8); draw(a, cv2); a = cv2.GaussianBlur(a, (0, 0), .9); im = bpy.data.images.new('ink', w, h, float_buffer=False); im.colorspace_settings.name = 'Non-Color'; f = np.flipud(a).astype(np.float32) / 255; im.pixels.foreach_set(np.stack([f, f, f, np.ones_like(f)], -1).ravel()); im.pack(); return im

if which == 'table':
    sky([(0, (.010, .015, .024)), (1, (.010, .015, .024))])
    slab((0, 1.4, -.03), (1.15, 4.6, .06), wood_mat(axis=(9, 1, 9)), .008)
    for i, (x, y) in enumerate([(-.10, .28), (.13, .62), (-.12, 1.05), (.12, 1.5), (-.1, 2.0), (.1, 2.6), (-.08, 3.2)]): z = holder(x, y, 0, pew if i % 2 else brass, .11 if i % 2 else .07); candle(x, y, z, r.uniform(.09, .2), k=1.9)
    for sg in (-1, 1):
        for i in range(6): y = .12 + i * .62; plate(sg * .39, y, 0, pew); goblet(sg * .27, y + .17, 0, pew if (i + sg) % 3 else brass)
    crust = material('crust', lambda n: pbr(n, n.mix(n.ramp(n.noise(n.add('TexCoord', 3), 7, 8, .65), [(.4, 0), (.6, 1)]), (.24, .10, .035), (.42, .25, .12)), .8, n.bump(n.noise(n.add('TexCoord', 3), 16, 8), .7, .01)))
    def ball(c, s, m):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, location=c); o = bpy.context.object; o.scale = s; o.data.materials.append(m); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
    slab((.06, .30, .008), (.30, .20, .016), wood_mat((.2, .11, .055), (.09, .045, .022), axis=(1, 9, 9)), .006, .25); ball((.03, .31, .05), (.082, .062, .045), crust); ball((.14, .29, .042), (.05, .045, .034), crust)
    grape = material('grape', lambda n: pbr(n, (.035, .006, .022), .22)); 
    for i in range(46): a = r.random() * TAU; q = r.random() ** .5 * .055; ball((-.19 + q * math.cos(a) * 1.4, .56 + q * math.sin(a), .013 + r.random() * .036 * (1 - q / .06)), (.0115,) * 3, grape)
    for sg in (-1, 1): slab((sg * .82, 1.6, -.28), (.30, 4.4, .045), wood_mat(axis=(9, 1, 9)), .006)
    st = stone_mat('hall', (.13, .115, .10), (.08, .07, .065), (.035, .03, .028), .55); K = Build()
    K.box((0, 6.5, 1.4), (7, .4, 5)); K.box((-3.2, 3, 1.4), (.4, 8, 5)); K.box((3.2, 3, 1.4), (.4, 8, 5))
    for sg in (-1, 1):
        for y in (1.6, 3.4, 5.2): K.tube((sg * 2.0, y), [(.26, -1), (.26, -.7), (.18, -.62), (.18, 1.9), (.28, 2.1), (.28, 3.5)], 24)
    K.done('hall', st); glow_ = glowmat('win', (.10, .20, .36), 2.6); mesh('w', [(-.45, 6.28, .5), (.45, 6.28, .5), (.45, 6.28, 1.9), (.0, 6.28, 2.5), (-.45, 6.28, 1.9)], [(0, 1, 2, 3, 4)], glow_); b = Build(); b.box((0, 6.24, 1.4), (.05, .05, 2.4)); [b.box((0, 6.24, z), (.95, .05, .04)) for z in (.95, 1.45, 1.9)]; b.done('bars', wick)
    l = lamp(0, 5.4, 1.7, 26, (.35, .55, 1), .6); lamp(-2.6, 2.6, 1.2, 14, (1, .4, .12), .1); lamp(2.6, 4.2, 1.2, 14, (1, .4, .12), .1)
    camera((.05, -.62, .43), (.0, 1.0, .06), 40, 2.4, 1.0)
if which == 'map':
    sky([(0, (.012, .017, .026)), (1, (.012, .017, .026))]); slab((0, 0, -.03), (3, 2.4, .06), wood_mat(axis=(1, 7, 7)), .006)
    def draw(a, cv2):
        h, w = a.shape; y, x = np.mgrid[0:h, 0:w].astype(np.float32); u, v = x / w - .5, y / h - .5; f = fbm(x / 330 + 2, y / 330 + 8, 77, 8, .56) - .5
        land_ = (.30 - np.hypot((u + .10) * 1.25, (v + .02) * 1.05) + f * .62); isle = .085 - np.hypot(u - .33, (v - .20) * 1.1) + f * .16; m = ((land_ > 0) | (isle > 0)).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8)); d = cv2.distanceTransform(1 - m, cv2.DIST_L2, 5); c, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        for k, g in ((13, 120), (27, 160), (43, 195)): a[np.abs(d - k) < 1.7] = g
        cv2.drawContours(a, c, -1, 20, 6, cv2.LINE_AA); di = cv2.distanceTransform(m, cv2.DIST_L2, 5); q = np.random.default_rng(4); ok = lambda X, Y, D: 0 <= X < w and 0 <= Y < h and di[int(Y), int(X)] > D
        for t in np.linspace(0, 1, 34):                                    # mountain chain
            X = w * (.17 + .34 * t + .02 * q.normal()); Y = h * (.36 + .22 * math.sin(t * 3.1) + .035 * q.normal()); s = q.uniform(26, 52)
            if ok(X, Y, 45): P = np.array([(X - s, Y + s * .5), (X - s * .2, Y - s * .8), (X + s, Y + s * .5)], np.int32); cv2.fillPoly(a, [P], 235); cv2.polylines(a, [P], False, 30, 4, cv2.LINE_AA); [cv2.line(a, (int(X - s * .2 + s * .12 * i), int(Y - s * .8 + s * .16 * i)), (int(X + s * .1 + s * .14 * i), int(Y + s * .35)), 70, 2, cv2.LINE_AA) for i in range(1, 5)]
        for _ in range(330):                                               # forests
            X, Y = q.normal(w * .30, w * .07), q.normal(h * .74, h * .06)
            if ok(X, Y, 25): cv2.ellipse(a, (int(X), int(Y)), (9, 12), 0, 180, 360, 50, 3, cv2.LINE_AA); cv2.line(a, (int(X), int(Y)), (int(X), int(Y + 9)), 50, 3)
        pts = []
        for _ in range(4000):
            X, Y = q.uniform(.1, .9) * w, q.uniform(.12, .88) * h
            if len(pts) < 9 and ok(X, Y, 55) and all(math.hypot(X - p, Y - o) > 230 for p, o in pts): pts.append((X, Y))
        for X, Y in pts: X, Y = int(X), int(Y); cv2.circle(a, (X, Y), 15, 255, -1); cv2.circle(a, (X, Y), 15, 15, 5, cv2.LINE_AA); cv2.circle(a, (X, Y), 5, 15, -1); [cv2.line(a, (X + 26 + i * 13, Y - 26 + int(q.integers(-7, 7))), (X + 36 + i * 13, Y - 26 + int(q.integers(-7, 7))), 40, 4, cv2.LINE_AA) for i in range(int(q.integers(5, 10)))]
        for p, o in zip(pts, pts[1:]):
            for t in np.linspace(0, 1, 40)[::2]: X = p[0] + (o[0] - p[0]) * t + 28 * math.sin(t * 6); Y = p[1] + (o[1] - p[1]) * t + 24 * math.sin(t * 5); cv2.circle(a, (int(X), int(Y)), 4, 80, -1)
        C = (int(w * .83), int(h * .27))                                   # compass rose
        for i in range(16):
            t = i * TAU / 16; L = 170 if i % 4 == 0 else 115 if i % 2 == 0 else 70; tip = (C[0] + L * math.cos(t), C[1] + L * math.sin(t))
            for sg in (-1, 1): P = np.array([C, (C[0] + L * .2 * math.cos(t + sg * .4), C[1] + L * .2 * math.sin(t + sg * .4)), tip], np.int32); cv2.fillPoly(a, [P], 40 if sg > 0 else 220); cv2.polylines(a, [P], True, 25, 2, cv2.LINE_AA)
        cv2.circle(a, C, 128, 40, 4, cv2.LINE_AA); cv2.circle(a, C, 140, 40, 2, cv2.LINE_AA)
        for k, t in ((46, 6), (62, 2)): cv2.rectangle(a, (k, k), (w - k, h - k), 35, t, cv2.LINE_AA)
    parchment('map', 1.02, .765, 31, ink(draw), rot=.07, curl=.03)
    candle(-.47, .33, holder(-.47, .33, .0, brass, .05), .11, k=4.5); candle(-.56, .24, 0, .055, .03, k=3); candle(.56, .37, holder(.56, .37, 0, pew, .08), .13, k=4.5); l = lamp(.2, -.9, 1.3, 7, (.45, .62, 1), .5)
    glass = material('inkpot', lambda n: pbr(n, (.012, .014, .02), .08)); lathe((.50, .16, .0), [(0, 0), (.03, 0), (.034, .01), (.033, .03), (.016, .042), (.016, .05), (.02, .053), (.013, .053), (.012, .03)], glass)
    V = []; F = []; m = 60; A, B = Vector((.47, .12, .012)), Vector((.60, .30, .17)); D = B - A; sd = D.cross(Vector((0, 0, 1))).normalized(); up = sd.cross(D).normalized()   # feather
    for i in range(m + 1): t = i / m; w = .0 if t < .34 else .020 * math.sin(min(1, (t - .34) / .66) ** .7 * math.pi) ** .7; p = A + D * t + up * .014 * math.sin(t * math.pi); [V.append(tuple(p + sd * w * s + up * abs(s) * w * .3 + D * (-abs(s) * .035))) for s in (-1, 0, .75)]
    for i in range(m):
        for j in range(2): F.append((i * 3 + j, i * 3 + j + 1, i * 3 + j + 4, i * 3 + j + 3))
    mesh('feather', V, F, material('feather', lambda n: pbr(n, n.mix(n.noise(n.scale(n.add('TexCoord', 3), (30, 200, 30)), 2, 4), (.03, .03, .035), (.12, .11, .11)), .6)), smooth=True)
    for i in range(7): x, y = .30 + r.gauss(0, .045), -.30 + r.gauss(0, .03); lathe((x, y, .012 + .0035 * (i % 2)), [(0, 0), (.0125, 0), (.0132, .001), (.0125, .0024), (.0105, .0022), (0, .0019)], brass if i % 3 else pew, 40)
    slab((-.36, -.33, .022), (.17, .115, .032), material('leather', lambda n: pbr(n, (.085, .026, .014), .5, n.bump(n.noise(n.add('TexCoord', 3), 60, 5), .25, .003))), .004, -.3)
    camera((.10, -.88, .60), (.0, .06, .0), 38, 4.0, 1.05)
if which == 'hearth':
    sky([(0, (.006, .009, .016)), (1, (.006, .009, .016))]); st = stone_mat('st', (.14, .125, .115), (.085, .075, .07), (.04, .035, .032), .42); K = Build()
    K.box((-1.13, 1.2, 1), (.9, .9, 3)); K.box((1.13, 1.2, 1), (.9, .9, 3)); K.box((0, 1.2, 1.95), (1.5, .9, 1.5)); K.box((0, 1.75, .6), (2.4, .2, 2)); K.box((0, 1.05, -.05), (2.6, 1.2, .16)); K.box((-3, 1.4, 1), (3, .6, 3)); K.box((3, 1.4, 1), (3, .6, 3)); K.done('wall', st)
    slab((0, .70, 1.22), (2.0, .34, .12), wood_mat(axis=(1, 8, 8)), .015); mesh('floor', [(-4, -3, -.13), (4, -3, -.13), (4, 2, -.13), (-4, 2, -.13)], [(0, 1, 2, 3)], stone_mat('fl', (.09, .08, .075), (.06, .055, .05), (.02, .018, .017), .8, wet=.45), [(-4, -3), (4, -3), (4, 2), (-4, 2)])
    ember = material('ember', lambda n: n.add('BsdfPrincipled', Base_Color=(.015, .01, .008), Roughness=.95, Emission_Color=(1, .20, .02), Emission_Strength=n.math('MULTIPLY', n.ramp(n.noise(n.add('TexCoord', 3), 9, 6, .7), [(.52, 0), (.68, 1)]), 2.2), Normal=n.bump(n.noise(n.add('TexCoord', 3), 14, 8), .9, .03)))
    for i, (x, y, z, a, t) in enumerate([(-.2, 1.2, .09, .1, 0), (.2, 1.28, .09, -.12, 0), (0, 1.15, .19, .5, .05), (.02, 1.27, .28, -.5, -.05), (-.1, 1.05, .08, -.25, 0)]): bpy.ops.mesh.primitive_cylinder_add(vertices=22, radius=.062, depth=.74, location=(x, y, z), rotation=(0, 1.5708 + t, a)); bpy.context.object.data.materials.append(ember)
    for i in range(80): bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=r.uniform(.012, .034), location=(r.gauss(0, .24), 1.15 + r.gauss(0, .12), .045)); bpy.context.object.data.materials.append(ember)
    def fm(n): z = n.sep(n.add('TexCoord', 0))[2]; ns = n.noise(n.scale(n.pos(), (7, 7, 3)), 1.4, 4); return n.add('MixShader', i0=n.math('MULTIPLY', n.ramp(z, [(.0, .34), (.55, .18), (1, 0)]), n.ramp(ns, [(.35, .1), (.6, 1)])), i1=n.add('BsdfTransparent'), i2=n.add('Emission', Color=n.ramp(z, [(0, (1, .50, .14)), (.4, (1, .27, .035)), (1, (.8, .09, .008))]), Strength=5.5))
    FM = material('flame', fm)
    for i in range(60):
        x0, y0 = r.gauss(0, .17), 1.17 + r.gauss(0, .06); h = r.uniform(.25, .72) * (1 - abs(x0) * 1.5); ph = r.random() * 6; V = []; F = []
        for j in range(17): t = j / 16; w = r.uniform(.98, 1.02) * .10 * math.sin(min(1, t * 1.15 + .22) * math.pi) ** 1.2 * (1 - .5 * t); c = x0 * (1 - t * .5) + .05 * math.sin(t * 7 + ph) * t; V += [(c - w / 2, y0, .1 + h * t), (c, y0 - w * .3, .1 + h * t), (c + w / 2, y0, .1 + h * t)]
        for j in range(16): F += [(3 * j, 3 * j + 1, 3 * j + 4, 3 * j + 3), (3 * j + 1, 3 * j + 2, 3 * j + 5, 3 * j + 4)]
        mesh('f', V, F, FM, smooth=True)
    lamp(0, .95, .38, 34, (1, .36, .09), .16); lamp(0, 1.2, .3, 16, (1, .34, .08), .2)
    # a plain long sword leaning on the wall beside the fire
    steel = material('steel', lambda n: pbr(n, (.52, .52, .53), n.math('ADD', .20, n.math('MULTIPLY', n.noise(n.scale(n.add('TexCoord', 3), (60, 60, 4)), 1, 6), .16)), n.bump(n.noise(n.scale(n.add('TexCoord', 3), (90, 90, 6)), 1, 4), .05, .002), Metallic=1.0))
    parts = []; V = []; F = []; L = .92; m = 40
    for i in range(m + 1):
        t = i / m; w = .027 * (1 - .28 * t) * (1 if t < .93 else max(.02, (1 - t) / .07) ** .7); th = .0048 * (1 - .3 * t); fu = .55 if t < .66 else 1.0; z = -L * t
        V += [(-w, 0, z), (-w * .32, -th, z), (0, -th * fu, z), (w * .32, -th, z), (w, 0, z), (w * .32, th, z), (0, th * fu, z), (-w * .32, th, z)]
    for i in range(m):
        for j in range(8): a, b = i * 8 + j, i * 8 + (j + 1) % 8; F.append((a, b, b + 8, a + 8))
    parts.append(mesh('blade', V, F, steel)); iron = metal((.20, .19, .185), .4); lea = material('lea', lambda n: pbr(n, (.045, .018, .011), .55, n.bump(n.add('TexWave', 1, Vector=n.add('TexCoord', 3), Scale=26.0, props=dict(bands_direction='Z')), .8, .004)))
    g = slab((0, 0, .008), (.21, .018, .017), iron, .005); parts.append(g); parts.append(lathe((0, 0, .017), [(.0125, 0), (.0145, .05), (.012, .15), (.0115, .18)], lea, 32)); parts.append(lathe((0, 0, .195), [(0, 0), (.013, .002), (.024, .014), (.026, .024), (.020, .036), (.007, .042), (0, .042)], iron, 40))
    M = Matrix.Translation((.555, .60, .0)) @ Matrix.Translation((0, 0, .80)) @ Matrix.Rotation(.13, 4, 'Y') @ Matrix.Rotation(-.10, 4, 'X') @ Matrix.Rotation(.45, 4, 'Z')
    for o in parts: o.matrix_world = M @ o.matrix_world
    candle(-.55, .72, 1.28, .12, k=.5); candle(-.66, .75, 1.28, .07, .028, k=.4); goblet(.30, .70, 1.28, pew); lathe((-.62, .52, -.05), [(0, 0), (.10, 0), (.13, .05), (.135, .16), (.11, .22), (.115, .235), (.10, .235), (.09, .2)], iron)
    l = lamp(.9, -1.1, 1.7, 26, (.42, .58, 1), .5); camera((.02, -1.45, .74), (.16, 1.0, .60), 36, 1.1, 2.08)
if which == 'letter':
    S = sun(-28, 24, .5, (.55, .72, 1), 3); sky([(0, (.16, .23, .33)), (.5, (.05, .085, .15)), (1, (.02, .04, .09))], ((.08, .11, .16), (.24, .31, .40), .6, 1), k=.7)
    slab((0, .1, -.035), (2.2, .95, .07), wood_mat((.075, .042, .026), (.022, .013, .010), axis=(1, 8, 8)), .01); st = stone_mat('st', (.12, .12, .125), (.075, .076, .082), (.035, .035, .04), .36); K = Build(); K.box((-.92, .72, .6), (.75, .36, 1.7)); K.box((.92, .72, .6), (.75, .36, 1.7)); K.box((0, .72, -.12), (1.2, .36, .22)); K.box((0, .72, 1.33), (1.2, .36, .3)); K.done('w', st)
    lead = material('lead', lambda n: pbr(n, (.025, .025, .028), .5)); b = Build(); [b.box((x, .74, .6), (.016, .02, 1.3)) for x in (-.36, -.12, .12, .36)]; [b.box((0, .74, z), (1.2, .02, .016)) for z in (.2, .44, .68, .92)]; b.done('bars', lead)
    def frost(n):
        p = n.pos(); a = n.noise(p, 7, 10, .68, 1.2); z = n.sep(p); x = n.math('ABSOLUTE', n.sep(n.scale(p, (4.17, 1, 1)))[0]); near = n.math('ABSOLUTE', n.math('SUBTRACT', n.math('FRACT', n.math('ADD', n.math('MULTIPLY', z[0], 4.1667), .5)), .5)); nz = n.math('ABSOLUTE', n.math('SUBTRACT', n.math('FRACT', n.math('MULTIPLY', n.math('SUBTRACT', z[2], .2), 4.1667)), .5)); e = n.math('MAXIMUM', near, nz)
        return n.add('MixShader', i0=n.ramp(n.math('ADD', e, n.math('MULTIPLY', n.math('SUBTRACT', a, .5), .55)), [(.28, .10), (.5, .85)]), i1=n.add('BsdfTransparent'), i2=n.add('MixShader', i0=.5, i1=n.add('BsdfDiffuse', Color=(.75, .84, .95)), i2=n.add('BsdfTranslucent', Color=(.75, .84, .95))))
    mesh('glass', [(-.55, .75, 0), (.55, .75, 0), (.55, .75, 1.2), (-.55, .75, 1.2)], [(0, 1, 2, 3)], material('frost', frost)); sn = material('snow', lambda n: n.add('BsdfPrincipled', Base_Color=(.80, .87, .95), Roughness=.6, Normal=n.bump(n.noise(n.pos(), 40, 6), .3, .01)))
    terrain('drift', -.56, .56, .77, 1.0, 120, 40, lambda x, y: .02 + .09 * fbm(x * 4, y * 4, 5, 5) + .05 * np.abs(x), sn); terrain('hills', -60, 60, 30, 120, 300, 100, lambda x, y: -14 + 16 * fbm(x / 30, y / 30, 9, 7) + (y - 30) * .06, sn)
    L, Wd = pine_mats(amount=.7); P = [pine_mesh(i, L, Wd) for i in range(3)]
    for i in range(70): x, y = r.uniform(-32, 32), r.uniform(32, 90); s = r.uniform(5, 10); put(r.choice(P), x, y, -14 + 16 * float(fbm(np.array(x / 30), np.array(y / 30), 9, 7)) + (y - 30) * .06, s, r=r)
    def draw(a, cv2):
        h, w = a.shape; q = np.random.default_rng(8)
        for l in range(15):                                                # illegible pen strokes, no real text
            x = w * .13; y0 = h * (.13 + l * .049); end = w * (.87 if l < 14 else .45)
            while x < end:
                n = int(q.integers(3, 9)); pts = []
                for i in range(n * 6): t = i / 6; pts.append((x + t * 17 + 6 * math.sin(t * 6.28), y0 + 11 * math.sin(t * 6.28 + 1) * q.uniform(.7, 1.2) - (26 if q.random() < .05 else 0)))
                cv2.polylines(a, [np.array(pts, np.int32)], False, 35, 4, cv2.LINE_AA); x += n * 17 + 34
    parchment('letter', .30, .40, 12, ink(draw, 1500, 2000), rot=.30, at_=(.05, -.05), curl=.035)
    red = material('seal', lambda n: n.add('BsdfPrincipled', Base_Color=(.24, .012, .012), Roughness=.32, Subsurface_Weight=.2, Subsurface_Radius=(.01, .002, .002)))
    V = []; F = []; n = 72; prof = [(0, .0042), (.009, .0042), (.0125, .0046), (.0145, .0074), (.0185, .0078), (.0222, .005), (.0235, 0)]
    for k, (q, z) in enumerate(prof):
        for i in range(n): a = TAU * i / n; w = 1 + (.10 * math.sin(a * 3 + 1) + .06 * math.sin(a * 5)) * (k >= 4); star = .0016 * max(0, math.cos(a * 4)) * (k in (1,)); V.append((.105 + q * w * math.cos(a), -.185 + q * w * math.sin(a), .0085 + z + star))
    for k in range(len(prof) - 1):
        for i in range(n): F.append((k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i))
    mesh('seal', V, F, red, smooth=True)
    candle(-.27, .10, holder(-.27, .10, 0, brass, .045), .15, k=1.1); candle(-.36, .02, 0, .06, .03, k=.7); lathe((.33, .12, 0), [(0, 0), (.03, 0), (.034, .01), (.033, .03), (.016, .042), (.016, .05), (.02, .053), (.013, .053), (.012, .03)], material('inkpot', lambda n: pbr(n, (.012, .014, .02), .08)))
    lathe((-.13, -.17, .0), [(0, 0), (.011, 0), (.0115, .006), (.007, .012), (.006, .03), (.010, .048), (.008, .06), (0, .062)], brass, 40)
    camera((.06, -.80, .47), (-.02, .08, .03), 36, 3.5, .86)
if '--draft' in sys.argv: render(sys.argv[2])
else: render(sys.argv[2], 1500, 1000, 72)
