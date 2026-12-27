"""Shared pieces for the original 3D scenery of themed tests (Blender/Cycles). Everything is procedural and of our own design."""
import bpy, math, random, sys
import numpy as np
from mathutils import Vector, Matrix
TAU = math.tau

def reset(fog=(.5, .6, .7), dens=.002, fog_top=1e9, exposure=0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = exposure
    s.cycles.max_bounces = 5; s.cycles.diffuse_bounces = 2; s.cycles.glossy_bounces = 3; s.cycles.transparent_max_bounces = 6; s.cycles.sample_clamp_indirect = 4
    s['fog'] = fog; s['dens'] = dens; s['fog_top'] = fog_top
    return s

class N:
    """Tiny node helper."""
    def __init__(s, tree): s.t = tree; s.n = tree.nodes; s.l = tree.links
    def put(s, sock, v):
        if v is None: return
        if isinstance(v, bpy.types.NodeSocket): s.l.new(v, sock)
        else:
            if hasattr(sock.default_value, '__len__') and len(sock.default_value) == 4 and len(v) == 3: v = (*v, 1)
            sock.default_value = v
    def add(s, kind, out=0, props=None, **ins):
        n = s.n.new('ShaderNode' + kind)
        for k, v in (props or {}).items(): setattr(n, k, v)
        for k, v in ins.items():
            key = int(k[1:]) if k[0] == 'i' and k[1:].isdigit() else k.replace('_', ' ')
            s.put(n.inputs[key], v)
        return n.outputs[out]
    def math(s, op, a, b=None, clamp=False):
        n = s.n.new('ShaderNodeMath'); n.operation = op; n.use_clamp = clamp; s.put(n.inputs[0], a)
        if b is not None: s.put(n.inputs[1], b)
        return n.outputs[0]
    def mix(s, f, a, b):
        n = s.n.new('ShaderNodeMix'); n.data_type = 'RGBA'; s.put(n.inputs[0], f); s.put(n.inputs[6], a); s.put(n.inputs[7], b); return n.outputs[2]
    def ramp(s, f, stops, interp='LINEAR'):
        n = s.n.new('ShaderNodeValToRGB'); s.put(n.inputs[0], f); e = n.color_ramp.elements; n.color_ramp.interpolation = interp
        while len(e) < len(stops): e.new(.5)
        for el, (p, c) in zip(e, stops): el.position = p; el.color = (c, c, c, 1) if isinstance(c, (int, float)) else (*c, 1)
        return n.outputs[0]
    def noise(s, vec, scale, detail=8, rough=.55, dist=0): return s.add('TexNoise', Vector=vec, Scale=scale, Detail=detail, Roughness=rough, Distortion=dist)
    def pos(s): return s.add('NewGeometry')
    def scale(s, vec, v):
        n = s.n.new('ShaderNodeVectorMath'); n.operation = 'MULTIPLY'; s.put(n.inputs[0], vec); n.inputs[1].default_value = v; return n.outputs[0]
    def sep(s, vec):
        n = s.n.new('ShaderNodeSeparateXYZ'); s.l.new(vec, n.inputs[0]); return n.outputs
    def bump(s, h, k, dist=1.0): return s.add('Bump', Height=h, Strength=k, Distance=dist)

def material(name, build, fog=True):
    """build(n) returns a shader socket; distance fog is mixed in for camera rays."""
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); n = N(t); sh = build(n)
    sc = bpy.context.scene
    if fog and sc['dens'] > 0:
        d = n.add('CameraData', 1); z = n.sep(n.pos())[2]
        f = n.math('SUBTRACT', 1, n.math('EXPONENT', n.math('MULTIPLY', d, -sc['dens'])))
        if sc['fog_top'] < 1e8: f = n.math('MULTIPLY', f, n.math('EXPONENT', n.math('MULTIPLY', n.math('MAXIMUM', z, 0), -1 / sc['fog_top'])))
        f = n.math('MULTIPLY', f, n.add('LightPath', 0))
        em = n.add('Emission', Color=tuple(sc['fog']), Strength=1.0); sh = n.add('MixShader', i0=f, i1=sh, i2=em)
    o = n.n.new('ShaderNodeOutputMaterial'); n.l.new(sh, o.inputs[0]); return m

def pbr(n, col, rough=.85, normal=None, **k): return n.add('BsdfPrincipled', Base_Color=col, Roughness=rough, Normal=normal, **k)

def glowmat(name, col, k): return material(name, lambda n: n.add('Emission', Color=col, Strength=k), fog=False)

def ground_mat(name, rock_a, rock_b, snow=None, slope=(.62, .8), scale=.08, bump=.9, rough=.9):
    def b(n):
        g = n.pos(); big = n.noise(g, scale, 10, .62); fine = n.noise(g, scale * 9, 8, .65)
        str_ = n.noise(n.scale(g, (1, 1, 4)), scale * 2.4, 9, .65)
        col = n.mix(n.ramp(str_, [(.3, 0), (.7, 1)]), rock_a, rock_b); h = n.math('ADD', n.math('MULTIPLY', str_, 1.0), n.math('MULTIPLY', fine, .35))
        r = rough
        if snow:
            nz = n.sep(n.add('NewGeometry', 1))[2]
            s = n.ramp(n.math('ADD', nz, n.math('MULTIPLY', n.math('SUBTRACT', big, .5), .55)), [(slope[0], 0), (slope[1], 1)])
            col = n.mix(s, col, snow); h = n.math('MULTIPLY', h, n.math('SUBTRACT', 1, n.math('MULTIPLY', s, .86)))
            h = n.math('ADD', h, n.math('MULTIPLY', n.noise(n.scale(g, (1, .35, 1)), scale * 5, 5, .5), n.math('MULTIPLY', s, .18)))
        return pbr(n, col, r, n.bump(h, bump, .35 / scale * .08))
    return material(name, b)

def stone_mat(name, a, b_, mortar, size=1.0, snow=None, wet=.85):
    """Masonry laid out in UV metres."""
    def b(n):
        uv = n.add('UVMap'); wob = n.noise(uv, .9 / size, 3); v = n.n.new('ShaderNodeVectorMath'); v.operation = 'ADD'; n.l.new(uv, v.inputs[0]); n.l.new(n.scale(n.add('TexNoise', 1, Vector=uv, Scale=1.4 / size, Detail=3.0), (.10 * size, .10 * size, 0)), v.inputs[1])
        br = n.n.new('ShaderNodeTexBrick'); n.l.new(v.outputs[0], br.inputs['Vector']); br.offset = .5; br.squash = 1.35; br.squash_frequency = 3
        for k, val in dict(Color1=(*a, 1), Color2=(*b_, 1), Mortar=(*mortar, 1)).items(): br.inputs[k].default_value = val
        br.inputs['Scale'].default_value = 1; br.inputs['Mortar Size'].default_value = .028 * size; br.inputs['Mortar Smooth'].default_value = .6; br.inputs['Brick Width'].default_value = .95 * size; br.inputs['Row Height'].default_value = .42 * size; br.inputs['Bias'].default_value = -.1
        g = n.pos(); stain = n.noise(n.scale(g, (1, 1, .22)), .35 / size, 8, .6); grit = n.noise(g, 5 / size, 6, .7)
        col = n.mix(n.ramp(stain, [(.38, .75), (.62, 0)]), br.outputs[0], tuple(c * .32 for c in a)); col = n.mix(n.math('MULTIPLY', grit, .35), col, mortar)
        h = n.math('SUBTRACT', n.math('MULTIPLY', grit, .5), br.outputs[1])
        if snow:
            nz = n.sep(n.add('NewGeometry', 1))[2]; col = n.mix(n.ramp(n.math('ADD', nz, n.math('MULTIPLY', stain, .3)), [(.45, 0), (.6, 1)]), col, snow)
        return pbr(n, col, wet, n.bump(h, .8, .12 * size))
    return material(name, b)

def mesh(name, verts, faces, mat, uvs=None, smooth=False):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces)
    if uvs is not None:
        l = me.uv_layers.new(name='UVMap'); l.data.foreach_set('uv', np.asarray(uvs, np.float32).ravel())
    if mat: me.materials.append(mat)
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    me.update(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); return o

class Build:
    """Collects geometry with metric UVs into one mesh."""
    def __init__(s): s.v = []; s.f = []; s.uv = []
    def quad(s, p, uv): i = len(s.v); s.v += [tuple(q) for q in p]; s.f.append(tuple(range(i, i + len(p)))); s.uv += uv
    def box(s, c, size, rot=0):
        x, y, z = [d / 2 for d in size]; R = Matrix.Rotation(rot, 3, 'Z'); c = Vector(c)
        P = lambda a, b, d: c + R @ Vector((a * x, b * y, d * z)); z0 = c.z
        for (a, b), (d, e), w in [((-1, -1), (1, -1), x), ((1, -1), (1, 1), y), ((1, 1), (-1, 1), x), ((-1, 1), (-1, -1), y)]:
            s.quad([P(a, b, -1), P(d, e, -1), P(d, e, 1), P(a, b, 1)], [(-w, z0 - z), (w, z0 - z), (w, z0 + z), (-w, z0 + z)])
        for d in (1, -1): s.quad([P(-1, -d, d), P(1, -d, d), P(1, d, d), P(-1, d, d)], [(-x, -y), (x, -y), (x, y), (-x, y)])
    def tube(s, c, prof, n=28, a0=0, a1=TAU):
        """prof: [(radius, z)] revolved."""
        cx, cy = c
        for (r0, z0), (r1, z1) in zip(prof, prof[1:]):
            R = max(r0, r1); L = math.hypot(r1 - r0, z1 - z0); v0 = z0; v1 = z0 + L
            for i in range(n):
                a, b = a0 + (a1 - a0) * i / n, a0 + (a1 - a0) * (i + 1) / n
                s.quad([(cx + r0 * math.cos(a), cy + r0 * math.sin(a), z0), (cx + r0 * math.cos(b), cy + r0 * math.sin(b), z0), (cx + r1 * math.cos(b), cy + r1 * math.sin(b), z1), (cx + r1 * math.cos(a), cy + r1 * math.sin(a), z1)], [(a * R, v0), (b * R, v0), (b * R, v1), (a * R, v1)])
    def done(s, name, mat, smooth=False): return mesh(name, s.v, s.f, mat, s.uv, smooth)

def castle_parts():
    return dict(stone=Build(), roof=Build(), glow=Build())

def tower(K, x, y, z, r, h, roof=0, win=(), n=26):
    s = K['stone']
    s.tube((x, y), [(r * 1.16, z - 8), (r * 1.1, z + h * .06), (r, z + h * .14), (r, z + h * .9), (r * 1.17, z + h * .945), (r * 1.17, z + h)], n)
    s.tube((x, y), [(r * 1.17, z + h), (r * .92, z + h), (r * .92, z + h - 1.0), (0, z + h - 1.0)], n)
    k = max(8, int(r * 1.17 * TAU / 1.5))
    for i in range(k):
        a = TAU * i / k; s.box((x + r * 1.05 * math.cos(a), y + r * 1.05 * math.sin(a), z + h + .5), (.42, r * 1.17 * TAU / k * .55, 1.1), a)
    if roof: K['roof'].tube((x, y), [(r * 1.12, z + h + .35), (r * .55, z + h + .35 + roof * .42), (.03, z + h + .35 + roof)], n)
    for a, f, w in win: window(K, x + (r + .03) * math.cos(a), y + (r + .03) * math.sin(a), z + h * f, a, w)

def window(K, x, y, z, a, w=.5):
    ux, uy = -math.sin(a), math.cos(a); nx, ny = math.cos(a), math.sin(a); H = w * 1.7; pts = [(-w / 2, 0), (w / 2, 0), (w / 2, H)] + [(w / 2 * math.cos(t), H + w / 2 * math.sin(t)) for t in (.5, 1.05, 1.57, 2.1, 2.64)] + [(-w / 2, H)]
    K['glow'].quad([(x + ux * p, y + uy * p, z + q) for p, q in pts], [(0, 0)] * len(pts))
    for sgn in (-1, 1): K['stone'].box((x + ux * sgn * w * .68 + nx * .06, y + uy * sgn * w * .68 + ny * .06, z + H * .55), (.3, w * .3, H * 1.35), a)
    K['stone'].box((x + nx * .1, y + ny * .1, z - .08), (.42, w * 1.7, .16), a); K['stone'].box((x + nx * .08, y + ny * .08, z + H + w * .72), (.36, w * 1.7, .2), a)

def wall(K, a, b, z, h, t=1.6, base=8):
    (x0, y0), (x1, y1) = a, b; L = math.hypot(x1 - x0, y1 - y0); rot = math.atan2(y1 - y0, x1 - x0); cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; s = K['stone']
    s.box((cx, cy, z + h / 2 - base / 2), (L, t, h + base), rot); k = int(L / 1.7)
    for i in range(k):
        u = -L / 2 + (i + .5) * L / k
        for side in (-1, 1): s.box((cx + u * math.cos(rot) - side * (t / 2 - .2) * math.sin(rot), cy + u * math.sin(rot) + side * (t / 2 - .2) * math.cos(rot), z + h + .5), (.95, .4, 1.1), rot)

def hall(K, x, y, z, L, W, h, rh, rot=0, win=0):
    """Gabled hall."""
    K['stone'].box((x, y, z + h / 2 - 3), (L, W, h + 6), rot); R = Matrix.Rotation(rot, 3, 'Z'); P = lambda a, b, c: Vector((x, y, 0)) + R @ Vector((a, b, c)); l, w = L / 2 + .5, W / 2 + .6
    for sg in (-1, 1):
        q = [P(-l, sg * w, z + h - .3), P(l, sg * w, z + h - .3), P(l, 0, z + h + rh), P(-l, 0, z + h + rh)]; K['roof'].quad(q if sg < 0 else q[::-1], [(-l, 0), (l, 0), (l, rh * 1.4), (-l, rh * 1.4)])
        K['stone'].quad([P(sg * L / 2, -W / 2, z + h), P(sg * L / 2, W / 2, z + h), P(sg * L / 2, 0, z + h + rh * .95)], [(-W / 2, h), (W / 2, h), (0, h + rh)])
    for i in range(win):
        u = -L / 2 + (i + .5) * L / win
        for sg in (-1, 1): p = P(u, sg * (W / 2 + .04), 0); window(K, p.x, p.y, z + h * .45, rot + sg * math.pi / 2, .7)

def castle_done(K, stone, roof, glow): return [K['stone'].done('stone', stone), K['roof'].done('roof', roof), K['glow'].done('glow', glow)]

# --- terrain
def _val(seed, n):
    return np.random.default_rng(seed).random((n, n), dtype=np.float32)
def vnoise(x, y, seed):
    T = _val(seed, 256); xi = np.floor(x).astype(int); yi = np.floor(y).astype(int); fx = x - xi; fy = y - yi; fx = fx * fx * fx * (fx * (fx * 6 - 15) + 10); fy = fy * fy * fy * (fy * (fy * 6 - 15) + 10)
    g = lambda a, b: T[(yi + b) & 255, (xi + a) & 255]
    return (g(0, 0) * (1 - fx) + g(1, 0) * fx) * (1 - fy) + (g(0, 1) * (1 - fx) + g(1, 1) * fx) * fy
def fbm(x, y, seed, o=7, g=.5):
    s = 0; a = 1; t = 0
    for i in range(o): s = s + a * vnoise(x * 2 ** i + i * 17.3, y * 2 ** i - i * 9.1, seed + i); t += a; a *= g
    return s / t
def ridged(x, y, seed, o=9, g=.5):
    """Eroded-looking ridges: each octave is damped in valleys."""
    s = 0; a = 1; w = 1; t = 0
    for i in range(o):
        c, d = math.cos(i * .7), math.sin(i * .7); u = (x * c - y * d) * 2 ** i; v = (x * d + y * c) * 2 ** i
        n = 1 - np.abs(vnoise(u + 31 * i, v + 7 * i, seed + i) * 2 - 1); n = n * n * w; w = np.clip(n * 1.9, 0, 1); s = s + a * n; t += a; a *= g
    return s / t
def terrain(name, x0, x1, y0, y1, nx, ny, f, mat, near=1.0):
    """near>1 packs rows closer to y0."""
    x = np.linspace(x0, x1, nx); t = np.linspace(0, 1, ny) ** near; y = y0 + (y1 - y0) * t; X, Y = np.meshgrid(x, y); Z = f(X, Y)
    v = np.stack([X, Y, Z], -1).reshape(-1, 3); i = np.arange((ny - 1) * nx).reshape(ny - 1, nx)[:, :-1].ravel(); q = np.stack([i, i + 1, i + nx + 1, i + nx], 1)
    me = bpy.data.meshes.new(name); me.vertices.add(len(v)); me.vertices.foreach_set('co', v.astype(np.float32).ravel()); me.loops.add(q.size); me.loops.foreach_set('vertex_index', q.ravel().astype(np.int32)); me.polygons.add(len(q)); me.polygons.foreach_set('loop_start', np.arange(0, q.size, 4, dtype=np.int32)); me.polygons.foreach_set('use_smooth', np.ones(len(q), bool)); me.materials.append(mat); me.update(calc_edges=True); me.validate()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); return o
def at(f, x, y): return float(f(np.array([[x]], float), np.array([[y]], float))[0, 0])

# --- conifers: whorls of drooping, feathered boughs
def pine_mesh(seed, mat_leaf, mat_wood):
    r = random.Random(seed); v = []; f = []; mi = []
    def tri(a, b, c): i = len(v); v.extend([a, b, c]); f.append((i, i + 1, i + 2)); mi.append(0)
    for i in range(5): a, b = TAU * i / 5, TAU * (i + 1) / 5; j = len(v); v.extend([(.018 * math.cos(a), .018 * math.sin(a), 0), (.018 * math.cos(b), .018 * math.sin(b), 0), (0, 0, .97)]); f.append((j, j + 1, j + 2)); mi.append(1)
    z = .1
    while z < .985:
        t = (z - .1) / .885; L = .205 * (1 - t) ** .82 * r.uniform(.82, 1.12) + .008; k = max(5, int(13 * (1 - t) + 5)); ph = r.random() * TAU
        for i in range(k):
            a = ph + TAU * i / k + r.uniform(-.2, .2); l = L * r.uniform(.68, 1.15); dr = l * r.uniform(.28, .55); dx, dy = math.cos(a), math.sin(a); m = 6
            for q in range(m):
                u0, u1 = q / m, (q + 1) / m; P = lambda u: (dx * l * u, dy * l * u, z - dr * u * u + .02 * u); p0, p1 = P(u0), P(u1); w = l * .30 * (1 - u0 * .75)
                for sg in (-1, 1):
                    px, py = -dy * sg, dx * sg; tip = (p1[0] + px * w + dx * w * .35, p1[1] + py * w + dy * w * .35, p1[2] - w * r.uniform(.25, .7)); tri(p0, p1, tip); tri(p0, ((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, p0[2] - .004), (p0[0] + px * w * .7 + dx * w * .2, p0[1] + py * w * .7 + dy * w * .2, p0[2] - w * r.uniform(.3, .8)))
        z += .026 + .012 * (1 - t)
    me = bpy.data.meshes.new('pine'); me.from_pydata(v, [], f); me.materials.append(mat_leaf); me.materials.append(mat_wood); me.polygons.foreach_set('material_index', mi); me.update(); return me
def pine_mats(green=(.018, .035, .026), snow=(.75, .82, .92), amount=.5):
    def leaf(n):
        g = n.pos(); nz = n.math('ABSOLUTE', n.sep(n.add('NewGeometry', 1))[2]); k = n.noise(g, 1.3, 4); s = n.ramp(n.math('ADD', n.math('MULTIPLY', nz, .55), k), [(1.02 - amount * .5, 0), (1.2 - amount * .5, 1)]); return pbr(n, n.mix(s, green, snow), .8)
    return material('leaf', leaf), material('wood', lambda n: pbr(n, (.03, .022, .018), .9))
def put(me, x, y, z, s, rot=None, r=random, tilt=0):
    o = bpy.data.objects.new('i', me); o.location = (x, y, z); o.scale = (s, s, s) if not hasattr(s, '__len__') else s; o.rotation_euler = (r.uniform(-tilt, tilt), r.uniform(-tilt, tilt), r.uniform(0, TAU) if rot is None else rot); bpy.context.collection.objects.link(o); return o

# --- light, sky, camera
def sun(az, el, k, col, size=.6):
    l = bpy.data.lights.new('sun', 'SUN'); l.energy = k; l.color = col; l.angle = math.radians(size); o = bpy.data.objects.new('sun', l); a, e = math.radians(az), math.radians(el)
    d = Vector((math.sin(a) * math.cos(e), math.cos(a) * math.cos(e), math.sin(e))); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); bpy.context.collection.objects.link(o); return d
def lamp(x, y, z, k, col=(1, .5, .18), r=.3):
    l = bpy.data.lights.new('p', 'POINT'); l.energy = k; l.color = col; l.shadow_soft_size = r; o = bpy.data.objects.new('p', l); o.location = (x, y, z); bpy.context.collection.objects.link(o); return o
def sky(stops, clouds=None, glow=None, extra=None, k=1.0):
    """stops along elevation (0 horizon..1 zenith); clouds=(dark, light, cover, scale); glow=(dir, colour, power, strength)."""
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; t = w.node_tree; t.nodes.clear(); n = N(t); d = n.add('TexCoord', 0); z = n.sep(d)[2]
    col = n.ramp(n.math('MAXIMUM', z, 0), stops)
    if glow:
        for g in (glow if isinstance(glow, list) else [glow]):
            v = n.n.new('ShaderNodeVectorMath'); v.operation = 'DOT_PRODUCT'; n.l.new(d, v.inputs[0]); v.inputs[1].default_value = g[0]; f = n.math('MULTIPLY', n.math('POWER', n.math('MAXIMUM', v.outputs[1], 0), g[2]), g[3]); a = n.n.new('ShaderNodeVectorMath'); a.operation = 'SCALE'; a.inputs[0].default_value = g[1]; n.l.new(f, a.inputs['Scale']); b = n.n.new('ShaderNodeVectorMath'); b.operation = 'ADD'; n.l.new(col, b.inputs[0]); n.l.new(a.outputs[0], b.inputs[1]); col = b.outputs[0]
    if extra: col = extra(n, d, col)
    if clouds:
        dark, light, cover, sc = clouds; zz = n.math('ADD', n.math('MAXIMUM', z, 0), .12); dv = n.n.new('ShaderNodeVectorMath'); dv.operation = 'SCALE'; n.l.new(d, dv.inputs[0]); n.l.new(n.math('DIVIDE', 1, zz), dv.inputs['Scale'])
        p = dv.outputs[0]; a = n.noise(p, sc, 12, .58, .35); off = n.n.new('ShaderNodeVectorMath'); off.operation = 'ADD'; n.l.new(p, off.inputs[0]); off.inputs[1].default_value = (.12 / sc, -.2 / sc, 0); b2 = n.noise(off.outputs[0], sc, 12, .58, .35)
        m = n.ramp(a, [(1 - cover - .12, 0), (1 - cover + .16, 1)], 'EASE'); lit = n.math('ADD', n.math('MULTIPLY', n.math('SUBTRACT', a, b2), 4.5), .42, True); col = n.mix(n.math('MULTIPLY', m, .94), col, n.mix(lit, dark, light))
    bg = n.add('Background', Color=col, Strength=k); o = n.n.new('ShaderNodeOutputWorld'); n.l.new(bg, o.inputs[0])
def camera(loc, look, lens=50, fstop=None, focus=None):
    c = bpy.data.cameras.new('c'); c.lens = lens; c.clip_end = 20000; o = bpy.data.objects.new('c', c); o.location = loc; o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o); bpy.context.scene.camera = o
    if fstop: c.dof.use_dof = True; c.dof.aperture_fstop = fstop; c.dof.focus_distance = focus
def render(path, w=1800, h=1200, spp=96):
    if '--draft' in sys.argv: w, h, spp = 900, 600, 20
    s = bpy.context.scene; s.render.resolution_x = w; s.render.resolution_y = h; s.cycles.samples = spp; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .03; s.cycles.use_denoising = True; s.cycles.denoiser = 'OPENIMAGEDENOISE'
    s.render.image_settings.file_format = 'PNG'; s.render.filepath = path; bpy.ops.render.render(write_still=True)
