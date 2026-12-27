"""Old-master finish: bloom, warm varnish, brush strokes that follow the forms (generalised Kuwahara), canvas grain. python3 oil.py <png dir> <out dir>"""
import cv2, numpy as np, sys, os
W, H = 1650, 1100
def kuwahara(a, r, q=9):
    k = 2*r+1; y, x = np.mgrid[-r:r+1, -r:r+1].astype(np.float32); an = np.arctan2(y, x); d = np.hypot(x, y); g = np.exp(-(d/r)**2*1.6)*(d <= r+.3); num = np.zeros_like(a); den = np.zeros(a.shape[:2], np.float32)
    for i in range(8):
        t = i*np.pi/4; da = np.angle(np.exp(1j*(an-t))); w = g*np.clip(np.cos(da*2)*1.0, 0, 1)*(np.abs(da) < np.pi/4+.01); w[r, r] = g[r, r]*.35; w = (w/w.sum()).astype(np.float32)
        m = cv2.filter2D(a, -1, w); v = np.clip(cv2.filter2D(a*a, -1, w)-m*m, 0, None).sum(2); s = 1/(1+(np.sqrt(v)*255/4.0)**(q/2)); num += m*s[..., None]; den += s
    return num/(den[..., None]+1e-9)
LIFT = dict(boats=1.18, tree=1.12, library=1.0, glasshouse=1.08, bottles=1.12, observatory=1.05, whale=1.15, sunrise=1.1)
DEEP = dict(boats=.55, tree=.55, whale=.55)   # hazy night views need stronger blacks
def finish(p, o, n):
    a = cv2.imread(p).astype(np.float32)/255; a = cv2.resize(a, (W, H), interpolation=cv2.INTER_AREA if a.shape[1] > W else cv2.INTER_CUBIC); a *= LIFT[n]
    s = cv2.resize(a, (W//4, H//4), interpolation=cv2.INTER_AREA); b = cv2.GaussianBlur(np.clip(s-.55, 0, 1), (0, 0), 7)*.8+cv2.GaussianBlur(np.clip(s-.6, 0, 1), (0, 0), 24)*.9; a = a+cv2.resize(b, (W, H))
    a = np.clip(a, 0, 1); fine = kuwahara(a, 3); broad = kuwahara(a, 6); l = cv2.GaussianBlur(np.abs(cv2.Laplacian(a.mean(2), cv2.CV_32F, ksize=3)), (0, 0), 7); k = np.clip(l*22, 0, 1)[..., None]; c = broad*(1-k)+fine*k
    g = c.mean(2); gx, gy = cv2.Sobel(cv2.GaussianBlur(g, (0, 0), 3), cv2.CV_32F, 1, 0), cv2.Sobel(cv2.GaussianBlur(g, (0, 0), 3), cv2.CV_32F, 0, 1); J = [cv2.GaussianBlur(q, (0, 0), 14) for q in (gx*gx, gy*gy, gx*gy)]; th = .5*np.arctan2(2*J[2], J[0]-J[1])+np.pi/2   # stroke direction along the edges
    z = np.random.default_rng(len(n)).random((H, W)).astype(np.float32); acc = np.zeros_like(z); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); cs, sn = np.cos(th).astype(np.float32), np.sin(th).astype(np.float32); z = cv2.GaussianBlur(z, (0, 0), 1.0)
    for t in range(-9, 10): acc += cv2.remap(z, xx+cs*t*1.5, yy+sn*t*1.5, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    acc = (acc-acc.mean())/acc.std(); relief = cv2.Sobel(acc, cv2.CV_32F, 1, 1, ksize=3)*.004+acc*.010; c = c*(1+relief[..., None]*1.6)
    lum = c.mean(2, keepdims=True); c = c+(1-np.clip(lum*2.4, 0, 1))*np.array([.012, .012, .016], np.float32); c = lum+(c-lum)*1.04; c = np.clip(c, 0, 1); e = DEEP.get(n, 0)*.10; c = np.clip((c-e)/(1-e*1.3), 0, 1); c = c+(c*c*(3-2*c)-c)*(.30+DEEP.get(n, 0)*.7); c *= np.array([.93, .985, 1.02], np.float32)
    d = ((xx/W-.5)/.78)**2+((yy/H-.5)/.78)**2; c *= (1-.50*np.clip(d-.05, 0, 1))[..., None]; cv2.imwrite(o, np.clip(c*255, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 80])
if __name__ == '__main__':
    for n in LIFT:
        p = f'{sys.argv[1]}/{n}.png'
        if os.path.exists(p): finish(p, f'{sys.argv[2]}/lantern-{n}.webp', n); print(n, os.path.getsize(f'{sys.argv[2]}/lantern-{n}.webp')//1024, 'KB')
