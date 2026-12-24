"""A parametric car body (nose, wings, doors, tail, glasshouse) used for the rally hatch and for everyday traffic."""
from parts import *
from mudcat import cabin_front, handle, hook, shackle, antenna, dome, anemo, mudflap, work_lamp
class P(dict):
    __getattr__ = dict.get
def autobody(c, p):
    """p holds the proportions; every height is before the bonnet slope is applied. Returns the surfaces for extra parts."""
    zf, zr, yc, R = p.af, p.ar, p.yc, p.R; y0, yb, ym = p.y0, p.ytop, p.ym; top = 'top+.03'; HI = p.hi; N0, N1 = p.nose, p.tail; W = p.W
    def ffd(P):
        x, y, z = P.T; k = x/W; f = np.zeros(len(x))
        for q in (zf, zr): d = np.hypot(z-q, y-yc); f = np.maximum(f, p.flare*ss(R+p.fw, R+.015, d)*ss(y0-.1, y0+.12, y))
        g = p.slope(z)*ss(y0+.02, yb, y); x1 = x*(1-p.tf*ss(p.bh0, N0, z)-p.tr*ss(zr-.2, N1, z))+f*ss(.6, .9, k)
        return np.stack([x1, y+g+p.crown*(1-k*k)*ss(yb-.2, yb, y), z-p.bowf*(1-k*k)*ss(p.bh0+.15, N0+.25, z)+p.bowr*(1-k*k)*ss(N1-.9, N1-.2, z)], -1)
    h = p.h or .12; B = Shell(p.zf, p.zr, p.hw, p.rf, p.rr, yb, p.rtop, ffd, h, p.rows); B.arcs = [(q, yc, R, p.fw) for q in (zf, zr)] if p.flare else (); ang = lambda y: math.degrees(math.asin((y-yc)/R)); a0 = ang(y0+.01); yl = p.yl
    kw = dict(depth=.028) if HI else dict(depth=.02, seal=True)
    # nose: bumper with openings, then the lamp and grille band
    lo = B.path([('F', 0, p.gl[0]), ('F', p.gl[2], p.gl[0], .04), ('F', p.gl[2]+p.gl[3], p.gl[1], .04), ('F', 0, p.gl[1])]); holes = [lo]
    if p.duct: holes.append(B.path([('F', p.duct[0], p.duct[1], .02), ('C', p.duct[2], p.duct[1]+.02, .03), ('C', p.duct[2]-.12, p.duct[3], .03), ('F', p.duct[0]+.03, p.duct[3], .02)]))
    c.panel(B, B.path([('F', 0, y0), ('C', 1, y0+.02), ('arc', zf, yc, R, 180-a0, 180-ang(yl)), ('C', 1., yl), ('F', 0, yl)]), p.bmat or 'paint', holes, **kw)
    for H in holes: c.panel(B, H, 'gap', gap=0, r=0, off=-.07 if HI else -.03)
    for i in range(p.bars or 3): y = p.gl[0]+(p.gl[1]-p.gl[0])*(i+.5)/(p.bars or 3); c.trim(B, [('F', 0, y), ('F', p.gl[2]+.01, y)], .012, .02, 'plastic', -.045)
    lamp = B.path([('F', p.lp[0], p.lp[1], .02), ('C', p.lp[2], p.lp[1]+p.lp[4], .03), ('C', p.lp[2]+.06, p.lp[3], .04), ('F', p.lp[0]-.03, p.lp[3]-p.lp[5], .02)]); hs = [lamp]
    if p.gu: gu = B.path([('F', 0, p.gu[0]), ('F', p.gu[2], p.gu[0], .02), ('F', p.gu[2]-.015, p.gu[1], .02), ('F', 0, p.gu[1])]); hs.append(gu); c.panel(B, gu, 'gap', gap=0, r=0, off=-.05); [c.trim(B, [('F', 0, y), ('F', p.gu[2]-.012, y)], .012, .02, p.gmat or 'plastic', -.03) for y in np.linspace(p.gu[0], p.gu[1], (p.gb or 3)+2)[1:-1]]
    c.panel(B, B.path([('F', 0, yl), ('C', 1, yl), ('C', 1, top), ('F', 0, top)]), 'paint', hs, **kw)
    if HI: bucket(c, B, lamp, .07, 'bucket', 'bucket')
    xm = (p.lp[0]+W-.12)/2; ymn = (p.lp[1]+p.lp[3])/2
    for x in ((p.proj or [p.lp[0]+.09, p.lp[0]+.21]) if HI else ()): q, n = at_dir(B, 'F', x, ymn+.005, -.035); spot(c, q, p.pr or .045, 'hbulb', .045, n=16 if HI else 10)
    if HI: c.trim(B, [('F', p.lp[0]+.02, p.lp[1]+.02), ('C', p.lp[2]-.12, p.lp[1]+p.lp[4]+.02)]+([('C', p.lp[2]-.06, p.lp[3]-.03)] if HI else []), .012, .01, 'drl', -.022, step=.05)
    c.panel(B, lamp, 'lens', gap=.003, r=0, off=-.004)
    # sides
    z1 = p.doors[0]; c.panel(B, B.path([('C', 1, yl), ('arc', zf, yc, R, 180-ang(yl), a0), ('S', z1, y0+.01), ('S', z1, top), ('C', 1, top)]), 'paint', **kw)
    for a, b in zip(p.doors[:-1], p.doors[1:]):
        if b > zr-R-.02: c.panel(B, B.path([('S', a, y0+.01), ('arc', zr, yc, R, 180-a0, 180-p.dcut), ('S', b, yb-.16, .1), ('S', b, top), ('S', a, top)]), 'paint', **kw); last = b
        else: c.panel(B, B.path([('S', a, y0+.01, .02), ('S', b, y0+.01, .02), ('S', b, top), ('S', a, top)]), 'paint', **kw); last = b
    ta = p.tp; tl = B.path([('D', ta[0], ta[1], .03), ('D', ta[2], ta[1]+.01, .02), ('D', ta[2], ta[3], .02), ('D', ta[0]-.05, ta[3]-.01, .04)]) if not p.tlp else B.path(p.tlp); yt = p.yt; sq = [('S', last, yb-.16, .1)] if last > zr-R else [('S', last, y0+.01)]
    c.panel(B, B.path(([('arc', zr, yc, R, 180-p.dcut, ang(yt))] if last > zr-R else [('S', last, y0+.01), ('arc', zr, yc, R, 180-a0, ang(yt))])+[('D', 1, yt), ('D', 1, top), ('S', last, top)]+(sq if last > zr-R else [])), 'paint', [tl], **kw)
    if HI: bucket(c, B, tl, .045, 'tref', 'tref')
    tk = p.tbar or [('D', ta[0]+.08, (ta[1]+ta[3])/2+.02), ('D', ta[2]-.1, (ta[1]+ta[3])/2+.02)]
    if HI: c.trim(B, tk, .03, .012, 'tled', -.035, step=.06); c.trim(B, [(q[0], q[1], q[2]-.055) for q in tk], .022, .01, 'rev', -.035, step=.08)
    c.panel(B, tl, 'lensr', gap=.003, r=0, off=-.003)
    pl = B.path([('R', .21, p.py-.075, .01), ('R', 0, p.py-.075), ('R', 0, p.py+.075), ('R', .21, p.py+.075, .01)]); inb = p.py < yt
    c.panel(B, B.path([('arc', zr, yc, R, ang(yt), a0), ('D', 0, y0+.03), ('D', 1, y0+.05), ('R', 0, y0+.05), ('R', 0, yt), ('D', 1, yt)]), p.bmat or 'paint', [pl] if inb else [], **kw); c.panel(B, B.path([('D', 1, yt), ('R', 0, yt), ('R', 0, top), ('D', 1, top)]), 'paint', [] if inb else [pl], **kw)
    c.panel(B, pl, 'plastic', gap=0, r=0, off=-.02); fp = at_dir(B, 'R', 0, p.py, -.008)[0]; c.add(box(.315, .112, .006, .002).mv(0, p.py, fp[2]), 'plate', 'one'); F_ = Flat((0, p.py, fp[2]+.0045), (1, 0, 0), (0, 1, 0)); c.decal(F_, ('F', -.155, -.054), ('F', .155, -.054), ('F', .155, .054), ('F', -.155, .054), p.plate, (1, 1), side='one')
    c.panel(B, B.path([('D', .1, y0-.05), ('R', 0, y0-.05), ('R', 0, y0+.16), ('D', .1, y0+.16)]), 'plastic', r=0, gap=0, off=-.02); c.panel(B, B.path([('F', 0, y0-.03), ('C', 1, y0-.03), ('C', 1, y0+.06), ('F', 0, y0+.06)]), 'plastic', r=0, gap=0, off=-.02)
    c.trim(B, [('S', zf+R+.03, y0), ('S', zr-R-.03, y0)], .07, .02, 'plastic', -.01, step=.4)
    if p.mould: c.trim(B, [('S', p.doors[0]+.03, p.mould), ('S', p.doors[-1]-.1, p.mould)], .04, .01, 'plastic', step=.4)
    for q in (zf, zr):
        arch_liner(c, q, yc, R+.004, W-.42, W-.05, a0, 180-a0)
        if p.cladding:
            o, i = B.path([('arc', q, yc, R+.055, 180-a0, a0)], None, False), B.path([('arc', q, yc, R-.008, 180-a0, a0)], None, False); c.panel(B, np.r_[o, i[::-1]], 'plastic', gap=0, r=.01, off=.012, depth=.03, seal=False, h=.2)
    # bonnet and scuttle
    ri = p.hw(yb)-p.rtop-.03; bz = float(p.zf(yb))+p.rtop+.03; rc = max(p.rf-p.rtop-.03, .03); K = Top(p.hood or (lambda x, z: 0*x+yb), ffd, h); ho = K.path([('F', 0, bz), ('F', ri, bz, rc*1.7), ('F', ri, p.cowl), ('F', 0, p.cowl)]); hv = [K.path(v) for v in (p.vents or [])]; c.panel(K, ho, p.hoodmat or 'paint', hv, **kw)
    for v in hv: c.panel(K, v, 'gap', gap=0, r=0, off=-.03)
    c.panel(K, K.path([('F', 0, p.cowl), ('F', ri+.02, p.cowl), ('F', ri+.02, p.cowl+.3), ('F', 0, p.cowl+.3)]), 'plastic', off=-.012, r=0, gap=0)
    # glasshouse
    g = P(p.G); Wg = g.W
    def gfd(P):
        x, y, z = P.T; k = x/Wg; q = ffd(P) if p.gffd else P; return np.stack([q[:, 0], y+g.crown*(1-k*k)*ss(g.yt-.35, g.yt, y)+(g.slope(z)*ss(yb, g.yt, y) if g.slope else 0), z-g.bowf*(1-k*k)*ss(g.mid, g.mid-.7, z)+g.bowr*(1-k*k)*ss(g.mid+.1, g.mid+.8, z)], -1)
    G = Shell(g.zf, g.zr, g.hw, g.rf, g.rr, g.yt, g.rt, gfd, h*1.25); gt = 'top+.03'; yw, yh = g.wb, g.wt; yB = yb-.06
    ws = G.path([('F', 0, yw+.01), ('F', g.wsx[0], yw+.01, .05), ('F', g.wsx[1], yh+.015, .05), ('F', 0, yh+.015)]); rw = G.path([('R', g.rwx[0], g.rwy[0], .05), ('R', 0, g.rwy[0]), ('R', 0, g.rwy[1]), ('R', g.rwx[1], g.rwy[1], .05)]); wins = [G.path(w) for w in g.side]; cuts = g.cuts
    c.panel(G, G.path([('F', 0, yB), ('C', .85, yB), ('C', .85, yh+.045), ('S', g.split, yh+.045), ('S', g.split, gt), ('F', 0, gt)]), 'paint', [ws], **kw); c.panel(G, G.path([('S', g.split, yh+.045), ('D', 1, yh+.045), ('D', 1, yB), ('R', 0, yB), ('R', 0, gt), ('S', g.split, gt)]), g.rearmat or 'paint', [rw], gap=.001, r=.003, **kw)
    fe = [('C', .85)]+[('S', z) for z in cuts]+[('D', 1)]
    for (k0, a), (k1, b), w in zip(fe[:-1], fe[1:], wins): c.panel(G, G.path([(k0, a, yB), (k1, b, yB), (k1, b, yh+.045), (k0, a, yh+.045)]), g.pillar or 'paint', [w], **kw); HI and c.panel(G, G.path([(k0, a, yB), (k1, b, yB), (k1, b, yh+.03), (k0, a, yh+.03)]), 'liner', [w], gap=0, r=0, off=-.03, flip=True, h=.4)
    for w in [ws, rw]+wins: c.window(G, w, p.glass or 'glass')
    c.trim(G, [('S', g.belt[0], yw-.018), ('S', g.belt[1], yw-.018+(g.bs or 0))], .018, .01, p.beltmat or 'plastic', step=.3)
    Rf = Top(lambda x, z: 0*x+g.yt, gfd, h*1.4); rx = g.hw(g.yt)-g.rt-.03; z0, z1 = float(g.zf(g.yt))+g.rt+.03, float(g.zr(g.yt))-g.rt-.03; c.panel(Rf, Rf.path([('F', 0, z0), ('F', rx, z0, .05), ('F', rx, z1, .08), ('F', 0, z1)]), p.roofmat or 'paint', gap=.0015, r=.003, depth=.01)
    if HI: c.panel(Rf, Rf.path([('F', 0, z0-.03), ('F', rx+.04, z0-.03), ('F', rx+.04, z1+.03), ('F', 0, z1+.03)]), 'liner', gap=0, r=0, off=-.035, flip=True, h=.5); c.panel(G, G.path([('F', 0, yB), ('C', .9, yB), ('C', .9, g.yt-.05), ('F', 0, g.yt-.05)]), 'liner', [ws], gap=0, r=0, off=-.03, flip=True, h=.5); c.panel(G, G.path([('D', .1, yB), ('R', 0, yB), ('R', 0, g.yt-.05), ('D', .1, g.yt-.05)]), 'liner', [rw], gap=0, r=0, off=-.03, flip=True, h=.5)
    if p.bed:  # open load bed with capped rails
        z0_, z1_, xb, yf = p.bed; c.panel(K, K.path([('F', 0, z0_-.06), ('F', ri+.03, z0_-.06), ('F', ri+.03, z1_+.04), ('F', 0, z1_+.04)]), 'plastic', [K.path([('F', -.001, z0_), ('F', xb, z0_), ('F', xb, z1_), ('F', -.001, z1_)])] if 0 else (), gap=0, r=0, off=-.004) if 0 else None
        hb = yb-yf; c.add(box(.10, .02, z1_-z0_, 0).mv(xb+.05, yb+.004, (z0_+z1_)/2), 'plastic'); c.add(box(xb*2+.2, .02, .08, 0).mv(0, yb+.004, z1_+.03), 'plastic', 'one')
        c.add(box(.02, hb, z1_-z0_, 0).mv(xb+.01, yf+hb/2, (z0_+z1_)/2), 'bedliner'); c.add(box(xb*2, hb, .02, 0).mv(0, yf+hb/2, z1_), 'bedliner', 'one'); c.add(box(xb*2, .02, z1_-z0_, 0).mv(0, yf, (z0_+z1_)/2), 'bedliner', 'one'); [c.add(box(.06, .015, z1_-z0_, 0).mv(x, yf+.015, (z0_+z1_)/2), 'bedliner', 'one') for x in np.linspace(-xb+.1, xb-.1, 6)]
    if p.deck:  # boot lid
        c.panel(K, K.path([('F', 0, p.deck[0]), ('F', ri-.03, p.deck[0], .05), ('F', ri-.03, p.deck[1], .15), ('F', 0, p.deck[1])]), 'paint', **kw)
        c.panel(K, K.path([('F', 0, p.deck[0]-.3), ('F', ri+.03, p.deck[0]-.3), ('F', ri+.03, p.deck[1]+.03), ('F', 0, p.deck[1]+.03)]), 'paint', gap=0, r=0, off=-.012)
    # cabin tub
    if not HI: return B, K, G, Rf, ffd, gfd
    fl = p.fl; zz = (p.cowl+N1)/2+.1; c.add(box(W*1.7, .04, N1-p.cowl-.3, 0).mv(0, fl, zz), 'cabin', 'one'); c.panel(B, B.path([('S', p.cowl+.05, fl), ('S', N1-.3, fl), ('S', N1-.3, yb-.01), ('S', p.cowl+.05, yb-.01)]), 'cabin', gap=0, r=0, off=-.06, flip=True, h=.5)
    return B, K, G, Rf, ffd, gfd
