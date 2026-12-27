from lib import *
r = random.Random(9)
reset(fog=(.10, .045, .028), dens=.0009, exposure=.3)
S = sun(150, 38, .22, (.45, .55, .85), 2)
sky([(0, (.30, .095, .035)), (.09, (.13, .050, .034)), (.3, (.030, .022, .028)), (1, (.008, .008, .014))], ((.006, .006, .009), (.20, .075, .042), .62, .9), ((0, .99, .05), (.55, .16, .04), 7, .5), k=.8)
def hill(x, y): return 20 * np.exp(-(((x) / 66) ** 2 + ((y - 215) / 48) ** 2)) + (fbm(x / 34, y / 34, 5, 6) - .5) * 5 * np.clip(np.hypot(x / 50, (y - 215) / 34), .15, 1) + fbm(x / 2.5, y / 2.5, 6, 4) * .3
terrain('ground', -230, 230, 4, 420, 800, 800, hill, ground_mat('mud', (.055, .04, .03), (.022, .017, .014), None, scale=.3, bump=.8, rough=.75), 1.4)
def mts(x, y): return ridged(x / 520 + 1.2, y / 520 + 7, 31, 9, .5) * 260 * np.clip((y - 430) / 400, 0, 1) - 20
terrain('mts', -1200, 1200, 410, 1500, 700, 400, mts, ground_mat('alp', (.04, .034, .034), (.015, .013, .014), None, scale=.02, bump=1))
K = castle_parts(); A = -math.pi / 2; z = 18; W = lambda *fs: [(A + d, f, w) for d, f, w in fs]
for a, b in [((-46, 200), (-8, 186)), ((8, 186), (44, 196)), ((-46, 200), (-52, 240)), ((44, 196), (54, 238))]: wall(K, a, b, z - 5, 15, 2.2)
for x, y, q, h, ro, w in [(-46, 200, 5.6, 25, 0, W((.2, .7, .7), (-.2, .45, .7))), (44, 196, 5.2, 27, 10, W((-.2, .7, .7), (.2, .5, .7))), (-9, 185, 4.6, 27, 0, W((.2, .72, .6), (.1, .48, .6))), (9, 185, 4.6, 27, 0, W((-.2, .72, .6), (-.1, .48, .6))), (-22, 222, 6, 44, 14, W((.15, .82, .8), (-.2, .64, .8), (.3, .5, .8))), (6, 232, 9, 58, 0, W((.1, .86, 1), (-.3, .72, 1), (.32, .62, 1), (0, .5, 1))), (28, 226, 6.4, 40, 16, W((0, .8, .8), (-.3, .62, .8))), (54, 238, 5, 33, 9, W((-.4, .8, .7)))]: tower(K, x, y, z - 5, q, h, ro, w)
hall(K, -6, 208, z, 34, 14, 15, 9, .05, 5); K['stone'].box((0, 186, z + 11), (14, 4, 9)); K['stone'].box((-4.9, 186, z), (3.4, 4, 16)); K['stone'].box((4.9, 186, z), (3.4, 4, 16))
castle_done(K, stone_mat('stone', (.11, .095, .09), (.065, .056, .055), (.03, .026, .026), 1.15), stone_mat('slate', (.035, .032, .036), (.02, .019, .022), (.01, .009, .01), .55), glowmat('win', (1, .34, .06), 3.2))
lamp(0, 181, z + 6, 5200, (1, .42, .12), .6); lamp(0, 196, z + 4, 6000, (1, .42, .12), .8)
for x, y in [(-30, 192), (-19, 187), (20, 186), (32, 190), (-40, 195)]: lamp(x, y, z + 7, 1100, (1, .42, .12), .3); b = Build(); b.tube((x, y), [(.02, z + 6.3), (.26, z + 6.7), (.02, z + 7.6)], 8); b.done('t', glowmat('tt', (1, .5, .14), 45))
cloth = [material('cl%d' % i, lambda n, c=c: n.add('MixShader', i0=.45, i1=pbr(n, n.mix(n.noise(n.pos(), 2, 6), c, tuple(k * .4 for k in c)), .9), i2=n.add('BsdfTranslucent', Color=tuple(min(1, k * 2.2) for k in c)))) for i, c in enumerate([(.22, .16, .11), (.17, .12, .10), (.20, .08, .05)])]
def tent(x, y, s, k, rot):
    z = at(hill, x, y) - .15; R = Matrix.Rotation(rot, 3, 'Z'); P = lambda a, b, c: Vector((x, y, z)) + R @ Vector((a, b, c)) * s; n = 8; V = []; F = []
    for sg in (-1, 1):
        i0 = len(V)
        for i in range(n + 1):
            for j in range(7): u = i / n * 2 - 1; t = j / 6; sag = .16 * math.sin(t * math.pi) * (1 + .4 * math.cos(u * 6)); V.append(P(u * 1.9, sg * (1.5 * t - sag), 2.1 * (1 - t) - sag * .5 - .10 * (1 - u * u) * (1 - t)))
        for i in range(n):
            for j in range(6): k0 = i0 + i * 7 + j; F.append((k0, k0 + 1, k0 + 8, k0 + 7))
    mesh('tent', V, F, cloth[k], smooth=True); mesh('back', [P(1.85, -1.45, 0), P(1.85, 1.45, 0), P(1.85, 0, 2.05)], [(0, 1, 2)], cloth[k])
    if r.random() < .42: p = P(0, 0, .7); lamp(p.x, p.y, p.z, 42 * s * s, (1, .5, .18), .3)
def fm(n): z = n.sep(n.add('TexCoord', 0))[2]; return n.add('MixShader', i0=n.ramp(z, [(.0, .8), (.6, .35), (1, 0)]), i1=n.add('BsdfTransparent'), i2=n.add('Emission', Color=n.ramp(z, [(0, (1, .6, .2)), (.4, (1, .32, .05)), (1, (.9, .12, .01))]), Strength=11.0))
FM = material('flame', fm, fog=False); log = material('log', lambda n: pbr(n, (.02, .012, .009), .9)); coat = material('coat', lambda n: pbr(n, n.mix(n.noise(n.pos(), 3), (.035, .024, .02), (.012, .010, .011)), .85)); steel = material('steel', lambda n: pbr(n, (.35, .34, .33), .35, Metallic=1.0))
def fire(x, y, s):
    z = at(hill, x, y)
    for i in range(11):
        a = r.random() * TAU; q = r.random() * .3 * s; h = s * r.uniform(.8, 1.7) * (1 - q / s); V = []; F = []; ph = r.random() * 6
        for j in range(8): t = j / 7; w = .32 * s * math.sin(min(1, t * 1.2 + .2) * math.pi) * (1 - .4 * t); c = x + q * math.cos(a) * (1 - t) + .09 * s * math.sin(t * 5 + ph); V += [(c - w / 2, y + q * math.sin(a), z + h * t), (c + w / 2, y + q * math.sin(a), z + h * t)]
        for j in range(7): F.append((2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2))
        mesh('f', V, F, FM)
    for i in range(5): b = Build(); b.box((x, y, z + .1 * s), (1.1 * s, .13 * s, .13 * s), i * .63); b.done('log', log)
    lamp(x, y - .1, z + .8 * s, 330 * s * s, (1, .40, .11), .35 * s)
def man(x, y, s=1, spear=False, sit=False):
    z = at(hill, x, y); k = .62 if sit else 1; b = Build(); b.tube((x, y), [(.38 * s, z), (.30 * s, z + .75 * k * s), (.27 * s, z + 1.28 * k * s), (.10 * s, z + 1.46 * k * s)], 14); h = z + 1.45 * k * s; b.tube((x, y), [(.05 * s, h - .02), (.135 * s, h + .10 * s), (.14 * s, h + .2 * s), (.07 * s, h + .32 * s), (0, h + .34 * s)], 14); b.done('man', coat, True)
    if spear: b = Build(); b.tube((x + .42 * s, y), [(.022 * s, z), (.02 * s, z + 2.5 * s)], 6); b.done('sp', log); b = Build(); b.tube((x + .42 * s, y), [(.015, z + 2.45 * s), (.06 * s, z + 2.6 * s), (0, z + 2.95 * s)], 6); b.done('tip', steel)
used = []
def free(x, y, d): ok = all(math.hypot(x - a, y - b) > d for a, b in used); used.append((x, y)) if ok else None; return ok
for x, y, s in [(-9, 33, 1.0), (10, 41, 1.0), (-22, 56, 1.1), (24, 66, 1.1), (-6, 74, 1.1), (-40, 88, 1.2), (44, 96, 1.2), (12, 104, 1.2), (-18, 118, 1.2), (62, 128, 1.3), (-62, 126, 1.3), (30, 138, 1.3), (-36, 150, 1.3)]:
    used.append((x, y)); fire(x, y, s)
    for i in range(r.randint(3, 5)): a = r.uniform(.2, 5.9); d = r.uniform(1.7, 2.8); man(x + d * math.cos(a), y + d * math.sin(a), 1.05, r.random() < .3, r.random() < .5)
for i in range(700):
    y = r.uniform(30, 165); x = r.uniform(-1, 1) * (y * .62 + 8)
    if abs(x) < 3.6 + y * .012 or not free(x, y, 5.6): continue
    tent(x, y, r.uniform(1.0, 1.35), r.choice([0, 0, 1, 1, 2]), r.uniform(-.5, .5) + (0 if r.random() < .5 else 1.57))
for i in range(16): y = 45 + i * 8; man(r.uniform(-2.2, 2.2), y, 1.05, i % 2 == 0)
camera((0, 6, at(hill, 0, 6) + 7.5), (0, 200, 30), 40)
render(sys.argv[1], 1650, 1100, 52)
