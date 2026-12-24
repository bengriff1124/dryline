"""Kingfisher: high-roof research van with weather radar, instrument mast and a lab in the back."""
from parts import *
from mudcat import cabin_front, handle, hook, shackle, antenna, dome, anemo, mudflap, work_lamp
from hopper import wipers
def kingfisher():
    af, ar, r = -1.75, 1.75, .42; c = Car(MATS, [(.9, af), (.9, ar)], r); yc, R, y0 = .43, .50, .40; W = 1.0; HR = 2.30
    flare = lambda x, y, z: sum(.028*ss(R+.17, R+.02, np.hypot(z-q, y-yc)) for q in (af, ar))*ss(.6, .9, x/W)*ss(.3, .5, y)
    def ffd(P):
        x, y, z = P.T; k = x/W; x1 = x*(1-.09*ss(-1.35, -2.75, z)-.012*ss(2.2, 2.7, z))+flare(x, y, z)
        return np.stack([x1, y+(.085*ss(-2.5, -1.75, z)-.13*ss(-1.9, -2.7, z))*ss(.7, 1.2, y)*(y < 1.4)+.03*(1-k*k)*ss(1.0, 1.2, y)*(y < 1.45)*ss(-1.6, -1.9, z), z-.17*(1-k*k)*ss(-1.7, -2.4, z)+.02*(1-k*k)*ss(2.3, 2.6, z)], -1)
    hw = curve((.3, .915), (.45, .955), (.62, .985), (.95, 1.0), (1.02, .996), (1.25, .985), (1.6, .955), (2.0, .905), (2.3, .86)); rows = [.45, .53, .62, .72, .83, .95, 1.03, 1.12]
    B = Shell(curve((.3, -2.56), (.5, -2.645), (.8, -2.66), (1.0, -2.61), (1.15, -2.50), (1.22, -2.40)), 2.70, hw, .24, .10, 1.22, .10, ffd, .12, rows); top = 'top+.03'; kw = dict(depth=.028); B.arcs = [(af, yc, R, .17)]
    # ---- nose
    a0 = -2.; low = B.path([('F', 0, .50), ('F', .50, .50, .04), ('F', .46, .66, .04), ('F', 0, .66)]); fg = B.path([('F', .60, .52, .03), ('C', .35, .53, .03), ('C', .30, .64, .03), ('F', .60, .65, .03)], .05)
    c.panel(B, B.path([('F', 0, y0-.03), ('C', 1, y0), ('arc', af, yc, R, 183, 180-30), ('C', 1, .68), ('F', 0, .68)]), 'plasticg', [low, fg], **kw); c.panel(B, low, 'gap', gap=0, r=0, off=-.07); [c.trim(B, [('F', 0, y), ('F', .5, y)], .012, .02, 'plastic', -.045) for y in (.54, .58, .62)]
    bucket(c, B, fg, .05, 'bucket', 'bucket'); q, n = at_dir(B, 'F', .70, .585, -.03); spot(c, q, .045, 'hled', .04, n=14); c.panel(B, fg, 'lens', gap=.002, r=0, off=-.004)
    lp = B.path([('F', .46, .80, .03), ('C', .75, .86, .04), ('C', .95, 1.09, .05), ('F', .60, 1.04, .04)]); gr = B.path([('F', 0, .78), ('F', .40, .78, .03), ('F', .50, .99, .03), ('F', 0, .99)])
    c.panel(B, B.path([('F', 0, .68), ('C', 1, .68), ('C', 1, top), ('F', 0, top)]), 'paint', [lp, gr], **kw); c.panel(B, gr, 'gap', gap=0, r=0, off=-.06); [c.trim(B, [('F', 0, y), ('F', .42+(y-.78)*.45, y)], .02, .022, 'plasticg', -.03) for y in (.82, .865, .91, .955)]
    bucket(c, B, lp, .08, 'bucket', 'bucket')
    for x, y in ((.60, .925), (.735, .945)): q, n = at_dir(B, 'F', x, y, -.045); spot(c, q, .058, 'hbulb', .05, n=18)
    c.trim(B, [('F', .52, .825), ('C', .62, .875), ('C', .80, 1.04)], .013, .012, 'drl', -.022, step=.05); c.panel(B, lp, 'lens', gap=.003, r=0, off=-.004)
    zd = -1.22; c.panel(B, B.path([('C', 1, .68), ('arc', af, yc, R, 150, -2), ('S', zd, y0), ('S', zd, 'top+.02'), ('C', 1, 'top+.02')]), 'paint', **kw)
    K = Top(lambda x, z: 0*x+1.22, ffd, .12); ri = float(hw(1.22))-.10-.03; c.panel(K, K.path([('F', 0, -2.40+.13), ('F', ri, -2.27, .16), ('F', ri, -1.83), ('F', 0, -1.83)]), 'paint', **kw); c.panel(K, K.path([('F', 0, -1.83), ('F', ri+.04, -1.83), ('F', ri+.04, -1.3), ('F', 0, -1.3)]), 'plastic', gap=0, r=0, off=-.008)
    # ---- one-piece upper body, rocker to roof behind the front door line
    def gfd(P):
        x, y, z = P.T; k = x/.95; x1 = x*(1-.012*ss(2.2, 2.7, z))+flare(x, y, z); return np.stack([x1, y+.045*(1-k*k)*ss(1.9, HR, y), z-.17*(1-k*k)*ss(-.4, -1.3, z)*ss(1.0, 1.3, y)+.025*(1-k*k)*ss(2.3, 2.6, z)], -1)
    G = Shell(curve((1.1, -1.98), (1.28, -1.86), (2.06, -1.04), (2.3, -.72)), curve((.4, 2.70), (2.3, 2.66)), hw, .13, .10, HR, .11, gfd, .14, rows+[1.25, 1.38, 1.52, 1.66, 1.8, 1.94, 2.06]); yb, yt = 1.33, 1.93; G.arcs = [(ar, yc, R, .17)]
    ws = G.path([('F', 0, yb), ('F', .82, yb, .07), ('F', .72, 1.99, .07), ('F', 0, 1.99)]); dw = G.path([('S', -1.52, yb+.01, .03), ('S', -.33, yb+.01, .03), ('S', -.35, yt, .04), ('S', -.92, yt, .07)])
    c.panel(G, G.path([('F', 0, 1.24), ('C', .9, 1.24), ('C', .9, 2.0), ('S', -.26, 2.0), ('S', -.26, 'top+.03'), ('F', 0, 'top+.03')]), 'paint', [ws], depth=.02)
    c.panel(G, G.path([('C', .9, 1.25), ('S', zd, 1.25), ('S', zd, y0, .02), ('S', -.26, y0, .02), ('S', -.26, 2.0), ('C', .9, 2.0)]), 'paint', [dw], **kw)
    sw = G.path([('S', .02, yb+.04, .05), ('S', .92, yb+.04, .05), ('S', .92, yt, .05), ('S', .02, yt, .05)]); c.panel(G, G.path([('S', -.26, y0, .02), ('S', 1.10, y0, .02), ('S', 1.10, 2.06, .02), ('S', -.26, 2.06, .02)]), 'paint', [sw], **kw)
    c.panel(G, G.path([('S', -.26, 2.06), ('D', 1, 2.06), ('D', 1, 'top+.03'), ('S', -.26, 'top+.03')]), 'paint', depth=.02, gap=.0015); tl = G.path([('D', .15, .92, .03), ('D', .92, .92, .02), ('D', .92, 1.52, .02), ('D', .15, 1.52, .03)], .06)
    c.panel(G, G.path([('S', 1.10, y0), ('arc', ar, yc, R, 183, -3), ('D', 1, .42), ('D', 1, 2.06), ('S', 1.10, 2.06)]), 'paint', [tl], **kw)
    c.trim(G, [('S', 1.12, 1.30), ('S', 2.52, 1.30)], .035, .012, 'plastic', step=.4); c.trim(G, [('S', 1.12, 1.255), ('S', 2.52, 1.255)], .016, .004, 'gap', step=.4)
    for w in (ws, dw, sw): c.window(G, w, 'glass' if w is not sw else 'glassd', liner=False)
    # ---- barn doors
    bw = G.path([('R', .72, 1.40, .05), ('R', .10, 1.40, .05), ('R', .10, 1.98, .05), ('R', .69, 1.98, .05)]); c.panel(G, G.path([('D', 1, .60), ('R', .0, .60), ('R', .0, 2.10), ('D', 1, 2.10)]), 'paint', [bw], **kw); c.trim(G, [('R', .004, .62), ('R', .004, 2.09)], .012, .004, 'gap', step=.3)
    c.panel(G, G.path([('D', 1, 2.10), ('R', 0, 2.10), ('R', 0, 'top+.03'), ('D', 1, 'top+.03')]), 'paint', depth=.02, gap=.002); c.window(G, bw, 'glassd'); c.panel(G, G.path([('D', 1, .42), ('R', 0, .42), ('R', 0, .60), ('D', 1, .60)]), 'plastic', r=0, gap=0, off=-.02)
    for y in (.80, 1.25, 1.85): c.add(box(.07, .05, .03, .008).mv(*(at_dir(G, 'R', .80, y, .012)[0])), 'plastic'); 
    c.add(tube(bend([(.055, .98, 2.745), (.055, .98, 2.79), (.055, 1.22, 2.79), (.055, 1.22, 2.735)], .03), .011, 7), 'plastic', 'one'); c.add(box(.05, .09, .02, .006).mv(-.06, 1.12, 2.735), 'plastic', 'one')
    bucket(c, G, tl, .045, 'tref', 'tref'); c.trim(G, [('D', .5, 1.20), ('D', .5, 1.48)], .06, .012, 'tled', -.032, step=.06); c.trim(G, [('D', .5, 1.06), ('D', .5, 1.15)], .06, .01, 'amber', -.032); c.trim(G, [('D', .5, .96), ('D', .5, 1.02)], .06, .01, 'rev', -.032); c.panel(G, tl, 'lensr', gap=.003, r=0, off=-.003)
    E = Shell(1.5, curve((.38, 2.78), (.46, 2.84), (.58, 2.84), (.62, 2.80)), .985, .1, .12, .625, .02, None, .15); pr = E.path([('R', .19, .44, .01), ('R', 0, .44), ('R', 0, .575), ('R', .19, .575, .01)]); c.panel(E, E.path([('S', ar+R+.02, .40, .02), ('R', 0, .39), ('R', 0, 'top+.01'), ('S', ar+R+.02, 'top+.01')]), 'plasticg', [pr], r=.01, depth=.04); c.panel(E, E.path([('S', 2.3, 'top+.01'), ('R', 0, 'top+.01'), ('R', 0, 'top+.10'), ('S', 2.3, 'top+.10')]), 'plastic', r=0, gap=0); c.panel(E, pr, 'plastic', gap=0, r=0, off=-.03); c.add(box(.33, .125, .006, .002).mv(0, .507, 2.822), 'plate', 'one'); c.decal(Flat((0, .507, 2.8265), (1, 0, 0), (0, 1, 0)), ('F', -.16, -.06), ('F', .16, -.06), ('F', .16, .06), ('F', -.16, .06), 'plate3', (1, 1), side='one')
    for x in np.linspace(.28, .82, 6): c.add(box(.05, .008, .07, .003).mv(x, .63, 2.76), 'rubber')
    c.add(box(.13, .035, .01, .004).mv(.62, .50, 2.842), 'tref')
    # ---- roof
    Rf = Top(lambda x, z: 0*x+HR, gfd, .18); rx = float(hw(HR))-.11-.03; z0 = -.72+.14; c.panel(Rf, Rf.path([('F', 0, z0), ('F', rx, z0, .08), ('F', rx, 2.52, .05), ('F', 0, 2.52)]), 'paint', gap=.0015, r=.003, depth=.01); [c.trim(Rf, [('F', x, -.35), ('F', x, 2.4)], .05, .008, 'paint', c=.007, step=.25) for x in (.16, .32, .48, .62)]
    # inner faces
    c.panel(G, G.path([('F', 0, 1.26), ('C', .9, 1.26), ('C', .9, 2.1), ('F', 0, 2.1)]), 'liner', [ws], gap=0, r=0, off=-.03, flip=True, h=.5); c.panel(G, G.path([('C', .9, .7), ('S', -.2, .7), ('S', -.2, 2.1), ('C', .9, 2.1)]), 'liner', [dw], gap=0, r=0, off=-.05, flip=True, h=.5); c.panel(G, G.path([('S', -.2, .7), ('D', 1, .7), ('D', 1, 2.15), ('S', -.2, 2.15)]), 'liner', [sw], gap=0, r=0, off=-.05, flip=True, h=.5); c.panel(G, G.path([('D', 1, .7), ('R', 0, .7), ('R', 0, 2.1), ('D', 1, 2.1)]), 'liner', [bw], gap=0, r=0, off=-.05, flip=True, h=.5)
    c.panel(Rf, Rf.path([('F', 0, -.75), ('F', .78, -.75), ('F', .78, 2.6), ('F', 0, 2.6)]), 'liner', gap=0, r=0, off=-.05, flip=True, h=.6); fl = .62; c.add(box(1.84, .05, 4.3, 0).mv(0, fl, .5), 'cabin', 'one')
    # ---- cab and the lab behind it
    seat(c, .45, -.72, fl+.06, 'seat', h=.68); cabin_front(c, -1.62, 1.36, .84, -.45, fl); figure(c, -.45, -.66, fl+.44, 'teal', hands=[(-.55, 1.27, -1.2), (-.35, 1.27, -1.2)]); c.add(box(.5, .95, 1.5, .02).mv(-.6, fl+.5, 1.2), 'grey', 'one'); c.add(box(.62, .04, 1.6, .01).mv(-.55, fl+.99, 1.2), 'plasticg', 'one')
    for i, z in enumerate((.72, 1.22, 1.72)): c.add(box(.03, .30, .46, .008).mv(-.74, 1.86-.05, z), 'plastic', 'one'); c.decal(Flat((-.722, 1.81, z), (0, 0, -1), (0, 1, 0)), ('F', -.21, -.13), ('F', .21, -.13), ('F', .21, .13), ('F', -.21, .13), 'screen' if i != 1 else 'laptop', (1, 1), 0, 'one')
    c.add(box(.42, 1.35, .6, .02).mv(.60, fl+.72, 2.2), 'plasticg', 'one'); [c.add(box(.36, .10, .01, .004).mv(.60, fl+.25+i*.13, 1.895), 'gauge' if i % 3 == 1 else 'plastic', 'one') for i in range(8)]; c.add(box(.3, .02, .9, .004).mv(0, 2.22, 1.2), 'glow', 'one'); seat(c, .30, 1.0, fl, 'seat', 'one', .46, False, .5)
    # ---- roof gear: radome on its pedestal, mast, ladder, cooling unit, panel, lamps
    ry = HR+.045; z = 1.05; c.add(lathe([(.50, 0), (.50, .05), (.40, .09), (.36, .20), (.42, .24), (0, .24)], 32).mv(0, ry-.03, z), 'plasticg', 'one'); [c.add(cyl(.014, .02, 6, .003).mv(.455*math.cos(a), ry+.025, z+.455*math.sin(a)), 'bolt', 'one') for a in np.arange(12)*pi/6]
    c.add(lathe([(.42, 0), (.50, .02)]+[(.56*max(math.cos(t), 0)**.95, .44+.53*math.sin(t)) for t in np.radians(np.linspace(-50, 90, 15))], 48, 80).mv(0, ry+.20, z), 'radome', 'one'); c.add(torus(.556, .010, 48, 5).mv(0, ry+.52, z), 'plasticg', 'one'); [c.add(tube([(math.cos(a)*q[0]*1.004, ry+.20+q[1], z+math.sin(a)*q[0]*1.004) for q in [(.56*max(math.cos(t), 0)**.95, .44+.53*math.sin(t)) for t in np.radians(np.linspace(-50, 80, 9))]], .004, 4, cap=False), 'grey', 'one') for a in np.arange(6)*pi/3+.3]
    rails = .72
    for x0 in (.70,): c.add(tube(bend([(x0, ry-.05, -.30), (x0, ry+.06, -.24), (x0, ry+.06, 2.42), (x0, ry-.05, 2.48)], .05), .016, 8), 'satin'); [tie(c, (x0, ry-.05, q), (x0, ry+.06, q), .013, 'satin') for q in (.4, 1.75)]
    [tie(c, (-.70, ry+.06, q), (.70, ry+.06, q), .014, 'satin', 'one') for q in (-.2, .35, 1.85, 2.35)]
    mx, mz = -.58, 2.10; c.add(box(.14, .10, .14, .01).mv(mx, ry+.08, mz), 'satin', 'one'); tie(c, (mx, ry+.1, mz), (mx, ry+.72, mz), .034, 'steel', 'one', 12); tie(c, (mx, ry+.72, mz), (mx, ry+1.28, mz), .024, 'steel', 'one', 10); c.add(cyl(.042, .05, 14).mv(mx, ry+.72, mz), 'satin', 'one'); anemo(c, (mx, ry+1.32, mz), .34, 'one'); [tie(c, (mx, ry+.70, mz), q, .0035, 'steel', 'one', 4) for q in ((-.70, ry+.06, 1.75), (-.70, ry+.06, 2.42), (-.05, ry+.06, 2.35))]
    c.add(lathe([(.0, 0), (.07, .0), (.075, .02), (.03, .10), (.03, .16), (0, .165)], 16).mv(mx+.02, ry+1.0, mz+.09), 'white', 'one')
    c.add(box(.92, .15, .62, .04).mv(0, ry+.09, -.32), 'radome', 'one'); [c.add(box(.70, .008, .012, 0).mv(0, ry+.165, -.52+i*.05), 'grey', 'one') for i in range(9)]; c.add(box(.55, .03, .84, .006).mv(.33, ry+.085, 2.02) if False else box(.5, .02, .5, .004).mv(.38, ry+.09, 2.10), 'gloss', 'one'); [c.add(box(.004, .003, .48, 0).mv(.38-.17+i*.115, ry+.102, 2.10), 'steel', 'one') for i in range(4)]
    ledbar(c, 1.10, .07, .07, (0, ry+.105, -.74), 18); [c.add(box(.03, .10, .05, .005).mv(x, ry+.04, -.72), 'satin') for x in (.42,)]
    for x in (-.62, .62): c.add(lathe([(.07, 0), (.07, .025), (.06, .03), (.055, .095), (.03, .115), (0, .117)], 18).mv(x, ry-.045, 2.42), 'amber', 'one'); 
    antenna(c, (.62, ry-.02, .1), 1.05, .08); antenna(c, (-.55, ry-.01, .1), .5, .05); c.add(cyl(.05, .04, 16, .012).mv(.35, ry+.02, .30), 'white', 'one'); work_lamp(c, (-.38, HR-.045, 2.70), 'both')
    for x in (.62, .84): c.add(tube(bend([(x, .72, 2.75), (x, .74, 2.84), (x, 2.28, 2.80), (x, 2.42, 2.72), (x, 2.42, 2.45)], .10), .013, 7), 'satin', 'one')
    [tie(c, (.62, y, 2.835-(y-.74)*.024), (.84, y, 2.835-(y-.74)*.024), .011, 'satin', 'one', 6) for y in np.arange(.86, 2.25, .24)]
    # ---- sills, arches, mirrors, handles, wipers
    c.trim(G, [('S', af+R+.03, y0), ('S', ar-R-.03, y0)], .09, .03, 'plastic', -.012, step=.5)
    for S, q, a, b in ((B, af, 180, 0), (G, ar, 180, 0)):
        o, i = S.path([('arc', q, yc, R+.055, a, b)], None, False), S.path([('arc', q, yc, R-.008, a, b)], None, False)
        if q == af: o, i = o[o[:, 0] < S.T('S', zd, .5)[0]], i[i[:, 0] < S.T('S', zd, .5)[0]]
        c.panel(S, np.r_[o, i[::-1]], 'plasticg', gap=0, r=.01, off=.012, depth=.03, seal=False, h=.2); arch_liner(c, q, yc, R+.004, .56, .95, -4, 184)
    mirror(c, (1.13, 1.50, -1.42), .19, .33, .10, 'plastic', [(.96, 1.42, -1.44), (1.04, 1.42, -1.44), (1.08, 1.42, -1.43)]); c.add(box(.02, .03, .008, .003).mv(1.18, 1.50, -1.523), 'amber'); handle(c, G, -.40, 1.12); handle(c, G, -.10, 1.12); wipers(c, G, yb, .70); mudflap(c, .9, af+R+.05, .26, .46, .28); mudflap(c, .9, ar+R+.05, .26, .46, .30)
    running_gear(c, af, ar, r, .78, yf=.50, w=.42, z0=-2.4, z1=2.6); exhaust(c, [(.3, .40, 0), (.36, .40, 1.2), (.45, .46, 1.8), (.55, .36, 2.3), (.55, .36, 2.78)], .03); shackle(c, (.40, .40, 2.84), 1); hook(c, (-.3, .42, -2.86), 'red')
    # ---- pictures
    c.decal(G, ('S', 2.42, 1.44), ('S', 1.16, 1.44), ('S', 1.16, 1.66), ('S', 2.42, 1.66), 'kingside', (6, 3)); c.decal(G, ('S', -.42, .72), ('S', -.86, .72), ('S', -.86, 1.16), ('S', -.42, 1.16), 'kinglogo', (4, 5), .003); c.decal(G, ('R', -.70, 1.14), ('R', -.10, 1.14), ('R', -.10, 1.29), ('R', -.70, 1.29), 'kingrear', (3, 2), side='one'); c.decal(G, ('R', .74, .64), ('R', .02, .64), ('R', .02, .88), ('R', .74, .88), 'chev', (4, 2))
    def dirt(V, N, a):
        x, y, z = V.T; d = .62*ss(.95, .38, y)+.18*ss(1.4, .8, y)
        for q in (af, ar): d += .7*ss(q+R-.05, q+R+.08, z)*ss(q+R+1.0, q+R, z)*ss(1.0, .45, y)
        d += .5*ss(2.5, 2.75, z)*ss(2.2, .6, y)+.3*(1-a)*ss(1.3, .8, y); return d
    return c, dirt
def wheel_kingfisher():
    c = Car(MATS); R = .235; tyre(c, .42, .245, R, 32, 36, .008, 'road'); barrel(c, R, .23, 'steel', 36, 'steel'); brake(c, R*.7, -.03)
    c.add(rim_face(R-.012, [sector(R*.60, R*.80, i*36+7, i*36+29, .014) for i in range(10)], .012, .004, lambda r: .06-.045*ss(R*.62, R*.35, r)+.02*ss(R*.8, R*.98, r), 40), 'steel', 'one'); c.add(xw(lathe([(R*.42, 0), (R*.40, .03), (R*.30, .045), (0, .05)], 24, 50)).mv(.045), 'plasticg', 'one'); hub(c, .02, .092, 5, .075, 'bolt', 'steel'); return c
