"""«The Lantern School», serious look: eight original night scenes (Blender/Cycles). python3 night.py <scene> out.png [--draft]; then oil.py.
The school in the great tree, the sky ships and all the rooms are invented for this test."""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
which, out = sys.argv[1:3]
INDOOR = which in ('library', 'bottles', 'observatory', 'sunrise')
if INDOOR:
    src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'props.py')).read().split("if which == 'table':")[0]   # props only, no scene
    exec(compile(src, 'props.py', 'exec')); which, out = sys.argv[1:3]
else: from lib import *
r = random.Random(11)

def grid(name, f, nu, nv, mat):
    V = [f(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)]; F = [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(nv) for i in range(nu)]
    return mesh(name, V, F, mat, smooth=True)
class Tubes:
    def __init__(s): s.v = []; s.f = []
    def path(s, P, R, n=14, lump=0, seed=0):
        base = len(s.v); up = Vector((.31, .2, 1)).normalized()
        for k, (p, q) in enumerate(zip(P, R)):
            t = (Vector(P[min(k + 1, len(P) - 1)]) - Vector(P[max(k - 1, 0)])).normalized(); a = t.cross(up); a = a.normalized() if a.length > .05 else Vector((1, 0, 0)); b = t.cross(a)
            for i in range(n): g = TAU * i / n; e = q * (1 + lump * (math.sin(g * 5 + seed) * .5 + math.sin(g * 9 + seed * 2 + k * .13) * .35 + math.sin(g * 3 + k * .21) * .3)); s.v.append(tuple(Vector(p) + a * math.cos(g) * e + b * math.sin(g) * e))
        for k in range(len(P) - 1):
            for i in range(n): A, B = base + k * n + i, base + k * n + (i + 1) % n; s.f.append((A, B, B + n, A + n))
    def done(s, name, mat): return mesh(name, s.v, s.f, mat, smooth=True)
def moon_extra(dv, size, col, k, stars=0):
    """disc with soft maria, plus stars"""
    def ex(n, d, c):
        v = n.n.new('ShaderNodeVectorMath'); v.operation = 'DOT_PRODUCT'; n.l.new(d, v.inputs[0]); v.inputs[1].default_value = dv; e = math.cos(math.radians(size))
        m = n.ramp(n.math('MULTIPLY', n.math('SUBTRACT', v.outputs[1], e), 1 / (1 - e)), [(0, 0), (.04, 1)]); tex = n.ramp(n.noise(d, 26, 6, .6), [(.38, .45), (.62, 1)]); mc = n.mix(tex, tuple(q * .4 * k for q in col), tuple(q * k for q in col))
        if stars:
            w = n.n.new('ShaderNodeTexVoronoi'); w.inputs['Scale'].default_value = 150; n.l.new(d, w.inputs['Vector']); s = n.ramp(w.outputs[0], [(.0, 1), (.075, 0)]); s = n.math('MULTIPLY', s, n.ramp(n.noise(d, 60, 2), [(.5, 0), (.75, 1)])); s = n.math('MULTIPLY', s, n.ramp(n.sep(d)[2], [(.03, 0), (.3, 1)])); c = n.mix(s, c, (stars, stars * .95, stars * .82))
        return n.mix(m, c, mc)
    return ex
def dirv(az, el): a, e = math.radians(az), math.radians(el); return Vector((math.sin(a) * math.cos(e), math.cos(a) * math.cos(e), math.sin(e)))
def cloudsea(col, z=0, amp=9, x=420, y0=-20, y1=900, seed=3, near=2.2, s=60):
    m = material('mist', lambda n: n.add('AddShader', i0=n.add('BsdfDiffuse', Color=col), i1=n.add('BsdfTranslucent', Color=tuple(c * .5 for c in col))))
    f = lambda X, Y: z + amp * (fbm(X / s, Y / s * 1.5, seed, 5, .36) * 1.9 - 1.0 + .16 * (1 - np.abs(fbm(X / s * 2.2 + 4, Y / s * 3.2, seed + 5, 3, .4) * 2 - 1)))
    return terrain('clouds', -x, x, y0, y1, 620, 520, f, m, near), f
def ship(x, y, z, L, a, lampk=1.0, wood=None, sail=None, rope=None):
    """a plain three-masted sky ship"""
    M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Scale(L, 4); obs = []; g = glowmat('lamp', (1, .36, .07), 5.5)
    def hull(u, v): t = u * 2 - 1; w = .115 * (1 - abs(t) ** 2.6 * (.96 if t > 0 else .45)) ** .8; q = v * math.pi; sh = .045 * t * t + .05 * max(0, -t) ** 3; d = .12 * (1 - .55 * abs(t) ** 3); return (t * .5 + .05 * max(0, t) ** 4 * (1 - math.sin(q)), -math.cos(q) * w * (1 - .12 * (1 - math.sin(q))), sh + .035 - (d + .035) * math.sin(q) ** .75)
    obs.append(grid('hull', hull, 44, 18, wood)); obs.append(grid('deck', lambda u, v: (hull(u, 0)[0], hull(u, 0)[1] * (1 - 2 * v), hull(u, 0)[2] - .012), 30, 2, wood))
    b = Build(); b.box((-.40, 0, .095), (.17, .17, .07)); b.box((.02, 0, .04), (.2, .09, .03)); obs.append(b.done('cabin', wood)); T = Tubes(); T.path([(.44, 0, .07), (.68, 0, .16)], [.008, .004], 8)
    for mx, mh in ((-.28, .44), (.0, .56), (.27, .47)):
        T.path([(mx, 0, 0), (mx - .012, 0, mh)], [.010, .004], 8)
        for k, (z0, z1, w0, w1) in enumerate(((.13, .33, .19, .16), (.35, .53, .15, .11), (.56, .70, .10, .07))):
            z0, z1 = z0 * mh / .52, z1 * mh / .52
            if z1 > mh: continue
            T.path([(mx, -w1, z1), (mx, w1, z1)], [.0035, .0035], 6); ph = r.random() * 6
            obs.append(grid('sail', lambda u, v: (mx + .055 * math.sin(math.pi * v) ** .8 * math.sin(math.pi * u) ** .6 + .006 * math.sin(u * 14 + ph), (u * 2 - 1) * (w0 + (w1 - w0) * v), z0 + (z1 - z0) * v + .018 * (1 - v) * math.sin(math.pi * u)), 18, 14, sail))
        for s in (-1, 1):
            for q in (-.05, 0, .05): T.path([(mx + q, s * .108, .04), (mx - .01, 0, mh * .93)], [.0012, .0012], 4)
    for A, B in (((.68, 0, .16), (.26, 0, .46)), ((.26, 0, .46), (-.01, 0, .55)), ((-.01, 0, .55), (-.29, 0, .43)), ((-.29, 0, .43), (-.5, 0, .1))): T.path([A, B], [.0014, .0014], 4)
    obs.append(T.done('rig', rope or wood)); P = [(-.51, 0, .165), (.45, 0, .13), (.0, .115, .075), (0, -.115, .075), (-.25, -.11, .08), (.23, -.10, .075)]
    for i, p in enumerate(P):
        b = Build(); s = .012 if i < 2 else .007; b.box(p, (s, s, s * 1.7)); obs.append(b.done('lamp', g)); q = M @ Vector(p); lamp(q.x, q.y, q.z + L * .02, lampk * L * L * (.07 if i < 2 else .02), (1, .46, .16), L * .008)
    b = Build()
    for i in range(7): b.box((-.46 + i * .025, -.0865, .098), (.011, .003, .022))
    b.box((-.486, 0, .1), (.003, .11, .026)); obs.append(b.done('win', g))
    for o in obs: o.matrix_world = M
def oak(): return material('oak', lambda n: pbr(n, n.mix(n.noise(n.scale(n.add('TexCoord', 3), (3, 40, 60)), 1.5, 6), (.016, .010, .007), (.075, .042, .024)), .7))
def canvas(): return material('canvas', lambda n: n.add('AddShader', i0=n.add('BsdfDiffuse', Color=n.mix(n.noise(n.add('TexCoord', 3), 9, 7, .7), (.10, .085, .07), (.30, .25, .19))), i1=n.add('BsdfTranslucent', Color=(.24, .18, .12))))

if which == 'boats':
    reset(fog=(.040, .058, .080), dens=.0052, exposure=.55); D = dirv(17, 9); cl = ((.018, .026, .040), (.17, .19, .20), .60, .9)
    sky([(0, (.075, .095, .115)), (.18, (.026, .042, .068)), (1, (.004, .008, .018))], cl, [(D, (.55, .50, .38), 900, .5), (D, (.20, .21, .20), 28, .5)], moon_extra(D, 2.3, (1, .90, .68), 5, 1.4)); sun(17, 11, 1.5, (.72, .80, 1), 2)
    cloudsea((.42, .46, .54), -6, 13, 420, 4, 900); W_, S_ = oak(), canvas(); ship(-3, 74, 11.5, 40, 2.62, 1.5, W_, S_); ship(44, 190, 10, 40, 2.75, 1.4, W_, S_); ship(-72, 250, 13, 40, 2.5, 1.3, W_, S_); ship(18, 400, 22, 40, 2.6, 1.5, W_, S_)
    rock = ground_mat('rock', (.03, .034, .04), (.09, .095, .10), (.4, .45, .52), (.7, .9), .02); terrain('mt', -700, 700, 560, 1100, 420, 160, lambda x, y: -70 + 260 * ridged(x / 330 + 3, y / 330, 6) * np.clip((np.abs(x - 170) - 40) / 330, 0, 1), rock); camera((0, -6, 14), (3, 74, 20), 32); render(out, 1350, 900, 40)

if which == 'tree':
    reset(fog=(.055, .075, .088), dens=.0036, exposure=.6); D = dirv(-6, 21); cl = ((.020, .028, .040), (.15, .17, .18), .52, .8)
    sky([(0, (.12, .14, .15)), (.25, (.035, .055, .078)), (1, (.004, .008, .018))], cl, [(D, (.50, .48, .38), 60, .42)], moon_extra(D, 5.2, (1, .9, .7), 2.1, 1.2)); sun(-14, 24, 1.8, (.70, .80, 1), 2); sun(120, 28, .35, (.45, .6, 1), 8); cloudsea((.40, .45, .52), -9, 17, 420, 2, 900, 8)
    bark = material('bark', lambda n: pbr(n, n.mix(n.ramp(n.noise(n.scale(n.pos(), (1, 1, .16)), .9, 10, .7, .6), [(.35, 0), (.65, 1)]), (.014, .012, .011), (.10, .078, .058)), .9, n.bump(n.noise(n.scale(n.pos(), (1, 1, .14)), 1.0, 12, .72, .8), 1.0, .9)))
    T = Tubes(); K = castle_parts(); spots = []
    def grow(p, d, L, R, lev, seed):
        q = random.Random(seed); n = 9 if lev < 3 else 6; P = [p]; Rr = [R]; dd = d.copy()
        for i in range(n): w = .16 if lev < 2 else .30; dd = (dd + Vector((q.uniform(-w, w), q.uniform(-w, w), q.uniform(-w * .5, w * .7)))).normalized(); P.append(P[-1] + dd * L / n); Rr.append(R * (1 - .58 * (i + 1) / n))
        T.path(P, Rr, max(6, 22 - lev * 4), .10 if lev < 2 else .05, seed)
        if lev < 3: spots.extend([(P[i], Rr[i], lev) for i in range(1, n)])
        if lev >= 6 or R < .10: return
        for k in range(q.choice((2, 3)) + (lev < 3)):
            i = n if k == 0 else q.randint(max(2, n // 3), n); e = Vector((q.uniform(-1, 1), q.uniform(-1, 1), q.uniform(-.15, .75))).normalized(); grow(P[i], (dd * (.62 if k else 1.1) + e * .85).normalized(), L * q.uniform(.58, .80), Rr[i] * (.80 if k == 0 else .62), lev + 1, seed * 7 + k + 1)
    cx, cy = 0, 150; tr = [(cx + 1.8 * math.sin(i * .55), cy, -16 + i * 6.2) for i in range(12)]; TR = [12 * math.exp(-i * .5) + 9.4 - i * .32 for i in range(12)]; T.path(tr, TR, 72, .10, 3); top = Vector(tr[-1])
    for i, (a, e, L, R) in enumerate(((180, 26, 46, 4.4), (4, 22, 50, 4.6), (140, 52, 40, 4.0), (42, 55, 42, 4.2), (92, 80, 38, 4.2), (212, 34, 34, 3.4), (-36, 36, 36, 3.6), (250, 48, 26, 2.8), (290, 50, 26, 2.8))): a, e = math.radians(a), math.radians(e); grow(top - Vector((0, 0, r.uniform(1, 16))), Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e))), L, R, 1, 31 + i * 5)
    for i in range(13): a = TAU * i / 13; T.path([(cx + math.cos(a) * d, cy + math.sin(a) * d, z) for d, z in ((1, 40), (4.5, 26), (8, 14), (14, 4), (24, -4), (38, -9), (52, -15))], [2, 4.6, 5.4, 4.8, 3.6, 2.4, 1.2], 14, .1, i)
    T.done('tree', bark); radius = lambda z: float(np.interp(z, [p[2] for p in tr], TR)); axis = lambda z: float(np.interp(z, [p[2] for p in tr], [p[0] for p in tr]))
    for i in range(58): z = 2 + 50 * r.random() ** .9; a = -math.pi / 2 + r.uniform(-1.25, 1.25); R = radius(z) * 1.05; window(K, axis(z) + R * math.cos(a), cy + R * math.sin(a), z, a, r.choice((.8, 1.0, 1.3)))
    for p, R, lev in spots:
        if R > .9 and r.random() < .75: a = -math.pi / 2 + r.uniform(-.7, .7); window(K, p.x + R * math.cos(a), p.y + R * math.sin(a), p.z, a, min(.9, R * .36))
    plank = oak(); S = Build(); N_ = 420
    for i in range(N_): t = i / N_; z = -2 + 50 * t; a = -2.7 + t * TAU * 2.3; R = radius(z) + 1.0; x, y = axis(z) + R * math.cos(a), cy + R * math.sin(a); S.box((x, y, z), (2.6, .75, .16), a); x2, y2 = axis(z) + (R + 1.2) * math.cos(a), cy + (R + 1.2) * math.sin(a); S.box((x2, y2, z + .6), (.09, .09, 1.2), a); (i % 14 == 0) and math.sin(a) < .35 and (K['glow'].quad([(x2 - .16, y2 - .1, z + 1.3), (x2 + .16, y2 - .1, z + 1.3), (x2 + .16, y2 - .1, z + 1.8), (x2 - .16, y2 - .1, z + 1.8)], [(0, 0)] * 4), lamp(x2, y2 - .5, z + 1.6, 60, (1, .46, .15), .2))
    S.done('stairs', plank); castle_done(K, material('frame', lambda n: pbr(n, (.05, .034, .022), .8)), plank, glowmat('glow', (1, .34, .07), 3.6)); b = Build(); b.quad([(axis(4) - 1.9, cy - radius(4) - .8, -3), (axis(4) + 1.9, cy - radius(4) - .8, -3), (axis(4) + 1.9, cy - radius(4) - .4, 3), (axis(4), cy - radius(4) - .3, 5.4), (axis(4) - 1.9, cy - radius(4) - .4, 3)], [(0, 0)] * 5); b.done('gate', glowmat('g', (1, .36, .08), 3)); lamp(0, cy - 27, 3, 1500, (1, .45, .15), 1)
    W_, S_ = oak(), canvas(); ship(-50, 118, 6, 21, 2.4, 1.4, W_, S_); ship(56, 172, 15, 21, 2.8, 1.4, W_, S_); camera((6, 8, 13), (1, 150, 41), 27); render(out, 1350, 900, 40)

if which == 'whale':
    reset(fog=(.030, .050, .072), dens=.0036, exposure=.7); D = dirv(-19, 25); cl = ((.012, .020, .034), (.12, .15, .17), .50, .9)
    sky([(0, (.080, .110, .125)), (.25, (.020, .040, .064)), (1, (.003, .007, .018))], cl, [(D, (.42, .46, .44), 26, .40)], moon_extra(D, 3.2, (.92, .95, .86), 4, 2.2)); sun(-19, 28, 2.6, (.68, .80, 1), 2); sun(150, 12, .8, (.42, .58, .9), 12); cloudsea((.36, .42, .50), -6, 16, 420, 2, 900, 14)
    def skin(n):
        g = n.add('TexCoord', 3); nz = n.sep(n.add('NewGeometry', 1))[2]; w = n.n.new('ShaderNodeTexVoronoi'); w.inputs['Scale'].default_value = 26; n.l.new(g, w.inputs['Vector']); s = n.math('MULTIPLY', n.ramp(w.outputs[0], [(0, 1), (.10, 0)]), n.ramp(n.noise(g, 3.2, 5, .6), [(.46, 0), (.66, 1)])); base = n.mix(n.ramp(n.noise(g, 5, 9, .68), [(.35, 0), (.7, 1)]), (.012, .020, .030), (.075, .10, .125)); base = n.mix(n.ramp(nz, [(.0, 1), (.45, 0)]), base, (.17, .20, .215))
        groove = n.math('MULTIPLY', n.add('TexWave', 1, Vector=n.scale(g, (.02, 1, .4)), Scale=14.0, Distortion=.6, props=dict(bands_direction='Y')), n.ramp(nz, [(.15, 1), (.42, 0)])); return n.add('AddShader', i0=pbr(n, base, .48, n.bump(n.math('ADD', n.noise(g, 18, 8, .7), n.math('MULTIPLY', groove, 1.6)), .5, .25)), i1=n.add('Emission', Color=(.75, .88, 1), Strength=n.math('MULTIPLY', s, 5)))
    m = material('whale', skin); L = 150; M = Matrix.Translation((-2, 176, 60)) @ Matrix.Rotation(-.62, 4, 'Z') @ Matrix.Rotation(-.10, 4, 'Y') @ Matrix.Rotation(-.34, 4, 'X') @ Matrix.Scale(L, 4)
    prof = [(0, .004, .004), (.02, .034, .032), (.07, .066, .062), (.16, .092, .096), (.28, .104, .114), (.40, .100, .106), (.54, .080, .082), (.68, .052, .056), (.80, .029, .036), (.90, .014, .024), (.965, .008, .013), (1, .004, .006)]; ts = [p[0] for p in prof]
    bend = lambda t: .10 * max(0, t - .38) ** 1.6 * 3.4 - .02 * math.sin(t * 5)
    def body(u, v): w, h = np.interp(u, ts, [p[1] for p in prof]), np.interp(u, ts, [p[2] for p in prof]); a = v * TAU; z = math.sin(a) * h; z *= 1.12 if z < 0 else .86; z += .03 * math.exp(-((u - .10) / .09) ** 2) * (z < 0) * -.4; return (.5 - u, math.cos(a) * w, z + bend(u))
    O = [grid('body', body, 120, 56, m)]; o = O[0].modifiers.new('s', 'SUBSURF'); o.levels = o.render_levels = 1
    def fin(root, tip, chord, sweep, th, curl=0):
        root, tip = Vector(root), Vector(tip)
        def f(u, v): s = u; c = chord * (1 - s ** 2.2) ** .7 * (.55 + .7 * math.sin(min(1, s * 1.3 + .25) * math.pi * .5)) + .002; a = v * TAU; p = root + (tip - root) * s; return (p.x + math.cos(a) * c * .5 - sweep * s ** 1.6, p.y, p.z + math.sin(a) * th * (1 - s * .7) * math.sin(math.acos(max(-1, min(1, math.cos(a))))) + curl * s * s)
        return grid('fin', f, 26, 20, m)
    for s in (-1, 1): O.append(fin((.24, s * .088, -.045), (.13, s * .33, -.17), .085, .09, .010, .03)); O.append(fin((-.485, 0, bend(.985)), (-.52, s * .17, bend(1) + .03), .10, .08, .0065, .02))
    O.append(fin((-.20, 0, bend(.7) + .036), (-.235, 0, bend(.7) + .078), .055, .02, .006))
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.0052); e = bpy.context.object; e.data.materials.append(material('eye', lambda n: pbr(n, (.004, .004, .005), .05))); eb = Matrix.Translation((.375, -.0845, -.020)); [setattr(q, 'matrix_world', M) for q in O]; e.matrix_world = M @ eb
    W_, S_ = oak(), canvas(); ship(33, 100, 5, 17, 2.5, 1.6, W_, S_); ship(-58, 235, 9, 22, 2.7, 1.5, W_, S_)
    rock = ground_mat('rock', (.03, .034, .04), (.09, .095, .10), (.4, .45, .52), (.7, .9), .02); terrain('mt', -700, 700, 560, 1100, 420, 160, lambda x, y: -90 + 250 * ridged(x / 330 + 8, y / 330, 12) * np.clip((np.abs(x + 60) - 60) / 330, 0, 1), rock); camera((2, 0, 9), (0, 160, 47), 26); render(out, 1350, 900, 40)

if which == 'glasshouse':
    reset(fog=(.026, .045, .044), dens=.022, exposure=.6); D = dirv(6, 30); sky([(0, (.05, .075, .085)), (.4, (.03, .05, .07)), (1, (.012, .022, .04))], ((.02, .03, .045), (.22, .26, .28), .5, .8), [(D, (.5, .55, .5), 40, .6)], moon_extra(D, 3.4, (.95, .97, .85), 6)); sun(6, 36, 3.6, (.62, .78, 1), 1.2)
    iron = material('iron', lambda n: pbr(n, n.mix(n.noise(n.pos(), 6, 8, .7), (.012, .014, .014), (.05, .045, .036)), .6)); T = Tubes(); R = 5.2; H = 3.4
    arch = lambda y, R=R: [(-R, y, 0), (-R, y, H * .5)] + [(-R * math.cos(t), y, H + R * 1.12 * math.sin(t)) for t in np.linspace(0, math.pi, 25)] + [(R, y, H * .5), (R, y, 0)]
    for k in range(9): A = arch(k * 2.6); T.path(A, [.075] * len(A), 8)
    for t in np.linspace(0, math.pi, 13): T.path([(-R * math.cos(t), 0, H + R * 1.12 * math.sin(t)), (-R * math.cos(t), 20.8, H + R * 1.12 * math.sin(t))], [.03, .03], 6)
    for z in (.9, 1.8, 2.7):
        for s in (-1, 1): T.path([(s * R, 0, z), (s * R, 20.8, z)], [.025, .025], 6)
    for x in np.linspace(-R, R, 11): zt = H + R * 1.12 * math.sqrt(max(0, 1 - (x / R) ** 2)); T.path([(x, 20.8, 0), (x, 20.8, zt)], [.035, .035], 6)
    for z in (1.4, 2.8, 4.2, 5.8, 7.4): w = R if z < H else R * math.sqrt(max(0, 1 - ((z - H) / R / 1.12) ** 2)); T.path([(-w, 20.8, z), (w, 20.8, z)], [.03, .03], 6)
    T.done('iron', iron)
    def gl(n): p = n.pos(); d = n.noise(p, .9, 9, .7); return n.add('MixShader', i0=n.ramp(d, [(.42, .06), (.72, .52)]), i1=n.add('BsdfTransparent', Color=(.80, .92, .88)), i2=n.add('MixShader', i0=.6, i1=n.add('BsdfDiffuse', Color=(.10, .14, .12)), i2=n.add('BsdfTranslucent', Color=(.30, .42, .38))))
    g = material('glass', gl); A = arch(0); mesh('panes', [(x, y, z) for y in (0, 20.8) for x, _, z in A], [(i, i + 1, i + 1 + len(A), i + len(A)) for i in range(len(A) - 1)], g); mesh('end', [(x, 20.78, z) for x, _, z in A], [tuple(range(len(A)))], g)
    leaf = material('leaf', lambda n: n.add('MixShader', i0=.35, i1=pbr(n, n.mix(n.noise(n.pos(), 3, 5), (.010, .026, .016), (.045, .085, .045)), .42), i2=n.add('BsdfTranslucent', Color=(.07, .15, .06)))); V = []; F = []
    def blade(p, d, l, w, droop, seg=5):
        s = d.cross(Vector((0, 0, 1))).normalized(); b = len(V)
        for i in range(seg + 1): t = i / seg; q = p + d * l * t - Vector((0, 0, droop * l * t * t)); ww = w * math.sin(math.pi * min(1, t * .93 + .07)) ** .8; V.extend([tuple(q - s * ww + Vector((0, 0, ww * .3))), tuple(q), tuple(q + s * ww + Vector((0, 0, ww * .3)))])
        for i in range(seg): F.extend([(b + i * 3, b + i * 3 + 1, b + i * 3 + 4, b + i * 3 + 3), (b + i * 3 + 1, b + i * 3 + 2, b + i * 3 + 5, b + i * 3 + 4)])
    def fernleaf(p, az, el, L):
        d = Vector((math.cos(az) * math.cos(el), math.sin(az) * math.cos(el), math.sin(el))); P = [Vector(p)]; n = 20
        for i in range(n): d = (d - Vector((0, 0, .085))).normalized(); P.append(P[-1] + d * L / n)
        Tt.path(P, [.014 * L * .5 * (1 - i / n * .8) for i in range(n + 1)], 5); s = d.cross(Vector((0, 0, 1))).normalized()
        for i in range(2, n + 1): t = i / n; l = L * .30 * math.sin(math.pi * min(1, t * .85 + .12)) ** .8; dd = (P[i] - P[i - 1]).normalized(); [blade(P[i], (s * sg + dd * .55).normalized(), l, l * .10, .25, 4) for sg in (-1, 1)]
    Tt = Tubes()
    for i in range(46): s = r.choice((-1, 1)); x = s * r.uniform(1.9, 4.6); y = r.uniform(3.0, 19.5); h = r.uniform(.2, 2.6) * (abs(x) / 4.6); n = r.randint(5, 9); Tt.path([(x, y, 0), (x + r.uniform(-.2, .2), y, h)], [.09, .06], 7); [fernleaf((x, y, h), TAU * k / n + r.uniform(-.3, .3), r.uniform(.5, 1.15), r.uniform(1.0, 2.3)) for k in range(n)]
    for i in range(26): s = r.choice((-1, 1)); x = s * r.uniform(1.7, 4.4); y = r.uniform(2.6, 18); n = r.randint(4, 7); [blade(Vector((x, y, .1)), Vector((math.cos(a) * .55, math.sin(a) * .55, .83)).normalized(), r.uniform(1.2, 2.9), r.uniform(.16, .34), .55, 9) for a in [TAU * k / n + r.random() for k in range(n)]]
    for i in range(34): x = r.uniform(-4, 4); y = r.uniform(3, 19); zt = H + R * 1.12 * math.sqrt(1 - (x / R) ** 2) - .1; l = r.uniform(.8, 3.0); P = [(x + .06 * math.sin(k * .9 + i), y + .05 * math.cos(k * 1.1), zt - l * k / 14) for k in range(15)]; Tt.path(P, [.012] * 15, 5); [blade(Vector(p), Vector((math.cos(k * 2.4), math.sin(k * 2.4), -.5)).normalized(), .16, .045, .4, 3) for k, p in enumerate(P)]
    Tt.done('stems', leaf); mesh('leaves', V, F, leaf, smooth=True)
    pet = material('petal', lambda n: n.add('AddShader', i0=n.add('BsdfTranslucent', Color=(.42, .42, .34)), i1=n.add('Emission', Color=(.62, .80, .50), Strength=.07))); V = []; F = []; St = Tubes()
    for x, y, z, k in ((-1.75, 5.2, 1.55, 1.25), (1.95, 6.4, 1.9, 1.3), (-2.3, 8.6, 2.2, 1.2), (1.6, 9.8, 1.4, 1.1), (-1.5, 12.2, 1.6, 1.2), (2.4, 13.4, 2.4, 1.3), (1.35, 4.5, .85, .9), (-2.9, 6.6, .95, 1)):
        St.path([(x * 1.18, y + .1, 0), (x * 1.12, y, z * .6), (x * 1.03, y - .1, z * .95), (x, y - .22, z)], [.035, .03, .026, .03], 8); [blade(Vector((x, y - .22, z)), Vector((math.cos(a) * .62, math.sin(a) * .62 - .35, .62 if q else .35)).normalized(), .62 * k * (.8 if q else 1), .15 * k, .10, 8) for q in (0, 1) for a in [TAU * j / 6 + q * .5 for j in range(6)]]; lamp(x, y - .5, z + .25, 1.6, (.75, 1, .60), .12)
    St.done('fstem', leaf); mesh('petals', V, F, pet, smooth=True); fl_ = stone_mat('path', (.06, .062, .058), (.035, .038, .036), (.012, .016, .012), .8, wet=.28); mesh('floor', [(-6, -3, 0), (6, -3, 0), (6, 21, 0), (-6, 21, 0)], [(0, 1, 2, 3)], fl_, [(-6, -3), (6, -3), (6, 21), (-6, 21)])
    b = Build(); b.box((.62, 3.7, .05), (.22, .22, .06)); b.box((.62, 3.7, .46), (.24, .24, .04)); [b.box((.62 + a * .1, 3.7 + c * .1, .25), (.016, .016, .4)) for a in (-1, 1) for c in (-1, 1)]; b.done('lantern', iron); bpy.ops.mesh.primitive_uv_sphere_add(radius=.045, location=(.62, 3.7, .2)); bpy.context.object.scale[2] = 1.8; bpy.context.object.data.materials.append(glowmat('f', (1, .38, .08), 7)); lamp(.62, 3.7, .28, 34, (1, .46, .15), .05); camera((.15, -1.3, 1.5), (-.05, 10, 3.0), 23); render(out, 1350, 900, 40)

leather = lambda: material('books', lambda n: pbr(n, n.mix(n.ramp(n.noise(n.add('TexCoord', 3), 30, 6), [(.4, 0), (.7, .5)]), n.ramp(n.add('NewGeometry', 8), [(0, (.060, .016, .010)), (.18, (.085, .045, .020)), (.36, (.022, .034, .026)), (.52, (.040, .024, .014)), (.68, (.020, .026, .042)), (.84, (.13, .085, .040)), (1, (.045, .012, .012))], 'CONSTANT'), (.02, .012, .008)), .5, n.bump(n.noise(n.add('TexCoord', 3), 70, 5), .2, .004)))
if which == 'library':
    reset(fog=(.030, .020, .013), dens=.022, exposure=1.35); sky([(0, (.010, .014, .024)), (1, (.010, .014, .024))]); wd = wood_mat((.095, .048, .024), (.026, .014, .009), axis=(6, 6, .8), k=.7); fw = wood_mat((.080, .042, .022), (.022, .013, .009), axis=(5, .6, 5), k=.8, rough=.32); B = Build(); S = Build(); wax = material('wax', lambda n: n.add('BsdfPrincipled', Base_Color=(.72, .58, .38), Roughness=.45, Emission_Color=(1, .38, .10), Emission_Strength=.25)); fl = glowmat('flame', (1, .42, .10), 22); wick = material('wick', lambda n: pbr(n, (.01, .008, .007), .9)); brass = metal((.55, .34, .13), .3)
    for s in (-1, 1):
        for bay in range(13):
            y0 = 1.2 + bay * 1.75; S.box((s * 2.35, y0, 3.9), (.62, .13, 7.8)); S.box((s * 2.02, y0, 3.9), (.10, .20, 7.8))
            for lev in range(16):
                z = .28 + lev * .47; S.box((s * 2.38, y0 + .875, z - .02), (.56, 1.7, .04)); y = y0 + .09
                while y < y0 + 1.62:
                    w = r.uniform(.028, .075); h = r.uniform(.25, .41)
                    if r.random() < .06: y += r.uniform(.05, .22); continue
                    B.box((s * (2.30 + r.uniform(-.03, .03)), y + w / 2, z + h / 2), (.27, w * .93, h)); y += w
        S.box((s * 2.0, 12.5, 3.62), (.16, 23, .10)); S.box((s * 1.72, 12.5, 3.55), (.75, 23, .06))
        for k in range(46): S.box((s * 1.38, 1.4 + k * .5, 4.0), (.03, .03, .85))
        S.box((s * 1.38, 12.5, 4.44), (.06, 23, .05))
    B.done('books', leather()); S.done('shelves', wd); mesh('floor', [(-3, -4, 0), (3, -4, 0), (3, 26, 0), (-3, 26, 0)], [(0, 1, 2, 3)], fw)
    b = Build(); [b.box((0, 1.2 + k * 1.75, 7.7), (5.4, .2, .24)) for k in range(14)]; b.box((0, 12, 7.95), (5.6, 26, .1)); b.done('ceil', wd); st = stone_mat('st', (.10, .09, .08), (.06, .055, .05), (.03, .028, .025), .4); K = Build(); K.box((-1.9, 24.6, 4), (2.3, .4, 8)); K.box((1.9, 24.6, 4), (2.3, .4, 8)); K.box((0, 24.6, 7.4), (2, .4, 1.4)); K.box((0, 24.6, .4), (2, .4, .8)); K.done('end', st)
    mesh('win', [(-.8, 24.7, .8), (.8, 24.7, .8), (.8, 24.7, 5.6), (0, 24.7, 6.7), (-.8, 24.7, 5.6)], [(0, 1, 2, 3, 4)], glowmat('w', (.10, .17, .29), .9)); b = Build(); b.box((0, 24.55, 3.6), (.07, .07, 6)); [b.box((0, 24.55, z), (1.7, .06, .05)) for z in np.arange(1.4, 6, .7)]; b.done('bars', wick); lamp(0, 23.4, 4.2, 160, (.42, .6, 1), .8)
    for k in range(6):
        y = 4.2 + k * 3.5; x = -.45 if k % 2 else .45; z = 3.3; T = Tubes(); T.path([(x, y, 7.7), (x, y, z + .36)], [.008, .008], 5); T.done('chain', brass); b = Build(); b.box((x, y, z + .3), (.24, .24, .05)); b.box((x, y, z - .1), (.22, .22, .04)); [b.box((x + a * .1, y + c * .1, z + .1), (.014, .014, .4)) for a in (-1, 1) for c in (-1, 1)]; b.done('lant', brass); lathe((x, y, z), [(0, 0), (.022, .03), (.03, .07), (.018, .13), (0, .19)], fl, 16); lamp(x, y, z - .16, 62, (1, .50, .20), .06); lamp(x, y, z + .5, 60, (1, .50, .20), .06)
    b = Build(); L = Matrix.Rotation(.20, 3, 'Y'); [b.box((1.42 - z * .0 + (z - 2) * .16, 3.3 + s * .23, z), (.05, .05, .13)) for s in (-1, 1) for z in np.arange(.06, 4.3, .12)]; [b.box((1.42 + (z - 2) * .16, 3.3, z), (.035, .44, .035)) for z in np.arange(.4, 4.2, .33)]; b.done('ladder', fw)
    slab((0, 1.35, .82), (1.7, .95, .07), fw, .01); [slab((x, y, .4), (.09, .09, .8), fw, .01) for x in (-.75, .75) for y in (1.0, 1.7)]; paper = material('paper', lambda n: pbr(n, n.mix(n.math('MULTIPLY', n.ramp(n.add('TexWave', 1, Vector=n.add('TexCoord', 0), Scale=9.0, Distortion=1.4, Detail=5.0, props=dict(bands_direction='Y')), [(.45, 0), (.7, 1)]), .55), (.52, .40, .25), (.10, .06, .035)), .85))
    for s in (-1, 1): grid('page', lambda u, v: (s * u * .25, 1.12 + v * .33 - .02, .875 + .045 * math.sin(min(1, u * 1.6 + .12) * math.pi) * (1 - u * .4) + .012), 20, 6, paper)
    slab((0, 1.27, .866), (.54, .37, .018), leather(), .004)
    def pile(x, y, n, a):
        z = .857
        for i in range(n): h = r.uniform(.035, .07); slab((x + r.uniform(-.02, .02), y + r.uniform(-.02, .02), z + h / 2), (r.uniform(.20, .28), r.uniform(.15, .20), h), leather(), .004, a + r.uniform(-.3, .3)); z += h
        return z
    pile(-.58, 1.42, 5, .2); z = pile(.56, 1.5, 3, -.3); candle(.34, 1.42, holder(.34, 1.42, .857, brass, .06), .13, k=4.5); candle(-.34, 1.5, holder(-.34, 1.5, .857, brass, .05), .09, k=4); candle(.55, 1.5, z, .06, k=3.5)
    mw = material('moth', lambda n: n.add('AddShader', i0=n.add('BsdfDiffuse', Color=(.45, .34, .20)), i1=n.add('BsdfTranslucent', Color=(.6, .42, .22)))); V = []; F = []
    for i in range(95):
        t = r.random(); c = Vector((r.gauss(0, .30 + t * .4), 1.3 + t * 9, 1.15 + r.random() ** .8 * 2.6)); s = r.uniform(.018, .034); R3 = Matrix.Rotation(r.random() * TAU, 3, 'Z') @ Matrix.Rotation(r.uniform(-.9, .9), 3, 'X'); f = r.uniform(.2, 1.1)
        for sg in (-1, 1): b0 = len(V); V += [tuple(c + R3 @ Vector(p) * s) for p in ((0, .5, 0), (sg * 1.1 * math.cos(f), .9, math.sin(f)), (sg * 1.2 * math.cos(f), 0, 1.1 * math.sin(f)), (sg * .7 * math.cos(f), -.8, .6 * math.sin(f)), (0, -.4, 0))]; F.append(tuple(range(b0, b0 + 5)))
    mesh('moths', V, F, mw); camera((.06, -.55, 1.92), (-.02, 6, 1.62), 23, 5.0, 3.0); render(out, 1350, 900, 40)

if which == 'bottles':
    s_ = bpy.context.scene; s_.cycles.transmission_bounces = 10; s_.cycles.max_bounces = 12; s_.view_settings.exposure = 1.45; sky([(0, (.006, .008, .013)), (1, (.006, .008, .013))]); wd = wood_mat((.085, .044, .023), (.024, .014, .009), axis=(1, 8, 8)); slab((0, .1, -.035), (2.6, 1.3, .07), wd, .012); st = stone_mat('st', (.095, .085, .075), (.055, .05, .046), (.028, .025, .022), .3); K = Build(); K.box((0, .95, .8), (4, .3, 2.6)); K.done('wall', st); slab((0, .70, .60), (2.4, .24, .04), wd, .006); slab((0, .70, 1.02), (2.4, .24, .04), wd, .006)
    def glassm(col, rough=.02): return material('gl', lambda n: n.add('BsdfPrincipled', Base_Color=col, Roughness=rough, IOR=1.45, Transmission_Weight=1.0, Normal=n.bump(n.noise(n.add('TexCoord', 3), 14, 3), .06, .004)))
    clear = glassm((.80, .88, .80)); smoky = glassm((.55, .50, .34), .06); green = glassm((.30, .50, .30), .04); cork = material('cork', lambda n: pbr(n, (.20, .11, .055), .9, n.bump(n.noise(n.add('TexCoord', 3), 60, 6), .5, .003)))
    def liquid(col, e=.0): return material('liq', lambda n: n.add('BsdfPrincipled', Base_Color=col, Roughness=.03, IOR=1.33, Transmission_Weight=.96, Emission_Color=col, Emission_Strength=e * .16))
    LQ = [((.30, .015, .010), .10), ((.62, .25, .04), .10), ((.10, .26, .13), .16), ((.10, .17, .26), .14), ((.20, .05, .10), .08), ((.60, .46, .20), .08)]
    shapes = [[(0, 0), (.040, 0), (.048, .010), (.050, .05), (.042, .085), (.017, .108), (.0135, .150), (.018, .153), (.018, .160)], [(0, 0), (.032, 0), (.034, .006), (.034, .11), (.026, .125), (.0125, .135), (.0125, .165), (.017, .168), (.017, .175)], [(0, 0), (.052, 0), (.055, .006), (.036, .06), (.0135, .11), (.0125, .150), (.017, .153), (.017, .160)], [(0, 0), (.026, 0), (.044, .030), (.046, .052), (.034, .080), (.014, .095), (.0125, .120), (.017, .123), (.017, .130)]]
    def bottle(x, y, z, k, s, g, lq, fill=.5):
        p = shapes[k]; inner = [(max(0, a - .0028), b + .003) for a, b in p[1:]]; lathe((x, y, z), p + inner[::-1] + [(0, .004)], g, 48, s); h = p[-1][1] * fill; q = [(0, .0045)]; [q.append((max(0, a - .0032), b)) for a, b in inner if b < h]; rr = float(np.interp(h, [b for a, b in p[1:]], [a for a, b in p[1:]])) - .0034; lathe((x, y, z), q + [(rr, h), (0, h)], liquid(*lq), 40, s); t = p[-1]; lathe((x, y, z + t[1] * s), [(0, -.012), (t[0] - .005, -.012), (t[0] - .003, .010), (0, .011)], cork, 20, s)
    for x, y, k, s, g, l, f in ((-.30, .10, 0, 1.55, clear, 0, .42), (-.12, .30, 1, 1.45, smoky, 1, .6), (.06, .16, 2, 1.45, clear, 2, .40), (.36, .24, 3, 1.5, clear, 3, .45), (-.46, .34, 2, 1.35, green, 4, .5), (.23, .40, 1, 1.6, clear, 5, .55), (.54, .40, 0, 1.4, smoky, 0, .5), (.17, -.04, 3, 1.05, clear, 1, .5)): bottle(x, y, 0, k, s, g, LQ[l], f)
    for z in (.62, 1.04):
        x = -1.1
        while x < 1.1: k = r.randrange(4); s = r.uniform(1.0, 1.7); bottle(x, .68 + r.uniform(-.03, .03), z, k, s, r.choice((clear, smoky, green, smoky)), r.choice(LQ), r.uniform(.3, .65)); x += .12 * s + r.uniform(0, .07)
    cop = metal((.50, .22, .10), .30, .2); lathe((-.70, .28, 0), [(0, .02), (.10, .02), (.15, .06), (.165, .13), (.15, .20), (.16, .215), (.145, .215), (.135, .195), (.148, .13), (.13, .07), (0, .05)], cop); lathe((-.70, .28, .17), [(0, 0), (.14, 0)], liquid((.05, .22, .12), .5)); lamp(-.70, .24, .30, .5, (.35, 1, .6), .05)
    stn = material('mortar', lambda n: pbr(n, n.mix(n.noise(n.add('TexCoord', 3), 20, 6), (.12, .115, .105), (.20, .19, .175)), .7)); lathe((.62, .06, 0), [(0, 0), (.055, 0), (.058, .012), (.045, .022), (.075, .05), (.088, .10), (.080, .10), (.062, .055), (0, .035)], stn); T = Tubes(); T.path([(.60, .07, .05), (.70, .12, .20)], [.018, .010], 14); T.done('pestle', stn)
    lv = material('herb', lambda n: pbr(n, n.mix(n.noise(n.add('TexCoord', 3), 9, 4), (.06, .065, .03), (.14, .12, .06)), .8)); T = Tubes(); V = []; F = []
    for k in range(9):
        x0 = -.9 + k * .225; x0 += r.uniform(-.04, .04)
        for j in range(8):
            a = r.uniform(-.35, .35); l = r.uniform(.22, .40); P = [Vector((x0 + math.sin(a) * l * t, .52 + r.uniform(-.004, .004), 1.50 - math.cos(a) * l * t)) for t in np.linspace(0, 1, 9)]; T.path(P, [.0022] * 9, 4)
            for p in P[2:]:
                for sg in (-1, 1): b0 = len(V); q = Vector((sg * r.uniform(.02, .036), r.uniform(-.02, .02), -r.uniform(.012, .03))); V += [tuple(p), tuple(p + q * .5 + Vector((0, .003, .008))), tuple(p + q), tuple(p + q * .5 - Vector((0, .003, .008)))]; F.append((b0, b0 + 1, b0 + 2, b0 + 3))
    T.done('herbs', lv); mesh('leaves', V, F, lv)
    def draw(a, cv2):
        h, w = a.shape; q = np.random.default_rng(3)
        for l in range(20):
            x = w * .1; y0 = h * (.1 + l * .042)
            while x < w * (.52 if 4 < l < 13 else .88): n = int(q.integers(3, 8)); cv2.polylines(a, [np.array([(x + t * 15, y0 + 9 * math.sin(t * 6.28 + 1) * q.uniform(.6, 1.2)) for t in np.arange(0, n, .17)], np.int32)], False, 35, 4, cv2.LINE_AA); x += n * 15 + 30
        cx, cy = int(w * .72), int(h * .42); [cv2.circle(a, (cx, cy), R, 30, 4, cv2.LINE_AA) for R in (60, 120, 190)]; [cv2.line(a, (cx, cy), (int(cx + 190 * math.cos(t)), int(cy + 190 * math.sin(t))), 40, 3, cv2.LINE_AA) for t in np.arange(0, TAU, TAU / 12)]
    parchment('notes', .40, .30, 12, ink(draw), rot=-.12, curl=.02, at_=(-.06, -.22)); candle(-.18, -.02, holder(-.18, -.02, 0, brass, .05), .13, k=2.6); candle(.44, .08, holder(.44, .08, 0, pew, .07), .10, k=2.3); candle(-.94, .10, 0, .09, .028, k=2.0); candle(.86, .30, 0, .13, .028, k=2.2); candle(.93, .22, 0, .06, .026, k=1.6); lamp(.9, -1.1, 1.3, 7, (.42, .58, 1), .5)
    for x, z in ((-.55, .62), (.62, 1.04), (.05, 1.04)): lamp(x, .42, z + .22, 2.6, (1, .48, .18), .03)
    camera((.02, -1.05, .60), (.0, .34, .26), 32, 3.2, 1.2); render(out, 1350, 900, 40)

if which == 'observatory':
    s_ = bpy.context.scene; s_.view_settings.exposure = 1.7
    def milky(n, d, c):
        v = n.n.new('ShaderNodeVectorMath'); v.operation = 'DOT_PRODUCT'; n.l.new(d, v.inputs[0]); v.inputs[1].default_value = Vector((.86, .10, -.18)).normalized(); b = n.math('ABSOLUTE', n.math('ADD', v.outputs[1], n.math('MULTIPLY', n.math('SUBTRACT', n.noise(d, 3, 6), .5), .30))); band = n.ramp(b, [(0, 1), (.32, 0)], 'EASE'); dust = n.noise(d, 5.5, 12, .66, .6); f = n.math('MULTIPLY', band, n.ramp(dust, [(.36, .06), (.62, 1)])); c = n.mix(f, c, (.13, .135, .16)); c = n.mix(n.math('MULTIPLY', n.ramp(b, [(0, 1), (.10, 0)]), n.ramp(dust, [(.5, 0), (.7, .8)])), c, (.30, .23, .17))
        for sc, th, k in ((210, .055, 1.6), (90, .035, 5)): w = n.n.new('ShaderNodeTexVoronoi'); w.inputs['Scale'].default_value = sc; n.l.new(d, w.inputs['Vector']); c = n.mix(n.math('MULTIPLY', n.ramp(w.outputs[0], [(0, 1), (th * 2, 0)]), n.ramp(n.noise(d, 40, 2), [(.42, 0), (.7, 1)])), c, (k, k * .96, k * .86))
        return c
    sky([(0, (.010, .018, .035)), (.4, (.006, .012, .028)), (1, (.004, .008, .022))], None, None, milky, .75); wd = wood_mat((.095, .050, .026), (.028, .016, .010), axis=(1, 1, .5), k=2.2); fw = wood_mat((.085, .045, .024), (.024, .014, .009), axis=(6, .7, 6), k=.8, rough=.3); T = Tubes(); R = 4.6; rad = lambda t: (R * math.cos(t * 1.02) ** .8 if t < 1 else 0)
    n = 18
    for i in range(n): a = TAU * i / n; P = [(math.cos(a) * R, 3 + math.sin(a) * R, 0), (math.cos(a) * R, 3 + math.sin(a) * R, 2.5)] + [(math.cos(a) * (R - 1.9 * t ** 1.6), 3 + math.sin(a) * (R - 1.9 * t ** 1.6), 2.5 + 2.6 * t) for t in np.linspace(.1, 1, 9)]; T.path(P, [.17] * 3 + [.15] * 8, 12, .06, i)
    for z, q, w in ((2.5, R, .13), (5.1, R - 1.9, .20)): P = [(math.cos(a) * q, 3 + math.sin(a) * q, z) for a in np.linspace(0, TAU, 65)]; T.path(P, [w] * 65, 10)
    T.done('ribs', wd); V = []; F = []; m = 96; zs = [(0, R + .1), (2.5, R + .1)] + [(2.5 + 2.6 * t, R + .1 - 1.9 * t ** 1.6) for t in np.linspace(.12, 1, 8)]
    for z, q in zs: V += [(math.cos(TAU * i / m) * q, 3 + math.sin(TAU * i / m) * q, z) for i in range(m)]
    for j in range(len(zs) - 1): F += [(j * m + i, j * m + (i + 1) % m, (j + 1) * m + (i + 1) % m, (j + 1) * m + i) for i in range(m)]
    mesh('wall', V, F, wood_mat((.060, .033, .019), (.020, .012, .009), axis=(3, 3, .3), k=1.3, rough=.6)); mesh('floor', [(-6, -3, 0), (6, -3, 0), (6, 9, 0), (-6, 9, 0)], [(0, 1, 2, 3)], fw); br = metal((.60, .37, .14), .24, .06); dk = metal((.16, .11, .07), .35)
    for q in (1.5, 1.62, 2.3): T = Tubes(); T.path([(math.cos(a) * q, 3 + math.sin(a) * q, .004) for a in np.linspace(0, TAU, 97)], [.012] * 97, 6); T.done('inlay', br)
    b = Build(); [b.box((math.cos(a) * 1.95, 3 + math.sin(a) * 1.95, .004), (.62, .03, .008), a) for a in np.linspace(0, TAU, 25)[:-1]]; b.done('ticks', br)
    parts = [lathe((0, 0, 0), p, mt, 72) for p, mt in (([(0, -1.7), (.05, -1.7), (.055, -1.62), (.045, -1.6), (.045, -1.35), (.075, -1.33)], br), ([(.075, -1.36), (.10, -1.35), (.10, -.55), (.118, -.55), (.118, -.48), (.10, -.48)], dk), ([(.10, -.5), (.135, -.42), (.135, .55), (.152, .55), (.152, .64), (.135, .64)], br), ([(.135, .6), (.17, .72), (.17, 1.75), (.195, 1.75), (.195, 1.90), (.165, 1.90), (.165, 1.7), (0, 1.7)], dk), ([(.171, .95), (.180, .95), (.180, 1.02), (.171, 1.02)], br), ([(.171, 1.5), (.180, 1.5), (.180, 1.57), (.171, 1.57)], br))]; M = Matrix.Translation((0, 3, 1.62)) @ Matrix.Rotation(-.35, 4, 'Z') @ Matrix.Rotation(.80, 4, 'Y')
    for o in parts: o.matrix_world = M
    bpy.ops.mesh.primitive_cylinder_add(radius=.21, depth=.10, location=(0, 0, 0), vertices=64); o = bpy.context.object; o.data.materials.append(br); o.matrix_world = M @ Matrix.Translation((0, -.17, 0)) @ Matrix.Rotation(math.pi / 2, 4, 'X'); lathe((0, 3, 0), [(0, 1.42), (.10, 1.42), (.12, 1.36), (.05, 1.30), (.05, .55), (.09, .5), (.09, .42), (.05, .4), (.05, .1), (0, .1)], dk); T = Tubes()
    for k in range(3): a = k * TAU / 3 + .5; T.path([(0, 3, .75), (math.cos(a) * .4, 3 + math.sin(a) * .4, .42), (math.cos(a) * .85, 3 + math.sin(a) * .85, .03)], [.045, .04, .05], 10)
    T.done('legs', dk); T = Tubes(); c = Vector((-1.75, 3.7, 1.25))   # armillary rings on a stand
    for k, (q, tx, ty) in enumerate(((.52, 0, 0), (.50, 1.2, .2), (.47, .5, 1.1), (.44, 1.57, .9))): Rr = Matrix.Rotation(tx, 3, 'X') @ Matrix.Rotation(ty, 3, 'Y'); T.path([c + Rr @ Vector((math.cos(a) * q, math.sin(a) * q, 0)) for a in np.linspace(0, TAU, 73)], [.013] * 73, 6)
    T.path([c + Vector((0, 0, -.52)), (c.x, c.y, .05)], [.03, .04], 10); T.done('rings', br); bpy.ops.mesh.primitive_uv_sphere_add(radius=.13, location=c, segments=40, ring_count=24); o = bpy.context.object; o.data.materials.append(br); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); lathe((c.x, c.y, 0), [(0, 0), (.26, 0), (.26, .03), (.05, .09), (0, .09)], dk)
    slab((1.95, 3.1, .80), (1.1, .7, .05), wd, .008, .35); [slab((1.95 + math.cos(.35) * x - math.sin(.35) * y, 3.1 + math.sin(.35) * x + math.cos(.35) * y, .39), (.07, .07, .78), wd, .006, .35) for x in (-.48, .48) for y in (-.28, .28)]
    def chart(a, cv2):
        h, w = a.shape; q = np.random.default_rng(6); cx, cy = w // 2, h // 2; [cv2.circle(a, (cx, cy), R, 40, 3, cv2.LINE_AA) for R in (250, 420, 600, 780)]; pts = [(int(cx + q.normal() * 330), int(cy + q.normal() * 300)) for _ in range(70)]; [cv2.circle(a, p, int(q.integers(5, 15)), 15, -1, cv2.LINE_AA) for p in pts]; [cv2.line(a, pts[i], pts[i + 1], 80, 3, cv2.LINE_AA) for i in range(0, 60) if math.dist(pts[i], pts[i + 1]) < 420]
    parchment('chart', .72, .5, 5, ink(chart), z=.826, rot=.35, curl=.05, at_=(1.92, 3.06)); candle(2.32, 3.36, holder(2.32, 3.36, .825, br, .06), .14, k=9); candle(1.62, 3.22, holder(1.62, 3.22, .825, br, .05), .08, k=7); candle(-2.6, 2.6, 0, .24, .04, k=10); candle(-2.45, 2.42, 0, .14, .04, k=8); candle(2.9, 1.9, 0, .20, .04, k=9); candle(-1.1, 5.2, 0, .2, .04, k=9); candle(1.0, 5.6, 0, .24, .04, k=9); lamp(0, 3, 7.5, 420, (.45, .60, 1), 1.2); lamp(-2.9, 2.2, 1.5, 34, (1, .50, .20), .12); lamp(3.0, 2.6, 1.7, 38, (1, .50, .20), .12); lamp(.2, 6.2, 1.4, 40, (1, .50, .20), .12); lamp(-1.2, .2, 1.0, 12, (1, .52, .22), .3); camera((-.15, -1.30, 1.0), (.10, 3.6, 2.45), 19); render(out, 1350, 900, 40)

if which == 'sunrise':
    s_ = bpy.context.scene; s_.view_settings.exposure = .45; D = dirv(6, 3); S = sun(6, 5, 2.4, (1, .60, .32), 1.5); sky([(0, (.42, .17, .065)), (.07, (.22, .11, .075)), (.22, (.070, .070, .090)), (1, (.016, .028, .060))], ((.030, .028, .040), (.34, .15, .085), .60, 1.1), [(D, (1, .52, .20), 700, 1.8), (D, (.50, .20, .07), 26, .5)])
    wd = wood_mat((.085, .046, .026), (.024, .014, .010), axis=(1, 8, 8)); slab((0, .1, -.035), (2.4, 1.0, .07), wd, .01); st = stone_mat('st', (.13, .115, .10), (.08, .072, .066), (.04, .035, .032), .36); K = Build(); K.box((-1.15, .85, .8), (1.0, .4, 2.2)); K.box((1.15, .85, .8), (1.0, .4, 2.2)); K.box((0, .85, -.12), (1.4, .4, .26)); K.box((0, .85, 1.72), (1.4, .4, .4)); K.done('wall', st)
    lead = material('lead', lambda n: pbr(n, (.030, .024, .020), .5)); pane = material('pane', lambda n: n.add('MixShader', i0=.14, i1=n.add('BsdfTransparent', Color=(.9, .9, .86)), i2=n.add('BsdfGlossy', Roughness=.1)))
    for s in (-1, 1):
        a = s * 1.05; b = Build(); [b.box((x, 0, .76), (.022, .03, 1.5)) for x in (0, .31, .62)]; [b.box((.31, 0, z), (.64, .03, .022)) for z in (.02, .39, .76, 1.13, 1.5)]; o = b.done('case', lead); p = mesh('p', [(0, 0, 0), (.62, 0, 0), (.62, 0, 1.5), (0, 0, 1.5)], [(0, 1, 2, 3)], pane); Mx = Matrix.Translation((s * .64, .72, .01)) @ Matrix.Rotation(-math.pi / 2 - s * .38, 4, 'Z'); o.matrix_world = Mx; p.matrix_world = Mx
    m = material('mist', lambda n: n.add('AddShader', i0=n.add('BsdfDiffuse', Color=(.26, .24, .26)), i1=n.add('BsdfTranslucent', Color=(.18, .12, .10)))); fz = lambda X, Y: -26 + 20 * (fbm(X / 70, Y / 70, 5, 7, .46) * 1.6 + .5 * np.abs(fbm(X / 26 + 4, Y / 26, 9, 6, .5) - .5) * 2 - 1.1); terrain('clouds', -500, 500, 14, 1300, 520, 460, fz, m, 2.2); terrain('mt', -900, 900, 900, 1500, 400, 140, lambda x, y: -120 + 260 * ridged(x / 360 + 5, y / 360, 21) * np.clip((np.abs(x - 110) - 50) / 420, 0, 1), material('rock', lambda n: n.add('Emission', Color=(.060, .042, .048), Strength=.9)))
    def hand(seed, lines=16):
        def draw(a, cv2):
            h, w = a.shape; q = np.random.default_rng(seed)
            for l in range(lines):
                x = w * .13; y0 = h * (.13 + l * .047); end = w * (.87 if l < lines - 1 else .45)
                while x < end: n = int(q.integers(3, 9)); cv2.polylines(a, [np.array([(x + t * 17 + 6 * math.sin(t * 6.28), y0 + 11 * math.sin(t * 6.28 + 1) * q.uniform(.7, 1.2)) for t in np.arange(0, n, .17)], np.int32)], False, 35, 4, cv2.LINE_AA); x += n * 17 + 34
        return draw
    parchment('a', .30, .40, 3, ink(hand(1), 1500, 2000), rot=-.15, at_=(-.06, -.05)); parchment('b', .28, .38, 9, ink(hand(2), 1500, 2000), z=.008, rot=.28, at_=(.30, .10), curl=.03); parchment('c', .28, .36, 14, ink(hand(5, 12), 1500, 2000), z=.004, rot=.12, at_=(-.44, .12), curl=.03)
    pap = material('sheet', lambda n: n.add('AddShader', i0=n.add('BsdfDiffuse', Color=n.mix(n.math('MULTIPLY', n.ramp(n.add('TexWave', 1, Vector=n.add('TexCoord', 0), Scale=8.0, Distortion=1.2, Detail=5.0, props=dict(bands_direction='Y')), [(.5, 0), (.7, 1)]), .4), (.50, .40, .28), (.12, .08, .05))), i1=n.add('BsdfTranslucent', Color=(.40, .24, .12))))
    for i in range(30):
        t = i / 29; y = .55 + 11 * t ** 2.0; c = Vector((.10 + (.16 + y * .22) * math.sin(i * 2.4) + y * .07, y, .52 + y * .16 + r.uniform(-.12, .30) * (1 + y * .35))); k = r.uniform(-1, 1); Rm = Matrix.Rotation(r.random() * TAU, 3, 'Z') @ Matrix.Rotation(r.uniform(-1.1, 1.1), 3, 'X') @ Matrix.Rotation(r.uniform(-.7, .7), 3, 'Y'); grid('sheet', lambda u, v: tuple(c + Rm @ Vector(((u - .5) * .15, (v - .5) * .21, .05 * k * math.sin(u * 3.1) + .04 * math.sin(v * 4 + i)))), 10, 12, pap)
    candle(.52, .26, holder(.52, .26, 0, brass, .07), .05, k=2.2); candle(-.70, .20, 0, .07, .03, k=2); glass = material('inkpot', lambda n: pbr(n, (.012, .012, .016), .08)); lathe((.20, -.16, 0), [(0, 0), (.03, 0), (.034, .01), (.033, .03), (.016, .042), (.016, .05), (.02, .053), (.013, .053), (.012, .03)], glass)
    z = 0
    for i in range(4): h = r.uniform(.035, .06); slab((.86 + r.uniform(-.02, .02), .12, z + h / 2), (.26, .19, h), leather(), .004, .3 + r.uniform(-.2, .2)); z += h
    lamp(-.6, -1.0, 1.1, 5, (.50, .60, .95), .6); camera((.0, -1.42, .78), (.03, 1.0, .46), 29, 4.5, 1.6); render(out, 1350, 900, 40)
