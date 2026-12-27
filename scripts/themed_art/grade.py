"""One film look for all frames: bloom, split toning, soft contrast, vignette, grain -> themed/winter-*.webp"""
import cv2, numpy as np, sys, os
src, dst = sys.argv[1:3]
pack = sys.argv[3] if len(sys.argv) > 3 else 'winter'
NAMES = dict(winter='north capital sea edge night hearth table map letter', coast='keys motel city swamp highway diner radio studio pool')
for n in NAMES[pack].split():
    p = f'{src}/{n}.png'
    if not os.path.exists(p): print('missing', n); continue
    a = cv2.imread(p).astype(np.float32) / 255; a *= dict(map=1.55, letter=1.8, table=1.2).get(n, 1); h, w = a.shape[:2]
    s = cv2.resize(a, (w // 4, h // 4), interpolation=cv2.INTER_AREA); b = cv2.GaussianBlur(np.clip(s - .62, 0, 1), (0, 0), 9) + .6 * cv2.GaussianBlur(np.clip(s - .7, 0, 1), (0, 0), 26); a = a + cv2.resize(b, (w, h)) * .9
    l = a.mean(2, keepdims=True); warm = n in ('capital', 'sea')
    if pack == 'coast': a = np.clip(l + (a - l) * 1.14, 0, 2)
    a = a + (1 - np.clip(l * 2.2, 0, 1)) * np.array([.028, .008, -.012], np.float32) * (1.6 if warm else 1)   # cooler shadows (BGR)
    a = l + (a - l) * (.88 if warm else 1.0); a = np.clip(a, 0, 1); a = a + (a * a * (3 - 2 * a) - a) * .38
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); d = ((x / w - .5) / .75) ** 2 + ((y / h - .5) / .75) ** 2; a *= (1 - .42 * np.clip(d, 0, 1))[..., None]
    a += np.random.default_rng(len(n)).normal(0, .009, (h, w, 1)).astype(np.float32)
    o = f'{dst}/{pack}-{n}.webp'; cv2.imwrite(o, np.clip(a * 255, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 82]); print(n, os.path.getsize(o) // 1024, 'KB')
