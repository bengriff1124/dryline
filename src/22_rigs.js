// ===== Rigs. Cars face north (-z) at yaw 0. =====
const side=(pts,w,b=.07)=>{const g=ext(pts,w,b);g.rotateY(Math.PI/2);return g}; // profile x = forward
const wheel=(r,w)=>merge([P(cyl(r,r,w,18),'#17191a',0,0,0,0,0,Math.PI/2),P(cyl(r*.6,r*.6,w+.03,10),'#aeb6b8',0,0,0,0,0,Math.PI/2),P(cyl(r*.2,r*.2,w+.07,6),'#3a4042',0,0,0,0,0,Math.PI/2)]);
const RIGS={
 mudcat:{w:2,r:.5,ax:[1.75,-1.7],g:()=>[
  P(side([[-2.7,.62],[-2.78,1.36],[1.95,1.38],[2.6,1.2],[2.72,.62]],2),'#e0a21b'),P(side([[-.85,1.34],[-.7,2.02],[.72,2.02],[1.4,1.36]],1.72,.05),'#1b2a30'),P(box(1.68,.1,1.4),'#e0a21b',0,2.06,-.03),
  P(box(1.66,.08,1.75),'#2a2622',0,1.42,1.75),P(box(2.04,.16,5.2),'#2a2622',0,.62,0),P(box(1.5,.16,.2),'#fff3c4',0,2.2,-.55),P(box(1.6,.26,.12),'#2a2622',0,2.2,-.44),
  P(box(1.7,.5,.14),'#3a3f41',0,.86,-2.82),P(box(.12,.8,.12),'#3a3f41',-.6,1.05,-2.9),P(box(.12,.8,.12),'#3a3f41',.6,1.05,-2.9),P(box(.5,.45,.7),'#c7502b',-.45,1.6,1.4),P(box(.6,.35,.5),'#8a9296',.4,1.56,2.1),P(cyl(.02,.02,1.8,4),'#111',.8,2.3,.9),P(box(1.9,.24,.2),'#3a3f41',0,.72,2.86),P(box(1.24,.36,.05),'#c98e12',0,1.12,2.76),P(box(.42,.2,.05),'#f8f6ee',0,.74,2.98)]},
 hopper:{w:1.84,r:.38,ax:[1.3,-1.28],g:()=>[
  P(side([[-1.95,.4],[-2.02,.98],[-1.7,1.05],[1.05,.98],[1.9,.8],[2.05,.42]],1.84),'#e2401f'),P(side([[-1.8,1],[-1.3,1.46],[.25,1.5],[1.05,.98]],1.56,.05),'#182127'),P(box(1.5,.07,1.5),'#e2401f',0,1.52,.5),
  P(box(.3,.05,1.5),'#f8f6ee',-.3,1.55,.5),P(box(.3,.05,.9),'#f8f6ee',-.3,.96,-1.35,-.17),P(box(1.7,.07,.42),'#20272a',0,1.68,1.75),P(box(.08,.32,.2),'#20272a',-.6,1.5,1.72),P(box(.08,.32,.2),'#20272a',.6,1.5,1.72),
  P(box(1.88,.14,3.9),'#20272a',0,.42,0),...[-.5,-.17,.17,.5].map(x=>P(cyl(.14,.14,.12,10),'#fff3c4',x,.92,-1.98,Math.PI/2)),P(box(1.3,.22,.1),'#20272a',0,.62,-2.08),P(box(.06,.3,.35),'#20272a',.4,1.65,.1),P(box(1.5,.26,.12),'#20272a',0,.56,2.02),P(box(.4,.18,.05),'#f8f6ee',0,.78,2.05),P(box(1.4,.07,.05),'#20272a',0,.93,2.03)]},
 skillet:{w:2.5,r:.58,ax:[2,-1.9],g:()=>[
  P(side([[-3,.5],[-3.1,1.7],[-2.6,2.42],[.9,2.46],[1.75,1.78],[2.95,1.5],[3.15,.5]],2.5,.05),'#59646a'),P(side([[.98,2.3],[1.68,1.82],[1.72,1.86],[1.02,2.36]],2,.02),'#10181b'),
  ...[-1,1].flatMap(s=>[P(box(.06,.42,.9),'#10181b',1.27*s,1.98,-.25),P(box(.06,.42,.9),'#10181b',1.27*s,1.98,1.1),P(box(.07,.16,5.4),'#c23a22',1.27*s,1.45,0),P(box(.1,.55,5.5),'#3b4448',1.29*s,.52,0)]),
  P(cyl(.62,.7,.35,14),'#3b4448',0,2.62,.6),P(sph(.52,14,8),'#1d2b31',0,2.78,.6),P(box(2.3,.7,.2),'#3b4448',0,.75,-3.2),...[-.9,-.3,.3,.9].map(x=>P(cone(.12,.4,6),'#aeb6b8',x,.8,-3.42,-Math.PI/2)),P(box(1.2,.14,.7),'#c23a22',0,1.72,-2.2,-.1),P(box(2.2,.5,.2),'#3b4448',0,.75,3.12),P(box(1.1,1,.08),'#4a555a',0,1.75,2.98,-.12),P(box(.8,.3,.1),'#10181b',0,2.02,2.93,-.3)]},
 kingfisher:{w:2.1,r:.42,ax:[1.75,-1.75],g:()=>[
  P(side([[-2.65,.5],[-2.7,2.25],[1.05,2.3],[1.85,1.4],[2.55,1.18],[2.68,.5]],2.1,.09),'#d5dad4'),P(side([[1.02,2.16],[1.78,1.42],[1.83,1.46],[1.07,2.22]],1.8,.02),'#14252b'),
  ...[-1,1].flatMap(s=>[P(box(.05,.5,.95),'#14252b',1.05*s,1.72,-.85),P(box(.05,.3,5),'#1a8c93',1.06*s,1.08,.05),P(box(.05,.12,5),'#ffcf1a',1.06*s,.86,.05)]),
  P(sph(.62,16,10),'#c3cbc8',0,2.75,1.1),P(cyl(.5,.6,.2,14),'#8e999b',0,2.38,1.1),P(cyl(.04,.05,1.9,6),'#8e999b',-.7,3.2,1.9),P(box(.5,.06,.06),'#8e999b',-.7,4.1,1.9),P(sph(.1,8,6),'#8e999b',-.95,4.1,1.9),P(box(1.2,.14,1.1),'#2a3336',.1,2.38,-.5),P(box(2.14,.16,5.2),'#2a3336',0,.52,0),P(box(1.6,.55,.05),'#14252b',0,1.85,2.72),P(box(.04,1.5,.05),'#c9cfcc',0,1.3,2.74),P(box(1.9,.2,.16),'#2a3336',0,.62,2.76),P(box(1.9,.18,.04),'#1a8c93',0,1.08,2.73)]}
};
const glowT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.25,'#ffffffb0');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
const flare=(col,s)=>{const m=new T.Sprite(new T.SpriteMaterial({map:glowT,color:col,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));m.scale.set(s,s,1);m.renderOrder=60;return fx(m)};
function makeRig(id){
  const d=RIGS[id],g=new T.Group(),b=new T.Group();b.add(new T.Mesh(merge(d.g()),pho()));
  const L=d.ax[0]+1,k=[];
  const lm=new T.MeshBasicMaterial({color:0xfff2c8}),tm=new T.MeshBasicMaterial({color:0xb01208,fog:false});
  const nose={mudcat:[2.74,1.06],hopper:[2.02,.72],skillet:[3.1,1.2],kingfisher:[2.62,.98]}[id],tail={mudcat:[2.8,1.1],hopper:[2.02,.82],skillet:[3.12,1.3],kingfisher:[2.76,1.5]}[id];
  for(const s of[-1,1]){const h=new T.Mesh(box(.36,.2,.1),lm);h.position.set(s*(d.w/2-.32),nose[1],-nose[0]);b.add(h);
    const t=new T.Mesh(box(.32,.24,.08),tm);t.position.set(s*(d.w/2-.26),tail[1],tail[0]);b.add(t);
    const f=flare(0xff3018,1.3);f.position.set(s*(d.w/2-.26),tail[1],tail[0]+.15);b.add(f);k.push(f);
    const f2=flare(0xfff0c0,1.6);f2.position.set(s*(d.w/2-.32),nose[1],-nose[0]-.15);b.add(f2);f2.userData.head=1;k.push(f2)}
  const jet=[-1,1].map(s=>{const m=new T.Mesh(new T.ConeGeometry(.2,1.6,10,1,true).rotateX(Math.PI/2),new T.MeshBasicMaterial({color:0x66c8ff,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false}));m.position.set(s*.45,.5,tail[0]+.75);m.visible=false;b.add(fx(m));return m});
  const wh=[];const wg=wheel(d.r,.3);for(const z of d.ax)for(const s of[-1,1]){const p=new T.Group(),m=new T.Mesh(wg,lam);p.add(m);p.position.set(s*(d.w/2-.12),d.r,-z);g.add(p);wh.push({p,m,front:z>0})}
  const sh=new T.Mesh(new T.PlaneGeometry(d.w*1.7,L*2.6).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:glowT,color:0,transparent:true,opacity:.75,depthWrite:false}));sh.position.y=.06;sh.renderOrder=1;
  g.add(b);g.userData={b,wh,tm,jet,fl:k,r:d.r};caster(g);g.add(fx(sh));scene.add(g);return g}

// everyday traffic
const TG=[merge([P(side([[-2.2,.42],[-2.25,1],[-1.6,1.06],[1.2,1.02],[2.1,.86],[2.25,.42]],1.8),'#ffffff'),P(side([[-1.7,1.04],[-1,1.5],[.5,1.5],[1.25,1.02]],1.5,.05),'#20292d'),P(box(1.84,.14,4.3),'#222',0,.44,0)]),
 merge([P(side([[-2.7,.6],[-2.75,1.25],[1.9,1.28],[2.6,1.12],[2.7,.6]],1.95),'#ffffff'),P(side([[-.7,1.25],[-.6,1.92],[.8,1.92],[1.4,1.28]],1.66,.05),'#20292d'),P(box(1.6,.06,1.8),'#2a2622',0,1.3,1.7),P(box(2,.16,5.2),'#222',0,.6,0)]),
 merge([P(box(2.5,2.9,11),'#f4f2ea',0,2.6,2.6),P(side([[3.2,.7],[3.2,3.1],[4.6,3.1],[5,1.9],[6.4,1.6],[6.5,.7]],2.3,.05),'#ffffff'),P(box(2,.8,.1),'#20292d',0,2.5,-4.78,-.32),P(box(2.3,.3,15),'#222',0,.8,1)])];
const TW=[.36,.45,.5].map(r=>wheel(r,.28));
function makeTraffic(){const t=Math.random()<.18?2:Math.random()<.5?1:0,m=new T.Group(),b=new T.Mesh(TG[t],pho({color:pick([0xb5bcc0,0x7f2a26,0x2b4f73,0xe9e6dc,0x3a3f42,0x6b7a56,0xc9a65a])}));m.add(b);
  for(const z of t===2?[-5,.6,6.6]:[-1.45,1.45])for(const s of[-1,1]){const w=new T.Mesh(TW[t],lam);w.position.set(s*(t===2?1.05:.82),[.36,.45,.5][t],z);m.add(w)}
  for(const s of[-1,1]){const f=flare(0xff3018,1);f.position.set(s*.7,1,[2.3,2.8,8.2][t]);m.add(f);const h=flare(0xfff0c0,1.5);h.position.set(s*.7,.9,[-2.3,-2.8,-6.6][t]);m.add(h)}
  caster(m);m.userData.len=[2.3,2.8,7][t];m.userData.wid=[.95,1,1.3][t];scene.add(m);return m}

