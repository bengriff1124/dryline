"""Vehicle modelling kit for Dryline: car bodies are built the way real ones are, as separate pressed panels.

A body surface (Shell, Top) is a smooth function of two parameters. A panel is a 2D outline on that surface: it is cut,
triangulated, given a rolled edge and a flange, so shut lines, wheel arches and lamp apertures are real gaps and the
normals come from the exact surface (clean reflections). Everything is in metres: x right, y up, z back (car faces -z).
Only the right half is modelled for symmetric parts; the game mirrors it when it loads."""
import bpy, math, base64, json
import numpy as np
from mathutils.geometry import delaunay_2d_cdt
from mathutils import Vector
from scipy.interpolate import PchipInterpolator
pi = math.pi
A = lambda *v: np.array(v, float)

def curve(*p):
    p = np.array(p, float); f = PchipInterpolator(p[:, 0], p[:, 1]); lo, hi = p[0, 0], p[-1, 0]
    return lambda v: f(np.clip(v, lo, hi))
def ss(a, b, v):
    t = np.clip((np.asarray(v, float)-a)/(b-a), 0, 1); return t*t*(3-2*t)
def unit(v): return v/np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
def fn(f): return f if callable(f) else (lambda y, c=float(f): np.full(np.shape(y), c))

# ---------- free meshes ----------
class Geo:
    def __init__(s, V, F, N=None): s.V = np.asarray(V, float).reshape(-1, 3); s.F = np.asarray(F, int).reshape(-1, 3); s.N = None if N is None else np.asarray(N, float).reshape(-1, 3)
    def mv(s, x=0, y=0, z=0): return Geo(s.V+A(x, y, z), s.F, s.N)
    def rot(s, ax=0, ay=0, az=0):  # degrees, x then y then z
        R = np.eye(3)
        for k, a in enumerate((ax, ay, az)):
            c, q = math.cos(math.radians(a)), math.sin(math.radians(a)); i, j = (k+1) % 3, (k+2) % 3
            M = np.eye(3); M[i, i] = c; M[j, j] = c; M[i, j] = -q; M[j, i] = q; R = M@R
        return Geo(s.V@R.T, s.F, None if s.N is None else s.N@R.T)
    def sc(s, x=1, y=None, z=None):
        k = A(x, x if y is None else y, x if z is None else z); F = s.F[:, ::-1] if np.prod(k) < 0 else s.F
        return Geo(s.V*k, F, None if s.N is None else unit(s.N/k))
    def mirror(s): return s.sc(-1, 1, 1)
    def flip(s): return Geo(s.V, s.F[:, ::-1], None if s.N is None else -s.N)
    def frame(s, o, u, v, n): return Geo(A(*o)+s.V[:, :1]*u+s.V[:, 1:2]*v+s.V[:, 2:]*n, s.F, None if s.N is None else s.N[:, :1]*u+s.N[:, 1:2]*v+s.N[:, 2:]*n)
    def shade(s, crease=40):
        """area-weighted normals, split where faces meet at more than `crease` degrees"""
        _, inv = np.unique(np.round(s.V*2e4).astype(np.int64), axis=0, return_inverse=True); inv = inv.reshape(-1)
        F = s.F; fn_ = np.cross(s.V[F[:, 1]]-s.V[F[:, 0]], s.V[F[:, 2]]-s.V[F[:, 0]]); ar = np.linalg.norm(fn_, axis=1); ok = ar > 1e-12; F, fn_, ar = F[ok], fn_[ok], ar[ok]; u = fn_/ar[:, None]
        cv = inv[F].reshape(-1); cf = np.repeat(np.arange(len(F)), 3); o = np.argsort(cv, kind='stable'); st = np.searchsorted(cv[o], np.arange(inv.max()+2)); cnt = st[cv+1]-st[cv]
        a = np.repeat(np.arange(len(cv)), cnt); k = np.arange(len(a))-np.repeat(np.cumsum(cnt)-cnt, cnt); b = cf[o[st[cv[a]]+k]]
        m = (u[cf[a]]*u[b]).sum(1) > math.cos(math.radians(crease)); N = np.zeros((len(cv), 3)); np.add.at(N, a[m], fn_[b[m]]); N = unit(N)
        key = np.c_[cv, np.round(N*400).astype(int)]; _, i, j = np.unique(key, axis=0, return_index=True, return_inverse=True); j = j.reshape(-1)
        return Geo(s.V[F.reshape(-1)[i]], j.reshape(-1, 3), N[i])
def join(*g):
    V, F, N, o = [], [], [], 0
    for q in g:
        if q.N is None: q = q.shade()
        V.append(q.V); F.append(q.F+o); N.append(q.N); o += len(q.V)
    return Geo(np.concatenate(V), np.concatenate(F), np.concatenate(N))

def box(w, h, d, c=.008):
    """box with small chamfers that shade as rounded edges; c=0 gives a plain 12-triangle box"""
    if c <= 0 or min(w, h, d) < .0135:
        V, F = [], []
        for ax in range(3):
            for s in (-1, 1):
                i, j = (ax+1) % 3, (ax+2) % 3; o = len(V)
                for p, q in ((-1, -1), (1, -1), (1, 1), (-1, 1)): v = [0, 0, 0]; v[ax] = s; v[i] = p; v[j] = q; V.append(v)
                F += [[o, o+1, o+2], [o, o+2, o+3]] if s > 0 else [[o, o+2, o+1], [o, o+3, o+2]]
        g = Geo(np.array(V)*A(w, h, d)/2, F); g.N = np.repeat([[(s if a == 0 else 0), (s if a == 1 else 0), (s if a == 2 else 0)] for a in range(3) for s in (-1, 1)], 4, axis=0).astype(float); return g
    H = A(w, h, d)/2; c = min(c, H.min()*.95); V = []; ix = {}
    for sx in (-1, 1):
        for sy in (-1, 1):
            for sz in (-1, 1):
                for ax in range(3):
                    p = A(sx, sy, sz)*(H-c); p[ax] = (sx, sy, sz)[ax]*H[ax]; ix[sx, sy, sz, ax] = len(V); V.append(p)
    F = []
    def poly(*q):
        P = [V[i] for i in q]; n = np.cross(P[1]-P[0], P[2]-P[0]); q = q if n@sum(P) > 0 else q[::-1]
        for k in range(1, len(q)-1): F.append([q[0], q[k], q[k+1]])
    S2 = ((-1, -1), (1, -1), (1, 1), (-1, 1))
    for ax in range(3):
        i, j = (ax+1) % 3, (ax+2) % 3
        for s in (-1, 1):
            q = []
            for p, r in S2: t = [0, 0, 0]; t[ax] = s; t[i] = p; t[j] = r; q.append(ix[(*t, ax)])
            poly(*q)
        for p, r in S2:  # edges along ax
            t0 = [0, 0, 0]; t0[i] = p; t0[j] = r; a_ = list(t0); b_ = list(t0); a_[ax] = -1; b_[ax] = 1
            poly(ix[(*a_, i)], ix[(*b_, i)], ix[(*b_, j)], ix[(*a_, j)])
    for t in [(x, y, z) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]: poly(ix[(*t, 0)], ix[(*t, 1)], ix[(*t, 2)])
    return Geo(V, F).shade(180)
def lathe(prof, n=16, crease=38, a0=0, a1=360, cap=False):
    """revolve (radius, height) points round the y axis; list the profile so that the outside is on its right going up"""
    p = np.array(prof, float); full = abs(a1-a0) >= 360; m = n if full else n+1; an = np.radians(a0+(a1-a0)*np.arange(m)/n)
    V = np.stack([p[:, 0][None]*np.cos(an)[:, None], np.repeat(p[:, 1][None], m, 0), p[:, 0][None]*np.sin(an)[:, None]], -1).reshape(-1, 3); k = len(p); F = []
    for i in range(n):
        j = (i+1) % m
        for q in range(k-1):
            a, b, c, d = i*k+q, i*k+q+1, j*k+q+1, j*k+q
            if p[q, 0] > 1e-6: F.append([a, b, d])
            if p[q+1, 0] > 1e-6: F.append([b, c, d])
    return Geo(V, F).shade(crease)
def cyl(r, h, n=16, c=.004, r2=None):
    r2 = r if r2 is None else r2; c = min(c, h*.45, r*.9)
    if n <= 8 and r < .017 and h < .03: return lathe([(r, -h/2), (r*.86, h/2), (0, h/2)], 5 if r < .01 else 6, 20)  # bolt head
    return lathe([(0, -h/2), (r-c, -h/2), (r, -h/2+c), (r2, h/2-c), (r2-c, h/2), (0, h/2)], n)
def disc(r, n=16): return lathe([(r, 0), (0, 0)], n)
def ball(r, n=16, m=10, a=-90, b=90): t = np.radians(np.linspace(a, b, m+1)); return lathe(np.c_[np.cos(t)*r, np.sin(t)*r], n, 80)
def torus(R, r, n=24, m=8, a0=0, a1=360): t = np.linspace(0, 2*pi, m+1); return lathe(np.c_[R+np.cos(t)*r, np.sin(t)*r], n, 100, a0, a1)
def bend(pts, r, k=4):
    """round the corners of a 3D polyline"""
    P = [A(*p) for p in pts]; out = [P[0]]
    for i in range(1, len(P)-1):
        a, b, c = P[i-1], P[i], P[i+1]; la, lc = np.linalg.norm(a-b), np.linalg.norm(c-b); l = min(r, la*.45, lc*.45); s, e = b+(a-b)/la*l, b+(c-b)/lc*l
        for t in np.linspace(0, 1, k+1): out.append((1-t)**2*s+2*t*(1-t)*b+t*t*e)
    return np.array(out+[P[-1]])
def tube(path, r, n=8, closed=False, cap=True, prof=None, crease=60, up=None):
    """sweep a circle, or an open/closed 2D profile `prof`, along a 3D path"""
    P = np.array(path, float); m = len(P); T = np.zeros_like(P)
    if closed: T = unit(np.roll(P, -1, 0)-np.roll(P, 1, 0))
    else: T[1:-1] = unit(unit(P[2:]-P[1:-1])+unit(P[1:-1]-P[:-2])) if m > 2 else 0; T[0] = unit(P[1]-P[0]); T[-1] = unit(P[-1]-P[-2])
    if prof is None: a = np.arange(n)*2*pi/n+pi/n; prof = np.c_[np.cos(a), np.sin(a)]*r
    prof = np.array(prof, float); prof = prof if area2(prof) > 0 else prof[::-1]; n = len(prof); u = up if up is not None else (A(0, 1, 0) if abs(T[0][1]) < .9 else A(1, 0, 0)); V = []
    for i in range(m):
        if up is None: u = unit(u-T[i]*(u@T[i])); w = np.cross(T[i], u)
        else: w = unit(np.cross(T[i], u)); u = np.cross(w, T[i])
        q = 1.
        V.append(P[i]+(prof[:, :1]*w+prof[:, 1:]*u)*q)
        if up is not None: u = up
    V = np.concatenate(V); F = []
    for i in range(m if closed else m-1):
        j = (i+1) % m
        for k in range(n): a, b, c, d = i*n+k, i*n+(k+1) % n, j*n+(k+1) % n, j*n+k; F += [[a, b, c], [a, c, d]]
    if cap and not closed:
        for k in range(1, n-1): F.append([0, k+1, k]); o = (m-1)*n; F.append([o, o+k, o+k+1])
    return Geo(V, np.array(F)[:, ::-1]).shade(crease)
def coil(r, rw, h, turns, n=8, m=5):
    a = np.linspace(0, 2*pi*turns, int(n*turns)+1); return tube(np.c_[np.cos(a)*r, np.linspace(0, h, len(a)), np.sin(a)*r], rw, m)

# ---------- outlines ----------
def loop_offset(P, d):
    """move a CCW loop inwards; d is one distance per edge i->i+1"""
    e = np.roll(P, -1, 0)-P; n = np.c_[-e[:, 1], e[:, 0]]; n = unit(n); d = np.broadcast_to(np.asarray(d, float), (len(P),))
    n0, d0 = np.roll(n, 1, 0), np.roll(d, 1); det = n0[:, 0]*n[:, 1]-n0[:, 1]*n[:, 0]; dot = (n0*n).sum(1); O = np.zeros_like(P)
    par = np.abs(det) < .06
    with np.errstate(all='ignore'): O[:, 0] = (d0*n[:, 1]-d*n0[:, 1])/det; O[:, 1] = (n0[:, 0]*d-n[:, 0]*d0)/det
    O[par] = unit(n0+n)[par]*np.maximum(d0, d)[par, None]; L = np.linalg.norm(O, axis=1); mx = np.maximum(d0, d)*2.6+1e-9; k = np.minimum(1, mx/np.maximum(L, 1e-12)); return P+O*k[:, None]
def aim(g, o, d):
    """turn a mesh so that its y axis points along d and move it to o"""
    d = unit(A(*d)); u = unit(np.cross(d, A(0, 0, 1) if abs(d[2]) < .9 else A(1, 0, 0))); v = np.cross(u, d); f = lambda p: p[:, :1]*u+p[:, 1:2]*d+p[:, 2:]*v; return Geo(A(*o)+f(g.V), g.F, None if g.N is None else f(g.N))
def area2(P): x, y = P[:, 0], P[:, 1]; return .5*np.sum(x*np.roll(y, -1)-y*np.roll(x, -1))
def clean(P, eps=2e-4):
    keep = np.linalg.norm(P-np.roll(P, 1, 0), axis=1) > eps; return P[keep]
def ccw(P): return P if area2(P) > 0 else P[::-1]
def inside(Q, loops):
    c = np.zeros(len(Q), bool)
    for P in loops:
        a, b = P, np.roll(P, -1, 0)
        for i in range(0, len(Q), 4000):
            q = Q[i:i+4000]; y = q[:, 1:2]; m = (a[:, 1] > y) != (b[:, 1] > y)
            with np.errstate(all='ignore'): xi = (b[:, 0]-a[:, 0])*(y-a[:, 1])/(b[:, 1]-a[:, 1])+a[:, 0]
            c[i:i+4000] ^= ((m & (q[:, :1] < xi)).sum(1) % 2).astype(bool)
    return c
def dist_loops(Q, loops):
    D = np.full(len(Q), 1e9)
    for P in loops:
        a, b = P, np.roll(P, -1, 0); ab = b-a; L = np.maximum((ab**2).sum(1), 1e-14)
        for i in range(0, len(Q), 2000):
            q = Q[i:i+2000, None]; t = np.clip(((q-a)*ab).sum(2)/L, 0, 1); D[i:i+2000] = np.minimum(D[i:i+2000], np.sqrt((((a+t[..., None]*ab)-q)**2).sum(2)).min(1))
    return D
def cdt(loops, extra, warp=None):
    raw = np.concatenate([*loops, np.zeros((0, 2)) if not len(extra) else np.asarray(extra)])
    if warp: loops = [warp(l) for l in loops]; extra = warp(extra) if len(extra) else extra
    P = [Vector(p) for l in loops for p in l]+[Vector(p) for p in extra]; E = []; o = 0
    for l in loops: n = len(l); E += [(o+i, o+(i+1) % n) for i in range(n)]; o += n
    v, _, f, ov, _, _ = delaunay_2d_cdt(P, E, [], 0, 1e-7)
    Q = np.array([(p.x, p.y) for p in v]); F = np.array([t for t in f if len(t) == 3], int).reshape(-1, 3); F = F[inside(Q[F].mean(1), loops)]
    a = Q[F]; s = (a[:, 1, 0]-a[:, 0, 0])*(a[:, 2, 1]-a[:, 0, 1])-(a[:, 1, 1]-a[:, 0, 1])*(a[:, 2, 0]-a[:, 0, 0]); F[s < 0] = F[s < 0][:, ::-1]; F = F[np.abs(s) > 1e-9]; ov = [o_[0] if len(o_) else -1 for o_ in ov]
    if warp: q = np.array(ov); Q[q < 0] = warp(Q[q < 0], True); Q[q >= 0] = raw[q[q >= 0]]
    return Q, F, ov
def round2(P, r, k=4):
    """fillet the corners of a 2D polygon; r is one radius or one per corner"""
    P = np.array(P, float); n = len(P); r = np.broadcast_to(r, (n,)); out = []
    for i in range(n):
        a, b, c = P[i-1], P[i], P[(i+1) % n]; la, lc = np.linalg.norm(a-b), np.linalg.norm(c-b); l = min(r[i], la*.48, lc*.48)
        if l < 1e-4: out.append(b); continue
        s, e = b+(a-b)/la*l, b+(c-b)/lc*l; out += [(1-t)**2*s+2*t*(1-t)*b+t*t*e for t in np.linspace(0, 1, k+1)]
    return np.array(out)
def prism(poly, depth, bev=.006, holes=(), back=False, crease=62, grid=0):
    """extrude a 2D outline along z from 0 to depth with a chamfer on the front rim"""
    L = [ccw(clean(np.array(poly, float)))]+[ccw(clean(np.array(h, float)))[::-1] for h in holes]; I = [loop_offset(l, bev) for l in L]; ex = []
    if grid:  # points inside a large flat face, so that baked shading has somewhere to live; a close ring keeps edge shading at the edge
        lo, hi = I[0].min(0), I[0].max(0); u, v = np.meshgrid(np.arange(lo[0]+grid/2, hi[0], grid), np.arange(lo[1]+grid/2, hi[1], grid)); ex = np.c_[u.ravel(), v.ravel()]; ex = ex[inside(ex, I)] if len(ex) else ex; ex = ex[dist_loops(ex, I) > grid*.42] if len(ex) else ex
    Q, F, ov = cdt(I, ex); V = [np.c_[Q, np.full(len(Q), depth)]]; FF = [F]; o = len(Q)
    if back: V.append(np.c_[Q, np.zeros(len(Q))]); FF.append(F[:, ::-1]+o); o += len(Q)
    for l, i in zip(L, I):
        n = len(l); R = [np.c_[i, np.full(n, depth)], np.c_[l, np.full(n, depth-bev)], np.c_[l, np.zeros(n)]]
        V += R; a = np.arange(n); b = (a+1) % n
        for q in range(2): u, w = o+q*n, o+(q+1)*n; FF += [np.c_[w+a, w+b, u+b], np.c_[w+a, u+b, u+a]]
        o += 3*n
    return Geo(np.concatenate(V), np.concatenate(FF)).shade(crease)
def rrect(w, h, r, k=3): return round2([(-w/2, -h/2), (w/2, -h/2), (w/2, h/2), (-w/2, h/2)], r, k)
def ngon(r, n, a=0): t = np.arange(n)*2*pi/n+math.radians(a); return np.c_[np.cos(t)*r, np.sin(t)*r]
def dens(P, g):
    """split long edges"""
    if not g: return P
    P = np.asarray(P, float); out = []
    for a, b in zip(P, np.roll(P, -1, 0)): m = max(1, int(round(np.linalg.norm(b-a)/g))); out += [a+(b-a)*t/m for t in range(m)]
    return np.array(out)
def plate(pts, th=.012, bev=.004, holes=(), hint=None, grid=0):
    """flat plate from 3D corner points; its outer face lies on the points, `hint` is any point on the outside"""
    P = np.array(pts, float); c = P.mean(0); n = sum(np.cross(P[i]-c, P[(i+1) % len(P)]-c) for i in range(len(P))); n = unit(n)
    if hint is not None and n@(A(*hint)-c) < 0: P = P[::-1]; n = -n
    u = unit(P[1]-P[0]); u = unit(u-n*(u@n)); v = np.cross(n, u); q = np.c_[(P-c)@u, (P-c)@v]; hs = [np.c_[(np.array(h, float)-c)@u, (np.array(h, float)-c)@v] for h in holes]
    return prism(dens(q, grid), th, bev, [dens(h, grid) for h in hs], grid=grid).frame(c-n*th, u, v, n)

# ---------- body surfaces ----------
class Surf:
    h = .06; rows = None; arcs = ()
    def at(s, Q, off=0., nrm=False):
        Q = np.asarray(Q, float); p = s.map(Q)
        if nrm or np.any(off):
            e = 8e-4; a = s.map(Q+A(e, 0))-s.map(Q-A(e, 0)); b = s.map(Q+A(0, e))-s.map(Q-A(0, e)); n = unit(np.cross(b, a)); p = p+n*np.asarray(off, float).reshape(-1, 1) if np.ndim(off) else p+n*off
            return p, n
        return p, None
    def path(s, pts, step=None, closed=True):
        """control points -> dense loop in parameter space. (kind,a,v[,r]) or ('arc',zc,yc,R,a0,a1)"""
        step = step or s.h; C = []
        for p in pts:
            if p[0] == 'arc':
                _, zc, yc, R, a0, a1 = p; n = max(3, int(abs(math.radians(a1-a0))*R/step*1.25)); C += [('S', zc+R*math.cos(t), yc+R*math.sin(t), 0) for t in np.radians(np.linspace(a0, a1, n+1))]
            else: C.append((p[0], p[1], s.v(p[2]), p[3] if len(p) > 3 else 0))
        n = len(C); X = np.array([s.T(c[0], c[1], c[2]) for c in C]); out = []
        def edge(i, j):
            a, b = C[i], C[j]; m = max(1, int(math.ceil(np.linalg.norm(X[i]-X[j])/(step*(2.2 if a[0] == b[0] == 'S' and abs(a[2]-b[2]) < .02 else 1))))); t = np.linspace(0, 1, m+1)
            return s.finer(np.array([s.T(a[0], a[1]+(b[1]-a[1])*q, a[2]+(b[2]-a[2])*q) for q in t]) if a[0] == b[0] else X[i]+(X[j]-X[i])*t[:, None])
        rg = range(n if closed else n-1); E = [edge(i, (i+1) % n) for i in rg]
        cut = [min(C[i][3], .45*np.linalg.norm(X[i]-X[i-1]), .45*np.linalg.norm(X[i]-X[(i+1) % n])) for i in range(n)]
        for i in rg:
            e = E[i]; j = (i+1) % n; k = np.linalg.norm(e-X[i], axis=1) > cut[i]+1e-9 if cut[i] > 0 else np.ones(len(e), bool); k &= np.linalg.norm(e-X[j], axis=1) > max(cut[j], 1e-9)
            if cut[i] > 0:
                b = X[i]; u, w = unit(E[i-1][-2]-b), unit(e[1]-b); m = max(3, min(6, int(cut[i]*24)+3))
                for t in np.linspace(0, 1, m+1): out.append((1-t)**2*(b+u*cut[i])+2*t*(1-t)*b+t*t*(b+w*cut[i]))
            out += list(e[k])
        if not closed: out.append(X[-1])
        P = np.array(out); return clean(P) if closed else P
    def v(s, v): return v
    def finer(s, e): return e
class Shell(Surf):
    """Wrap round the car: outline at each height is a rounded rectangle with nose zf(y), tail zr(y), half width hw(y).
    The top edge rolls inwards with radius rtop. Kinds: F x on the nose, C 0..1 front corner, S z on the side, D rear corner, R x on the tail."""
    def __init__(s, zf, zr, hw, rf=.1, rr=.1, ytop=9., rtop=.05, ffd=None, h=.06, rows=None):
        s.zf, s.zr, s.hw, s.rf, s.rr = map(fn, (zf, zr, hw, rf, rr)); s.ytop, s.rtop, s.ffd, s.h = ytop, rtop, ffd, h; y1 = ytop-rtop; s.rows = sorted([r for r in (np.arange(.2, 4, h) if rows is None else rows) if r < y1-.02]+[y1+rtop*q for q in ((0, .7, 1.3) if h > .19 else (0, .5, 1., 1.45))]); m = min(ytop, 1.)*.8; s.A = float(s.rf(m))*pi/2; s.B = float(s.rr(m))*pi/2
    def v(s, v):
        if isinstance(v, str): k = float(v[3:] or 0); return s.ytop-s.rtop+s.rtop*pi/2+k  # 'top', 'top+.05'
        return v
    def corners(s, v):
        y, HW, ZF, ZR, RF, RR = s.base(np.asarray(v, float)); tb = s.A+(ZR-RR)-(ZF+RF); return tb
    def finer(s, e):
        """more points where an edge runs round a corner post"""
        out = [e[0]]
        for a, b in zip(e[:-1], e[1:]):
            tb = float(s.corners((a[1]+b[1])/2)); m = 1; lo, hi = min(a[0], b[0]), max(a[0], b[0])
            for c0, L in ((0, s.A), (tb, s.B)):
                ov = min(hi, c0+L)-max(lo, c0)
                if ov > 1e-6: m = max(m, int(math.ceil((hi-lo)/(L/(2.5 if s.h > .19 else max(3, min(5, L/.035)))))))
            for q in range(1, m+1): out.append(a+(b-a)*q/m)
        return np.array(out)
    def base(s, v):
        y0 = s.ytop-s.rtop; a = np.clip((v-y0)/s.rtop, 0, pi/2); d = s.rtop*(1-np.cos(a))+np.maximum(v-y0-s.rtop*pi/2, 0); y = np.where(v < y0, v, y0+s.rtop*np.sin(a))
        rf, rr = s.rf(y), s.rr(y); return y, s.hw(y)-d, s.zf(y)+d, s.zr(y)-d, np.maximum(rf-d, .006), np.maximum(rr-d, .006)
    def T(s, k, a, v):
        y, HW, ZF, ZR, RF, RR = s.base(np.asarray(v, float)); tb = s.A+(ZR-RR)-(ZF+RF)
        return np.array([{'F': lambda: a-(HW-RF), 'C': lambda: s.A*a, 'S': lambda: s.A+a-(ZF+RF), 'D': lambda: tb+s.B*a, 'R': lambda: tb+s.B+(HW-RR)-a}[k](), v], float)
    def map(s, Q):
        t, v = Q[:, 0], Q[:, 1]; y, HW, ZF, ZR, RF, RR = s.base(v); tb = s.A+(ZR-RR)-(ZF+RF); p = np.clip(t/s.A, 0, 1)*pi/2; q = np.clip((t-tb)/s.B, 0, 1)*pi/2
        front = t < tb*.5
        x = np.where(front, HW-RF+RF*np.sin(p)+np.minimum(t, 0), HW-RR+RR*np.cos(q)-np.maximum(t-tb-s.B, 0))
        z = np.where(front, ZF+RF-RF*np.cos(p)+np.maximum(t-s.A, 0), ZR-RR+RR*np.sin(q)-np.maximum(tb-t, 0))
        P = np.stack([x, y, z], -1); return s.ffd(P) if s.ffd else P
class Top(Surf):
    """height field over (x, z) in the same undeformed space as the shell: bonnet, roof, cowl"""
    def __init__(s, y, ffd=None, h=.07, rows=None): s.y, s.ffd, s.h, s.rows = y, ffd, h, rows
    def T(s, k, a, v): return A(a, v)
    def map(s, Q): P = np.stack([Q[:, 0], s.y(Q[:, 0], Q[:, 1]), Q[:, 1]], -1); return s.ffd(P) if s.ffd else P
class Flat(Surf):
    """plane through o with axes u (right) and v (up) as seen from outside"""
    def __init__(s, o, u, v, h=.12): s.o, s.u, s.w, s.h = A(*o), unit(A(*u)), unit(A(*v)), h
    def T(s, k, a, v): return A(a, v)
    def map(s, Q): return s.o-0*Q[:, :1]+Q[:, :1]*s.u+Q[:, 1:]*s.w
    def at(s, Q, off=0., nrm=False): Q = np.asarray(Q, float); n = np.cross(s.u, s.w); p = s.map(Q); return p+n*(np.asarray(off, float).reshape(-1, 1) if np.ndim(off) else off), np.repeat(n[None], len(Q), 0)

class Car:
    def __init__(s, mats, wheels=(), wr=.4): s.parts = []; s.dec = []; s.mats = mats; s.wheels = wheels; s.wr = wr; s.fine = 1.; s.lite = False
    def add(s, g, mat, side='both'):
        """side: both = mirrored, one = as modelled, L = mirrored to the left only"""
        if g.N is None: g = g.shade()
        if side == 'L': g = g.mirror(); side = 'one'
        s.parts.append((g, mat, side == 'both')); return g
    def warp(s, S, h):
        """flatten the parameter space for triangulation: even rows, and corner posts that stand upright"""
        if not isinstance(S, Shell): return None
        r = np.array(S.rows, float); r = np.r_[r[0]-3, r, r[-1]+3]; w = np.r_[-3, np.arange(len(r)-2)*h, (len(r)-3)*h+3]; tb0 = 4.
        def f(Q, inv=False):
            Q = np.asarray(Q, float); v = np.interp(Q[:, 1], w, r) if inv else Q[:, 1]; tb = S.corners(v); t = Q[:, 0]; a, b = (tb0, tb) if inv else (tb, tb0)
            t = np.where(t < S.A, t, np.where(t > a, t-a+b, S.A+(t-S.A)*(b-S.A)/(a-S.A))); return np.c_[t, v if inv else np.interp(v, r, w)]
        return f
    def panel(s, S, poly, mat, holes=(), gap=.0028, r=.006, depth=.024, off=0., h=None, side='both', seal=True, flip=False, edge=None, pad=.45):
        if s.lite and r > 0: gap, r, depth, seal = 0, min(r, .007), .013, False
        h = (h or S.h)*s.fine; L = [ccw(clean(P)) for P in [poly]]+[ccw(clean(P))[::-1] for P in holes]; I = []; cen = []
        flat = isinstance(S, Flat)
        for P in L:
            x = np.abs(S.map(P)[:, 0]) if not flat else np.full(len(P), 9.); c = (x < 2e-3) & (np.roll(x, -1) < 2e-3); cen.append(c); I.append(loop_offset(P, np.where(c, 0, gap+r)) if gap+r > 0 else P)
        lo, hi = I[0].min(0), I[0].max(0); ex = []
        if not flat or r == 0 and False:
            rows = np.array(S.rows if S.rows is not None else np.arange(lo[1]+h*.5, hi[1], h), float); gp = np.diff(rows, prepend=rows[0]-h, append=rows[-1]+h); gp = np.minimum(np.minimum(gp[:-1], gp[1:]), h)
            for i, v in enumerate(rows):
                if lo[1] < v < hi[1]: t = np.arange(lo[0]+h*(.25 if i % 2 else .75), hi[0], h); 
                if lo[1] < v < hi[1] and isinstance(S, Shell):  # extra columns round the corner posts
                    tb = float(S.corners(v)); t = np.concatenate([t[(t > S.A+h*.3) & (t < tb-h*.3) | (t < -h*.3) | (t > tb+S.B+h*.3)], S.A*np.linspace(0, 1, 5 if h < .19 else 4), tb+S.B*np.linspace(0, 1, 5 if h < .19 else 4)]); t = t[(t > lo[0]) & (t < hi[0])]
                if lo[1] < v < hi[1]: ex.append(np.c_[t, np.full(len(t), v), np.full(len(t), gp[i]*pad)])
            ex = np.concatenate(ex) if ex else np.zeros((0, 3))
            for zc, yc, R, w in S.arcs:  # rings of points that carry a wheel-arch swelling
                if not len(ex): break
                y, HW, ZF, ZR, RF, RR = S.base(ex[:, 1]); d = np.hypot(ex[:, 0]-S.A+ZF+RF-zc, y-yc); ex = ex[(d > R+w*1.12) | (d < R)]; rg = []
                for f in (.12, .36, .62, .95): q = R+w*f; t = np.arange(0, 2*pi, h*.8/q)+f; rg += [np.r_[S.T('S', zc+q*math.cos(a), yc+q*math.sin(a)), w*.09] for a in t if yc+q*math.sin(a) < S.ytop-S.rtop-.01]
                ex = np.concatenate([ex, rg])
            if len(ex): ex = ex[inside(ex[:, :2], I)]
            if len(ex): ex = ex[dist_loops(ex[:, :2], I) > ex[:, 2]]
            ex = ex[:, :2]
        Q, F, ov = cdt(I, ex, s.warp(S, h) if not flat else None); p, n = S.at(Q, off, True); g = Geo(p, F[:, ::-1] if not flat else F, n); s.add(g.flip() if flip else g, mat, side)
        if r <= 0: return
        for P, Pi, c in zip(L, I, cen):
            m = len(P); keep = ~c; a = np.arange(m)[keep]; b = (a+1) % m
            def ring(q, o): return S.at(q, o, True)
            P0 = loop_offset(P, np.where(c, 0, gap)); Pm = P0+(Pi-P0)*.3; Px = loop_offset(P, np.where(c, 0, -.02))
            p1, n1 = ring(Pi, off); p0, n0 = ring(P0, off-r); pd, _ = ring(P0, off-depth); px, _ = ring(Px, off-depth-.001)
            t3 = np.roll(p0, -1, 0)-np.roll(p0, 1, 0)
            ln = unit(np.cross(t3, n0)); ln *= np.sign(((ring(P0, 0)[0]-ring(P0+(P0-Pi)*.2, 0)[0])*-ln).sum(1).mean() or 1)
            if c.any(): ln = unit(ln-n0*(ln*n0).sum(1, keepdims=True))
            V = np.concatenate([p1, p0, pd]); N = np.concatenate([n1, unit(ln+n0*.45), ln]); F = []
            if s.lite: V = np.concatenate([p1, pd]); N = np.concatenate([n1, unit(ln+n0*.5)])
            for q in range(1 if s.lite else 2): u, w = q*m, (q+1)*m; F += [np.c_[u+a, u+b, w+b], np.c_[u+a, w+b, w+a]]
            F = np.concatenate(F); fnn = np.cross(V[F[:, 1]]-V[F[:, 0]], V[F[:, 2]]-V[F[:, 0]]); sg = (fnn*N[F].mean(1)).sum(1).sum()
            s.add(Geo(V, F if sg > 0 else F[:, ::-1], N), edge or mat, side)
            if seal:
                V = np.concatenate([pd, px]); N = np.concatenate([n0, n0]); F = np.concatenate([np.c_[a, b, m+b], np.c_[a, m+b, m+a]]); fnn = np.cross(V[F[:, 1]]-V[F[:, 0]], V[F[:, 2]]-V[F[:, 0]]); sg = (fnn*N[F].mean(1)).sum()
                s.add(Geo(V, F if sg > 0 else F[:, ::-1], N), 'gap', side)
    def window(s, S, poly, glass='glass', frit=.03, side='both', off=-.009, seal=.011, liner=True):
        """rubber seal, printed black border and the pane, sunk into the hole `poly`"""
        P = ccw(clean(poly)); c = np.abs(S.map(P)[:, 0]) < 2e-3; c &= np.roll(c, -1); q = lambda d: loop_offset(P, np.where(c, 0, d))
        s.panel(S, q(-.004), 'rubber', [q(seal)] if not c.any() else [], gap=0, r=0, off=off+.003, side=side) if not c.any() else s.strip2(S, P, c, -.004, seal, 'rubber', off+.003, side)
        if frit and not s.lite: s.strip2(S, P, c, seal, seal+frit, 'frit', off-.004, side)
        s.panel(S, q(seal-.002), glass, gap=0, r=0, off=off, side=side, h=S.h*1.6)
    def strip2(s, S, P, c, d0, d1, mat, off, side='both'):
        """band that follows a loop between two inset distances"""
        m = len(P); a = np.arange(m)[~c]; b = (a+1) % m; p0, n0 = S.at(loop_offset(P, np.where(c, 0, d0)), off, True); p1, n1 = S.at(loop_offset(P, np.where(c, 0, d1)), off, True)
        V = np.concatenate([p0, p1]); N = np.concatenate([n0, n1]); F = np.concatenate([np.c_[a, b, m+b], np.c_[a, m+b, m+a]]); f = np.cross(V[F[:, 1]]-V[F[:, 0]], V[F[:, 2]]-V[F[:, 0]]); s.add(Geo(V, F if (f*N[F].mean(1)).sum() > 0 else F[:, ::-1], N), mat, side)
    def trim(s, S, pts, w, h, mat, off=0., closed=False, c=.003, side='both', step=None, cap=True):
        """moulding: a chamfered strip w wide and h proud that follows a path on a surface"""
        Q = S.path(pts, step, closed) if isinstance(pts, list) else pts; p, n = S.at(Q, off, True); m = len(p)
        T = unit(np.roll(p, -1, 0)-np.roll(p, 1, 0)) if closed else unit(np.gradient(p, axis=0)); L = unit(np.cross(n, T)); c = min(c, w*.45, h*.9)
        pr = [(-w/2, -.004), (-w/2, h-c), (-w/2+c, h), (w/2-c, h), (w/2, h-c), (w/2, -.004)]; k = len(pr); V = np.stack([p+L*a+n*b for a, b in pr], 1).reshape(-1, 3); F = []
        for i in range(m if closed else m-1):
            j = (i+1) % m
            for q in range(k-1): a, b, d, e = i*k+q, i*k+q+1, j*k+q+1, j*k+q; F += [[a, b, d], [a, d, e]]
        if cap and not closed:
            for q in range(1, k-1): F.append([0, q+1, q]); o = (m-1)*k; F.append([o, o+q, o+q+1])
        g = Geo(V, F); f = np.cross(V[g.F[:, 1]]-V[g.F[:, 0]], V[g.F[:, 2]]-V[g.F[:, 0]]); mid = np.repeat(n, k, 0)[g.F[:, 0]]
        if (f*mid).sum() < 0: g.F = g.F[:, ::-1]
        s.add(g.shade(50), mat, side)
    def decal(s, S, bl, br, tr, tl, uv, n=(8, 3), off=.0025, side='both'):
        """picture patch from the decal sheet, uv = name of its cell"""
        c = [S.T(p[0], p[1], S.v(p[2])) for p in (bl, br, tr, tl)]; a, b = np.meshgrid(np.linspace(0, 1, n[0]+1), np.linspace(0, 1, n[1]+1)); a, b = a.ravel(), b.ravel()
        Q = ((1-a)*(1-b))[:, None]*c[0]+(a*(1-b))[:, None]*c[1]+(a*b)[:, None]*c[2]+((1-a)*b)[:, None]*c[3]; p, nn = S.at(Q, off, True); w = n[0]+1; F = []
        for j in range(n[1]):
            for i in range(n[0]): o = j*w+i; F += [[o, o+1, o+w+1], [o, o+w+1, o+w]]
        F = np.array(F); f = np.cross(p[F[:, 1]]-p[F[:, 0]], p[F[:, 2]]-p[F[:, 0]])
        if (f*nn[F[:, 0]]).sum() < 0: F = F[:, ::-1]
        if side in ('both', 'one'): s.dec.append((p, nn, np.c_[a, b], F, uv))
        if side in ('both', 'L'): k = A(-1, 1, 1); s.dec.append((p*k, nn*k, np.c_[1-a, b], F[:, ::-1], uv))
    # ---------- bake and pack ----------
    def soup(s):
        T = []
        for g, m, sy in s.parts:
            if s.mats[m][6] == 'glass': continue
            t = g.V[g.F]; T.append(t)
            if sy: T.append(t[:, ::-1]*A(-1, 1, 1))
        return np.concatenate(T)
    def tris(s): return sum(len(g.F)*(2 if sy else 1) for g, m, sy in s.parts)
    def pack(s, name, dirt, rays=96, ground=True, reach=1.3, occ=None):
        from embreex import rtcore_scene as rs; from embreex.mesh_construction import TriangleMesh
        T = s.soup(); ex = [T]
        for x, z in s.wheels:  # tyres shade the arches but are separate meshes in the game
            for q in (1, -1): w = cyl(s.wr*.97, .24, 18).rot(0, 0, 90).mv(x*q, s.wr, z); ex.append(w.V[w.F])
        if occ is not None: ex.append(occ)
        if ground: k = 9.; ex.append(np.array([[[-k, 0, -k], [-k, 0, k], [k, 0, k]], [[-k, 0, -k], [k, 0, k], [k, 0, -k]]], float))
        sc = rs.EmbreeScene(); TriangleMesh(sc, np.concatenate(ex).astype(np.float32))
        rng = np.random.default_rng(3); i = np.arange(rays)+.5; r = np.sqrt(i/rays); th = i*2.399963; D = np.c_[r*np.cos(th), r*np.sin(th), np.sqrt(1-r*r)]
        def ao(V, N, D=D, reach=reach, F=None):
            u = unit(np.cross(N, np.where(np.abs(N[:, 1:2]) < .9, A(0, 1, 0), A(1, 0, 0)))); w = np.cross(N, u); out = np.zeros(len(V)); near = np.zeros(len(V))
            for k in range(0, len(V), 8000):
                a, b, c, o = u[k:k+8000], w[k:k+8000], N[k:k+8000], V[k:k+8000]; d = (D[None, :, :1]*a[:, None]+D[None, :, 1:2]*b[:, None]+D[None, :, 2:]*c[:, None]).reshape(-1, 3); org = np.repeat(o+c*.004, len(D), 0)
                h = sc.run(org.astype(np.float32), d.astype(np.float32), query='DISTANCE'); out[k:k+8000] = np.where(h < reach, 1-h/reach, 0).reshape(-1, len(D)).mean(1); near[k:k+8000] = (h < .03).reshape(-1, len(D)).mean(1)
            if F is not None and (near > .8).any() and (near <= .8).any():  # points hidden under a frame or badge take the shade of their open neighbours
                bad = near > .8; e = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]])
                for _ in range(8):
                    s_, n_ = np.zeros(len(V)), np.zeros(len(V)); g_ = ~bad[e[:, 1]]; np.add.at(s_, e[g_, 0], out[e[g_, 1]]); np.add.at(n_, e[g_, 0], 1); fix = bad & (n_ > 0)
                    if not fix.any(): break
                    out[fix] = s_[fix]/n_[fix]; bad = bad & ~fix
            return 1-out
        ids = list(s.mats); out = {k: [] for k in 'VNMAD'}; idx = {}; o = 0
        for sy in (True, False):
            for gi, grp in enumerate(('paint', 'trim', 'glass')):
                fs = []
                for g, m, q in s.parts:
                    if q != sy or s.mats[m][6] != grp: continue
                    use = np.unique(g.F); rm = np.full(len(g.V), -1); rm[use] = np.arange(len(use)); V, N = g.V[use], g.N[use]; a = ao(V, N, F=rm[g.F]) if grp != 'glass' else np.ones(len(V))
                    out['V'].append(V); out['N'].append(N); out['M'].append(np.full(len(V), ids.index(m))); out['A'].append(a); out['D'].append(dirt(V, N, a)); fs.append(rm[g.F]+o); o += len(V)
                idx[sy, gi] = np.concatenate(fs).reshape(-1) if fs else np.zeros(0, int)
            if sy: ns = o
        V, N, M, AO, DI = (np.concatenate(out[k]) for k in 'VNMAD')
        key = np.c_[np.arange(len(V)) >= ns, np.round(V*8000), np.round(N*60), M].astype(np.int64); _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1)  # weld twins
        V, N, M, AO, DI = V[first], N[first], M[first], AO[first], DI[first]; ns = int((key[first, 0] == 0).sum()); idx = {k: inv[v] for k, v in idx.items()}; assert len(V) < 65536
        # order vertices by first use so that indices pack into about one byte each (see decode() in 22_rigs.js)
        I = np.concatenate([idx[y, g] for y in (True, False) for g in range(3)]); _, fi = np.unique(I, return_index=True); order = I[np.sort(fi)]; order = np.concatenate([order[order < ns], order[order >= ns]]); rank = np.empty(len(V), int); rank[order] = np.arange(len(order)); V, N, M, AO, DI = (k[order] for k in (V, N, M, AO, DI)); I = rank[I]
        hw, ib = 0, bytearray()
        for i in I.tolist():
            k = hw-i
            if k == 0: hw += 1
            assert k >= 0
            while k > 127: ib.append(k & 127 | 128); k >>= 7
            ib.append(k)
        lo, hi = V.min(0), V.max(0); hi[0] = max(hi[0], -lo[0])+.01; lo[0] = -hi[0]; q = np.round((V-lo)/(hi-lo)*65535).astype('<u2'); n = N/np.abs(N).sum(1, keepdims=True); xy = n[:, :2].copy(); neg = n[:, 2] < 0; sg = np.where(n[:, :2] >= 0, 1., -1.); xy[neg] = ((1-np.abs(n[:, 1::-1]))*sg)[neg]
        b = lambda a: base64.b64encode(a if isinstance(a, (bytes, bytearray)) else np.ascontiguousarray(a).tobytes()).decode(); u8 = lambda a: np.round(np.clip(a, 0, 1)*255).astype('u1')
        grp = np.array([s.mats[k][6] != 'trim' for k in ids])[M]; st = np.r_[0, np.flatnonzero(np.diff(M))+1, len(M)]; runs = [v for i in range(len(st)-1) for v in (int(M[st[i]]), int(st[i+1]-st[i]))]
        d = dict(lo=[round(float(v), 5) for v in lo], sz=[round(float(v), 5) for v in hi-lo], n=len(V), ns=int(ns), p=b(q), o=b(np.round(xy[grp]*32767).astype('<i2')), o8=b(np.round(xy[~grp]*127).astype('i1')), m=runs, a=b(np.concatenate([u8(AO), u8(DI)])), g=[len(idx[y, g]) for y in (True, False) for g in range(3)], i=b(ib))
        if s.dec:
            P, NN, UV, F = [], [], [], []; o = 0; names = []
            for p, nn, uv, f, k in s.dec: P.append(p); NN.append(nn); UV.append(uv); F.append(f+o); names.append([k, len(p)]); o += len(p)
            P, NN, UV, F = map(np.concatenate, (P, NN, UV, F)); d['dec'] = dict(p=b(np.round((P-lo)/(hi-lo)*65535).clip(0, 65535).astype('<u2')), n=b(np.round(NN*127).astype('i1')), uv=b(u8(UV)), i=b(F.astype('<u2')), k=names, c=len(P))
        if ground:  # soft contact shadow: how much open sky each patch of road under the car still sees
            gw, gl = 24, 64; X = (np.arange(gw)+.5)/gw*(hi[0]+.8); zz = lo[2]-.8+(np.arange(gl)+.5)/gl*(hi[2]-lo[2]+1.6); G = np.array([[x, .004, z] for z in zz for x in X]); a = 1-ao(G, np.repeat(A(0, 1, 0)[None], len(G), 0), D, 2.2)
            d['sh'] = dict(w=gw, l=gl, x=round(float(hi[0]+.8), 3), z0=round(float(lo[2]-.8), 3), z1=round(float(hi[2]+.8), 3), a=b(u8(a)))
        d['tris'] = s.tris(); print(name, 'verts stored', len(V), 'triangles', d['tris'], 'KB', round(len(json.dumps(d))/1024)); return d
