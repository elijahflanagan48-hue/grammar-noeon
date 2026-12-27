from lib import *
r = random.Random(4)
reset(fog=(.56, .37, .22), dens=.0007, exposure=0)
S = sun(17, 9, 4.6, (1, .62, .32), 1.0)
sky([(0, (.78, .50, .28)), (.1, (.52, .36, .25)), (.35, (.16, .20, .24)), (1, (.03, .07, .12))], ((.20, .14, .12), (.95, .62, .36), .40, .55), [(tuple(S), (1, .66, .32), 22, .7), (tuple(S), (1, .85, .6), 1800, 2.6)], k=.8)
def dunes(x, y):
    w = (fbm(x / 190, y / 190, 3, 3) - .5) * 1.5; t = y / 150 + x / 330 + w; f = t - np.floor(t); q = np.clip(f / .74, 0, 1); p = np.clip((1 - f) / .26, 0, 1); ridge = np.minimum(q ** 1.5, p ** .85)
    far_ = np.clip((y - 230) / 200, 0, 1); near = np.exp(-((y - 6) / 34) ** 2) * 7
    return ridge * (5 + 17 * far_) * (.5 + fbm(x / 160 + 9, y / 160, 6, 3)) + (fbm(x / 260, y / 260, 5, 3) - .5) * (10 + 26 * far_) + near + np.clip(np.abs(x) - 90, 0, 200) * .06
def sand(n):
    g = n.pos(); a = n.noise(g, .05, 6); gr = n.noise(g, 9, 4, .7); wv = n.add('TexWave', 1, Vector=g, Scale=.62, Distortion=7.0, Detail=3.0, Detail_Scale=.6, props=dict(bands_direction='Y')); return pbr(n, n.mix(a, (.46, .25, .125), (.62, .38, .20)), .95, n.bump(n.math('ADD', n.math('MULTIPLY', wv, .5), n.math('MULTIPLY', gr, .14)), .38, .3))
sm = material('sand', sand); terrain('dunes', -700, 700, 0, 1500, 900, 1300, dunes, sm, 1.9)
K = castle_parts()
for i in range(120):
    x, y = r.gauss(-95, 60), r.gauss(860, 40); s = r.uniform(.8, 1.7); K['stone'].box((x, y, at(dunes, x, y) + 4 * s), (13 * s, 11 * s, 14 * s), r.uniform(-.2, .2))
for x, h, q in [(-150, 52, 5), (-104, 76, 6), (-60, 60, 5.5), (-20, 44, 5)]:
    z = 0; K['stone'].tube((x, 860), [(q * 1.2, z - 10), (q, z + h * .8), (q * 1.25, z + h * .82), (q * 1.25, z + h * .86), (q * .9, z + h * .88), (q * .8, z + h * .96), (q * .4, z + h * 1.03), (0, z + h * 1.06)], 20)
wall(K, (-210, 818), (30, 812), 0, 17, 4)
castle_done(K, stone_mat('clay', (.42, .25, .15), (.35, .20, .12), (.28, .16, .10), 2.4), sm, glowmat('w', (1, .5, .14), 3))
cloth = [material('cloth%d' % i, lambda n, c=c: n.add('MixShader', i0=.35, i1=pbr(n, n.mix(n.noise(n.pos(), 1.5, 6), c, tuple(k * .5 for k in c)), .9), i2=n.add('BsdfTranslucent', Color=c))) for i, c in enumerate([(.30, .07, .04), (.42, .30, .19), (.16, .10, .09), (.36, .17, .07)])]
def tent(x, y, s, k):
    z = at(dunes, x, y) - .4; V = []; F = []; uv = []; n = 40; prof = [(3.5, 0), (3.3, 1.7), (1.9, 2.9), (.7, 4.3), (.05, 5.3)]
    for i in range(n):
        for a, (q, h) in enumerate(prof): t = TAU * i / n; f = 1 + .045 * math.cos(t * 10) * (a in (1, 2)); V.append((x + q * f * s * math.cos(t), y + q * f * s * math.sin(t), z + (h - .16 * (1 - math.cos(t * 10)) * (a == 1)) * s))
    for i in range(n):
        if i in (28, 29): continue
        for a in range(4): F.append((i * 5 + a, (i + 1) % n * 5 + a, (i + 1) % n * 5 + a + 1, i * 5 + a + 1))
    mesh('tent', V, F, cloth[k], smooth=True); b = Build(); b.tube((x, y), [(.06 * s, z), (.05 * s, z + 6.8 * s)], 6); b.done('pole', cloth[2]); mesh('pen', [(x, y, z + 6.8 * s), (x + 2.2 * s, y + .3, z + 6.4 * s), (x, y, z + 6.0 * s)], [(0, 1, 2)], cloth[k]); lamp(x, y, z + 1.4 * s, 260 * s, r=.5)
for i, (x, y, s) in enumerate([(26, 172, 1.7), (43, 180, 1.35), (15, 192, 1.2), (59, 176, 1.6), (36, 201, 1.5), (74, 190, 1.3), (54, 208, 1.7)]): tent(x, y, s, i % 4)
dark = material('dark', lambda n: pbr(n, (.05, .028, .02), .8)); robe = cloth
def blob(c, rad, mat, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, location=c, rotation=rot); o = bpy.context.object; o.scale = rad; o.data.materials.append(mat); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
def limb(a, b, q0, q1, mat):
    a, b = Vector(a), Vector(b); bpy.ops.mesh.primitive_cone_add(vertices=10, radius1=q0, radius2=q1, depth=(b - a).length, location=(a + b) / 2); o = bpy.context.object; o.rotation_euler = (b - a).to_track_quat('Z', 'Y').to_euler(); o.data.materials.append(mat)
def camel(x, y, s, k):
    z = at(dunes, x, y); P = lambda a, b, c: (x + a * s, y + b * s, z + c * s); blob(P(0, 0, 1.55), (.86 * s, .36 * s, .42 * s), dark); blob(P(-.1, 0, 1.95), (.36 * s, .24 * s, .32 * s), dark)
    limb(P(.72, 0, 1.6), P(1.2, 0, 1.75), .17 * s, .13 * s, dark); limb(P(1.15, 0, 1.7), P(1.42, 0, 2.35), .13 * s, .09 * s, dark); blob(P(1.58, 0, 2.38), (.25 * s, .1 * s, .11 * s), dark, (0, .25, 0)); ph = r.random() * 6
    for a, b, q in ((.6, .2, 0), (.6, -.2, 3), (-.6, .2, 3.6), (-.6, -.2, .7)): d = .28 * math.sin(ph + q); limb(P(a, b, 1.45), P(a + d * .5, b, .8), .13 * s, .075 * s, dark); limb(P(a + d * .5, b, .8), P(a + d, b, 0), .075 * s, .05 * s, dark)
    limb(P(0, 0, 1.9), P(.05, 0, 2.85), .34 * s, .15 * s, robe[k]); blob(P(.06, 0, 2.98), (.15 * s, .15 * s, .18 * s), robe[(k + 1) % 4])
def walker(x, y, s, k):
    z = at(dunes, x, y); limb((x, y, z), (x, y, z + 1.5 * s), .34 * s, .14 * s, robe[k]); blob((x, y, z + 1.65 * s), (.14 * s, .14 * s, .17 * s), robe[(k + 2) % 4])
for i in range(8): camel(-26 + i * 5.6, 92 + i * 4.6 + r.uniform(-.8, .8), 1.25, i % 4)
for i in range(5): walker(-29 + i * 9.5, 89 + i * 7.6, 1.25, i % 4)
zc = at(dunes, 0, 2); camera((0, 0, max(zc, at(dunes, 0, 25), at(dunes, 0, 50)) + 9), (8, 190, at(dunes, 8, 190) + 13), 44)
render(sys.argv[1], 1650, 1100, 52)
