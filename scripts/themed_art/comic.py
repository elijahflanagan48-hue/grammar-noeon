"""Comic pass for our own 3D sets: clean ink from object/normal/depth renders, flat posterised colour, spot blacks and printed dots."""
import bpy, cv2, numpy as np, os, sys, math
def _shot(path, w, h, spp, view, denoise):
    s = bpy.context.scene; s.render.resolution_x, s.render.resolution_y = w, h; s.cycles.samples = spp; s.cycles.use_denoising = denoise; s.cycles.use_adaptive_sampling = False
    s.view_settings.view_transform = view
    if view == 'Raw': s.view_settings.look = 'None'; s.view_settings.exposure = 0
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_depth = '8'; s.render.filepath = path; bpy.ops.render.render(write_still=True); return cv2.imread(path)
def _over(kind):
    m = bpy.data.materials.new('ov' + kind); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); N, L = t.nodes, t.links; e = N.new('ShaderNodeEmission'); o = N.new('ShaderNodeOutputMaterial'); L.new(e.outputs[0], o.inputs[0])
    if kind == 'n':
        g = N.new('ShaderNodeNewGeometry'); v = N.new('ShaderNodeVectorMath'); v.operation = 'MULTIPLY_ADD'; v.inputs[1].default_value = (.5,) * 3; v.inputs[2].default_value = (.5,) * 3; L.new(g.outputs['Normal'], v.inputs[0]); oi = N.new('ShaderNodeObjectInfo'); mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; gt = N.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; gt.inputs[1].default_value = .5; L.new(oi.outputs['Object Index'], gt.inputs[0]); L.new(gt.outputs[0], mx.inputs[0]); L.new(v.outputs[0], mx.inputs[6]); g2 = N.new('ShaderNodeMath'); g2.operation = 'GREATER_THAN'; g2.inputs[1].default_value = 1.5; L.new(oi.outputs['Object Index'], g2.inputs[0]); cc = N.new('ShaderNodeCombineColor'); inv = N.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1; L.new(g2.outputs[0], inv.inputs[1]); L.new(inv.outputs[0], cc.inputs[0]); L.new(g2.outputs[0], cc.inputs[1]); L.new(inv.outputs[0], cc.inputs[2]); L.new(cc.outputs[0], mx.inputs[7]); L.new(mx.outputs[2], e.inputs[0])
    else:
        i = N.new('ShaderNodeObjectInfo'); w = N.new('ShaderNodeTexWhiteNoise'); w.noise_dimensions = '1D'; mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = 917.3; L.new(i.outputs['Random'], mu.inputs[0]); L.new(mu.outputs[0], w.inputs['W']); c = N.new('ShaderNodeSeparateColor'); L.new(w.outputs['Color'], c.inputs[0]); d = N.new('ShaderNodeCameraData'); lg = N.new('ShaderNodeMath'); lg.operation = 'LOGARITHM'; lg.inputs[1].default_value = 2; L.new(d.outputs['View Distance'], lg.inputs[0]); q = N.new('ShaderNodeMath'); q.operation = 'MULTIPLY_ADD'; q.inputs[1].default_value = .07; q.inputs[2].default_value = .25; L.new(lg.outputs[0], q.inputs[0]); k = N.new('ShaderNodeCombineColor'); L.new(c.outputs[0], k.inputs[0]); L.new(c.outputs[1], k.inputs[1]); L.new(q.outputs[0], k.inputs[2]); L.new(k.outputs[0], e.inputs[0])
    return m
def ink(col, idn, nrm, line=1.0, dots=True, sat=1.75, black=.10, steps=4, gain=1.0, dotpx=8, key=.56):
    h, w = col.shape[:2]; a = cv2.bilateralFilter(col, 9, 40, 9)
    for _ in range(3): a = cv2.bilateralFilter(a, 9, 32, 7)
    lab = cv2.cvtColor(np.clip(a.astype(np.float32) / 255 * gain, 0, 1), cv2.COLOR_BGR2Lab); L = lab[..., 0] / 100; lo, md, hi = np.percentile(L, (1.5, 50, 98.5)); L = np.clip((L - lo) / max(hi - lo, .25), 0, 1); md = np.clip((md - lo) / max(hi - lo, .25), .05, .95); L = L ** np.clip(math.log(key) / math.log(md), .45, 1.35)
    q = L * steps; fl = np.floor(q); fr = q - fl; Lq = (fl + np.clip((fr - .5) * 9 + .5, 0, 1)) / steps                     # crisp steps, antialiased
    c = lab[..., 1:] * sat; m = np.hypot(c[..., 0], c[..., 1]); c *= (np.minimum(m, 84) / np.maximum(m, 1e-3))[..., None]
    lab2 = np.dstack([np.clip(.16 + Lq * .82, 0, 1) * 100, c]).astype(np.float32); out = np.clip(cv2.cvtColor(lab2, cv2.COLOR_Lab2BGR), 0, 1)
    if dots:                                                                                                     # printed dots inside the darker mid-tones
        y, x = np.mgrid[0:h, 0:w].astype(np.float32); t = math.radians(28); u = (x * math.cos(t) + y * math.sin(t)) / dotpx; v = (-x * math.sin(t) + y * math.cos(t)) / dotpx; d = np.hypot(u - np.round(u), v - np.round(v))
        band = np.clip((.46 - L) / .22, 0, 1); r = .36 * np.sqrt(band) * (L > black); k = np.clip((r - d) * dotpx * .9 + .5, 0, 1) * (band > .03); out = out * (1 - .26 * k[..., None])
    blk = np.clip((black - cv2.GaussianBlur(L, (0, 0), 1.2)) * 26 + .5, 0, 1)[..., None]; inkc = np.array([.105, .062, .047], np.float32); out = out * (1 - blk) + inkc * blk
    f = idn.astype(np.float32); e1 = np.zeros((h, w), np.float32)
    for dx, dy in ((1, 0), (0, 1), (1, 1), (1, -1)):
        s = np.roll(f, (dy, dx), (0, 1)); df = np.abs(f - s); e1 = np.maximum(e1, np.maximum(df[..., 1], df[..., 2]) > 14); e1 = np.maximum(e1, df[..., 0] > 9)
    n = cv2.GaussianBlur(nrm, (0, 0), .8).astype(np.float32); e2 = np.zeros((h, w), np.float32)
    for dx, dy in ((2, 0), (0, 2)): e2 = np.maximum(e2, np.abs(n - np.roll(n, (dy, dx), (0, 1))).max(2) > 46)
    fo = (np.abs(nrm.astype(np.int16) - np.array([255, 0, 255])).max(2) < 60).astype(np.uint8)              # foliage: one clean outline, no lines inside
    if fo.any():
        bodyf = cv2.morphologyEx(fo, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)); near = cv2.dilate(bodyf, np.ones((5, 5), np.uint8)); e1 = e1 * (near == 0); e2 = e2 * (near == 0); e1 = np.maximum(e1, cv2.morphologyEx(bodyf, cv2.MORPH_GRADIENT, np.ones((2, 2), np.uint8)))
    tx = (np.abs(nrm.astype(np.int16) - np.array([0, 255, 0])).max(2) < 40).astype(np.uint8); tx = cv2.morphologyEx(tx, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8)); tx = cv2.dilate(tx, np.ones((5, 5), np.uint8)); e1 = e1 * (tx == 0); e2 = e2 * (tx == 0)          # lettering stays clean
    e1[:3] = e2[:3] = 0; e1[:, :3] = e2[:, :3] = 0
    far = f[..., 0] / 255; far = np.clip((.98 - far) * 2.2, .35, 1)                                                 # thinner lines in the distance
    def pen(e, wd): return np.clip(cv2.GaussianBlur(cv2.dilate(e.astype(np.float32), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (wd, wd))), (0, 0), .9), 0, 1)
    big = int(2 * round(1.5 * line) + 1); K = np.maximum(pen(e1, big) * (far > .62) + pen(e1, 2) * (far <= .62) * .75, pen(e2, max(2, big - 1)) * np.clip(far * 1.2 - .25, 0, 1) * .92)[..., None]
    return (np.clip(out * (1 - K) + inkc * K, 0, 1) * 255).astype(np.uint8)
def comic(path, w=1200, h=800, spp=24, **k):
    s = bpy.context.scene; vl = s.view_layers[0]; t = path + '.t.png'; exp = s.view_settings.exposure
    s.view_settings.look = 'AgX - Punchy'; s.view_settings.exposure = exp + k.pop('ev', .55); cam = s.camera.data; cam.dof.use_dof = False
    col = _shot(t, w, h, spp, 'AgX', True); bnc = s.cycles.max_bounces; s.cycles.max_bounces = 0; s.render.film_transparent = False; W = s.world; s.world = bpy.data.worlds.new('blank'); s.world.use_nodes = True; [setattr(n_.inputs[0], 'default_value', (0, 0, 0, 1)) for n_ in s.world.node_tree.nodes if n_.type == 'BACKGROUND']
    for o in bpy.data.objects: o.pass_index = 1 if o.name.split('.')[0] in ('i', 'reeds') else 2 if o.type == 'FONT' else 0
    vl.material_override = _over('i'); idn = _shot(t, w, h, 1, 'Raw', False); vl.material_override = _over('n'); nrm = _shot(t, w, h, 3, 'Raw', False)
    vl.material_override = None; s.world = W; s.cycles.max_bounces = bnc; s.view_settings.exposure = exp; os.remove(t); np.savez_compressed(path + '.npz', c=col, i=idn, n=nrm); cv2.imwrite(path, ink(col, idn, nrm, **k))
