// ===== Everything that stands on the plains =====
// Models are built here from metre-true parts. Each vertex carries: tint colour, texture coordinates with a material layer (tx),
// and mr = roughness, metalness, glow (above 0 lit at dusk, below 0 retroreflective), share of the per-instance paint colour.
// numbers packed as text, and the sculpted cattle of data/data_cattle.js (tools/art/cattle.py) as a prop. The coat takes the herd's color; standing ones have a white face, grazing ones are one color all over.
const bytes=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0)),shorts=(t,k)=>Float32Array.from(new Int16Array(bytes(t).buffer),v=>v*k);
const cattle=k=>{const o=window.CATTLE&&CATTLE[k];if(!o)return null;const g=new T.BufferGeometry(),a=bytes(o.a),q=bytes(o.k),n=a.length,c=new Float32Array(n*3),t=new Float32Array(n*3),m=new Float32Array(n*4),K=['#ffffff','#e4dccd','#b58a7c','#2e2722','#0c0908'].map(h=>C(h));
  for(let i=0;i<n;i++){const l=K[k==='cow2'||k==='cow2L'?q[i]===1?0:q[i]===2?3:q[i]:q[i]],s=a[i]/255*1.2;c.set([l.r*s,l.g*s,l.b*s],i*3);m.set([q[i]===4?.25:q[i]===2?.5:.9,0,0,q[i]===0||q[i]===1&&k.startsWith('cow2')?1:0],i*4)}
  for(const[N,v,z]of[['position',shorts(o.p,o.s/32767),3],['color',c,3],['tx',t,3],['mr',m,4]])g.setAttribute(N,new T.BufferAttribute(v,z));g.setIndex(new T.BufferAttribute(new Uint16Array(bytes(o.i).buffer),1));g.computeVertexNormals();return g};
const Kit=(()=>{
  const TILE=[2.4,2.4,2.4,2.4,2.4,1.3,2.4,2.4,2];
  // styles: c colour, t layer (0 plain 1 boards 2 lap siding 3 corrugated steel 4 shingles 5 straw 6 concrete 7 timber 8 brick), r, m, g glow, p paint, w turn the texture sideways
  const st=(c,t=0,o={})=>Object.assign({c,t,r:.85,m:0,g:0,p:0,w:0},o);
  class Part{
    constructor(){this.p=[];this.n=[];this.c=[];this.t=[];this.k=[];this.i=[];this.m=new T.Matrix4()}
    at(x=0,y=0,z=0,a=0,b=0,c=0,sx=1,sy=sx,sz=sx){this.m.compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(a,b,c)),V(sx,sy,sz));return this}
    v(p,n,u,v,s,sh=1){const q=V(...p).applyMatrix4(this.m),r=V(...n).transformDirection(this.m),c=_c.set(s.c),L=TILE[s.t];this.p.push(q.x,q.y,q.z);this.n.push(r.x,r.y,r.z);this.c.push(c.r*sh,c.g*sh,c.b*sh);if(s.w){const a=u;u=v;v=a}this.t.push(u/L,v/L,s.t);this.k.push(s.r,s.m,s.g,s.p);return this.p.length/3-1}
    // flat polygon, corners counter-clockwise seen from outside; the texture runs down the slope. sh: shade per corner
    poly(P_,s,sh){const a=V(...P_[0]),e=V(...P_[1]).sub(a),f=V(...P_[P_.length-1]).sub(a),n=e.cross(f).normalize(),N=[n.x,n.y,n.z];
      const d=Math.abs(n.y)>.97?V(0,0,1):V(0,-1,0).addScaledVector(n,n.y).normalize(),u=V().crossVectors(d,n).negate();
      const id=P_.map((q,i)=>{const w=V(...q);return this.v(q,N,w.dot(u),w.dot(d),s,sh?sh[i]:1)});for(let i=1;i<id.length-1;i++)this.i.push(id[0],id[i],id[i+1]);return this}
    box(w,h,d,s,o=0){const x=w/2,y=h/2,z=d/2,f=(a,b,c,e)=>this.poly([a,b,c,e],s);f([-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]);f([x,-y,-z],[-x,-y,-z],[-x,y,-z],[x,y,-z]);f([x,-y,z],[x,-y,-z],[x,y,-z],[x,y,z]);f([-x,-y,-z],[-x,-y,z],[-x,y,z],[-x,y,-z]);f([-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z]);if(!o)f([-x,-y,-z],[x,-y,-z],[x,-y,z],[-x,-y,z]);return this}
    // surface of revolution round y: profile of [radius, height] from bottom to top
    lathe(pr,n,s,a0=0,a1=Math.PI*2){let L=0;const b=[];pr.forEach((q,i)=>{if(i)L+=Math.hypot(q[0]-pr[i-1][0],q[1]-pr[i-1][1]);const o=pr[Math.max(0,i-1)],e=pr[Math.min(pr.length-1,i+1)],dr=e[0]-o[0],dy=e[1]-o[1],l=Math.hypot(dr,dy)||1,R0=Math.max(...pr.map(k=>k[0])),C0=Math.max(1,Math.round((a1-a0)*R0/TILE[s.t]))*TILE[s.t];const row=[];
        for(let k=0;k<=n;k++){const a=a0+(a1-a0)*k/n,x=Math.cos(a),z=Math.sin(a);row.push(this.v([x*q[0],q[1],z*q[0]],[x*dy/l,-dr/l,z*dy/l],C0*k/n,-L,s,q[2]??1))}b.push(row)});
      for(let i=1;i<b.length;i++)for(let k=0;k<n;k++){const A=b[i-1][k],B=b[i-1][k+1],C1=b[i][k],D=b[i][k+1];this.i.push(A,C1,B,B,C1,D)}return this}
    cyl(r0,r1,h,n,s,y=0){return this.lathe([[r0,y],[r1,y+h]],n,s)}
    disc(r,y,n,s,up=1){const p=[];for(let k=0;k<n;k++){const a=-k/n*6.2832*up;p.push([Math.cos(a)*r,y,Math.sin(a)*r])}return this.poly(p,s)}
    // round bar between two points
    bar(a,b,r,s,n=4,r1=r){const A=V(...a),B=V(...b),d=B.clone().sub(A),l=d.length(),m0=this.m.clone(),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize());this.m.multiply(new T.Matrix4().compose(A,q,V(1,1,1)));this.lathe([[r,0],[r1,l]],n,s);this.m.copy(m0);return this}
    // skin over rings of points (all with the same count), smooth
    loft(R_,s,cap=1){const n=R_[0].length,b=this.p.length/3,m0=this.m,I=[];const g=new T.BufferGeometry(),f=[];R_.forEach(r=>r.forEach(q=>f.push(...q)));const ix=[];for(let i=1;i<R_.length;i++)for(let k=0;k<n;k++){const a=(i-1)*n+k,e=(i-1)*n+(k+1)%n,c=a+n,d=e+n;ix.push(a,e,c,e,d,c)}
      g.setAttribute('position',new T.Float32BufferAttribute(f,3));g.setIndex(ix);g.computeVertexNormals();const N=g.attributes.normal.array;let L=0;R_.forEach((r,i)=>{if(i)L+=V(...r[0]).distanceTo(V(...R_[i-1][0]));r.forEach((q,k)=>{const j=(i*n+k)*3;this.v(q,[N[j],N[j+1],N[j+2]],k/n*TILE[s.t],L,s,q[3]??1)})});for(const q of ix)this.i.push(q+b);
      if(cap){this.poly([...R_[0]].reverse(),s);this.poly(R_[R_.length-1],s)}return this}
    geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setAttribute('tx',new T.Float32BufferAttribute(this.t,3));g.setAttribute('mr',new T.Float32BufferAttribute(this.k,4));g.setIndex(this.i);return g}
  }
  // the one material for all of it
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.85,metalness:0});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uPr:LandTex.u.uPr});
    s.vertexShader='attribute vec3 tx;attribute vec4 mr,tn;varying vec3 vTx;varying vec4 vMr,vTn;varying float vOy;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vTx=tx;vMr=mr;vOy=position.y;vTn=tn;vTx.xy+=floor(tn.w*7.)*vec2(.37,.21);');
    s.fragmentShader='uniform mediump sampler2DArray uPr;varying vec3 vTx;varying vec4 vMr,vTn;varying float vOy;\n'+s.fragmentShader
    .replace('#include <color_fragment>',`float ly=floor(vTx.z+.5);vec4 tg=texture(uPr,vec3(vTx.xy,ly));vec3 tc=vColor.rgb*mix(vec3(1.),vTn.rgb,vMr.w);float wn=texture2D(uN,vWp.xz*.037+vWp.y*vec2(.05,.031)+vTn.w).r,wf=texture2D(uN,vec2(vWp.x+vWp.z,vWp.y*.22)*.11+vTn.w).g;
     float tone=tg.r*2.;
     if(ly==1.)tc=mix(tc,vec3(.23,.2,.175),clamp(tg.g*1.3+(wf-.5)*1.2-.12+vTn.w*.25,0.,.92)*vMr.w);
     else if(ly==2.)tc*=1.-.3*tg.g;
     else if(ly==3.)tc=mix(tc,vec3(.19,.075,.028),clamp(tg.g*.95+(wn-.66)*1.2+vTn.w*.12-.05,0.,.75));
     else if(ly==4.)tc*=.8+.4*tg.g;
     else if(ly==5.)tc=mix(tc*.72,tc*vec3(1.25,1.2,1.1),tg.g);
     else if(ly==7.)tc*=.8+.4*tg.g;
     else if(ly==8.)tc=mix(tc*(.75+.5*tg.g),vec3(.42,.39,.35),step(.93,tg.g));
     tc*=tone*(1.-.3*clamp((wf-.42)*2.4,0.,1.)*step(0.,vMr.z));
     float gd=clamp(vOy,0.,9.);tc=mix(tc,uDust*.42,.42*(1.-smoothstep(0.,1.1,gd+(wn-.5)*1.1))*step(vMr.z,0.01));tc*=mix(.5,1.,smoothstep(-.1,.9,gd));
     if(vMr.z>.5)tc*=mix(.13,1.,uNight);diffuseColor.rgb=tc;`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(vMr.x*(ly==3.?1.+tg.g:1.)-uWet*.35*step(.5,vMr.x),.05,1.);')
    .replace('#include <metalnessmap_fragment>','float metalnessFactor=vMr.y*(ly==3.?1.-tg.g:1.);')
    .replace('#include <normal_fragment_maps>',`{vec2 tnm=(tg.ba-.5)*2.;vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(vTx.xy),s1=dFdy(vTx.xy);vec3 qp=cross(q1,normal),qq=cross(normal,q0);vec3 tT=qp*s0.x+qq*s1.x,tB=qp*s0.y+qq*s1.y;float dt=max(dot(tT,tT),dot(tB,tB));if(dt>0.){float sc=inversesqrt(dt)*faceDirection;normal=normalize(normal+tT*sc*tnm.x+tB*sc*tnm.y);}}`)
    .replace('#include <emissivemap_fragment>','if(vMr.z>0.&&vMr.z<.5)totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.86,.62)*vMr.z*uNight*(normal.y*.3+.8);totalEmissiveRadiance+=vColor.rgb*(vMr.z>0.?vec3(vMr.z>.5?vMr.z*(.05+uNight):0.):-vMr.z*(.02+beam(vWp)*3.));')};
  return{Part,st,mat:world(m)}})();

// ----- models -----
const GEO=(()=>{
  const{Part,st}=Kit,g={},red=st('#ffffff',1,{p:1}),trim=st('#d6d1c3',0,{r:.8}),dark=st('#171513',0,{r:.6}),tin=st('#b4b8b7',3,{r:.5,m:.35}),tinW=st('#b9bcba',3,{r:.5,m:.35,w:1}),steel=st('#8f9696',0,{r:.45,m:.6}),galv=st('#a9afae',0,{r:.5,m:.55}),conc=st('#a49f94',6),wood=st('#6f6152',7,{r:.95}),woodH=st('#6f6152',7,{r:.95,w:1}),glass=st('#10161a',0,{r:.07,m:.1}),lit=st('#ffb65c',0,{r:.12,g:.75}),white=st('#e4e1d6',0,{r:.6}),black=st('#1a1a1a',0,{r:.7});
  // window with frame, sill, glazing bars; outside faces +z of the current placement
  const win=(p,x,y,z,ry,w,h,o={})=>{p.at(x,y,z,0,ry);const q=o.f||white,b=.09,M=p.m.clone(),put=(X,Y,Z,a,b_,c,s)=>{p.m.copy(M).multiply(new T.Matrix4().makeTranslation(X,Y,Z));p.box(a,b_,c,s,1)};
    p.m.copy(M);p.poly([[-w/2,-h/2,.02],[w/2,-h/2,.02],[w/2,h/2,.02],[-w/2,h/2,.02]],o.lit?lit:glass);put(0,h/2+b/2,.05,w+b*2.4,b*1.3,.12,q);put(0,-h/2-b/2,.06,w+b*3,b,.18,q);for(const k of[-1,1])put(k*(w/2+b/2),0,.05,b,h,.1,q);put(0,0,.04,w,.05,.05,q);if(o.v)put(0,0,.04,.05,h,.05,q);
    if(o.sh)for(const k of[-1,1])put(k*(w/2+.36),0,.03,.42,h+.1,.05,o.sh);p.at()};

  // gambrel barn, 16 x 22 m, with hay doors, lean trim, cupola
  {const p=new Part(),W=8,L=11,pr=[[-W,0],[-W,5.8],[-6.2,9.5],[0,12.4],[6.2,9.5],[W,5.8],[W,0]],roof=[[-W-.55,5.05],[-6.45,9.62],[0,12.62],[6.45,9.62],[W+.55,5.05]],tr=tin;
    for(const s of[1,-1]){p.at(0,0,0,0,s>0?0:Math.PI);p.poly(pr.map(q=>[-q[0],q[1],L]).map(q=>[q[0],q[1],q[2]]),red,[1,.62,.6,.6,.6,.62,1]);
      // sliding doors with crossed braces on a track
      for(const k of[-1,1]){p.at(0,0,0,0,s>0?0:Math.PI);const x=k*1.95;p.poly([[x-1.85,.15,L+.12],[x+1.85,.15,L+.12],[x+1.85,4.3,L+.12],[x-1.85,4.3,L+.12]],st('#e8e8e8',1,{p:1}));const M=new T.Matrix4().makeRotationY(s>0?0:Math.PI),bx=(X,Y,w,h,r=0)=>{p.m.copy(M).multiply(new T.Matrix4().compose(V(X,Y,L+.16),new T.Quaternion().setFromEuler(new T.Euler(0,0,r)),V(1,1,1)));p.box(w,h,.07,trim,1)};
        bx(x,.3,3.7,.22);bx(x,2.2,3.7,.2);bx(x,4.2,3.7,.22);bx(x-1.75,2.25,.2,4.1);bx(x+1.75,2.25,.2,4.1);bx(x,1.25,3.95,.16,.47);bx(x,3.2,3.95,.16,-.47);if(k>0){bx(0,4.55,8.6,.16);bx(-W+.15,2.9,.28,5.8);bx(W-.15,2.9,.28,5.8);bx(0,6.95,2.5,.18);bx(0,9.15,2.5,.18);bx(-1.2,8.05,.18,2.2);bx(1.2,8.05,.18,2.2)}}
      p.at(0,0,0,0,s>0?0:Math.PI);p.poly([[-1.1,7,L+.1],[1.1,7,L+.1],[1.1,9.1,L+.1],[-1.1,9.1,L+.1]],dark);
      if(s>0){p.at(0,11.35,L+.9);p.box(.22,.26,2.2,wood,1);p.at();p.poly([[-1.5,11.85,L+.5],[0,12.6,L+1.9],[0,12.62,L+.5]],tr);p.poly([[0,12.62,L+.5],[0,12.6,L+1.9],[1.5,11.85,L+.5]],tr)}}
    p.at();for(const s of[1,-1]){p.poly(s>0?[[W,0,L],[W,0,-L],[W,5.8,-L],[W,5.8,L]]:[[-W,0,-L],[-W,0,L],[-W,5.8,L],[-W,5.8,-L]],red,[1,1,.5,.5]);p.at(s*W,.22,0);p.box(.3,.5,L*2+.2,conc);p.at();for(const z of[-7.5,-2.5,2.5,7.5])win(p,s*W,2.9,z,s*Math.PI/2,1,1.2,{f:trim,v:1});p.at()}
    for(let i=0;i<4;i++){const a=roof[i],b=roof[i+1],z=L+.75;p.poly([[a[0],a[1],-z],[a[0],a[1],z],[b[0],b[1],z],[b[0],b[1],-z]],tr);p.poly([[a[0],a[1]-.12,z],[a[0],a[1]-.12,-z],[b[0],b[1]-.12,-z],[b[0],b[1]-.12,z]],st('#4a3f36',1));
      for(const s of[1,-1]){const q=[[a[0],a[1]-.3,z*s],[b[0],b[1]-.3,z*s],[b[0],b[1]+.02,z*s],[a[0],a[1]+.02,z*s]];p.poly(s>0?q:q.reverse(),trim)}}
    p.at(0,12.62,0);p.box(.5,.14,L*2+1.5,steel,1);for(const z of[-4.5,4.5]){p.at(0,13.2,z);p.box(1.5,1.5,1.5,st('#d9d5c8',2),1);for(const r of[0,1,2,3]){p.at(0,13.25,z,0,r*Math.PI/2);p.poly([[-.5,-.45,.77],[.5,-.45,.77],[.5,.45,.77],[-.5,.45,.77]],st('#2b2926',2));p.poly([[-1,.7,1],[1,.7,1],[0,1.75,0]],tr)}}
    p.at();p.bar([0,14.9,4.5],[0,16,4.5],.03,black);p.bar([-.5,15.7,4.5],[.6,15.7,4.5],.025,black);g.barn=p.geo()}
  // concrete stave silo with dome, and a corrugated steel grain bin
  {const p=new Part();p.lathe([[3.55,0,.8],[3.55,1],[3.55,12.4]],22,st('#b4aea1',6));for(let y=.9;y<12.3;y+=.95){p.lathe([[3.56,y-.045],[3.61,y-.03],[3.61,y+.03],[3.56,y+.045]],22,st('#6e6a62',0,{r:.6,m:.4}))}
    p.lathe([[3.7,12.3],[3.72,12.5],[3.5,13.3],[2.8,14.3],[1.6,15],[0,15.3]],22,tin);p.lathe([[.62,0],[.62,12.4],[.62,13]],8,st('#a8a294',3,{r:.6,m:.3}),-1.2,1.2+Math.PI);p.i.length;
    for(const x of[-.2,.2])p.bar([3.72,.3,x],[3.72,12.6,x],.025,steel);for(let y=.6;y<12.5;y+=.6)p.bar([3.72,y,-.2],[3.72,y,.2],.02,steel,3);g.silo=p.geo()}
  {const p=new Part();p.lathe([[3.75,0],[3.75,.28],[3.6,.28]],24,conc);p.lathe([[3.55,.28,.85],[3.55,1.2],[3.55,7.4]],24,tinW);for(let k=0;k<16;k++){const a=k/16*6.2832;p.at(Math.cos(a)*3.62,3.85,Math.sin(a)*3.62,0,-a);p.box(.09,7.1,.14,steel,1)}p.at();for(let y=1.45;y<7.4;y+=1.12)p.lathe([[3.57,y-.03],[3.6,y],[3.57,y+.03]],24,steel);
    p.lathe([[3.85,7.25],[3.86,7.42],[.55,9.35],[.55,9.6],[.75,9.62],[0,9.95]],24,tin);for(let k=0;k<12;k++){const a=k/12*6.2832+.1;p.bar([Math.cos(a)*3.8,7.48,Math.sin(a)*3.8],[Math.cos(a)*.6,9.36,Math.sin(a)*.6],.045,steel,3)}
    p.at(-3.6,1.6,0);p.box(.16,2,1.1,galv);p.at();for(const z of[1.3,1.7])p.bar([-3.75,.4,z],[-3.75,7.6,z],.025,steel);for(let y=.7;y<7.5;y+=.45)p.bar([-3.75,y,1.3],[-3.75,y,1.7],.02,steel,3);p.bar([1,.6,4],[.3,9.7,.2],.13,galv,6);g.bin=p.geo()}
  // white clapboard farmhouse, 11 x 8 m, two floors, porch along the front (+z)
  {const p=new Part(),sd=st('#ffffff',2,{p:1,r:.75}),rf=st('#5a5753',4,{r:.95}),W=5.5,Dp=4,H=5.7,shut=st('#2d3b36',2,{r:.7});
    p.at(0,.25,0);p.box(11.2,.6,8.2,conc,1);p.at();const A=[1,1,.55,.55];p.poly([[-W,.5,Dp],[W,.5,Dp],[W,H,Dp],[-W,H,Dp]],sd,A);p.poly([[W,.5,-Dp],[-W,.5,-Dp],[-W,H,-Dp],[W,H,-Dp]],sd,A);
    for(const s of[1,-1]){const q=[[s*W,.5,Dp],[s*W,.5,-Dp],[s*W,H,-Dp],[s*W,H+3.5,0],[s*W,H,Dp]];p.poly(s>0?q:q.reverse(),sd,s>0?[1,1,.7,.6,.7]:[.7,.6,.7,1,1]);
      for(const[y,z]of[[1.95,-2],[1.95,2],[4.35,-2],[4.35,2]])win(p,s*W,y,z,s*Math.PI/2,.95,1.45,{sh:shut,lit:z*s>0&&y<3});win(p,s*W,7.2,0,s*Math.PI/2,.7,.9)}
    p.at();const R0=[[-Dp-.55,H-.42],[0,H+3.72],[Dp+.55,H-.42]],X=W+.5;for(let i=0;i<2;i++){const a=R0[i],b=R0[i+1];p.poly([[X,a[1],a[0]],[-X,a[1],a[0]],[-X,b[1],b[0]],[X,b[1],b[0]]],rf);p.poly([[-X,a[1]-.14,a[0]],[X,a[1]-.14,a[0]],[X,b[1]-.14,b[0]],[-X,b[1]-.14,b[0]]],st('#8d897d',2),[.6,.6,.6,.6]);for(const s of[1,-1]){const q=[[s*X,a[1]-.26,a[0]],[s*X,b[1]-.26,b[0]],[s*X,b[1]+.02,b[0]],[s*X,a[1]+.02,a[0]]];p.poly(s>0?q.reverse():q,white)}}
    for(const z of[-Dp-.6,Dp+.6]){p.at(0,H-.45,z);p.box(X*2,.14,.13,white,1)}for(const x of[-W,W])for(const z of[-Dp,Dp]){p.at(x,H/2+.25,z);p.box(.2,H-.5,.2,white,1)}
    for(const x of[-3.9,-.4,3.1])win(p,x,4.35,Dp,0,.95,1.45,{sh:shut,lit:x<-3});for(const x of[-3.9,3.1])win(p,x,1.95,Dp,0,1.05,1.55,{sh:shut,lit:1});for(const x of[-3,3])for(const y of[1.95,4.35])win(p,x,y,-Dp,Math.PI,.95,1.45);
    p.at(-.4,1.55,Dp+.05);p.box(1.25,2.3,.1,white,1);p.at(-.4,1.5,Dp+.11);p.box(.95,2.1,.06,st('#6e2f22',2,{r:.5}),1);p.at(-.4,1.95,Dp+.15);p.box(.6,.8,.03,lit,1);
    p.at(-.4,.35,Dp+1.35);p.box(8.6,.24,2.7,st('#8a8478',7,{w:1}));for(const x of[-4.5,-1.75,.95,3.7]){p.at(x,1.75,Dp+2.55);p.box(.17,2.6,.17,white,1)}p.at(-.4,3.1,Dp+2.55);p.box(8.6,.26,.2,white,1);
    p.at();p.poly([[-4.9,3.12,Dp+2.95],[4.1,3.12,Dp+2.95],[4.1,3.95,Dp],[-4.9,3.95,Dp]],rf);p.poly([[4.1,3.06,Dp+2.95],[-4.9,3.06,Dp+2.95],[-4.9,3.2,Dp],[4.1,3.2,Dp]],st('#a9b4b0',2),[.6,.6,.35,.35]);
    for(const[a,b]of[[-4.5,-1.75],[.95,3.7]]){for(const y of[.75,1.25]){p.at((a+b)/2,y,Dp+2.55);p.box(b-a,.07,.07,white,1)}for(let x=a+.22;x<b;x+=.28){p.at(x,1,Dp+2.55);p.box(.045,.5,.045,white,1)}}
    for(let k=0;k<3;k++){p.at(-.4,.1+k*.12,Dp+3.5-k*.28);p.box(1.7,.16,.3,conc)}p.at(3.2,H+2.6,-1.3);p.box(.85,3.6,.85,st('#8a4a38',8));p.at(3.2,H+4.45,-1.3);p.box(1.02,.16,1.02,conc);
    p.at(-6.3,.45,-1);p.box(.8,.8,.8,galv);g.house=p.geo()}
  // round bale
  {const p=new Part(),s=st('#c9aa66',5,{r:.95}),c=st('#b8985a',5,{r:.95});p.at(0,.82,0,0,0,Math.PI/2);p.lathe([[.8,-.76,.8],[.86,-.7],[.87,0],[.86,.7],[.8,.76,.8]],20,Object.assign({},s,{w:1}));for(const k of[-1,1]){const n=20,r=[];for(let i=0;i<n;i++){const a=i/n*6.2832*k;r.push([Math.cos(a)*.8,k*.76,-Math.sin(a)*.8])}p.poly(r,c)}g.bale=p.geo()}
  // power pole: treated pine, crossarm, braces, pin insulators
  {const p=new Part(),w=st('#6e5a45',7,{r:.95});p.lathe([[.19,0],[.17,3],[.12,10]],8,w);p.at(0,9.25,.14);p.box(2.9,.13,.1,woodH,0);p.at();for(const s of[-1,1])p.bar([0,8.45,.14],[s*.85,9.2,.14],.022,steel,3);for(const x of[-1.3,0,1.3]){p.at(x,x?9.31:10,x?.14:0);p.lathe([[.02,0],[.02,.1],[.07,.12],[.045,.18],[.075,.22],[.04,.3],[0,.32]],6,st('#7d8f8c',0,{r:.25}))}p.at();p.bar([.17,0,0],[.13,9,0],.012,black,3);g.pole=p.geo()}
  {const p=new Part();p.at(.42,7.6,0);p.lathe([[.0,0],[.27,.02],[.27,.85],[.2,.95],[0,.97]],10,st('#8d9594',0,{r:.45,m:.3}));for(const a of[-.12,.12]){p.at(.42+a,8.55,0);p.lathe([[.03,0],[.05,.08],[.03,.24]],5,st('#6b4a34',0,{r:.3}))}p.at(.17,8,0);p.box(.3,.5,.1,steel);g.trafo=p.geo()}
  // wind turbine
  {const p=new Part(),w=st('#dfe1de',0,{r:.5});p.lathe([[3.2,0],[3.2,.35],[2.3,.4]],20,conc);p.lathe([[2.15,.3],[2,18],[1.75,40],[1.35,71.5]],20,w);for(const y of[18,40,58])p.lathe([[2.1-y*.0103,y-.05],[2.16-y*.0103,y],[2.1-y*.0103,y+.05]],20,st('#b9bcb8',0));p.at(0,1.5,2.1);p.box(.95,2.2,.25,galv);p.at(0,.35,2.9);p.box(1.3,.5,1.4,steel);
    const R_=[];for(const[z,x,y0,y1]of[[-3.4,1.25,-1.3,1.25],[-2.4,1.6,-1.55,1.6],[2.5,1.65,-1.6,1.75],[5.2,1.5,-1.2,1.7],[5.9,1.2,-.8,1.4]])R_.push([[x,y0+.4],[x,y1-.4],[x-.4,y1],[-x+.4,y1],[-x,y1-.4],[-x,y0+.4],[-x+.4,y0],[x-.4,y0]].map(q=>[q[0],73+q[1],z]));p.at();p.loft(R_,w);p.bar([.6,74.6,4.6],[.6,75.8,4.6],.03,steel);p.at(-.7,75,4.4);p.lathe([[.16,0],[.16,.3],[0,.36]],8,st('#ff2a1a',0,{g:7}));g.tower=p.geo();
    const b=new Part();b.at(0,0,0,Math.PI/2);b.lathe([[1.55,1.1],[1.6,.2],[1.5,-.6],[1,-1.5],[0,-2]].reverse(),16,w);const air=(c,t,tw,o)=>{const q=[];for(let k=0;k<10;k++){const a=k/10*6.2832,x=Math.cos(a),y=Math.sin(a),X=(x*.5-.2)*c,Y=y*.5*t*(x>0?1-x*.75:1),s=Math.sin(tw),e=Math.cos(tw);q.push([X*e-Y*s,o,X*s+Y*e])}return q};
    for(let k=0;k<3;k++){b.at(0,0,0,0,0,k*2.0944);const R1=[];for(const[r,c,t,tw]of[[1.1,1.5,1.5,0],[2.6,1.5,1.4,.2],[5,2.4,.95,.24],[7.5,2.85,.7,.2],[11,2.5,.5,.14],[16,2,.36,.09],[22,1.5,.25,.05],[28,1.05,.16,.02],[32.5,.7,.1,0],[34.4,.3,.05,0]])R1.push(air(c,t,-tw,r));b.loft(R1.map(q=>q.reverse()),w)}g.rotor=b.geo()}
  // windpump and its wheel, stock tank beside it
  {const p=new Part(),leg=(y)=>1.5-y*.113;for(const[x,z]of[[-1,-1],[1,-1],[-1,1],[1,1]])p.bar([x*1.5,0,z*1.5],[x*.26,11,z*.26],.055,galv,4);for(let y=1.4;y<10.6;y+=1.75){const a=leg(y),y2=Math.min(10.8,y+1.75),b=leg(y2);for(let k=0;k<4;k++){p.at(0,0,0,0,k*Math.PI/2);p.bar([-a,y,a],[a,y,a],.03,galv,3);p.bar([-a,y,a],[b,y2,b],.016,galv,3);p.bar([a,y,a],[-b,y2,b],.016,galv,3)}}
    p.at(0,9.9,0);p.box(1.1,.08,1.1,wood);p.at(0,11.2,.1);p.box(.36,.5,.9,steel);p.at();p.bar([0,11.25,.4],[0,11.35,2.9],.035,galv);p.poly([[0,10.75,2.1],[0,10.5,3.5],[0,12.1,3.5],[0,11.75,2.1]],st('#ffffff',0,{p:1,r:.6}));p.poly([[.02,11.75,2.1],[.02,12.1,3.5],[.02,10.5,3.5],[.02,10.75,2.1]],st('#ffffff',0,{p:1,r:.6}));p.bar([0,0,0],[0,10.9,0],.03,steel);
    p.at(3.6,0,0);p.lathe([[1.75,0],[1.8,.32],[1.75,.36],[1.8,.7],[1.72,.72],[1.72,.55]],20,tin);p.disc(1.72,.58,16,st('#1d2622',0,{r:.05}));g.pump=p.geo();
    const f=new Part();for(let k=0;k<18;k++){f.at(0,0,0,0,0,k*.34907);const q=(r,w,tw)=>[[-w,r,-tw],[w,r,tw]];const a=q(.55,.09,.05),b=q(1.85,.3,.13),c=q(1.2,.2,.1);f.poly([a[0],a[1],c[1],c[0]],galv);f.poly([c[0],c[1],b[1],b[0]],galv);f.poly([a[1],a[0],c[0],c[1]],galv);f.poly([c[1],c[0],b[0],b[1]],galv)}f.at(0,0,0,Math.PI/2);for(const r of[1.05,1.6])f.lathe([[r,-.02],[r+.03,.0],[r,.02]],18,steel);f.lathe([[.14,-.2],[.14,.25]],8,steel);g.fan=f.geo()}
  // cows: a lofted body, neck and head; standing and grazing
  const cow=graze=>{const p=new Part(),hide=st('#ffffff',0,{p:1,r:.95}),wt=st('#e8ddd0',0,{p:.9,r:.95}),ring=(z,w,y0,y1,s)=>{const q=[];for(let k=0;k<10;k++){const a=k/10*6.2832,x=Math.cos(a),y=Math.sin(a);q.push([x*w*(y<0?.86:1),(y0+y1)/2+y*(y1-y0)/2*(y>0?.96:1),z,(y<-.4?.55:1)])}return q.reverse()};
    p.loft([[1.1,.1,1.,1.3],[1.04,.27,.82,1.4],[.86,.35,.7,1.44],[.55,.38,.62,1.42],[.1,.42,.52,1.39],[-.35,.41,.5,1.38],[-.7,.35,.55,1.42],[-.95,.25,.66,1.42],[-1.08,.15,.8,1.36]].map(q=>ring(...q)),hide);
    const hy=graze?.32:1.62,hz_=graze?-1.72:-1.62,nk=(t,w,h)=>{const y=mix(1.18,hy,t),z=mix(-.9,hz_+.12,t);return ring(z,w,y-h,y+h)};p.loft([nk(-.25,.24,.4),nk(.1,.2,.33),nk(.45,.16,.25),nk(.8,.135,.19),nk(1.05,.12,.15)],hide);
    {const M=p.m.clone();p.at(0,hy+.06,hz_+.08,graze?-1.05:-.62);p.loft([[.1,.1,.13],[-.02,.135,.17],[-.16,.13,.16],[-.32,.095,.115],[-.46,.085,.095],[-.54,.07,.08],[-.57,.03,.04]].map(q=>ring(q[0],q[1],-q[2],q[2]*.9)),wt);p.m.copy(M)}
    for(const s of[-1,1]){p.at();p.poly([[s*.12,hy+.1,hz_+.05],[s*.33,hy+.06,hz_+.08],[s*.3,hy-.04,hz_+.06],[s*.12,hy,hz_+.05]],hide);p.poly([[s*.12,hy,hz_+.05],[s*.3,hy-.04,hz_+.06],[s*.33,hy+.06,hz_+.08],[s*.12,hy+.1,hz_+.05]],hide);for(const z of[-.72,.82]){const f=s*.03+(z>0?.06:-.05);p.bar([s*.22,.9,z],[s*.21,.42,z+f],.125,hide,6,.06);p.bar([s*.21,.44,z+f],[s*.21,.02,z+f*.6],.055,z<0?wt:hide,5,.06)}}
    p.bar([0,1.36,1.1],[.03,.62,1.2],.025,hide,4,.035);p.at(0,.68,.62);p.lathe([[.0,-.08],[.12,-.03],[.13,.08]],7,st('#a07a6c',0));return p.geo()};g.cow=cattle('cow')||cow(false);g.cow2=cattle('cow2')||cow(true);
  // water tower
  {const p=new Part(),w=st('#ffffff',0,{p:1,r:.55}),pr=[];for(let k=0;k<=12;k++){const a=-Math.PI/2+k/12*Math.PI;pr.push([Math.cos(a)*6.2,27+Math.sin(a)*(a<0?4.6:4.2),a<-.6?.7:1])}p.lathe(pr,26,w);p.lathe([[6.22,26.2],[6.9,26.2],[6.9,26.3],[6.2,26.3]],26,steel);p.lathe([[6.86,27.25],[6.9,27.3],[6.86,27.35]],26,steel);for(let k=0;k<26;k++){const a=k/26*6.2832;p.bar([Math.cos(a)*6.88,26.3,Math.sin(a)*6.88],[Math.cos(a)*6.88,27.3,Math.sin(a)*6.88],.025,steel,3)}
    p.lathe([[.95,0],[.85,1.2],[.85,23]],12,w);const q=(k,y,r)=>[Math.cos(k*1.0472)*r,y,Math.sin(k*1.0472)*r];for(let k=0;k<6;k++){p.bar(q(k,0,6.4),q(k,26.2,5.5),.28,w,8);for(const[y0,r0,y1,r1]of[[.6,6.38,9,6.08],[9,6.08,17.5,5.8],[17.5,5.8,25.6,5.5]]){p.bar(q(k,y0,r0),q(k+1,y1,r1),.045,steel,3);p.bar(q(k+1,y0,r0),q(k,y1,r1),.045,steel,3);p.bar(q(k,y1,r1),q(k+1,y1,r1),.09,w,4)}p.at(...q(k,.2,6.4));p.box(1.1,.5,1.1,conc);p.at()}
    p.lathe([[.5,31.1],[.5,31.7],[.7,31.75],[0,32.1]],10,w);p.at(0,32.1,0);p.lathe([[.14,0],[.14,.3],[0,.36]],6,st('#ff2a1a',0,{g:7}));g.water=p.geo()}
  // roadside: delineator, mailbox, fence posts, propane tank, sign post
  {const p=new Part();p.at(0,.55,0);p.box(.1,1.1,.035,white,1);p.at(0,.94,.02);p.box(.075,.2,.012,st('#f4f0e4',0,{g:-1.6}),1);p.at(0,.94,-.02);p.box(.075,.2,.012,st('#f0a020',0,{g:-1.6}),1);g.post=p.geo()}
  {const p=new Part();p.at(0,.5,0);p.box(.1,1.05,.1,wood,1);p.at(0,1.1,-.05);const a=[];for(const z of[-.28,.28])a.push([[-.1,-.1,z],[.1,-.1,z],[.1,.04,z],[.06,.11,z],[0,.13,z],[-.06,.11,z],[-.1,.04,z]]);p.loft(a,st('#ffffff',0,{p:1,r:.4,m:.4}));p.at(.13,1.16,.1);p.box(.02,.16,.1,st('#b02a1c',0));g.mail=p.geo()}
  {const p=new Part();p.lathe([[.07,0],[.065,1.35],[0,1.37]],5,wood);g.fpost=p.geo()}{const p=new Part();p.at(0,.7,0);p.box(.045,1.4,.045,st('#4c5a44',0,{r:.6,m:.3}),1);p.at(0,1.32,0);p.box(.05,.16,.05,white,1);g.tpost=p.geo()}
  {const p=new Part(),w=st('#d8d8d0',0,{r:.4});p.at(0,.95,0,0,0,Math.PI/2);p.lathe([[0,-1.6],[.35,-1.5],[.52,-1.2],[.52,1.2],[.35,1.5],[0,1.6]],12,w);p.at(0,1.52,0);p.box(.4,.2,.3,galv);for(const x of[-.8,.8]){p.at(x,.22,0);p.box(.25,.5,.9,conc)}g.tank=p.geo()}
  {const p=new Part();p.lathe([[.14,0],[.1,7.4]],7,wood);p.bar([0,7.1,0],[-1.3,7.5,0],.035,steel);p.at(-1.45,7.42,0);p.lathe([[.0,-.16],[.2,-.12],[.24,0]],8,st('#dfe8ff',0,{r:.3,g:4}));p.lathe([[.27,0],[.12,.2],[0,.22]],8,galv);g.lamp=p.geo()}
  {const p=new Part();p.lathe([[.045,0],[.045,2.95]],6,st('#7f8686',0,{r:.5,m:.6}));g.spost=p.geo()}
  // unbranded fuel stop: canopy over two pump islands, small store behind (+z), price pylon, tall lamp
  {const p=new Part(),cr=st('#e6e1d3',0,{r:.6,g:.3}),band=st('#1f5d63',0,{r:.45,g:.2}),lamp=st('#fff4dc',0,{r:.4,g:4.5}),stu=st('#cfc6b2',6,{g:.22}),br=st('#8c5440',8,{g:.2});
    p.at(0,5.55,0);p.box(16,.9,9,cr);p.at(0,5.38,0);p.box(16.08,.26,9.08,band,1);p.at(0,5.08,0);p.box(15.6,.06,8.6,st('#efeee8',0,{r:.5,g:.45}));for(const x of[-5,0,5])for(const z of[-2.4,2.4]){p.at(x,5.03,z);p.box(.9,.06,.9,lamp)}
    for(const x of[-3.6,3.6]){p.at(x,.1,0);p.box(1.5,.2,5.4,conc);for(const z of[-2.2,2.2]){p.at(x,2.6,z*1.05);p.box(.32,4.9,.32,cr,1)}for(const z of[-.85,.85]){p.at(x,1.15,z);p.box(.62,1.9,.95,st('#e9e7df',0,{r:.4,g:.45}));p.at(x,2.18,z);p.box(.7,.2,1.02,band);for(const s of[-1,1]){p.at(x+s*.32,1.55,z);p.box(.02,.36,.6,st('#9fd0c8',0,{r:.2,g:.6}));p.at(x+s*.33,.95,z+.22);p.box(.05,.3,.12,black);p.at();p.bar([x+s*.36,.85,z+.22],[x+s*.5,.45,z+.1],.022,black,3);p.bar([x+s*.5,.45,z+.1],[x+s*.36,1.9,z-.36],.022,black,3)}}
      for(const z of[-3.1,3.1]){p.at(x,.55,z);p.lathe([[.1,0],[.1,.62],[0,.66]].map(q=>[q[0],q[1]-.35]),8,st('#d9a514',0,{r:.6}))}}
    const Z=14;p.at(0,2.1,Z);p.box(13,4.2,7,stu,1);p.at(0,.55,Z);p.box(13.1,1.1,7.1,br,1);p.at(0,4.35,Z);p.box(13.5,.5,7.5,band);p.at(0,4.62,Z);p.box(13.1,.08,7.1,st('#6d6a64',6));for(const x of[-3,2.5]){p.at(x,5.1,Z+1);p.box(1.6,.95,1.4,galv)}
    p.at(0,2.95,Z-4.15);p.box(11.6,.14,1.5,st('#d8d5cb',3,{r:.5,m:.3}));for(let k=0;k<7;k++){const x=-5.1+k*1.7,dr=k===3;p.at(x,dr?1.35:1.75,Z-3.56,0,Math.PI);p.poly([[-.78,dr?-1.2:-.75,.04],[.78,dr?-1.2:-.75,.04],[.78,1,.04],[-.78,1,.04]],k%2?lit:st('#ffc67a',0,{r:.12,g:.8}));p.at(x-.85,1.6,Z-3.6);p.box(.09,2.6,.1,galv,1)}p.at(5.95,1.6,Z-3.6);p.box(.09,2.6,.1,galv,1);
    p.at(-4.6,.9,Z-4.1);p.box(1.7,1.7,.9,st('#dfe6e6',0,{r:.4,g:.3}));p.at(4.8,.8,Z-4);p.box(.9,1.5,.7,st('#3a5a7a',0,{r:.4,g:.9}));p.at(6.9,.75,Z+1);p.box(.6,1.5,2.4,st('#58604f',3,{r:.6}));
    for(const x of[12.2,14.6]){p.at(x,3.2,-13);p.box(.28,6.4,.28,cr,1)}p.at(13.4,5,-13);p.box(3,3.4,.5,band);p.at();p.bar([-13,0,10],[-13,9,10],.1,galv,8,.07);p.bar([-13,8.9,10],[-11.4,9.1,9.6],.05,galv);p.at(-11.2,9.05,9.55);p.box(.8,.1,.35,lamp);g.shop=p.geo()}
  // ----- things that came with the maps -----
  // grain elevator: two rows of concrete silos under a long head house, a truck shed at the side (+z)
  {const p=new Part(),c=st('#cdc7b8',6),c2=st('#bdb7a8',6);for(let i=0;i<4;i++)for(const z of[-3.5,3.5]){p.at(-10.8+i*7.2,0,z);p.lathe([[3.62,0,.75],[3.62,2],[3.62,32]],18,c)}p.at(0,16,0);p.box(27,32,4,c2);p.at(0,35.2,0);p.box(29.4,6.4,8.6,c);p.at(-9,41.6,0);p.box(9,6.4,7.6,c);p.at(-9,45,0);p.box(9.6,.4,8.2,c2);p.at(0,38.55,0);p.box(29.8,.35,9,c2);
    for(let i=0;i<7;i++)for(const s of[1,-1]){p.at(-12+i*4,35.6,s*4.34,0,s>0?0:Math.PI);p.poly([[-.6,-.8,0],[.6,-.8,0],[.6,.8,0],[-.6,.8,0]],dark)}p.at(4,3.4,11.5);p.box(12,6.8,9,tin);p.at(4,7,11.5);p.box(12.8,.4,9.8,steel);for(const s of[1,-1]){p.at(4+s*6.05,2.4,11.5,0,s*Math.PI/2);p.poly([[-2.6,-2.4,0],[2.6,-2.4,0],[2.6,2.4,0],[-2.6,2.4,0]],dark)}
    p.at();for(const z of[-.4,.4])p.bar([14.9,.5,z],[14.9,38,z],.04,steel,3);p.bar([-6,46,0],[11,33,9.5],.28,galv,6);p.at(-9,46.6,0);p.bar([0,0,0],[0,5,0],.05,steel,4);p.at(-9,50.2,0);p.lathe([[.18,0],[.18,.3],[0,.4]],6,st('#ff2a1a',0,{g:7}));g.elev=p.geo()}
  // main-street shop: brick front with a stepped top, awning and lit windows (front +z)
  {const p=new Part(),b=st('#ffffff',8,{p:1}),cp=st('#cfc6b4',6);p.at(0,2.7,0);p.box(10.6,5.4,16,b);p.at(0,5.7,7.8);p.box(10.7,1.1,.5,b);p.at(0,6.5,7.8);p.box(5.2,.7,.52,b);p.at(0,6.28,7.8);p.box(10.95,.18,.7,cp);p.at(0,6.9,7.8);p.box(5.5,.16,.72,cp);p.at(0,5.42,-.3);p.box(10.2,.06,15.4,st('#5c5852',4));
    p.at(0,.45,8.03);p.box(10.4,.9,.12,cp);for(const x of[-3.4,3.4]){p.at(x,1.95,8.06);p.poly([[-1.6,-1,0],[1.6,-1,0],[1.6,1,0],[-1.6,1,0]],x<0?lit:glass)}p.at(0,1.45,8.05);p.box(1.3,2.7,.14,st('#54372a',2,{r:.5}));p.at(0,1.7,8.13);p.poly([[-.4,-.8,0],[.4,-.8,0],[.4,.8,0],[-.4,.8,0]],lit);
    p.at();const aw=st('#ffffff',0,{p:.8,r:.9});p.poly([[-5.2,2.95,9.9],[5.2,2.95,9.9],[5.2,3.75,8],[-5.2,3.75,8]],aw);p.poly([[5.2,2.9,9.9],[-5.2,2.9,9.9],[-5.2,3.7,8],[5.2,3.7,8]],aw,[.5,.5,.4,.4]);p.poly([[-5.2,2.6,9.92],[5.2,2.6,9.92],[5.2,2.95,9.9],[-5.2,2.95,9.9]],aw);for(const x of[-3.5,0,3.5])win(p,x,4.55,8.02,0,.95,1.1,{f:cp});p.at(3,5.9,-3);p.box(1.8,1,1.6,galv);g.store=p.geo()}
  // small white church (front +z)
  {const p=new Part(),w=st('#e9e6dc',2,{r:.7}),rf=st('#4d4a48',4);p.at(0,2.4,0);p.box(8.4,4.8,16,w,1);p.at();for(const s of[1,-1]){const q=[[s*4.2,4.8,8],[0,8.6,8],[-s*4.2,4.8,8]].map(v=>[v[0],v[1],v[2]*s]);p.poly(q,w);const r=[[s*4.8,4.4,8.4],[s*4.8,4.4,-8.4],[0,8.8,-8.4],[0,8.8,8.4]];p.poly(s>0?r:r.reverse(),rf)}
    p.at(0,4.6,9.1);p.box(3.2,9.2,2.8,w,1);p.at(0,10.4,9.1);p.box(2.6,2.6,2.3,w,1);p.at();p.lathe([[1.9,11.7],[.9,14],[.08,18.6],[0,18.7]].map(q=>[q[0],q[1]]),4,rf,Math.PI/4,Math.PI/4+Math.PI*2);p.at(0,1.7,10.55);p.box(1.7,3,.1,st('#5a3226',2,{r:.5}));for(const s of[-1,1])for(const z of[-5,-1.6,1.8,5.2])win(p,s*4.22,2.7,z,s*Math.PI/2,.9,2.3,{lit:z<0});p.at();g.church=p.geo()}
  // 8 m of railway track: ballast, ties, two rails; lies along z
  {const p=new Part(),b=st('#6f6a63',6,{r:1}),t=st('#4a3c30',7,{w:1}),r=st('#6a5a50',0,{r:.4,m:.75}),L=4.02;for(const s of[1,-1]){const q=[[s*2.7,-.2,L],[s*2.7,-.2,-L],[s*1.55,.3,-L],[s*1.55,.3,L]];p.poly(s>0?q:q.reverse(),b)}p.poly([[-1.55,.3,L],[1.55,.3,L],[1.55,.3,-L],[-1.55,.3,-L]],b);for(let k=0;k<13;k++){p.at(0,.31,-3.7+k*.617);p.box(2.6,.13,.24,t,1)}for(const s of[-1,1]){p.at(s*.74,.47,0);p.box(.07,.17,L*2,r,1);p.at(s*.74,.39,0);p.box(.16,.03,L*2,r,1)}g.track=p.geo()}
  // crossing mast with lamps, gate arm raised
  {const p=new Part();p.lathe([[.07,0],[.07,4.3]],8,galv);p.at(0,.35,0);p.box(.7,.7,.7,conc);p.at(0,2.65,.05);p.box(1.5,.1,.08,black);for(const s of[-1,1]){p.at(s*.62,2.65,.1,Math.PI/2);p.lathe([[.27,-.02],[.27,.02],[0,.02]],14,black);p.at(s*.62,2.65,.15,Math.PI/2);p.lathe([[.14,0],[.12,.05],[0,.06]],10,st('#7a1210',0,{r:.2,g:.5}))}p.at(.35,1.15,-.1);p.box(.5,.8,.6,st('#c9ccca',0,{r:.4}));for(let k=0;k<7;k++){p.at(.42,1.9+k*.75,-.1,0,0,-.05);p.box(.12,.75,.05,k%2?st('#b3221a',0,{r:.5,g:-.8}):st('#efeee8',0,{r:.5,g:-.8}))}g.xing=p.geo()}
  // covered hopper car, 16 m along z
  {const p=new Part(),b=st('#ffffff',3,{p:1,r:.6,m:.1}),f=st('#2a2826',0,{r:.7,m:.3}),P_=[[-1.45,1.9],[-1.5,3.9],[-1.1,4.5],[1.1,4.5],[1.5,3.9],[1.45,1.9]];for(const s of[1,-1]){const q=P_.map(v=>[v[0],v[1],s*7.2]);p.poly(s>0?q.reverse():q,b)}for(let i=0;i<5;i++){const a=P_[i],c=P_[i+1];p.poly([[a[0],a[1],-7.2],[a[0],a[1],7.2],[c[0],c[1],7.2],[c[0],c[1],-7.2]],b)}
    for(let z=-6.6;z<7;z+=1.32)for(const s of[-1,1]){p.at(s*1.52,2.95,z);p.box(.1,2,.1,b,1)}for(const z of[-4.6,0,4.6]){p.at();const q=(y,w,l)=>[[-w,y,z-l],[w,y,z-l],[w,y,z+l],[-w,y,z+l]],A=q(1.95,1.3,2.1),B=q(.75,.45,.5);for(let k=0;k<4;k++){const n=(k+1)%4;p.poly([A[k],A[n],B[n],B[k]].reverse(),b)}}p.at(0,1.1,0);p.box(.5,.35,16,f);for(const z of[-5.9,5.9]){p.at(0,.62,z);p.box(2.1,.4,2.2,f);for(const a of[-.85,.85])for(const s of[-1,1]){p.at(s*.76,.47,z+a,0,0,Math.PI/2);p.lathe([[0,-.07],[.46,-.07],[.46,.07],[0,.07]],12,f)}}p.at(0,4.62,0);p.box(.7,.12,14,galv);g.hopper=p.geo()}
  // centre-pivot sprinkler: six arched spans on wheels, reaching out along +x
  {const p=new Part(),r=galv,L=15.6;p.lathe([[.55,0],[.18,3.6]],4,r);p.at(0,.15,0);p.box(2.4,.3,2.4,conc);p.at(.7,1.3,0);p.box(.4,1,.7,steel);p.at();for(let k=0;k<6;k++){const x=k*L+.2,x1=x+L,m=(x+x1)/2;p.bar([x,3.55,0],[m,4.15,0],.09,r,5);p.bar([m,4.15,0],[x1,3.55,0],.09,r,5);for(const s of[-1,1]){let pv=[x,3.5,0];for(let q=1;q<=5;q++){const u=q/5,X=mix(x,x1,u),yT=3.55+.6*(1-Math.abs(2*u-1)),yb=yT-1.15*Math.sin(u*Math.PI),n=[X,yb,s*.62*Math.sin(u*Math.PI)];p.bar(pv,n,.028,r,3);if(q<5)p.bar([X,yT,0],n,.022,r,3);pv=n}}
      for(let q=1;q<6;q++){const X=mix(x,x1,q/6);p.bar([X,3.6,0],[X,1.7,.1],.018,black,3)}for(const s of[-1,1])p.bar([x1,3.55,0],[x1,.75,s*1.9],.06,r,4);p.bar([x1,.75,-1.9],[x1,.75,1.9],.07,r,4);p.bar([x1,2.1,-1],[x1,2.1,1],.03,r,3);for(const s of[-1,1]){p.at(x1,.62,s*1.9,0,0,Math.PI/2);p.lathe([[0,-.15],[.6,-.15],[.62,0],[.6,.15],[0,.15]],12,black);p.at()}}g.pivot=p.geo()}
  // one side of a small bridge or culvert, along z: beam on posts, concrete headwall below
  {const p=new Part(),bm=st('#a3aaa9',0,{r:.4,m:.6});p.at(0,-.35,0);p.box(.45,1.3,13,conc);p.at(0,.36,0);p.box(.6,.16,13.3,conc);for(let z=-11;z<=11;z+=2){p.at(.1,.4,z);p.box(.16,.95,.2,wood,1)}for(const y of[.62,.8]){p.at(-.03,y,0);p.box(.07,.13,23,bm)}p.at(-.01,.71,0);p.box(.03,.2,23,bm);for(const s of[-1,1]){p.at();p.bar([-.02,.71,s*11.5],[.35,.1,s*15],.09,bm,4);p.at(-.05,.7,s*11.4);p.box(.06,.34,.5,st('#e9b51c',0,{g:-1.2}))}g.bridge=p.geo()}
  return g})();

// far stand-ins with few triangles for the heavy models
const GEO_FAR=(()=>{const{Part,st}=Kit,g={},red=st('#ffffff',1,{p:1}),tin=st('#b4b8b7',3,{r:.5,m:.35});
  {const p=new Part(),W=8,L=11,pr=[[-W,0],[-W,5.8],[-6.2,9.5],[0,12.4],[6.2,9.5],[W,5.8],[W,0]];for(const s of[1,-1]){p.at(0,0,0,0,s>0?0:Math.PI);p.poly(pr.map(q=>[-q[0],q[1],L]),red);p.poly([[-3.8,.1,L+.1],[3.8,.1,L+.1],[3.8,4.3,L+.1],[-3.8,4.3,L+.1]],st('#c9b8ac',1,{p:1}));p.poly([[8,0,L],[8,0,-L],[8,5.8,-L],[8,5.8,L]],red)}p.at();const r=[[-8.5,5.05],[-6.45,9.62],[0,12.62],[6.45,9.62],[8.5,5.05]];for(let i=0;i<4;i++){const a=r[i],b=r[i+1],z=L+.7;p.poly([[a[0],a[1],-z],[b[0],b[1],-z],[b[0],b[1],z],[a[0],a[1],z]],tin)}for(const z of[-4.5,4.5]){p.at(0,13.4,z);p.box(1.5,1.9,1.5,st('#d9d5c8',2),1)}g.barn=p.geo()}
  {const p=new Part();p.lathe([[3.55,0],[3.55,12.3]],12,st('#b4aea1',6));p.lathe([[3.7,12.3],[2.8,14.3],[0,15.3]],12,tin);g.silo=p.geo()}{const p=new Part();p.lathe([[3.6,0],[3.6,7.4]],12,Object.assign({},tin,{w:1}));p.lathe([[3.85,7.3],[.5,9.5],[0,9.9]],12,tin);g.bin=p.geo()}
  {const p=new Part(),sd=st('#ffffff',2,{p:1}),rf=st('#5a5753',4),gl=st('#1a2024',0,{r:.1}),lit=st('#ffd08a',0,{g:1.1});p.at(0,2.85,0);p.box(11,5.7,8,sd,1);p.at();for(const s of[1,-1]){const q=[[s*5.5,5.7,4],[s*5.5,5.7,-4],[s*5.5,9.2,0]];p.poly(s>0?q:q.reverse(),sd)}for(const s of[1,-1]){const q=[[6,5.3,s*4.5],[6,9.4,0],[-6,9.4,0],[-6,5.3,s*4.5]];p.poly(s>0?q:q.reverse(),rf)}for(const x of[-3.9,-.4,3.1])for(const y of[1.95,4.35]){p.at(x,y,4.03);p.poly([[-.5,-.7,0],[.5,-.7,0],[.5,.7,0],[-.5,.7,0]],y<3?lit:gl)}for(const z of[-2,2])for(const s of[-1,1]){p.at(s*5.53,4.35,z,0,s*1.5708);p.poly([[-.5,-.7,0],[.5,-.7,0],[.5,.7,0],[-.5,.7,0]],gl)}p.at();p.poly([[-4.9,3.12,6.9],[4.1,3.12,6.9],[4.1,3.95,4],[-4.9,3.95,4]],rf);p.at(3.2,8.3,-1.3);p.box(.85,3.6,.85,st('#8a4a38',8));g.house=p.geo()}
  {const p=new Part(),w=st('#ffffff',0,{p:1});p.lathe([[0,22.4],[4.4,23.8],[6.2,27],[4.4,30],[0,31.2]],14,w);p.lathe([[.9,0],[.9,23]],6,w);for(let k=0;k<6;k++)p.bar([Math.cos(k*1.047)*6.4,0,Math.sin(k*1.047)*6.4],[Math.cos(k*1.047)*5.5,26,Math.sin(k*1.047)*5.5],.28,w,4);g.water=p.geo()}
  {const p=new Part();for(const[x,z]of[[-1,-1],[1,-1],[-1,1],[1,1]])p.bar([x*1.5,0,z*1.5],[x*.26,11,z*.26],.07,st('#a9afae',0,{m:.4}),3);p.poly([[0,10.75,2.1],[0,10.5,3.5],[0,12.1,3.5],[0,11.75,2.1]],st('#ffffff',0,{p:1}));g.pump=p.geo()}
  {const p=new Part(),s=st('#a9afae',0,{m:.4});for(let k=0;k<18;k++){p.at(0,0,0,0,0,k*.34907);const q=[[-.07,.5,-.04],[.07,.5,.04],[.3,1.85,.13],[-.3,1.85,-.13]];p.poly(q,s);p.poly([...q].reverse(),s)}g.fan=p.geo()}
  {const p=new Part(),s=st('#c9aa66',5);p.at(0,.82,0,0,0,Math.PI/2);p.lathe([[0,-.76],[.86,-.76],[.86,.76],[0,.76]],10,s);g.bale=p.geo()}
  {const p=new Part(),h=st('#ffffff',0,{p:1});p.at(0,1.05,0);p.box(.7,.75,2.1,h);p.at(0,1.2,-1.35);p.box(.28,.4,.7,h);for(const x of[-.22,.22])for(const z of[-.8,.85]){p.at(x,.4,z);p.box(.13,.8,.13,h,1)}g.cow=cattle('cowL')||p.geo();g.cow2=cattle('cow2L')||p.geo()}
  {const p=new Part(),w=st('#6e5a45',7);p.lathe([[.19,0],[.12,10]],4,w);p.at(0,9.25,.14);p.box(2.9,.14,.1,w);g.pole=p.geo()}
  {const p=new Part(),cr=st('#e6e1d3',0),l=st('#fff4dc',0,{g:4}),b=st('#1f5d63',0);p.at(0,5.55,0);p.box(16,.9,9,cr);p.at(0,5.07,0);p.box(14,.06,7,l);for(const x of[-3.6,3.6])for(const z of[-2.3,2.3]){p.at(x,2.6,z);p.box(.4,5,.4,cr,1)}p.at(0,2.1,14);p.box(13,4.2,7,st('#cfc6b2',6),1);p.at(0,4.35,14);p.box(13.5,.5,7.5,b);p.at(0,1.7,10.45);p.box(11,2.2,.1,st('#ffe2ac',0,{g:.8}));p.at(13.4,4,-13);p.box(3,5,.5,b);g.shop=p.geo()}
  {const p=new Part(),c=st('#cdc7b8',6);for(let i=0;i<4;i++)for(const z of[-3.5,3.5]){p.at(-10.8+i*7.2,0,z);p.lathe([[3.62,0],[3.62,32]],8,c)}p.at(0,35.2,0);p.box(29.4,6.4,8.6,c);p.at(-9,41.6,0);p.box(9,6.4,7.6,c);p.at(4,3.4,11.5);p.box(12,6.8,9,tin);g.elev=p.geo()}
  {const p=new Part(),b=st('#ffffff',8,{p:1});p.at(0,2.9,0);p.box(10.6,5.8,16,b,1);p.at(0,6.2,7.8);p.box(5.2,1.2,.5,b);p.at(0,5.6,0);p.box(10.4,.2,15.8,st('#5c5852',4));p.at(0,2,8.05);p.poly([[-4.6,-1.4,0],[4.6,-1.4,0],[4.6,.9,0],[-4.6,.9,0]],st('#7a5a38',0,{r:.15,g:.7}));g.store=p.geo()}
  {const p=new Part(),r=st('#a9afae',0,{m:.4});for(let k=0;k<6;k++){const x=k*15.6;p.bar([x,3.55,0],[x+7.8,4.1,0],.13,r,3);p.bar([x+7.8,4.1,0],[x+15.6,3.55,0],.13,r,3);p.bar([x,3.4,0],[x+7.8,2.8,0],.07,r,3);p.bar([x+7.8,2.8,0],[x+15.6,3.4,0],.07,r,3);for(const s of[-1,1])p.bar([x+15.6,3.55,0],[x+15.6,.2,s*1.9],.09,r,3)}p.lathe([[.55,0],[.18,3.6]],4,r);g.pivot=p.geo()}
  {const p=new Part(),b=st('#6f6a63',6),r=st('#6a5a50',0,{r:.4,m:.75}),L=4.02;for(const s of[1,-1]){const q=[[s*2.7,-.2,L],[s*2.7,-.2,-L],[s*1.45,.36,-L],[s*1.45,.36,L]];p.poly(s>0?q:q.reverse(),b)}p.poly([[-1.45,.36,L],[1.45,.36,L],[1.45,.36,-L],[-1.45,.36,-L]],b);for(const s of[-1,1]){p.at(s*.74,.45,0);p.box(.09,.2,L*2,r,1)}g.track=p.geo()}
  {const p=new Part(),b=st('#ffffff',3,{p:1}),f=st('#2a2826',0);p.at(0,3.1,0);p.box(3,2.6,14.4,b);p.at(0,1.3,0);p.box(1.6,1,12,f);for(const z of[-5.9,5.9]){p.at(0,.5,z);p.box(1.8,.9,2.6,f)}g.hopper=p.geo()}
  return g})();

// ===== Trees: real branches with leaf-spray cards nearby, pictures of the same trees (taken at start-up) farther out =====
const Trees=(()=>{
  const KIND=['cottonwood','elm','cedar','bare','bush'],CEL={cottonwood:[1024,0],elm:[1536,0],cedar:[1024,512],bare:[1536,512],bush:[1536,0]},NC=1400,FC=3600,R0=135;
  const TINT={cottonwood:[1.85,1.65,1.5],elm:[2.3,1.95,2.],cedar:[2.3,2.,1.9],bare:[1.5,1.45,1.4],bush:[2.7,2.1,2.2]};
  function build(kind,seed){
    let a=seed;const rn=(lo=0,hi=1)=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return lo+(hi-lo)*((t^t>>>14)>>>0)/4294967296};
    const p=[],n=[],u=[],x=[],ix=[],cards=[],[cx,cy]=CEL[kind],U0=(cx+4)/2048,V0=(cy+4)/1536,US=504/2048,VS=504/1536;
    const rv=k=>V(rn(-k,k),rn(-k,k),rn(-k,k));
    const tube=(P_,r0,r1,sd)=>{const b=p.length/3;let L=rn(0,9);const up=V();P_.forEach((q,i)=>{const d=V().subVectors(P_[Math.min(i+1,P_.length-1)],P_[Math.max(0,i-1)]).normalize();if(!i)up.copy(Math.abs(d.y)>.9?V(1,0,0):V(0,1,0));const s=V().crossVectors(d,up).normalize(),e=V().crossVectors(s,d).normalize();up.copy(e);if(i)L+=q.distanceTo(P_[i-1]);const t=i/(P_.length-1),r=mix(r0,r1,t);
        for(let k=0;k<=sd;k++){const g=k/sd*6.2832,c=Math.cos(g),w=Math.sin(g),nx=s.x*c+e.x*w,ny=s.y*c+e.y*w,nz=s.z*c+e.z*w;p.push(q.x+nx*r,q.y+ny*r,q.z+nz*r);n.push(nx,ny,nz);u.push(k/sd*r0*6.28,L);x.push(0,cl(.35+q.y*.12,.35,1)*(q.y>3?.75:1),0,0)}});
      for(let i=1;i<P_.length;i++)for(let k=0;k<sd;k++){const q=b+(i-1)*(sd+1)+k,w=q+sd+1;ix.push(q,w,q+1,q+1,w,w+1)}};
    // one spray of leaves: two crossed cards; dy moves the card so that its twig base meets the branch
    const spray=(c,d,s,dy)=>cards.push([c,d.clone().normalize(),s,dy]);
    const flush=(C0,rad)=>{for(const[c,d,s,dy]of cards){const sd=V().crossVectors(d,rv(1)).normalize(),f=V().crossVectors(sd,d);for(const side of kind==='bare'?[sd]:[sd,f]){const b=p.length/3,o=c.clone().addScaledVector(d,s*dy),fl=rn()<.5;for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const q=o.clone().addScaledVector(side,i*s/2).addScaledVector(d,j*s/2),nn=V().subVectors(q,C0).divide(rad),l=nn.length();nn.divideScalar(l||1);nn.y+=.25;nn.normalize();p.push(q.x,q.y,q.z);n.push(nn.x,nn.y,nn.z);u.push(U0+US*((fl?-i:i)*.5+.5),V0+VS*(.5-j*.5));x.push(1,cl(.5+.45*l*l+nn.y*.16,.42,1.1),rn(0,6),1)}ix.push(b,b+1,b+2,b,b+2,b+3)}}};
    const grow=(o,d,len,r,lv,q)=>{const m=[6,4,3,2][lv],P_=[o.clone()],dd=d.clone().normalize();for(let i=0;i<m;i++){dd.add(rv(q.bend)).add(V(0,q.up,0)).normalize();P_.push(P_[i].clone().addScaledVector(dd,len/m))}
      tube(P_,r,r*(lv===0?.62:.5),lv===0?8:lv===1?6:lv===2?4:3);const tip=P_[m];
      if(lv>=q.leafAt)for(let k=0,K=q.leaves+rn(-.4,.6)|0;k<K;k++){const t=rn(.35,1)*m,i=Math.min(m-1,t|0),w=P_[i].clone().lerp(P_[i+1],t-i);spray(w,dd.clone().add(rv(.7)),q.size*rn(.75,1.2),q.dy)}
      if(lv<q.levels){const K=q.kids[lv];for(let k=0;k<K;k++){const t=lv===0?rn(q.fork,1)*m:rn(.4,1)*m,i=Math.min(m-1,t|0),w=P_[i].clone().lerp(P_[i+1],t-i),g=k/K*6.2832+rn(-.5,.5),e=V(Math.cos(g),0,Math.sin(g)),y=q.spread[lv];const nd=lv===0?dd.clone().multiplyScalar(1-y).addScaledVector(e,y+rn(-.1,.15)).add(V(0,.25,0)):dd.clone().multiplyScalar(.7).add(rv(1).setLength(y));grow(w,nd,len*q.ratio[lv]*rn(.75,1.15),r*(lv===0?.5:.55),lv+1,q)}
        grow(tip,dd,len*q.ratio[lv]*(lv?.8:.95),r*(lv?.5:.6),lv+1,q)}};
    let W,H_;
    if(kind==='cottonwood'){W=17;H_=17.5;grow(V(),V(.04,1,.03),5.6,.52,0,{bend:.06,up:.05,levels:3,kids:[5,4,3],spread:[.66,.85,.85],ratio:[1.05,.64,.6],leafAt:2,leaves:2,size:2.7,dy:.1,fork:.5});flush(V(0,10.5,0),V(8,7,8))}
    else if(kind==='elm'){W=12.5;H_=11.5;grow(V(),V(-.03,1,.05),3.1,.32,0,{bend:.1,up:.06,levels:3,kids:[6,4,3],spread:[.7,.85,.9],ratio:[1.12,.64,.6],leafAt:2,leaves:2,size:2.1,dy:.1,fork:.4});flush(V(0,6.6,0),V(5.6,4.9,5.6))}
    else if(kind==='cedar'){W=6;H_=8.6;tube([V(),V(.05,2.5,0),V(0,5,.05),V(.03,7.6,0)],.2,.03,6);for(let k=0;k<150;k++){const y=.35+7.4*Math.pow(k/150,.92),r=2.15*Math.pow(1-y/8.5,.72)*(.7+.35*Math.sin(k*1.7))+.1,g=k*2.39996,e=V(Math.cos(g),0,Math.sin(g));spray(V(e.x*r*.5,y,e.z*r*.5),e.clone().add(V(0,.75+.5*y/8,0)),mix(1.95,.95,y/8)*rn(.85,1.15),.32)}flush(V(0,3.4,0),V(2.3,5,2.3))}
    else if(kind==='bare'){W=11.5;H_=11.5;grow(V(),V(.05,1,-.04),3.4,.3,0,{bend:.13,up:.05,levels:3,kids:[5,4,3],spread:[.6,.75,.8],ratio:[1.05,.68,.62],leafAt:2,leaves:1,size:2.6,dy:.42,fork:.5});flush(V(0,6,0),V(5,5,5))}
    else{W=5;H_=3.4;for(let k=0;k<30;k++){const g=k*2.4,r=1.75*Math.sqrt(k/30),e=V(Math.cos(g),0,Math.sin(g));spray(V(e.x*r,.75+.9*(1-r*r/4),e.z*r),V(e.x*.5,1,e.z*.5),rn(1.35,1.9),.05)}flush(V(0,.4,0),V(2.2,2.4,2.2))}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('ax',new T.Float32BufferAttribute(x,4));g.setIndex(ix);return{g,W,H:H_,tris:ix.length/3}}
  const sway=`vec3 swayT(vec3 p,vec3 o,vec4 ax){float h=p.y-o.y,g=gustAt(o.xz);vec2 d=vec2(-.45,-.893);float b=h*h*.0045*g*(1.+.35*sin(uT*1.7+o.x));p.xz+=d*b;p.y-=b*.2;p+=ax.x*vec3(sin(uT*5.3+ax.z+p.x),sin(uT*4.1+ax.z*2.),cos(uT*4.7+ax.z))*.045*(.3+g);return p;}`;
  const LIT=`vec3 treeLight(vec3 P,vec3 N,vec3 v,float sh,float leaf){vec3 n=normalize(N-vec3(v.x,0.,v.z)*.35*leaf);float st=stormShade(P.xz);return lightAt(P,n,sh)+leaf*(uSkyUp*.22+uSunC*vec3(.95,1.,.6)*st*st*(.07+sh*.55*pow(max(dot(v,uSun),0.),3.)));}`;
  const nearM=k=>mat(LANDLIB+sway+`attribute vec4 ax;varying vec3 vP,vN;varying vec2 vU;varying vec4 vA;varying float vR;void main(){mat4 M=modelMatrix*instanceMatrix;vec3 o=M[3].xyz,p=(M*vec4(position,1.)).xyz;p=swayT(p,o,ax);vP=p;vN=normalize(mat3(M)*normal);vU=uv;vA=ax;vR=h1(o.xz);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    LANDLIB+LIT+`uniform sampler2D uPl;uniform vec3 uTr;uniform float uBake,uA2C,uFar;varying vec3 vP,vN;varying vec2 vU;varying vec4 vA;varying float vR;void main(){vec3 e=vP-uEye;float D=length(e.xz);if(uBake<.5&&smoothstep(uFar*.86,uFar,D)>h1(gl_FragCoord.xy))discard;
     vec3 c;float a=1.;if(vA.x>.5){vec4 t=texture2D(uPl,vU);vec2 q=fwidth(vU)*2048.;a=t.a*(1.+max(0.,log2(max(q.x,q.y)))*.3);if(uA2C>.5&&uBake<.5){a=clamp((a-.36)/max(fwidth(a),.1)+.5,0.,1.);if(a<.08)discard;}else if(a<.38)discard;c=t.rgb*uTr*(.86+.28*vR);}
     else{float n=texture2D(uN,vU*vec2(.55,.055)).g,m=texture2D(uN,vU*vec2(.2,.12)).r;n=mix(n,texture2D(uN,vU*vec2(1.7,.21)).r,.45);c=mix(vec3(.045,.036,.028),vec3(.36,.315,.26),smoothstep(.36,.62,n))*(.7+.6*m);}
     c*=vA.y;if(uBake>.5){gl_FragColor=vec4(sqrt(c),1.);return;}
     gl_FragColor=vec4(aerial(c*treeLight(vP,normalize(vN),normalize(e),sunShadow(vP),vA.x),e),a);}`,{side:T.DoubleSide,alphaToCoverage:true},Object.assign({uTr:{value:V(...TINT[k])},uBake:{value:0},uA2C:{value:1},uFar:{value:R0}},LandTex.u,Fields.u));
  const depthM=mat(LANDLIB+sway+`attribute vec4 ax;varying vec2 vU;varying float vA,vZ;void main(){mat4 M=modelMatrix*instanceMatrix;vec3 p=swayT((M*vec4(position,1.)).xyz,M[3].xyz,ax);vU=uv;vA=ax.x;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);vZ=gl_Position.z/gl_Position.w*.5+.5;}`,`#include <packing>
    uniform sampler2D uPl;varying vec2 vU;varying float vA,vZ;void main(){if(vA>.5&&texture2D(uPl,vU).a<.4)discard;gl_FragColor=packDepthToRGBA(vZ);}`,{side:T.DoubleSide},Object.assign({},LandTex.u,Fields.u));
  // far trees: one instanced card per tree that turns toward the camera and picks one of four views
  const imp=new T.WebGLRenderTarget(1024,1280,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter});
  const near=[],items=KIND.map(()=>[]),MD={};
  KIND.forEach((k,i)=>{const b=MD[k]=build(k,977+i*31),m=new T.InstancedMesh(b.g,nearM(k),64);m.count=0;m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);caster(m);m.customDepthMaterial=depthM;scene.add(m);near.push(m)});
  const fg=new T.InstancedBufferGeometry(),fa=new T.InstancedBufferAttribute(new Float32Array(FC*4),4),fb=new T.InstancedBufferAttribute(new Float32Array(FC*2),2);fg.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3));fg.setIndex([0,1,2,0,2,3]);fg.setAttribute('a',fa);fg.setAttribute('b',fb);fg.instanceCount=0;
  const farM=mat(LANDLIB+`uniform vec2 uSz[5];attribute vec4 a;attribute vec2 b;varying vec3 vP;varying vec2 vU,vQ;varying vec2 vI;void main(){vec3 o=vec3(a.x,hgt(a.xz)-.15,a.z);vec2 d=uEye.xz-o.xz;float D=length(d);d/=max(D,.01);vec2 z=uSz[int(b.x+.5)]*a.y;vec2 s=vec2(d.y,-d.x);vec3 p=o+vec3(s.x,0.,s.y)*position.x*z.x+vec3(0.,position.y*z.y,0.);float g=gustAt(o.xz);p.xz+=vec2(.8,.5)*position.y*position.y*z.y*.03*g;
     float az=mod(floor((atan(d.x,d.y)-a.w)/1.5708+.5)+8.,4.);vU=vec2((az+position.x+.5)/4.,(b.x+position.y)/5.);vQ=position.xy;vP=p;vI=vec2(b.y,D);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    LANDLIB+LIT+`uniform sampler2D uIm;uniform float uA2C,uFar;varying vec3 vP;varying vec2 vU,vQ,vI;void main(){if(smoothstep(uFar*.86,uFar,vI.y)<=h1(gl_FragCoord.xy))discard;vec4 t=texture2D(uIm,vU);vec2 q=fwidth(vU)*vec2(1024.,1280.);float a=t.a*(1.+max(0.,log2(max(q.x,q.y)))*.35);if(uA2C>.5){a=clamp((a-.4)/max(fwidth(a),.12)+.5,0.,1.);if(a<.08)discard;}else if(a<.4)discard;
     vec3 e=vP-uEye,v=normalize(e),s=normalize(vec3(-v.z,0.,v.x));vec3 N=normalize(s*vQ.x*1.9+vec3(0.,(vQ.y-.45)*1.7,0.)-vec3(v.x,0.,v.z)*.75);vec3 c=t.rgb*t.rgb*(.84+.32*vI.x);gl_FragColor=vec4(aerial(c*treeLight(vP,N,v,mix(.75,1.,vQ.y),.9),e),a);}`,{side:T.DoubleSide,alphaToCoverage:true},Object.assign({uIm:{value:imp.texture},uSz:{value:KIND.map(k=>new T.Vector2(MD[k].W,MD[k].H))},uA2C:{value:1},uFar:{value:R0}},LandTex.u,Fields.u));
  const far=new T.Mesh(fg,farM);far.frustumCulled=false;scene.add(far);
  function snap(){const out=imp;{const imp=new T.WebGLRenderTarget(1024,1280,{samples:4});const sc=new T.Scene(),c=new T.OrthographicCamera(-1,1,1,-1,1,200),cc=R.getClearColor(C(0)).clone(),ca=R.getClearAlpha(),ey=U.uEye.value.clone();R.setRenderTarget(imp);R.setClearColor(C(0).setRGB(.27,.3,.17),0);R.clear();
    KIND.forEach((k,i)=>{const b=MD[k],m=nearM(k);m.alphaToCoverage=false;m.uniforms.uBake.value=1;const o=new T.InstancedMesh(b.g,m,1);o.setMatrixAt(0,new T.Matrix4());o.frustumCulled=false;sc.add(o);c.left=-b.W/2;c.right=b.W/2;c.top=b.H;c.bottom=0;c.updateProjectionMatrix();
      for(let v=0;v<4;v++){const a=v*Math.PI/2;c.position.set(Math.sin(a)*60,0,Math.cos(a)*60);c.lookAt(0,0,0);c.updateMatrixWorld();imp.viewport.set(v*256+3,i*256+2,250,252);imp.scissor.copy(imp.viewport);imp.scissorTest=true;R.setRenderTarget(imp);R.render(sc,c)}sc.remove(o);m.dispose()});
    imp.scissorTest=false;imp.viewport.set(0,0,1024,1280);R.setRenderTarget(null);R.setClearColor(cc,ca);U.uEye.value.copy(ey);
    // smooth edges are needed once, so the big working copy is thrown away after it is shrunk into the kept one
    const cm=new T.ShaderMaterial({uniforms:{t:{value:imp.texture}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D t;varying vec2 v;void main(){gl_FragColor=texture2D(t,v);}',depthTest:false,depthWrite:false,blending:T.NoBlending}),qs=new T.Scene(),qm=new T.Mesh(new T.PlaneGeometry(2,2),cm);qm.frustumCulled=false;qs.add(qm);R.setRenderTarget(out);R.render(qs,new T.OrthographicCamera(-1,1,1,-1,0,1));R.setRenderTarget(null);qm.geometry.dispose();cm.dispose();imp.dispose()}}
  LandTex.ready.push(snap);
  const q3=n=>{const a=n>0;for(const m of[...near.map(o=>o.material),farM]){m.alphaToCoverage=a;m.uniforms.uA2C.value=a?1:0;m.uniforms.uFar.value=[60,100,R0][n]}};q3(Q.tier);Q.on.push(n=>{q3(n);api.dirty=true});
  const api={snap,KIND,MD,L:Object.fromEntries(KIND.map((k,i)=>[k,items[i]])),dirty:true,clear(){for(const l of items)l.length=0},
    add(k,x,z,ry,s){items[KIND.indexOf(k)].push({x,z,ry,s})},
    lod(px,pz){let RR=[60,100,R0][Q.tier]+32;
      // among many trees (a town, a creek) the detailed ones end closer by, so that the cost stays even
      const ds=[];for(const l of items)for(const o of l){const D=Math.hypot(o.x-px,o.z-pz);if(D<RR)ds.push(D)}if(ds.length>20){ds.sort((a,b)=>a-b);RR=Math.max(72,ds[20])}for(const m of[...near.map(o=>o.material),farM])m.uniforms.uFar.value=RR-32;let f=0;items.forEach((l,i)=>{const m=near[i];let n=0;for(const o of l){const D=Math.hypot(o.x-px,o.z-pz);if(D<RR&&n<64){_m.makeRotationY(o.ry);_m.scale(_s.set(o.s,o.s,o.s));_m.setPosition(o.x,hgt(o.x,o.z)-.12,o.z);m.setMatrixAt(n++,_m)}if(D>RR*.5&&f<FC){fa.setXYZW(f,o.x,o.s,o.z,o.ry);fb.setXY(f++,i,HS(o.x|0,o.z|0,5))}}m.count=n;m.instanceMatrix.needsUpdate=true});fg.instanceCount=f;fa.needsUpdate=fb.needsUpdate=true}};
  return api})();

// ===== Instances: every kind has a detailed copy near the camera (it throws shadows) and a light one far away =====
// kind: [detail radius, how many near, how many far, visible radius]
const PROP={barn:[240,10,80],silo:[220,10,60],bin:[220,18,120],house:[200,10,130],pump:[170,10,80],fan:[170,10,80],bale:[110,60,460],pole:[170,40,240],trafo:[260,30,0,260],tower:[1e9,30,0],rotor:[1e9,30,0],cow:[120,50,160],cow2:[120,50,160],water:[320,6,14],post:[190,160,0,190],mail:[160,12,0,160],fpost:[150,700,0,150],tpost:[150,700,0,150],tank:[200,12,0,200],spost:[260,40,0,260],lamp:[420,40,0,420],shop:[260,5,16],
  elev:[420,2,6],store:[200,12,60],church:[320,2,6],track:[90,26,150,440],xing:[260,12,0,260],hopper:[170,6,24],pivot:[240,6,40,1100],bridge:[260,14,0,260]};
const inst={};for(const k in PROP){const[r,a,b,far]=PROP[k],mk=(g0,n,cast)=>{const g=new T.BufferGeometry();for(const q in g0.attributes)g.setAttribute(q,g0.attributes[q]);g.setIndex(g0.index);const tn=new T.InstancedBufferAttribute(new Float32Array(n*4),4);tn.setUsage(T.DynamicDrawUsage);g.setAttribute('tn',tn);const m=new T.InstancedMesh(g,Kit.mat,n);m.count=0;m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.receiveShadow=true;m.castShadow=cast;scene.add(m);return{m,tn,n}};
  inst[k]={r,vis:far||1e9,items:[],near:mk(GEO[k],a,k!=='tpost'&&k!=='track'&&k!=='pivot'),far:b?mk(GEO_FAR[k]||GEO[k],b,false):null}}

// printed faces: road signs, fuel stop lettering (one canvas, no real brands)
const Faces=(()=>{const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');const rr=(X,Y,w,h,r)=>{x.beginPath();x.roundRect(X,Y,w,h,r)},tx=(t,X,Y,s,col,w='800')=>{x.fillStyle=col;x.font=`${w} ${s}px "Arial Narrow",Arial,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(t,X,Y)};
  const dia=(X,f)=>{x.save();x.translate(X+62,448);x.save();x.rotate(Math.PI/4);rr(-42,-42,84,84,7);x.fillStyle='#e8b019';x.fill();rr(-38,-38,76,76,5);x.lineWidth=2.5;x.strokeStyle='#15171a';x.stroke();x.restore();x.fillStyle='#15171a';f();x.restore()};
  // speed limit 0,0 200x256
  rr(6,6,188,244,16);x.fillStyle='#f3f2ea';x.fill();rr(14,14,172,228,11);x.lineWidth=5;x.strokeStyle='#15171a';x.stroke();tx('SPEED',100,52,46,'#15171a');tx('LIMIT',100,96,46,'#15171a');tx('70',100,176,112,'#15171a');
  // stop 200,0 256
  x.beginPath();for(let k=0;k<8;k++){const a=(k+.5)*Math.PI/4;x.lineTo(328+Math.cos(a)*130,128+Math.sin(a)*130)}x.closePath();x.fillStyle='#f3f2ea';x.fill();x.beginPath();for(let k=0;k<8;k++){const a=(k+.5)*Math.PI/4;x.lineTo(328+Math.cos(a)*121,128+Math.sin(a)*121)}x.closePath();x.fillStyle='#a81c1c';x.fill();tx('STOP',328,132,88,'#f3f2ea');
  // yellow diamond with a crossroad 456,0 256
  x.save();x.translate(584,128);x.rotate(Math.PI/4);rr(-88,-88,176,176,14);x.fillStyle='#e8b019';x.fill();rr(-80,-80,160,160,10);x.lineWidth=5;x.strokeStyle='#15171a';x.stroke();x.restore();x.fillStyle='#15171a';x.fillRect(574,58,20,140);x.fillRect(520,112,128,20);
  // county road marker 712,0 200
  rr(716,8,190,190,20);x.fillStyle='#1d3f78';x.fill();rr(723,15,176,176,15);x.lineWidth=5;x.strokeStyle='#ecc84a';x.stroke();tx('COUNTY',811,52,34,'#ecc84a');tx('14',811,120,94,'#ecc84a');
  // fuel stop fascia 0,256 768x128
  x.fillStyle='#1f5d63';x.fillRect(0,256,768,128);tx('FUEL  ·  ICE  ·  PIE',384,322,82,'#f4ead0');
  // price cabinet 768,200 256x300
  x.fillStyle='#16363a';x.fillRect(768,204,256,304);x.fillStyle='#f4ead0';x.fillRect(780,216,232,70);tx('FUEL',896,253,62,'#1f5d63');for(const[i,t,p]of[[0,'REG','2.99'],[1,'DSL','3.49']]){tx(t,826,340+i*96,40,'#f4ead0');x.fillStyle='#0a0c0c';x.fillRect(870,302+i*96,140,76);tx(p,940,342+i*96,58,'#ffb03a')}
  // highway shield, plain square 0,390 120
  rr(4,394,112,112,12);x.fillStyle='#f3f2ea';x.fill();rr(9,399,102,102,9);x.lineWidth=4;x.strokeStyle='#15171a';x.stroke();tx('HWY',60,422,28,'#15171a');tx('47',60,466,58,'#15171a');
  // railway crossing: crossed boards 128,386; round warning 256,386; road ends at a T 384,386; dead end 512,386 (each 124 wide)
  x.save();x.translate(190,448);for(const a of[-.72,.72]){x.save();x.rotate(a);x.fillStyle='#f3f2ea';x.fillRect(-61,-11,122,22);x.strokeStyle='#15171a';x.lineWidth=1.5;x.strokeRect(-59,-9,118,18);x.fillStyle='#15171a';x.font='800 15px "Arial Narrow",Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(a<0?'RAIL':'ROAD',-34,1);x.fillText('CROSS',34,1);x.restore()}x.restore();
  x.beginPath();x.arc(318,448,58,0,7);x.fillStyle='#e8b019';x.fill();x.lineWidth=3;x.strokeStyle='#15171a';x.stroke();x.save();x.translate(318,448);x.lineWidth=9;x.beginPath();x.moveTo(-40,-40);x.lineTo(40,40);x.moveTo(40,-40);x.lineTo(-40,40);x.stroke();x.restore();tx('R',281,450,34,'#15171a');tx('R',355,450,34,'#15171a');
  dia(384,()=>{x.fillRect(-28,-14,56,11);x.fillRect(-5.5,-6,11,36)});dia(512,()=>{x.font='800 21px "Arial Narrow",Arial,sans-serif';x.textAlign='center';x.fillText('DEAD',0,-6);x.fillText('END',0,16)});
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;
  const R_={speed:[0,0,200,256,1.1,1.41],stop:[200,0,256,256,1.1,1.1],cross:[456,0,256,256,1.35,1.35],county:[712,0,200,204,.9,.9],hwy:[0,390,120,120,.85,.85],fascia:[0,256,768,128,9,1.5],price:[768,204,256,304,2.7,3.2],buck:[128,386,124,124,1.5,1.5],rail:[256,386,124,124,1,1],tee:[384,386,124,124,1.3,1.3],dead:[512,386,124,124,1.3,1.3]},N=320;
  // signs with names from the map are drawn into a second picture as they come near: road-name blades, number shields, boards, tank lettering
  const c2=document.createElement('canvas');c2.width=c2.height=1024;const y=c2.getContext('2d'),t2=new T.CanvasTexture(c2);t2.colorSpace=T.SRGBColorSpace;t2.anisotropy=8;
  const POOL={blade:[0,0,256,32,4,8,2.5,.31],shield:[0,256,128,128,8,2,.95,.95],board:[0,512,512,128,2,2,3.4,.85],small:[0,768,256,64,4,2,2,.5],label:[0,896,512,64,2,2,8,1]},slots=new Map(),busy={};for(const k in POOL)busy[k]=new Array(POOL[k][4]*POOL[k][5]).fill(null);let dirty=false,turn=0;
  const fit=(s,w,px,X,Y,col)=>{y.fillStyle=col;y.textAlign='center';y.textBaseline='middle';do y.font=`800 ${px}px "Arial Narrow",Arial,sans-serif`;while(y.measureText(s).width>w&&--px>8);y.fillText(s,X,Y)};
  function made(pool,key,draw){const P_=POOL[pool],id=pool+key;let o=slots.get(id);if(!o){const l=busy[pool];let n=l.indexOf(null);if(n<0)n=l.findIndex(q=>slots.get(q).turn<turn);if(n<0)return null;if(l[n])slots.delete(l[n]);l[n]=id;const X=P_[0]+n%P_[4]*P_[2],Y=P_[1]+(n/P_[4]|0)*P_[3];y.save();y.clearRect(X,Y,P_[2],P_[3]);y.translate(X,Y);draw(P_[2],P_[3]);y.restore();o={u:1+X/1024,v:1-(Y+P_[3])/1024,w:P_[2]/1024,h:P_[3]/1024,m:[P_[6],P_[7]]};slots.set(id,o);dirty=true}o.turn=turn;return o}
  const plate=(w,h,r,bg,bd,lw)=>{y.beginPath();y.roundRect(1,1,w-2,h-2,r);y.fillStyle=bg;y.fill();y.beginPath();y.roundRect(1+lw,1+lw,w-2-lw*2,h-2-lw*2,r*.7);y.lineWidth=lw;y.strokeStyle=bd;y.stroke()};
  const names={
    blade:s=>made('blade',s,(w,h)=>{plate(w,h,5,'#0d5a3c','#e9ece4',1.6);fit(s,w-18,23,w/2,h/2+1.5,'#f3f5ee')}),
    small:s=>made('small',s,(w,h)=>{plate(w,h,8,'#0d5a3c','#e9ece4',2.4);fit(s,w-26,34,w/2,h/2+2,'#f3f5ee')}),
    board:(a,b)=>made('board',a,(w,h)=>{plate(w,h,14,'#0d5a3c','#e9ece4',4);fit(a,w-50,b?60:74,w/2,b?46:h/2+3,'#f3f5ee');if(b)fit(b,w-50,38,w/2,97,'#f3f5ee')}),
    label:s=>made('label',s,(w,h)=>{fit(s.toUpperCase(),w-10,56,w/2,h/2+3,'#2a3438')}),
    // number shields of our own: a shield for a national route, a disc for a state route, a barn shape for a county road
    shield:(n,k)=>made('shield',k+n,(w,h)=>{y.beginPath();y.roundRect(2,2,w-4,h-4,12);y.fillStyle='#14171a';y.fill();y.fillStyle='#f3f2ea';y.beginPath();
      if(k==='us'){y.moveTo(64,12);y.quadraticCurveTo(82,24,104,18);y.quadraticCurveTo(121,46,110,76);y.quadraticCurveTo(98,102,64,117);y.quadraticCurveTo(30,102,18,76);y.quadraticCurveTo(7,46,24,18);y.quadraticCurveTo(46,24,64,12);y.fill();y.fillStyle='#14171a';y.fillRect(20,37,88,3)}
      else if(k==='co'){y.moveTo(64,10);y.lineTo(114,48);y.lineTo(104,116);y.lineTo(24,116);y.lineTo(14,48);y.closePath();y.fill()}else{y.arc(64,64,54,0,7);y.fill()}
      fit(n,k==='us'?80:k==='co'?72:88,n.length>2?54:66,64,k==='us'?72:k==='co'?76:67,'#14171a')})};
  const g=new T.InstancedBufferGeometry(),a=new T.InstancedBufferAttribute(new Float32Array(N*4),4),b=new T.InstancedBufferAttribute(new Float32Array(N*4),4),s=new T.InstancedBufferAttribute(new Float32Array(N*3),3);g.setAttribute('position',new T.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('a',a);g.setAttribute('b',b);g.setAttribute('s',s);g.instanceCount=0;
  const m=new T.Mesh(g,mat(`attribute vec4 a,b;attribute vec3 s;varying vec2 vU;varying vec3 vP,vN;varying float vG;void main(){vec3 n=vec3(sin(a.w),0.,cos(a.w));vec3 p=a.xyz+vec3(n.z,0.,-n.x)*position.x*s.x+vec3(0.,position.y*s.y,0.);vU=b.xy+vec2(position.x+.5,position.y+.5)*b.zw;vP=p;vN=n;vG=s.z;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    `uniform sampler2D uF,uF2;varying vec2 vU;varying vec3 vP,vN;varying float vG;void main(){vec4 t=vU.x>=1.?texture2D(uF2,vU-vec2(1.,0.)):texture2D(uF,vU);if(t.a<.5)discard;vec3 e=vP-uEye;bool f=dot(e,vN)<0.;vec3 n=f?vN:-vN,c=f?t.rgb*.85:vec3(.3,.31,.31);c*=.86+.2*texture2D(uN,vP.xy*.6).r;vec3 l=c*lightAt(vP,n,sunShadow(vP+n*.1));if(f)l+=c*beam(vP)*(vG>.5?0.:4.)+c*vG*(.12+uNight*2.2);gl_FragColor=vec4(aerial(l,e),1.);}`,{side:T.DoubleSide},{uF:{value:t},uF2:{value:t2}}));m.frustumCulled=false;scene.add(m);
  let n=0;return{...names,clear(){n=0;turn++},put(k,x,y,z,ry,glow=0,sc=1){if(n>=N||!k)return;a.setXYZW(n,x,y,z,ry);if(k.u!==undefined){b.setXYZW(n,k.u,k.v,k.w,k.h);s.setXYZ(n++,k.m[0]*sc,k.m[1]*sc,glow);return}const r=R_[k];b.setXYZW(n,r[0]/1024,1-(r[1]+r[3])/512,r[2]/1024,r[3]/512);s.setXYZ(n++,r[4]*sc,r[5]*sc,glow)},done(){if(dirty){dirty=false;t2.needsUpdate=true}g.instanceCount=n;a.needsUpdate=b.needsUpdate=s.needsUpdate=true}}})();

// power lines and fence wire: thin lines that fade out instead of flickering when they get narrower than a pixel
const wires=new T.LineSegments(new T.BufferGeometry(),mat(`attribute float w;varying vec3 vP;varying float vA;void main(){vP=position;float D=length(position-uEye);vA=clamp(w*900./D,0.,1.)*(1.-smoothstep(700.,1000.,D));gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,`varying vec3 vP;varying float vA;void main(){vec3 c=vec3(.05)*lightAt(vP,vec3(0.,1.,0.),1.);gl_FragColor=vec4(aerial(c,vP-uEye),vA);}`,{transparent:true,depthWrite:false}));wires.frustumCulled=false;scene.add(fx(wires));
const WN=9000,WP=new Float32Array(WN*6),WW=new Float32Array(WN*2);wires.geometry.setAttribute('position',new T.BufferAttribute(WP,3).setUsage(T.DynamicDrawUsage));wires.geometry.setAttribute('w',new T.BufferAttribute(WW,1).setUsage(T.DynamicDrawUsage));
const padMat=mat(`varying vec2 vQ;varying vec3 vP;void main(){vQ=position.xz;vec4 w=instanceMatrix*vec4(position,1.);w.y=hgt(w.xz)+.06;vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,`varying vec2 vQ;varying vec3 vP;void main(){float r=length(vQ),a=atan(vQ.y,vQ.x),aa=fwidth(r)+.02;float ring=smoothstep(aa,-aa,abs(r-7.6)-.34),dash=smoothstep(.0,.08,abs(fract(a/6.2832*12.+uT*.06)-.5)-.18);float in_=smoothstep(aa,-aa,abs(r-6.7)-.07);float w=.75+.35*texture2D(uN,vP.xz*.3).g;
  vec3 c=vec3(1.,.62,.02)*(.62+.22*sin(uT*2.4))*w;gl_FragColor=vec4(aerial(c,vP-uEye),max(ring*dash,in_*.8)*.9);}`,{transparent:true,depthWrite:false,side:T.DoubleSide});
const pads=new T.InstancedMesh(new T.RingGeometry(6.2,8.2,64,3).rotateX(-Math.PI/2),padMat,16);pads.frustumCulled=false;pads.renderOrder=1;scene.add(fx(pads));

let solids=[],marks=[],shops=[],spin=[],built={x:1e9,z:1e9},soft=[],lodAt={x:1e9,z:1e9};
const gone=new Set();
const TN=h=>{const c=C(h);return[c.r,c.g,c.b]},PAINT={barn:['#7a2a20','#86352a','#6d2a22','#8d877b','#c4beb0','#5d4238'].map(TN),house:['#dedacf','#dedacf','#d6caa8','#a9b7bd','#aab29c'].map(TN),cow:['#1b1816','#211b18','#5a2c1a','#6b3820','#1d1a18','#8a5630'].map(TN),mail:['#2a2c2e','#c9c8c0','#7f8686'].map(TN),vane:['#75352a','#2d5560','#b9b4a6'].map(TN),tank:['#c9d3d4','#d8d2c0','#9db4bb'].map(TN),brick:['#8a4b38','#9a6a4c','#6f3f34','#a5876a','#77685c'].map(TN),hop:['#b9b4a8','#8a8f90','#7d4a35'].map(TN)};
function put(k,x,z,ry=0,s=1,y=0,tn=null,lay=0){const o={x,y:hgt(x,z)+y,z,ry,s,tn,rd:HS(Math.round(x*3),Math.round(z*3),9),lay,m:null,i:0};inst[k].items.push(o);return o}
const _E=new T.Euler(0,0,0,'YXZ');
function setOne(o,m,i){_E.set(o.lay,o.ry,o.roll||0);_m.compose(_v.set(o.x,o.y,o.z),_q.setFromEuler(_E),_s.set(o.s,o.s,o.s));m.setMatrixAt(i,_m)}
function lodProps(px,pz){lodAt={x:px,z:pz};const kq=[.55,.8,1][Q.tier];Trees.lod(px,pz);
  for(const k in inst){const I=inst[k],r=I.r<1e8?I.r*kq:I.r,V_=I.vis<1e8?I.vis*kq:I.vis;let a=0,b=0;for(const o of I.items){const D=Math.hypot(o.x-px,o.z-pz);if(D>V_)continue;let q,i;if(D<r&&a<I.near.n){q=I.near;i=a++}else if(I.far&&b<I.far.n){q=I.far;i=b++}else{o.m=null;continue}
      o.m=q.m;o.i=i;setOne(o,q.m,i);const t=o.tn||[1,1,1];q.tn.setXYZW(i,t[0],t[1],t[2],o.rd)}
    I.near.m.count=a;I.near.m.instanceMatrix.needsUpdate=I.near.tn.needsUpdate=true;if(I.far){I.far.m.count=b;I.far.m.instanceMatrix.needsUpdate=I.far.tn.needsUpdate=true}}}
Q.on.push(()=>{if(built.x<1e8)lodProps(lodAt.x,lodAt.z)});

// Ahead of a storm the wind near the ground comes from the south-southeast: turbines and windmills face it, grass and trees lean away from it.
const WIND=.467;
function populate(px,pz){
  Fields.update(px,pz);built={x:px,z:pz};solids=[];marks=[];shops=[];spin=[];soft=[];for(const k in inst)inst[k].items.length=0;Trees.clear();Faces.clear();pads.count=0;
  const day=G.day|0,ci=Math.floor(px/S),cj=Math.floor(pz/S),cells=[];let wn=0;
  for(let a=-6;a<=6;a++)for(let b=-6;b<=6;b++)cells.push([ci+a,cj+b,a*a+b*b]);cells.sort((a,b)=>a[2]-b[2]);
  const sol=(x,z,r,t,id)=>solids.push({x,z,r,t,id}), mk=(x,z,h,t)=>marks.push({x,z,h,t}),seg=(a,b,t)=>{if(wn>=WN)return;const o=wn*6;WP[o]=a[0];WP[o+1]=a[1];WP[o+2]=a[2];WP[o+3]=b[0];WP[o+4]=b[1];WP[o+5]=b[2];WW[wn*2]=WW[wn*2+1]=t;wn++};
  const MIX=[['cottonwood','elm','elm','cedar','bare'],['elm','cedar','cedar','bare','elm'],['cottonwood','cedar','cedar','elm','bare'],['elm','elm','cedar','cottonwood','bare'],['cottonwood','cedar','bare','cottonwood','elm'],['elm','cottonwood','elm','elm','bare'],['cottonwood','elm','cottonwood','cedar','bare'],['elm','elm','cottonwood','elm','bare']][day];
  const tree=(x,z,ry,s,kd)=>Trees.add(kd,x,z,ry,(day===1&&kd==='elm'?.62:day===1||day===4?.8:1)*s);
  const knock=(o,wr)=>{const id='k'+Math.round(o.x*2)+'_'+Math.round(o.z*2);if(gone.has(id))o.lay=1.5;soft.push({o,id,x:o.x,z:o.z})};
  const sign=(kd,x,z,ry)=>{if(!kd)return;const y=hgt(x,z),id='s'+Math.round(x)+'_'+Math.round(z);if(gone.has(id))return;const o=put('spost',x,z,ry);const n=[Math.sin(ry),Math.cos(ry)];Faces.put(kd,x+n[0]*.06,y+(kd.u!==undefined?2.45:2.3),z+n[1]*.06,ry);return o};
  const near_=(x,z,r)=>Roads.gap(x,z)<r,cn=Roads.exit,hwOf=Roads.wid;
  // free of water, rails, roads and town blocks
  const clear_=(x,z,r)=>{if(near_(x,z,r))return false;const i=Math.round(z/S),j=Math.round(x/S);if(Roads.cls('x',i,x)&&Math.abs(z-rz(i,x))<12.5||Roads.cls('z',j,z)&&Math.abs(x-rx(j,z))<12.5)return false;const t=Roads.townAt(x,z);return!(t&&x<t.x+Roads.TW+8&&z<t.z+Roads.TH+45)};
  for(const[cx,cz,d]of cells){const h=n=>HS(cx,cz,n),ty=Fields.type(cx,cz),sp=(u,v)=>Fields.spot(cx,cz,u,v);
    if(ty===1){ // farmstead beside the road
      const z=(cz+.3+.4*h(2))*S,x=rx(cx,z)+44+h(3)*12,bp=PAINT.barn[h(14)*6|0],hp=PAINT.house[h(15)*5|0];
      put('barn',x+16,z,0,1,0,bp);for(let q=-8;q<=8;q+=8)sol(x+16,z+q,8.5,'barn');mk(x+16,z,12,'barn');
      const ns=h(4)<.5?1:3;for(let q=0;q<ns;q++){put(ns>1?'bin':'silo',x+33,z-9+q*8.6,0);sol(x+33,z-9+q*8.6,4,'silo')}mk(x+33,z,15,'silo');
      put('house',x+4,z+32,-Math.PI/2,1,0,hp);sol(x+4,z+32,6.5,'house');put('tank',x+13,z+41,.4);put('lamp',x+28.5,z+17,0);
      put('pump',x+30,z+27,Math.PI+WIND,1,0,PAINT.vane[h(16)*3|0]);sol(x+30,z+27,1.6,'pump');mk(x+30,z+27,12,'windmill');spin.push({o:put('fan',x+30,z+27,Math.PI+WIND,1,11.2),r:h(5)*6,w:2.6,f:.6});
      {const mz=z+22,mx=rx(cx,mz)+hw(cx,'z',mz)+2.6;if(d<9)knock(put('mail',mx,mz,Math.PI/2,1,0,PAINT.mail[h(17)*3|0]))}
      for(let q=0;q<6;q++){const X=x+h(20+q)*46-4,Z=z+46+h(30+q)*22;if(near_(X,Z,6))continue;tree(X,Z,h(q)*6,.75+h(q+9)*.45,MIX[(h(q+40)*4)|0]);sol(X,Z,1,'tree')}
      for(let q=0;q<9;q++)tree(x-6+q*5.6,z-24+h(q+50)*2,q,.7+h(q+60)*.4,q%3?'cedar':'elm'); // windbreak behind the yard
      for(let q=0;q<9;q++)if(d<9)sol(x-6+q*5.6,z-24,1,'tree');
    }else if(ty===2){for(let q=0;q<13;q++){const id=cx+'_'+cz+'_'+q;if(gone.has(id))continue;const[X,Z]=sp(.24+.52*h(40+q),.24+.52*h(60+q));if(near_(X,Z,9))continue;put('bale',X,Z,h(q)*6);if(d<8)sol(X,Z,1.6,'bale',id)}}
    else if(ty===3){const[X,Z]=Fields.spot(cx,cz,.5+.2*(h(6)-.5),.5+.2*(h(7)-.5));put('tower',X,Z,WIND);sol(X,Z,2.6,'tower');mk(X,Z,90,'wind turbine');spin.push({o:put('rotor',X,Z,Math.PI+WIND,1,73),r:h(8)*6,w:1.3,f:5.9+1.1})}
    else if(ty===4&&d<14){const[X0,Z0]=sp(.3+.4*h(9),.3+.4*h(10)),herd=h(18)*3|0;for(let q=0;q<11;q++){const X=X0+(h(q+11)-.5)*60,Z=Z0+(h(q+31)-.5)*60;if(!near_(X,Z,4))put(h(q+71)<.62?'cow2':'cow',X,Z,h(q+51)*6,.92+h(q+91)*.16,0,PAINT.cow[(herd*2+(h(q+81)<.75?0:1))%6])}}
    else if(ty===6)town(cx,cz,d);
    else if(ty===7&&d<30){for(let q=0;q<(d>12?34:62);q++){const[X,Z]=sp(.1+.8*HS(q,cx*7+cz,41),.1+.8*HS(q,cz*7+cx,42));if(near_(X,Z,7))continue;tree(X,Z,q*1.3,.6+HS(q,cx+cz,43)*.55,HS(q,cx-cz,44)<.3?'cedar':MIX[HS(q,cz,45)*5|0]);if(d<3)sol(X,Z,1,'tree');if(q%3===0&&d<8)Trees.add('bush',X+4,Z+3,q,.8)}}
    if(ty!==6&&h(12)<.5)for(let q=0;q<7;q++){const X=(cx+.2+.6*h(70+q))*S,Z=rz(cz,X)+24+h(80+q)*9;if(near_(X,Z,7))continue;tree(X,Z,q,.75+h(q+90)*.6,MIX[(h(q+41)*5)|0]);if(d<9)sol(X,Z,1,'tree');if(h(q+42)<.6)Trees.add('bush',X+3+h(q)*4,Z+h(q+43)*4-2,q,.7+h(q+44)*.7)}
    const pv=ty!==6&&Fields.pivot(cx,cz);
    // centre pivots: the arm stands somewhere on its round
    if(pv&&d<9)for(let q=0;q<4;q++){if(HS(cx*2+(q&1),cz*2+(q>>1),212)>=.85)continue;const X=(cx+.25+.5*(q&1))*S,Z=(cz+.25+.5*(q>>1))*S,a=HS(cx*2+(q&1),cz*2+(q>>1),213)*6.28;put('pivot',X,Z,a);if(d<3)for(let k=1;k<7;k++)sol(X+Math.cos(a)*k*15.6,Z-Math.sin(a)*k*15.6,1.1,'pivot')}
    // shelterbelt along the line between two fields
    const m=h(201);if((ty<6||ty>7)&&!pv&&h(13)<(day===3?.42:.28)){const ew=m<.35||m>=.7&&h(21)<.5,n=30+h(22)*24|0,st=.14+.2*h(23);for(let q=0;q<n;q+=d>14?2:1){const s=st+q*.0155+HS(q,cx,33)*.006;if(s>.88)break;const[A,B]=ew?sp(s,.5):sp(.5,s);for(let r=0;r<(d>5?1:2);r++){if(HS(q,r+cz,34)<.16)continue;const o=(r-.5)*6+HS(q,r,35)*1.5,X=A+(ew?0:o),Z=B+(ew?o:0);if(near_(X,Z,7))continue;tree(X,Z,q*1.7+r,.7+HS(q,r+cx,36)*.5,r||d>5&&HS(q,cx,38)<.4?'cedar':MIX[HS(q,cz,37)*3|0]);if(d<3)sol(X,Z,1,'tree')}}}
    if(Roads.station(cz,cx)){const o=cross(cz,cx),x=o.x+27,z=o.z+26;put('shop',x,z,0);sol(x-3,z+14,5.2,'house');sol(x+3,z+14,5.2,'house');shops.push({x,z,i:cz,j:cx});if(d<9){const y=hgt(x,z);Faces.put('fascia',x,y+5.76,z-4.58,Math.PI,.35,.36);Faces.put('fascia',x,y+4.36,z+10.17,Math.PI,.35,.4);Faces.put('price',x+13.4,y+5,z-13.27,Math.PI,.35);Faces.put('price',x+13.4,y+5,z-12.73,0,.35)}if(pads.count<16){_m.makeTranslation(x,hgt(x,z)+.3,z);pads.setMatrixAt(pads.count++,_m)}}
    if(d<9)signs(cx,cz,d);
    // wire fence between pasture and road
    if(d<=2&&ty!==6){const farm=ty===1,fz=(cz+.3+.4*h(2))*S+18,shop_=Roads.station(cz,cx),side=(ax,far_)=>{const k=ax?cx+far_:cz+far_,A=ax?'z':'x';let pv=null;
        for(let q=0;q<76;q++){if(q%38===0){const e=q>0?1:0,K=Fields.kind(cx,cz,ax?far_:e,ax?e:far_);pv=null;if(K!==4&&K!==6){q+=37;continue}}
          const t0=((ax?cz:cx)+(q+.5)/76)*S,c=Roads.cls(A,k,t0);if(!c&&far_){pv=null;continue} // where there is no road one fence does for both fields
          const off=c?(hw(k,A,t0)+10.4)*(far_?-1:1):0,X=ax?rx(k,t0)+off:t0,Z=ax?t0:rz(k,t0)+off;
          // stop at the other roads and at water, leave gaps for drives, yards and fuel stops
          const dr=(B,n,t,v)=>Roads.cls(B,n,t)?Math.abs(v-(ax?rz(n,t):rx(n,t)))-hw(n,B,t):99,o1=ax?Math.min(dr('x',cz,X,Z),dr('x',cz+1,X,Z)):Math.min(dr('z',cx,Z,X),dr('z',cx+1,Z,X));
          if(o1<9.2||near_(X,Z,5)||farm&&!far_&&ax&&Math.abs(Z-fz)<9||shop_&&!far_&&t0-(ax?cz:cx)*S<64){pv=null;continue}
          const id='k'+Math.round(X*2)+'_'+Math.round(Z*2),dn=gone.has(id),o=put(q%5?'tpost':'fpost',X,Z,q,1,0,null,dn?1.5:0);soft.push({o,id,x:X,z:Z});if(pv&&!dn&&!pv[3])for(const e of[.42,.75,1.08,1.3])seg([pv[0],pv[1]+e,pv[2]],[X,o.y+e,Z],.006);pv=[X,o.y,Z,dn]}};
      side(0,0);side(0,1);side(1,0);side(1,1)}
  }
  // signs at a crossing and along the two roads that leave it to the east and south
  function signs(cx,cz,d){
    const o=cross(cz,cx),c=[0,1,2,3].map(e=>cn(cz,cx,e)),n=c.filter(Boolean).length;if(!n)return;const W_=[1,0,-1,0],H_=[0,1,0,-1],wa=Math.max(hwOf(c[0]),hwOf(c[2])),wb=Math.max(hwOf(c[1]),hwOf(c[3])),big=[Math.max(c[0],c[2]),Math.max(c[1],c[3])];
    if(n>2)for(let e=0;e<4;e++){if(!c[e])continue;const ux=W_[e],uz=H_[e],w=hwOf(c[e]),wo=e%2?wa:wb,ends=!c[(e+2)%4],rgt=(l,k)=>[o.x+ux*l+uz*k,o.z+uz*l-ux*k]; // right side for someone driving toward the crossing
      if(big[(e+1)%2]>2&&big[(e+1)%2]>big[e%2]||ends&&big[(e+1)%2]>=big[e%2]){const[x,z]=rgt(wo+8,w+2.2);sign('stop',x,z,Math.atan2(ux,uz))}
      if(ends&&c[e]>1&&d<6){const[x,z]=rgt(105,w+3);if(!near_(x,z,3))sign('tee',x,z,Math.atan2(ux,uz))}
      if(Roads.trap(cz+H_[e],cx+W_[e])&&!Roads.trap(cz,cx)){const[x,z]=[o.x+ux*(wo+14)-uz*(w+2.4),o.z+uz*(wo+14)+ux*(w+2.4)];sign('dead',x,z,Math.atan2(-ux,-uz))}}
    // road names on one post, a blade along each road
    if(n>2||n===2&&!(c[0]&&c[2])&&!(c[1]&&c[3])){const f=Roads.station(cz,cx)?-1:1,x=o.x+f*(wb+2.7),z=o.z+f*(wa+2.7),A=Roads.name('x',cz,o.x+(c[0]?40:-40)),B=Roads.name('z',cx,o.z+(c[1]?40:-40)),y=hgt(x,z);if((A||B)&&!gone.has('s'+Math.round(x)+'_'+Math.round(z))){put('spost',x,z,0,1.1);
        for(const[N_,a,e]of[[A,0,2.72],[B,Math.PI/2,3.06]])if(N_){const r=Faces.blade(N_.t);for(const s of[0,Math.PI])Faces.put(r,x+Math.sin(a+s)*.03,y+e,z+Math.cos(a+s)*.03,a+s)}}}
    for(const ax of[0,1]){const c_=c[ax],k=ax?cx:cz,A=ax?'z':'x';if(c_<3)continue;const w=hwOf(c_)+3.7,N_=Roads.name(A,k,(ax?o.z:o.x)+60),at=(t,kd,s=1)=>{const a=Roads.yaw(A,k,t,s),x=(ax?rx(k,t):t)+Math.cos(a)*w,z=(ax?t:rz(k,t))+Math.sin(a)*w;if(kd&&!near_(x,z,3)&&Roads.cls(A,k,t)>2)sign(kd,x,z,-a)};
      const t0=(ax?cz:cx)*S,H=h2=>HS(cx,cz,h2+ax*2);if(H(26)<.6)at(t0+(.42+.2*H(25))*S,'speed',H(27)<.5?1:-1);if(N_&&N_.r){at(t0+72,Faces.shield(N_.r,N_.k));if(H(29)<.5)at(t0+S-72,Faces.shield(N_.r,N_.k),-1)}else if(H(28)<.25)at(t0+S-130,'cross')}
  }
  // a small town in the section south-east of a crossing: shops on the main road, houses on 70 m blocks, elevator by the tracks
  function town(cx,cz,d){
    const t=Roads.cellThing(cx,cz),o=cross(cz,cx),X0=o.x,Z0=o.z,h=(a,b)=>HS(cx*31+a,cz*17+b,301),far_=d>9,B=70;
    for(let q=0;q<10;q++){if(h(q,2)<.24)continue;const x=X0+83+q*11.6,z=Z0+33+(h(q,4)-.5)*1.4;put('store',x,z,Math.PI,.9+.16*h(q,3),0,PAINT.brick[h(q,1)*5|0]); // a gap here and there
      sol(x,z,6.4,'house');sol(x,z+4,6.2,'house')}
    for(let a=0;a<4;a++)for(let b=0;b<3;b++){if(!a&&!b)continue;if(a===3&&b===0){put('water',X0+245,Z0+38,.5,1,0,PAINT.tank[h(3,3)*3|0]);sol(X0+245,Z0+38,6,'water');mk(X0+245,Z0+38,34,'water tower');
          if(!far_){const y=hgt(X0+245,Z0+38)+27.2,r=Faces.label(t.n);if(r)for(const f of[Math.PI,-Math.PI/2])for(let k=0;k<7;k++){const g=f+(k-3)*.232;Faces.put({...r,u:r.u+r.w*k/7,w:r.w/7,m:[1.47,2.1]},X0+245+Math.sin(g)*6.32,y,Z0+38+Math.cos(g)*6.32,g)}}continue}
        if(a===3&&b===1){put('church',X0+245,Z0+105,-Math.PI/2);sol(X0+243,Z0+105,6,'house');sol(X0+249,Z0+105,6,'house');mk(X0+245,Z0+105,18,'church');continue}
        for(let l=0;l<6;l++){const w=l&1,x=X0+a*B+(w?53:17),z=Z0+b*B+16+(l>>1)*19,v=h(a*9+l,b+20);if(b===0&&a<3&&z<Z0+50)continue;
          if(v<.76){put('house',x,z,w?Math.PI/2:-Math.PI/2,.92,0,PAINT.house[h(a*9+l,b+40)*5|0]);sol(x,z,6.2,'house')}
          if(!far_||l&1){const X=x+(w?-11:11),Z=z+8*h(l,a+b);tree(X,Z,l,.55+h(l+a,b)*.45,MIX[h(l,b*7+a)*3|0]);if(d<3)sol(X,Z,1,'tree')}}}
    if(!far_)for(let a=1;a<4;a++)for(let b=1;b<3;b++)put('lamp',X0+a*B+7,Z0+b*B+7,0);
    // the elevator stands beside the railway when there is one
    let ex=X0+150,ez=Z0+246,ry=0,rail=null;Roads.near(Roads.railPts,X0+150,Z0+270,150,(p,x,z)=>{const D=Math.abs(x-ex);if(!rail||D<rail.D)rail={D,x,z,a:Math.atan2(p.x1-p.x,p.z1-p.z)}});if(rail){ez=Math.max(Z0+232,rail.z-14);}
    if(Roads.gap(ex,ez)>5||rail){put('elev',ex,ez-3,0);for(let q=-9;q<=9;q+=6)sol(ex+q,ez-3,7,'silo');mk(ex,ez,44,'grain elevator');if(!far_){const y=hgt(ex,ez-3)+35.2,r=Faces.label(t.n+' Co-op');if(r)for(const s of[0,1])Faces.put({...r,m:[17,4.25]},ex+4,y-1.2-(s?0:0),ez-3+(s?-4.45:4.45),s?Math.PI:0)}
      for(let q=0;q<3;q++){put('bin',ex-34-q*9,ez-4,0);sol(ex-34-q*9,ez-4,4,'silo')}}
    // green name boards on the ways in
    if(!far_){const r=Faces.board(t.n,t.pop?'Pop. '+t.pop:'');const at=(x,z,ry)=>{if(!near_(x,z,3)){put('spost',x-Math.cos(ry)*1.2,z+Math.sin(ry)*1.2,ry,.8);put('spost',x+Math.cos(ry)*1.2,z-Math.sin(ry)*1.2,ry,.8);Faces.put(r,x+Math.sin(ry)*.08,hgt(x,z)+1.95,z+Math.cos(ry)*.08,ry)}};
      const W_=t0=>hw(cz,'x',t0)+4.6,V_=t0=>hw(cx,'z',t0)+4.6;let q=X0-85;if(Roads.cls('x',cz,q))at(q,rz(cz,q)+W_(q),-Math.PI/2);q=X0+S-70;if(Roads.cls('x',cz,q))at(q,rz(cz,q)-W_(q),Math.PI/2);q=Z0-85;if(Roads.cls('z',cx,q))at(rx(cx,q)-V_(q),q,Math.PI);q=Z0+S-70;if(Roads.cls('z',cx,q))at(rx(cx,q)+V_(q),q,0)}
  }
  // trees and brush along the creeks and lake shores
  Roads.near(Roads.creekPts,px,pz,1150,(p,x,z)=>{const D=Math.hypot(x-px,z-pz),bx=p.x1-p.x,bz=p.z1-p.z,l=Math.hypot(bx,bz)||1,nx_=-bz/l,nz_=bx/l,q=p.id;if(HS(q>>3,p.id>>12,50)<.22)return; // open stretches
    for(const s of[-1,1]){const n=l>40?Math.ceil(l/24):1;for(let k=0;k<n;k++){const v=HS(q*3+k,s+5,51),o=s*(p.w+4+HS(q,s*7+k,52)*13),X=x+bx*(k+v)/n+nx_*o,Z=z+bz*(k+v)/n+nz_*o;if(D>650&&(q+s)&2)continue;
        if(HS(q+k,s+9,53)<(day===2?.42:.72)&&clear_(X,Z,4)){tree(X,Z,v*6,.62+HS(q+k,s,54)*.62,HS(q,s+k,55)<.6?(day===1?'elm':'cottonwood'):MIX[HS(q,s-k,56)*5|0]);if(D<700)sol(X,Z,1,'tree')}
        const X1=X+nx_*s*-3+bx*.2,Z1=Z+nz_*s*-3+bz*.2;if(D<500&&HS(q+k,s,57)<.7&&clear_(X1,Z1,1.5))Trees.add('bush',X1,Z1,v*6,.6+v*.7)}}});
  Roads.near(Roads.lakePts,px,pz,1500,(o,X,Z)=>{const n=o.p.length/2;for(let q=0;q<n*2;q++){const i=(q>>1)*2,v=HS(q,o.p[0]|0,58),x=X+o.p[i]-o.x,z=Z+o.p[i+1]-o.z,a=Math.atan2(z-Z,x-X)+v*.1,r=7+v*22;if(HS(q>>2,o.p[1]|0,59)<.45&&clear_(x+Math.cos(a)*r,z+Math.sin(a)*r,4))(v<.35?Trees.add('bush',x+Math.cos(a)*7,z+Math.sin(a)*7,v*9,1):tree(x+Math.cos(a)*r,z+Math.sin(a)*r,v*9,.6+v*.5,MIX[v*5|0]))}});
  Roads.near(Roads.rowPts,px,pz,1100,(p,x,z)=>{const bx=p.x1-p.x,bz=p.z1-p.z,n=Math.max(1,Math.hypot(bx,bz)/7|0);for(let k=0;k<n;k++){const v=HS(p.id*7+k,3,61),X=x+bx*(k+v*.5)/n,Z=z+bz*(k+v*.5)/n;if(clear_(X,Z,2)){tree(X,Z,v*6,.65+v*.45,v<.4?'cedar':MIX[v*5|0]);if(Math.hypot(X-px,Z-pz)<600)sol(X,Z,1,'tree')}}});
  // bridges, creek names, and railway crossings
  const xs=[];Roads.near(Roads.meets,px,pz,1000,(o,x,z)=>{xs.push([o,x,z]);const X=o.ax==='x',w=hwOf(o.cls),sx=Math.cos(o.yaw),sz=Math.sin(o.yaw),fx_=sz,fz_=-sx; // s: to the right of the road, f: along it
    if(o.kind==='creek'){if(o.cls>1&&o.node>38)for(const s of[-1,1])put('bridge',x+sx*s*(w+.75),z+sz*s*(w+.75),-o.yaw+(s>0?0:Math.PI));
      if(o.cls>2&&o.n&&o.node>95){const r=Faces.small(o.n),k=o.k+Math.round((X?z-o.z:x-o.x)/S);for(const s of[-1,1]){const t=(X?x:z)-s*62,a=Roads.yaw(o.ax,k,t,s),x1=(X?t:rx(k,t))+Math.cos(a)*(w+3.4),z1=(X?rz(k,t):t)+Math.sin(a)*(w+3.4);if(r&&!near_(x1,z1,2)){put('spost',x1,z1,0,.8);Faces.put(r,x1-Math.sin(a)*.07,hgt(x1,z1)+1.95,z1+Math.cos(a)*.07,-a)}}}}
    else{const tx_=Math.sin(o.h),tz_=-Math.cos(o.h);for(const s of[-1,1]){let l=6,x1,z1;for(;l<45;l++){x1=-fx_*l*s+sx*s*(w+1.8);z1=-fz_*l*s+sz*s*(w+1.8);if(Math.abs(x1*tz_-z1*tx_)>5.6)break}x1+=x;z1+=z;const ry=s>0?-o.yaw:Math.PI-o.yaw;put('xing',x1,z1,ry);sol(x1,z1,.5,'pole');Faces.put('buck',x1+Math.sin(ry)*.1,hgt(x1,z1)+3.75,z1+Math.cos(ry)*.1,ry);
        if(o.cls>2){const l2=-s*115,x2=x+fx_*l2+sx*s*(w+3),z2=z+fz_*l2+sz*s*(w+3);if(!near_(x2,z2,2)&&o.node>125)sign('rail',x2,z2,ry)}}}});
  // the railway: track pieces near by, and hopper cars waiting at the elevators
  const rl=xs.filter(o=>o[0].kind==='rail');Roads.near(Roads.railPts,px,pz,620,(p,x,z)=>{const bx=p.x1-p.x,bz=p.z1-p.z,l=Math.hypot(bx,bz),n=Math.max(1,Math.round(l/8)),ry=Math.atan2(bx,bz);if(Math.hypot(x+bx/2-px,z+bz/2-pz)<430)for(let k=0;k<n;k++){const u=(k+.5)/n,X=x+bx*u,Z=z+bz*u;if(rl.some(([o,a,b])=>Math.hypot(a-X,b-Z)<(hwOf(o.cls)+3)/Math.max(.45,Math.abs(Math.sin(angd(o.h,o.yaw))))))continue;const e=3.8,sl=Math.atan((hgt(X+bx/l*e,Z+bz/l*e)-hgt(X-bx/l*e,Z-bz/l*e))/(2*e)),q=put('track',X,Z,ry);q.lay=-sl}
    const t=Roads.townAt(x,z);if(t&&x>t.x+70&&x<t.x+S-120){const u=.5,X=x+bx*u,Z=z+bz*u;for(let k=-1;k<=1;k+=1.02){const a=X+bx/l*k*17,b=Z+bz/l*k*17;if(k*17>l/2)continue;const q=put('hopper',a,b,ry,1,.42,PAINT.hop[HS(a|0,b|0,60)*3|0]);q.lay=-Math.atan((hgt(a+bx/l*6,b+bz/l*6)-hgt(a-bx/l*6,b-bz/l*6))/12);sol(a,b,3,'silo')}}});
  // power lines and reflector posts along the highways
  const line=f=>{let prev=null;for(const o_ of f){if(!o_){prev=null;continue}const[x,z,ry]=o_;put('pole',x,z,ry);if(HS(Math.round(x),Math.round(z),8)<.2)put('trafo',x,z,ry);const y=hgt(x,z),c=Math.cos(ry),s=Math.sin(ry),now=[[-1.3,9.62],[0,10.3],[1.3,9.62],[.12,7.1]].map(([o,e])=>[x+c*o,y+e,z-s*o]);
      if(prev)now.forEach((b,q)=>{const a=prev[q],M=Math.hypot(x-px,z-pz)<420?7:2,sag=q===3?1.1:1.5;let l=a;for(let i=1;i<=M;i++){const u=i/M,p=[mix(a[0],b[0],u),mix(a[1],b[1],u)-sag*4*u*(1-u),mix(a[2],b[2],u)];seg(l,p,q===3?.03:.018);l=p}});prev=now}};
  const i0=Math.round(pz/S),j0=Math.round(px/S);
  for(let q=-3;q<=3;q++)for(const ax of['x','z']){const X=ax==='x',k=(X?i0:j0)+q,c0=X?px:pz,on=t=>Roads.cls(ax,k,t)>3;if(!isHi(k))continue;const f=[];
      for(let n=-14;n<=14;n++){const t=(Math.round(c0/70)+n)*70+35,a=Roads.yaw(ax,k,t,1),x=X?t:rx(k,t)-15.5,z=X?rz(k,t)-15.5:t;f.push(!on(t)?null:Roads.gap(x,z)<4?null:[x,z,X?Math.PI-a:Math.PI-a])}line(f);
      if(Math.abs(q)<2)for(let n=-10;n<=10;n++)for(const s of[-1,1]){const t=(Math.round(c0/36)+n)*36;if(!on(t))continue;const x=X?t:rx(k,t)+s*10.6,z=X?rz(k,t)+s*10.6:t,c=X?cross(k,Math.round(t/S)):cross(Math.round(t/S),k);if(Math.abs(t-(X?c.x:c.z))>18&&!near_(x,z,2))knock(put('post',x,z,X?Math.PI/2:0))}}
  wires.geometry.setDrawRange(0,wn*2);wires.geometry.attributes.position.needsUpdate=wires.geometry.attributes.w.needsUpdate=true;
  Faces.done();pads.instanceMatrix.needsUpdate=true;lodProps(px,pz);
}
// called every step: turning wheels and blades, detail follows the car, light posts fall over when driven through
function spinners(dt){
  if(Math.hypot(P0.x-lodAt.x,P0.z-lodAt.z)>24||Trees.dirty){Trees.dirty=false;lodProps(P0.x,P0.z)}
  const hit=new Set();for(const s of spin){const o=s.o;s.r+=s.w*dt;if(!o.m)continue;const f=s.f;_E.set(0,o.ry,s.r);_m.compose(_v.set(o.x-Math.sin(o.ry)*f,o.y,o.z-Math.cos(o.ry)*f),_q.setFromEuler(_E),_s.set(1,1,1));o.m.setMatrixAt(o.i,_m);hit.add(o.m)}
  if(G.on&&P0.air<=0&&Math.abs(P0.sp)>1)for(const s of soft){const o=s.o,dx=s.x-P0.x,dz=s.z-P0.z;if(o.lay||dx*dx+dz*dz>3.2)continue;gone.add(s.id);o.ry=P0.yaw+Math.PI;o.lay=-1.5;o.y+=.08;if(o.m){setOne(o,o.m,o.i);hit.add(o.m)}}
  for(const m of hit)m.instanceMatrix.needsUpdate=true}
