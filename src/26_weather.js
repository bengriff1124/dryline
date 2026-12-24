// ===== Weather near the camera: lightning, rain, hail, dust, spray, flying straw, and the painted route arrows =====
const quadG=()=>{const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);return g};
const seeds=(n,k)=>{const a=new Float32Array(n*k);for(let i=0;i<a.length;i++)a[i]=Math.random();return new T.InstancedBufferAttribute(a,k)};
const addWx=(m,order)=>{m.frustumCulled=false;m.renderOrder=order;scene.add(fx(m));return m};

// ----- lightning: a crooked main channel with branches that thin out and die away -----
// Every point is drawn as a ribbon that faces the camera: a white-hot core about a pixel wide inside a soft violet sheath.
const BV=1900; // most vertices in one bolt
const bolts=[0,1,2,3].map(()=>{
  const g=new T.BufferGeometry(),at=(n,k)=>g.setAttribute(n,new T.BufferAttribute(new Float32Array(BV*k),k).setUsage(T.DynamicDrawUsage));at('position',3);at('tan',3);at('inf',3);
  const u={uI:{value:0},uJ:{value:0}};
  const m=new T.Mesh(g,mat(`attribute vec3 tan,inf;varying vec3 vI;varying float vL;varying vec3 vE;uniform vec2 uRes;
   void main(){vec4 v=viewMatrix*vec4(position,1.);vec3 t=mat3(viewMatrix)*tan;vec2 s=t.xy*-v.z+v.xy*t.z;s=normalize(vec2(-s.y,s.x)+1e-6);
    float px=-v.z*2./(projectionMatrix[1][1]*uRes.y),w=max(inf.y*9.,px*9.);vL=min(1.,inf.y/(px*.9));v.xy+=s*inf.x*w;vI=inf;vE=position-uEye;gl_Position=projectionMatrix*v;}`,
   `varying vec3 vI,vE;varying float vL;uniform float uI,uJ;
   void main(){float x=abs(vI.x),j=(vI.z<.999?uJ*vI.z:uI)*smoothstep(${CLOUD+50}.,${CLOUD-20}.,vE.y+uEye.y);float core=exp(-x*x*150.),halo=exp(-x*x*9.)*(1.-x*x);
    vec3 c=(vec3(1.,.97,1.)*core*46.*mix(.45,1.,vL)+vec3(.55,.5,1.)*halo*.5)*j;gl_FragColor=vec4(c*mix(vec3(1.),vec3(1.,.9,.8),fogA(length(vE))*.6)*(1.-.55*fogA(length(vE))),1.);}`,
   {transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide},Object.assign({uRes:U.uRes},u)));
  const q=quadG();q.setAttribute('at',new T.InstancedBufferAttribute(new Float32Array(8),4));
  const gm=new T.Mesh(q,mat(`attribute vec4 at;varying vec2 vQ;varying vec3 vP;varying float vR;void main(){vQ=position.xy;vR=at.w;vP=at.xyz;vec4 v=viewMatrix*vec4(at.xyz,1.);v.xy+=position.xy*at.w*vec2(1.5,.8);gl_Position=projectionMatrix*v;}`,
   `varying vec2 vQ;varying vec3 vP;varying float vR;uniform float uI;void main(){float r=length(vQ),n=texture2D(uN,vQ*.16*vec2(1.5,.8)+vP.xz*.0007).r;float a=pow(max(1.-r,0.),2.2)*(.35+1.3*n);gl_FragColor=vec4(vec3(.62,.6,1.)*a*uI*(vR>60.?1.15:.8)*(1.-.6*fogA(length(vP-uEye))),1.);}`,{transparent:true,blending:T.AdditiveBlending,depthWrite:false},{uI:u.uI}));
  gm.frustumCulled=false;gm.renderOrder=57;m.add(gm);m.frustumCulled=false;m.visible=false;m.renderOrder=58;scene.add(fx(m));return{m,u,at:q.attributes.at,t:0,x:0,z:0,life:.4,k:[0]}});
function strike(x,z,quiet){
  const b=bolts.reduce((a,c)=>c.t<a.t?c:a),G0=b.m.geometry.attributes,A=G0.position.array,B=G0.tan.array,D=G0.inf.array;let n=0;
  const y0=hgt(x,z),near=Math.hypot(cam.position.x-x,cam.position.z-z);
  // split a line again and again, pushing each new middle point sideways
  const crook=(p,q,lv,r)=>{let l=[p,q];for(let k=0;k<lv;k++){const o=[l[0]];for(let i=1;i<l.length;i++){const a=l[i-1],c=l[i],L=Math.hypot(c[0]-a[0],c[1]-a[1],c[2]-a[2])*r;o.push([(a[0]+c[0])/2+rnd(-L,L),(a[1]+c[1])/2+rnd(-L,L)*.45,(a[2]+c[2])/2+rnd(-L,L)],c)}l=o}return l};
  const vtx=(p,t,s,w,i)=>{if(n>=BV)return;A.set(p,n*3);B.set(t,n*3);D[n*3]=s;D[n*3+1]=w;D[n*3+2]=i;n++};
  const draw=(l,w0,w1,i0,i1)=>{const T0=l.map((p,i)=>{const a=l[Math.max(0,i-1)],c=l[Math.min(l.length-1,i+1)],L=Math.hypot(c[0]-a[0],c[1]-a[1],c[2]-a[2])||1;return[(c[0]-a[0])/L,(c[1]-a[1])/L,(c[2]-a[2])/L]});
    for(let i=1;i<l.length&&n+6<=BV;i++){const f=(i-1)/(l.length-1),g=i/(l.length-1),wa=mix(w0,w1,f),wb=mix(w0,w1,g),ia=mix(i0,i1,f),ib=mix(i0,i1,g),p=l[i-1],q=l[i],t=T0[i-1],s=T0[i];
      vtx(p,t,-1,wa,ia);vtx(p,t,1,wa,ia);vtx(q,s,1,wb,ib);vtx(p,t,-1,wa,ia);vtx(q,s,1,wb,ib);vtx(q,s,-1,wb,ib)}};
  const W0=cl(near*.0004,.16,.5),top=[x+rnd(-150,150),y0+CLOUD+rnd(30,60),z+rnd(-150,150)],M=crook(top,[x,y0-1,z],6,.15);draw(M,W0,W0*.8,1,1);
  b.at.setXYZW(0,top[0],y0+CLOUD+10,top[2],230);b.at.setXYZW(1,x,y0+6,z,34);b.at.needsUpdate=true;
  // branches fork off downward, and fork once more
  const fork=(l,d,I)=>{const k=2+Math.random()*(l.length*.75)|0,p=l[k],a=l[Math.max(0,k-3)];if(!p)return;let dx=p[0]-a[0]+rnd(-1,1)*24,dz=p[2]-a[2]+rnd(-1,1)*24;const h=(p[1]-y0)*rnd(.25,.7),e=Math.hypot(dx,dz)||1,o=h*rnd(.5,1.3);
    const c=crook(p,[p[0]+dx/e*o,p[1]-h,p[2]+dz/e*o],d?4:3,.17);draw(c,W0*(d?.5:.3),W0*.12,I,.02);if(d)for(let i=0;i<2;i++)if(Math.random()<.7)fork(c,0,I*.4)};
  for(let i=0;i<7;i++)fork(M,1,rnd(.03,.3));
  for(const k in G0)G0[k].needsUpdate=true;b.m.geometry.setDrawRange(0,n);b.t=b.life=.62;b.x=x;b.z=z;b.m.visible=true;
  // return strokes follow the same channel a few hundredths of a second apart
  b.k=[0];if(!calm){let q=0;for(let i=0;i<1+Math.random()*3;i++)b.k.push(q+=rnd(.05,.12))}
  U.uFl.value.set(x,520,z,calm?.35:1);Flick.k=b.k;Flick.t=0;Flick.w=U.uFl.value.w;if(!quiet)Snd.thunder(near);return b}
// brightness of a flash at age a: sharp strokes over a weaker lasting glow
const pulse=(k,a)=>{let v=.22*Math.exp(-a*5);k.forEach((t,i)=>{if(a>=t)v=Math.max(v,(i?.72:1)*Math.exp(-(a-t)*20))});return v};
const Flick={k:[0],t:9,w:0};
function stepBolts(dt){
  const f=U.uFl.value;if(f.w>Flick.w+.04){Flick.t=0;Flick.k=calm?[0]:[0,rnd(.05,.1),rnd(.14,.26)]} // a flash inside a cloud, started by the storm code
  Flick.w=f.w;Flick.t+=dt;U.uFlk.value=calm?1:Math.min(1.5,pulse(Flick.k,Flick.t)*Math.exp(Math.min(Flick.t,.6)*5));
  for(const b of bolts)if(b.t>0){const a=b.life-b.t;b.u.uI.value=calm?.7*cl(b.t/b.life*1.5):pulse(b.k,a);b.u.uJ.value=(calm?.5:1)*Math.exp(-a*(calm?3:14))}}

// ----- rain: streaks as long as the shutter is open, lit by the sky, the sun and headlamps -----
const NR=2600,rainQ=quadG();rainQ.setAttribute('sd',seeds(NR,3));
const RU={uQ:{value:0},uVel:{value:V()}};
const drops=addWx(new T.Mesh(rainQ,mat(`attribute vec3 sd;varying vec2 vQ;varying vec3 vC;varying float vA;uniform float uQ;uniform vec3 uVel;uniform vec2 uRes;
 void main(){const vec3 B=vec3(34.,20.,34.);vec3 fall=vec3(-2.6,-9.5-3.*sd.z,1.6);vec3 p=(fract(sd-uEye/B+fall*uT/B)-.5)*B+uEye;
  vec3 v=fall-uVel;float sp=length(v);v/=sp;float L=.5*clamp(sp*.017,.16,.85);vec4 a=viewMatrix*vec4(p-v*L,1.),b=viewMatrix*vec4(p+v*L,1.);vec4 c=position.y>0.?b:a;
  float px=max(-c.z,.1)*2./(projectionMatrix[1][1]*uRes.y),w=max(.0028,px*.62);vec2 s=a.xy*-b.z-b.xy*-a.z;s=normalize(vec2(-s.y,s.x)+1e-5);c.xy+=s*position.x*w;
  vQ=position.xy;vec3 d=normalize(p-uEye);float ph=max(dot(d,uSun),0.);
  vC=(ambient(vec3(0.,1.,0.))+hz(d))*.62+uSunC*(.05+.5*pow(ph,6.))+flashL(p,vec3(0.,1.,0.))*.9+beam(p)*1.1;
  vA=uQ*min(1.,.0028/(px*.62)*1.7)*smoothstep(.7,2.4,-c.z)*step(sd.x*.999,uQ*1.2);gl_Position=projectionMatrix*c;}`,
 `varying vec2 vQ;varying vec3 vC;varying float vA;void main(){float a=(1.-vQ.x*vQ.x)*(1.-vQ.y*vQ.y)*vA*.75;gl_FragColor=vec4(vC,a);}`,{transparent:true,depthWrite:false,side:T.DoubleSide},Object.assign({uRes:U.uRes},RU))),70);
// sheets of farther rain: rings around the camera with streaks running down them
const sheetU={uQ:RU.uQ,uLean:{value:V()},uZ:U.uZ,uRes:U.uRes,uZOn:U.uZOn},sheets=[13,30,72].map((r,i)=>{const g=new T.CylinderGeometry(r,r,r*1.5,40,1,true);g.translate(0,r*.42,0);
  return addWx(new T.Mesh(g,mat(`varying vec2 vU;varying vec3 vP;uniform vec3 uLean;void main(){vU=uv;vec3 p=position;p.xz+=uLean.xz*p.y;p+=uEye;vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
   `varying vec2 vU;varying vec3 vP;uniform float uQ,uZOn;uniform sampler2D uZ;uniform vec2 uRes;void main(){float k=${(i+1).toFixed(1)},D=length(vP-uEye);
   float w=texture2D(uN,vec2(vU.x*3.+k*.3,vU.y*.5+uT*.13)).r;vec2 u=vec2(vU.x*${(15+i*14).toFixed(1)}+w*.55,vU.y*.34+uT*${(.95-i*.27).toFixed(2)});
   float s=texture2D(uN,u+k*.37).g*.55+texture2D(uN,u*vec2(2.3,.7)+k*.61).r*.45,g=texture2D(uN,vec2(vU.x*2.+uT*.05,vU.y*.4+uT*.07+k*.2)).r;
   float a=smoothstep(.36,.9,s)*(.25+1.1*g)*${(.26+i*.04).toFixed(2)}+${[0,.10,.60][i].toFixed(2)}*(.62+.7*g);a*=smoothstep(1.,.7,vU.y)*uQ;
   // melt into the ground instead of cutting it
   if(uZOn>.5)a*=smoothstep(0.,${(r*2.4).toFixed(1)},50./max(texture2D(uZ,gl_FragCoord.xy/uRes).b,.003)-50.-D*.72);else a*=smoothstep(.0,.3,vU.y);
   vec3 d=normalize(vP-uEye),c=hz(d)*(.78+.3*s)+ambient(vec3(0.,1.,0.))*.16+flashL(vP,vec3(0.,1.,0.))*.8+beam(vP)*.3;gl_FragColor=vec4(c,a);}`,{transparent:true,depthWrite:false,side:T.BackSide},sheetU)),71-i)});
// drops bursting on the ground: tiny crowns that live a third of a second
const NS=420,splG=quadG();splG.setAttribute('sd',seeds(NS,3));
const splash=addWx(new T.Mesh(splG,mat(`attribute vec3 sd;varying vec2 vQ;varying vec3 vC;varying float vF;uniform float uQ;
 void main(){float t=uT*3.1+sd.z*7.,c=floor(t);vF=t-c;vec2 h=vec2(h1(sd.xy*91.+c),h1(sd.yx*57.+c*1.7)),B=vec2(30.),o=uCar.xy+uCar.zw*7.;vec2 w=o+(h-.5)*B;float y=hgt(w)+.02;
  vec4 v=viewMatrix*vec4(w.x,y,w.y,1.);float s=(.05+.11*vF)*(.7+.8*sd.x);vQ=position.xy;v.xy+=vec2(position.x,position.y*.62+.5)*s;
  vec3 p=vec3(w.x,y+.1,w.y);vC=(ambient(vec3(0.,1.,0.))+hz(normalize(p-uEye)))*.6+flashL(p,vec3(0.,1.,0.))+beam(p)*.8;vC*=step(sd.y,uQ);gl_Position=projectionMatrix*v;}`,
 `varying vec2 vQ;varying vec3 vC;varying float vF;uniform float uQ;void main(){float y=vQ.y*.5+.5,x=vQ.x;
  // a low burst of fine drops over a flattened bright spot
  float a=exp(-x*x*(9.-6.*vF)-y*y*(60.-20.*vF))*.55;for(int i=0;i<5;i++){float k=float(i)*.45-.9,h=.35+.4*fract(k*7.3+.2);vec2 p=vec2(k*(.35+.6*vF),h*vF*(2.4-2.2*vF)+.05);a+=smoothstep(.13,.02,length(vec2(x,y)-p))*.7;}
  a*=(1.-vF)*uQ;if(vC.r<=0.||a<.01)discard;gl_FragColor=vec4(vC,min(a,.9)*.75);}`,{transparent:true,depthWrite:false},RU)),68);

// ----- hail: lumps of ice that streak down, hit the ground, bounce and roll out; some lie on the ground for a while -----
const HU={uQ:{value:0},uVel:{value:V()},uIce:{value:0}},iceF=`varying vec3 vN,vP,vO;varying float vA;void main(){vec3 n=normalize(vN),v=normalize(uEye-vP);float f=pow(1.-max(dot(n,v),0.),3.);
  float m=texture2D(uN,vO.xy*.23+vO.z*.31).r;vec3 a=mix(vec3(.5,.58,.64),vec3(.88,.92,.95),smoothstep(.3,.65,m));float w=dot(n,uSun)*.5+.5;
  vec3 c=a*(uSunC*w*w*.55*sunVis(vP.xz)+ambient(n)*.95+flashL(vP,n)+beam(vP)*.8)+f*.5*hz(reflect(-v,n));c+=uSunC*pow(max(dot(reflect(-v,n),uSun),0.),60.)*.6;gl_FragColor=vec4(aerial(c,vP-uEye),vA);}`;
const NH=260,ico=(d,n,k)=>{const s=new T.IcosahedronGeometry(1,d),p=s.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),q=1+.16*Math.sin(a*5+1)*Math.sin(b*4+2)+.1*Math.sin(c*7+a*3);p.setXYZ(i,a*q,b*q*.86,c*q)}const g=new T.InstancedBufferGeometry();g.setAttribute('position',p);g.setAttribute('normal',s.attributes.normal);g.setAttribute('sd',seeds(n,k));return g};
const hail=addWx(new T.Mesh(ico(1,NH,4),mat(`attribute vec4 sd;varying vec3 vN,vP,vO;varying float vA;uniform float uQ;uniform vec3 uVel;
 void main(){float t=uT/1.5+sd.w,cy=floor(t),q=(t-cy)*1.5;const float B=44.;vec2 h=vec2(h1(sd.xy*71.+cy),h1(sd.yx*43.+cy*1.3)),o=uCar.xy+uCar.zw*12.,w=(floor(o/B-h+.5)+h)*B;
  float r=mix(.022,.062,sd.z*sd.z),g=hgt(w),b=q-.75,v0=3.+5.*sd.x;vec2 dr=(sd.yz-.5)*5.;vec3 p,v;
  if(b<0.){v=vec3(-3.,-27.,2.);p=vec3(w.x,g+r,w.y)+v*b;}else{float d=2.*v0/9.8,e=min(b,d);v=b<d?vec3(dr.x,v0-9.8*e,dr.y):vec3(0.);p=vec3(w.x+dr.x*e,g+r+v0*e-4.9*e*e,w.y+dr.y*e);}
  vec3 s=(v-uVel)*.013;float l=length(s);vec3 dn=s/max(l,1e-4);vec3 u=position*r;float al=dot(u,dn);u+=dn*al/r*min(l*.5,.4);
  vA=uQ*mix(1.,.55,smoothstep(.1,.5,l))*step(sd.y*.98,uQ);vN=normal;vO=position*2.+sd.xyz*9.;vP=p+u*step(.001,vA);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,iceF,{transparent:true},HU)),69);
const NI=520,iceLie=new T.Mesh(ico(0,NI,4),mat(`attribute vec4 sd;varying vec3 vN,vP,vO;varying float vA;uniform float uIce;
 void main(){const float B=46.;vec2 o=uCar.xy+uCar.zw*15.,w=(floor(o/B-sd.xy+.5)+sd.xy)*B;float r=mix(.02,.055,sd.z*sd.z)*smoothstep(sd.w,sd.w+.12,uIce)*(1.-smoothstep(.42,.5,max(abs(w.x-o.x),abs(w.y-o.y))/B));
  vN=normal;vO=position*2.+sd.xyz*9.;vA=1.;vP=vec3(w.x,hgt(w)+r*.7,w.y)+position*r;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,iceF,{},HU));
iceLie.frustumCulled=false;scene.add(iceLie);

// ----- dust, smoke and spray: soft clouds shaded as if round, thinned by noise, faded where they meet the ground or the lens -----
const PN=280,pg=quadG(),pA=new T.InstancedBufferAttribute(new Float32Array(PN*4),4),pB=new T.InstancedBufferAttribute(new Float32Array(PN*4),4),pC=new T.InstancedBufferAttribute(new Float32Array(PN*4),4);
for(const a of[pA,pB,pC])a.setUsage(T.DynamicDrawUsage);pg.setAttribute('a',pA);pg.setAttribute('b',pB);pg.setAttribute('c',pC);pg.instanceCount=PN;
const puffM=addWx(new T.Mesh(pg,mat(`attribute vec4 a,b,c;varying vec2 vQ;varying vec4 vB,vK;varying vec3 vW,vR,vF,vS,vT;varying float vZ;
 void main(){vQ=position.xy;vB=b;vK=c;vec4 v=viewMatrix*vec4(a.xyz,1.);float s=sin(c.x*6.28+c.y*c.z),k=cos(c.x*6.28+c.y*c.z);vec2 q=mat2(k,s,-s,k)*position.xy;v.xy+=q*a.w;vZ=-v.z;
  // camera axes in the world, to give the flat square a round normal
  mat3 m=transpose(mat3(viewMatrix));vR=m[0]*q.x+m[1]*q.y;vF=m[2];vW=a.xyz+vR*a.w;vec3 up=vec3(0.,1.,0.);vT=ambient(up)*mix(.5,1.,stormShade(a.xz));
  vec3 d=normalize(a.xyz-uEye);float ph=.5+1.6*pow(max(dot(d,uSun),0.),5.);vS=uSunC*sunVis(a.xz)*ph;
  vB.a*=smoothstep(1.2,5.,vZ);gl_Position=projectionMatrix*v;if(b.a<.003)gl_Position=vec4(2.,2.,2.,1.);}`,
 `varying vec2 vQ;varying vec4 vB,vK;varying vec3 vW,vR,vF,vS,vT;varying float vZ;uniform sampler2D uZ;uniform vec2 uRes;uniform float uZOn;
 void main(){float r=length(vQ);if(r>1.)discard;vec2 u=vQ*.17+vK.xy*vec2(7.,.03)+vK.x*3.1;float n=texture2D(uN,u+vec2(0.,uT*.01)).r*.62+texture2D(uN,u*2.9-uT*.02).g*.38;
  float e=smoothstep(1.,.25,r+(.5-n)*1.5),a=e*vB.a*(.5+.9*n);if(uZOn>.5){float z=50./max(texture2D(uZ,gl_FragCoord.xy/uRes).b,.003)-50.;a*=clamp((z-vZ+.15)/(.35+vK.w*.4),0.,1.);}if(a<.004)discard;
  vec3 N=normalize(vR+vF*sqrt(max(1.-r*r,.05))+(n-.5)*.9);float l=max(dot(N,uSun)*.65+.35,0.)*mix(.55,1.,n*1.3);
  vec3 c=vB.rgb*(vS*l*.8+vT*(.75+.3*N.y)+flashL(vW,N)*.7+beam(vW)*.5);gl_FragColor=vec4(aerial(c,vW-uEye),min(a,1.));}`,{transparent:true,depthWrite:false},{uZ:U.uZ,uRes:U.uRes,uZOn:U.uZOn})),55);
const parts=[...Array(PN)].map(()=>({l:0,m:1}));let pi=0;
const pLim=()=>[90,170,PN][Q.tier];
function part(o){const p=parts[pi=(pi+1)%pLim()];Object.assign(p,{drag:1.6,lift:.5,sd:Math.random(),spin:rnd(-.5,.5),fade:8},o,{m:o.l});return p}
function puff(x,y,z,vx,vy,vz,s,gr,life,col,al){
  _c.set(col);const dust=col===DAYS[G.day].dust,wet=K.rain||0;let c=[_c.r,_c.g,_c.b];const g=(c[0]+c[1]+c[2])/3;
  if(col==='#d2ad5c')for(let i=0;i<3;i++)chip(x+rnd(-.8,.8),y+rnd(1),z+rnd(-.8,.8),vx+rnd(-5,5),vy+rnd(4),vz+rnd(-5,5),'straw'); // a burst bale
  else if(col!=='#c9ccc9'&&!dust&&Math.random()<.8)chip(x,y,z,vx*1.6,vy*1.4,vz*1.6,'bit');
  if(dust){ // fine field dust hangs and spreads; in rain it is only muddy water
    c=c.map(v=>mix(v,g,.32)*1.15+.07);if(wet>.35)return part({x,y,z,vx,vy:vy*.8,vz,s:s*.6,gr:gr*.5,l:life*.6,al:al*.7,c:c.map(v=>v*.55),lift:-5});
    return part({x,y,z,vx:vx*3+rnd(-.6,.6),vy:vy*.95,vz:vz*3+rnd(-.6,.6),s:s*1.4,gr:gr*.85,l:life*2,al:Math.min(.85,al*1.9),c,lift:.35,drag:1.1,fade:22})}
  if(col==='#c9ccc9')return part({x,y,z,vx:vx*2,vy:vy*.6,vz:vz*2,fade:16,s:s*.8,gr:gr*1.1,l:life*2,al:wet>.4?al*.5:al*1.1,c:[.62,.62,.63],lift:.9});
  part({x,y,z,vx,vy,vz,s,gr,l:life,al:al*.8,c})}

// straw, leaves and splinters: small hard pieces that tumble
const NC=150,cg=quadG(),cA=new T.InstancedBufferAttribute(new Float32Array(NC*4),4),cB=new T.InstancedBufferAttribute(new Float32Array(NC*4),4),cC=new T.InstancedBufferAttribute(new Float32Array(NC*4),4);
for(const a of[cA,cB,cC])a.setUsage(T.DynamicDrawUsage);cg.setAttribute('a',cA);cg.setAttribute('b',cB);cg.setAttribute('c',cC);
const chipM=new T.Mesh(cg,mat(`attribute vec4 a,b,c;varying vec3 vP,vN,vC;void main(){vec3 p=vec3(position.x*b.a,position.y*c.w,0.);float s=sin(c.x),k=cos(c.x),t=sin(c.y),e=cos(c.y),q=sin(c.z),w=cos(c.z);
  mat3 m=mat3(k,0.,-s,0.,1.,0.,s,0.,k)*mat3(1.,0.,0.,0.,e,t,0.,-t,e)*mat3(w,q,0.,-q,w,0.,0.,0.,1.);vP=a.xyz+m*p*a.w;vN=m[2];vC=b.rgb;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);if(a.w<=0.)gl_Position=vec4(2.,2.,2.,1.);}`,
 `varying vec3 vP,vN,vC;void main(){vec3 n=normalize(vN);if(dot(n,uEye-vP)<0.)n=-n;gl_FragColor=vec4(aerial(vC*(lightAt(vP,n,1.)+uSunC*.25*max(-dot(n,uSun),0.)),vP-uEye),1.);}`,{side:T.DoubleSide}));
chipM.frustumCulled=false;scene.add(chipM);
const chips=[...Array(NC)].map(()=>({l:0}));let ci=0;
function chip(x,y,z,vx,vy,vz,kind){const p=chips[ci=(ci+1)%NC],st=kind==='straw';Object.assign(p,{x,y,z,vx,vy,vz,st,l:st?rnd(1.6,3.2):rnd(.8,1.6),s:st?rnd(.1,.26):rnd(.05,.16),asp:st?rnd(.05,.09):rnd(.3,.8),
  a:rnd(6),b:rnd(6),d:rnd(6),wa:rnd(-9,9),wb:rnd(-9,9),c:st?pick([[.55,.42,.18],[.62,.5,.26],[.42,.33,.15]]):pick([[.16,.13,.1],[.3,.27,.22],[.09,.08,.07]])})}

function stepParts(dt){
  const k=P0,sp=Math.abs(k.sp),wet=K.rain||0,r=k.road,sn=Math.sin(k.yaw),cs=-Math.cos(k.yaw);
  // water thrown up by the tyres on a wet road
  if(G.on&&wet>.2&&sp>10&&k.air<=0&&r&&r.onAny&&!r.gravel){k.ps=(k.ps||0)+dt*(calm?20:75)*cl(sp/40)*wet;while(k.ps>1){k.ps--;const s=Math.random()<.5?-1:1,L=RIGS[crew().id].ax[0];
      part({x:k.x-sn*(L-.1)-cs*s*.85,y:k.y+.25,z:k.z-cs*(L-.1)+sn*s*.85,vx:k.vx*.45+rnd(-1,1),vy:rnd(.8,2.6),vz:k.vz*.45+rnd(-1,1),s:.2,gr:2.1,l:rnd(.35,.8),al:.24*wet*cl(sp/30),c:[.8,.83,.86],lift:-2.2})}}
  // dust rolling out to both sides of the wheels, where the chase camera can see it
  if(G.on&&wet<.35&&sp>9&&k.air<=0&&r&&(!r.onAny||r.gravel)){k.pd=(k.pd||0)+dt*(calm?14:52)*cl(sp/28);_c.set(DAYS[G.day].dust);const g=(_c.r+_c.g+_c.b)/3;while(k.pd>1){k.pd--;const s=Math.random()<.5?-1:1,L=RIGS[crew().id].ax[0]*(Math.random()<.4?1:-1),w=rnd(1.5,4.5)*s;
      part({x:k.x+sn*L-cs*s*.95,y:k.y+.2,z:k.z+cs*L+sn*s*.95,vx:k.vx*.74-cs*w,vy:rnd(.5,2.8),vz:k.vz*.74+sn*w,s:.55,gr:3.6,l:rnd(1,2),al:.8*cl(sp/30),c:[mix(_c.r,g,.32)*1.15+.07,mix(_c.g,g,.32)*1.15+.07,mix(_c.b,g,.32)*1.15+.07],lift:.4,drag:1.1,fade:22})}}
  // straw and leaves carried toward a near tornado, and dust running over the ground with them
  if(G.on&&k.near<420){k.pw=(k.pw||0)+dt*(calm?6:26)*(1-k.near/420);while(k.pw>1){k.pw--;let t=null;for(const s of storms)if(s&&s.tor&&(!t||Math.hypot(s.tor.x-k.x,s.tor.z-k.z)<Math.hypot(t.x-k.x,t.z-k.z)))t=s.tor;if(!t)break;
      const x=k.x+sn*rnd(4,38)+cs*rnd(-18,18),z=k.z+cs*rnd(4,38)-sn*rnd(-18,18),D=Math.hypot(t.x-x,t.z-z)||1,w=rnd(12,24),ux=(t.x-x)/D,uz=(t.z-z)/D;
      if(Math.random()<.6)chip(x,hgt(x,z)+rnd(.4,5),z,(ux*.8-uz*.6)*w,rnd(0,3),(uz*.8+ux*.6)*w,'straw');
      else if(wet<.3){_c.set(DAYS[G.day].dust);const g=(_c.r+_c.g+_c.b)/3;part({x,y:hgt(x,z)+.5,z,vx:(ux*.8-uz*.6)*w,vy:.4,vz:(uz*.8+ux*.6)*w,s:1.4,gr:3.4,l:rnd(1.2,2.2),al:.16,c:[mix(_c.r,g,.3),mix(_c.g,g,.3),mix(_c.b,g,.3)],drag:.2,fade:3})}}}
  for(let i=0;i<PN;i++){const p=parts[i];if(p.l<=0){pB.setW(i,0);continue}p.l-=dt;const q=Math.exp(-dt*p.drag);p.vx*=q;p.vz*=q;p.vy=p.vy*q+dt*p.lift;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.s+=p.gr*dt;p.gr*=Math.exp(-dt*.5);const g=hgt(p.x,p.z)+p.s*.25;if(p.y<g)p.y=g;
    const f=cl(p.l/p.m);pA.setXYZW(i,p.x,p.y,p.z,p.s);pB.setXYZW(i,p.c[0],p.c[1],p.c[2],p.al*f*(.4+.6*f)*cl((p.m-p.l)*p.fade));pC.setXYZW(i,p.sd,p.m-p.l,p.spin,Math.min(p.s,2.5))}
  for(let i=0;i<NC;i++){const p=chips[i];if(p.l<=0){cA.setW(i,0);continue}p.l-=dt;const q=Math.exp(-dt*(p.st?.5:.8));p.vx*=q;p.vz*=q;p.vy-=dt*(p.st?2.2:9);if(p.st)p.vy*=q;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const g=hgt(p.x,p.z)+.04;if(p.y<g){p.y=g;p.vy=Math.abs(p.vy)*.3;p.vx*=.6;p.vz*=.6}
    p.a+=p.wa*dt;p.b+=p.wb*dt;p.d+=p.wa*.4*dt;cA.setXYZW(i,p.x,p.y,p.z,p.s*cl(p.l*5));cB.setXYZW(i,p.c[0],p.c[1],p.c[2],1);cC.setXYZW(i,p.a,p.b,p.d,p.asp)}
  for(const a of[pA,pB,pC,cA,cB,cC])a.needsUpdate=true}

// ----- route arrows: worn yellow road paint with light running along it -----
const CN=46,chevG=new T.PlaneGeometry(6,6.6,6,5);chevG.rotateX(-Math.PI/2);
const arrowU={uArw:{value:1}};
const chev=new T.InstancedMesh(chevG,mat(`varying vec2 vQ;varying vec3 vP;varying float vL,vD;void main(){vec3 s=vec3(length(instanceMatrix[0].xyz),1.,length(instanceMatrix[2].xyz));vL=clamp((s.x-.58)/.44,0.,1.);vQ=position.xz;
  // the matrix pulses in size; keep the paint still and let only its light pulse
  vec4 w=instanceMatrix*vec4(position.x/s.x,0.,position.z/s.z,1.);vP=vec3(w.x,hgt(w.xz)+.05,w.z);vD=length(vP-uEye);vP.y+=vD*.0011;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);gl_Position.z-=.0006*gl_Position.w/(1.+vD*.05);}`,
 `varying vec2 vQ;varying vec3 vP;varying float vL,vD;uniform float uArw;void main(){float x=abs(vQ.x),y=vQ.y-x*1.2+1.25,e=.02+fwidth(vQ.y)*.8;
  float w=.82+vD*.004,d=max((abs(y)-w)*.64,x-2.15);float in1=1.-smoothstep(-e,e,d);float gl=exp(-max(d,0.)*3.2)*(1.-smoothstep(2.1,2.95,x))*(1.-smoothstep(2.2,3.25,abs(vQ.y)));
  float n=texture2D(uN,vP.xz*.21).g*.6+texture2D(uN,vP.xz*.83).r*.4,wear=mix(1.,smoothstep(.24,.44,n),.75*exp(-vD*.03));
  vec3 y0=vec3(1.,.62,.045);vec3 c=y0*.78*(.85+.3*n)*lightAt(vP,vec3(0.,1.,0.),sunShadow(vP))+vec3(1.,.66,.1)*uArw*(.32+.95*vL);
  float a=in1*wear*.96;vec3 g=vec3(1.,.6,.1)*uArw*(.12+.35*vL)*gl;float k=max(a,gl*(.10+.16*vL));gl_FragColor=vec4(aerial(mix(g/max(k,.05),c,a/max(k,1e-3)),vP-uEye),k);}`,
 {transparent:true,depthWrite:false,side:T.DoubleSide},arrowU),CN);chev.frustumCulled=false;chev.count=0;chev.renderOrder=2;scene.add(fx(chev));

// ----- called once per drawn frame, before the picture is made -----
let wxT=0;
function weather(){
  const k=P0,v=G.mode==='drive'?1:.12,dt=cl(U.uT.value-wxT,0,.1);wxT=U.uT.value;stepBolts(dt);
  const wet=K.rain||0,ice=cl((k.hail||0)*1.4),n=[.35,.65,1][Q.tier];
  RU.uVel.value.set(k.vx*v,0,k.vz*v);HU.uVel.value.copy(RU.uVel.value);RU.uQ.value=wet;HU.uQ.value=ice;
  drops.visible=wet>.02;rainQ.instanceCount=NR*n|0;splash.visible=wet>.05;splG.instanceCount=NS*n|0;sheets.forEach((m,i)=>m.visible=wet>.04&&(i===2||Q.tier>1||i===0&&Q.tier>0));
  const l=Math.hypot(k.vx,k.vz)*v+.01,h=Math.min(.55,l*.014);sheetU.uLean.value.set(k.vx*v/l*h-.12,0,k.vz*v/l*h+.07);
  hail.visible=ice>.02;hail.geometry.instanceCount=NH*n|0;HU.uIce.value+=((ice>.05?1:0)*.75-HU.uIce.value)*(1-Math.exp(-dt*(ice>.05?.5:.12)));iceLie.visible=HU.uIce.value>.02;iceLie.geometry.instanceCount=NI*n|0;
  const u=U.uSkyUp.value,s=U.uSunC.value;arrowU.uArw.value=.05+(u.r+u.g+u.b)*.12+(s.r+s.g+s.b)*U.uSun.value.y*.10;
  // the lens gets wet in rain and dirty off the road
  const off=k.road&&!k.road.onAny,sp=Math.abs(k.sp),P1=Post;P1.wet=mix(P1.wet,wet>.1?cl(wet)*.9:0,1-Math.exp(-dt*(wet>P1.wet?1.4:.35)));if(wet>.95&&P1.wet<.3)P1.wet=.8;
  P1.mud=cl(P1.mud+dt*((G.on&&off&&sp>12?.16:G.on&&k.road&&k.road.gravel&&sp>18?.02:0)*(P1.mud<(off?.9:.3)?1:0)-.022-wet*.2));if(!G.on)P1.mud=P1.wet=0}
