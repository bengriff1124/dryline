// ===== Storm visuals =====
const towerPts=(()=>{const a=[[0,300],[90,296],[165,290],[205,306],[225,346],[330,372],[560,388],[690,410],[715,450],[620,510],[520,590],[500,680],[540,770],[500,860],[520,950],[640,1040]],b=[[640,1040],[900,1100],[1400,1150],[1950,1185],[2180,1215],[2050,1250],[1300,1300],[620,1345],[0,1360]];
  const f=(l,n)=>new T.SplineCurve(l.map(p=>new T.Vector2(p[0],p[1]))).getPoints(n);return[f(a,46),f(b,22)]})();
const cloudV=`varying float vA,vY;varying vec3 vN,vW;varying vec2 vP;uniform float uG,uI,uK;
void main(){vec3 p=position;float a=uv.x;vA=a;vY=p.y;vec3 nn=normal;
 float n=texture2D(uN,vec2(a*3.+uT*.005+uI,p.y*.0016)).r-.5,n2=texture2D(uN,vec2(a*8.-uT*.007,p.y*.004+.3)).g-.5;
 float k=smoothstep(30.,320.,length(p.xz));p.xz*=1.+(n*.62+n2*.24)*k;p.y+=n2*46.*k+n*30.*k;p.xz*=mix(.3,1.,uG);
 float up=smoothstep(820.,1180.,position.y);p.xz+=vec2(620.,-460.)*up*uG;p.y=mix(mix(420.,p.y,.35+.65*uG),p.y,uG);
 vP=p.xz;vN=normalize(mat3(modelMatrix)*nn);vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const cloudF=`varying float vA,vY;varying vec3 vN,vW;varying vec2 vP;uniform float uG,uI,uK;
void main(){vec3 e=vW-uEye;float D=length(e);vec3 v=e/D,N=normalize(vN);
 float up=smoothstep(960.,1090.,vY),bt=1.-smoothstep(330.,400.,vY);
 vec2 u1=vec2(vA*3.+uT*.009,vY*.0019-vA+uI),u2=vec2(vA*8.+uT*.016,vY*.0052+vA*2.);
 float rr=length(vP);vec2 pu=vP*.00055,pb=vec2(vA*2.+uT*.03+rr*.0016,rr*.0026);
 u1=mix(u1,pu,up);u2=mix(u2,pu*3.7,up);u1=mix(u1,pb,bt);u2=mix(u2,pb*vec2(2.,3.),bt);
 vec2 sh=vec2(.012,.03);float a=texture2D(uN,u1).r*.62+texture2D(uN,u2).g*.38,b=texture2D(uN,u1+sh).r*.62+texture2D(uN,u2+sh*1.6).g*.38;
 float st=sin(vY*.052+vA*12.566+a*7.)*.5+.5;st=mix(.5,st,smoothstep(370.,460.,vY)*(1.-smoothstep(760.,980.,vY)));
 float ud=smoothstep(.1,-.5,N.y);float d=dot(N,uSun)*.5+.5;float l=clamp(d*.95-.18-.1*ud+((a-b)*2.6+(a-.5)*.75)*mix(1.,.42,ud)+(st-.5)*.3,0.,1.);l=pow(l,1.25);
 vec3 c=mix(uCd,uCt,l);c=mix(c,uGlow,.22*l*(1.-uNight));
 c*=mix(.4,1.,smoothstep(300.,700.,vY));c=mix(c,c*vec3(.72,1.08,.92),(1.-smoothstep(380.,620.,vY))*.45);
 float m=texture2D(uN,vP*.0011).a;c*=mix(1.,.72+.5*m,up*step(N.y,.1));
 float F=flash(vW);c+=vec3(.74,.72,1.)*F*(.35+a*.9);
 c=mix(c,hz(v),(1.-exp(-D*.00013))*.9);
 float f=abs(dot(N,v));float al=smoothstep(.03,.42,f+(a-.5)*.7)*smoothstep(0.,.35,uG);gl_FragColor=vec4(c,al*.98);}`;
// funnel: a lathe bent between the ground point and the cloud base
const FG=new T.CylinderGeometry(1,1,1,44,40,true);FG.translate(0,.5,0);
const funV=`varying float vA,vH;varying vec3 vN,vW;uniform vec4 uF;uniform vec4 uO;uniform float uK,uB;
void main(){float h=uv.y;float a=uv.x;vA=a;float yb=${CLOUD}.*(1.-uF.w);float y=mix(yb,${CLOUD+8}.,h);float hh=y/${CLOUD}.;vH=hh;
 float r=mix(uF.x,uF.y,pow(hh,uF.z))*mix(.12,1.,smoothstep(0.,.5,h+uF.w*uF.w))*uK;r*=1.+.16*(texture2D(uN,vec2(a*2.-uT*.5,h*1.4-uT*.12)).r-.5)*2.;
 vec2 c=mix(uO.xy,vec2(0.),smoothstep(0.,1.,hh))+vec2(sin(hh*5.2+uT*.9),cos(hh*4.1+uT*.7))*uB*sin(hh*3.14);
 vec3 n=vec3(position.x,0.,position.z);vec3 p=vec3(position.x*r+c.x,y,position.z*r+c.y);vN=normalize(n);vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const funF=`varying float vA,vH;varying vec3 vN,vW;uniform vec4 uF;uniform vec4 uO;uniform float uK,uB;
void main(){vec3 e=vW-uEye;float D=length(e);vec3 v=e/D;
 float n=texture2D(uN,vec2(vA*2.-uT*.62,vH*1.1+vA-uT*.05)).r*.6+texture2D(uN,vec2(vA*5.-uT*1.1,vH*2.6+vA*2.)).g*.4;
 float m=texture2D(uN,vec2(vA*2.-uT*.62+.06,vH*1.1+vA-uT*.05+.04)).r*.6+texture2D(uN,vec2(vA*5.-uT*1.1+.06,vH*2.6+vA*2.)).g*.4;
 float d=dot(normalize(vN+vec3(0.,.15,0.)),uSun)*.5+.5;float l=clamp(d*.8-.12+(n-m)*2.2+(n-.5)*.6,0.,1.);
 vec3 c=mix(uCd*.72,uCt*.9,l);c=mix(c,uDust*(uSkyUp+uSunC*.3)*(.5+.6*l),(1.-smoothstep(0.,.42,vH))*.72*step(.95,uF.w));
 c+=vec3(.7,.7,1.)*flash(vW)*.7;c=mix(c,hz(v),(1.-exp(-D*.00016))*.85);
 float f=abs(dot(normalize(vN),normalize(vec3(v.x,0.,v.z))));float al=smoothstep(.02,uK>1.1?.95:.34,f+(n-.5)*.4);
 al*=uK>1.1?.34*smoothstep(1.,.6,vH):.97;al*=smoothstep(1.02,.93,vH)*.6+.4;gl_FragColor=vec4(c,al*uO.w);}`;
// debris cloud at the base: soft puffs plus flying boards
const DN=150,dg=new T.InstancedBufferGeometry();{dg.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));dg.setIndex([0,1,2,0,2,3]);const s=new Float32Array(DN*4);for(let i=0;i<s.length;i++)s[i]=Math.random();dg.setAttribute('sd',new T.InstancedBufferAttribute(s,4));dg.instanceCount=DN}
const debV=`attribute vec4 sd;varying vec2 vQ;varying float vK,vL;varying vec3 vW;uniform vec4 uF,uO;
void main(){vQ=position.xy;vK=step(.74,sd.w);float rb=uF.x+9.;float r=mix(rb*(.5+sd.z*1.9),rb*(.8+sd.z*2.4),vK);float a=sd.x*6.283-uT*(2.3-sd.y)*(26./(r+14.)+.35);
 float y=mix(pow(sd.y,1.7)*rb*1.35+rb*.18,8.+fract(sd.y+uT*.09)*rb*4.2,vK);vec3 p=vec3(cos(a)*r+uO.x,y,sin(a)*r+uO.y);
 float s=mix((rb*.42+7.)*(.6+sd.w),.7+sd.z*1.5,vK)*uO.z;vec2 q=position.xy;if(vK>.5){float t=uT*5.*(sd.x+.4)+sd.z*9.;q=vec2(q.x*2.3,q.y*.45*sin(t*1.3));q=mat2(cos(t),sin(t),-sin(t),cos(t))*q;}
 vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vec4 mv=viewMatrix*w;mv.xy+=q*s;vL=.5+.5*cos(a-3.4);gl_Position=projectionMatrix*mv;}`;
const debF=`varying vec2 vQ;varying float vK,vL;varying vec3 vW;uniform vec4 uF,uO;
void main(){vec3 e=vW-uEye;float D=length(e);if(vK>.5){gl_FragColor=vec4(mix(vec3(.12,.1,.09),hz(e),1.-exp(-D*.0004)),uO.z);return;}
 float r=length(vQ);float n=texture2D(uN,vQ*.22+vL).r;float a=smoothstep(1.,.1,r+(n-.5)*.9)*.5;vec3 c=uDust*(uSkyUp+uSunC*.4)*(.42+.62*vL*(.5+n)+.12*vQ.y);c+=vec3(.6,.6,.9)*flash(vW)*.5;
 gl_FragColor=vec4(mix(c,hz(e),(1.-exp(-D*.0003))),a*uO.z);}`;
const rainG=new T.CylinderGeometry(330,390,390,40,1,true);rainG.translate(0,186,0);
const rainV=`varying vec2 vU;varying vec3 vN,vW;uniform float uG;void main(){vU=uv;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const rainF=`varying vec2 vU;varying vec3 vN,vW;uniform float uG;void main(){vec3 e=vW-uEye;float D=length(e);vec3 v=e/D;float s=texture2D(uN,vec2(vU.x*9.,vU.y*.22+uT*.42)).r*.6+texture2D(uN,vec2(vU.x*22.-vU.y*.4,vU.y*.4+uT*.7)).g*.4;
 float f=abs(dot(normalize(vN),v));float a=smoothstep(.0,.9,f)*(.34+.75*s)*smoothstep(1.,.86,vU.y)*uG*.8;vec3 c=mix(uCd*.75,hz(v),.38+.22*s);c+=vec3(.6,.6,.9)*flash(vW)*.7;gl_FragColor=vec4(mix(c,hz(v),1.-exp(-D*.00014)),a);}`;
const SLOT=[0,1,2].map(k=>{
  const o={uG:{value:0},uI:{value:k*.37},uK:{value:1},uF:{value:new T.Vector4(10,60,1.6,0)},uO:{value:new T.Vector4(0,0,0,1)},uB:{value:14}},g=new T.Group();
  const tr={transparent:true,depthWrite:false};
  const A=new T.Mesh(new T.LatheGeometry(towerPts[1],64),mat(cloudV,cloudF,Object.assign({side:T.DoubleSide},tr),o)),B=new T.Mesh(new T.LatheGeometry(towerPts[0],72),mat(cloudV,cloudF,Object.assign({side:T.DoubleSide},tr),o));
  const F1=new T.Mesh(FG,mat(funV,funF,tr,o)),F2=new T.Mesh(FG,mat(funV,funF,tr,Object.assign({},o,{uK:{value:1.7}}))),D=new T.Mesh(dg,mat(debV,debF,tr,o)),Q=new T.Mesh(rainG,mat(rainV,rainF,Object.assign({side:T.DoubleSide},tr),o));
  Q.position.set(430,-6,-330);for(const m of[A,B,F1,F2,D,Q]){m.frustumCulled=false;g.add(m)}fx(g);scene.add(g);g.visible=false;return{g,A,B,F1,F2,D,Q,o}});

function drawStorms(){
  const o=storms.filter(Boolean).map(s=>[Math.hypot(s.x-cam.position.x,s.z-cam.position.z),s]).sort((a,b)=>b[0]-a[0]);
  for(let k=0;k<3;k++){const s=storms[k],q=SLOT[k];q.g.visible=!!s;if(!s){U.uSt.value[k].set(0,0,0,0);continue}
    const y=hgt(s.x,s.z);q.g.position.set(s.x,y*.5,s.z);q.o.uG.value=cl(s.g);U.uSt.value[k].set(s.x,s.z,cl(s.g),0);
    const t=s.tor;q.F1.visible=q.F2.visible=!!t&&t.d>.02;q.D.visible=!!t&&t.str>.01;q.Q.visible=s.g>.4;
    if(t){const e=s.dur-s.t,rope=sm(16,4,e),w=mix(.45,1,t.str)*mix(1,.3,rope);q.o.uF.value.set(t.o.f[0]*w,t.o.f[1]*mix(1,.45,rope),t.o.f[2],t.d);q.o.uO.value.set(t.x-s.x,t.z-s.z,t.str,1);q.o.uB.value=t.o.b*mix(1,2.4,rope)}}
  o.forEach(([d,s],i)=>{const q=SLOT[s.k],b=2+i*12;q.A.renderOrder=b+1;q.B.renderOrder=b+2;const rd=Math.hypot(s.x+430-cam.position.x,s.z-330-cam.position.z);q.Q.renderOrder=rd>d?b+3:b+8;q.F2.renderOrder=b+4;q.F1.renderOrder=b+5;q.D.renderOrder=b+6});
}
