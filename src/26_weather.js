// lightning bolts
const bolts=[0,1,2,3].map(()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(6*3*90),3).setUsage(T.DynamicDrawUsage));const m=new T.Mesh(g,new T.MeshBasicMaterial({color:0xf2eaff,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));m.frustumCulled=false;m.visible=false;m.renderOrder=58;scene.add(fx(m));return{m,t:0,x:0,z:0,life:.4}});
function strike(x,z,quiet){
  const b=bolts.reduce((a,c)=>c.t<a.t?c:a);const a=b.m.geometry.attributes.position.array;let n=0;const y0=hgt(x,z),tx=cam.position.x-x,tz=cam.position.z-z,l=Math.hypot(tx,tz)||1,rxx=-tz/l,rzz=tx/l;
  const seg=(p,q,w)=>{if(n+18>a.length)return;const o=[p[0]-rxx*w,p[1],p[2]-rzz*w,p[0]+rxx*w,p[1],p[2]+rzz*w,q[0]+rxx*w,q[1],q[2]+rzz*w];a.set(o,n);n+=9;a.set([o[0],o[1],o[2],o[6],o[7],o[8],q[0]-rxx*w,q[1],q[2]-rzz*w],n);n+=9};
  const W0=cl(l*.0018,.7,4.5);const run=(p,q,k,w,br)=>{let c=p;for(let i=1;i<=k;i++){const t=i/k,j=(1-t*.4)*26*(br?1:.6),e=i===k?q:[mix(p[0],q[0],t)+rnd(-j,j),mix(p[1],q[1],t),mix(p[2],q[2],t)+rnd(-j,j)];seg(c,e,w*(1-t*.35));if(br&&Math.random()<.35&&i<k-1)run(e,[e[0]+rnd(-130,130),e[1]-rnd(50,130),e[2]+rnd(-130,130)],5,w*.42,false);c=e}};
  run([x+rnd(-90,90),y0+430,z+rnd(-90,90)],[x,y0,z],15,W0,true);
  a.fill(0,n);b.m.geometry.setDrawRange(0,n/3);b.m.geometry.attributes.position.needsUpdate=true;b.t=b.life=.55;b.x=x;b.z=z;b.m.visible=true;
  U.uFl.value.set(x,520,z,calm?.35:1);if(!quiet)Snd.thunder(Math.hypot(x-cam.position.x,z-cam.position.z));return b}

// rain and hail right around the camera
const wrapG=(n,line)=>{const g=new T.BufferGeometry(),s=[],e=[];for(let i=0;i<n;i++){const a=[Math.random(),Math.random(),Math.random()];s.push(...a);e.push(0);if(line){s.push(...a);e.push(1)}}g.setAttribute('position',new T.Float32BufferAttribute(s,3));g.setAttribute('e',new T.Float32BufferAttribute(e,1));return g};
const wrapV=(f,l,pt)=>`attribute float e;uniform float uQ;uniform vec3 uVel;varying float vQ;void main(){vec3 B=vec3(46.,26.,46.);vec3 fall=vec3(-3.,-${f}.,1.5);vec3 c=uEye/B;vec3 o=position-c+fall*uT/B;vec3 p=(fract(o)-.5)*B+uEye;p+=(fall-uVel)*${l}*e;vQ=1.-e*.8;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);${pt?'gl_PointSize=clamp(190./gl_Position.w,2.,15.);':''}}`;
const RU={uQ:{value:0},uVel:{value:V()}},HU={uQ:{value:0},uVel:{value:V()}};
const drops=new T.LineSegments(wrapG(1100,true),mat(wrapV(34,.03),`varying float vQ;uniform float uQ;uniform vec3 uVel;void main(){gl_FragColor=vec4(vec3(.78,.84,.9),vQ*.5*uQ);}`,{transparent:true,depthWrite:false},RU));
const hail=new T.Points(wrapG(420,false),mat(wrapV(26,'0.',true),`varying float vQ;uniform float uQ;uniform vec3 uVel;void main(){vec2 q=gl_PointCoord-.5;float r=length(q);if(r>.5)discard;gl_FragColor=vec4(vec3(.8,.87,.93)*(1.1-q.y*.7-r*.5),uQ);}`,{transparent:true,depthWrite:false},HU));
for(const m of[drops,hail]){m.frustumCulled=false;m.renderOrder=70;m.visible=false;scene.add(fx(m))}

// dust, smoke and splinters
const PN=170,pg=new T.InstancedBufferGeometry();pg.setAttribute('position',dg.attributes.position);pg.setIndex(dg.index);
const pA=new T.InstancedBufferAttribute(new Float32Array(PN*4),4),pB=new T.InstancedBufferAttribute(new Float32Array(PN*4),4);pg.setAttribute('a',pA);pg.setAttribute('b',pB);pg.instanceCount=PN;
const puffM=new T.Mesh(pg,mat(`attribute vec4 a,b;varying vec2 vQ;varying vec4 vB;varying vec3 vW;void main(){vQ=position.xy;vB=b;vW=a.xyz;vec4 mv=viewMatrix*vec4(a.xyz,1.);mv.xy+=position.xy*a.w;gl_Position=projectionMatrix*mv;}`,`varying vec2 vQ;varying vec4 vB;varying vec3 vW;void main(){float r=length(vQ);float n=texture2D(uN,vQ*.2+vW.xz*.03).r;float a=smoothstep(1.,.15,r+(n-.5)*.8)*vB.w;vec3 c=vB.rgb*(uSkyUp+uSunC*.4)*(.8+.3*vQ.y);gl_FragColor=vec4(mix(c,hz(vW-uEye),fogA(length(vW-uEye))),a);}`,{transparent:true,depthWrite:false}));
puffM.frustumCulled=false;puffM.renderOrder=55;scene.add(fx(puffM));
const parts=[...Array(PN)].map(()=>({l:0,m:1}));let pi=0;
function puff(x,y,z,vx,vy,vz,s,gr,life,col,al){const p=parts[pi=(pi+1)%PN];Object.assign(p,{x,y,z,vx,vy,vz,s,gr,l:life,m:life,al});_c.set(col);p.c=[_c.r,_c.g,_c.b]}
function stepParts(dt){for(let i=0;i<PN;i++){const p=parts[i];if(p.l<=0){pA.setW(i,0);pB.setW(i,0);continue}p.l-=dt;const k=Math.exp(-dt*1.6);p.vx*=k;p.vz*=k;p.vy=p.vy*k+dt*.5;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.s+=p.gr*dt;pA.setXYZW(i,p.x,p.y,p.z,p.s);pB.setXYZW(i,p.c[0],p.c[1],p.c[2],p.al*cl(p.l/p.m)*cl((p.m-p.l)*8))}pA.needsUpdate=pB.needsUpdate=true}

// guide arrows laid on the road
const CN=46,chevG=new T.BufferGeometry();chevG.setAttribute('position',new T.Float32BufferAttribute([-2.6,0,1.3, 0,0,-1.3, 0,0,.2, -2.6,0,1.3, 0,0,.2, -2.6,0,2.8, 2.6,0,1.3, 0,0,.2, 0,0,-1.3, 2.6,0,1.3, 2.6,0,2.8, 0,0,.2],3));
const chev=new T.InstancedMesh(chevG,new T.MeshBasicMaterial({color:0xffcf1a,transparent:true,opacity:.92,side:T.DoubleSide,depthWrite:false}),CN);chev.frustumCulled=false;chev.count=0;chev.renderOrder=2;scene.add(fx(chev));

