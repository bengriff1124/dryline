"""Loads the CC0 MakeHuman base mesh and blends its morph targets with numpy. Used offline only by faces.py."""
import numpy as np, os, glob, functools
D=os.environ.get('MH','/home/claude/t/mh/makehuman/makehuman/data')
@functools.lru_cache(None)
def base():
    v=[];uv=[];F={};g=None
    for l in open(D+'/3dobjs/base.obj'):
        if l[:2]=='v ': v.append([float(q) for q in l.split()[1:4]])
        elif l[:3]=='vt ': uv.append([float(q) for q in l.split()[1:3]])
        elif l[:2]=='g ': g=l.split()[1]
        elif l[:2]=='f ':
            p=[q.split('/') for q in l.split()[1:]];F.setdefault(g,[]).append(([int(q[0])-1 for q in p],[int(q[1])-1 for q in p]))
    return np.array(v),np.array(uv),F
@functools.lru_cache(None)
def target(name):
    d=np.zeros_like(base()[0])
    for l in open(f'{D}/targets/{name}.target'):
        if l[0]=='#' or not l.strip(): continue
        q=l.split();d[int(q[0])]=[float(q[1]),float(q[2]),float(q[3])]
    return d
def both(name): return target(name.replace('*','l'))+target(name.replace('*','r'))
def build(gender,race,old,morph,weight='averageweight',muscle='averagemuscle'):
    """race {african,asian,caucasian: share}, old 0..1, morph {name: amount}; '*' stands for both sides."""
    v=base()[0].copy()
    for a,k in (('young',1-old),('old',old)):
        for r,s in race.items():
            if k*s>0: v+=target(f'macrodetails/{r}-{gender}-{a}')*k*s
        if isinstance(weight,str): v+=target(f'macrodetails/universal-{gender}-{a}-{muscle}-{weight}')*k
        else:
            for w,s in weight.items(): v+=target(f'macrodetails/universal-{gender}-{a}-{muscle}-{w}')*k*s
    for n,k in morph.items():
        for q in ([n] if '*' not in n else [n.replace('*','l'),n.replace('*','r')]) if '@' not in n else [n.replace('@','left'),n.replace('@','right')]: v+=target(q)*k
    return v
def mask(*names):
    """soft vertex mask from where a morph moves the skin"""
    m=0
    for n in names: m=np.maximum(m,np.linalg.norm(both(n) if '*' in n else target(n),axis=1))
    return m/m.max()
