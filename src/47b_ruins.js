// ===== Damage: homes a tornado has hit, and the people who live there =====
// Houses in a tornado's core really come apart: the whole model is swapped for a wreck. Everybody got to shelter first, always.
// Wrecks are drawn from three shared shapes, so a street of them costs one draw call each and no new memory.
const Ruins=(()=>{
  const F={L:[],T:0,at:0},pool=[],MAX=8;let G_=null;
  const WOOD=['#b08a5c','#9c7850','#c4a074','#7f6244'],PALE=['#d9d5ca','#c9c4b6','#b9b8b2','#8b8881'];
  // The EF scale for homes: a roof can go from about 104 mph (expected at 122), and most walls from about 127 (expected at 152). In m/s.
  const ROOF=46.5,WALLS=60;
  const rnd_=(i,a)=>HS(i,a,77);
  // loose lumber, drywall, shingles and pink insulation, thrown mostly one way
  function litter(l,n,r0,r1,seed,dir=.6){for(let i=0;i<n;i++){const a=rnd_(i,seed)*6.28,r=r0+Math.pow(rnd_(i,seed+1),1.4)*(r1-r0),x=Math.cos(a)*r+dir*r*.5,z=Math.sin(a)*r,k=i%9,h=rnd_(i,seed+2),y=.08+h*.35*(r<9?2.6:1),q=rnd_(i,seed+3);
      if(k<5)l.push(P(box(1.2+q*3.4,.07,.14),WOOD[i%4],x,y,z,(h-.5)*.7,q*6,(q-.5)*.8));
      else if(k<7)l.push(P(box(.7+q*1.5,.04,.6+h),PALE[i%4],x,y,z,(h-.5)*.9,q*6,(q-.5)*.9));
      else if(k<8)l.push(P(box(.9+q,.05,.7),['#4c4844','#5d5650'][i%2],x,y,z,(h-.5),q*6,(q-.5)));
      else l.push(P(sph(.3+q*.28,6,4),'#d99aa2',x,.12,z,0,q*6,0,1.3,.4,1))}}
  // a broken wall: one jagged outline with siding lines. f(u) is the height left at u (0 to 1); w lists windows as [from,to,bottom,top]
  function wall(l,x0,z0,x1,z1,f,col,w=[]){const L=Math.hypot(x1-x0,z1-z0),n=Math.max(4,Math.round(L/.42)),a=-Math.atan2(z1-z0,x1-x0),h=[],cs=Math.cos(a),sn=-Math.sin(a),put=(g,c,u,y,r=0)=>l.push(P(g,c,x0+cs*u,y,z0+sn*u,0,a,r));for(let i=0;i<=n;i++)h.push(Math.max(.2,f(i/n)+(rnd_(i,L*7|0)-.6)*(f(i/n)>1?.75:.3)));
    const pts=[[0,0],[L,0]];for(let i=n;i>=0;i--)pts.push([L*i/n,h[i]]);put(ext(pts,.18),col,0,0);
    for(let y=.45;y<5.4;y+=.45)for(let i=0;i<n;){if(Math.min(h[i],h[i+1])<y+.12){i++;continue}let k=i;while(k<n&&Math.min(h[k],h[k+1])>=y+.12)k++;put(box(L*(k-i)/n-.03,.035,.2),'#8f8c84',L*(i+k)/2/n,y);i=k}
    for(const o of w){const m=Math.floor((o[0]+o[1])/2*n);if(h[m]>o[3]+.2){put(box((o[1]-o[0])*L+.2,o[3]-o[2]+.2,.22),'#efece2',(o[0]+o[1])/2*L,(o[2]+o[3])/2);put(box((o[1]-o[0])*L,o[3]-o[2],.25),'#15191b',(o[0]+o[1])/2*L,(o[2]+o[3])/2)}}
    for(let i=1;i<n;i+=2)if(h[i]>.6&&h[i]<5.2)put(box(.08,.7,.1),WOOD[i%4],L*i/n,h[i]+.15,(rnd_(i,4)-.5)*.6)}
  const rug=(l,x,z,a)=>{l.push(P(box(2,.42,.85),'#4d6a80',x,.65,z,0,a),P(box(2,.5,.25),'#456074',x-Math.sin(a)*.36,1,z-Math.cos(a)*.36,0,a),P(box(.24,.32,.85),'#456074',x+Math.cos(a)*.95,.95,z-Math.sin(a)*.95,0,a))}; // a couch
  const bare=(l,x,z,h,seed)=>{l.push(P(cyl(.16,.34,h,8),'#5d4d3d',x,h/2,z,0,0,.06));for(let i=0;i<7;i++){const a=rnd_(i,seed)*6.28,L=.9+rnd_(i,seed+1)*1.9,y=h*(.5+i*.07);l.push(P(cyl(.03,.09,L,5),'#6b5946',x+Math.cos(a)*L*.36,y+L*.3,z+Math.sin(a)*L*.36,Math.sin(a)*.95,0,-Math.cos(a)*.95))}}; // stripped of leaves and bark
  function build(){if(G_)return;
    // flat: only the floor, the small middle room and the chimney are left
    const a=[P(box(11.6,.5,8.6),'#8e8a82',0,.05),P(box(11.1,.06,8.1),'#8a6e4c',0,.33)];
    wall(a,-1.6,-1.2,1.2,-1.2,()=>2.5,'#cfd6cf');wall(a,-1.6,-1.2,-1.6,1.4,u=>2.5-u*.5,'#cfd6cf');wall(a,1.2,-1.2,1.2,1.4,u=>2.4-u*1.5,'#d8d2c2');
    a.push(P(box(1.5,.5,.75),'#f3f3ee',-.6,.6,-.7),P(box(1.3,.3,.55),'#dfe6e6',-.6,.75,-.7),P(box(.75,1.7,.7),'#e9e9e4',3.4,.7,-1.6,0,.4,1.35),P(box(1.95,.26,1.4),'#e4dfd2',-3.6,.75,2.1,.12,.5,.2),P(box(.95,3.1,.95),'#7a4334',4.2,1.7,-2.6),P(box(.8,.7,.8),'#86503f',4.35,3.4,-2.5,.2,.3,.15));
    rug(a,2.6,2.3,.5);a.push(P(box(6.2,.14,4.3),'#4a4642',-7.6,.95,-3.4,.12,.5,.38),P(box(5.9,.1,4),'#a58259',-7.6,.84,-3.4,.12,.5,.38),P(box(3.6,.14,3),'#524d48',7.8,.6,3.8,-.2,1.1,-.22));
    for(let i=0;i<9;i++)a.push(P(box(.09,.8+rnd_(i,3)*1.5,.1),WOOD[i%4],-5.4+i*.62,.8,4.1,(rnd_(i,6)-.5)*.7,0,(rnd_(i,5)-.5)*.6));
    bare(a,-10,-7.5,5.2,2);bare(a,8.5,-7,4,8);litter(a,190,1,17,11);
    // torn: the roof is gone, one corner fell, and you can see into the rooms
    const b=[P(box(11.6,.5,8.6),'#8e8a82',0,.05),P(box(11,.06,8),'#7d6448',0,.33),P(box(6.4,.16,7.6),'#b3946a',-2.2,2.9),P(box(6.2,.05,7.4),'#6f7f86',-2.2,3)],V='#d9d6cc',W=[[.14,.24,1.2,2.4],[.42,.52,1.2,2.4],[.7,.8,1.2,2.4]];
    wall(b,-5.5,4,5.5,4,u=>u<.5?5.5:Math.max(.5,5.5-(u-.5)*12),V,W);wall(b,-5.5,-4,5.5,-4,u=>u<.72?5.4:Math.max(1,5.4-(u-.72)*15),V,W);wall(b,-5.5,-4,-5.5,4,()=>5.5,V,[[.3,.42,3.6,4.8],[.6,.72,1.2,2.4]]);wall(b,5.5,-4,5.5,4,u=>Math.max(.3,1.6-u*1.6),V);wall(b,1,-3.9,1,3.9,u=>u<.5?5:2.6,'#b9c4c0');
    for(let i=0;i<8;i++)if(i!==3)b.push(P(box(.09,.2,7.9),WOOD[i%4],-5.1+i*.86,5.6+(rnd_(i,9)-.5)*.3,0,(rnd_(i,2)-.5)*.16,(rnd_(i,8)-.5)*.2));
    b.push(P(box(.8,5.8,.8),'#7a4334',3.1,3,-3.2),P(box(1.95,.3,1.5),'#e6e1d4',-3.6,3.2,-1.6,0,.2),P(box(1.1,1.5,.5),'#76563a',-.2,3.8,-3.4),P(box(6.4,.14,4.4),'#4c4844',8.8,1.5,1.4,.1,.35,-.5),P(box(6,.1,4.1),'#a58259',8.8,1.39,1.4,.1,.35,-.5));rug(b,3.2,.8,-.6);bare(b,-9.5,-6.5,5.6,5);litter(b,130,5.5,15,31);
    // the barn-side bits: a cellar with its door open
    const c=[P(sph(2.6,18,10),'#5f6b38',0,-.75,0,0,0,0,1.1,.62,1.35),P(box(1.7,1.25,.3),'#97938a',0,.42,2.5,-.5),P(box(1.25,1.1,.16),'#1a1d1e',0,.45,2.66,-.5),P(box(.12,1.45,1.05),'#8d4a36',-1.15,.7,2.75,0,0,.75),P(cyl(.09,.09,1,8),'#a9adab',.7,1.2,-.5)];
    G_={flat:merge(a),torn:merge(b),cellar:merge(c)};
    // people, about 1.7 m: a body, and one arm that turns at the shoulder
    const one=(coat,pants,skin,hair,dress)=>merge([...(dress?[P(cone(.34,.95,14),coat,0,.78)]:[P(cyl(.085,.07,.82,10),pants,-.1,.45),P(cyl(.085,.07,.82,10),pants,.1,.45)]),P(box(.13,.09,.27),'#2b2622',-.1,.05,-.04),P(box(.13,.09,.27),'#2b2622',.1,.05,-.04),P(sph(.24,14,10),coat,0,1.13,0,0,0,0,.92,1.35,.62),P(cyl(.05,.05,.12,8),skin,0,1.45),P(sph(.125,14,12),skin,0,1.6,0,0,0,0,.88,1.1,.95),P(sph(.135,14,10),hair,0,1.65,.025,0,0,0,.95,.92,.95),P(cyl(.055,.045,.6,8),coat,-.26,1.02,-.02,0,0,-.14),P(sph(.055,8,6),skin,-.3,.71,-.03)]),arm=(coat,skin)=>merge([P(cyl(.045,.055,.58,8),coat,0,.29),P(sph(.058,8,6),skin,0,.62)]);
    const W_=[['#7d2f2a','#33405a','#c99572','#3a2a1f',0],['#3f6b57','#4a4238','#8d5a3c','#1c1614',1],['#c9a63f','#2d3b4d','#e0b08c','#8c5a2c',0],['#e8641c','#2a3036','#a87450','#231b16',0]]; // the last one is an orange work vest
    G_.who=W_.map(w=>[one(...w),arm(w[0],w[2])])}
  let M0=null;const mat_=()=>M0||(M0=pbr({roughness:.88}));
  const mesh=k=>{build();const m=new T.Mesh(G_[k],mat_());m.userData.k=k;return m};
  // people: data/data_folk.js (tools/art/folk.py) has six, each with three poses. 0 farmer, 1 mother, 2 daughter, 3 and 5 crew, 4 rancher.
  // pose(p,a,b) blends from standing (0,0) to one end of the movement (a) and the other (b): waving, or bending down and lifting.
  let FM=null;const folk=[],cloth=()=>{if(FM)return FM;FM=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,metalness:0,side:T.DoubleSide});
    FM.onBeforeCompile=s=>{s.vertexShader='attribute vec3 px;attribute vec4 pq;varying vec3 vPx;varying vec4 vPq;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPx=px;vPq=pq;');
      s.fragmentShader='varying vec3 vPx;varying vec4 vPq;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      {float k=vPq.w;if(k>.5&&k<1.5){vec2 q=abs(fract(vec2(vPx.y,abs(vPx.x)+vPx.z*.4)*1.5)-.5),e=fwidth(vec2(vPx.y,abs(vPx.x)+vPx.z*.4))*1.5+.04;vec2 l=1.-smoothstep(vec2(.17)-e,vec2(.17)+e,q);diffuseColor.rgb=mix(diffuseColor.rgb,vPq.rgb,.34*(l.x+l.y));}
      else if(k>1.5&&k<2.5){float e=fwidth(vPx.y)+fwidth(vPx.x),a=1.-smoothstep(.24-e,.24+e,abs(vPx.y-.5)),b=(1.-smoothstep(.19-e,.19+e,abs(abs(vPx.x)-.85)))*step(.5,vPx.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.7,.74,.72),max(a,b));if(abs(vPx.x)<.045&&vPx.z>0.)diffuseColor.rgb*=.4;}
      else if(k>2.5&&k<3.5)diffuseColor.rgb*=.94+.12*step(.5,fract((vPx.x+vPx.y*.6)*9.));}`)};return world(FM)};
  const body=i=>{if(folk[i])return folk[i];const o=window.FOLK&&FOLK[i];if(!o)return null;const g=new T.BufferGeometry(),ix=new T.BufferAttribute(new Uint16Array(bytes(o.i).buffer),1),c=bytes(o.c),kd=bytes(o.k),n=kd.length,col=new Float32Array(n*3),pq=new Float32Array(n*4),t=new T.Color(),w=C(o.q||'#000000');
    for(let v=0;v<n;v++){t.setRGB(c[v*3]/255,c[v*3+1]/255,c[v*3+2]/255,'srgb');col.set([t.r,t.g,t.b],v*3);pq.set([w.r,w.g,w.b,kd[v]],v*4)}
    const P_=o.p.map(q=>{const h=new T.BufferGeometry();h.setAttribute('position',new T.BufferAttribute(shorts(q,o.s/32767),3));h.setIndex(ix);h.computeVertexNormals();return h.attributes});
    g.setAttribute('position',P_[0].position);g.setAttribute('normal',P_[0].normal);g.setAttribute('color',new T.BufferAttribute(col,3));g.setAttribute('px',new T.BufferAttribute(shorts(o.x,1/2000),3));g.setAttribute('pq',new T.BufferAttribute(pq,4));g.setIndex(ix);
    g.morphAttributes.position=[P_[1].position,P_[2].position];g.morphAttributes.normal=[P_[1].normal,P_[2].normal];return folk[i]=g};
  const pose=(p,a,b)=>{const m=p.userData.m;if(m){m.morphTargetInfluences[0]=a;m.morphTargetInfluences[1]=b}else p.userData.arm.rotation.z=-2.8+(b-a)*.4};
  const person=i=>{const q=body(i);if(q){const g=new T.Group(),m=new T.Mesh(q,cloth());m.rotation.y=Math.PI;m.frustumCulled=false;m.castShadow=m.receiveShadow=true;g.add(m);g.scale.setScalar(1.05);g.userData.m=m;return g}
    i=i>3?3:i;build();const g=new T.Group(),[b,a]=G_.who[i%4],A=new T.Mesh(a,mat_());g.add(new T.Mesh(b,mat_()),A);A.position.set(.25,1.32,0);A.rotation.z=-2.8;g.userData.arm=A;g.scale.setScalar(1.12);return g};
  // each tornado: which houses stand in its core now
  function step(d){F.T-=d;if(F.T<=0){F.T=.3;for(const s of storms){const t=s&&s.tor;if(!t||t.str<.45)continue;const R=Field.coreAt(t);
      for(const o of inst.house.items){if(o.hurt||F.L.length>=MAX)continue;const D=Math.hypot(o.x-t.x,o.z-t.z);if(D>R*1.25+7)continue;const v=Field.VMAX[t.type]*t.str*Math.min(1,Math.pow(R/Math.max(D-6,1),.75)),y0=o.y;if(v<ROOF)continue;
        const q={x:o.x,z:o.z,y:y0,ry:o.ry,s:o.s,k:v>WALLS?'flat':'torn'};F.L.push(q);s.home=q;hide(o);show(q);lodProps(lodAt.x,lodAt.z);
        const near=Math.hypot(o.x-P0.x,o.z-P0.z)<900;for(let i=0;i<(near?26:0);i++)puff(o.x+rnd(-7,7),y0+rnd(1,8),o.z+rnd(-7,7),rnd(-16,16),rnd(5,18),rnd(-16,16),2,8,1.8,i%3?DAYS[G.day].dust:'#cfc9ba',.7);if(near){Snd.crash(cl(1-Math.hypot(o.x-P0.x,o.z-P0.z)/900)*.8);for(let i=0;i<18;i++)chip(o.x+rnd(-6,6),y0+rnd(2,8),o.z+rnd(-6,6),rnd(-20,20),rnd(8,24),rnd(-20,20),'straw')}}}}
    // the land is rebuilt while you drive, so hide the whole houses again
    if(F.at!==built.x+built.z){F.at=built.x+built.z;let n=0;for(const q of F.L)for(const o of inst.house.items)if(!o.hurt&&Math.hypot(o.x-q.x,o.z-q.z)<3){hide(o);n++}if(n)lodProps(lodAt.x,lodAt.z)}}
  const hide=o=>{o.hurt=1;o.y-=60};
  function show(q){let m=pool.find(m=>!m.visible&&m.userData.k===q.k);if(!m){m=mesh(q.k);pool.push(m);scene.add(m)}m.visible=true;m.position.set(q.x,q.y,q.z);m.rotation.y=q.ry;m.scale.setScalar(q.s||1);q.m=m;return m}
  const clear=()=>{for(const m of pool)m.visible=false;F.L=[];F.T=0;F.at=0};
  Mods.add({begin:clear,step,init(){setTimeout(()=>{if(window.dryline)dryline.Ruins=Ruins},0)}});
  return{F,mesh,person,pose,show,hit:(o,k)=>{const q={x:o.x,z:o.z,y:o.y,ry:o.ry,s:o.s,k};F.L.push(q);hide(o);show(q);lodProps(lodAt.x,lodAt.z);return q}}})();
