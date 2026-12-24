"""Skillet: home-built storm truck. Flat plate welded over a ladder frame, louvred snout, rolled roof cage and a cast-iron sense of humour."""
from parts import *
import kit as K_
from mudcat import cabin_front, hook, shackle, antenna, dome, anemo, mudflap, work_lamp
GR = .17
def skillet():
    plate = lambda pts, th=.012, bev=.004, holes=(), hint=None: K_.plate(pts, th, bev, holes, hint, GR if np.ptp(np.array(pts, float), 0).max() > .5 and th > .008 else 0)
    af, ar, r = -2.0, 1.90, .58; c = Car(MATS, [(1.06, af), (1.06, ar)], r); yc, R = .62, .72; P0 = 'paint'
    X0 = 1.20; yb, yt = 1.62, 2.34; xu = lambda y: X0-(y-yb)*.30; xl = lambda y: X0-(1-ss(.62, .95, y))*0-(max(.95-y, 0))*.18
    zw = lambda y: -1.55+(y-1.66)/(2.34-1.66)*.62  # windscreen rake
    zt = lambda y: 2.72-(max(y-1.62, 0))*.62       # tail slopes in above the waist
    T = .014; hint = (30, 1.5, 0)
    def side(pts, holes=(), th=T, mat=P0, up=False, bev=.005):
        q = lambda P: [((xu if up else xl)(y), y, z) for z, y in P]; c.add(plate(q(pts), th, bev, [q(h) for h in holes], hint), mat)
    arc = lambda q, a0, a1, n=11: [(q+R*math.cos(math.radians(a)), yc+R*math.sin(math.radians(a))) for a in np.linspace(a0, a1, n)]
    rr = lambda z0, z1, y0, y1, k=.04: [tuple(p) for p in round2([(z0, y0), (z1, y0), (z1, y1), (z0, y1)], k, 2)]
    # xl is flat above y=.95; the lower band is folded inwards, so split the side there
    y1 = .95; e = math.degrees(math.asin((y1-yc)/R)); g = .006
    fz = -2.86
    side([(fz, y1)]+arc(af, 180-e, e)+[(-1.16, y1), (-1.16, 1.612), (-1.42, 1.612), (fz+.06, 1.30)]); side([(-1.15, y1), (-.02, y1), (-.02, yb-g), (-1.15, yb-g)]); side([(-.01, y1), (ar-R*math.cos(math.radians(e)), y1)]+arc(ar, 180-e, e)[1:]+[(zt(y1), y1), (zt(yb), yb-g), (-.01, yb-g)])
    for z0, z1 in ((af+R+.03, -.02), (-.01, ar-R-.03)): side([(z0, .56), (z1, .56), (z1, y1-g), (z0, y1-g)])
    side([(ar+R+.03, .66), (2.66, .66), (2.69, y1-g), (ar+R*math.cos(math.radians(e))+.01, y1-g)])
    # upper sides: door, middle and rear plates with thick framed windows
    wd = [(-1.17, 1.76), (-.14, 1.76), (-.14, 2.16), (-.86, 2.16)]; wd = [tuple(p) for p in round2(wd, .05, 2)]; w2 = rr(.20, .86, 1.78, 2.14); w3 = rr(1.18, 1.84, 1.78, 2.14)
    side([(zw(yb+g)+.03, yb+g), (-.02, yb+g), (-.02, yt-.08), (zw(yt-.08)+.03, yt-.08)], [wd], up=True); side([(-.01, yb+g), (1.01, yb+g), (1.01, yt-.08), (-.01, yt-.08)], [w2], up=True); side([(1.02, yb+g), (zt(yb+g), yb+g), (zt(yt-.08), yt-.08), (1.02, yt-.08)], [w3], up=True); side([(zw(yt-.07)+.03, yt-.07), (zt(yt-.07), yt-.07), (zt(yt), yt), (zw(yt)+.03, yt)], up=True)
    for w in (wd, w2, w3):
        q = np.array(w); m = q.mean(0); o = lambda k, dx=0: [(xu(y)+dx, y, z) for z, y in ccw(q)+np.sign(ccw(q)-m)*k]
        c.add(plate(o(.045, .014), .014, .004, [o(-.012, .014)], hint), 'steeld'); c.add(plate(o(-.005, -.012), .004, .001, (), hint), 'glassd'); z0, y0 = q.min(0)-.022; z1, y2 = q.max(0)+.022
        for t in np.linspace(0, 1, 7):
            for a, b in (((z0+(z1-z0)*t, y0) if 1 else 0, 0), ((max(z0+(z1-z0)*t, z0+(.30 if w is wd else 0)), y2), 0)): c.add(cyl(.0095, .010, 6, .003).rot(0, 0, -90-16.7).mv(xu(a[1])+.017, a[1], a[0]), 'bolt')
        for k in range(1, 4): y = y0+.022+(y2-y0-.044)*k/4; zs = z0+.03+(.31*(y-1.78)/.38 if w is wd else 0); c.add(tube([(xu(y)+.045, y, zs), (xu(y)+.045, y, z1-.03)], .0085, 6), 'satin'); [c.add(box(.05, .03, .02, .004).mv(xu(y)+.03, y, z), 'satin') for z in (zs, z1-.03)]
    # front: windscreen plate in two panes, bonnet, snout with louvres
    fy = lambda x, y, z=None: (x, y, zw(y)); w = [(.05, 1.75), (1.02, 1.75), (.86, 2.22), (.05, 2.22)]; w = [tuple(p) for p in round2(w, .05, 2)]; tp = xu(yt)
    c.add(plate([fy(0, yb), fy(xu(yb), yb), fy(tp, yt), fy(0, yt)], T, .004, [[fy(*p) for p in w]], (0, 5, -20)), P0)
    n = unit(np.cross(A(1, 0, 0), A(0, .68, .62))); n = n if n[2] < 0 else -n; q = np.array(w); m = q.mean(0); oo = lambda k, d: [tuple(A(*fy(*p))+n*d) for p in ccw(q)+np.sign(ccw(q)-m)*k]
    c.add(plate(oo(.035, .014), .014, .004, [oo(-.014, .014)], (0, 5, -20)), 'steeld'); c.add(plate(oo(-.005, -.014), .004, .001, (), (0, 5, -20)), 'glass')
    for t in np.linspace(0, 1, 8):
        for y in (1.728, 2.243): x = .04+(1.02-(y-1.75)*.34-.03)*t; c.add(aim(cyl(.0095, .010, 6, .003), A(*fy(x, y))+n*.016, n), 'bolt')
    hy = lambda z: 1.40+(z-fz)*(1.645-1.40)/(-1.55-fz); hx = lambda z: 1.0+(z-fz)*(.18)/(1.31); H = lambda x, z: (x, hy(z), z)
    lv = [[H(.16, z), H(.52, z), H(.52, z+.055), H(.16, z+.055)] for z in np.arange(-2.52, -2.0, .13)]
    c.add(plate([H(0, fz), H(.86, fz), H(1.02, -1.56), H(0, -1.56)], T, .005, lv, (0, 30, -8)), P0); c.add(plate([(.865, hy(fz), fz), (X0-.002, 1.305, fz+.06), (X0-.002, 1.614, -1.42), (X0-.002, 1.602, -1.50), (1.022, hy(-1.565), -1.565)], T, .005, (), (9, 30, -4)), P0)
    for l in lv: z = l[0][2]; c.add(plate([(.15, hy(z)+.026, z-.012), (.53, hy(z)+.026, z-.012), (.53, hy(z+.06)-.004, z+.062), (.15, hy(z+.06)-.004, z+.062)], .006, .002, (), (0, 30, 6)), P0); c.add(box(.38, .02, .06, 0).mv(.34, hy(z)-.03, z+.03), 'gap')
    nz = fz-.14; gh = [(0, .98, 0), (.44, .98, 0), (.44, 1.22, 0), (0, 1.22, 0)]; NZ = lambda y: fz+(1.40-y)/(1.40-.86)*-.14*1.0
    lh = [(x*1.0+.70, y+1.10) for x, y in ngon(.135, 24)]; F = lambda x, y: (x, y, NZ(y))
    c.add(plate([F(0, .86), F(.90, .86), F(.88, 1.39), F(0, 1.39)], T, .005, [[F(x, y) for x, y, _ in gh], [F(x, y) for x, y in lh]], (0, 2, -30)), P0); c.add(plate([(.905, .86, NZ(.86)), (X0-.02, .86, -2.86), (X0-.005, 1.30, -2.80), (.885, 1.39, NZ(1.39))], T, .005, (), (20, 2, -30)), P0)
    c.add(box(.95, .30, .02, 0).mv(0, 1.10, NZ(1.1)+.075), 'gap', 'one')
    for i in range(6): y = 1.0+i*.041; c.add(box(.90, .012, .05, .003).rot(25, 0, 0).mv(0, y, NZ(y)+.03), 'steeld', 'one')
    spot(c, (.70, 1.10, NZ(1.10)+.028), .118, 'hbulb', .075, n=26); c.add(ball(.120, 24, 3, 62, 90).sc(1, .45, 1).rot(-90, 0, 0).mv(.70, 1.10, NZ(1.10)+.045), 'lens'); c.add(torus(.142, .012, 28, 6).rot(90, 0, 0).mv(.70, 1.10, NZ(1.10)-.004), 'steeld'); [tie(c, (.70+a, 1.10-.135, NZ(1.10)-.035), (.70+a, 1.10+.135, NZ(1.10)-.035), .0055, 'satin', 'both', 5) for a in (-.05, .05)]; c.add(box(.10, .045, .03, .008).mv(1.05, 1.06, -2.90), 'amber')
    c.add(plate([(0, .60, -2.90), (1.08, .60, -2.86), (1.12, .855, -2.90), (0, .855, -3.0)], T, .004, (), (0, 0, -30)), 'steeld')
    # snow-plough style nose guard: pipe hoop with mesh, winch, hooks, tyre-tread bumper
    for y, z, w_, rad in ((.70, -3.16, 1.02, .042), (.92, -3.20, .96, .034)): c.add(tube(bend([(-w_, y, z+.24), (-w_*.72, y, z), (w_*.72, y, z), (w_, y, z+.24)], .12, 4), rad, 10), 'satin', 'one')
    for x in (.30, .66): c.add(tube(bend([(x, .60, -3.0), (x, .66, -3.17), (x, .92, -3.205), (x, 1.02, -3.12), (x, 1.03, -2.99)], .06), .024, 8), 'satin')
    c.add(box(.62, .15, .14, .02).mv(0, .80, -3.05), 'satin', 'one'); c.add(cyl(.055, .30, 16).rot(0, 0, 90).mv(0, .80, -3.13), 'steel', 'one'); hook(c, (0, .70, -3.24), 'red'); [shackle(c, (x, .62, -3.17), -1) for x in (.50,)]
    for x in np.linspace(-.6, .6, 9): c.add(tube([(x, .70, -3.16), (x, .92, -3.2)], .006, 4, cap=False), 'satin', 'one') if abs(x) > .32 else None
    # roof: plate, rolled cage, camera dome, rack of lamps
    c.add(plate([(0, yt, zw(yt)+.0), (tp, yt, zw(yt)+.0), (tp, yt, zt(yt)), (0, yt, zt(yt))], T, .006, (), (0, 30, 0)), P0)
    for z in np.arange(-.75, 2.2, .245): c.add(cyl(.011, .010, 6, .003).mv(tp-.05, yt+.004, z), 'bolt'); c.add(cyl(.011, .010, 6, .003).rot(0, 0, -106.7).mv(xu(yt-.035)+.006, yt-.035, z), 'bolt')
    ry = yt; cg = bend([(tp-.06, ry, -.72), (tp-.06, ry+.15, -.62), (tp-.06, ry+.15, 2.12), (tp-.06, ry, 2.22)], .10); c.add(tube(cg, .021, 8), 'satin')
    for z in (-.60, .02, 1.28, 2.08): tie(c, (-tp+.06, ry+.15, z), (tp-.06, ry+.15, z), .017, 'satin', 'one'); 
    [tie(c, (tp-.06, ry, z), (tp-.06, ry+.15, z), .015, 'satin') for z in (.02, .66, 1.28)]
    zc = .66; c.add(lathe([(.50, 0), (.50, .03), (.44, .05), (.44, .15), (.47, .165), (.47, .20), (.41, .21)], 36).mv(0, ry, zc), 'steeld', 'one'); [c.add(cyl(.013, .014, 6, .003).mv(.47*math.cos(a), ry+.036, zc+.47*math.sin(a)), 'bolt', 'one') for a in np.arange(14)*pi/7]
    c.add(lathe([(.415*math.cos(t), .20+.40*math.sin(t)) for t in np.radians(np.linspace(0, 90, 9))], 30, 80).mv(0, ry, zc), 'radm', 'one'); c.add(torus(.418, .012, 36, 5).mv(0, ry+.205, zc), 'steel', 'one'); [c.add(tube([(.42*math.cos(t)*math.cos(a), ry+.20+.405*math.sin(t), zc+.42*math.cos(t)*math.sin(a)) for t in np.radians(np.linspace(0, 180, 11))], .009, 5), 'steeld', 'one') for a in (pi/4, 3*pi/4)]
    c.add(cyl(.38, .02, 24).mv(0, ry+.19, zc), 'cabin', 'one'); c.add(box(.10, .16, .10, .01).mv(0, ry+.27, zc), 'plastic', 'one'); c.add(box(.13, .13, .30, .015).rot(-8, 14, 0).mv(0, ry+.41, zc-.02), 'grey', 'one'); c.add(cyl(.052, .12, 18).rot(-98, 0, 0).rot(0, 14, 0).mv(-.045, ry+.435, zc-.22), 'plastic', 'one'); c.add(disc(.045, 16).rot(-98, 0, 0).rot(0, 14, 0).mv(-.06, ry+.443, zc-.281), 'chrome', 'one'); c.add(box(.02, .03, .01, 0).mv(.03, ry+.45, zc+.135), 'tled', 'one')
    ledbar(c, 1.34, .085, .08, (0, ry+.20, -.72), 22); [work_lamp(c, (x, ry+.21, 2.14)) for x in (-.62, .62)]; [work_lamp(c, (x, ry+.21, z)) for x, z in ()]
    antenna(c, (.72, ry+.01, -.35), 1.0, .06); antenna(c, (-.72, ry+.01, .05), .7, .05); antenna(c, (-.72, ry+.01, -.30), .35, 0); anemo(c, (.80, ry+.18, 1.86), .52, 'one')
    sp = Car(MATS); tyre(sp, .50, .30, .26, 14, 20, style='road'); [c.add(q.rot(0, 0, 90).mv(-.18, ry+.20, 1.70), m_, 'one') for q, m_, _ in sp.parts]; c.add(cyl(.24, .05, 20).mv(-.18, ry+.22, 1.70), 'steeld', 'one'); case(c, .42, .2, .7, (.52, ry+.02, -.28), 'olive', 0); case(c, .34, .24, .34, (.50, ry+.02, 1.55), 'orange', 6)
    # tail: sloped upper plate, door with porthole, ladder, lamps, bumper
    tz = lambda x, y: (x, y, zt(y)); ph = lambda R_, d=0: [(x, y+2.0, zt(y+2.0)+d) for x, y in ngon(R_, 26)]
    phh = [(x, y, z) for x, y, z in ph(.17) if True]; ny = unit(A(0, .62, 1.))
    c.add(plate([(-xu(yb), yb+g, zt(yb+g)), (xu(yb), yb+g, zt(yb+g)), (tp, yt, zt(yt)), (-tp, yt, zt(yt))], T, .004, [phh], (0, 5, 30)), P0, 'one')
    rg = lathe([(.23, 0), (.23, .018), (.215, .028), (.165, .028), (.155, .016), (.155, 0)], 30); c.add(aim(rg, A(0, 2.0, zt(2.0)), ny), 'steeld', 'one'); c.add(aim(ball(.158, 26, 3, 66, 90).sc(1, .35, 1), A(0, 2.0, zt(2.0))-ny*.045, ny), 'glassd', 'one')
    for a in np.arange(10)*pi/5: u = A(1, 0, 0); v = np.cross(ny, u); c.add(aim(cyl(.0105, .012, 6, .003), A(0, 2.0, zt(2.0))+u*.192*math.cos(a)+v*.192*math.sin(a)+ny*.030, ny), 'bolt', 'one')
    zr = lambda y: 2.72-(1.62-y)*-.0+(0 if y > .95 else -(.95-y)*.1); dz = 2.72
    tl = [(1.0+x*.5, 1.31+y*.5) for x, y in ngon(.0001, 4)]
    lampH = lambda y: [(x+1.045, q+y, dz) for x, q in ngon(.082, 16)]
    c.add(plate([(.66, .80, dz), (xl(1.)-.002, .80, dz), (X0-.002, yb-g, dz), (.66, yb-g, dz)], T, .005, [lampH(1.40), lampH(1.20), lampH(1.02)], (0, 1, 30)), P0); c.add(plate([(-.65, .80, dz), (.65, .80, dz), (.65, yb-g, dz), (-.65, yb-g, dz)], T, .006, (), (0, 1, 30)), P0, 'one')
    for y, bowl, led, ln in ((1.40, 'tref', 'tled', 'lensr'), (1.20, 'tref', 'tled', 'lensr'), (1.02, 'reflect', 'rev', 'lens')): c.add(lathe([(.05, -.04), (.084, 0)], 14).flip().rot(90, 0, 0).mv(1.045, y, dz), bowl); c.add(cyl(.05, .01, 16).rot(90, 0, 0).mv(1.045, y, dz-.035), led); c.add(ball(.080, 14, 2, 60, 90).sc(1, .4, 1).rot(90, 0, 0).mv(1.045, y, dz-.018), ln); c.add(torus(.088, .009, 16, 4).rot(90, 0, 0).mv(1.045, y, dz+.003), 'steeld')
    for y in (.95, 1.45): c.add(box(.10, .07, .035, .008).mv(-.66, y, dz+.018), 'steeld', 'one'); c.add(cyl(.014, .12, 8).mv(-.66, y, dz+.034), 'steel', 'one')
    c.add(tube(bend([(.50, 1.08, dz), (.50, 1.08, dz+.06), (.50, 1.34, dz+.06), (.50, 1.34, dz)], .03), .013, 7), 'satin', 'one'); c.add(box(.07, .05, .02, .006).mv(.50, 1.21, dz+.012), 'steeld', 'one')
    for x in (-.52, -.24): c.add(tube(bend([(x, .72, dz+.03), (x, .76, dz+.09), (x, 1.62, dz+.09), (x, yt+.15, zt(yt)+.06), (x, yt+.15, zt(yt)-.10)], .08), .015, 7), 'satin', 'one')
    [tie(c, (-.52, y, dz+.09-(max(y-1.62, 0))*.70), (-.24, y, dz+.09-(max(y-1.62, 0))*.70), .012, 'satin', 'one', 6) for y in np.arange(.86, 2.4, .25)]
    E = Shell(1.8, curve((.52, 2.94), (.58, 2.97), (.74, 2.97), (.78, 2.94)), 1.17, .1, .05, .78, .02, None, .2); pr = E.path([('R', .19, .585, .01), ('R', 0, .585), ('R', 0, .72), ('R', .19, .72, .01)]); c.panel(E, E.path([('S', 2.66, .52), ('R', 0, .52), ('R', 0, 'top+.01'), ('S', 2.66, 'top+.01')]), 'steeld', [pr], r=.006, depth=.04); c.panel(E, E.path([('S', 2.6, 'top+.01'), ('R', 0, 'top+.01'), ('R', 0, 'top+.20'), ('S', 2.6, 'top+.20')]), 'steeld', r=0, gap=0); c.panel(E, pr, 'gap', gap=0, r=0, off=-.03)
    c.add(box(.33, .125, .006, .002).mv(0, .652, 2.952), 'plate', 'one'); c.decal(Flat((0, .652, 2.9565), (1, 0, 0), (0, 1, 0)), ('F', -.16, -.06), ('F', .16, -.06), ('F', .16, .06), ('F', -.16, .06), 'plate2', (1, 1), side='one'); W_ = Flat((0, .65, 2.9705), (1, 0, 0), (0, 1, 0)); [c.decal(W_, ('F', x, -.075), ('F', x+.62, -.075), ('F', x+.62, .075), ('F', x, .075), 'skwarn', (1, 1), .001, 'one') for x in (-.98, .36)]
    c.add(box(.08, .08, .24, .006).mv(0, .47, 2.86), 'satin', 'one'); [shackle(c, (x, .56, 2.98), 1) for x in (.28,)]
    # weld beads along the plate edges, hinges, handles, steps, jerrycans
    def bead(a, b, rad=.009): c.add(tube([a, b], rad, 5, cap=False), 'weld')
    bead((X0+.001, yb, -1.42), (X0+.001, yb, zt(yb))); bead((tp+.003, yt-.002, zw(yt)), (tp+.003, yt-.002, zt(yt))); bead((xu(yb), yb, zw(yb)-.004), (tp, yt, zw(yt)-.004)); bead((xu(yb), yb, zt(yb)), (tp, yt, zt(yt))); bead((X0, .95, dz), (X0, yb, dz)); bead((.88, 1.395, NZ(1.39)), (.902, .86, NZ(.86))); bead((0, 1.395, fz-.001), (.88, 1.395, fz-.001)); bead((0, yt, zt(yt)), (tp, yt, zt(yt))); bead((0, yb, dz), (X0, yb, dz)); bead((X0-.002, 1.30, -2.80), (X0-.004, 1.614, -1.42))
    for z in (-1.02, -1.02): 
        for y in (1.10, 1.48): c.add(box(.03, .05, .13, .006).mv(X0+.012, y, -1.15), 'steeld'); c.add(cyl(.013, .075, 8).mv(X0+.03, y, -1.15), 'steel')
        break
    c.add(tube(bend([(X0, 1.30, -.28), (X0+.055, 1.30, -.28), (X0+.055, 1.30, -.12), (X0, 1.30, -.12)], .03), .011, 7), 'steel'); c.add(box(.012, .10, .22, .004).mv(X0+.006, 1.30, -.20), 'steeld')
    c.add(tube(bend([(X0-.14, .56, -1.05), (X0+.02, .42, -1.02), (X0+.02, .42, -.08), (X0-.14, .56, -.05)], .05), .022, 8), 'satin'); c.add(box(.13, .02, .86, .004).mv(X0-.04, .43, -.55), 'steeld')
    for z in (.30, .54): c.add(box(.13, .40, .20, .025).mv(X0+.075, 1.27-.02, z), 'olive' if z < .4 else 'red', 'one'); c.add(box(.02, .27, .12, .008).mv(X0+.143, 1.25, z), 'olive' if z < .4 else 'red', 'one'); c.add(cyl(.022, .04, 8).mv(X0+.075, 1.47, z-.05), 'plastic', 'one')
    c.add(box(.16, .03, .50, .004).mv(X0+.08, 1.035, .42), 'steeld', 'one'); c.add(box(.012, .035, .52, .004).mv(X0+.155, 1.28, .42), 'yellow', 'one'); c.add(box(.10, .55, .02, .004).mv(X0+.05, 1.25, .175), 'steeld', 'one') if False else None
    c.add(plate([(X0+.012, 1.02, .22), (X0+.012, 1.02, 1.02), (X0+.012, 1.30, 1.02), (X0+.012, 1.30, .22)], .012, .003, (), hint), 'steeld', 'L') if False else None
    c.add(tube(bend([(-X0-.03, 1.05, .15), (-X0-.03, 1.05, .95)], .1), .03, 8), 'orange', 'one'); [c.add(box(.05, .03, .04, .004).mv(-X0-.015, 1.05, z), 'satin', 'one') for z in (.25, .85)]; c.add(box(.03, .14, .20, .01).mv(-X0-.03, 1.05, .15), 'steeld', 'one')  # shovel
    mirror(c, (1.40, 1.80, -1.18), .19, .30, .08, 'satin', [(1.17, 1.70, -1.18), (1.30, 1.70, -1.18), (1.36, 1.74, -1.17)]); mudflap(c, 1.04, ar+R+.05, .36, .66, .42); mudflap(c, 1.04, af+R+.04, .32, .62, .36)
    # arches: folded lip and liner
    for q in (af, ar):
        a = np.radians(np.linspace(180-e-3, e+3, 13)); ps = np.c_[np.full(13, X0+.03), yc+(R+.005)*np.sin(a), q+(R+.005)*np.cos(a)]; c.add(tube(ps, 0, prof=[(-.07, -.012), (.05, -.012), (.05, .012), (-.07, .012)], up=A(1, 0, 0)), 'steeld') if False else c.add(tube(ps, .022, 7), 'steeld'); arch_liner(c, q, yc, R+.01, .62, X0-.01, -8, 188)
        for t in np.radians(np.linspace(150, 30, 6)): c.add(cyl(.012, .012, 6, .003).rot(0, 0, -90).mv(X0+.006, yc+(R+.065)*math.sin(t), q+(R+.065)*math.cos(t)), 'bolt')
    # inside
    fl = .92; c.add(box(2.2, .04, 4.2, 0).mv(0, fl, .55), 'cabin', 'one'); L = lambda pts, h_: c.add(plate(pts, .004, 0.0005, (), h_), 'cabin')
    c.add(box(.02, .70, 4.2, 0).mv(X0-.05, 1.28, .55), 'cabin'); c.add(box(1.88, .02, 2.75, 0).mv(0, yt-.04, .55), 'liner', 'one'); c.add(box(2.2, .70, .02, 0).mv(0, 1.27, 1.95), 'cabin', 'one'); c.add(box(1.92, .68, .02, 0).mv(0, 1.95, 1.95), 'cabin', 'one')
    for z in (.02+.06, 1.02): c.add(plate([(X0-.04, yb, z-.06), (X0-.04, yb, z+.08), (xu(yt)-.03, yt-.03, z+.08), (xu(yt)-.03, yt-.03, z-.06)], .02, .003, (), (-9, 2, z)), 'steeld')
    seat(c, .52, -.55, fl, 'seat', h=.66); cabin_front(c, -1.38, 1.66, 1.0, -.52, fl); figure(c, -.52, -.50, fl+.36, None, hands=[(-.62, 1.57, -.95), (-.42, 1.57, -.95)]); seat(c, .50, .62, fl, 'seat', 'both', .5, True, .6)
    c.add(box(.5, .04, .9, .008).mv(-.62, 1.62, 1.35), 'plasticg', 'one'); c.decal(Flat((0, 1.92, 1.935), (1, 0, 0), (0, 1, 0)), ('F', -.40, -.13), ('F', -.02, -.13), ('F', -.02, .13), ('F', -.40, .13), 'screen', (1, 1), 0, 'one'); c.decal(Flat((0, 1.92, 1.935), (1, 0, 0), (0, 1, 0)), ('F', .04, -.13), ('F', .42, -.13), ('F', .42, .13), ('F', .04, .13), 'laptop', (1, 1), 0, 'one')
    running_gear(c, af, ar, r, .92, yf=.72, w=.46, z0=-2.8, z1=2.7); exhaust(c, [(.42, .62, .2), (.48, .60, 1.2), (.56, .74, 1.9), (.62, .50, 2.5), (.62, .47, 2.98)], .036); c.add(plate([(-.8, .55, -2.9), (.8, .55, -2.9), (.8, .52, -1.4), (-.8, .52, -1.4)], .01, .002, (), (0, -9, -2)), 'steeld', 'one')
    # pictures
    S = Flat((X0+.0015, 0, 0), (0, 0, -1), (0, 1, 0)); c.decal(S, ('F', .10, 1.04), ('F', 1.05, 1.04), ('F', 1.05, 1.23), ('F', .10, 1.23), 'skname', (1, 1), .002); c.decal(S, ('F', -1.06, 1.04), ('F', -.42-.0, 1.04), ('F', -.42, 1.35), ('F', -1.06, 1.35), 'skart', (1, 1), .002, 'L'); c.decal(S, ('F', -2.62+.0, 1.12), ('F', -2.62+.62, 1.12) if False else ('F', -2.45, 1.12), ('F', -2.45, 1.2), ('F', -2.62, 1.2), 'skwarn', (1, 1), .002)
    c.decal(Flat((0, 0, dz+.0015), (1, 0, 0), (0, 1, 0)), ('F', -.16, .86), ('F', .46, .86), ('F', .46, .985), ('F', -.16, .985), 'skname', (1, 1), .002, 'one'); c.decal(Flat((0, 0, dz+.0015), (1, 0, 0), (0, 1, 0)), ('F', -.14, 1.14), ('F', .42, 1.14), ('F', .42, 1.42), ('F', -.14, 1.42), 'skart', (1, 1), .002, 'one')
    def dirt(V, N, a):
        x, y, z = V.T; d = .68*ss(1.25, .55, y)+.2*ss(1.8, 1.0, y)
        for q in (af, ar): d += .7*ss(q+R-.05, q+R+.08, z)*ss(q+R+1.1, q+R, z)*ss(1.4, .65, y)
        d += .45*ss(2.6, 2.9, z)*ss(2.0, .7, y)+.5*(1-a)*ss(2.0, 1.2, y); return d
    return c, dirt
def wheel_skillet():
    c = Car(MATS); R = .285; tyre(c, .58, .36, R, 22, 36, .018, 'mud'); barrel(c, R, .34, 'steeld', 36, 'steel'); brake(c, R*.7, -.03)
    c.add(rim_face(R-.012, [[(x+R*.62*math.cos(a), y+R*.62*math.sin(a)) for x, y in ngon(.030, 12)] for a in np.arange(8)*pi/4], .014, .004, lambda r: .115-.05*ss(R*.45, R*.2, r)+.02*ss(R*.8, R*.98, r), 40), 'steeld', 'one'); hub(c, .055, .07, 8, .088, 'chrome', 'steeld', .07)
    for i in range(16): a = i*22.5*pi/180; c.add(xw(cyl(.0095, .014, 6, .002)).mv(.168, (R-.008)*math.sin(a), (R-.008)*math.cos(a)), 'bolt', 'one')
    return c
