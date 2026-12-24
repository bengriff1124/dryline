"""Everyday traffic: saloon, family wagon, farm pickup and a highway tractor with its trailer. Generic shapes, low detail."""
from auto import *
def finish(c, B, G, p, zh, my):
    for z in zh: c.trim(B, [('S', z-.09, my), ('S', z+.09, my)], .028, .028, p.hmat or 'plastic', c=.008)
    c.add(box(.18, .13, .09, .03).mv(*p.mir), 'paint'); c.add(box(.10, .03, .03, 0).mv(p.mir[0]-.12, p.mir[1]-.04, p.mir[2]+.01), 'plastic'); a, b = at_dir(G, 'F', -.02, p.G['wb']+.01, .01)[0], at_dir(G, 'F', -.55, p.G['wb']+.05, .01)[0]; c.add(tube([a, b], .008, 4), 'plastic', 'one'); a, b = at_dir(G, 'F', .5, p.G['wb']+.01, .01)[0], at_dir(G, 'F', .04, p.G['wb']+.06, .01)[0]; c.add(tube([a, b], .008, 4), 'plastic', 'one')
    c.add(box(p.W*1.7, .05, p.tail-p.nose-.8, 0).mv(0, p.y0+.02, (p.nose+p.tail)/2), 'under', 'one'); c.add(cyl(.03, .16, 10).rot(90, 0, 0).mv(.45, p.y0+.02, p.tail-.02), 'chrome', 'one')
def dirtf(y0, y1, k=.55): return lambda V, N, a: k*ss(y1, y0, V[:, 1])+.25*(1-a)*ss(1.2, .6, V[:, 1])+.1
def sedan():
    af, ar = -1.42, 1.38; c = Car(MATS, [(.78, af), (.78, ar)], .335); c.lite = True; W = .89
    p = P(af=af, ar=ar, yc=.345, R=.40, y0=.22, ytop=.94, nose=-2.34, tail=2.36, W=W, h=.24, flare=.018, fw=.16, tf=.08, tr=.06, bh0=-1.2, bowf=.18, bowr=.14, crown=.03, slope=lambda z: -.19*ss(-1.0, -2.35, z)+.055*ss(.2, 1.7, z)-.0*z,
      zf=curve((.15, -2.26), (.32, -2.33), (.52, -2.345), (.75, -2.30), (.94, -2.18)), zr=curve((.15, 2.24), (.35, 2.33), (.58, 2.36), (.8, 2.33), (.94, 2.27)), hw=curve((.15, .80), (.3, .85), (.5, .875), (.68, .885), (.72, .872), (.94, .835)), rf=.30, rr=.24, rtop=.08, rows=[.3, .46, .6, .68, .73, .82],
      yl=.60, gl=(.28, .42, .42, .05), bars=2, lp=(.50, .68, .85, .86, .02, .02), gu=(.66, .84, .40), gb=3, gmat='chrome', doors=[-.93, .12, 1.06], dcut=60, yt=.58, tp=(.05, .68, .95, .87), py=.72, plate='tplate0', cowl=-1.18, deck=(1.80, 2.22), glass='glassd',
      G=dict(W=.82, zf=curve((.84, -1.38), (.94, -1.24), (1.44, -.30)), zr=curve((.84, 1.95), (.97, 1.80), (1.44, .98)), hw=curve((.84, .81), (.96, .785), (1.2, .70), (1.44, .59)), rf=.10, rr=.14, yt=1.42, rt=.07, crown=.035, bowf=.15, bowr=.12, mid=.4, wb=.98, wt=1.31, wsx=(.68, .54), rwx=(.58, .46), rwy=(1.02, 1.30), split=.18, belt=(-1.0, 1.5), rearmat='paint',
        side=[[('S', -.98, .98, .04), ('S', .06, .98, .02), ('S', .06, 1.31, .02), ('S', -.32, 1.31, .08)], [('S', .17, .98, .02), ('S', 1.20, .99, .10), ('S', .86, 1.31, .08), ('S', .17, 1.31, .02)]], cuts=[.115]), mir=(.93, 1.0, -.86))
    B, K, G, *_ = autobody(c, p); finish(c, B, G, p, (-.02, .92), .77); return c, dirtf(.2, .8)
def suv():
    af, ar = -1.40, 1.40; c = Car(MATS, [(.8, af), (.8, ar)], .37); c.lite = True; W = .93
    p = P(af=af, ar=ar, yc=.39, R=.445, y0=.29, ytop=1.10, nose=-2.24, tail=2.26, W=W, h=.25, flare=.02, fw=.16, tf=.07, tr=.03, bh0=-1.1, bowf=.16, bowr=.08, crown=.03, slope=lambda z: -.17*ss(-1.0, -2.3, z)+.03*ss(.3, 1.8, z), cladding=True, bmat=None,
      zf=curve((.2, -2.14), (.4, -2.22), (.65, -2.24), (.9, -2.20), (1.1, -2.08)), zr=curve((.2, 2.14), (.42, 2.23), (.7, 2.26), (.95, 2.22), (1.1, 2.17)), hw=curve((.2, .84), (.4, .895), (.65, .92), (.8, .925), (.84, .912), (1.1, .872)), rf=.28, rr=.22, rtop=.08, rows=[.4, .55, .7, .79, .85, .96],
      yl=.70, gl=(.36, .54, .44, .06), bars=2, lp=(.50, .80, .85, .98, .02, .02), gu=(.78, .99, .42), gb=3, gmat='steeld', doors=[-.92, .16, 1.12], dcut=62, yt=.62, tp=(.0, .80, .95, 1.06), py=.84, plate='tplate1', cowl=-1.12, glass='glassd', mould=.50,
      G=dict(W=.86, zf=curve((1.0, -1.30), (1.1, -1.17), (1.68, -.42)), zr=curve((1.0, 2.16), (1.15, 2.10), (1.68, 1.80)), hw=curve((1.0, .855), (1.12, .83), (1.4, .76), (1.68, .66)), rf=.10, rr=.14, yt=1.67, rt=.07, crown=.035, bowf=.14, bowr=.07, mid=.5, wb=1.14, wt=1.55, wsx=(.70, .60), rwx=(.62, .54), rwy=(1.20, 1.54), split=.2, belt=(-.95, 2.0), rearmat='paint',
        side=[[('S', -.93, 1.14, .04), ('S', .10, 1.14, .02), ('S', .10, 1.55, .02), ('S', -.40, 1.55, .08)], [('S', .21, 1.14, .02), ('S', 1.08, 1.14, .02), ('S', 1.06, 1.55, .02), ('S', .21, 1.55, .02)], [('S', 1.19, 1.14, .02), ('S', 1.88, 1.16, .10), ('S', 1.70, 1.55, .08), ('S', 1.17, 1.55, .02)]], cuts=[.155, 1.13]), mir=(.99, 1.17, -.80))
    B, K, G, Rf, *_ = autobody(c, p); finish(c, B, G, p, (0, .98), .93); c.add(tube(bend([(.62, 1.69, -.2), (.62, 1.75, -.1), (.62, 1.75, 1.5), (.62, 1.69, 1.6)], .05, 2), .014, 5), 'steeld'); return c, dirtf(.25, .95)
def pickup():
    af, ar = -1.78, 1.78; c = Car(MATS, [(.84, af), (.84, ar)], .41); c.lite = True; W = .98
    p = P(af=af, ar=ar, yc=.44, R=.50, y0=.42, ytop=1.22, nose=-2.72, tail=2.78, W=W, h=.27, flare=.03, fw=.16, tf=.05, tr=.01, bh0=-1.5, bowf=.12, bowr=.04, crown=.02, slope=lambda z: -.10*ss(-1.5, -2.7, z),
      zf=curve((.3, -2.66), (.5, -2.72), (.8, -2.73), (1.05, -2.70), (1.22, -2.62)), zr=curve((.3, 2.70), (.5, 2.78), (1.22, 2.76)), hw=curve((.3, .92), (.5, .955), (.8, .975), (1.0, .98), (1.04, .968), (1.22, .945)), rf=.22, rr=.10, rtop=.05, rows=[.52, .68, .84, .98, 1.05], 
      yl=.72, gl=(.46, .60, .42, .04), bars=2, lp=(.62, .82, .85, 1.08, .0, .0), gu=(.80, 1.10, .56), gb=4, gmat='chrome', doors=[-1.18, -.14, .82], dcut=0, yt=.66, tp=(.0, .82, .98, 1.17), tlp=[('D', .1, .80, .02), ('R', .80, .80, .02), ('R', .80, 1.15, .02), ('D', .1, 1.15, .02)], py=.55, plate='tplate2', cowl=-1.42, glass='glassd', bed=(.98, 2.66, .80, .82),
      G=dict(W=.88, zf=curve((1.1, -1.60), (1.22, -1.46), (1.86, -.72)), zr=curve((1.1, .86), (1.86, .74)), hw=curve((1.1, .905), (1.24, .885), (1.5, .83), (1.86, .72)), rf=.09, rr=.08, yt=1.85, rt=.07, crown=.03, bowf=.11, bowr=.02, mid=-.1, wb=1.26, wt=1.72, wsx=(.78, .66), rwx=(.62, .58), rwy=(1.30, 1.70), split=-.1, belt=(-1.25, .8), rearmat='paint',
        side=[[('S', -1.24, 1.26, .04), ('S', -.20, 1.26, .02), ('S', -.20, 1.72, .02), ('S', -.70, 1.72, .08)], [('S', -.09, 1.26, .02), ('S', .66, 1.26, .04), ('S', .62, 1.72, .05), ('S', -.09, 1.72, .02)]], cuts=[-.145]), mir=(1.08, 1.32, -1.08))
    B, K, G, *_ = autobody(c, p); finish(c, B, G, p, (-.28, .68), 1.08); c.add(box(1.9, .14, .10, .03).mv(0, .55, 2.83), 'chrome', 'one'); c.add(box(1.5, .3, .02, 0).mv(0, .9, .93), 'plastic', 'one')
    for i in range(3): c.add(lathe([(.12, -.42), (.40, -.42), (.42, -.38), (.42, .38), (.40, .42), (.12, .42)], 18).rot(0, 0, 90).mv(0, .84+.42, 0) if False else box(.34, .20, .5, .02).mv(-.4+i*.4, .93, 1.4+.3*(i % 2)), 'cream' if i % 2 else 'olive', 'one')
    return c, dirtf(.4, 1.1, .7)
def semi():
    c = Car(MATS, [(1.02, -5.45), (1.0, -1.75), (1.0, -.45), (1.0, 5.75), (1.0, 7.0)], .5); c.lite = True; W = 1.2; af = -5.45
    # tractor: sloped bonnet, sleeper cab, fairing
    def ffd(P):
        x, y, z = P.T; k = x/W; f = .03*ss(.80, .64, np.hypot(z-af, y-.56))*ss(.6, .9, k); return np.stack([x*(1-.20*ss(-4.6, -6.7, z))+f, y-.24*ss(-4.9, -6.6, z)*ss(.9, 1.7, y)+.04*(1-k*k)*ss(1.4, 1.7, y), z-.22*(1-k*k)*ss(-5.6, -6.4, z)], -1)
    B = Shell(curve((.4, -6.55), (.7, -6.62), (1.1, -6.60), (1.5, -6.50), (1.72, -6.36)), -2.35, curve((.4, 1.12), (.8, 1.18), (1.2, 1.18), (1.72, 1.08)), .34, .12, 1.72, .14, ffd, .30, [.62, .85, 1.1, 1.35]); top = 'top+.04'; kw = dict(depth=.02); yc, R = .56, .64
    gr = B.path([('F', 0, .86), ('F', .46, .86, .05), ('F', .40, 1.50, .08), ('F', 0, 1.50)]); lp = B.path([('F', .66, .84, .04), ('C', .8, .90, .04), ('C', .95, 1.12, .04), ('F', .66, 1.02, .04)])
    c.panel(B, B.path([('F', 0, .76), ('C', 1, .76), ('C', 1, top), ('F', 0, top)]), 'paint', [gr, lp], **kw); c.panel(B, gr, 'gap', gap=0, r=0, off=-.05); [c.trim(B, [('F', 0, y), ('F', .43, y)], .022, .02, 'chrome', -.02, step=.3) for y in np.linspace(.92, 1.44, 7)]; c.trim(B, [('F', 0, .845), ('F', .48, .845), ('F', .42, 1.52), ('F', 0, 1.52)], .035, .02, 'chrome', step=.3); c.panel(B, lp, 'lens', gap=.003, r=0, off=-.004)
    c.panel(B, B.path([('F', 0, .34), ('C', 1, .36), ('S', af-R-.06, .36), ('S', af-R-.06, .75), ('C', 1, .75), ('F', 0, .75)]), 'paint', r=.012, off=.03, depth=.05); [c.add(box(.16, .07, .02, .01).mv(*at_dir(B, 'F', x, .55, .03)[0]), 'lens') for x in (.62,)]
    a0 = math.degrees(math.asin((.62-yc)/R)); c.panel(B, B.path([('C', 1, .76), ('arc', af, yc, R, 180-math.degrees(math.asin(.2/R)), a0), ('S', -4.42, .62), ('S', -4.42, top), ('C', 1, top)]), 'paint', **kw); arch_liner(c, af, yc, R+.01, .6, 1.12, 0, 180)
    c.panel(B, B.path([('S', -4.42, .95), ('S', -3.45, .95), ('S', -3.45, top), ('S', -4.42, top)]), 'paint', **kw); c.panel(B, B.path([('S', -3.45, .95), ('D', 1, .95), ('D', 1, top), ('S', -3.45, top)]), 'paint', **kw)
    K = Top(lambda x, z: 0*x+1.72, ffd, .24); c.panel(K, K.path([('F', 0, -6.18), ('F', .90, -6.18, .3), ('F', .90, -4.80), ('F', 0, -4.80)]), 'paint', **kw)
    def gfd(P): x, y, z = P.T; k = x/1.1; return np.stack([x, y+.05*(1-k*k)*ss(2.6, 3.0, y), z-.10*(1-k*k)*ss(-3.8, -4.6, z)], -1)
    G = Shell(curve((1.6, -4.98), (1.78, -4.86), (2.55, -4.42), (3.05, -4.05), (3.6, -3.2)), -2.35, curve((1.6, 1.10), (1.8, 1.08), (2.55, 1.04), (3.6, 1.0)), .14, .08, 3.62, .18, gfd, .4, [1.9, 2.25, 2.55, 2.9, 3.25])
    ws = G.path([('F', 0, 1.86), ('F', .90, 1.86, .06), ('F', .86, 2.50, .08), ('F', 0, 2.50)]); dw = G.path([('S', -4.46, 1.84, .05), ('S', -3.55, 1.84, .05), ('S', -3.55, 2.46, .06), ('S', -4.16, 2.46, .08)]); sw = G.path([('S', -3.1, 2.0, .06), ('S', -2.65, 2.0, .06), ('S', -2.65, 2.42, .06), ('S', -3.1, 2.42, .06)])
    c.panel(G, G.path([('F', 0, 1.7), ('C', .9, 1.7), ('C', .9, 2.62), ('F', 0, 2.62)]), 'paint', [ws], **kw); c.panel(G, G.path([('C', .9, 1.7), ('S', -3.45, 1.7), ('S', -3.45, 2.62), ('C', .9, 2.62)]), 'paint', [dw], **kw); c.panel(G, G.path([('S', -3.45, 1.7), ('D', 1, 1.7), ('D', 1, 2.62), ('S', -3.45, 2.62)]), 'paint', [sw], **kw); c.panel(G, G.path([('F', 0, 2.62), ('D', 1, 2.62), ('D', 1, 'top+.02'), ('F', 0, 'top+.02')]), 'paint', **kw)
    for w in (ws, dw, sw): c.window(G, w, 'glassd')
    c.panel(G, G.path([('F', 0, 2.52), ('C', .8, 2.52), ('C', .8, 2.60), ('F', 0, 2.60)]), 'gloss', gap=0, r=.01, off=.10, depth=.10, seal=False); [c.add(box(.10, .03, .04, .01).mv(x, 2.70, -4.50+.05*abs(x)), 'amber', 'one') for x in (-.7, -.35, 0, .35, .7)]
    T_ = Top(lambda x, z: 0*x+3.62, gfd, .4); c.panel(T_, T_.path([('F', 0, -2.98), ('F', .8, -2.98, .1), ('F', .8, -2.55), ('F', 0, -2.55)]), 'paint', gap=0, r=0); c.add(box(2.0, 2.7, .02, 0).mv(0, 2.2, -2.36), 'paint', 'one')
    c.add(cyl(.32, 1.25, 18, .02).rot(90, 0, 0).mv(.92, .72, -3.65), 'alloy'); [c.add(lathe([(.328, -.025), (.328, .025)], 18).rot(90, 0, 0).mv(.92, .72, z), 'steeld') for z in (-4.0, -3.3)]; c.add(box(.42, .04, 1.0, .006).mv(1.0, 1.06, -3.65), 'steeld'); c.add(tube([(.98, 1.0, -2.22), (.98, 3.5, -2.22), (.98, 3.72, -2.12)], .065, 12), 'chrome'); c.add(cyl(.10, 1.1, 14).mv(.98, 2.2, -2.22), 'steel')
    c.add(box(.10, .52, .20, .03).mv(1.36, 2.15, -4.62), 'paint'); c.add(tube([(1.06, 2.36, -4.55), (1.34, 2.36, -4.58)], .015, 5), 'steeld'); c.add(tube([(1.06, 1.94, -4.55), (1.34, 1.94, -4.58)], .015, 5), 'steeld')
    c.add(box(.9, .22, 5.9, 0).mv(0, .86, -2.9), 'frame', 'one'); c.add(box(1.0, .10, .9, .02).mv(0, 1.06, -1.1), 'frame', 'one')
    for z in (-1.75, -.45): c.add(tube(np.array([(1.0, .5+.56*math.sin(a), z+.56*math.cos(a)) for a in np.radians(np.linspace(25, 155, 8))]), 0, prof=[(-.26, -.01), (.26, -.01), (.26, .01), (-.26, .01)], up=A(1, 0, 0)) if False else plate([(.72, 1.055, z-.4), (1.27, 1.055, z-.4), (1.27, 1.055, z+.4), (.72, 1.055, z+.4)], .02, .004, (), (0, 9, z)), 'plastic')
    # trailer
    z0, z1, y0, y1, w = -1.95, 8.10, 1.18, 4.02, 1.27; L = z1-z0
    g = box(w*2, y1-y0, L, 0); 
    for s, m in ((1, 'cargo'),): c.add(plate([(w, y0, z0), (w, y0, z1), (w, y1, z1), (w, y1, z0)], .02, .004, (), (99, 2, 2), .8), m)
    c.add(plate([(-w, y1, z0), (w, y1, z0), (w, y1, z1), (-w, y1, z1)], .02, .004, (), (0, 99, 2), .8), 'cargo', 'one'); c.add(plate([(-w, y0, z0), (w, y0, z0), (w, y1, z0), (-w, y1, z0)], .02, .02, (), (0, 2, -99), .7), 'cargo', 'one'); c.add(box(w*2-.04, .08, L-.04, 0).mv(0, y0+.02, (z0+z1)/2), 'under', 'one')
    for z in np.arange(z0+.42, z1-.2, .76): c.add(box(.014, y1-y0-.22, .05, 0).mv(w+.007, (y0+y1)/2, z), 'cargo')
    for y in (y0+.05, y1-.05): c.add(box(.03, .10, L, .008).mv(w+.012, y, (z0+z1)/2), 'alloy')
    for z in (z0, z1): c.add(box(.06, y1-y0, .06, .01).mv(w-.01, (y0+y1)/2, z), 'alloy')
    for z in np.arange(z0+.5, z1, 1.52): c.add(box(.01, .045, .26, 0).mv(w+.03, y0+.045, z), 'red'); c.add(box(.01, .045, .26, 0).mv(w+.03, y0+.045, z+.27), 'white')
    # doors, bars, lamps, underrun guard
    c.add(plate([(.012, y0+.08, z1), (w-.05, y0+.08, z1), (w-.05, y1-.10, z1), (.012, y1-.10, z1)], .02, .006, (), (0, 2, 99), .7), 'cargo'); c.add(box(w*2, .16, .05, .008).mv(0, y1-.05, z1), 'alloy', 'one'); c.add(box(w*2, .20, .06, .008).mv(0, y0, z1), 'steeld', 'one')
    for x in (.18, .92): c.add(tube([(x, y0+.05, z1+.045), (x, y1-.10, z1+.045)], .014, 6), 'steel'); c.add(box(.22, .03, .03, .006).mv(x-.05, y0+.95, z1+.06), 'steel')
    for y in (1.6, 2.4, 3.2, 3.7): c.add(box(.10, .06, .02, 0).mv(w-.10, y, z1+.012), 'steel')
    [c.add(box(.16, .11, .03, .02).mv(x, y0, z1+.035), 'lensr') for x in (.78, .98)]; [c.add(box(.10, .035, .02, .008).mv(x, y1-.05, z1+.03), 'lensr', 'one') for x in (-.2, 0, .2)]; [c.add(box(.10, .035, .02, .008).mv(w-.14, y1-.05, z1+.03), 'lensr')]
    c.add(box(2.3, .10, .09, .01).mv(0, .52, z1-.02), 'steeld', 'one'); c.add(box(.07, .6, .09, .008).mv(.55, .82, z1-.02), 'steeld'); [c.add(box(.30, .06, .006, 0).mv(x, .52, z1+.027), 'red' if i % 2 else 'white', 'one') for i, x in enumerate(np.arange(-.9, 1.0, .30))]
    c.add(box(.56, .50, .012, .004).mv(.98, .62, 7.72), 'rubber'); c.add(plate([(1.16, .52, 1.4), (1.16, .52, 4.9), (1.16, 1.16, 5.1), (1.16, 1.16, .9)], .014, .004, (), (99, 1, 3)), 'plasticg'); c.add(box(.10, .75, .10, .008).mv(.72, .80, .85), 'steeld'); c.add(box(.24, .03, .24, .004).mv(.72, .42, .85), 'steeld'); c.add(box(1.0, .16, 2.6, 0).mv(0, .95, 6.4), 'frame', 'one')
    for z in (-1.75, -.45, 5.75, 7.0): tie(c, (-1.0, .5, z), (1.0, .5, z), .07, 'frame', 'one', 8)
    S = Flat((w+.022, 0, 0), (0, 0, -1), (0, 1, 0)); c.decal(S, ('F', -6.4, 2.15), ('F', -.6, 2.15), ('F', -.6, 3.6), ('F', -6.4, 3.6), 'freight', (1, 1), .001)
    c.decal(Flat((0, 0, z1+.058), (1, 0, 0), (0, 1, 0)), ('F', .32, y0-.045), ('F', .60, y0-.045), ('F', .60, y0+.06), ('F', .32, y0+.06), 'tplate3', (1, 1), .001, 'one')
    return c, lambda V, N, a: .7*ss(1.6, .5, V[:, 1])+.35*ss(7.9, 8.12, V[:, 2])*ss(3.4, 1.2, V[:, 1])+.15*(1-a)+.12
def _w(r, w, R, mat='alloy', wins=None, seg=26, dual=False):
    c = Car(MATS); h = w/2; p = [(R-.012, -h+.03), (R+.01, -h+.01), ((r+R)/2, -h), (r-.02, -h+.012), (r, -h+.035), (r, h-.035), (r-.02, h-.012), ((r+R)/2, h), (R+.01, h-.01), (R-.012, h-.03)]
    if dual: p = p[:6]+[(r, -.03), (r-.07, -.012), (r-.07, .012), (r, .03)]+p[6:]
    c.add(xw(lathe(p, seg, 34)), 'tyre', 'one'); c.add(xw(lathe([(R, h-.03), (R-.018, h-.02), (R-.022, h-.05)], seg, 50)), mat, 'one'); c.add(xw(disc(R-.01, 16)).mv(-.01), 'gap', 'one'); c.add(rim_face(R-.012, wins, .014, .005, lambda q: h-.06-.02*ss(R*.4, R*.9, q), 24), mat, 'one'); c.add(xw(lathe([(.05, 0), (.05, .02), (0, .026)], 12, 40)).mv(h-.06), 'steeld', 'one'); return c
def w_sedan(): R = .225; return _w(.335, .215, R, 'alloy', [sector(R*.30, R*.88, i*72+9, i*72+63, .02, 2, 8, 8) for i in range(5)])
def w_suv(): R = .24; return _w(.37, .235, R, 'alloyd', [sector(R*.32, R*.88, i*60+8, i*60+52, .015, 2, 6, 6) for i in range(6)])
def w_pickup(): R = .235; return _w(.41, .26, R, 'steel', [sector(R*.5, R*.78, i*45+9, i*45+36, .015, 2) for i in range(8)])
def w_semi(): R = .29; return _w(.5, .30, R, 'steel', [[(R*.66*math.cos(a)+x, R*.66*math.sin(a)+y) for x, y in ngon(.030, 8)] for a in np.arange(8)*pi/4])
def w_dual(): R = .29; return _w(.5, .56, R, 'steel', [[(R*.66*math.cos(a)+x, R*.66*math.sin(a)+y) for x, y in ngon(.030, 8)] for a in np.arange(8)*pi/4], dual=True)
