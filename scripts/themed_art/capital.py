from lib import *
r = random.Random(12)
reset(fog=(.62, .33, .17), dens=.00038, exposure=.1)
S = sun(-17, 9, 3.4, (1, .55, .27), 3)
sky([(0, (.95, .46, .18)), (.08, (.62, .28, .16)), (.3, (.17, .12, .16)), (1, (.035, .04, .08))], ((.10, .055, .06), (.95, .46, .22), .52, .8), [(tuple(S), (1, .58, .24), 40, .8), (tuple(S), (1, .72, .4), 1800, 2.2)], k=.8)
def side(x, y, c, sg):  # headlands on both sides of the bay
    d = np.clip(sg * (x - c), 0, None); return d
def land(x, y):
    n = (fbm(x / 70, y / 70, 8, 6) - .5) * 16
    L = np.clip((-x - 34 - 26 * np.sin(y / 95 + .6) - y * .10) / 95, -.2, 1); R = np.clip((x - 40 - 30 * np.sin(y / 120 + 2.2) - y * .12) / 105, -.2, 1)
    return np.maximum(np.sign(L) * np.abs(L) ** .8 * 74, np.sign(R) * np.abs(R) ** .8 * 86) + n * np.clip(np.maximum(L, R) * 3, 0, 1) - 2.0
rock = ground_mat('cliff', (.20, .13, .09), (.09, .06, .05), None, scale=.12, bump=1)
terrain('land', -420, 420, 20, 900, 800, 800, land, rock, 1.3)
def far(x, y): return ridged(x / 700, y / 700 + 5, 9, 8) * 190 * np.clip((np.abs(x + 60) - 260) / 700, 0, 1) - 4
terrain('far', -2600, 2600, 1500, 3000, 500, 200, far, rock)
def water(n):
    g = n.pos(); a = n.noise(n.scale(g, (.55, 1.5, 1)), .16, 9, .62, .4); b = n.noise(n.scale(g, (.6, 1.3, 1)), 1.4, 4, .6); return pbr(n, (.010, .022, .032), .2, n.bump(n.math('ADD', a, n.math('MULTIPLY', b, .12)), .85, 1.2))
mesh('sea', [(-6000, -200, 0), (6000, -200, 0), (6000, 9000, 0), (-6000, 9000, 0)], [(0, 1, 2, 3)], material('sea', water))
K = castle_parts(); cnt = 0
for i in range(5200):
    y = r.uniform(70, 640); x = r.uniform(-330, 330); z = at(land, x, y)
    if not 1.2 < z < 74 or cnt > 1100: continue
    if y < 120 and abs(x) < 55: continue
    s = r.uniform(.8, 1.35); rot = r.choice([0, math.pi / 2]) + r.uniform(-.2, .2) + (.3 if x < 0 else -.3); hall(K, x, y, z - 1, 9 * s, 6.5 * s, r.uniform(5, 12) * s, 3.2 * s, rot, r.choice([0, 1, 2, 2])); cnt += 1
for x, y, q, h, ro in [(-118, 215, 6, 38, 14), (-168, 260, 8, 50, 0), (-196, 340, 7, 60, 20), (150, 230, 6, 42, 0), (190, 290, 8, 56, 18), (228, 360, 7, 70, 22), (118, 420, 5, 36, 10), (-104, 400, 5, 34, 11), (262, 270, 9, 48, 0), (-250, 280, 9, 54, 16)]:
    z = at(land, x, y) - 2; tower(K, x, y, z, q, h, ro, [(-math.pi / 2 + a, f, .9) for a, f in ((.1, .8), (-.35, .62), (.35, .45), (0, .3))])
for a, b in [((-52, 150), (-118, 215)), ((-118, 215), (-196, 340)), ((62, 160), (150, 230)), ((150, 230), (228, 360))]:
    n = 7
    for i in range(n): p = [a[k] + (b[k] - a[k]) * i / n for k in (0, 1)]; q = [a[k] + (b[k] - a[k]) * (i + 1) / n for k in (0, 1)]; wall(K, p, q, min(at(land, *p), at(land, *q)) - 1, 10, 2.2, 14)
castle_done(K, stone_mat('stone', (.36, .24, .16), (.24, .15, .105), (.13, .085, .065), 1.3), stone_mat('tile', (.22, .075, .04), (.13, .045, .03), (.05, .02, .018), .6), glowmat('win', (1, .42, .1), 3))
wood = material('wood', lambda n: pbr(n, n.mix(n.noise(n.scale(n.pos(), (1, 1, 7)), .8), (.05, .028, .018), (.12, .065, .04)), .7)); sail = material('sail', lambda n: n.add('MixShader', i0=.45, i1=n.add('BsdfDiffuse', Color=(.62, .47, .33)), i2=n.add('BsdfTranslucent', Color=(.75, .45, .24))))
def ship(x, y, s, rot):
    R = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Scale(s, 4); V = []; F = []; ns = 19; m = 7
    for i in range(ns):
        t = i / (ns - 1) * 2 - 1; w = 3.0 * (1 - abs(t) ** 2.6) ** .7 + .04; top = 2.6 + 2.5 * t * t + (.9 if t < -.6 else 0)
        for j in range(m): a = j / (m - 1) * math.pi; V.append(R @ Vector((t * 13, -w * math.cos(a) * (1.0 if j not in (0, m - 1) else 1.06), top - (top + 1.2) * math.sin(a) ** .55)))
    for i in range(ns - 1):
        for j in range(m - 1): k = i * m + j; F.append((k, k + 1, k + m + 1, k + m))
        k = i * m; F.append((k, k + m, k + 2 * m - 1, k + m - 1))
    mesh('hull', V, F, wood)
    for mx, H, W in [(-5.5, 17, 4.6), (1.5, 22, 6.2), (8, 16, 4.4)]:
        b = Build(); b.tube((0, 0), [(.22, 1), (.12, H)], 8); mesh('mast', [R @ (Vector(p) + Vector((mx, 0, 0))) for p in b.v], b.f, wood)
        for z0, z1, w in [(4.6, H * .58, W), (H * .62, H * .93, W * .72)]:
            V = []; F = []; q = 9
            for i in range(q):
                for j in range(q): u = i / (q - 1) * 2 - 1; v = j / (q - 1); V.append(R @ Vector((mx + 1.9 * math.sin(v * math.pi * .92 + .12) * (1 - .45 * u * u) + .3, u * w * (1 - .12 * v), z0 + (z1 - z0) * v + .35 * u * u * (1 - v))))
            for i in range(q - 1):
                for j in range(q - 1): k = i * q + j; F.append((k, k + 1, k + q + 1, k + q))
            mesh('sail', V, F, sail, smooth=True)
        for h in (4.5, H * .6, H * .94): b = Build(); b.box((mx, 0, h), (.2, W * 2.05, .2)); mesh('yard', [R @ Vector(p) for p in b.v], b.f, wood)
ship(12, 190, 1.2, .75); ship(-34, 330, 1.0, 2.0); ship(52, 430, 1.0, .7); ship(4, 620, 1.1, 1.4); ship(-60, 760, 1, 1.9)
# parapet the viewer stands at
P = Build(); P.box((0, 21, 31.4), (120, 1.6, 1.0)); P.box((0, 21, 28.6), (120, 1.1, 5)); P.done('parapet', stone_mat('par', (.22, .15, .11), (.15, .10, .08), (.07, .05, .04), .9))
camera((0, 6, 38), (-4, 330, 30), 34)
render(sys.argv[1], 1650, 1100, 52)
