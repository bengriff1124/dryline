// ===== Setup =====
const $=id=>document.getElementById(id), T=window.THREE;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v, mix=(a,b,t)=>a+(b-a)*t, sm=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)};
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a), pick=a=>a[Math.random()*a.length|0];
const angd=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const HS=(a,b,c=0)=>{let h=(a*374761393+b*668265263+c*2147483647)|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;h=Math.imul(h,1103515245)+12345|0;return((h>>>8)&0xffff)/65536};

// ===== The land: a wavy grid of roads over rolling plains. The same maths runs here and in the shaders. =====
const S=420, CLOUD=340;
let AMP=1;
const wv=(t,k)=>46*Math.sin(t*.0042+k*1.7)+12*Math.sin(t*.0125+k*3.1);
const dwv=(t,k)=>46*.0042*Math.cos(t*.0042+k*1.7)+12*.0125*Math.cos(t*.0125+k*3.1);
const rz=(i,x)=>i*S+wv(x,i), rx=(j,z)=>j*S+wv(z,j+.5);           // z of east-west road i, x of north-south road j
const hgt=(x,z)=>AMP*(7*Math.sin(x*.0043+1.3)*Math.cos(z*.0037)+3.2*Math.sin(x*.011+z*.009)+1.1*Math.sin(z*.021-x*.013));
const isHi=k=>((k%3)+3)%3===0, hw=k=>isHi(k)?8.5:6.5;
const cross=(i,j)=>{let x=j*S,z=i*S;for(let n=0;n<6;n++){x=rx(j,z);z=rz(i,x)}return{x,z}};
// nearest road that also points roughly the way we are heading
function roadAt(x,z,yaw){
  const i=Math.round(z/S),j=Math.round(x/S),d1=z-rz(i,x),d2=x-rx(j,z);
  const a1=Math.atan2(1,-dwv(x,i)), a2=Math.atan2(dwv(z,j+.5),-1);
  const f=(ax,k,d,a)=>{let e=angd(yaw,a);if(Math.abs(e)>Math.PI/2){a+=Math.PI;e=angd(yaw,a)}return{ax,k,d,a,e,hw:hw(k),hi:isHi(k),on:Math.abs(d)<hw(k)+.5}};
  const A=f('x',i,d1,a1),B=f('z',j,d2,a2);
  const s=r=>Math.max(0,Math.abs(r.d)-r.hw)+Math.abs(r.e)*14;
  const best=s(A)<=s(B)?A:B;best.onAny=A.on||B.on;best.gravel=!(A.on&&A.hi||B.on&&B.hi);
  // sideways offset measured to the driver's right
  best.lat=best.ax==='x'?(Math.sin(best.a)>0?best.d:-best.d):(-Math.cos(best.a)<0?best.d:-best.d);
  return best;
}

// ===== Chase days =====
const DAYS=[
 {name:'Smoky Hills, Kansas',risk:'Slight risk',n:2,col:'#ffe066',storms:2,hail:.5,wedge:.05,amp:1,goal:[2000,5000,9000],night:0,
  sun:[-.86,.2,.3],
  crop:['#c9a24a','#d8b65c','#8b9a45','#6f5a3c','#a8a050'],verge:'#8a8a48',dust:'#b79b6c'},
 {name:'Caprock, Texas Panhandle',risk:'Enhanced risk',n:3,col:'#ffb14d',storms:3,hail:.7,wedge:.12,amp:1.15,goal:[2500,6000,11000],night:.25,
  sun:[-.92,.1,.22],
  crop:['#a8523a','#8c4530','#b98a4c','#6e7440','#94603c'],verge:'#8c6a40',dust:'#b0583a'},
 {name:'Sandhills, Nebraska',risk:'Moderate risk',n:4,col:'#ff7a6b',storms:3,hail:1,wedge:.25,amp:1.7,goal:[3000,7500,13000],night:.1,
  sun:[-.7,.35,.5],
  crop:['#5f8a3c','#74993f','#86a24a','#507a3a','#9aa256'],verge:'#6f8a42',dust:'#b9ab82'},
 {name:'Cross Timbers, Oklahoma',risk:'High risk, after dark',n:5,col:'#ff8df0',storms:3,hail:1,wedge:.4,amp:1.1,goal:[4000,9000,15000],night:1,
  sun:[-.8,.18,.4],
  crop:['#5c5a3a','#4d5638','#6a5f3c','#3d3a2c','#565c40'],verge:'#454c34',dust:'#6d6552'}
];

// ===== Renderer: everything is drawn in linear light to an HDR buffer, then developed like film in 12_light.js =====
// Quality level: 2 full, 1 medium, 0 light. The frame loop lowers it on slow phones; every effect must respect it.
const Q={tier:2,on:[]};const setTier=n=>{Q.tier=n;for(const f of Q.on)f(n)};
let R,cam=null,scene=null,W=innerWidth,H=innerHeight,DPR=1;
const noGL=!T||(()=>{try{R=new T.WebGLRenderer({canvas:$('view'),antialias:false,powerPreference:'high-performance'});return !R.capabilities.isWebGL2}catch(e){return true}})();
if(noGL)$('bStart').textContent='3D is off in this browser';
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


// uniforms shared by every shader
const U={uT:{value:0},uN:{value:noiseTex},uAmp:{value:1},uTop:{value:C(0)},uMid:{value:C(0)},uHor:{value:C(0)},uGlow:{value:C(0)},uSun:{value:V(0,1,0)},
  uSunC:{value:C(0)},uSkyUp:{value:C(0)},uSkyDn:{value:C(0)}, // sun colour times strength, and soft light from above and below
  uCd:{value:C(0)},uCt:{value:C(0)},uCrop:{value:[0,1,2,3,4].map(()=>C(0))},uVerge:{value:C(0)},uDust:{value:C(0)},uNight:{value:0},
  uSt:{value:[0,1,2].map(()=>new T.Vector4())},uFl:{value:new T.Vector4(0,0,0,0)},uCar:{value:new T.Vector4()},uEye:{value:V()},uWet:{value:0},
  uShT:{value:noiseTex},uShM:{value:new T.Matrix4()},uShOn:{value:0},uBeam:{value:0}};
const COMMON=`
#define S ${S}.
uniform float uT,uAmp,uNight,uWet,uShOn,uBeam;uniform sampler2D uN,uShT;uniform mat4 uShM;uniform vec3 uTop,uMid,uHor,uGlow,uSun,uSunC,uSkyUp,uSkyDn,uCd,uCt,uVerge,uDust,uEye;uniform vec3 uCrop[5];uniform vec4 uSt[3],uFl,uCar;
float wv(float t,float k){return 46.*sin(t*.0042+k*1.7)+12.*sin(t*.0125+k*3.1);}
float hgt(vec2 p){return uAmp*(7.*sin(p.x*.0043+1.3)*cos(p.y*.0037)+3.2*sin(p.x*.011+p.y*.009)+1.1*sin(p.y*.021-p.x*.013));}
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float isHi(float k){return step(abs(mod(k+.5,3.)-.5),.25);}
vec2 cellOf(vec2 p,out float d1,out float d2,out float i,out float j){i=floor(p.y/S+.5);d1=p.y-i*S-wv(p.x,i);j=floor(p.x/S+.5);d2=p.x-j*S-wv(p.y,j+.5);return vec2(j-step(d2,0.),i-step(d1,0.));}
float cropId(vec2 c,vec2 p){vec2 s=step((c+.5)*S,p);float k=h1(c+7.3);if(k<.35)s.x=0.;else if(k<.7)s.y=0.;return h1(c*2.+s+.5);}
// haze colour toward the horizon in direction d, and how much of it covers something at distance D
vec3 hz(vec3 d){float s=max(dot(normalize(d.xz+1e-4),normalize(uSun.xz)),0.);return mix(uHor,uGlow,pow(s,5.)*.75)*(1.-.28*(1.-s)*(1.-uNight));}
float fogA(float D){return 1.-exp(-pow(D*(.00030+.0016*uWet),1.35));}
vec3 aerial(vec3 c,vec3 e){float D=length(e);return mix(c,hz(e/max(D,1e-3)),fogA(D));}
// light blocked by the storms overhead
float stormShade(vec2 p){float s=1.;for(int k=0;k<3;k++){vec2 q=p-uSt[k].xy;s*=1.-.72*exp(-dot(q,q)/1.1e6)*uSt[k].z;}return s;}
// sun shadow map near the car
float _ud(vec4 v){return dot(v,(255./256.)/vec4(16777216.,65536.,256.,1.));}
float sunShadow(vec3 wp){if(uShOn<.5)return 1.;vec4 s=uShM*vec4(wp,1.);vec3 p=s.xyz/s.w;vec2 b=abs(p.xy-.5);float ed=smoothstep(.5,.42,max(b.x,b.y));if(ed<=0.||p.z>1.)return 1.;
 float r=h1(gl_FragCoord.xy)*6.283,v=0.;for(int i=0;i<6;i++){float a=r+float(i)*2.4,q=sqrt((float(i)+.5)/6.)*2.2/2048.;v+=step(p.z-.0012,_ud(texture2D(uShT,p.xy+vec2(cos(a),sin(a))*q)));}return mix(1.,v/6.,ed);}
float flash(vec3 p){vec3 q=p-uFl.xyz;return uFl.w*exp(-dot(q,q)*1.6e-7);}
// headlights of the player's rig on a surface at wp
vec3 beam(vec3 wp){vec2 v=wp.xz-uCar.xy;float f=dot(v,uCar.zw),s=abs(dot(v,vec2(-uCar.w,uCar.z)));return vec3(1.,.9,.72)*smoothstep(1.5,9.,f)*exp(-max(f,0.)*.024)*smoothstep(1.,.12,s/(2.+max(f,0.)*.36))*uBeam;}
// all light falling on a matte surface: albedo * lightAt(...)
vec3 lightAt(vec3 wp,vec3 N,float sh){float st=stormShade(wp.xz);return uSunC*max(dot(N,uSun),0.)*sh*st*st+mix(uSkyDn,uSkyUp,N.y*.5+.5)*mix(.45,1.,st)+vec3(.8,.82,1.1)*flash(wp)*2.2+beam(wp);}
`;
const mat=(vs,fs,o={},u={})=>new T.ShaderMaterial(Object.assign({uniforms:Object.assign({},U,u),vertexShader:'precision highp float;\n'+COMMON.replace(/float sunShadow[^\n]*\n[^\n]*\n/,'')+vs,fragmentShader:'precision highp float;\n'+COMMON+fs},o));
// hook a built-in three.js material into the same haze, storm shade, lightning and headlights
const world=m=>{m.fog=false;const o=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{Object.assign(s.uniforms,U);
  s.vertexShader='varying vec3 vWp;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
  {vec4 w4=vec4(transformed,1.);
  #ifdef USE_INSTANCING
  w4=instanceMatrix*w4;
  #endif
  vWp=(modelMatrix*w4).xyz;}`);
  s.fragmentShader='varying vec3 vWp;\n'+COMMON+s.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  {float st=stormShade(vWp.xz);reflectedLight.directDiffuse*=st*st;reflectedLight.directSpecular*=st*st;reflectedLight.indirectDiffuse*=mix(.45,1.,st);reflectedLight.indirectSpecular*=mix(.6,1.,st);
  reflectedLight.indirectDiffuse+=diffuseColor.rgb*(vec3(.8,.82,1.1)*flash(vWp)*2.2+beam(vWp)*max(dot(normalize(vNormal),normalize(vViewPosition)),0.));}`)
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
