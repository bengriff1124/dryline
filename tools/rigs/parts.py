"""Shared parts: materials, wheels, lamps, seats, cases, running gear."""
from kit import *
# name: sRGB colour, metalness, roughness, clearcoat, light channel, light strength, draw group
# light channels: 1 head, 2 tail/brake, 3 dash and screens, 4 amber marker, 5 light bar / work lamp, 6 plate and reverse
MATS = {
 'paint': ['#ffffff', .0, .34, 1, 0, 0, 'paint'], 'paint2': ['#ffffff', .0, .4, .9, 0, 0, 'paint'],
 'gap': ['#060606', 0, .95, 0, 0, 0, 'trim'], 'plastic': ['#191a1b', 0, .72, 0, 0, 0, 'trim'], 'plasticg': ['#2b2d2f', 0, .66, 0, 0, 0, 'trim'], 'gloss': ['#0a0b0c', 0, .16, .3, 0, 0, 'trim'], 'frit': ['#040405', 0, .3, 0, 0, 0, 'trim'],
 'rubber': ['#121213', 0, .88, 0, 0, 0, 'trim'], 'tyre': ['#1b1b1c', 0, .93, 0, 0, 0, 'trim'], 'satin': ['#17181a', .55, .46, 0, 0, 0, 'trim'], 'steel': ['#8d9194', .9, .42, 0, 0, 0, 'trim'], 'steeld': ['#3f4346', .85, .5, 0, 0, 0, 'trim'],
 'alloy': ['#b4b8bb', .92, .3, 0, 0, 0, 'trim'], 'alloyd': ['#33363a', .8, .36, 0, 0, 0, 'trim'], 'wheelw': ['#d9d8d2', .1, .38, .3, 0, 0, 'trim'], 'chrome': ['#d8dadc', 1., .08, 0, 0, 0, 'trim'], 'reflect': ['#c9ccce', 1., .16, 0, 0, 0, 'trim'], 'bucket': ['#24262a', .7, .3, 0, 0, 0, 'trim'],
 'disc': ['#8a8886', .95, .34, 0, 0, 0, 'trim'], 'caliper': ['#a5281c', .1, .45, 0, 0, 0, 'trim'], 'exhaust': ['#8f8880', .95, .3, 0, 0, 0, 'trim'], 'soot': ['#0b0a0a', 0, .98, 0, 0, 0, 'trim'], 'under': ['#1d1b19', .1, .92, 0, 0, 0, 'trim'], 'frame': ['#161617', .3, .72, 0, 0, 0, 'trim'],
 'seat': ['#2c2b2b', 0, .93, 0, 0, 0, 'trim'], 'seatt': ['#5b4a38', 0, .9, 0, 0, 0, 'trim'], 'cabin': ['#141415', 0, .9, 0, 0, 0, 'trim'], 'liner': ['#4a4844', 0, .96, 0, 0, 0, 'trim'], 'dash': ['#1a1a1b', 0, .78, 0, 3, .0, 'trim'], 'gauge': ['#0d1214', 0, .4, 0, 3, 1., 'trim'], 'glow': ['#2b5a66', 0, .5, 0, 3, .5, 'trim'],
 'bedliner': ['#1e1e1e', 0, .96, 0, 0, 0, 'trim'], 'orange': ['#b8481a', 0, .55, 0, 0, 0, 'trim'], 'grey': ['#6d7274', 0, .6, 0, 0, 0, 'trim'], 'olive': ['#3f4634', 0, .7, 0, 0, 0, 'trim'], 'yellow': ['#c99a16', 0, .72, 0, 0, 0, 'trim'], 'red': ['#a11d14', 0, .45, 0, 0, 0, 'trim'], 'white': ['#d4d4cf', 0, .5, 0, 0, 0, 'trim'], 'teal': ['#167a80', 0, .4, .3, 0, 0, 'trim'], 'copper': ['#9a5a32', .9, .4, 0, 0, 0, 'trim'], 'plate': ['#d9dad6', 0, .5, 0, 6, .22, 'trim'],
 'radome': ['#c9cdca', 0, .62, 0, 0, 0, 'trim'], 'hull': ['#4e575b', .55, .52, 0, 0, 0, 'trim'], 'weld': ['#6b6a68', .8, .6, 0, 0, 0, 'trim'], 'bolt': ['#85888a', .9, .4, 0, 0, 0, 'trim'],
 'hled': ['#fff6e6', 0, .3, 0, 1, 9., 'trim'], 'hbulb': ['#ffe9c4', 0, .25, 0, 1, 14., 'trim'], 'drl': ['#f4f6ff', 0, .3, 0, 1, 3.4, 'trim'], 'tled': ['#ff2a16', 0, .35, 0, 2, 3.2, 'trim'], 'tref': ['#7d0f0a', .2, .3, 0, 2, .35, 'trim'], 'amber': ['#ff8a1c', 0, .35, 0, 4, 1.6, 'trim'], 'barled': ['#fff4dc', 0, .3, 0, 5, 5., 'trim'], 'rev': ['#dfe3e6', .1, .3, 0, 6, .12, 'trim'],
 'glass': ['#0a1210', 0, .03, 0, 0, 0, 'glass'], 'glassd': ['#050808', 0, .03, 0, 0, 0, 'glass'], 'lens': ['#c9d2d6', 0, .03, 0, 1, .12, 'glass'], 'lensr': ['#a00c08', 0, .05, 0, 2, .42, 'glass'], 'lensa': ['#c05a08', 0, .05, 0, 4, .4, 'glass'], 'radm': ['#101a1e', 0, .05, 0, 0, 0, 'glass'],
 'cream': ['#cfc3a4', 0, .6, 0, 0, 0, 'trim'], 'cargo': ['#d8d8d3', .15, .5, 0, 0, 0, 'trim'], 'skin': ['#6a4a38', 0, .8, 0, 0, 0, 'trim'], 'cloth': ['#23282c', 0, .95, 0, 0, 0, 'trim'],
}
xw = lambda g: g.rot(0, 0, -90)  # wheel parts: local y axis becomes the outward x axis

def tyre(c, r, w, rim, n=26, seg=36, lug=.013, style='at', letter=True):
    h = w/2; p = [(rim-.012, -h+.035), (rim+.006, -h+.016), (rim+.02, -h+.012), ((r+rim)/2, -h-.004), (r-.045, -h+.004), (r-.014, -h+.022), (r-lug, -h+.045), (r-lug+.002, 0), (r-lug, h-.045), (r-.014, h-.022), (r-.045, h-.004), ((r+rim)/2+.02, h+.004), ((r+rim)/2+.015, h+.0), ((r+rim)/2-.02, h+.002), (rim+.02, h-.012), (rim+.006, h-.016), (rim-.012, h-.035)]
    c.add(xw(lathe(p, seg, 30)), 'tyre', 'one'); pa = 360/n
    def lugb(x, a, wx, ln, tw=0, hh=lug, taper=.8):
        b = box(wx, hh+.012, ln, 0); V = b.V.copy(); top = V[:, 1] > 0; V[top, 0] *= taper; V[top, 2] *= taper; g = Geo(V, np.delete(b.F, [4, 5], 0)).rot(0, tw, 0).mv(0, r-hh/2-.006, 0); keep = g.shade(20); return keep.rot(a, 0, 0).mv(x)
    P = 2*pi*r/n
    for i in range(n):
        for s in (-1, 1):
            a = (i+(.25 if s > 0 else -.25))*pa
            if style == 'at': c.add(lugb(s*w*.40, a, w*.17, P*.62, s*8), 'tyre', 'one'); c.add(lugb(s*w*.225, a+pa*.42, w*.12, P*.74, -s*24), 'tyre', 'one')
            elif style == 'mud': c.add(lugb(s*w*.36, a, w*.26, P*.52, s*10), 'tyre', 'one'); c.add(lugb(s*w*.13, a+pa*.4, w*.2, P*.5, -s*32), 'tyre', 'one')
            else: c.add(lugb(s*w*.40, a, w*.15, P*.8, 0, lug, .9), 'tyre', 'one')
        if style in ('at', 'mud'): c.add(lugb(0, i*pa, w*.11, P*.66, 18), 'tyre', 'one')
        if style == 'mud':
            for s in (-1, 1): c.add(box(.012, .035, P*.5, 0).mv(s*(h-.004), r-.045, 0).rot((i+(.25 if s > 0 else -.25))*pa, 0, 0), 'tyre', 'one')
def rim_face(R, wins, dep, bev, dish, mat_n=40):
    """one-piece wheel face with windows; dish(r) pushes it along the axle"""
    g = prism(ngon(R, mat_n), dep, bev, wins); V = g.V.copy(); rr = np.hypot(V[:, 0], V[:, 1]); V[:, 2] += dish(rr); return Geo(V, g.F).shade(38).rot(0, 90, 0)
def sector(r0, r1, a0, a1, rad=.02, k=3, sk0=0, sk1=0):
    """rounded window between two radii and two angles (degrees)"""
    p = [(r*math.cos(math.radians(a)), r*math.sin(math.radians(a))) for r, a in [(r0, a0+sk0)]+[(r1, a0+(a1-a0)*t) for t in np.linspace(0, 1, 5)]+[(r0, a1-sk1)]]; return round2(p, [rad]+[rad]+[0]*3+[rad]+[rad], k)
def barrel(c, R, w, mat, seg=40, lip='alloy'):
    h = w/2; c.add(xw(lathe([(R-.006, -h+.02), (R-.03, -h+.05), (R-.045, 0), (R-.028, h-.05), (R-.016, h-.028)], seg, 60).flip()), mat, 'one')
    c.add(xw(lathe([(R-.03, h-.034), (R-.012, h-.026), (R-.002, h-.016), (R+.008, h-.012), (R+.013, h-.018), (R+.012, h-.03)][::-1], seg, 60)), lip, 'one')
def brake(c, R, x):
    c.add(xw(lathe([(R, -.012), (R, .012), (R*.52, .012), (R*.5, .045), (R*.2, .045)], 32, 30)).mv(x), 'disc', 'one'); c.add(xw(lathe([(R*.2, -.012), (R, -.012)], 32, 30)).mv(x), 'disc', 'one')
def hub(c, r, x, nuts=6, rn=None, mat='bolt', capm='steeld', cap=.028):
    rn = rn or r*1.55; c.add(xw(lathe([(r, 0), (r, cap*.7), (r-.006, cap), (0, cap+.004)], 20, 40)).mv(x), capm, 'one')
    for i in range(nuts): a = i*2*pi/nuts; c.add(xw(cyl(.0115, .022, 6, .003)).mv(x+.008, rn*math.sin(a), rn*math.cos(a)), mat, 'one')

def bucket(c, S, poly, depth, wall, back, side='both', o=-.006):
    """lamp housing: walls and floor behind an aperture"""
    P = ccw(clean(poly)); m = len(P); x = np.abs(S.map(P)[:, 0]) < 2e-3; keep = ~(x & np.roll(x, -1)); a = np.arange(m)[keep]; b = (a+1) % m; Pi = loop_offset(P, np.where(keep, depth*.22, 0)); p0, n0 = S.at(loop_offset(P, np.where(keep, .003, 0)), o, True); p1, _ = S.at(Pi, -depth, True); V = np.concatenate([p0, p1]); F = np.concatenate([np.c_[a, b, m+b], np.c_[a, m+b, m+a]])
    g = Geo(V, F); mid = V[:m].mean(0); f = np.cross(V[F[:, 1]]-V[F[:, 0]], V[F[:, 2]]-V[F[:, 0]])
    if ((mid-V[F].mean(1))*f).sum() < 0: g.F = g.F[:, ::-1]
    c.add(g.shade(50), wall, side); c.panel(S, Pi, back, gap=0, r=0, off=-depth, side=side)
def at_dir(S, k, a, v, off=0): p, n = S.at(S.T(k, a, S.v(v))[None], off, True); return p[0], n[0]
def spot(c, pos, r, led='hbulb', d=.05, ring='chrome', bowl='reflect', fwd=-1, side='both', n=20):
    """projector or reflector lamp facing forward (fwd=-1) or back"""
    q = lambda g: g.rot(-90 if fwd < 0 else 90, 0, 0).mv(*pos)
    c.add(q(lathe([(r*.38, -d*.8), (r*.75, -d*.45), (r*.93, 0)], n, 80).flip()), bowl, side); c.add(q(lathe([(r*.92, -.003), (r*.96, .005), (r*1.02, .003), (r*1.03, -.012)], n, 80).flip()), ring, side); c.add(q(ball(r*.42, 14, 5, 0, 90).sc(1, .55, 1).mv(0, -d*.78, 0)), led, side)
def ledbar(c, w, h, d, pos, cells, mat='satin', rx=0, side='one', led='barled', rows=1):
    """light bar: finned housing, reflector cells, clear face"""
    G = lambda g: g.rot(rx, 0, 0).mv(*pos); c.add(G(box(w, h, d, .008)), mat, side)
    for i in range(3): c.add(G(box(w*.98, .006, .02, 0).mv(0, -h*.28+i*h*.28, d/2+.008)), mat, side)
    cw = (w-.03)/cells; ch = (h-.022)/rows
    for i in range(cells):
        for j in range(rows):
            x = -w/2+.015+cw*(i+.5); y = -h/2+.011+ch*(j+.5); V = A((-cw*.47, -ch*.47, 0), (cw*.47, -ch*.47, 0), (cw*.47, ch*.47, 0), (-cw*.47, ch*.47, 0), (-.01, -.01, .018), (.01, -.01, .018), (.01, .01, .018), (-.01, .01, .018)); F = []
            for a in range(4): b = (a+1) % 4; F += [[a, a+4, b], [b, a+4, b+4]]
            c.add(G(Geo(V, F).shade(10).mv(x, y, -d/2-.0165)), 'reflect', side); c.add(G(Geo(V[4:], [[0, 2, 1], [0, 3, 2]]).shade().mv(x, y, -d/2-.0165)), led, side)
    fr = prism(rrect(w, h, .006, 1), .02, .003, [rrect(w-.016, h-.016, .004, 1)]).rot(0, 180, 0).mv(0, 0, -d/2); c.add(G(fr), mat, side)
def case(c, w, h, d, pos, mat, ry=0, side='one', latch='steeld'):
    """ribbed equipment case with latches and handle"""
    G = lambda g: g.rot(0, ry, 0).mv(*pos); y = h*.62; c.add(G(box(w, y, d, .018).mv(0, y/2, 0)), mat, side); c.add(G(box(w, h-y-.006, d, .02).mv(0, y+.006+(h-y-.006)/2, 0)), mat, side); c.add(G(box(w*.985, .02, d*.985, 0).mv(0, y+.002, 0)), 'gap', side); c.add(G(box(w+.012, .022, d+.012, .006).mv(0, y-.012, 0)), mat, side); c.add(G(box(w+.012, .02, d+.012, .006).mv(0, y+.017, 0)), mat, side)
    for i in range(3): x = (i-1)*w*.3; c.add(G(box(.035, .014, d*.9, .005).mv(x, h, 0)), mat, side)
    for s in (-1, 1):
        for f in (-1, 1): c.add(G(box(.05, .075, .016, .004).mv(s*w*.28, y, f*(d/2+.01))), latch, side); c.add(G(box(.03, y*.7, .012, .004).mv(s*w*.43, y*.42, f*(d/2+.003))), mat, side)
    c.add(G(tube(bend([(-.09, y*.55, d/2), (-.09, y*.55, d/2+.035), (.09, y*.55, d/2+.035), (.09, y*.55, d/2)], .02), .009, 6)), 'rubber', side)
def strap(c, pts, w=.035, mat='yellow', side='one'): c.add(tube(bend(pts, .03, 3), 0, prof=[(-w/2, 0), (-w/2, .004), (w/2, .004), (w/2, 0)], up=A(0, 1, 0) if True else None), mat, side)
def seat(c, x, z, y=.0, mat='seat', side='both', w=.5, head=True, h=.62):
    """bucket seat; y is the floor"""
    c.add(box(w, .14, .52, .05).rot(6, 0, 0).mv(x, y+.30, z), mat, side); c.add(box(w*.96, h, .13, .05).rot(14, 0, 0).mv(x, y+.32+h/2, z+.30), mat, side)
    for s in (-1, 1): c.add(box(.07, h*.72, .1, .03).rot(14, 0, 0).mv(x+s*w*.42, y+.32+h*.48, z+.23), mat, side); c.add(box(.07, .09, .46, .03).rot(6, 0, 0).mv(x+s*w*.42, y+.37, z), mat, side)
    if head: c.add(box(.27, .17, .1, .045).rot(10, 0, 0).mv(x, y+.37+h+.1, z+.40), mat, side); c.add(cyl(.006, .1, 6).mv(x-.06, y+.37+h, z+.385), 'steel', side); c.add(cyl(.006, .1, 6).mv(x+.06, y+.37+h, z+.385), 'steel', side)
    c.add(box(w*.8, .2, .46, .02).mv(x, y+.12, z), 'cabin', side)
def figure(c, x, z, y, cap=None, side='one', hands=None, hair='seat'):
    """belted-in crew, seen through glass: y is the seat top"""
    c.add(lathe([(.0, 0), (.15, .0), (.165, .15), (.185, .34), (.17, .44), (.09, .5), (.05, .52), (0, .52)], 14, 80).sc(1.15, 1, .72).rot(8, 0, 0).mv(x, y+.02, z+.04), 'cloth', side); c.add(cyl(.05, .1, 10).mv(x, y+.57, z+.1), 'skin', side); c.add(ball(.105, 14, 10).sc(.84, 1.14, .98).mv(x, y+.70, z+.085), 'skin', side)
    c.add(ball(.112, 14, 7, 5, 90).sc(.88, 1.1, 1.02).mv(x, y+.70, z+.095), cap or hair, side)
    if cap: c.add(box(.15, .012, .1, .005).rot(8, 0, 0).mv(x, y+.745, z-.055), cap, side)
    for s in (-1, 1): e = (x+s*.23, y+.17, z-.06); h = hands[0 if s < 0 else 1] if hands else (x+s*.1, y+.12, z-.32); c.add(tube(bend([(x+s*.19, y+.43, z+.06), e, h], .06), .042, 7), 'cloth', side)
def tie(c, a, b, r=.02, mat='frame', side='both', n=8): c.add(tube([a, b], r, n), mat, side)
def mirror(c, pos, w, h, d, mat, arm, side='both', glass='chrome'):
    """door mirror: moulded shell, sunken glass, stalk"""
    p = rrect(w, h, min(w, h)*.28, 4); x, y, z = pos; g = prism(p, d, d*.42); V = g.V.copy(); g = Geo(V, g.F).shade(70).rot(0, 180, 0).mv(x, y, z); c.add(g, mat, side); q = p*A((w-.03)/w, (h-.03)/h); c.add(prism(p, .012, .004, [q]).mv(x, y, z), 'plastic', side); Q, F, _ = cdt([ccw(q)], []); c.add(Geo(np.c_[Q, np.zeros(len(Q))], F).mv(x, y, z+.002), glass, side)
    c.add(tube(bend(arm, .04), .016, 8), 'plastic', side)
def exhaust(c, path, r, side='both', mat='exhaust'):
    P = bend(path, .12); c.add(tube(P, r, 12, cap=False), mat, side); e, d = P[-1], unit(P[-1]-P[-2]); L = .16
    c.add(aim(lathe([(r*1.2, -L), (r*1.28, -L+.01), (r*1.28, -.006), (r*1.2, 0), (r*1.12, -.006), (r*1.1, -L)], 18, 50), e, d), 'chrome', side); c.add(aim(disc(r*1.12, 14), e-d*L*.8, d), 'soot', side)
def running_gear(c, zf, zr, r, tr, y=None, yf=.62, w=.42, z0=-2.4, z1=2.5, leaf=True, rear='under'):
    """ladder frame, axles, springs, dampers, prop shaft, fuel tank"""
    y = y or r; c.add(box(.07, .13, z1-z0, .008).mv(w, yf, (z0+z1)/2), 'frame', 'both')
    for z in np.linspace(z0+.1, z1-.1, 5): c.add(box(w*2, .08, .06, 0).mv(0, yf, z), 'frame', 'one')
    for z, s in ((zf, 1), (zr, -1)):
        tie(c, (-tr, y, z), (tr, y, z), .045, 'frame', 'one', 10); c.add(ball(.15, 14, 8).sc(1, 1, .85).mv(.12 if s > 0 else 0, y, z), 'frame', 'one'); c.add(cyl(.09, .1, 14).rot(90, 0, 0).mv(.12 if s > 0 else 0, y, z-.02+.13*s), 'steeld', 'one')
        if leaf: c.add(tube(np.array([(w+.03, yf-.02-.13*math.sin(t*pi), z-.6+1.2*t) for t in np.linspace(0, 1, 7)]), 0, prof=[(-.03, -.02), (-.03, .02), (.03, .02), (.03, -.02)][::-1], up=A(0, 1, 0)), 'frame', 'both')
        else: c.add(coil(.055, .008, .26, 5, 7, 4).mv(w+.1, y+.06, z), 'frame', 'both')
        tie(c, (w+.09, y-.02, z+.1*s), (w-.02, yf+.28, z+.16*s), .026, 'yellow'); tie(c, (w+.09, y-.02, z+.1*s), (w+.03, yf+.12, z+.13*s), .034, 'steeld')
    tie(c, (.1, y+.02, zf+.1), (.02, y+.06, 0), .03, 'steeld', 'one'); tie(c, (.02, y+.06, 0), (0, y, zr-.1), .035, 'steeld', 'one'); c.add(box(.34, .22, .8, .03).mv(-.2, yf-.02, .55), 'under', 'one'); c.add(box(.4, .2, .6, .04).mv(0, yf, -.6), 'frame', 'one')
def arch_liner(c, zc, yc, R, x0, x1, a0=0, a1=180, side='both'):
    """dark tub inside a wheel arch, and its inner wall"""
    t = np.radians(np.linspace(a0, a1, 15)); k = len(t); V = np.concatenate([np.c_[np.full(k, x), yc+R*np.sin(t), zc+R*np.cos(t)] for x in (x1, x0)]); N = np.tile(np.c_[np.zeros(k), -np.sin(t), -np.cos(t)], (2, 1)); a = np.arange(k-1); F = np.concatenate([np.c_[a, a+1, k+a+1], np.c_[a, k+a+1, k+a]]); f = np.cross(V[F[:, 1]]-V[F[:, 0]], V[F[:, 2]]-V[F[:, 0]])
    c.add(Geo(V, F if (f*N[F[:, 0]]).sum() > 0 else F[:, ::-1], N), 'under', side); q = [(x0, yc+R*math.sin(a), zc+R*math.cos(a)) for a in t]; c.add(plate(q, .01, .002, hint=(9, yc, zc)), 'under', side)
def cap_ring(R, w, n=24): return xw(lathe([(R, 0), (R, w)], n))
