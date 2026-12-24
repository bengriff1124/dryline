"""Mudcat: lifted work pickup, extended cab, bed full of storm gear."""
from parts import *
def mudcat():
    zf, zr, r = -1.75, 1.70, .5; c = Car(MATS, [(.88, zf), (.88, zr)], r); yc, R = .53, .615
    slope = lambda z: -.085*ss(-1.1, -2.65, z)
    def ffd(P):
        x, y, z = P.T; k = x/.95; w = ss(-1.75, -2.6, z); f = np.zeros(len(x))
        for q in (zf, zr): d = np.hypot(z-q, y-yc); f = np.maximum(f, .022*ss(R+.15, R+.02, d)*ss(.45, .75, y))
        x = x*(1-.045*ss(-1.0, -2.75, z))+f*ss(.7, .95, x); return np.stack([x, y+slope(z)*ss(.8, 1.34, y)+.028*(1-k*k)*ss(1.1, 1.36, y)*ss(-.9, -1.4, z), z-.085*(1-k*k)*w], -1)
    hw = curve((.5, .925), (.62, .95), (.8, .976), (1.0, .988), (1.105, .99), (1.135, .98), (1.25, .972), (1.36, .955))
    B = Shell(curve((.5, -2.60), (.85, -2.635), (1.0, -2.655), (1.2, -2.65), (1.36, -2.60)), .87, hw, .15, .05, 1.36, .045, ffd, .13, [.68, .77, .87, .97, 1.05, 1.105, 1.135, 1.21, 1.29]); top = 'top+.045'; B.arcs = [(zf, yc, R, .15)]
    # ---- nose
    lampP = B.path([('F', .56, .975, .02), ('C', .62, .975, .02), ('C', .62, 1.225, .03), ('F', .54, 1.225, .02)]); gr = B.path([('F', 0, .925), ('F', .50, .925, .03), ('F', .485, 1.225, .03), ('F', 0, 1.225)]); mk = B.path([('C', .70, .985, .012), ('C', 1.0, .985, .012), ('C', 1.0, 1.21, .012), ('C', .70, 1.21, .012)], .03)
    c.panel(B, B.path([('F', 0, .86), ('C', 1.12, .86), ('C', 1.12, 1.265), ('F', 0, 1.265)]), 'paint', [lampP, gr, mk], depth=.03)
    c.panel(B, B.path([('F', 0, 1.265), ('C', 1.12, 1.265), ('C', 1.12, top), ('F', 0, top)]), 'paint')
    c.panel(B, B.path([('F', 0, .905), ('F', .52, .905, .03), ('F', .505, 1.245, .03), ('F', 0, 1.245)]), 'gloss', [gr], gap=.0, r=.008, off=.014, depth=.03, seal=False)
    c.panel(B, gr, 'gap', r=0, gap=0, off=-.075)
    for i in range(6): y = .96+i*.046; c.trim(B, [('F', 0, y), ('F', .492, y)], .02, .03, 'plasticg', -.045, c=.007)
    for x in (.0, .17, .34): c.trim(B, [('F', x, .93), ('F', x*.985, 1.22)], .014, .014, 'plastic', -.04)
    bucket(c, B, lampP, .10, 'bucket', 'bucket')
    for x, rr in ((.655, .062), (.80, .062)): p, n = at_dir(B, 'F', x, 1.10, -.045); spot(c, p, rr, 'hbulb', .06)
    c.trim(B, [('F', .585, 1.0), ('C', .50, 1.0), ('C', .50, 1.17)], .014, .012, 'drl', -.03, step=.03)
    c.panel(B, lampP, 'lens', gap=.003, r=0, off=-.004); bucket(c, B, mk, .03, 'bucket', 'reflect'); c.panel(B, mk, 'lensa', gap=.002, r=0, off=-.002)
    # ---- wings, doors, cab corner
    c.panel(B, B.path([('C', 1.12, .765), ('arc', zf, yc, R, 157.5, 8), ('S', -1.02, .612), ('S', -1.02, top), ('C', 1.12, top)]), 'paint', depth=.035)
    c.panel(B, B.path([('S', -1.02, .612, .02), ('S', .07, .612, .02), ('S', .07, top), ('S', -1.02, top)]), 'paint'); c.panel(B, B.path([('S', .07, .612), ('D', .9, .612), ('D', .9, top), ('S', .07, top)]), 'paint')
    c.panel(B, B.path([('R', .92, .6), ('R', 0, .6), ('R', 0, 1.3), ('R', .92, 1.3)]), 'paint', r=0, gap=0); c.trim(B, [('S', -1.13, .585), ('S', .86, .585)], .06, .012, 'plastic', -.02)
    c.trim(B, [('S', -2.36, .90), ('S', -2.33, .90)], .02, .004, 'plastic')
    for z0, z1 in ((-1.0, .055), (.085, .85)): c.trim(B, [('S', z0, .86), ('S', z1, .86)], .05, .011, 'plastic', c=.005)
    # bolt-on arch flares
    for q, S, z0 in ((zf, B, None), (zr, None, None)):
        pass
    # ---- bonnet
    K = Top(lambda x, z: 1.36+.03*ss(.42, .30, np.abs(x))*ss(-1.45, -1.62, z)*ss(-2.6, -2.2, z)+.006*ss(.78, .74, np.abs(x)), ffd, .115); xh = .955-.045-.05
    c.panel(K, K.path([('F', 0, -2.60+.045+.045), ('F', xh-.06, -2.51), ('F', xh, -2.45), ('F', xh, -1.36), ('F', 0, -1.36)]), 'paint', [K.path([('F', .10, -1.93, .02), ('F', .27, -1.93, .02), ('F', .27, -1.70, .02), ('F', .10, -1.70, .02)])])
    vent = K.path([('F', .10, -1.93, .02), ('F', .27, -1.93, .02), ('F', .27, -1.70, .02), ('F', .10, -1.70, .02)]); c.panel(K, vent, 'gap', gap=0, r=0, off=-.03)
    for i in range(5): z = -1.90+i*.044; c.trim(K, [('F', .105, z), ('F', .265, z)], .028, .014, 'plastic', -.014)
    c.panel(K, K.path([('F', 0, -1.355), ('F', xh+.02, -1.355), ('F', xh+.02, -1.18), ('F', 0, -1.18)]), 'plastic', off=-.012, r=.004)
    # ---- cab above the waist
    def gfd(P): x, y, z = P.T; k = x/.85; return np.stack([x, y+.034*(1-k*k)*ss(1.6, 2.02, y), z-.085*(1-k*k)*ss(.4, -.6, z)+.02*(1-k*k)*ss(.2, .7, z)], -1)
    G = Shell(curve((1.28, -1.37), (1.36, -1.30), (2.02, -.70)), curve((1.3, .85), (2.02, .77)), curve((1.28, .912), (1.36, .902), (1.62, .862), (1.85, .812), (2.02, .765)), .085, .07, 2.03, .055, gfd, .17)
    ws = G.path([('F', 0, 1.40), ('F', .785, 1.40, .05), ('F', .69, 1.945, .05), ('F', 0, 1.945)]); rw = G.path([('R', .66, 1.41, .04), ('R', 0, 1.41), ('R', 0, 1.90), ('R', .62, 1.90, .04)])
    c.panel(G, G.path([('F', 0, 1.29), ('C', .82, 1.29), ('C', .82, 1.965), ('D', .15, 1.965), ('D', .15, 1.29), ('R', 0, 1.29), ('R', 0, 'top+.02'), ('F', 0, 'top+.02')]), 'paint', [ws, rw], depth=.02) if False else None
    c.panel(G, G.path([('F', 0, 1.29), ('C', .82, 1.29), ('C', .82, 1.965), ('S', .05, 1.965), ('S', .05, 'top+.03'), ('F', 0, 'top+.03')]), 'paint', [ws], depth=.02); c.panel(G, G.path([('S', .05, 1.965), ('D', .12, 1.965), ('D', .12, 1.29), ('R', 0, 1.29), ('R', 0, 'top+.03'), ('S', .05, 'top+.03')]), 'paint', [rw], depth=.02, gap=.001, r=.002)
    dw = G.path([('S', -1.135, 1.392, .03), ('S', .0, 1.392, .02), ('S', -.02, 1.915, .03), ('S', -.655, 1.915, .06)]); qw = G.path([('S', .14, 1.392, .03), ('S', .66, 1.392, .05), ('S', .60, 1.915, .06), ('S', .115, 1.915, .03)])
    c.panel(G, G.path([('C', .82, 1.29), ('S', .066, 1.29), ('S', .045, 1.965, .02), ('C', .82, 1.965)]), 'paint', [dw], depth=.02); c.panel(G, G.path([('S', .066, 1.29), ('D', .12, 1.29), ('D', .12, 1.965, .02), ('S', .045, 1.965, .02)]), 'paint', [qw], depth=.02)
    for w in (ws, rw, dw, qw): c.window(G, w)
    c.trim(G, [('S', -1.17, 1.372), ('S', .80, 1.372)], .022, .012, 'rubber'); c.trim(G, [('C', .86, 1.42), ('C', .86, 1.955), ('S', -.55, 1.972), ('S', .72, 1.972)], .014, .012, 'plastic', step=.07)
    Rf = Top(lambda x, z: 0*x+2.03, gfd, .17); xr = .765-.055-.03
    c.panel(Rf, Rf.path([('F', 0, -.615), ('F', xr, -.615, .03), ('F', xr, .685, .03), ('F', 0, .685)]), 'paint', r=.004, gap=.002)
    for x in (.18, .36, .54): c.trim(Rf, [('F', x, -.5), ('F', x, .6)], .05, .006, 'paint', c=.006, step=.1)
    # inner faces of the cab so that the far side reads as trim, not a hole
    for w, z0, z1 in ((dw, -1.15, .06), (qw, .06, .75)): c.panel(G, G.path([('S', z0, 1.30), ('S', z1, 1.30), ('S', z1 if z1 > .1 else z1-.02, 1.96), ('S', z0 if z0 > 0 else -.62, 1.96)]), 'liner', [w], gap=0, r=0, off=-.03, flip=True)
    c.panel(G, G.path([('F', 0, 1.30), ('C', .9, 1.30), ('C', .9, 1.99), ('F', 0, 1.99)]), 'liner', [ws], gap=0, r=0, off=-.03, flip=True); c.panel(G, G.path([('D', .1, 1.30), ('R', 0, 1.30), ('R', 0, 1.99), ('D', .1, 1.99)]), 'liner', [rw], gap=0, r=0, off=-.03, flip=True)
    c.panel(Rf, Rf.path([('F', 0, -.62), ('F', .72, -.62), ('F', .72, .72), ('F', 0, .72)]), 'liner', gap=0, r=0, off=-.035, flip=True)
    # ---- cabin
    fl = .72; c.add(box(1.7, .05, 2.3, 0).mv(0, fl, -.3), 'cabin', 'one'); c.panel(B, B.path([('S', -1.3, .7), ('S', .8, .7), ('S', .8, 1.33), ('S', -1.3, 1.33)]), 'cabin', gap=0, r=0, off=-.07, flip=True)
    c.add(box(1.66, .7, .04, 0).mv(0, 1.02, .81), 'cabin', 'one'); seat(c, .42, -.32, fl, 'seatt'); c.add(box(1.3, .14, .42, .05).mv(0, fl+.3, .48), 'seatt', 'one'); c.add(box(1.3, .5, .12, .05).rot(8, 0, 0).mv(0, fl+.6, .70), 'seatt', 'one')
    cabin_front(c, -1.12, 1.36, .84, -.42, fl); figure(c, -.42, -.26, fl+.36, 'yellow', hands=[(-.52, 1.27, -.72), (-.32, 1.27, -.72)])
    # ---- bed
    D = Shell(.905, 2.70, hw, .04, .07, 1.36, .034, ffd, .13, B.rows); D.arcs = [(zr, yc, R, .15)]; tl = D.path([('D', .30, .955, .02), ('R', .835, .955, .02), ('R', .835, 1.265, .02), ('D', .30, 1.265, .02)], .04)
    fu = [D.path([('S', 1.05, 1.13, .03), ('S', 1.21, 1.13, .03), ('S', 1.21, 1.29, .03), ('S', 1.05, 1.29, .03)], .04)]
    bs = D.path([('C', .2, .612), ('arc', zr, yc, R, 172, 8), ('S', 2.52, .63), ('D', .0, .70), ('D', .0, 'top+.04'), ('C', .2, 'top+.04')]); c.panel(D, bs, 'paint', depth=.035)
    c.panel(D, D.path([('D', .0, .70), ('R', .815, .70), ('R', .815, 'top+.04'), ('D', .0, 'top+.04')]), 'paint', [tl], gap=.0012, r=.003, depth=.03)
    c.panel(D, D.path([('C', .2, .62), ('F', 0, .62), ('F', 0, 'top+.03'), ('C', .2, 'top+.03')][::-1]), 'paint', r=0, gap=0)
    rec = D.path([('R', .66, .86, .04), ('R', 0, .86), ('R', 0, 1.20), ('R', .66, 1.20, .04)]); c.panel(D, D.path([('R', .808, .705, .01), ('R', 0, .705), ('R', 0, 'top+.0'), ('R', .808, 'top+.0', .01)]), 'paint', [rec], depth=.03); c.panel(D, rec, 'paint', gap=-.004, r=.004, off=-.014, depth=.02)
    c.add(box(.30, .085, .03, .012).mv(0, 1.265, 2.705), 'plastic', 'one'); c.add(box(.2, .045, .02, .008).mv(0, 1.262, 2.722), 'gloss', 'one')
    taillamp(c, D, tl, [('R', .885)], (1.115, 1.215), 1.01)
    c.trim(D, [('S', .93, 'top+.015'), ('S', 2.62, 'top+.015')], .085, .014, 'plastic', c=.006, step=.2); c.trim(D, [('R', .80, 'top-.01'), ('R', 0, 'top-.01')], .05, .012, 'plastic', c=.005)
    xi, fy = .845, .955; c.add(box(.02, .42, 1.72, 0).mv(xi+.03, 1.15, 1.78), 'bedliner'); c.add(box(1.75, .42, .02, 0).mv(0, 1.15, .955), 'bedliner', 'one'); c.add(box(1.62, .55, .02, 0).mv(0, 1.06, 2.64), 'bedliner', 'one'); c.add(box(1.75, .03, 1.75, 0).mv(0, fy, 1.79), 'bedliner', 'one'); c.add(box(.055, .012, 1.68, .004).mv(xi+.02, 1.345, 1.78), 'bedliner')
    for i in range(6): c.add(box(.06, .016, 1.66, .006).mv(.07+i*.135, fy+.02, 1.79), 'bedliner')
    c.add(prism(round2([(-.52, 0), (.52, 0), (.40, .2), (-.40, .2)], .05), .2, .015).rot(0, -90, 0).mv(xi+.02, fy, zr), 'bedliner')
    for z in (1.05, 2.5): c.add(torus(.025, .006, 10, 5).rot(0, 0, 90).mv(.80, 1.26, z), 'steel')
    gear(c, fy)
    # ---- flares on both axles
    for S, q, a0, a1 in ((B, zf, 158, 9), (D, zr, 171, 9)):
        o, i = S.path([('arc', q, yc, R+.075, a0, a1)], None, False), S.path([('arc', q, yc, R-.012, a0, a1)], None, False); c.panel(S, np.r_[o, i[::-1]], 'plastic', gap=0, r=.012, off=.034, depth=.05, seal=False, h=.12)
        for a in np.linspace(a0-10, a1+12, 7): p, n = at_dir(S, 'S', q+(R+.04)*math.cos(math.radians(a)), yc+(R+.04)*math.sin(math.radians(a)), .034); c.add(aim(cyl(.011, .008, 6, .002), p, n), 'bolt')
        arch_liner(c, q, yc, R+.01, .50, .95, 4, 176)
    # ---- mirrors, handles, sliders
    mirror(c, (1.07, 1.44, -.93), .20, .27, .085, 'plastic', [(.89, 1.40, -1.0), (1.0, 1.40, -.98), (1.03, 1.40, -.96)]); c.add(box(.02, .02, .008, .003).mv(1.07, 1.52, -1.01), 'amber')
    for z in (-.10, .20): handle(c, B, z, 1.21)
    c.add(tube(bend([(.93, .60, -1.0), (1.03, .56, -.9), (1.03, .56, .72), (.93, .60, .82)], .06), .032, 10), 'satin'); [tie(c, (.7, .6, z), (1.03, .56, z), .02, 'satin') for z in (-.7, 0, .55)]
    c.panel(D, fu[0], 'paint', gap=.003, r=.004, off=.003, depth=.004, side='L', seal=False); c.add(aim(cyl(.012, .01, 10), *at_dir(D, 'S', 1.09, 1.21, .003)), 'steeld', 'L')
    # ---- front bumper, bull bar, winch
    def bfd(P): x, y, z = P.T; k = x/1.0; return np.stack([x, y+.05*ss(.55, 1., x)*ss(.75, .60, y), z-.06*(1-k*k)], -1)
    F = Shell(curve((.58, -2.80), (.66, -2.86), (.80, -2.86), (.87, -2.82)), -1.6, 1.0, .20, .1, .875, .02, bfd, .13); wn = F.path([('F', 0, .665), ('F', .19, .665, .015), ('F', .19, .755, .015), ('F', 0, .755)]); fg = F.path([('F', .60, .70, .02), ('F', .76, .70, .02), ('F', .76, .80, .02), ('F', .60, .80, .02)], .03)
    c.panel(F, F.path([('F', 0, .60), ('F', .50, .60, .03), ('C', .9, .66), ('S', -2.42, .76, .02), ('S', -2.42, 'top+.01'), ('F', 0, 'top+.01')]), 'satin', [wn, fg], r=.008, depth=.05); c.panel(F, F.path([('F', 0, 'top+.01'), ('S', -2.42, 'top+.01'), ('S', -2.42, 'top+.12'), ('F', 0, 'top+.12')]), 'satin', r=0, gap=0)
    c.panel(F, wn, 'gap', gap=0, r=0, off=-.05); c.add(tube(np.array([(-.13, .71, -2.905), (.13, .71, -2.905)]), .016, 10), 'steel', 'one'); [c.add(cyl(.014, .1, 10).mv(x, .71, -2.915), 'steel', 'one') for x in (-.15, .15)]
    hook(c, (.02, .67, -2.945), 'red'); bucket(c, F, fg, .05, 'bucket', 'reflect'); p, n = at_dir(F, 'F', .68, .75, -.03); c.add(box(.12, .03, .01, .003).mv(p[0], p[1], p[2]), 'hled'); c.panel(F, fg, 'lens', gap=0, r=0, off=-.004)
    for x in (.36,): shackle(c, (x, .665, -2.905), -1)
    hoop = bend([(.44, .84, -2.80), (.44, 1.02, -2.86), (.36, 1.20, -2.845), (-.36, 1.20, -2.845), (-.44, 1.02, -2.86), (-.44, .84, -2.80)], .10, 5); c.add(tube(hoop, .027, 10), 'satin', 'one'); tie(c, (-.44, 1.0, -2.858), (.44, 1.0, -2.858), .018, 'satin', 'one')
    for x in (.20,): c.add(cyl(.095, .07, 22, .02).rot(90, 0, 0).mv(x, 1.10, -2.89), 'plastic'); spot(c, (x, 1.10, -2.928), .086, 'barled', .05); c.add(disc(.084, 20).rot(-90, 0, 0).mv(x, 1.10, -2.93), 'lens'); c.add(box(.03, .1, .03, .004).mv(x, 1.02, -2.875), 'satin')
    # ---- rear bumper, hitch, plate
    E = Shell(1.6, curve((.54, 2.80), (.60, 2.85), (.70, 2.85), (.73, 2.83)), .985, .1, .13, .735, .018, None, .16); pr = E.path([('R', .19, .575, .01), ('R', 0, .575), ('R', 0, .71), ('R', .19, .71, .01)])
    c.panel(E, E.path([('S', 2.52, .60, .02), ('R', 0, .555), ('R', 0, 'top+.01'), ('S', 2.52, 'top+.01')]), 'satin', [pr], r=.008, depth=.04); c.panel(E, E.path([('S', 2.52, 'top+.01'), ('R', 0, 'top+.01'), ('R', 0, 'top+.10'), ('S', 2.52, 'top+.10')]), 'plastic', r=0, gap=0); c.panel(E, pr, 'plastic', gap=0, r=0, off=-.035); c.add(box(.33, .125, .006, .002).mv(0, .642, 2.828), 'plate', 'one')
    fl_ = Flat((0, .642, 2.8325), (1, 0, 0), (0, 1, 0)); c.decal(fl_, ('F', -.16, -.06), ('F', .16, -.06), ('F', .16, .06), ('F', -.16, .06), 'plate0', (1, 1), side='one'); c.add(box(.05, .018, .02, .004).mv(.12, .712, 2.845), 'plate')
    for x in np.linspace(.3, .8, 6): c.add(box(.05, .008, .06, .003).mv(x, .74, 2.76), 'rubber')
    c.add(box(.075, .075, .28, .006).mv(0, .50, 2.70), 'satin', 'one'); c.add(box(.06, .02, .16, .005).mv(0, .515, 2.90), 'steel', 'one'); c.add(ball(.027, 12, 8).mv(0, .565, 2.94), 'chrome', 'one'); c.add(cyl(.013, .04, 8).mv(0, .535, 2.94), 'chrome', 'one'); shackle(c, (.42, .565, 2.86), 1)
    c.add(box(.16, .05, .03, .006).mv(.62, .655, 2.84), 'gloss'); c.add(box(.14, .034, .01, .004).mv(.62, .655, 2.857), 'rev')
    # ---- rear glass guard and light bar
    for x in (.0,): pass
    hb = .895; fr = bend([(.74, 1.36, hb), (.72, 1.90, hb-.02), (.66, 2.085, hb-.04), (-.66, 2.085, hb-.04), (-.72, 1.90, hb-.02), (-.74, 1.36, hb)], .09, 4); c.add(tube(fr, .022, 8), 'satin', 'one'); tie(c, (-.735, 1.5, hb-.004), (.735, 1.5, hb-.004), .014, 'satin', 'one')
    for x in np.linspace(-.6, .6, 13): c.add(tube([(x, 1.5, hb-.006), (x, 2.08, hb-.04)], .0042, 4, cap=False), 'satin', 'one')
    for y in np.linspace(1.59, 1.98, 5): c.add(tube([(-.72, y, hb-.008-(y-1.5)*.05), (.72, y, hb-.008-(y-1.5)*.05)], .0042, 4, cap=False), 'satin', 'one')
    ledbar(c, 1.16, .075, .07, (0, 2.155, -.60), 20, rows=1); [c.add(box(.03, .07, .05, .005).mv(x, 2.095, -.58), 'satin') for x in (.45,)]
    for x in (-.42, 0, .42): c.add(box(.085, .022, .05, .01).mv(x, 2.045+.034*(1-(x/.85)**2), -.50), 'lensa' if False else 'amber', 'one')
    ledbar(c, .2, .07, .06, (.52, 2.15, hb-.02), 4, side='both', led='barled') if False else None
    for x in (-.56, .56): work_lamp(c, (x, 2.15, hb-.03))
    from hopper import wipers
    wipers(c, G, 1.395, .62)
    antenna(c, (.60, 2.04, .40), 1.15, .06); antenna(c, (-.62, 2.04, .52), .55, .0); c.add(cyl(.05, .035, 16, .012).mv(-.35, 2.075, .30), 'white', 'one'); dome(c, (.22, 2.07, .22), .085)
    anemo(c, (-.70, 2.10, hb-.03), .55)
    # ---- underneath
    running_gear(c, zf, zr, r, .80, z0=-2.6, z1=2.6); exhaust(c, [(.30, .52, .3), (.36, .52, 1.1), (.42, .62, 1.7), (.56, .52, 2.2), (.60, .49, 2.80)], .03); mudflap(c, .88, zf+.62, .30, .62, .34); mudflap(c, .88, zr+.64, .26, .64, .36, 'MUDCAT' and None)
    c.panel(B, B.path([('F', 0, .62), ('C', 1.0, .62), ('C', 1.0, .87), ('F', 0, .87)]), 'plastic', gap=0, r=0, off=-.04); c.add(plate([(-.36, .60, -2.72), (.36, .60, -2.72), (.36, .50, -2.42), (-.36, .50, -2.42)], .01, .003, hint=(0, -3, -3)), 'steeld', 'one')
    # ---- pictures
    c.decal(D, ('R', -.60, .94), ('R', .60, .94), ('R', .60, 1.12), ('R', -.60, 1.12), 'mudcat', (10, 2), -.0115, 'one'); c.decal(B, ('S', .02, .89), ('S', -.96, .89), ('S', -.96, 1.09), ('S', .02, 1.09), 'mudside', (12, 3)); c.decal(D, ('S', 2.60, 1.10), ('S', 2.32, 1.10), ('S', 2.32, 1.24), ('S', 2.60, 1.24), 'lift', (3, 2))
    c.decal(G, ('S', .42, 1.42), ('S', .20, 1.42), ('S', .20, 1.55), ('S', .42, 1.55), 'stick0', (3, 2), -.0065)
    def dirt(V, N, a):
        x, y, z = V.T; d = .85*ss(1.05, .5, y)+.25*ss(1.5, .9, y)
        for q in (zf, zr): h = np.hypot(z-q, y-yc); d += .5*ss(R+.32, R, h)*(y < 1.3)+.7*ss(q+.55, q+.75, z)*ss(q+1.7, q+.7, z)*ss(1.1, .6, y)
        d += .3*ss(2.4, 2.75, z)*ss(1.4, .8, y)+.35*(1-a)*ss(1.6, 1., y); return d
    return c, dirt

# ---------- shared exterior bits ----------
def cabin_front(c, z, y, hw, xd, fl, tilt=0):
    """dashboard, wheel, pedals, laptop on its arm, radio stack. xd is the driver's x (negative: left)"""
    p = [(0, -.36), (.0, -.02), (.10, .035), (.30, .02), (.36, -.06), (.31, -.16), (.36, -.24), (.30, -.36)]; g = prism(round2(p, .03, 2), hw*2, .01, back=True).rot(0, -90, 0).mv(hw, y, z); c.add(Geo(g.V, g.F).shade(45), 'dash', 'one')
    c.add(box(.36, .10, .012, .02).rot(-18, 0, 0).mv(xd, y-.05, z+.368), 'gap', 'one'); S = Flat((xd, y-.05, z+.38), (1, 0, 0), (0, .95, -.3)); c.decal(S, ('F', -.16, -.045), ('F', .16, -.045), ('F', .16, .045), ('F', -.16, .045), 'gauge', (1, 1), .001, 'one')
    w = torus(.185, .016, 26, 7).rot(68, 0, 0).mv(xd, y-.09, z+.52); c.add(w, 'rubber', 'one'); c.add(cyl(.055, .03, 14).rot(68, 0, 0).mv(xd, y-.10, z+.51), 'plastic', 'one'); [c.add(box(.15, .008, .035, .003).mv(s*.1, 0, 0).rot(68, 0, 0).mv(xd, y-.09, z+.515), 'plastic', 'one') for s in (-1, 1)]; tie(c, (xd, y-.12, z+.48), (xd, y-.18, z+.25), .03, 'plastic', 'one')
    c.add(box(.24, .34, .5, .03).mv(0, fl+.17, z+.62), 'plastic', 'one'); c.add(box(.22, .22, .03, .008).rot(-12, 0, 0).mv(0, y-.16, z+.355), 'gap', 'one'); S = Flat((0, y-.15, z+.378), (1, 0, 0), (0, .97, -.21)); c.decal(S, ('F', -.1, -.1), ('F', .1, -.1), ('F', .1, .1), ('F', -.1, .1), 'radio', (1, 1), 0, 'one')
    X, Y, Z = -xd*.42, y-.0, z+.50; tie(c, (X, fl+.3, Z), (X, Y-.08, Z), .014, 'steeld', 'one'); c.add(box(.33, .018, .23, .006).rot(8, 0, 0).mv(X, Y-.06, Z), 'plastic', 'one'); c.add(box(.33, .22, .012, .005).rot(-14, 0, 0).mv(X, Y+.05, Z-.13), 'plastic', 'one'); S = Flat((X, Y+.05, Z-.121), (1, 0, 0), (0, .97, -.24)); c.decal(S, ('F', -.155, -.1), ('F', .155, -.1), ('F', .155, .1), ('F', -.155, .1), 'laptop', (1, 1), 0, 'one')
    c.add(box(.2, .055, .03, .012).mv(0, y+.50 if y > 1.2 else y+.37, z+.30+(y > 1.2)*.12), 'gloss', 'one')
def handle(c, S, z, y, L=.17, side='both', mat='plastic', back=False):
    k = 'R' if back else 'S'; c.trim(S, [(k, z-L*.55, y), (k, z+L*.55, y)], .065, .0035, 'gap', c=.002, side=side); c.trim(S, [(k, z-L*.5, y+.006), (k, z-L*.25, y+.006), (k, z+L*.25, y+.006), (k, z+L*.5, y+.006)], .03, .034, mat, c=.011, side=side)
def taillamp(c, S, poly, xs, stop, turn, red='lensr'):
    """stop/tail light guide, turn signal and a clear reverse section behind one lens"""
    bucket(c, S, poly, .055, 'tref', 'tref'); k, x = xs[0]
    for y in stop: c.add(torus(.034, .009, 16, 5).rot(90, 0, 0).mv(*at_dir(S, k, x, y, -.03)[0]), 'tled'); c.add(ball(.017, 10, 4, 0, 90).rot(90, 0, 0).mv(*at_dir(S, k, x, y, -.045)[0]), 'tled')
    p = at_dir(S, k, x, turn, -.03)[0]; c.add(box(.075, .05, .012, .006).mv(*p), 'rev'); c.panel(S, poly, red, gap=.003, r=0, off=-.003)
def hook(c, p, mat='red', s=1):
    c.add(tube(bend([(0, .055, 0), (0, .03, 0), (.028, .0, 0), (.0, -.032, 0), (-.026, -.008, 0)], .03, 4), .009, 7).rot(0, 90, 0).mv(*p), mat, 'one')
def shackle(c, p, s=-1, mat='red', side='both'):
    x, y, z = p; c.add(box(.022, .06, .06, .008).mv(x, y, z-s*.0), 'satin', side); c.add(tube(bend([(x-.028, y, z+s*.02), (x-.032, y-.03, z+s*.05), (x, y-.075, z+s*.06), (x+.032, y-.03, z+s*.05), (x+.028, y, z+s*.02)], .04, 2), .0095, 5), mat, side); c.add(cyl(.011, .085, 8).rot(0, 0, 90).mv(x, y, z+s*.018), 'steel', side)
def work_lamp(c, p, side='one', back=True):
    x, y, z = p; c.add(box(.11, .085, .05, .014).mv(x, y, z), 'plastic', side); V = 1 if back else -1; c.add(box(.095, .07, .006, .003).mv(x, y, z+V*.026), 'reflect', side); [c.add(box(.022, .022, .006, .002).mv(x+i*.03, y+j*.016, z+V*.029), 'barled', side) for i in (-1, 0, 1) for j in (-1, 1)]; c.add(box(.02, .05, .02, .004).mv(x, y-.055, z), 'satin', side)
def antenna(c, p, L, lean=.05, side='one'):
    x, y, z = p; c.add(lathe([(.034, 0), (.032, .012), (.016, .02), (.012, .05), (0, .055)], 10).mv(x, y, z), 'plastic', side); c.add(coil(.009, .003, .06, 5, 5, 3).mv(x, y+.05, z), 'steel', side); t = np.linspace(0, 1, 5); c.add(tube(np.c_[x+0*t, y+.10+t*L, z+lean*L*t*t], .0035, 5), 'plastic', side); c.add(ball(.008, 8, 6).mv(x, y+.10+L, z+lean*L), 'plastic', side)
def dome(c, p, r, glass='gloss'):
    x, y, z = p; c.add(lathe([(r*1.15, 0), (r*1.12, r*.3), (r, r*.42), (0, r*.42)], 24).mv(x, y, z), 'plastic', 'one'); c.add(ball(r*.93, 24, 8, 0, 90).mv(x, y+r*.42, z), glass, 'one'); c.add(torus(r*.95, r*.05, 24, 5).mv(x, y+r*.42, z), 'steel', 'one')
def anemo(c, p, h, side='one'):
    """little weather mast: cup anemometer, vane, shielded thermometer"""
    x, y, z = p; tie(c, (x, y-.15, z), (x, y+h, z), .012, 'steel', side, 8); tie(c, (x-.16, y+h*.8, z), (x+.16, y+h*.8, z), .008, 'steel', side, 6); c.add(cyl(.014, .05, 8).mv(x, y+h, z), 'plastic', side)
    for a in (0, 120, 240): q = A(math.cos(math.radians(a)), 0, math.sin(math.radians(a))); tie(c, A(x, y+h+.02, z), A(x, y+h+.02, z)+q*.075, .003, 'steel', side, 5); c.add(aim(ball(.022, 10, 5, 0, 90), A(x, y+h+.02, z)+q*.085, np.cross(q, A(0, 1, 0))), 'plastic', side); c.add(aim(ball(.021, 10, 5, 0, 90).flip(), A(x, y+h+.02, z)+q*.085, np.cross(q, A(0, 1, 0))), 'plastic', side)
    for i in range(5): c.add(lathe([(.0, 0), (.045, .0), (.05, .006), (.03, .016)], 14).mv(x+.16, y+h*.8-.09+i*.017, z), 'white', side)
    c.add(plate([(x-.16, y+h*.8+.015, z-.02), (x-.16, y+h*.8+.075, z+.04), (x-.16, y+h*.8+.075, z+.12), (x-.16, y+h*.8+.015, z+.10)], .003, .001, hint=(9, 0, 0)), 'red', side); c.add(plate([(x-.163, y+h*.8+.015, z-.02), (x-.163, y+h*.8+.075, z+.04), (x-.163, y+h*.8+.075, z+.12), (x-.163, y+h*.8+.015, z+.10)], .003, .001, hint=(-9, 0, 0)), 'red', side)
def mudflap(c, x, z, w, y1, h, pic=None):
    c.add(box(w, h, .012, .004).rot(5, 0, 0).mv(x, y1-h/2, z), 'rubber'); c.add(box(w*.9, .02, .014, .004).rot(5, 0, 0).mv(x, y1-h+.03, z+.012), 'steel')
def gear(c, fy):
    """what Gus hauls: spare, cases, fuel, rope, hail dents and all"""
    sp = Car(MATS); tyre(sp, .44, .26, .26, 14, 20, style='road'); sp.add(xw(lathe([(.262, .06), (.20, .10), (.16, .06), (.08, .05), (0, .055)], 20)), 'alloyd', 'one')
    for g, m, _ in sp.parts: c.add(g.rot(0, 0, 90).rot(0, 20, 0).mv(-.36, fy+.17, 1.50), m, 'one')
    case(c, .62, .34, .42, (.42, fy+.03, 1.22), 'orange', 4); case(c, .5, .26, .36, (.44, fy+.03, 1.68), 'grey', -5); case(c, .40, .2, .3, (.43, fy+.375, 1.23), 'olive', 9)
    c.add(box(.17, .44, .34, .03).mv(-.70, fy+.24, 2.22), 'red', 'one'); c.add(box(.03, .30, .2, .01).mv(-.612, fy+.25, 2.22), 'red', 'one'); c.add(cyl(.028, .05, 10).mv(-.70, fy+.48, 2.12), 'plastic', 'one'); c.add(tube(bend([(-.70, fy+.46, 2.18), (-.70, fy+.53, 2.2), (-.70, fy+.53, 2.33), (-.70, fy+.46, 2.35)], .03), .014, 7), 'red', 'one')
    for i in range(4): c.add(torus(.15-.004*i, .014, 14, 5).rot(4*i, 30*i, 3).mv(-.15+.01*i, fy+.04+i*.024, 2.28), 'cream', 'one')
    pod(c, (.40, fy+.03, 2.22))
    strap(c, [(.42, fy+.02, .985), (.42, fy+.585, 1.06), (.40, fy+.585, 1.40), (.43, fy+.30, 1.50), (.44, fy+.30, 1.88), (.44, fy+.03, 1.96)]); c.add(box(.05, .02, .09, .005).mv(.43, fy+.31, 1.70), 'steel', 'one')
def pod(c, p):
    """ground instrument pod: low six-sided plate with a sensor cage"""
    x, y, z = p; a = [(math.cos(math.radians(t))*.27, math.sin(math.radians(t))*.27) for t in range(0, 360, 60)]; b = [(q[0]*.55, q[1]*.55) for q in a]
    for i in range(6): j = (i+1) % 6; c.add(plate([(x+a[i][0], y, z+a[i][1]), (x+a[j][0], y, z+a[j][1]), (x+b[j][0], y+.13, z+b[j][1]), (x+b[i][0], y+.13, z+b[i][1])], .01, .004, hint=(x+a[i][0]*9+a[j][0]*9, y+3, z+a[i][1]*9+a[j][1]*9)), 'yellow' if i % 2 else 'plasticg', 'one')
    c.add(cyl(.15, .02, 6, .004).rot(0, 0, 0).mv(x, y+.135, z), 'steel', 'one'); c.add(cyl(.05, .09, 14).mv(x, y+.18, z), 'white', 'one'); [tie(c, (x+math.cos(t)*.12, y+.14, z+math.sin(t)*.12), (x, y+.31, z), .007, 'steel', 'one', 6) for t in np.arange(4)*pi/2+.4]; c.add(ball(.02, 8, 6).mv(x, y+.32, z), 'red', 'one')
def rim_steel(c, R, w, mat='alloyd', n=8):
    barrel(c, R, w, mat, 32, mat); c.add(rim_face(R-.012, [sector(R*.52, R*.80, i*360/n+6, (i+1)*360/n-6, .014) for i in range(n)], .012, .004, lambda r: w*.5-.055-.03*ss(R*.55, R*.2, r), 32), mat, 'one'); hub(c, .045, w*.5-.07, 6, .075)
def wheel_mudcat():
    c = Car(MATS); R = .272; tyre(c, .5, .31, R, 25, 32); barrel(c, R, .30, 'alloyd', 32, 'alloy'); brake(c, R*.72, -.02)
    wins = [sector(R*.36, R*.86, i*60+7, i*60+53, .022, 3, 4, 4) for i in range(6)]; c.add(rim_face(R-.01, wins, .03, .008, lambda r: .075+.028*ss(R*.25, R*.95, r), 48), 'alloyd', 'one'); hub(c, .042, .10, 6, .074, 'chrome')
    for i in range(18): a = i*20*pi/180; c.add(xw(cyl(.0075, .012, 6, .002)).mv(.146, (R-.012)*math.sin(a), (R-.012)*math.cos(a)), 'bolt', 'one')
    return c
