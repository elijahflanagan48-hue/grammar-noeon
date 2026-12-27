"""Comic pages of the 'coast' pack. One drawing per question plus chapter splashes; every set, animal, sign and vehicle is ours."""
import sys, math
name, out = sys.argv[1:3]; sys.argv = ['x', 'none', out]
import comic
from lib import *
base = open('coast.py').read(); props = open('coast_props.py').read(); i0 = base.index("if which == 'keys':")
exec(compile(base[:i0], 'coast', 'exec')); PALMS = palms
exec(compile(props[props.index("def lathe("):props.index("if which == 'diner':")], 'props', 'exec'))
def section(src, key):
    a = src.index(f"if which == '{key}':"); rest = src[a:]; m = [rest.find(x, 5) for x in ("\nif which ==", "\nrender(", "\nsys.argv = _a")]; body = rest[:min(q for q in m if q > 0)]; globals()['which'] = key; exec(compile(body, key, 'exec'), globals())
def cam(loc, look, lens): bpy.data.objects.remove(bpy.context.scene.camera, do_unlink=True) if bpy.context.scene.camera else None; camera(loc, look, lens)
def day(top=(.05, .34, .62), low=(.62, .74, .70), az=-142, el=40, k=4.2, col=(1, .88, .68), clouds=True, dens=0):
    globals()['S'] = None; reset(dens=dens, fog=low, exposure=0); sun(az, el, k, col, .8); sky([(0, low), (.45, top), (1, tuple(q * .6 for q in top))], ((.62, .74, .78), (1, .97, .90), .46, .7) if clouds else None, None, k=.8)
def dusk(): day((.20, .16, .36), (1.0, .46, .16), -65, 12, 3.6, (1, .58, .28))
def night(): reset(dens=0, exposure=.4); sun(-130, 40, .5, (.5, .65, 1), 1); sky([(0, (.10, .16, .30)), (.4, (.03, .06, .17)), (1, (.012, .025, .08))], None, None, k=.9)
def mat(c, rough=.55, **k): return flat('m', c, rough, **k)
def cyl(c, q, d, m, rot=(0, 0, 0), n=40, bev=.0): bpy.ops.mesh.primitive_cylinder_add(vertices=n, radius=q, depth=d, location=c, rotation=rot); o = bpy.context.object; o.data.materials.append(m); return o
def ball(c, s, m, rot=(0, 0, 0)): bpy.ops.mesh.primitive_uv_sphere_add(segments=36, ring_count=20, location=c, rotation=rot); o = bpy.context.object; o.scale = s if hasattr(s, '__len__') else (s,) * 3; o.data.materials.append(m); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return o
def poly(pts, m, th=.0): o = mesh('poly', [tuple(p) for p in pts], [tuple(range(len(pts)))], m); (setattr(o.modifiers.new('s', 'SOLIDIFY'), 'thickness', th) if th else None); return o
def ground(m, z=0, s=200): return mesh('gr', [(-s, -s, z), (s, -s, z), (s, s, z), (-s, s, z)], [(0, 1, 2, 3)], m, [(0, 0), (1, 0), (1, 1), (0, 1)])
def gull(x, y, z, s, f=0, m=None):
    m = m or mat((.80, .80, .76)); d = mat((.05, .06, .09)); ball((x, y, z), (.10 * s, .32 * s, .09 * s), m)
    for sg in (-1, 1): poly([(x, y - .10 * s, z + .03 * s), (x + sg * .45 * s, y - .18 * s, z + (.24 + f) * s), (x + sg * .98 * s, y + .02 * s, z + (.10 + f * .6) * s), (x + sg * .5 * s, y + .06 * s, z + (.20 + f) * s), (x, y + .15 * s, z + .03 * s)], m, .015 * s); poly([(x + sg * .78 * s, y - .08 * s, z + (.165 + f * .8) * s), (x + sg * 1.0 * s, y + .02 * s, z + (.09 + f * .6) * s), (x + sg * .76 * s, y + .045 * s, z + (.165 + f * .8) * s)], d, .03 * s)
def gator(x, y, z, rot=0, s=1.0, legs=True, shades=False, tail=.35, eye=(1, .66, .05)):
    R = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Scale(s, 4); P = lambda *p: tuple(R @ Vector(p)); g = mat((.16, .36, .08), .55); bel = mat((.62, .60, .30), .6); dk = mat((.07, .20, .05), .5); wh = mat((.88, .86, .74), .4)
    st = [(-2.6, .02, .03, .10), (-2.0, .10, .13, .15), (-1.4, .20, .20, .20), (-.8, .34, .27, .26), (0, .46, .32, .32), (.7, .42, .30, .33), (1.05, .30, .24, .36), (1.4, .33, .22, .40), (1.7, .27, .13, .37), (2.1, .19, .08, .33), (2.45, .20, .085, .33), (2.6, .12, .06, .32)]; V = []; F = []; n = 18
    for a, w, h, c in st:
        bend = tail * math.sin((a + .4) * 1.3) if a < -.4 else 0
        for j in range(n): t = TAU * j / n; ct, sn = math.cos(t), math.sin(t); V.append(P(a, bend + w * math.copysign(abs(ct) ** .8, ct), c + h * math.copysign(abs(sn) ** .85, sn)))
    for i in range(len(st) - 1): F += [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for j in range(n)]
    F += [tuple(range(n)), tuple(range((len(st) - 1) * n, len(st) * n))]; o = mesh('gator', V, F, g, smooth=True); q = o.modifiers.new('s', 'SUBSURF'); q.levels = q.render_levels = 2
    for i in range(17):                                                                                           # back plates
        a = -2.3 + i * .2; k = min(range(len(st)), key=lambda j: abs(st[j][0] - a)); top = np.interp(a, [t[0] for t in st], [t[3] + t[2] for t in st]); b = tail * math.sin((a + .4) * 1.3) if a < -.4 else 0
        for sg in ((-1, 1) if a > -1.2 else (0,)): w = .13 * sg; poly([P(a - .09, b + w, top - .05), P(a + .10, b + w, top - .05), P(a - .03, b + w, top + .11)], dk, .05 * s)
    for sg in (-1, 1):
        ball(P(1.36, sg * .19, .64), .105 * s, g); ball(P(1.425, sg * .225, .665), .066 * s, glowmat('eye', eye, 1.1)); ball(P(1.475, sg * .245, .675), (.014 * s, .014 * s, .045 * s), dk); ball(P(2.5, sg * .07, .42), .042 * s, dk)
        for i in range(8): a = 1.62 + i * .115; w = np.interp(a, [t[0] for t in st], [t[1] for t in st]); poly([P(a - .03, sg * w * .99, .335), P(a + .03, sg * w * .99, .335), P(a, sg * w * 1.04, .255)], wh, .02 * s)
        if legs:
            for a in (-.45, .75): ball(P(a, sg * .50, .20), (.15 * s, .13 * s, .17 * s), g); ball(P(a + .13, sg * .66, .07), (.17 * s, .10 * s, .055 * s), g, (0, 0, rot)); [ball(P(a + .30, sg * .66 + d, .05), (.055 * s, .022 * s, .025 * s), dk, (0, 0, rot)) for d in (-.06, 0, .06)]
    if shades:
        bl = mat((.010, .012, .018), .08)
        for sg in (-1, 1): o = slab(P(1.53, sg * .20, .66), (.05 * s, .34 * s, .24 * s), bl, .03 * s, (0, -.2, rot)); tube_path([P(1.5, sg * .33, .72), P(1.3, sg * .36, .70), P(1.1, sg * .30, .62)], .014 * s, bl)
        slab(P(1.54, 0, .71), (.04 * s, .16 * s, .035 * s), bl, .008 * s, (0, 0, rot))
def phone(c, rot, s, scr, tilt=(0, 0)):
    R = Matrix.Translation(c) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Rotation(tilt[0], 4, 'X') @ Matrix.Rotation(tilt[1], 4, 'Y') @ Matrix.Scale(s, 4); e = R.to_euler(); slab(tuple(R @ Vector((0, 0, 0))), (.78 * s, 1.6 * s, .085 * s), mat((.03, .035, .05), .2), .035 * s, e); poly([R @ Vector((a * .36, b * .76, .046)) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], glowmat('scr', scr, .9)); return R, e
def disc(R, x, y, q, c, z=.052, n=36, k=1.0): poly([R @ Vector((x + q * math.cos(t), y + q * math.sin(t), z)) for t in np.linspace(0, TAU, n + 1)[:-1]], glowmat('d', c, k))
def tag(s, R, e, x, y, size, c, z=.055, k=1.0): text(s, tuple(R @ Vector((x, y, z))), size, glowmat('t', c, k), rot=e, ext=.001)
def heart(c, s, m): poly([(c[0] + s * .062 * 16 * math.sin(t) ** 3 / 1.0, c[1], c[2] + s * .062 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))) for t in np.linspace(0, TAU, 41)[:-1]], m, .12 * s)
def sea_plane(c=(.02, .30, .36), z=0): return plane(z, sea_mat(c, .16, .35))
def sunny(k=3.0, el=30, az=-45): [bpy.data.objects.remove(o, do_unlink=True) for o in list(bpy.data.objects) if o.type == 'LIGHT' and o.data.type == 'SUN']; sun(az, el, k, (1, .84, .62), .8)
kw = {}
if name == 'keys' or name in ('q01', 'q03', 'q04'):
    section(base, 'keys'); sunny(4.2, 36, -138); sky([(0, (1, .60, .26)), (.22, (.50, .60, .58)), (.6, (.06, .36, .55)), (1, (.02, .18, .40))], ((.75, .52, .40), (1, .88, .66), .44, .8), None, k=.9)
    if name == 'keys': cam((.9, -3.4, 3.6), (-1.5, 40, 4.3), 32)
    if name == 'q01': tube_path([(1.05, 17.5, 1.1), (2.0, 16.8, 2.3), (3.4, 16.0, 3.05)], .025, mat((.35, .12, .04))); tube_path([(3.4, 16, 3.05), (3.9, 15.7, 1.4), (4.1, 15.6, .05)], .007, mat((.9, .9, .85))); ball((4.1, 15.6, .07), .11, mat((.75, .06, .03))); cyl((.55, 17.2, 1.2), .22, .42, mat((.05, .32, .36))); cam((1.4, 11.4, 2.5), (2.7, 19.5, 1.5), 34)
    if name == 'q03': cyl((-.1, 12.6, 1.32), .33, 1.35, mat((.13, .19, .08)), (1.5708, 0, 1.1)); ball((-.70, 12.30, 1.32), (.10, .33, .33), mat((.10, .15, .06)), (0, 0, .47)); [cyl((-.1 + d * .9, 12.6 + d * .46, 1.32), .337, .06, mat((.40, .30, .12)), (1.5708, 0, 1.1)) for d in (-.35, .35)]; cam((1.0, 8.8, 2.1), (-.9, 21, 2.25), 33)
    if name == 'q04': slab((.45, 18.7, 1.17), (.62, .30, .32), mat((.62, .05, .02), .3), .02, (0, 0, .3)); tube_path([(.2, 18.7, 1.35), (.3, 18.74, 1.48), (.6, 18.83, 1.48), (.70, 18.8, 1.35)], .02, mat((.05, .05, .06))); [ball((2.82 + r.gauss(0, .08), 18.0, 1.45 + k * .30), .15 + k * .07, mat((.40, .40, .42))) for k in range(4)]; cam((-.35, 14.9, 2.7), (2.4, 19.2, 1.45), 36)
if name == 'q02':
    day(clouds=True); box((-2.6, 6, 2), (3.4, .3, 7), plaster('w', (.12, .42, .42))); box((-.9, 5.8, 4.9), (.4, 1.4, .3), mat((.75, .70, .62))); W_ = mat((.78, .76, .70), .35); tube_path([(-.95, 5.7, 3.0), (-.4, 5.5, 3.0), (-.35, 5.4, 3.3)], .07, W_); slab((-.10, 5.2, 3.5), (.55, 1.25, .46), W_, .05, (.22, 0, -.5)); cyl((.24, 4.56, 3.35), .19, .16, mat((.02, .025, .04), .1), (1.5708 + .22, 0, -.5)); ball((.275, 4.49, 3.33), .055, glowmat('rec', (1, .05, .02), 3)); slab((-.10, 5.12, 3.77), (.66, 1.45, .05), W_, .02, (.22, 0, -.5))
    for i, (x, z) in enumerate([(2.6, 4.7), (3.5, 5.2), (4.4, 5.7), (3.6, 4.4), (4.6, 4.2)]): gull(x, 9, z, .8, .04 * (i % 2))
    cam((1.3, -1.2, 2.3), (1.0, 6, 3.7), 38)
if name == 'q05':
    day((.98, .45, .16), (1, .74, .36), -20, 20, 3); lamp(-.6, -1.5, 2.6, 60, (1, .8, .6), .6); wl = mat((.10, .34, .38)); [box(c, s, wl) for c, s in [((-3.2, 2, 2), (2.6, .2, 5)), ((3.2, 2, 2), (2.6, .2, 5)), ((0, 2, 4.2), (4, .2, 1.2)), ((0, 2, -.1), (4, .2, 1.4))]]; W_ = mat((.80, .72, .58)); [box(c, s, W_) for c, s in [((0, 1.95, 2.1), (.1, .14, 3)), ((-1.95, 1.9, 2.1), (.16, .3, 3.1)), ((1.95, 1.9, 2.1), (.16, .3, 3.1)), ((0, 1.9, .6), (4.4, .5, .14)), ((0, 1.9, 3.62), (4.1, .3, .14))]]
    for i in range(6): slab((0, 1.72, 3.5 - i * .11), (3.8, .16, .02), W_, .003, (.6, 0, 0))
    B = mat((.86, .84, .78), .3); T_ = Matrix.Translation((.9, 9, 3.55)) @ Matrix.Rotation(-.22, 4, 'Y'); q = lambda *p: tuple(T_ @ Vector(p)); b = Build(); prof = [(-1.5, .05), (-1.2, .16), (-.3, .27), (.8, .28), (1.3, .20), (1.5, .04)]; V = []; [V.extend([q(a, w * math.cos(t), w * math.sin(t)) for t in np.linspace(0, TAU, 17)[:-1]]) for a, w in prof]; mesh('fus', V, [(i * 16 + j, i * 16 + (j + 1) % 16, (i + 1) * 16 + (j + 1) % 16, (i + 1) * 16 + j) for i in range(5) for j in range(16)], B, smooth=True); O_ = mat((.85, .22, .04))
    poly([q(-.1, -2.1, .28), q(.35, -2.1, .28), q(.55, 2.1, .28), q(-.1, 2.1, .28)], O_, .06); poly([q(-1.45, 0, .1), q(-1.05, 0, .15), q(-1.35, 0, .75), q(-1.6, 0, .75)], O_, .05); poly([q(-1.5, -.7, .1), q(-1.15, -.7, .1), q(-1.1, .7, .1), q(-1.5, .7, .1)], O_, .05); cyl(q(1.55, 0, 0), .55, .02, mat((.6, .6, .6)), (0, 1.5708 - .22, 0)); ball((-1.35, 1.78, .78), (.10, .10, .13), mat((.08, .34, .14))); cyl((-1.35, 1.78, .72), .13, .16, mat((.70, .25, .10))); cam((-.35, -2.8, 1.9), (.10, 5, 2.55), 32)
if name in ('q06', 'q21', 'highway'):
    section(base, 'highway'); [bpy.data.objects.remove(o, do_unlink=True) for o in list(bpy.data.objects) if any(m and m.name.startswith('rain') for m in (getattr(o.data, 'materials', None) or []))]
    if name == 'q06': cam((4.9, 4.6, 1.75), (.9, 22, 1.5), 34)
    if name == 'highway': cam((1.0, -3, 4.6), (4.6, 60, 6.2), 33)
    if name == 'q21':
        D = mat((.075, .055, .055), .5); z0 = 1.35; slab((2.2, -2.35, z0 - .36), (3.4, .9, .5), D, .12); [tube_path([(2.2 + sg * 1.42, -2.2, z0 - .1), (2.2 + sg * 1.12, -1.75, z0 + .95)], .075, D) for sg in (-1, 1)]; slab((2.2, -1.72, z0 + 1.02), (3.1, .4, .14), D, .05); tube_path([(1.75 + .37 * math.cos(t), -2.98 + .10 * math.sin(t), z0 - .06 + .34 * math.sin(t)) for t in np.linspace(0, TAU, 40)], .034, mat((.03, .03, .035), .4)); [tube_path([(1.75, -2.96, z0 - .07), (1.75 + .36 * math.cos(t), -2.98, z0 - .06 + .33 * math.sin(t))], .026, mat((.03, .03, .035), .4)) for t in (.1, 3.04, 4.71)]
        [tube_path([(x, -1.98, z0 - .06), (x + .62, -1.76, z0 + .56)], .017, mat((.02, .02, .02))) for x in (1.25, 2.35)]; slab((2.2, -2.0, z0 + .74), (.42, .05, .13), mat((.03, .03, .035), .1), .03); tube_path([(2.2, -2.0, z0 + .68), (2.2, -1.99, z0 + .5)], .006, D); tr = mat((.05, .36, .12)); [poly([(2.2 - w, -1.99, z0 + .5 - k * .06), (2.2 + w, -1.99, z0 + .5 - k * .06), (2.2, -1.99, z0 + .58 - k * .06)], tr, .012) for k, w in enumerate((.035, .055, .07))]; lamp(2.0, -3.3, z0 + .5, 10, (1, .6, .35), .2); cam((2.0, -3.75, z0 + .17), (2.75, 10, z0 + .5), 27)
if name in ('motel', 'q07'):
    section(base, 'motel')
    if name == 'q07': [bpy.data.objects.remove(o, do_unlink=True) for o in list(bpy.data.objects) if o.type == 'FONT']; cam((9.2, 13.5, 2.0), (.5, 30, 4.0), 26); lamp(6, 14, 8, 1400, (.35, .55, 1), 1)
    else: cam((-.4, -1.0, 1.7), (-3.2, 20, 5.0), 29)
if name == 'q08':
    day((.9, .5, .25), (1, .76, .45), -128, 34, 3.6, clouds=False); slab((0, .3, -.04), (3, 2, .08), mat((.06, .36, .38), .3), .02); C_ = [mat((.84, .80, .70), .25), mat((.84, .26, .06), .25), mat((.86, .58, .10), .25)]; cof = mat((.05, .020, .008), .1)
    for i, (x, y) in enumerate([(-.40, .10), (.06, -.12), (.46, .16)]):
        m = C_[i]; lathe((x, y, 0), [(0, .01), (.12, .01), (.20, .03), (.205, .04), (.13, .03), (0, .028)], C_[0]); lathe((x, y, .03), [(0, 0), (.075, 0), (.10, .035), (.11, .14), (.112, .235), (.102, .235), (.10, .14), (0, .12)], m); lathe((x, y, .03 + .205), [(0, 0), (.1015, 0)], cof); tube_path([(x + .10 + .085 * math.sin(t), y - .02, .15 + .07 * math.cos(t)) for t in np.linspace(.05, 3.09, 16)], .016, m)
    lathe((-.05, .52, 0), [(0, 0), (.13, 0), (.16, .04), (.15, .30), (.12, .42), (.125, .44), (0, .45)], mat((.10, .10, .13), .15)); cam((.05, -1.25, .72), (.03, .1, .19), 42)
if name in ('q09', 'q23'):
    day() if name == 'q09' else dusk(); ground(mat((.36, .33, .30) if name == 'q09' else (.50, .34, .20), .9)); PM = PALMS()
    if name == 'q09':
        car(0, 5.6, -.62 - math.pi / 2 + 1.57 * 0, (.62, .045, .02), on=False); T2 = mat((.92, .86, .20)); slab((-.55, 3.75, 1.62), (1.25, .03, .52), T2, .01, (0, 0, .28)); text('$ 900', (-.55, 3.70, 1.62), .42, mat((.05, .05, .08)), rot=(1.5708, 0, .28), ext=.01)
        for x in np.arange(-9, 10, .62): poly([(x, 12, 5.3 - .5 * math.cos(x * .5)), (x + .5, 12, 5.3 - .5 * math.cos((x + .5) * .5)), (x + .25, 12, 4.7 - .5 * math.cos(x * .5))], mat([(.85, .22, .04), (.05, .45, .45), (.9, .62, .10)][int((x + 9) / .62) % 3]), .02)
        [put(r.choice(PM), x, y, 0, s, r=r) for x, y, s in [(-9, 18, .9), (8, 20, 1)]]; car(6.6, 11, -1.2, (.10, .36, .40), on=False); car(-7.6, 11.5, -1.9, (.80, .62, .14), on=False); cam((-1.6, -1.6, 1.35), (.2, 6, 1.5), 34)
    else:
        car(.3, 6, -2.15, (.03, .42, .40), on=False); [ball((.33 + sg * .27, 5.98, 1.60), (.24, .12, .17), mat((.88, .16, .04), .3), (0, sg * .3, 0)) for sg in (-1, 1)]; ball((.33, 5.98, 1.58), .11, mat((.88, .16, .04), .3)); box((-4.5, 13, 2), (7, 5, 4), plaster('h', (.80, .58, .30))); box((-3, 10.4, 1.3), (1.2, .1, 2.6), mat((.10, .30, .34))); box((-5.6, 10.4, 2.1), (1.6, .1, 1.3), glowmat('w', (1, .62, .2), .9)); box((-4.5, 13, 4.1), (7.8, 5.8, .3), mat((.60, .16, .06))); [put(r.choice(PM), x, y, 0, s, r=r) for x, y, s in [(4.6, 14, .85), (9, 19, 1.0), (1.4, 20, 1.0)]]; cam((-2.2, -.9, 1.5), (-.1, 6, 1.55), 33)
if name in ('q10', 'q25'):
    night() if name == 'q25' else day(clouds=False)
    if name == 'q10':
        sunny(3, 40, -50); slab((0, .3, -.05), (4, 2.4, .1), mat((.10, .42, .44), .3), .02); box((0, 1.6, 1), (5, .1, 3), mat((.84, .76, .60))); [box((x, 1.54, 1), (.02, .02, 3), mat((.55, .48, .38))) for x in np.arange(-2.4, 2.5, .4)]; [box((0, 1.54, z), (5, .02, .02), mat((.55, .48, .38))) for z in np.arange(.1, 2.2, .4)]; tw = mat((.90, .42, .10), .95); [slab((.86, .55, .05 + k * .11), (.80, .55, .10), tw if k % 2 else mat((.92, .84, .68), .95), .045, (0, 0, .15)) for k in range(3)]; ball((.86, .50, .50), (.17, .10, .075), mat((.95, .86, .55), .4)); [ball((.86 + r.gauss(0, .14), .5 + r.gauss(0, .1), .58 + r.random() * .3), r.uniform(.02, .06), mat((.80, .92, .94), .1)) for _ in range(12)]
        R, e = phone((-.38, .10, .10), .28, .62, (.05, .16, .24), (.30, 0)); disc(R, 0, .28, .20, (.95, .60, .14)); tag('?', R, e, 0, .28, .30, (.04, .08, .12), .06); disc(R, -.17, -.45, .105, (.85, .06, .03)); disc(R, .17, -.45, .105, (.08, .65, .22)); tag('CALLING', R, e, 0, -.08, .13, (.95, .95, .9))
        for sg in (-1, 1): [tube_path([(-.38 + sg * (.40 + k * .10) + sg * .03 * math.cos(t * 1.2), .10 + .22 * t * (1 + k * .25), .12 + .10 * t) for t in np.linspace(-1, 1, 9)], .011, mat((.05, .05, .08))) for k in range(2)]
        cam((-.05, -1.7, 1.25), (.12, .35, .22), 40)
    else:
        box((0, 2, 1.5), (7, .1, 5), mat((.07, .13, .24))); box((1.35, 1.93, 1.75), (1.5, .06, 1.7), mat((.02, .05, .13))); ball((1.55, 1.9, 2.05), (.30, .01, .30), glowmat('moon', (1, .90, .55), 1.4)); ball((1.42, 1.885, 2.12), (.27, .01, .27), mat((.02, .05, .13))); [box(c, s, mat((.30, .16, .08))) for c, s in [((1.35, 1.88, .88), (1.7, .16, .1)), ((1.35, 1.88, 2.62), (1.7, .16, .1)), ((.56, 1.88, 1.75), (.1, .16, 1.7)), ((2.14, 1.88, 1.75), (.1, .16, 1.7)), ((1.35, 1.9, 1.75), (.05, .1, 1.7))]]
        slab((0, .8, -.05), (4, 1.6, .1), mat((.34, .15, .06), .4), .03); slab((-.42, .75, .26), (1.15, .45, .50), mat((.07, .07, .09), .3), .08); slab((-.42, .515, .27), (.98, .02, .34), mat((.015, .015, .02), .1), .01); text('00:00', (-.42, .495, .27), .36, glowmat('dg', (1, .20, .04), 2.6), ext=.002); lamp(-.4, .1, .35, 4, (1, .25, .06), .1); R, e = phone((.52, .35, .10), -.35, .46, (.10, .55, .55), (.35, 0)); tag('CALL', R, e, 0, .1, .22, (.98, .98, .9)); disc(R, 0, -.40, .13, (.1, .75, .25)); lamp(.5, -.1, .6, 3, (.2, .8, .8), .1); lamp(-1.8, .2, 1.4, 14, (1, .55, .22), .15); lathe((-1.45, 1.0, 0), [(0, 0), (.16, 0), (.17, .03), (.05, .08), (.04, .5), (0, .5)], mat((.80, .50, .14))); lathe((-1.45, 1.0, .5), [(.34, 0), (.19, .42)], glowmat('sh', (1, .62, .22), 1.1)); cam((.05, -1.9, 1.05), (.10, .9, .58), 38)
if name == 'q11':
    dusk(); sea_plane((.10, .30, .40), -14); 
    for i in range(34): x = r.gauss(6, 34); y = r.uniform(110, 175); h = 20 + 58 * math.exp(-((x - 8) / 26) ** 2) * r.uniform(.6, 1.15); tower_block(x, y, r.uniform(9, 15), 10, h, plaster('t', r.choice([(.12, .30, .38), (.78, .40, .20), (.70, .56, .36), (.20, .22, .36)])), None, .5, 4, 3)
    lights_done((1, .80, .35), (1, .60, .25), 1.2); mk = mat((.70, .66, .58)); slab((0, 3.2, .4), (14, .5, .9), mk, .04); slab((0, 3.2, .92), (14, .7, .14), mat((.86, .80, .66)), .03); M = mat((.05, .40, .42), .3); cyl((-1.05, 2.0, .75), .10, 1.7, mat((.10, .10, .13))); slab((-1.05, 2.0, 1.95), (.62, .55, .60), M, .18); [cyl((-1.05 + sg * .16, 1.72, 2.03), .10, .22, mat((.03, .03, .05)), (1.5708, 0, 0)) for sg in (-1, 1)]; [cyl((-1.05 + sg * .17, 2.45, 2.05), .15, .5, M, (1.5708, 0, 0)) for sg in (-1, 1)]; slab((-1.05, 1.71, 1.80), (.20, .02, .07), mat((.90, .62, .12)), .005); gull(1.6, 6, 3.7, .6); gull(2.8, 7, 4.2, .5, .06); cam((.3, -1.9, 2.0), (.5, 20, 3.6), 30)
if name in ('city', 'q12'):
    section(base, 'city')
    if name == 'q12': [bpy.data.objects.remove(o, do_unlink=True) for o in list(bpy.data.objects) if o.type == 'FONT']; cyl((4.6, 9.0, 1.7), .05, 3.4, mat((.5, .5, .52))); slab((4.6, 8.93, 3.15), (.95, .06, .95), mat((.05, .30, .62)), .04); text('P', (4.6, 8.88, 3.17), .85, mat((.95, .95, .92)), ext=.01); slab((4.6, 8.93, 2.38), (.95, .06, .42), mat((.85, .10, .04)), .03); text('FULL', (4.6, 8.88, 2.38), .33, mat((.95, .95, .92)), ext=.01); lamp(3.6, 6, 4, 260, (1, .8, .6), .4); cam((3.5, 3.6, 2.0), (6.1, 22, 2.5), 30)
    else: cam((.6, -4.5, 3.3), (-2.6, 40, 8.2), 28)
if name == 'q13':
    section(props, 'studio'); slab((-.52, 1.35, 1.0), (.50, .06, .26), mat((.03, .03, .04)), .02); text('REC', (-.52, 1.30, 1.0), .20, glowmat('rec', (1, .10, .03), 4), ext=.004); ball((-.35, .9, .2), .001, black); cam((-.10, -.60, .62), (.04, .40, .33), 34)
if name == 'q14':
    day((.20, .55, .62), (.85, .80, .62), -128, 38, 3.4, clouds=False); ground(mat((.12, .30, .34), .8)); box((0, 5.4, 2), (12, .2, 6), mat((.88, .52, .16))); [box((x, 5.28, 2), (.06, .04, 6), mat((.60, .32, .08))) for x in np.arange(-5, 5.1, 1.0)]; Bk = mat((.05, .055, .075), .35); Rd = mat((.80, .08, .03), .35); cyl((-1.0, 3.3, 1.95), .44, 1.9, Rd); [cyl((-1.0, 3.3, z), .45, .10, Bk) for z in (1.2, 2.7)]; ball((-1, 3.3, 2.9), (.42, .42, .2), Bk); [tube_path([(-1 + dx, 3.3 + dy, 2.95), (-1, 3.3, 4.0), (-1, 3.3, 6)], .025, mat((.6, .6, .62), .2)) for dx, dy in ((-.3, 0), (.3, 0), (0, .3))]
    def bell(x, y, z, L, q, c, a): d = Vector((math.cos(a), math.sin(a), 0)); cyl((x, y, z), .035, L, mat((.7, .7, .72), .2), (1.5708, 0, a + 1.5708)); [cyl(tuple(Vector((x, y, z)) + d * sg * (L / 2 - k * .07)), q * (1 - .18 * k), .065, c if k else Bk, (1.5708, 0, a + 1.5708)) for sg in (-1, 1) for k in (0, 1, 2)]
    bell(.35, 1.7, .22, .75, .22, mat((.05, .50, .50), .3), .4); bell(1.15, 2.3, .22, .75, .22, mat((.92, .62, .10), .3), -.2); slab((1.75, 3.5, .62), (.55, 1.8, .16), Rd, .06, (0, 0, .5)); [box((1.75 + dx, 3.5 + dy, .28), (.09, .09, .56), Bk, .5) for dx, dy in ((.3, -.6), (-.3, .6))]; tw = mat((.92, .90, .82), .95); slab((1.95, 3.15, .73), (.62, .38, .05), tw, .02, (0, 0, .5)); cam((.15, -2.0, 1.35), (.15, 3.4, 1.25), 33)
if name == 'q15':
    day((.02, .20, .26), (.03, .30, .34), clouds=False); R, e = phone((0, 2.2, 1.25), 0, 1.35, (.98, .58, .16), (1.5708 - .12, 0)); e = R.to_euler(); poly([R @ Vector((x, y, .054)) for x, y in ((-.30, .06), (.30, .06), (.30, .66), (-.30, .66))], glowmat('vid', (.05, .30, .40), .9)); poly([R @ Vector((x, y, .060)) for x, y in ((-.10, .22), (.14, .36), (-.10, .50))], glowmat('pl', (.98, .96, .88), 1.0)); [poly([R @ Vector((x, y, .054)) for x, y in ((-.30, q), (w, q), (w, q - .055), (-.30, q - .055))], glowmat('ln', (.55, .16, .05), .8)) for q, w in ((-.04, .24), (-.14, .05))]; ht = glowmat('ht', (.80, .035, .02), .9)
    heart(tuple(R @ Vector((-.16, -.42, .10))), .34, ht); 
    for x, z, s in [(-1.55, 1.9, .62), (1.5, 2.25, .75), (-1.25, .75, .42), (1.35, .85, .5), (-1.95, 1.15, .32), (1.95, 1.5, .36), (-.95, 2.65, .36), (1.0, 2.9, .30)]: heart((x, 2.4 + r.random(), z), s, ht if r.random() < .7 else glowmat('h2', (.98, .55, .08), .9))
    cam((.0, -2.1, 1.45), (0, 2.2, 1.42), 38)
def bog(gold=True): day((.18, .46, .44), (.96, .80, .42), -138, 34, 4.2, (1, .86, .60), clouds=False); sea_plane((.05, .16, .09)); 
def rushes(spots, h=(.6, 1.6)):
    V = []; F = []
    for cx, cy, k, w in spots:
        for _ in range(k): x, y = cx + r.gauss(0, w), cy + r.gauss(0, w * .4); H = r.uniform(*h); a = r.random() * TAU; ln = r.uniform(.05, .45); j = len(V); V += [(x - .035, y, -.1), (x + .035, y, -.1), (x + ln * .4 * math.cos(a) + .02, y, H * .6), (x + ln * math.cos(a), y, H)]; F += [(j, j + 1, j + 2), (j, j + 2, j + 3)]
    mesh('reeds', V, F, material('rd', lambda n: pbr(n, (.16, .34, .06), .7)))
def trees(l):
    b = mat((.24, .17, .12), .9); m = mat((.20, .34, .12), .9)
    for x, y, s in l:
        tube_path([(x, y, -.5), (x + .05, y, .8 * s), (x - .1, y, 3 * s), (x + .1, y, 8 * s)], lambda t: s * (.26 + .75 * math.exp(-t * 14)), b, 14)
        for k in range(7): a = k * 1.7; z = (3.6 + k * .62) * s; L_ = (2.6 - k * .25) * s; e = (x + L_ * math.cos(a), y + .4 * L_ * math.sin(a), z + .3 * s); tube_path([(x, y, z), ((x + e[0]) / 2, y, z + .35 * s), e], .07 * s, b, 6); [poly([(x + (e[0] - x) * t - .10 * s, y - .1, z + .28 * s), (x + (e[0] - x) * t + .10 * s, y - .1, z + .28 * s), (x + (e[0] - x) * t + .02, y - .1, z - r.uniform(.5, 1.6) * s)], m) for t in np.linspace(.25, 1, 6)]
if name == 'q16': bog(); gator(.35, 3.2, -.42, -1.95, 1.25, legs=False); rushes([(-2.6, 3.2, 60, .5), (2.9, 4.4, 60, .6), (-3.6, 7, 80, .9), (4.4, 9, 80, 1)]); trees([(-6, 14, 1), (5.5, 17, 1.1), (0, 26, 1.1)]); [poly([(x + w * math.cos(t), y + .5 * w * math.sin(t), .012) for t in np.linspace(.25, TAU, 24)], mat((.25, .55, .14), .5)) for x, y, w in [(-1.5, 2.2, .28), (1.7, 1.7, .24), (-2.0, 4.6, .36)]]; cam((.15, -2.3, 1.05), (.05, 3, .30), 38)
if name == 'q17':
    day((.10, .42, .52), (.96, .80, .46), -138, 38, 4.2, clouds=True); ground(mat((.22, .40, .12), .95)); mesh('rd', [(-3.2, -8, .01), (3.2, -8, .01), (3.2, 200, .01), (-3.2, 200, .01)], [(0, 1, 2, 3)], mat((.20, .21, .24), .9)); [box((0, y, .02), (.14, 1.6, .01), mat((.95, .70, .12))) for y in range(-2, 90, 4)]; [box((sg * 2.95, 90, .02), (.10, 200, .01), mat((.9, .9, .85))) for sg in (-1, 1)]
    cyl((2.75, 5.6, 1.4), .05, 2.8, mat((.55, .55, .57))); D_ = 1.02; Q = [(2.75, 5.54, 2.55 - D_), (2.75 + D_, 5.54, 2.55), (2.75, 5.54, 2.55 + D_), (2.75 - D_, 5.54, 2.55)]; poly(Q, mat((.98, .70, .06), .5), .05); text('SLOW', (2.75, 5.48, 2.55), .52, mat((.04, .04, .06)), ext=.01)
    for y, k in ((6.2, 1), (10.5, .95), (15.5, .9), (21, .9)): gator(-.9 + (y - 6) * .11, y, .02, .12, .82 * k)
    rushes([(-5, 7, 90, .7), (5.6, 8, 90, .7), (-6, 14, 90, 1), (7, 16, 90, 1)]); trees([(-10, 22, 1), (10, 26, 1.1), (-7, 40, 1.1)]); cam((-.55, -1.4, 1.75), (.55, 9, 1.35), 31)
if name in ('q18', 'swamp'):
    bog()
    if name == 'q18': ball((0, 4.6, -.75), (5.2, 2.2, 1.0), mat((.72, .56, .28), .95)); gator(.1, 4.0, .16, -.45, 1.0, tail=.5); rushes([(-3.6, 5.0, 70, .5), (3.9, 5.6, 70, .5)]); trees([(-7, 17, 1), (6, 19, 1.1), (-1, 28, 1.1)]); ball((2.6, 14, 7.0), (1.5, .05, 1.5), glowmat('sn', (1, .74, .22), 1.2)); cam((1.15, .2, 1.25), (.95, 4, .72), 34)
    else:
        gator(-1.15, 5.2, -.22, -.85, 1.25, legs=False, tail=.5); H_ = mat((.86, .30, .07), .4); R = Matrix.Translation((2.5, 9.4, 0)) @ Matrix.Rotation(-1.95, 4, 'Z'); Q = lambda *p: tuple(R @ Vector(p)); V = [Q(-2.4, -1, -.1), Q(-2.4, 1, -.1), Q(1.7, 1, -.1), Q(2.5, .85, .5), Q(2.5, -.85, .5), Q(1.7, -1, -.1), Q(-2.4, -1.08, .5), Q(-2.4, 1.08, .5), Q(1.7, 1.08, .5), Q(1.7, -1.08, .5)]; mesh('hull', V, [(0, 5, 9, 6), (1, 7, 8, 2), (0, 6, 7, 1), (5, 4, 9), (2, 8, 3), (2, 3, 4, 5), (0, 1, 2, 5)], H_); dk = mat((.05, .055, .075), .4); [tube_path([Q(-1.8, 1.15 * math.cos(t), 1.85 + 1.15 * math.sin(t)) for t in np.linspace(0, TAU, 40)], .05, dk)]; [tube_path([Q(-1.8, 1.15 * math.cos(t), 1.85 + 1.15 * math.sin(t)), Q(-1.85, 0, 1.85), Q(-1.8, -1.15 * math.cos(t), 1.85 - 1.15 * math.sin(t))], .018, dk, 5) for t in np.linspace(0, math.pi, 8)[:-1]]; slab(Q(-.3, 0, .75), (.6, .9, .5), dk, .04, (0, 0, -1.95)); slab(Q(-.58, 0, 1.2), (.12, .9, .7), dk, .04, (0, 0, -1.95))
        rushes([(-4.4, 5, 90, .6), (5.4, 7.5, 90, .7), (-5.6, 10, 100, 1), (7, 13, 100, 1)]); trees([(-6.4, 13, 1.05), (7.4, 16, 1.15), (-1.2, 22, 1.1), (3.4, 30, 1.2), (-10, 24, 1.2)]); ball((1.0, 45, 13), (5, .1, 5), glowmat('sn', (1, .72, .24), 1.2)); cam((0, -2.6, 1.6), (.35, 9, 2.6), 29)
if name == 'q19':
    bog(); gator(-.3, 8.6, -.36, -1.40, 1.6, legs=False, tail=.6); fm = mat((.80, .90, .76), .6); [tube_path([(-.2 + sg * (.35 + k * .17 + .30 * t), 4.9 + k * .5 + 5.6 * t, .02) for t in np.linspace(0, 1, 12)], lambda t: .05 * (1 - t) + .012, fm, 6) for sg in (-1, 1) for k in range(3)]; W_ = mat((.62, .24, .08), .5); V = [(-3.2, -2.6, .2), (3.2, -2.6, .2), (1.1, 1.0, .35), (0, 1.75, .55), (-1.1, 1.0, .35)]; mesh('bow', V, [(0, 1, 2, 3, 4)], W_); tube_path([(-3.2, -2.6, .55), (-1.25, .95, .7), (0, 1.95, .92), (1.25, .95, .7), (3.2, -2.6, .55)], .10, mat((.92, .84, .62), .4)); [box((0, y, .33), (6 - y * -.2, .04, .03), mat((.40, .14, .05))) for y in (-1.2, -.6, 0, .6)]; ball((0, 1.45, .75), .11, mat((.75, .75, .76), .2)); rushes([(-5, 8, 90, .7), (5, 9, 90, .7)]); trees([(-7, 16, 1), (6.4, 18, 1.1), (0, 30, 1.2)]); cam((.15, -3.0, 3.9), (-.05, 6.2, .35), 30)
if name == 'q20':
    day((.62, .20, .14), (1, .62, .20), 0, 10, 3.0, (1, .62, .3), clouds=True); sea_plane((.42, .17, .08)); ball((.9, 90, 9), (12, .1, 12), glowmat('sn', (1, .80, .30), 1.3)); dk = mat((.05, .055, .09))
    for i, (x, y, z, s) in enumerate([(-2.3, 9, 3.4, .85), (-1.2, 11, 4.1, .8), (.2, 10, 3.5, .7), (1.7, 12, 4.4, .8), (2.7, 11, 3.2, .7), (-3.4, 12, 4.6, .7), (.7, 14, 5.4, .8)]): gull(x, y, z, s, [.0, .10, -.12][i % 3], dk)
    rushes([(-3.2, 4, 80, .5), (3.4, 5, 80, .5), (-5, 8, 80, .8)]); trees([(-9, 22, 1.2), (11, 26, 1.3)]); cam((0, -2, 1.5), (.2, 10, 2.9), 32)
if name == 'q22': section(props, 'radio'); lamp(0, -.8, .5, 9, (1, .7, .45), .2); cam((.05, -.60, .25), (.0, .02, .10), 34); nt = mat((.98, .66, .14), .4); [(ball((x, -.10, z), (.016 * s, .008, .012 * s), nt, (0, .4, 0)), tube_path([(x + .014 * s, -.10, z), (x + .014 * s, -.10, z + .035 * s), (x + .014 * s, -.10, z + .07 * s)], .0024 * s, nt), poly([(x + .014 * s, -.10, z + .07 * s), (x + .042 * s, -.10, z + .052 * s), (x + .036 * s, -.10, z + .036 * s), (x + .014 * s, -.10, z + .052 * s)], nt, .003)) for x, z, s in [(-.16, .175, 1.0), (-.045, .225, 1.25), (.09, .18, 1.05), (.19, .235, .9)]]
if name == 'q24':
    night(); ground(wet('w', (.05, .055, .075))); W_ = mat((.86, .82, .72), .4); T_ = mat((.04, .42, .42), .4); O_ = mat((.90, .32, .06), .4); slab((0, 9, 4.6), (10, 6, .55), W_, .08); slab((0, 5.94, 4.6), (10.05, .08, .30), glowmat('st', (.06, .80, .72), 2.2), .01); [cyl((x, 9, 2.2), .22, 4.4, T_) for x in (-3.4, 3.4)]; [slab((x, 9, 4.30), (1.6, .9, .06), glowmat('ll', (1, .92, .72), 3.5), .02) for x in (-2.4, 0, 2.4)]; [lamp(x, 8.2, 4.0, 330, (1, .90, .70), .5) for x in (-2.4, 0, 2.4)]
    for x in (-1.5, 1.3): slab((x, 8, .10), (1.6, 1.1, .2), mat((.6, .58, .54)), .03); slab((x, 8, 1.05), (.85, .55, 1.75), O_, .07); slab((x, 7.71, 1.42), (.62, .03, .42), mat((.03, .05, .08), .1), .01); text('24', (x, 7.68, 1.42), .30, glowmat('n', (1, .80, .25), 2), ext=.002); tube_path([(x + .45, 7.9, 1.4), (x + .75, 7.8, 1.0), (x + .62, 7.75, .45), (x + .46, 7.8, .95)], .035, mat((.03, .03, .04))); slab((x, 8, 2.12), (.95, .6, .32), T_, .06)
    box((0, 15, 1.9), (11, 4, 3.8), mat((.62, .50, .36))); box((0, 12.9, 1.5), (8, .1, 2.2), glowmat('sw', (1, .78, .38), 1.0)); [box((x, 12.8, 1.5), (.12, .1, 2.3), T_) for x in np.arange(-4, 4.1, 1.6)]; slab((5.6, 5.4, 3.7), (1.7, .22, 1.5), O_, .06); cyl((5.6, 5.4, 1.5), .09, 3, W_); text('24H', (5.6, 5.27, 3.9), .66, glowmat('h', (1, .92, .72), 2.2), ext=.01); text('COFFEE', (5.6, 5.27, 3.28), .33, glowmat('h2', (1, .80, .25), 2.2), ext=.01); car(-4.4, 5.2, .35, (.05, .28, .42)); PM = PALMS(); [put(r.choice(PM), x, y, 0, s, r=r) for x, y, s in [(-8, 14, 1), (9, 17, 1.1)]]; cam((.7, -4.6, 1.75), (.75, 9, 2.75), 30)
if name == 'pool': section(props, 'pool'); lamp(0, 3, 6, 500, (.4, .6, 1), 1); cam((-.35, -2.6, 2.3), (.4, 8, 1.1), 27)
big = name in ('keys', 'motel', 'city', 'swamp', 'highway', 'pool'); night_ = name in ('q06', 'q21', 'highway', 'motel', 'q07', 'city', 'q12', 'q13', 'q22', 'q24', 'q25', 'pool')
kw = dict(key=.50 if night_ else .60, black=.085 if night_ else .06, ev=.7 if night_ else .1)
RAIN = name in ('q06', 'q21', 'highway')
comic.comic(out, 1500 if big else 960, 1000 if big else 640, 20, line=1.25 if big else 1.0, dotpx=9 if big else 7, **kw)
if RAIN:                                                                                                       # a few drawn strokes instead of a wall of rain
    import cv2; a = cv2.imread(out); h, w = a.shape[:2]; g = np.random.default_rng(4); lay = np.zeros((h, w), np.uint8); clip = np.full((h, w), 255, np.uint8)
    for _ in range(150 if big else 95):
        x, y = g.uniform(0, w), g.uniform(-40, h); l = g.uniform(.05, .15) * h; cv2.line(lay, (int(x), int(y)), (int(x - l * .22), int(y + l)), 255, 2 if g.random() < .7 else 3, cv2.LINE_AA)
    if name == 'q21': clip[int(h * .55):] = 0; clip[:int(h * .13)] = 0; clip[:, :int(w * .10)] = 0; clip[:, int(w * .93):] = 0
    k = (cv2.min(lay, clip) / 255 * .85)[..., None]; cv2.imwrite(out, (a * (1 - k) + np.array([250, 244, 226]) * k).astype(np.uint8))
