"""python3 scenes.py <out dir> [scene …]. Eight original panels, 1650×1100."""
import sys, math
from ink import *
R = lambda g: ('r', g)


def cobbles(p, y0, g):
    for k in range(60):
        y = y0+(H-y0)*(k/60)**1.7; n = 26
        for i in range(n):
            if p.rng.random() < .30: x = W*p.rng.random(); w = 14+70*(y-y0)/(H-y0); p.line([(x, y), (x+w, y)], g*p.rng.uniform(.6, 1.5), 1.5+2.5*(y-y0)/(H-y0))


def street():
    p = Page(3); p.sky(.30, .92, .30, 640); p.glow(850, 560, 330, .5)
    for x, w, h in ((560, 120, 330), (670, 90, 420), (760, 70, 260), (905, 80, 300), (980, 120, 400), (1085, 110, 310)): building(p, x, 700, w, h, .62, .5, 0)
    p.fog(470, 700, .95, .9)
    for x, w, h in ((330, 190, 520), (500, 120, 420), (1130, 140, 470), (1260, 170, 600)): building(p, x, 730, w, h, .38, .75, .02)
    p.fog(560, 740, .9, .55)
    building(p, -40, 860, 400, 820, .15, .85, .02, 0); building(p, 1370, 860, 330, 900, .13, .85, .02, 0)
    p.poly([(0, H), (0, 850), (560, 705), (1130, 705), (W, 850), (W, H)], .40); p.poly([(250, H), (770, 705), (930, 705), (1420, H)], .55); cobbles(p, 712, .26); p.fog(640, 790, .95, .6)
    for k in range(6): t = k/6; y = 730+360*t**1.6; w = 5+16*t; p.poly([(845-w, y), (845+w, y), (845+w*1.4, y+16+44*t), (845-w*1.4, y+16+44*t)], .9)
    for i, (x, y, h) in enumerate(((700, 742, 78), (760, 736, 70), (815, 748, 86), (880, 738, 74), (935, 752, 90), (640, 756, 92), (990, 744, 80), (1040, 760, 98), (850, 765, 104), (590, 772, 104))): walker(p, x, y, h, 1 if x < 850 else -1, .22 if h < 85 else .12, i)
    car(p, 300, 868, 250, .32, 1, True); car(p, 1180, 838, 200, .5, -1)
    p.line([(1330, 1000), (1330, 330), (1265, 300)], .04, 13); p.rect(1225, 292, 60, 22, .04); p.line([(1330, 340), (900, 250), (500, 330), (330, 300)], .05, 3)   # street lamp and wires
    bus(p, 60, 1010, 560, 1); p.beam([(622, 962), (1150, 905), (1150, 1090)], .35, 18)
    person(p, 720, 1050, 270, 1, .03, 'long', .97, .10, 1, 'torch', R(.75)); person(p, 1040, 1066, 285, -1, .03, 'coat', .97, .07, 0, None, R(.7)); person(p, 830, 1060, 232, 1, .03, 'kid', .97, .08, 0, None, R(.8)); person(p, 1145, 1070, 262, -1, .03, 'jacket', .97, .09, 0, 'spanner', R(.75)); dog(p, 930, 1072, 92, 1, .03, .97, R(.8))
    birds(p, 820, 200, 22, 150); p.frame(.7); return p


def hospital():
    p = Page(8); p.wash(lambda f: f*0+.12); vx, vy = 900, 500
    def q(x, y, t): return (vx+(x-vx)*t, vy+(y-vy)*t)
    c = ((-250, -330), (W+350, -330), (W+350, H+130), (-250, H+130)); f = .13
    for k, g in ((0, .46), (1, .30), (2, .58), (3, .22)): a, b = c[k], c[(k+1) % 4]; p.poly([a, b, q(*b, f), q(*a, f)], g)
    far = [q(*a, f) for a in c]; p.poly(far, .95, .1, 4); p.glow(vx, vy, 260, .55); p.rect(vx-34, vy-40, 68, 124, .75, .1, 4); p.line([(vx, vy-40), (vx, vy+84)], .1, 3)
    ts = [f*(1/f)**(k/11) for k in range(12)]
    for a, b in zip(ts, ts[1:]):   # floor tiles, lamps, doors
        p.line([q(-250, H+130, b), q(W+350, H+130, b)], .30, 2+3*b)
    for i in range(9): x = -250+(W+600)*i/8; p.line([q(x, H+130, f), q(x, H+130, 1)], .32, 2.5)
    for k, (a, b) in enumerate(((.15, .18), (.23, .28), (.36, .45), (.60, .78))):
        on = k in (0, 1, 3); p.poly([q(vx-170, -330, a), q(vx+170, -330, a), q(vx+170, -330, b), q(vx-170, -330, b)], .98 if on else .15, .1, 3)
        for sx in (-250, W+350):
            p.poly([q(sx, 40, a), q(sx, 40, b*1.03), q(sx, H+130, b*1.03), q(sx, H+130, a)], .08 if (k+(sx > 0)) % 2 else .30, .04, 5)
            p.poly([q(sx, -140, a), q(sx, -140, b), q(sx, -10, b), q(sx, -10, a)], .9, .06, 3); m = q(sx, -75, (a+b)/2); s = 60*(a+b)/2; p.rect(m[0]-s*.45, m[1]-s*.16, s*.90, s*.32, R(.7))
    p.beam([(vx-90, vy+80), (vx+90, vy+80), (vx+420, H), (vx-420, H)], .28, 40)
    # trolley bed and wheelchair
    p.poly([(1150, 850), (1490, 910), (1470, 975), (1120, 905)], .85, .04, 6); p.poly([(1120, 905), (1470, 975), (1470, 1000), (1120, 928)], .35, .04, 4); p.poly([(1160, 838), (1250, 852), (1235, 885), (1140, 868)], .97, .04, 4)
    for a, b in ((1140, 925), (1455, 995), (1200, 905), (1480, 960)): p.line([(a, b), (a, b+95)], .05, 8); p.oval(a, b+100, 13, 13, .05)
    for i, (x, y, h, d) in enumerate(((852, 596, 104, 1), (950, 602, 116, -1), (900, 640, 150, 1))): walker(p, x, y, h, d, .05, i+20, None, i == 2)
    x, y = person(p, 560, 1075, 560, 1, .03, 'long', .97, .10, 1, 'torch', R(.75)); p.beam([(x+30, y-8), (940, 470), (985, 700)], .30, 16)
    person(p, 330, 1100, 480, 1, .03, 'kid', .9, .08, 0, 'case', R(.8))
    for k in range(70): a = p.rng.random()*W; b = 800+300*p.rng.random(); s = p.rng.uniform(8, 26); t = p.rng.random()*3; p.poly([(a, b), (a+s*math.cos(t), b+s*.4*math.sin(t)), (a+s*.9, b+s*.5), (a+s*.2, b+s*.6)], .92, .1, 1.5) if k % 3 == 0 else None
    p.frame(.75); return p


def road():
    p = Page(12); p.sky(.42, 1.0, .33, 560, 3, 6); p.oval(1010, 330, 105, 105, R(.8)); p.fog(300, 470, .92, .35)
    n = p.fbm(7, 3, 5)[500]
    for g, b, a, ph in ((.66, 520, 90, 0), (.46, 560, 80, 500), (.26, 600, 60, 900)): p.poly([(0, H)]+[(x, b-a*(n[(x+ph) % W]*2-.6)) for x in range(0, W+30, 30)]+[(W, H)], g)
    p.poly([(0, 640), (W, 630), (W, H), (0, H)], .34)
    for k in range(900):
        x = p.rng.random()*W; y = 640+460*p.rng.random()**.7; l = 6+34*(y-640)/460
        if abs(x-930) > 80+(y-600)*1.5: p.line([(x, y), (x+p.rng.uniform(-6, 6), y-l)], p.rng.choice((.10, .2, .55)), 2)
    p.poly([(890, 612), (965, 612), (1690, H), (170, H)], .52, .08, 5); p.poly([(923, 612), (932, 612), (960, H), (900, H)], .92)
    for k in range(40): y = 620+470*p.rng.random()**.6; x = 930+(p.rng.random()-.5)*(y-600)*2.6; p.line([(x, y), (x+p.rng.uniform(-30, 30), y+p.rng.uniform(4, 16))], .22, 2.4)
    for x, y, s, g, d in ((985, 652, 52, .3, 1), (840, 662, 58, .6, -1), (1010, 690, 84, .2, -1), (770, 706, 96, .35, 1), (1075, 745, 130, .62, 1), (690, 775, 150, .2, -1), (1170, 838, 230, .33, -1)): car(p, x, y, s, g, d, s in (130, 230))
    for i, (x, y, h) in enumerate(((880, 668, 50), (955, 672, 52), (900, 705, 74), (1035, 720, 84), (1130, 760, 104), (845, 742, 96), (1420, 820, 170))): walker(p, x, y, h, -1, .07, 40+i, .85 if h > 90 else None)
    bus(p, 95, 1010, 760, 1); p.beam([(858, 945), (1420, 880), (1420, 1090)], .35, 20)
    person(p, 560, 640, 190, 1, .03, 'jacket', .95, .06, 1, 'torch', R(.75))   # lookout on the roof
    p.line([(1500, 1060), (1500, 420)], .04, 14); p.rect(1370, 400, 250, 150, .86, .04, 8); p.poly([(1395, 475), (1450, 440), (1450, 462), (1590, 462), (1590, 490), (1450, 490), (1450, 512)], .06); p.spatter(1560, 520, 60, 40, R(.65))
    birds(p, 700, 230, 20, 190); p.frame(.6); return p


def radio():
    p = Page(17); p.sky(.03, .34, .30, 760, 5, 5); p.oval(1210, 250, 88, 88, .97); p.glow(1210, 250, 280, .45)
    for k in range(120): p.oval(p.rng.random()*W, p.rng.random()*520, *[p.rng.uniform(.8, 2.3)]*2, .95)
    n = p.fbm(6, 3, 5)[300]; p.poly([(0, H)]+[(x, 850-170*n[x % W]-120*math.exp(-((x-560)/420)**2)) for x in range(0, W+30, 30)]+[(W, H)], .10); p.fog(740, 960, .55, .5)
    p.poly([(0, H), (0, 985), (420, 900), (900, 880), (1300, 930), (W, 1000), (W, H)], .05)
    # lattice mast
    bx, by, tx, ty = 560, 895, 560, 90
    L = lambda t, s: (bx+s*(95*(1-t)+9*t), by+(ty-by)*t)
    for s in (-1, 1): p.line([L(0, s), L(1, s)], .03, 10); p.line([(L(0, s)[0]-3, by), (L(1, s)[0]-3, ty)], .75, 2)
    for k in range(13): a, b = k/13, (k+1)/13; p.line([L(a, -1), L(b, 1)], .03, 5); p.line([L(a, 1), L(b, -1)], .03, 5); p.line([L(b, -1), L(b, 1)], .03, 5)
    p.line([(tx, ty), (tx, 20)], .03, 6)
    for k in range(1, 6):
        for a0, a1 in ((-.62, .62), (math.pi-.62, math.pi+.62)): p.c.new_path(); p.c.arc(tx, 60, 60*k, a0, a1); p.ink(R(.95-.1*k)); p.c.set_line_width(9-k); p.c.stroke()
    p.oval(tx, 30, 13, 13, R(.98)); p.oval(610, 330, 48, 48, .6, 0, .03, 6); p.oval(600, 330, 30, 40, .85, 0, .03, 3)
    # cabin with a lit window
    p.poly([(800, 900), (800, 690), (1130, 690), (1130, 910)], .16, .02, 6); p.poly([(770, 700), (830, 610), (1100, 610), (1165, 700)], .08, .02, 6)
    p.rect(845, 730, 170, 110, .97, .02, 8); p.glow(930, 785, 190, .30); person(p, 930, 905, 170, 1, .03, 'kid', None, .02, 2); p.rect(835, 842, 190, 62, .16); p.line([(930, 730), (930, 760)], .02, 5); p.rect(1050, 745, 55, 160, .05, .02, 4)
    p.beam([(850, 850), (1010, 850), (1090, 1090), (760, 1090)], .30, 24)
    person(p, 1250, 985, 215, -1, .02, 'long', .92, .07, 0, 'case', R(.8)); person(p, 1345, 1000, 226, -1, .02, 'coat', .92, .06, 0, None, R(.7)); dog(p, 1160, 990, 72, -1, .02, .92, R(.8))
    for i, (x, y, h, d) in enumerate(((95, 985, 120, 1), (190, 962, 108, 1), (290, 948, 104, 1), (1560, 985, 128, -1))): walker(p, x, y, h, d, .02, 60+i, .55)
    p.frame(.5); return p


def forest():
    p = Page(23); p.sky(.80, .95, .16, 800); p.glow(820, 520, 420, .25)
    for lay, (g, n, y, w) in enumerate(((.74, 26, 700, 9), (.56, 18, 760, 14), (.36, 11, 830, 21))):
        for k in range(n): x = W*(k+p.rng.random())/n; tree(p, x, y, 760+lay*110, w*p.rng.uniform(.7, 1.3), g, lay*100+k, 4)
        if lay == 1:
            for i, x in enumerate((330, 470, 560, 690, 800, 905, 1040, 1150, 1290)): walker(p, x, 770+p.rng.randint(-14, 14), 150, 1 if x < 800 else -1, .40, 80+i, None, False)
        if lay == 2:
            for i, x in enumerate((250, 610, 1190, 1400)): walker(p, x, 850, 220, 1 if x < 800 else -1, .20, 95+i, None, i == 2)
        p.fog(480+lay*60, 850+lay*30, .97, 1.0-lay*.22)
    p.poly([(0, H), (0, 900), (380, 868), (820, 890), (1250, 862), (W, 905), (W, H)], .30)
    for k in range(1300): x = p.rng.random()*W; y = 890+210*p.rng.random(); s = 4+14*(y-880)/200; a = p.rng.random()*3; p.line([(x, y), (x+s*math.cos(a), y+s*.4*math.sin(a))], p.rng.choice((.08, .14, .6, .8)), 3)
    p.fog(850, 960, .95, .45); tree(p, 95, 1090, 1500, 62, .03, 7, 5); tree(p, 1575, 1090, 1500, 70, .03, 11, 5)
    person(p, 640, 1062, 330, 1, .03, 'jacket', .98, .10, 0, 'spanner', R(.75)); person(p, 770, 1076, 345, 1, .03, 'long', .98, .09, 1, 'torch', R(.8)); person(p, 900, 1066, 285, 1, .03, 'kid', .98, .09, 0, None, R(.8)); person(p, 500, 1080, 350, 1, .03, 'coat', .98, .08, 0, 'bag', R(.7)); dog(p, 1030, 1080, 112, 1, .03, .98, R(.85))
    p.spatter(1330, 1010, 90, 60, R(.6)); p.frame(.55); return p


def bridge():
    p = Page(31); p.sky(.22, .85, .42, 620, 4, 6); n = p.fbm(6, 3, 5)[400]
    p.poly([(0, H)]+[(x, 700-190*n[x % W]) for x in range(0, W+30, 30)]+[(W, H)], .52); p.fog(520, 720, .92, .6); p.poly([(0, 730), (W, 730), (W, H), (0, H)], .28)
    for k in range(420): y = 735+365*p.rng.random()**.8; x = p.rng.random()*W; l = 20+90*(y-730)/370; p.line([(x, y), (x+l, y+p.rng.uniform(-2, 2))], p.rng.choice((.10, .5, .72, .9)), 2+2*(y-730)/370)
    dk = 560
    for x in (190, 610, 1290): p.poly([(x-38, dk), (x+38, dk), (x+56, 860), (x-56, 860)], .16, .03, 6); [p.line([(x-44, y), (x+44, y)], .34, 3) for y in range(590, 850, 34)]; p.line([(x-70, 862), (x+70, 862)], .85, 5)
    def truss(a, b, y0, y1, h=190):
        n = max(2, round((b-a)/105)); Y = lambda t: y0+(y1-y0)*t
        p.poly([(a, y0), (b, y1), (b, y1+30), (a, y0+30)], .07); p.line([(a, y0-h), (b, y1-h)], .04, 15); p.line([(a, y0-h-8), (b, y1-h-8)], .8, 2.5)
        for k in range(n+1): t = k/n; x = a+(b-a)*t; p.line([(x, Y(t)), (x, Y(t)-h)], .04, 9)
        for k in range(n): t, u = k/n, (k+1)/n; x, z = a+(b-a)*t, a+(b-a)*u; p.line([(x, Y(t)), (z, Y(u)-h)] if k % 2 else [(x, Y(t)-h), (z, Y(u))], .04, 7)
    bus(p, 268, dk+2, 330, 1); truss(-20, 830, dk, dk); truss(1190, W+20, dk, dk)
    p.c.save(); p.c.translate(840, dk+10); p.c.rotate(.62); p.c.translate(-840, -dk-10); truss(850, 1080, dk, dk); p.c.restore()   # fallen span
    for k in range(28): x = p.rng.uniform(830, 1180); y = p.rng.uniform(600, 900); s = p.rng.uniform(5, 20); p.poly([(x, y), (x+s, y+s*.3), (x+s*.7, y+s), (x-s*.2, y+s*.7)], .05)
    for k in range(26): a = p.rng.uniform(-2.7, -.4); d = p.rng.uniform(60, 190); p.line([(1010, 880), (1010+math.cos(a)*d, 880+math.sin(a)*d)], .97, p.rng.uniform(2, 7))
    p.oval(1010, 884, 130, 18, .95); p.beam([(598, 520), (900, 490), (900, 600)], .4, 12)
    person(p, 706, dk, 118, 1, .02, 'long', .97, .1, 1, None, R(.85)); person(p, 762, dk, 122, 1, .02, 'coat', .97, .08, 0, None, R(.7)); person(p, 660, dk, 100, 1, .02, 'kid', .97, .08, 0, None, R(.8))
    for i, x in enumerate((1235, 1300, 1370, 1420, 1500, 1580)): walker(p, x, dk, 122, -1, .02, 120+i, .9, i % 2 == 0)
    p.poly([(0, H), (0, 930), (120, 960), (260, 1040), (420, H)], .04); p.poly([(W, H), (W, 900), (1530, 960), (1400, 1050), (1310, H)], .04)
    for k in range(70): x = p.rng.choice((p.rng.uniform(0, 330), p.rng.uniform(1370, W))); y = 960+(x*.35 if x < 500 else (W-x)*.4); p.line([(x, y+20), (x+p.rng.uniform(-14, 14), y-p.rng.uniform(20, 60))], .04, 3)
    p.rain(430, .92, 62); birds(p, 1000, 330, 16, 120); p.frame(.6); return p


def lighthouse():
    p = Page(37); p.sky(.02, .30, .36, 760, 4, 6); lx, top = 1130, 190
    p.beam([(lx, 214), (-60, -40), (-60, 330)], .95, 9); p.beam([(lx, 214), (W+60, 40), (W+60, 300)], .7, 9)
    p.poly([(0, 760), (W, 760), (W, H), (0, H)], .10)
    for k in range(260): y = 765+260*p.rng.random(); x = p.rng.random()*W; p.line([(x, y), (x+p.rng.uniform(20, 90), y)], p.rng.choice((.3, .5, .85)), 2.4)
    p.poly([(520, H), (560, 960), (680, 900), (760, 820), (900, 800), (980, 762), (1300, 760), (1420, 830), (1560, 880), (W+20, 960), (W+20, H)], .06)
    p.poly([(0, H), (0, 1010), (300, 985), (600, 960), (1000, 930), (1400, 950), (W, 1000), (W, H)], .12)
    a, b = 118, 70
    p.poly([(lx-a, 800), (lx-b, 290), (lx+b, 290), (lx+a, 800)], .90, .02, 7)
    for k in (0, 2, 4): t, u = k/5.2, (k+1)/5.2; w = lambda t: a+(b-a)*t; p.poly([(lx-w(t), 800-510*t), (lx+w(t), 800-510*t), (lx+w(u), 800-510*u), (lx-w(u), 800-510*u)], R(.60), .02, 3)
    p.poly([(lx+a, 800), (lx+b, 290), (lx+b*.35, 290), (lx+a*.45, 800)], .04)   # hard shadow side
    p.rect(lx-94, 270, 188, 24, .05); p.glow(lx, 214, 150, .75); p.rect(lx-52, 168, 104, 102, 1.0, .02, 7); [p.line([(x, 168), (x, 270)], .02, 5) for x in (lx-18, lx+18)]; p.poly([(lx-68, 170), (lx, 95), (lx+68, 170)], .04); p.line([(lx, 95), (lx, 55)], .04, 6)
    [p.line([(x, 270), (x, 236)], .04, 4) for x in range(lx-90, lx+95, 20)]; p.line([(lx-92, 236), (lx+92, 236)], .04, 5)
    for y in (400, 520, 640): p.rect(lx-40, y, 26, 44, .98 if y != 520 else .04, .02, 5)
    p.rect(lx-46, 712, 66, 90, .05, .02, 6); [p.poly([(lx-56, y), (lx+30, y-9), (lx+30, y+7), (lx-56, y+16)], .5, .02, 3) for y in (732, 758, 783)]
    person(p, lx-70, 270, 84, -1, .02, 'kid', None, .05, 1, None, None)
    p.beam([(620, 1000), (1090, 780), (1110, 900), (900, 1060)], .22, 40)
    r = p.rng
    for i in range(34):
        x = r.uniform(620, 1560); x += (70 if x > lx-15 else -70)*(abs(x-lx+15) < 70); y = 830+abs(x-lx)*.10+r.uniform(0, 40); walker(p, x, y, 84+(y-800)*.55, 1 if x < lx else -1, .02, 200+i, .55)
    bus(p, 60, 1030, 520, 1, False)
    for i, (x, h) in enumerate(((700, 330), (890, 300), (1090, 345), (1290, 310), (1480, 350))): walker(p, x, 1140, h, 1 if x < lx else -1, .01, 260+i, .75, i % 2 == 1)
    p.rain(300, .6, 70); p.frame(.5); return p


def harbour():
    p = Page(41); p.sky(.45, 1.0, .30, 560, 3, 7); p.oval(930, 560, 190, 190, R(.92))
    n = p.fbm(5, 7, 5)
    for k in range(16): y = 390+k*11; x = 930+p.rng.uniform(-260, 260); l = p.rng.uniform(80, 300); p.line([(x-l/2, y), (x+l/2, y)], .97, p.rng.uniform(2, 7))
    p.poly([(1250, 640), (1330, 590), (1420, 570), (1510, 596), (1600, 585), (W+10, 610), (W+10, 640)], .55); p.poly([(0, 640), (W, 640), (W, H), (0, H)], .62)
    for k in range(700):
        y = 645+420*p.rng.random()**.8; x = p.rng.random()*W; l = 14+80*(y-640)/420; near = abs(x+l/2-930) < 190+(y-640)*.25; p.line([(x, y), (x+l, y)], R(p.rng.uniform(.7, .95)) if near and p.rng.random() < .75 else p.rng.choice((.2, .36, .85, .95)), 2+3*(y-640)/420)
    # ferry
    p.poly([(560, 640), (600, 716), (1010, 716), (1075, 625), (1000, 640)], .95, .03, 7); p.poly([(584, 686), (600, 716), (1010, 716), (1032, 686)], .10); p.rect(640, 575, 310, 64, .97, .03, 6); p.rect(690, 525, 200, 50, .92, .03, 6); p.rect(865, 488, 74, 88, .97, .03, 6)
    p.rect(740, 455, 58, 70, R(.7), .03, 6); [p.rect(x, 592, 26, 24, .08) for x in range(660, 930, 44)]; [p.rect(x, 540, 24, 20, .08) for x in range(706, 850, 40)]; p.rect(876, 505, 54, 22, .08); p.line([(905, 488), (905, 410)], .03, 5)
    for k in range(26): p.oval(765-k*13+p.rng.uniform(-8, 8), 440-k*7+p.rng.uniform(-8, 8), 13+k*1.5, 10+k*1.1, .60+.008*k)
    for k in range(60): x = p.rng.uniform(560, 1060); p.line([(x, 722), (x+p.rng.uniform(10, 40), 722+p.rng.uniform(-3, 5))], .98, 4)
    # quay
    p.poly([(0, H), (0, 900), (980, 900), (1240, 1000), (1300, H)], .14, .02, 6)
    for k in range(12): y = 912+k*17; p.line([(0, y), (985+k*30, y)], .30, 2.5)
    for x in (330, 660, 985): p.rect(x-16, 846, 32, 62, .04); p.oval(x, 846, 26, 9, .10, 0, .02, 4)
    p.line([(1000, 860), (1010, 790), (985, 700)], .03, 5)
    bus(p, -170, 968, 560, 1, False)
    for (x, h, k, a, pr, d) in ((560, 340, 'coat', 0, 'bag', 1), (690, 326, 'long', 0, 'case', 1), (815, 276, 'kid', 1, None, 1), (930, 314, 'jacket', 0, None, 1)): person(p, x, 1078, h, d, .03, k, .98, .07, a, pr, R(.75))
    dog(p, 1075, 1066, 104, 1, .03, .98, R(.9)); birds(p, 1200, 330, 18, 170); p.frame(.45); return p


if __name__ == '__main__':
    out = sys.argv[1]
    for n in sys.argv[2:] or ('street', 'hospital', 'road', 'radio', 'forest', 'bridge', 'lighthouse', 'harbour'): globals()[n]().save(f'{out}/lastbus-{n}.webp'); print(n)
