from lib import *
r = random.Random(6)
reset(fog=(.035, .085, .115), dens=.0011, exposure=.55)
S = sun(-125, 34, .55, (.50, .72, 1), 1.0)
def aurora(n, d, col):
    x, y, z = n.sep(d); out = col
    for amp, off, c, k, sd in [(.30, -.10, (.10, .95, .50), .42, 1.0), (.24, .30, (.08, .60, .80), .28, 5.0), (.2, -.46, (.34, .20, .85), .22, 9.0)]:
        v = n.n.new('ShaderNodeCombineXYZ'); n.l.new(n.math('MULTIPLY', z, 1.6), v.inputs[0]); v.inputs[1].default_value = sd; w = n.math('MULTIPLY', n.math('SUBTRACT', n.noise(v.outputs[0], 1.1, 0), .5), amp * 5); q = n.math('SUBTRACT', n.math('SUBTRACT', x, off), n.math('MULTIPLY', w, n.math('ADD', z, .15)))
        band = n.math('MULTIPLY', n.ramp(n.math('ADD', q, .5), [(.40, 0), (.5, 1), (.80, 0)], 'EASE'), n.ramp(z, [(.06, 0), (.17, 1), (.62, .12)], 'EASE')); u = n.n.new('ShaderNodeCombineXYZ'); n.l.new(n.math('MULTIPLY', q, 30), u.inputs[0]); u.inputs[1].default_value = sd; band = n.math('MULTIPLY', band, n.math('ADD', .35, n.noise(u.outputs[0], 1, 3)))
        s = n.n.new('ShaderNodeVectorMath'); s.operation = 'SCALE'; s.inputs[0].default_value = c; n.l.new(n.math('MULTIPLY', band, k), s.inputs['Scale']); a = n.n.new('ShaderNodeVectorMath'); a.operation = 'ADD'; n.l.new(out, a.inputs[0]); n.l.new(s.outputs[0], a.inputs[1]); out = a.outputs[0]
    st = n.ramp(n.add('TexVoronoi', 0, Vector=d, Scale=190.0), [(.0, 1), (.075, 0)]); g = n.ramp(n.noise(d, 90, 2), [(.5, 0), (.75, 1)]); s = n.n.new('ShaderNodeVectorMath'); s.operation = 'SCALE'; s.inputs[0].default_value = (.8, .9, 1); n.l.new(n.math('MULTIPLY', n.math('MULTIPLY', st, g), 1.6), s.inputs['Scale']); a = n.n.new('ShaderNodeVectorMath'); a.operation = 'ADD'; n.l.new(out, a.inputs[0]); n.l.new(s.outputs[0], a.inputs[1]); return a.outputs[0]
sky([(0, (.030, .075, .10)), (.2, (.012, .032, .058)), (1, (.004, .009, .022))], None, None, aurora)
snow = (.62, .78, .92); ice = ground_mat('ice', (.045, .06, .075), (.02, .026, .034), snow, (.52, .70), .14, 1.0)
def land(x, y):
    L = np.clip((-x - 16 - .05 * y + 12 * np.sin(y / 50)) / 30, 0, 1); R = np.clip((x - 52 - .16 * y + 16 * np.sin(y / 70 + 1)) / 60, 0, 1); c = ridged(x / 85 + 4, y / 85, 21, 9)
    h = np.maximum(L ** .7 * (17 + 30 * c), R ** .8 * (10 + 44 * c)); top = np.exp(-(((x + 52) / 19) ** 2 + ((y - 128) / 19) ** 2)); h = h * (1 - top) + 41 * top; return h - 1.2 + fbm(x / 9, y / 9, 7, 5) * 1.3
terrain('coast', -330, 380, 8, 640, 1100, 1000, land, ice, 1.4)
def mts(x, y): return ridged(x / 520 + 8.3, y / 520 + 2.2, 63, 10, .52) * 330 * np.clip((y - 640) / 400, 0, 1) * (.55 + .45 * np.clip(np.abs(x - 40) / 400, 0, 1)) - 12
terrain('mts', -1300, 1300, 620, 1900, 1200, 700, mts, ground_mat('alp', (.05, .065, .08), (.02, .028, .036), snow, (.48, .68), .02, 1.0))
def floe(n):
    g = n.pos(); w = n.n.new('ShaderNodeVectorMath'); w.operation = 'ADD'; n.l.new(g, w.inputs[0]); n.l.new(n.scale(n.add('TexNoise', 1, Vector=g, Scale=.09, Detail=5.0), (9, 9, 0)), w.inputs[1]); v = n.n.new('ShaderNodeTexVoronoi'); v.feature = 'DISTANCE_TO_EDGE'; n.l.new(w.outputs[0], v.inputs['Vector']); v.inputs['Scale'].default_value = .085; cr = n.ramp(v.outputs[0], [(.012, 0), (.06, 1)]); s = n.ramp(n.noise(g, .05, 8, .6), [(.42, .15), (.6, 1)]); k = n.math('MULTIPLY', cr, s)
    return pbr(n, n.mix(k, (.008, .03, .042), (.50, .68, .80)), n.ramp(k, [(0, .06), (1, .7)]), n.bump(n.math('ADD', k, n.math('MULTIPLY', n.noise(g, .9, 6), .2)), .5, .6))
mesh('bay', [(-900, -20, 0), (900, -20, 0), (900, 900, 0), (-900, 900, 0)], [(0, 1, 2, 3)], material('floe', floe))
K = castle_parts(); A = -math.pi / 2; z = 40
tower(K, -52, 128, z, 4.6, 27, 0, [(A + .5, .7, .7), (A + .2, .45, .7), (A + .75, .3, .7)]); hall(K, -39, 131, z - 1, 13, 7.5, 7, 4.5, .1, 3); wall(K, (-66, 119), (-30, 119), z - 3, 6.5, 1.4, 14); tower(K, -30, 119, z - 5, 2.6, 14, 5, [(A, .6, .5)], 18)
x2, y2 = 150, 330; z2 = at(land, x2, y2) - 1; tower(K, x2, y2, z2, 3.6, 22, 8, [(A - .4, .6, 1.0), (A - .4, .35, 1.0)], 18)
castle_done(K, stone_mat('stone', (.12, .13, .145), (.07, .078, .09), (.035, .04, .05), 1.0, snow), stone_mat('slate', (.04, .045, .055), (.025, .028, .036), (.012, .013, .017), .5, snow), glowmat('win', (1, .36, .07), 3))
def flame(x, y, z, s, k=40):
    for i in range(16):
        a = r.random() * TAU; q = r.random() ** .5 * .9 * s; h = s * (3.2 - 2.0 * q / s) * r.uniform(.7, 1.1); V = []; F = []
        for j in range(9):
            t = j / 8; w = .5 * s * math.sin(min(1, t * 1.25 + .16) * math.pi) ** 1.1 * (1 - t * .55); sw = .25 * s * math.sin(t * 5 + i); V += [(x + q * math.cos(a) * (1 - t * .7) + sw - w / 2, y + q * math.sin(a), z + h * t), (x + q * math.cos(a) * (1 - t * .7) + sw + w / 2, y + q * math.sin(a), z + h * t)]
        for j in range(8): F.append((2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2))
        mesh('fl', V, F, FM, smooth=True)
def fm(n):
    z = n.sep(n.add('TexCoord', 0))[2]; return n.add('MixShader', i0=n.ramp(z, [(.0, .75), (.6, .35), (1, 0)]), i1=n.add('BsdfTransparent'), i2=n.add('Emission', Color=n.ramp(z, [(0, (1, .62, .22)), (.4, (1, .34, .05)), (1, (.9, .12, .01))]), Strength=9.0))
FM = material('flame', fm, fog=False); flame(-52, 126, z + 27.6, 3.0); lamp(-52, 126, z + 31, 90000, (1, .42, .12), 1.6)
coat = material('coat', lambda n: pbr(n, (.018, .016, .018), .9)); fire = glowmat('torch', (1, .5, .15), 60)
for i in range(11):
    t = i / 10; x = 14 - 30 * math.sin(t * 2.2) * .5 + t * 24; y = 62 + t * 120; b = Build(); b.tube((x, y), [(.42, 0), (.30, .9), (.24, 1.4), (.10, 1.52)], 12); b.tube((x, y), [(.02, 1.45), (.15, 1.6), (.15, 1.75), (.02, 1.92)], 12)
    b.done('man', coat, True)
    if i % 2 == 0: b = Build(); b.tube((x + .5, y - .2), [(.02, 2.0), (.13, 2.15), (.02, 2.5)], 8); b.done('t', fire); b = Build(); b.tube((x + .5, y - .2), [(.03, .9), (.03, 2.05)], 6); b.done('stick', coat); lamp(x + .5, y - .4, 2.4, 420, (1, .45, .14), .15)
camera((10, -4, 15), (-10, 150, 38), 34)
render(sys.argv[1], 1650, 1100, 52)
