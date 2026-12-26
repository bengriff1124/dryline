// ===== Setup =====
const $=id=>document.getElementById(id), T=window.DRY_FAIL?undefined:window.THREE; // without the models there is only a Try again button
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v, mix=(a,b,t)=>a+(b-a)*t, sm=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)};
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a), pick=a=>a[Math.random()*a.length|0];
const angd=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const HS=(a,b,c=0)=>{let h=(a*374761393+b*668265263+c*2147483647)|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;h=Math.imul(h,1103515245)+12345|0;return((h>>>8)&0xffff)/65536};

// ===== The land: section roads laid over rolling plains. Which roads exist, their class, bends and names come from the
// map of the day (11_roads.js). The same maths runs here and in the shaders. =====
const S=420, CLOUD=340;           // S: one section, a real mile, in game metres
let AMP=1;
const rz=(i,x)=>i*S+Roads.off(0,i,x), rx=(j,z)=>j*S+Roads.off(1,j,z);   // z of east-west road i, x of north-south road j
const hgt=(x,z)=>AMP*(7*Math.sin(x*.0043+1.3)*Math.cos(z*.0037)+3.2*Math.sin(x*.011+z*.009)+1.1*Math.sin(z*.021-x*.013))+Roads.alt(x,z);
// Highway? and half width. Give the axis ('x' east-west, 'z' north-south) and the place t along the road for the true answer;
// with the line number alone it means "somewhere along line k, in either direction".
const isHi=(k,ax,t)=>ax?Roads.cls(ax,k,t)>3:Roads.anyHi(k), hw=(k,ax,t)=>ax?Roads.wid(Roads.cls(ax,k,t)):isHi(k)?8.5:6.5;
const cross=(i,j)=>Roads.cross(i,j);
const roadAt=(x,z,yaw)=>Roads.at(x,z,yaw); // nearest road that also points roughly the way we are heading

// ===== Looks of the land =====
// One entry per kind of country: crops, sun, ground. The first four also hold the four storm risks (RISK below), from slight to high.
// Real towns (data/places.json, put into PLACES by tools/build.sh) each use one of these looks.
const DAYS=[
 {name:'Smoky Hills, Kansas',risk:'Slight risk',n:2,col:'#ffe066',storms:2,hail:.5,wedge:.05,amp:1,goal:[2000,5000,9000],night:0,
  sun:[-.86,.2,.3],
  crop:['#b99c66','#bda57c','#62774a','#75604a','#87875a'],verge:'#7f8252',dust:'#b79b6c'},
 {name:'Caprock, Texas Panhandle',risk:'Enhanced risk',n:3,col:'#ffb14d',storms:3,hail:.7,wedge:.12,amp:1.15,goal:[2500,6000,11000],night:.25,
  sun:[-.92,.1,.22],
  crop:['#80543f','#5f7443','#b08f60','#7d6a42','#8f8458'],verge:'#938455',dust:'#a87c62'},
 {name:'Sandhills, Nebraska',risk:'Moderate risk',n:4,col:'#ff7a6b',storms:3,hail:1,wedge:.25,amp:1.7,goal:[3000,7500,13000],night:.1,
  sun:[-.7,.35,.5],
  crop:['#8f905e','#5f7648','#84895a','#a39f6c','#989263'],verge:'#828a58',dust:'#b9ab82'},
 {name:'Cross Timbers, Oklahoma',risk:'High risk, after dark',n:5,col:'#ff8df0',storms:3,hail:1,wedge:.4,amp:1.1,goal:[4000,9000,15000],night:1,
  sun:[-.8,.18,.4],
  crop:['#77804c','#a89058','#4f6d38','#6b4a3a','#8a8452'],verge:'#71784c',dust:'#8f705a'},
 {name:'High Plains, Colorado',risk:'Slight risk',n:2,col:'#ffe066',storms:2,hail:.85,wedge:.04,amp:1.3,goal:[2200,5500,10000],night:0,
  sun:[-.78,.3,-.42],
  crop:['#c0a262','#8f7354','#8c8f5a','#a69c66','#7f7a45'],verge:'#97905c',dust:'#bfa27a'},
 {name:'Corn Belt, Iowa',risk:'Enhanced risk',n:3,col:'#ffb14d',storms:3,hail:.6,wedge:.16,amp:1.15,goal:[2700,6500,12000],night:.12,
  sun:[-.84,.26,.34],
  crop:['#4c6b34','#5d7d3e','#768a4c','#a8965c','#7f8a52'],verge:'#6d8048',dust:'#a3937a'},
 {name:'Glacial Lakes, South Dakota',risk:'Moderate risk',n:4,col:'#ff7a6b',storms:3,hail:.9,wedge:.22,amp:1.25,goal:[3200,8000,14000],night:.18,
  sun:[-.93,.13,.1],
  crop:['#b9a05e','#54713c','#68824a','#808c55','#98935e'],verge:'#7e8851',dust:'#a9987a'},
 {name:'Grand Prairie, Illinois',risk:'High risk, at dusk',n:5,col:'#ff8df0',storms:3,hail:.9,wedge:.38,amp:.45,goal:[4200,9500,16000],night:.36,
  sun:[-.95,.07,.18],
  crop:['#48663a','#587742','#6f8049','#9c8c5c','#4a3f36'],verge:'#66774a',dust:'#8f8474'}
];
const PLACES=/*PLACES*/[];
const STATES={KS:'Kansas',OK:'Oklahoma',TX:'Texas',NM:'New Mexico',CO:'Colorado',NE:'Nebraska',SD:'South Dakota',ND:'North Dakota',MN:'Minnesota',IA:'Iowa',MO:'Missouri',IL:'Illinois'};
// A chase is a town (its look and its real map) and a risk 0 to 3 (storms, hail, goals). begin(day) without a town gives the look its own risk.
const LAND0=DAYS.map(d=>({...d})),RISK=LAND0.slice(0,4).map(({risk,n,col,storms,wedge,goal,hail})=>({risk:risk.split(',')[0],n,col,storms,wedge,goal,hail}));
const riskNow=()=>DAYS[G.day].n-2;
// The low sun of a storm evening: due west in early April, well north of west by June. sun: an old direction, of which the height is kept.
function sunAt(sun,la,doy){const L=Math.hypot(...sun),y=sun[1]/L,c=Math.sqrt(1-y*y),dec=.4093*Math.sin((doy-81)/365.25*6.2832),f=la/57.2958,az=Math.acos(Math.max(-1,Math.min(1,(Math.sin(dec)-Math.sin(f)*y)/(Math.cos(f)*c))));
  const a=Math.round(az*57.2958/4)*4/57.2958;return[-Math.sin(a)*c,y,-Math.cos(a)*c]} // in steps of 4 degrees, so that the baked cloud light can be kept from one chase to the next
const LANDLA=[38.8,35,42,36,39.3,41.5,44.5,40.3]; // a usual latitude for each kind of country
// doy: day of the year, from the forecast. Without one it is the end of May.
function setToday(day,place=null,lvl=null,doy=null){
  G.place=place;const d=Object.assign(DAYS[day],{sky:day},LAND0[day]);d.sky=day;d.doy=doy;d.la=place?place.la:LANDLA[day];const light=()=>{if(d.night<1)d.sun=sunAt(d.sun,d.la,doy??150)};Fields.dress(day);if(!place)return light();
  Object.assign(d,RISK[lvl],{name:place.n+', '+STATES[place.st],hail:(RISK[lvl].hail+LAND0[day].hail)/2});
  // after dark only on a high risk, dusk only from a moderate one
  const sky=lvl>2?(Math.random()<.5?3:7):day===3||day===7&&lvl<2?5:day;if(sky!==day)Object.assign(d,{sky,night:LAND0[sky].night,sun:LAND0[sky].sun});light()}

// ===== Renderer: everything is drawn in linear light to an HDR buffer, then developed like film in 12_light.js =====
// Quality level: 2 full, 1 medium, 0 light. The frame loop lowers it on slow phones; every effect must respect it.
const Q={tier:2,on:[]};const setTier=n=>{Q.tier=n;for(const f of Q.on)f(n)};
let R,cam=null,scene=null,W=innerWidth,H=innerHeight,DPR=1;
const noGL=!T||(()=>{try{R=new T.WebGLRenderer({canvas:$('view'),antialias:false,powerPreference:'high-performance'});const g=R.getContext();return !R.capabilities.isWebGL2||!g.getExtension('EXT_color_buffer_float')&&!g.getExtension('EXT_color_buffer_half_float')}catch(e){return true}})();
if(noGL)$('bStart').textContent=T?'3D is off in this browser':'Could not load. Tap to try again';if(!T)$('bStart').addEventListener('click',()=>location.reload());
R.outputColorSpace=T.LinearSRGBColorSpace;R.toneMapping=T.NoToneMapping;R.autoClear=false;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.shadowMap.autoUpdate=false;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), C=h=>new T.Color(h); // hex colours become linear automatically
scene=new T.Scene();cam=new T.PerspectiveCamera(70,1,.3,14000);
// layer 0 is solid things, layer 1 is see-through things drawn after the clouds
const fx=o=>{o.traverse(c=>c.layers.set(1));return o};

// tiling noise baked into one texture; every cloud, field and funnel reads it
const noiseTex=(()=>{
  const N=256,d=new Uint8Array(N*N*4);
  const lat=(s,P)=>{const a=new Float32Array(P*P);for(let i=0;i<P*P;i++)a[i]=HS(i%P,i/P|0,s);return a};
  const ch=(s,f0,oct,ridge)=>{const out=new Float32Array(N*N);let amp=1,sum=0;
    for(let o=0;o<oct;o++){const P=f0<<o,L=lat(s+o*7,P);
      for(let y=0;y<N;y++){const fy=y/N*P,y0=fy|0,y1=(y0+1)%P;let ty=fy-y0;ty=ty*ty*(3-2*ty);
        for(let x=0;x<N;x++){const fx=x/N*P,x0=fx|0,x1=(x0+1)%P;let tx=fx-x0;tx=tx*tx*(3-2*tx);
          let v=mix(mix(L[y0*P+x0],L[y0*P+x1],tx),mix(L[y1*P+x0],L[y1*P+x1],tx),ty);
          if(ridge)v=1-Math.abs(v*2-1);out[y*N+x]+=v*amp}}
      sum+=amp;amp*=.52}
    for(let i=0;i<out.length;i++)out[i]/=sum;return out};
  const a=ch(1,4,6),b=ch(9,5,5),c=ch(17,4,5,true);
  // soft round lobes for mammatus
  const pts=[];for(let i=0;i<70;i++)pts.push([HS(i,1,3)*N,HS(i,2,3)*N]);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;let m=1e9;
    for(const p of pts){let dx=Math.abs(p[0]-x),dy=Math.abs(p[1]-y);if(dx>N/2)dx=N-dx;if(dy>N/2)dy=N-dy;const q=dx*dx+dy*dy;if(q<m)m=q}
    const st=v=>cl((v-.5)*1.7+.5)*255;
    d[i*4]=st(a[i]);d[i*4+1]=st(b[i]);d[i*4+2]=st(c[i]);d[i*4+3]=cl(1-Math.sqrt(m)/24)*255}
  const t=new T.DataTexture(d,N,N,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t})();


// stands in for a shadow map until the first one is drawn
const noShadow=(()=>{const d=new T.DepthTexture(1,1,T.UnsignedIntType);d.compareFunction=T.LessEqualCompare;d.needsUpdate=true;return d})();
// uniforms shared by every shader
const U={uT:{value:0},uN:{value:noiseTex},uAmp:{value:1},uTop:{value:C(0)},uMid:{value:C(0)},uHor:{value:C(0)},uGlow:{value:C(0)},uSun:{value:V(0,1,0)},
  uSunC:{value:C(0)},uSkyUp:{value:C(0)},uSkyDn:{value:C(0)}, // sun colour times strength, and soft light from above and below
  uCd:{value:C(0)},uCt:{value:C(0)},uCrop:{value:[0,1,2,3,4].map(()=>C(0))},uVerge:{value:C(0)},uDust:{value:C(0)},uNight:{value:0},
  uSt:{value:[0,1,2].map(()=>new T.Vector4())},uFl:{value:new T.Vector4(0,0,0,0)},uCar:{value:new T.Vector4()},uEye:{value:V()},uWet:{value:0},
  uShT:{value:noShadow},uShF:{value:noShadow},uShD:{value:noiseTex},uShM:{value:new T.Matrix4()},uShG:{value:new T.Matrix4()},uShP:{value:V(1,1,1)},uShQ:{value:V(1,1,1)},uShN:{value:0},uBeam:{value:0},
  uSH:{value:[...Array(9)].map(()=>V())},uFlk:{value:1},uHl:{value:V(1,.93,.8)},uEnvI:{value:1},uDusty:{value:.3},uDustL:{value:C(0)},uTw:{value:[0,1,2].map(()=>new T.Vector4(0,0,0,1))},
  uLmp:{value:V()},uLmD:{value:V(0,0,-1)},uTail:{value:new T.Vector4()},uZ:{value:noiseTex},uRes:{value:new T.Vector2(1,1)},uZOn:{value:0},
  uRd:{value:null},uFt:{value:null},uMap:{value:new T.Vector4(1,1,1,1)}}; // roads, land features and size of the map, see 11_roads.js
const COMMON=`
#define S ${S}.
uniform float uT,uAmp,uNight,uWet,uBeam,uFlk,uEnvI,uDusty;uniform sampler2D uN;uniform vec3 uHl,uTop,uMid,uHor,uGlow,uSun,uSunC,uSkyUp,uSkyDn,uCd,uCt,uVerge,uDust,uEye;uniform vec3 uCrop[5];uniform vec4 uSt[3],uFl,uCar,uTw[3],uTail;uniform vec3 uSH[9],uDustL,uLmp,uLmD;
uniform highp sampler2D uRd,uFt;uniform vec4 uMap;
// creek, railway and lake as signed distances in metres (a creek's bank is at 4), and how far the ground is raised
vec4 landAt(vec2 p){return textureLod(uFt,p*uMap.zw,0.);}
float hgt(vec2 p){return landAt(p).a+uAmp*(7.*sin(p.x*.0043+1.3)*cos(p.y*.0037)+3.2*sin(p.x*.011+p.y*.009)+1.1*sin(p.y*.021-p.x*.013));}
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
// sideways offset of a road from its section line, u along the section: a smooth curve, or an S-bend inside a window
float rOff(vec4 q,float u){if(q.w>500.){u=clamp((u-.5)/(q.w-1000.)+.5,0.,1.);return mix(q.x,q.z,u*u*(3.-2.*u));}float v=1.-u;return q.x*v*v*(1.+2.*u)+q.z*u*u*(1.+2.*v)+(q.y*v-q.w*u)*u*v;}
// The field (cell) at p, and the nearest road each way: d1 to east-west road i, d2 to north-south road j (huge where there is none, rounded off where it ends).
// Also sets the class of both (0 none, 1 dirt, 2 gravel, 3 paved, 4 highway), their half widths, the distance to the bare section lines,
// and gS, 1 in the quarter south-east of the nearest crossing.
float gC1,gC2,gW1,gW2,gR1,gR2,gS;
vec2 cellOf(vec2 p,out float d1,out float d2,out float i,out float j){vec2 f=p/S,g=floor(f);i=floor(f.y+.5);j=floor(f.x+.5);
 float mi=mod(i+.5,uMap.y),mj=mod(j+.5,uMap.x);
 d1=p.y-i*S-rOff(texelFetch(uRd,ivec2(mod(g.x+.5,uMap.x),mi),0),f.x-g.x);d2=p.x-j*S-rOff(texelFetch(uRd,ivec2(mj,mod(g.y+.5,uMap.y)+uMap.y),0),f.y-g.y);
 vec2 c=vec2(j-step(d2,0.),i-step(d1,0.));gR1=abs(d1);gR2=abs(d2);gS=step(0.,d1)*step(0.,d2);
 vec4 n=texelFetch(uRd,ivec2(mj,mi+uMap.y*2.),0);vec2 q=p-vec2(j,i)*S-n.yz;vec4 k=floor(mod(n.x/vec4(1.,8.,64.,512.),8.)+.01);
 float o1,o2;if(q.x>0.){gC1=k.x;o1=k.y;}else{gC1=k.y;o1=k.x;}if(q.y>0.){gC2=k.w;o2=k.z;}else{gC2=k.z;o2=k.w;}
 if(gC1<.5){float s=d1<0.?-1.:1.;gC1=o1;d1=o1>.5?s*length(vec2(d1,q.x*1.6)):s*1e3;}
 if(gC2<.5){float s=d2<0.?-1.:1.;gC2=o2;d2=o2>.5?s*length(vec2(d2,q.y*1.6)):s*1e3;}
 gW1=gC1>3.5?8.5:6.5;gW2=gC2>3.5?8.5:6.5;return c;}
float cropId(vec2 c,vec2 p){vec2 s=step((c+.5)*S,p);float k=h1(c+7.3);if(k<.35)s.x=0.;else if(k<.7)s.y=0.;return h1(c*2.+s+.5);}
// haze colour toward the horizon in direction d, and how much of it covers something at ground level at distance D
vec3 hz(vec3 d){float s=max(dot(normalize(d.xz+1e-4),normalize(uSun.xz)),0.);vec3 c=mix(uHor,uGlow,pow(s,5.)*.75)*(1.-.28*(1.-s)*(1.-uNight));return mix(c,vec3(.9,1.,1.04)*dot(c,vec3(.17,.33,.11)),uWet*.8);}
float fogA(float D){return 1.-exp(-pow(D*(.00026+.0017*uWet),1.3));}
// haze over a colour c seen along the vector e: clear air that thins with height, a low layer of field dust, and the dust drawn in by a tornado
vec3 aerial(vec3 c,vec3 e){float D=length(e);vec3 d=e/max(D,1e-3);
 float k=max(e.y,1.)/320.,g=max(abs(e.y),.5)/10.;
 float a=pow(D*(.00026+.0017*uWet),1.3)*(1.-exp(-k))/k,b=D*uDusty*.0004*(1.-exp(-g))/g;
 for(int i=0;i<3;i++){vec4 w=uTw[i];if(w.z<=0.)continue;vec2 q=w.xy-uEye.xz;float t=clamp(dot(q,d.xz),0.,D);q-=d.xz*t;b+=w.z*exp(-dot(q,q)/(w.w*w.w)-max(uEye.y+d.y*t,0.)/(w.w*.45));}
 return mix(c,mix(hz(d),uDustL,b/(a+b+1e-4)),1.-exp(-a-b));}
// sky light left under the storm bases: 1 in the open
float stormShade(vec2 p){float s=1.;for(int k=0;k<3;k++){vec2 q=p-uSt[k].xy;s*=1.-.72*exp(-dot(q,q)/9.e5)*uSt[k].z;}return s;}
// direct sun left at p: storm towers throw long shadows away from the sun, bases dim it, small clouds drift over the fields
float sunVis(vec2 p){float l=length(uSun.xz),tn=uSun.y/l,v=1.;vec2 s=uSun.xz/l;
 for(int k=0;k<3;k++){if(uSt[k].z<=0.)continue;vec2 q=uSt[k].xy-p;float t=dot(q,s),lat=abs(q.x*s.y-q.y*s.x);
  v*=1.-uSt[k].z*.94*smoothstep(760.,360.,lat)*smoothstep(-420.,240.,t)*(1.-smoothstep(900.,1700.,t*tn));}
 float n=texture2D(uN,vec2(dot(p,s)*.00016-uT*.0006,dot(p,vec2(-s.y,s.x))*.0004)).r;
 return v*mix(.24,1.,smoothstep(.30,.47,n));}
// light from the sky on a matte surface facing n, from the captured sky (spherical harmonics, see Env)
vec3 ambient(vec3 n){return max(uSH[0]+uSH[1]*n.y+uSH[2]*n.z+uSH[3]*n.x+uSH[4]*(n.x*n.y)+uSH[5]*(n.y*n.z)+uSH[6]*(3.*n.z*n.z-1.)+uSH[7]*(n.x*n.z)+uSH[8]*(n.x*n.x-n.y*n.y),vec3(0.));}
// lightning: strength at p, and what it adds to a surface
float flash(vec3 p){vec3 q=p-uFl.xyz;return uFl.w*uFlk*mix(.38,.7,uNight)/(1.+dot(q,q)*3.4e-7);}
vec3 flashL(vec3 p,vec3 n){return vec3(.8,.85,1.08)*flash(p)*(.25+1.3*max(dot(n,normalize(uFl.xyz-p)),0.));}
// light of the player's rig at wp: two headlamps with a hot spot and a wide spill, and the glow of the tail lamps
vec3 beam(vec3 wp){vec3 c=vec3(0.),r=wp-uTail.xyz;float q=dot(r,r);if(q<60.)c+=vec3(1.,.055,.02)*uTail.w/(1.+q*1.4)*(1.-q/60.);
 if(uBeam<.01)return c;r=wp-uLmp;float f=dot(r,uLmD);if(f<.05||f>260.)return c;
 vec3 R=normalize(vec3(-uLmD.z,0.,uLmD.x));float s=dot(r,R),y=dot(r,cross(R,uLmD))/f,a=0.;
 for(int k=0;k<2;k++){float x=(s+(k==0?-.68:.68))/f;a+=exp(-x*x*15.-(y+.028)*(y+.028)*300.)+.2*exp(-x*x*2.8-y*y*16.);}
 return c+uHl*a*uBeam*smoothstep(.1,2.5,f)/(1.+f*f*.0017);}
#ifdef VERT
precision highp sampler2DShadow;uniform sampler2DShadow uShT,uShF;uniform mat4 uShM,uShG;uniform vec3 uShP,uShQ;uniform int uShN;
// the same shadow maps with one soft tap each, for plants lit per vertex
float shV(vec3 wp){if(uShN<1)return 1.;vec3 p=(uShM*vec4(wp,1.)).xyz;vec2 b=abs(p.xy-.5);if(max(b.x,b.y)<.48)return texture(uShT,vec3(p.xy,p.z-.12/uShP.x));p=(uShG*vec4(wp,1.)).xyz;b=abs(p.xy-.5);if(max(b.x,b.y)<.48&&p.z<1.)return texture(uShF,vec3(p.xy,p.z-.5/uShQ.x));return 1.;}
#else
// sun shadow: a sharp map near the car with a penumbra that widens with distance from the caster, and a coarse far map for farms and trees
precision highp sampler2D;precision highp sampler2DShadow;uniform sampler2DShadow uShT,uShF;uniform sampler2D uShD;uniform mat4 uShM,uShG;uniform vec3 uShP,uShQ;uniform int uShN;
float _ud(vec4 v){return dot(v,(255./256.)/vec4(16777216.,65536.,256.,1.));}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float sunShadow(vec3 wp){if(uShN<1)return 1.;
 vec3 p=(uShM*vec4(wp,1.)).xyz;vec2 b=abs(p.xy-.5);float ed=smoothstep(.5,.45,max(b.x,b.y)),r=ign(gl_FragCoord.xy)*6.2832,v=1.;
 if(ed>0.){float z=p.z-.035/uShP.x,w=.045,n=0.,m=0.;vec2 u=1./uShP.yz;
  if(uShN>5){for(int i=0;i<4;i++){float a=r+float(i)*1.571,q=.06+.26*float(i),d=_ud(texture2D(uShD,p.xy+vec2(cos(a),sin(a))*q*u));if(d<z){m+=d;n+=1.;}}
   if(n>0.)w=clamp((z-m/n)*uShP.x*.013,.014,.75);}w=max(w,uShP.z*.0010);
  int N=uShN>5&&n<1.?3:uShN;float c=0.;for(int i=0;i<N;i++){float a=r+float(i)*2.4,q=sqrt((float(i)+.5)/float(N))*w;c+=texture(uShT,vec3(p.xy+vec2(cos(a),sin(a))*q*u,z));}v=c/float(N);}
 if(ed<1.){p=(uShG*vec4(wp,1.)).xyz;b=abs(p.xy-.5);float ef=smoothstep(.5,.42,max(b.x,b.y)),c=1.;if(ef>0.&&p.z<1.){float z=p.z-.3/uShQ.x;vec2 u=.42/uShQ.yz;c=0.;
   for(int i=0;i<3;i++){float a=r+float(i)*2.094,q=.4+.3*float(i);c+=texture(uShF,vec3(p.xy+vec2(cos(a),sin(a))*q*u,z));}c=mix(1.,c/3.,ef);}
  v=mix(c,v,ed);}
 return v;}
#endif
// sky light left on the ground under the player's rig
float underRig(vec3 wp){vec2 v=wp.xz-uCar.xy;if(dot(v,v)>25.)return 1.;vec2 b=max(abs(vec2(dot(v,vec2(-uCar.w,uCar.z)),dot(v,uCar.zw)))-vec2(.7,2.3),0.);return 1.-.86*exp(-dot(b,b)*3.2)*smoothstep(1.,.1,abs(wp.y-uTail.y+.95));}
// all light falling on a matte surface: albedo * lightAt(...)
vec3 beamL(vec3 wp,vec3 N){return beam(wp)*(.3+.9*max(dot(N,normalize(uLmp-wp)),0.));}
vec3 lightAt(vec3 wp,vec3 N,float sh){return uSunC*max(dot(N,uSun),0.)*sh*sunVis(wp.xz)+ambient(N)*mix(.5,1.,stormShade(wp.xz))*underRig(wp)+flashL(wp,N)+beamL(wp,N);}
`;
// phones refuse a program whose two stages declare the same uniform with different precision, so both start alike (tools/shader_test.py checks)
const mat=(vs,fs,o={},u={})=>new T.ShaderMaterial(Object.assign({uniforms:Object.assign({},U,u),vertexShader:'precision highp float;precision highp sampler2D;\n#define VERT\n'+COMMON+vs,fragmentShader:'precision highp float;precision highp sampler2D;\n'+COMMON+fs},o));
// hook a built-in three.js material into the same haze, storm shade, lightning and headlights
const world=m=>{m.fog=false;const o=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{Object.assign(s.uniforms,U);
  s.vertexShader='varying vec3 vWp;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
  {vec4 w4=vec4(transformed,1.);
  #ifdef USE_INSTANCING
  w4=instanceMatrix*w4;
  #endif
  vWp=(modelMatrix*w4).xyz;}`);
  s.fragmentShader='varying vec3 vWp;\n#ifndef SUNOFF\n#define SUNOFF wNw*.08\n#endif\n'+COMMON+s.fragmentShader
  // sky light comes from the same captured sky as in the custom shaders
  .replace('#include <lights_fragment_maps>',`vec3 wNw=inverseTransformDirection(geometryNormal,viewMatrix);
  ${T.ShaderChunk.lights_fragment_maps.replace(/iblIrradiance \+= [^;]+;/,'')}
  #if defined(RE_IndirectDiffuse)
  #ifdef STANDARD
  iblIrradiance+=PI*ambient(wNw);
  #else
  irradiance+=PI*ambient(wNw);
  #endif
  #endif
  #if defined(RE_IndirectSpecular)
  radiance*=uEnvI;clearcoatRadiance*=uEnvI;
  #endif
  //ENVHOOK`)
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  {float st=mix(.5,1.,stormShade(vWp.xz)),sv=sunVis(vWp.xz)*sunShadow(vWp+SUNOFF);
  reflectedLight.directDiffuse*=sv;reflectedLight.directSpecular*=sv;reflectedLight.indirectDiffuse*=st;reflectedLight.indirectSpecular*=st;
  #ifdef USE_CLEARCOAT
  clearcoatSpecularDirect*=sv;clearcoatSpecularIndirect*=st;
  #endif
  reflectedLight.indirectDiffuse+=material.diffuseColor*(flashL(vWp,wNw)+beamL(vWp,wNw));}`)
  .replace('#include <fog_fragment>','gl_FragColor.rgb=aerial(gl_FragColor.rgb,vWp-uEye);');if(o)o(s,r)};return m};

// ===== Little model kit: coloured primitives merged into one geometry =====
const _m=new T.Matrix4(),_q=new T.Quaternion(),_e=new T.Euler(),_v=V(),_s=V(1,1,1),_c=C(0);
const P=(g,c,x=0,y=0,z=0,rxx=0,ry=0,rzz=0,sx=1,sy=1,sz=1)=>{g=g.index?g.toNonIndexed():g.clone();_e.set(rxx,ry,rzz);_m.compose(V(x,y,z),_q.setFromEuler(_e),V(sx,sy,sz));g.applyMatrix4(_m);
  _c.set(c);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([_c.r,_c.g,_c.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g};
const merge=l=>{const o=new T.BufferGeometry();for(const k of['position','normal','color']){const n=l.reduce((s,g)=>s+g.attributes[k].array.length,0),a=new Float32Array(n);let q=0;for(const g of l){a.set(g.attributes[k].array,q);q+=g.attributes[k].array.length}o.setAttribute(k,new T.BufferAttribute(a,3))}return o};
const box=(w,h,d)=>new T.BoxGeometry(w,h,d), cyl=(a,b,h,n=12)=>new T.CylinderGeometry(a,b,h,n), sph=(r,a=12,b=8)=>new T.SphereGeometry(r,a,b), cone=(r,h,n=12)=>new T.ConeGeometry(r,h,n);
const ext=(pts,w,bev=0)=>{const s=new T.Shape();pts.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));const g=new T.ExtrudeGeometry(s,{depth:w-bev*2,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:2,curveSegments:4});g.translate(0,0,-(w-bev*2)/2);return g};

// painted metal, wood and the like, coloured per vertex
const pbr=o=>world(new T.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:.8,metalness:0},o)));
const lam=pbr({roughness:.9}), pho=o=>world(new T.MeshPhysicalMaterial(Object.assign({vertexColors:true,roughness:.42,metalness:.1,clearcoat:.8,clearcoatRoughness:.12},o)));
