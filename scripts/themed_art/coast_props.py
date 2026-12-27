"""Pauses of the 'coast' pack: breakfast table, car radio, recording desk, night pool. Plain objects of our own, no brands."""
import sys
_a = sys.argv; which, out = _a[1], _a[2]; sys.argv = [_a[0], 'none', out] + _a[3:]
import re
src = open('coast.py').read(); exec(compile(src[:src.index("if which == 'keys':")].replace("which = sys.argv[1]; out = sys.argv[2]; ", ""), 'coast', 'exec'))
def lathe(c, prof, mat, n=56):
    import bmesh; b = Build(); b.tube((c[0], c[1]), [(q, c[2] + z) for q, z in prof], n); o = b.done('l', mat, True); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return o
def slab(c, size, mat, bev=.004, rot=(0, 0, 0)):
    b = Build(); b.box((0, 0, 0), size); o = b.done('s', mat); import bmesh; bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); o.location = c; o.rotation_euler = rot; m = o.modifiers.new('b', 'BEVEL'); m.width = bev; m.segments = 4; return o
def bokeh(n, x, y, z, cols, s=.05, k=9):
    for c in cols:
        b = Build()
        for _ in range(n): cx, cy, cz = r.uniform(*x), r.uniform(*y), r.uniform(*z); q = s * r.uniform(.6, 1.4); b.quad([(cx + q * math.cos(t), cy, cz + q * math.sin(t)) for t in np.linspace(0, TAU, 13)[:-1]], [(0, 0)] * 12)
        b.done('bk', glowmat('bk', c, k))
_reset = reset
def reset(**k):   # shared materials live in the scene, so they are made after each reset
    global chrome, black
    _reset(**k); chrome = flat('chrome', (.72, .72, .74), .12, Metallic=1.0); black = flat('blk', (.014, .014, .016), .45)
if which == 'diner':
    reset(dens=0, exposure=.1); S = sun(-38, 17, 4.2, (1, .62, .34), 1.2); sky([(0, (1, .55, .28)), (.2, (.52, .42, .40)), (1, (.10, .22, .36))], None, None, k=.55)
    slab((0, .1, -.02), (1.5, .95, .04), flat('table', (.30, .055, .035), .22), .012); slab((0, -.375, -.02), (1.5, .012, .036), chrome, .003); cer = flat('cer', (.72, .68, .60), .18); cof = flat('cof', (.018, .008, .004), .06)
    lathe((.25, -.03, 0), [(0, .004), (.045, .004), (.075, .012), (.078, .015), (.05, .012), (0, .010)], cer); lathe((.25, -.03, .012), [(0, 0), (.028, 0), (.036, .012), (.040, .05), (.0405, .082), (.037, .082), (.036, .05), (.0, .045)], cer); lathe((.25, -.03, .012 + .070), [(0, 0), (.0368, 0)], cof); tube_path([(.25 + .038 + .028 * math.sin(t), -.03 - .006 * math.sin(t), .053 + .024 * math.cos(t)) for t in np.linspace(.1, 3.04, 14)], .0055, cer)
    lathe((-.12, -.04, 0), [(0, .004), (.09, .004), (.13, .016), (.133, .02), (.088, .012), (0, .010)], cer)
    waf = material('waf', lambda n: pbr(n, n.mix(n.ramp(n.noise(n.add('TexCoord', 3), 30, 6), [(.35, 0), (.65, 1)]), (.50, .24, .07), (.30, .12, .03)), .55, n.bump(n.noise(n.add('TexCoord', 3), 80, 5), .3, .002)))
    for k, (dx, dy, a) in enumerate([(0, 0, .1), (.008, .006, .5), (-.006, .004, .9)]):
        z = .016 + k * .017; c, s = math.cos(a), math.sin(a); slab((-.12 + dx, -.04 + dy, z), (.135, .135, .008), waf, .003, (0, 0, a))
        for i in range(7):
            u = -.0615 + i * .0205; slab((-.12 + dx + c * u, -.04 + dy + s * u, z + .006), (.006, .135, .008), waf, .002, (0, 0, a)); slab((-.12 + dx - s * u, -.04 + dy + c * u, z + .006), (.135, .006, .008), waf, .002, (0, 0, a))
    syr = material('syr', lambda n: n.add('BsdfPrincipled', Base_Color=(.20, .045, .006), Roughness=.05, Coat_Weight=1.0)); V = []; F = []; n = 60
    for k, (q, h) in enumerate([(0, .0085), (.6, .008), (.92, .005), (1, 0)]):
        for i in range(n): a = TAU * i / n; w = .046 * (1 + .28 * math.sin(a * 3 + 1) + .14 * math.sin(a * 5)); V.append((-.12 + q * w * math.cos(a), -.04 + q * w * math.sin(a), .060 + h))
    for k in range(3):
        for i in range(n): F.append((k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i))
    mesh('syrup', V, F, syr, smooth=True); slab((-.115, -.035, .075), (.032, .030, .014), flat('butter', (.80, .58, .20), .3, Subsurface_Weight=.3, Subsurface_Radius=(.01, .008, .004)), .004, (.05, .04, .4))
    lathe((.05, .22, 0), [(0, 0), (.028, 0), (.03, .01), (.03, .10), (.016, .135), (.008, .165), (0, .166)], flat('red', (.45, .02, .012), .25)); lathe((-.03, .235, 0), [(0, 0), (.028, 0), (.03, .01), (.03, .10), (.016, .135), (.008, .165), (0, .166)], flat('yel', (.62, .33, .03), .25)); slab((.15, .22, .055), (.09, .065, .11), chrome, .008); slab((.15, .22, .056), (.075, .069, .09), cer, .002)
    for x in (-.70, .70): slab((x, .60, .25), (.05, .05, 1.2), chrome, .004)
    slab((0, .60, .03), (1.5, .06, .04), chrome, .006); text('OPEN', (-.27, .64, .37), .15, glowmat('open', (1, .15, .05), 3), rot=(1.5708, 0, 0), ext=.004); text('CAFE', (.33, .64, .33), .10, glowmat('cafe', (.04, .7, .62), 2.4), rot=(1.5708, 0, 0), ext=.004)
    plane(-1.1, wet('lot', (.05, .048, .045)), 300); PM = palms(); [put(r.choice(PM), x, y, -1.1, s, r=r, tilt=.05) for x, y, s in [(-5, 16, .8), (3.5, 18, .9), (-1, 24, 1), (8, 22, 1), (-10, 24, 1)]]; car(1.6, 9, 2.8, (.05, .22, .24), z=-1.1, on=False); car(-3.8, 11, .2, (.42, .20, .05), z=-1.1, on=False); lamp(.1, -.7, 1.3, 9, (1, .8, .6), .35)
    camera((.10, -.72, .36), (.03, .06, .05), 40, 3.2, .74)
if which == 'radio':
    reset(dens=0, exposure=.25); sky([(0, (.05, .035, .05)), (.2, (.012, .018, .035)), (1, (.004, .008, .018))], k=.8); lea = material('lea', lambda n: pbr(n, (.030, .026, .026), .5, n.bump(n.add('TexVoronoi', 0, Vector=n.add('TexCoord', 3), Scale=170.0), .25, .002))); wood = material('wd', lambda n: pbr(n, n.mix(n.ramp(n.noise(n.scale(n.add('TexCoord', 3), (1.2, 16, 16)), 2.2, 9, .6, 1.2), [(.35, 0), (.65, 1)]), (.16, .06, .022), (.045, .016, .008)), .22))
    slab((0, .10, .02), (2.2, .24, .34), lea, .03); slab((0, .20, .245), (2.3, .55, .12), lea, .05); slab((0, -.022, .02), (.62, .012, .20), wood, .006); slab((0, -.030, .035), (.40, .012, .105), black, .006); slab((0, -.034, .035), (.408, .006, .113), chrome, .003); slab((0, -.038, .035), (.392, .008, .097), black, .003)
    slab((0, -.043, .056), (.225, .003, .036), glowmat('dial', (.02, .20, .17), .55), .001); am = glowmat('amb', (1, .48, .10), 3)
    for i in range(27): x = -.10 + i * .2 / 26; slab((x, -.0452, .062 + (.002 if i % 5 == 0 else 0)), (.0012, .001, .013 if i % 5 == 0 else .008), am, .0001)
    for i, s in enumerate(['88', '92', '96', '100', '104', '108']): text(s, (-.092 + i * .0368, -.0455, .047), .0115, am, ext=.0002)
    slab((.031, -.0465, .056), (.0022, .001, .034), glowmat('needle', (1, .05, .02), 6), .0002)
    for x in (-.155, .155):
        bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=.0265, depth=.034, location=(x, -.058, .040), rotation=(1.5708, 0, 0)); o = bpy.context.object; o.data.materials.append(chrome); m = o.modifiers.new('b', 'BEVEL'); m.width = .003; m.segments = 4; bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=.021, depth=.036, location=(x, -.0595, .040), rotation=(1.5708, 0, 0)); bpy.context.object.data.materials.append(black); slab((x, -.0785, .054), (.002, .002, .010), am, .0004)
    for i in range(5): slab((-.084 + i * .042, -.050, .012), (.036, .020, .020), chrome if i != 2 else flat('pressed', (.5, .5, .52), .3, Metallic=1.0), .003)
    for sg in (-1, 1):
        for k in range(6): slab((sg * .56, -.030, -.03 + k * .021), (.24, .02, .006), black, .002, (.5, 0, 0))
        slab((sg * .56, -.022, .022), (.265, .01, .145), chrome, .004)
    bokeh(46, (-6, 6), (8, 15), (.0, 2.3), [(1, .45, .12), (1, .12, .05), (.08, .65, .7), (1, .75, .45)], .075, 5); lamp(.5, -.55, .55, 6, (1, .55, .28), .12); lamp(-.7, -.5, .45, 5, (.12, .65, .75), .15); lamp(0, .8, .9, 5, (1, .45, .2), .4)
    camera((.07, -.66, .34), (.0, .05, .16), 34, 2.4, .74)
if which == 'studio':
    reset(dens=0, exposure=.15); sky([(0, (.012, .014, .022)), (1, (.012, .014, .022))]); body = flat('body', (.045, .047, .052), .4); T = math.radians(9); pt = lambda x, y, h=0: (x, y * math.cos(T) - h * math.sin(T), y * math.sin(T) + h * math.cos(T)); slab(pt(0, .25, -.02), (1.7, .95, .04), body, .006, (T, 0, 0)); slot = flat('slot', (.004, .004, .005), .8); wood = material('wd', lambda n: pbr(n, n.mix(n.noise(n.scale(n.add('TexCoord', 3), (1, 12, 12)), 2.5, 8), (.20, .085, .03), (.05, .02, .01)), .35))
    for sg in (-1, 1): slab(pt(sg * .87, .25, .0), (.035, .98, .09), wood, .006, (T, 0, 0))
    caps = [flat('cw', (.60, .57, .50), .35), flat('cr', (.42, .05, .025), .35), flat('ct', (.03, .26, .26), .35), flat('cy', (.58, .30, .04), .35)]; led = [glowmat('lg', (.08, 1, .35), 3.2), glowmat('ly', (1, .55, .06), 4), glowmat('lr', (1, .05, .02), 5)]; off = flat('loff', (.02, .022, .02), .4)
    for i in range(24):
        x = -.80 + i * .0695; slab(pt(x, .03, .001), (.004, .22, .002), slot, .0005, (T, 0, 0)); f = -.05 + .17 * (.5 + .42 * math.sin(i * .9 + 1) * r.uniform(.6, 1)); c = caps[0 if i % 8 < 4 else 1 + (i // 8) % 3]; slab(pt(x, f, .012), (.017, .034, .014), c, .003, (T, 0, 0)); slab(pt(x, f, .0195), (.017, .002, .0012), slot, .0002, (T, 0, 0))
        for k in range(9): slab(pt(x + .020, -.06 + k * .0225, .0012), (.007 if k % 4 else .011, .0010, .0006), caps[0], .0001, (T, 0, 0))
        lv = int(r.triangular(3, 12, 8))
        for k in range(12): slab(pt(x, .185 + k * .0095, .002), (.013, .0062, .003), (led[0 if k < 8 else 1 if k < 10 else 2] if k < lv else off), .0008, (T, 0, 0))
        for k in range(5):
            y = .335 + k * .068; a = r.uniform(-2.2, 2.2); o = lathe((0, 0, 0), [(.0145, 0), (.0135, .014), (.0125, .017), (0, .0175)], caps[(k + i // 8) % 4] if k % 2 else body, 28); o.location = pt(x, y, .001); o.rotation_euler = (T, 0, 0); q = pt(x + .008 * math.sin(a), y + .008 * math.cos(a), .0192); slab(q, (.0018, .009, .001), caps[0], .0003, (T, 0, -a))
    for sg in (-1, 1):
        slab((sg * .62, .98, .42), (.36, .30, .50), wood, .012, (0, 0, -sg * .25)); 
        for zc, q in ((.34, .115), (.56, .042)):
            c = Vector((sg * .62, .98, zc)) + Matrix.Rotation(-sg * .25, 3, 'Z') @ Vector((0, -.153, 0))
            for rad, m, d in ((q * 1.12, chrome, .010), (q, black, .014), (q * .36, body, .024)): bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=rad, depth=d, location=c, rotation=(1.5708, 0, -sg * .25)); bpy.context.object.data.materials.append(m)
    mx, my, mz = .17, .30, .40; mesh_ = material('grille', lambda n: pbr(n, (.42, .42, .43), .3, n.bump(n.add('TexVoronoi', 0, Vector=n.add('TexCoord', 3), Scale=420.0), .9, .002), Metallic=1.0)); lathe((mx, my, mz - .13), [(0, 0), (.022, 0), (.024, .004), (.024, .075), (.0275, .08), (.0275, .088)], body); lathe((mx, my, mz - .13), [(.0275, .088), (.030, .10), (.030, .15), (.024, .168), (.012, .177), (0, .179)], mesh_); lathe((mx, my, mz - .13), [(.0305, .088), (.0315, .092), (.0305, .097)], chrome); tube_path([(mx, my, mz - .13), (mx + .02, my + .02, mz - .22), (mx + .20, my + .22, mz - .15), (mx + .45, my + .5, mz - .28)], .008, body)
    ring = [(mx + .062 * math.cos(t), my, mz - .015 + .062 * math.sin(t)) for t in np.linspace(0, TAU, 40)]; tube_path(ring, .003, chrome)
    slab((0, 1.75, .9), (5, .1, 3), flat('wall', (.045, .03, .028), .9), .01); [slab((-1.6 + i * .4, 1.67, .9), (.2, .08, 1.7), flat('foam', (.03, .075, .08), .95), .03) for i in range(9)]; [tube_path([(x, 1.55, .1), (x, 1.55, .9), (x, 1.55, 1.7)], .012, glowmat('t', c, 5)) for x, c in ((-.98, (1, .30, .06)), (.98, (.05, .7, .66)))]; lamp(-1, 1.2, .9, 45, (1, .34, .08), .3); lamp(1, 1.2, .9, 45, (.06, .7, .7), .3); lamp(-.5, -.3, 1.0, 24, (1, .72, .48), .18); lamp(.8, .1, .8, 11, (.2, .7, .9), .2)
    camera((-.16, -.55, .47), (.05, .36, .17), 34, 2.2, .98)
if which == 'pool':
    reset(fog=(.05, .06, .09), dens=.004, exposure=.3); sky([(0, (.30, .13, .09)), (.12, (.09, .08, .12)), (.4, (.018, .032, .065)), (1, (.006, .012, .030))], ((.012, .018, .03), (.17, .10, .10), .5, .9), None, k=.6)
    tile = material('tile', lambda n: pbr(n, n.mix(n.math('MULTIPLY', n.noise(n.pos(), 3, 4), .6), (.30, .27, .24), (.16, .14, .13)), .5, n.bump(n.noise(n.pos(), 20, 4), .15, .02)))
    X0, X1, Y0, Y1 = -3.6, 4.4, 1.6, 12.5; [slab(c, s, tile, .05) for c, s in [((-13.6, 8, -.6), (20, 40, 1.2)), ((14.4, 8, -.6), (20, 40, 1.2)), ((.4, -4.2, -.6), (8, 11.6, 1.2)), ((.4, 20.5, -.6), (8, 16, 1.2))]]
    def caust(n):
        p = n.pos(); w = n.n.new('ShaderNodeVectorMath'); w.operation = 'ADD'; n.l.new(p, w.inputs[0]); n.l.new(n.scale(n.add('TexNoise', 1, Vector=p, Scale=.9, Detail=2.0), (1.1, 1.1, 0)), w.inputs[1]); v = n.n.new('ShaderNodeTexVoronoi'); v.feature = 'SMOOTH_F1'; n.l.new(w.outputs[0], v.inputs['Vector']); v.inputs['Scale'].default_value = 1.5; e = n.math('POWER', v.outputs[0], 2.6); y = n.sep(p)[1]; fade = n.ramp(n.math('DIVIDE', y, 13), [(.1, .75), (.7, 1), (1, .8)]); return n.add('Emission', Color=n.mix(n.math('MULTIPLY', e, 1.5, True), (.004, .13, .16), (.22, .85, .80)), Strength=n.math('MULTIPLY', fade, 1.0))
    mesh('floor', [(X0, Y0, -1.3), (X1, Y0, -1.3), (X1, Y1, -1.3), (X0, Y1, -1.3)], [(0, 1, 2, 3)], material('ca', caust, fog=False)); mesh('fw', [(X0, Y1, -1.3), (X1, Y1, -1.3), (X1, Y1, 0), (X0, Y1, 0)], [(0, 1, 2, 3)], glowmat('fw', (.01, .30, .32), .8))
    wat = material('wat', lambda n: (lambda b: n.add('MixShader', i0=n.add('Fresnel', IOR=1.33, Normal=b), i1=n.add('BsdfTransparent', Color=(.82, .97, .97)), i2=n.add('BsdfGlossy', Roughness=.02, Normal=b)))(n.bump(n.noise(n.scale(n.pos(), (1, 1.5, 1)), 1.5, 4, .5, .5), .22, .12)), fog=False); mesh('wat', [(X0, Y0, -.13), (X1, Y0, -.13), (X1, Y1, -.13), (X0, Y1, -.13)], [(0, 1, 2, 3)], wat)
    red = material('ring', lambda n: n.add('BsdfPrincipled', Base_Color=n.mix(n.ramp(n.math('SINE', n.math('MULTIPLY', n.add('TexGradient', 1, Vector=n.add('TexCoord', 3), props=dict(gradient_type='RADIAL')), TAU * 8)), [(.0, 0), (.02, 1)]), (.80, .20, .06), (.82, .74, .62)), Roughness=.25)); bpy.ops.mesh.primitive_torus_add(major_radius=.52, minor_radius=.17, major_segments=72, minor_segments=24, location=(.55, 4.7, -.08), rotation=(.05, .04, .3)); o = bpy.context.object; o.data.materials.append(red); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
    for y in (3.8, 6.8, 9.8): lamp(X0 + .4, y, -.6, 60, (.12, .85, .85), .3); lamp(X1 - .4, y, .5, 26, (.12, .8, .82), .5)
    wal = plaster('mw', (.34, .19, .14)); box((0, 22, 3), (40, 5, 6), wal); [box((x, 19.4, z), (1.6, .1, 1.3), glowmat('w', (1, .42, .11), .8)) for x in range(-15, 16, 5) for z in (1.5, 4.5) if r.random() < .55]; [(box((x + 1.7, 19.4, z + 1.0), (.18, .18, .2), glowmat('l', (1, .55, .2), 7)), lamp(x + 1.7, 19.0, z + 1.0, 22, (1, .5, .18), .1)) for x in range(-15, 16, 5) for z in (1.4, 4.4)]
    PM = palms(); [put(r.choice(PM), x, y, 0, s, r=r, tilt=.05) for x, y, s in [(-6.4, 11, .8), (6.4, 13, .9), (-9, 16, .95), (9.5, 17, 1.0), (1, 27, 1.2), (-5, 28, 1.2)]]; W = flat('chair', (.62, .58, .52), .5)
    for x, y, a in [(-5.0, 4.6, .15), (-5.2, 7.4, .1), (5.9, 6.0, 3.0)]:
        R = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(a, 4, 'Z')
        for k in range(8): p = R @ Vector((-.6 + k * .17, 0, .36)); box(tuple(p), (.13, .62, .04), W, a)
        for k in range(5): p = R @ Vector((-.75 - k * .10, 0, .42 + k * .13)); box(tuple(p), (.05, .62, .11), W, a)
        for u in (-.55, .55):
            for v in (-.28, .28): p = R @ Vector((u, v, .18)); box(tuple(p), (.05, .05, .36), W, a)
    text('POOL', (4.6, 19.0, 5.2), 1.5, glowmat('pn', (1, .16, .06), 3.4), ext=.03); box((4.6, 19.2, 4.3), (4.4, .1, .08), glowmat('pl', (.05, .75, .65), 2.6)); lamp(4.6, 17.8, 6.6, 160, (1, .22, .1), .6); camera((-.35, -2.6, 2.1), (.3, 8, .75), 27)
sys.argv = _a; render(out, 1500, 1000, 56)
