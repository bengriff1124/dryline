// ===== Storm visuals =====
// Supercells, tornadoes, debris clouds and rain cores are one ray-marched volume.
//  1. At start-up the GPU fills a small tiling 3D noise (N3) and a 128x128x80 model of a supercell (V0: distance to the cloud surface).
//  2. For each chase day a second volume (V1) adds baked sunlight: distance, long-range sun visibility, openness to the sky, slope toward the sun.
//     All storms share this model (they grow in the same wind, so they lean the same way); size and the moving detail differ.
//  3. Every frame a reduced-size pass sphere-traces to the cloud and takes small steps only inside it, stops at solid objects,
//     is averaged with the last frames and is blended over the scene with the full-size depth buffer keeping edges sharp.
const VOL=`
#define VX 3000.
#define VK 2.
#define VY0 160.
#define VY1 1440.
// metres around the storm axis to texture space and back; finer near the middle
vec3 toV(vec3 p){vec2 t=clamp(p.xz/VX,-1.,1.);vec2 w=t*(1.+VK)/(1.+VK*abs(t));return vec3(.5+.5*w,(p.y-VY0)/(VY1-VY0));}
vec3 frV(vec3 u){vec2 w=u.xy*2.-1.;vec2 t=w/((1.+VK)-VK*abs(w));return vec3(t.x*VX,mix(VY0,VY1,u.z),t.y*VX);}
float dec(float r){return r*640.-128.;}
#define SHEAR vec2(.8,-.6)
`;
const Vol=(()=>{
  const sc=new T.Scene(),oc=new T.OrthographicCamera(-1,1,1,-1,0,1),qd=new T.Mesh(new T.PlaneGeometry(2,2));qd.frustumCulled=false;sc.add(qd);
  const full='varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const m3=(f,u)=>new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:full,fragmentShader:'precision highp float;precision highp int;precision highp sampler3D;varying vec2 vU;uniform float uZ3;layout(location=0) out vec4 o0;\n'+f,uniforms:Object.assign({uZ3:{value:0}},u),depthTest:false,depthWrite:false});
  const r3=(w,h,d,wrap)=>{const t=new T.WebGL3DRenderTarget(w,h,d,{depthBuffer:false});const x=t.texture;x.format=T.RGBAFormat;x.type=T.UnsignedByteType;x.minFilter=x.magFilter=T.LinearFilter;x.wrapS=x.wrapT=x.wrapR=wrap;return t};
  const fill=(m,t)=>{qd.material=m;const old=R.getRenderTarget();for(let z=0;z<t.depth;z++){m.uniforms.uZ3.value=(z+.5)/t.depth;R.setRenderTarget(t,z);R.render(sc,oc)}R.setRenderTarget(old)};
  const N3=r3(64,64,64,T.RepeatWrapping),V0=r3(128,128,80,T.ClampToEdgeWrapping),V1=r3(128,128,80,T.ClampToEdgeWrapping);
  // N3: R round billows in three sizes, G smooth noise, B one size of round lobes, A a second smooth noise
  const noise=m3(`
uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 h3(ivec3 c,int P,int s){c=((c%P)+P)%P;return vec3(pcg(uvec3(c+ivec3(s*131,s*57,s*17))))/4294967295.;}
float wor(vec3 p,int P,int s){vec3 q=p*float(P),f=fract(q);ivec3 c=ivec3(floor(q));float m=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){ivec3 o=ivec3(x,y,z);vec3 r=vec3(o)+h3(c+o,P,s)-f;m=min(m,dot(r,r));}return clamp(1.-m,0.,1.);}
float per(vec3 p,int P,int s){vec3 q=p*float(P),f=fract(q),u=f*f*f*(f*(f*6.-15.)+10.);ivec3 c=ivec3(floor(q));float v=0.;for(int i=0;i<8;i++){ivec3 o=ivec3(i&1,(i>>1)&1,i>>2);vec3 g=h3(c+o,P,s)*2.-1.,k=mix(1.-u,u,vec3(o));v+=dot(g,f-vec3(o))*k.x*k.y*k.z;}return v;}
void main(){vec3 p=vec3(vU,uZ3);
 float r=wor(p,4,1)*.6+wor(p,8,2)*.27+wor(p,16,3)*.13;
 float g=.5+(per(p,4,4)+per(p,8,5)*.5+per(p,16,6)*.27)*.85;
 float a=.5+(per(p,3,7)+per(p,6,8)*.5+per(p,12,9)*.3)*.85;
 o0=vec4(r,g,wor(p,4,10),a);}`,{});
  // V0: the supercell itself. x east, y up, z south, storm axis at 0,0. Heights in metres above ground.
  const shape=m3(VOL+`uniform sampler3D uN3;
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float cap(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 q=p-a,l=b-a;float t=clamp(dot(q,l)/dot(l,l),0.,1.);return length(q-l*t)-mix(r1,r2,t);}
float shape(vec3 p){
 vec3 wv=vec3(texture(uN3,p/2100.).g,texture(uN3,p/2100.+.37).g,texture(uN3,p/2100.+.71).a)-.5;
 float hi=smoothstep(400.,720.,p.y);vec3 q=p+wv*vec3(240.,70.,240.)*mix(.25,1.,hi);
 float r0=length(p.xz),an0=atan(p.z,p.x);
 // main updraft: a broad skirt at mid level, a waist, then a flare into the anvil; it leans with the wind
 vec2 ax=SHEAR*max(p.y-520.,0.)*.22;float r=length(q.xz-ax),y=q.y;
 float R=545.+80.*exp(-pow((y-455.)/62.,2.))-90.*smoothstep(520.,700.,y)+60.*smoothstep(760.,900.,y)+120.*smoothstep(930.,1120.,y);
 // clear slot: a bright notch cut into the base around the wall cloud on its south-west side
 float slot=smoothstep(.95,.35,abs(mod(an0-2.3+3.1416,6.2832)-3.1416))*smoothstep(225.,280.,r0)*smoothstep(470.,380.,r0);
 float base=346.+(wv.x+wv.z)*40.+62.*slot;
 float d=smax(r-R,base-p.y,46.);d=smax(d,y-1235.,140.);
 {vec3 o=(q-vec3(ax.x,1175.,ax.y))/vec3(350.,195.,350.);d=smin(d,(length(o)-1.)*200.,110.);}
 // forward flank: the broad raining mass downwind
 {float f=length((q.xz-vec2(500.,-385.))*vec2(1.,1.));f=smax(f-590.+90.*smoothstep(600.,1000.,y),405.+wv.y*70.-p.y,70.);d=smin(d,smax(f,y-1110.,120.),120.);}
 // flanking line: a ridge of younger towers stepping down to the south
 vec2 fd=vec2(-.42,.907);float fs=dot(q.xz,fd),fc=dot(q.xz,vec2(fd.y,-fd.x))+60.*sin(fs*.006);
 float step_=fs+90.*sin(fs*.0195),fl=smax(abs(fc)-(215.-.085*fs),q.y-max(1010.-.46*step_,455.),70.);
 fl=smax(fl,366.+.03*fs-p.y,36.);fl=smax(fl,max(fs-1180.,-fs),110.);d=smin(d,fl,80.);
 float flank=smoothstep(540.,760.,fs);
 // boiling cauliflower on everything that is rising
 float b1=texture(uN3,(p+wv*160.)/1650.).b,b2=texture(uN3,p/820.+.21).b,b3=texture(uN3,p/440.+.4).r;
 float hv=smoothstep(430.,700.,p.y+max(r0-560.,0.)*.5)*(1.-.75*smoothstep(1130.,1230.,p.y));
 d-=hv*((b1-.66)*230.*(1.-.45*flank)+(b2-.66)*120.+(b3-.62)*46.);
 // anvil: spreads downwind, thins to a feathered edge
 {float a=dot(p.xz,SHEAR)-260.,b=dot(p.xz,vec2(.6,.8));float fib=texture(uN3,vec3(a/4200.,.3,b/2300.)).g-.5,fb2=texture(uN3,vec3(a/5200.,.6,b/520.)).g-.5;
  float e=length(vec2(a/(a>0.?2350.:1120.),b/1480.))+fib*.17+fb2*.06;
  float half_=mix(125.,62.,smoothstep(.1,1.,e)),mid=mix(1155.,1215.,smoothstep(.0,1.,e));
  float s=smax(abs(p.y-mid)-half_,(e-1.)*900.,60.);d=smin(d,s,150.);}
 // wall cloud hanging below the base, its tail reaching toward the rain
 {float a=an0*2.+r0*.01;float wr=mix(120.,232.,smoothstep(262.,345.,p.y))+(texture(uN3,p/520.).g-.5)*110.;
  float w=smax(r0-wr,268.+(texture(uN3,p/390.+.5).g-.5)*70.-p.y,34.);d=smin(d,smax(w,p.y-420.,30.),58.);
  vec3 t=p+(texture(uN3,p/600.+.13).g-.5)*vec3(0.,60.,90.);d=smin(d,cap(t,vec3(170.,306.,-60.),vec3(560.,344.,-190.),50.,16.),46.);}
 return d;}
void main(){o0=vec4(clamp((shape(frV(vec3(vU,uZ3)))+128.)/640.,0.,1.),0.,0.,1.);}`,{uN3:{value:N3.texture}});
  // V1: light, marched through V0
  const light=m3(VOL+`uniform sampler3D uV0;uniform vec3 uSun;
float D(vec3 p){return p.y>VY1?400.:dec(texture(uV0,toV(p)).r);}
float rho(vec3 p){return clamp(-D(p)/70.+.1,0.,1.)*step(p.y,VY1);}
void main(){vec3 p=frV(vec3(vU,uZ3));float d=D(p);vec3 s=normalize(uSun);
 float t=34.,ds=30.,a=0.;for(int i=0;i<18;i++){a+=rho(p+s*t)*ds;t+=ds;ds*=1.17;}
 float sk=0.;for(int k=0;k<6;k++){float f=float(k)*1.0472;vec3 o=k==5?vec3(0.,1.,0.):normalize(vec3(cos(f*1.2),.62,sin(f*1.2)));float u=40.,h=0.,w=60.;for(int i=0;i<6;i++){h+=rho(p+o*u)*w;u+=w;w*=1.4;}sk+=exp(-h*.0052);}
 float n=(D(p+s*46.)-D(p-s*30.))/76.;
 o0=vec4(clamp((d+128.)/640.,0.,1.),exp(-a*.0062),sk/6.,clamp(n*.5+.5,0.,1.));}`,{uV0:{value:V0.texture},uSun:U.uSun});
  let made=false,key='';
  // rebuilds only what changed: the shape once, the light when the sun moves
  const ready=()=>{if(!made){fill(noise,N3);fill(shape,V0);made=true}const k=U.uSun.value.toArray().map(v=>v.toFixed(3)).join();if(k!==key){key=k;fill(light,V1)}};
  return{N3,V1,ready,reset(){made=false;key=''}}})();

// ----- the march -----
const stormU={uVo:{value:Vol.V1.texture},uN3:{value:Vol.N3.texture},uDep:{value:null},uCw:{value:new T.Matrix3()},uPj:{value:new T.Vector4()},uRs:{value:new T.Vector4()},
  // per storm, nearest first: eye relative to the storm (w: exists), scale (across, up, erosion, density), funnel shape, funnel place, ground height / spin / debris / dust, flicker inside the cloud
  uS:{value:[0,1,2].map(()=>new T.Vector4())},uSg:{value:[0,1,2].map(()=>new T.Vector4())},uF:{value:[0,1,2].map(()=>new T.Vector4())},uO:{value:[0,1,2].map(()=>new T.Vector4())},uX:{value:[0,1,2].map(()=>new T.Vector4())},uGl:{value:[0,1,2].map(()=>new T.Vector4())},uId:{value:new T.Vector3()}};
const marchF=VOL+SKYLIB+`
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
uniform highp sampler3D uVo,uN3;uniform sampler2D uDep;uniform mat3 uCw;uniform vec4 uPj,uRs;uniform vec4 uS[3],uSg[3],uF[3],uO[3],uX[3],uGl[3];uniform vec3 uId;
vec4 F,O,X,Sg,Gl;float Id,fib; // fib: combed ice, thins the anvil without tearing it
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float far(vec2 u){float z=texture2D(uDep,u).r;return z>=.99999?1e5:uPj.z*uPj.w/(uPj.w-z*(uPj.w-uPj.z));}
// how far the fine cloud detail pushes the smooth surface outward at p (storm space, metres)
float bump(vec3 p,float near){
 float r=length(p.xz),lam=(1.-smoothstep(500.,660.,p.y))*(1.-smoothstep(600.,860.,r)*smoothstep(400.,520.,p.y)),o=0.;fib=1.;
 float ea=smoothstep(1010.,1120.,p.y)*smoothstep(420.,760.,length(p.xz-SHEAR*150.));
 float con=(1.-lam)*(1.-ea);
 if(lam>.01){ // smooth rotating base and mid-level: spiral streaks and stacked plates
  float a=uT*.05-1.15*log(r*.004+.35); // counterclockwise seen from above, like nearly every storm north of the equator
  vec4 n=texture(uN3,vec3(rot(a)*p.xz/1000.,p.y/420.+Id));
  float pl=(p.y+n.g*120.+n.a*50.)/54.;pl=fract(pl);pl=smoothstep(0.,.62,pl)*smoothstep(1.,.8,pl); // lipped plates
  vec4 m=texture(uN3,vec3(rot(a*1.6)*p.xz/360.,p.y/120.+Id));
  float w=near>.02?texture(uN3,vec3(rot(a*.8)*p.xz,p.y*1.6)/118.+Id).r-.62:0.;o+=lam*(1.-.55*smoothstep(560.,900.,r))*((n.g-.5)*95.+(m.g-.5)*42.*(.5+near)+w*15.*near+(pl-.5)*30.*smoothstep(372.,420.,p.y));}
 if(con>.01){ // boiling convection, drifting upward
  vec3 q=vec3(rot(uT*.02)*p.xz,p.y-uT*7.)/520.+Id;float n=texture(uN3,q).r;float f=near>.02?texture(uN3,q*3.7+.3).r:.62;
  o+=con*((n-.62)*120.+(f-.62)*34.*near);}
 if(ea>.01){ // anvil: combed ice on top, hanging pouches underneath
  float a=dot(p.xz,SHEAR),b=dot(p.xz,vec2(.6,.8));
  float un=1.-smoothstep(1130.,1190.,p.y),ed=smoothstep(.55,1.,length(vec2((a-260.)/(a>260.?2350.:1120.),b/1480.)));
  vec4 n=texture(uN3,vec3(a/3300.-uT*.003,p.y/900.,b/860.)+Id);
  float m=texture(uN3,vec3(p.x/640.,p.y/1500.+Id,p.z/640.)).b,patchy=smoothstep(.4,.6,n.a);fib=mix(1.25,clamp((n.g-.3)*1.7+(texture(uN3,vec3(a/2600.-uT*.003,.2,b/330.)+Id).g-.5)*1.1,.2,1.3),ed*.85);
  o+=ea*mix((n.g-.5)*mix(40.,34.,ed),(m-.62)*95.*(.35+.65*patchy)*(1.-.6*ed)+(n.g-.5)*mix(25.,30.,ed),un);}
 return o;}
// distance to the condensation funnel; rel is the offset from its centre line, r its radius there
float funnel(vec3 p,out vec2 rel,out float r,out float hh){
 float y=p.y-X.x*(1.-clamp(p.y/${CLOUD}.,0.,1.));hh=clamp(y/${CLOUD}.,0.,1.);float yb=${CLOUD}.*(1.-F.w),h=clamp((y-yb)/(${CLOUD+8}.-yb),0.,1.);
 r=(mix(F.x,F.y,pow(hh+1e-4,F.z))+70.*pow(hh,9.))*mix(.1,1.,smoothstep(0.,.5,h+F.w*F.w));
 vec2 c=mix(O.xy,vec2(0.),smoothstep(0.,1.,hh))+vec2(sin(hh*5.2+uT*.9),cos(hh*4.1+uT*.7))*O.w*sin(hh*3.14);
 rel=p.xz-c;float d=length(rel)-r,dn=yb-y;return dn>0.?length(vec2(max(d,0.),dn)):d;}
vec2 slab(float o,float d,float a,float b){float i=1./(abs(d)<1e-5?1e-5:d);float x=(a-o)*i,y=(b-o)*i;return vec2(min(x,y),max(x,y));}
vec2 cylI(vec2 o,vec2 d,float r){float a=dot(d,d),b=dot(o,d),c=dot(o,o)-r*r,h=b*b-a*c;if(h<0.)return vec2(1e6,-1e6);h=sqrt(h);return vec2(-b-h,-b+h)/max(a,1e-6);}
vec2 both(vec2 a,vec2 b){return vec2(max(a.x,b.x),min(a.y,b.y));}
void main(){
 vec2 px=gl_FragCoord.xy,uv=px/uRs.xy;
 float J=fract(52.9829189*fract(dot(px,vec2(.06711056,.00583715)))+uRs.z*.61803);
 vec2 nd=(px+uRs.w*(vec2(fract(uRs.z*.7549),fract(uRs.z*.5698))-.5))/uRs.xy*2.-1.;
 vec3 vd=vec3(nd*uPj.xy,-1.);float vl=length(vd);vec3 rd=uCw*vd/vl;
 // farthest solid thing inside this large pixel
 vec2 h=.45/uRs.xy;float lim=max(max(far(uv+vec2(h.x,h.y)),far(uv+vec2(-h.x,h.y))),max(far(uv+vec2(h.x,-h.y)),far(uv-h)))*vl;
 vec3 dust=mix(uDust,vec3(dot(uDust,vec3(.3,.59,.11)))*vec3(1.12,1.,.86),.62)*.8;
 vec3 sunD=mix(uSunC,vec3(dot(uSunC,vec3(.33))),.45);
 vec3 C=vec3(0.),sky=skyGrad(normalize(vec3(rd.x,max(rd.y,.0),rd.z)));float Tr=1.,front=1e5,M=0.,W=0.;
 float cs=dot(rd,uSun),day=1.-uNight,zm=clamp(uPj.y*1.25,.15,1.2); // zm: how far the lens is zoomed in; detail follows it
 float ph=.86+.55*pow(max(cs,0.),6.)+.12*cs*cs; // brighter toward the sun, a little brighter with the sun behind us
 float wa=degrees(acos(clamp(-cs,-1.,1.)));vec3 bow=exp(-pow((vec3(wa)-vec3(42.4,41.2,40.2))/vec3(1.,.95,.9),vec3(2.)))+.1*smoothstep(42.,36.,wa);
 for(int i=0;i<3;i++){
  if(uS[i].w<.5||Tr<.02)continue;
  F=uF[i];O=uO[i];X=uX[i];Sg=uSg[i];Gl=uGl[i];Id=uId[i];vec3 ro=uS[i].xyz;
  float sh=Sg.x,sv=Sg.y,sm_=min(sh,sv);bool tw=F.w>.02;
  float top=340.+1020.*sv;
  // the stretch of the ray worth looking at
  vec2 A=both(both(slab(ro.x,rd.x,-1650.*sh,2650.*sh),slab(ro.z,rd.z,-2350.*sh,2000.*sh)),slab(ro.y,rd.y,236.,top));
  vec2 lo=slab(ro.y,rd.y,-30.,372.);
  vec2 B=both(cylI(ro.xz-vec2(360.,-296.)*sh,rd.xz,660.*sh),lo);
  float RD=(F.x+9.)*1.45+34.,HD=(F.x+9.)*1.1+40.;
  vec2 E=vec2(1e6,-1e6),Eb=E;if(tw){E=both(cylI(ro.xz-O.xy*.5,rd.xz,F.y*1.4+length(O.xy)*.5+O.w+12.),lo);if(X.z>.01)Eb=both(cylI(ro.xz-O.xy,rd.xz,RD*2.2+20.),slab(ro.y,rd.y,-30.,X.x+HD*2.));}
  float t0=1e6,t1=-1e6;if(A.y>max(A.x,0.)){t0=min(t0,A.x);t1=max(t1,A.y);}if(B.y>max(B.x,0.)){t0=min(t0,B.x);t1=max(t1,B.y);}if(E.y>max(E.x,0.)){t0=min(t0,E.x);t1=max(t1,E.y);}if(Eb.y>max(Eb.x,0.)){t0=min(t0,Eb.x);t1=max(t1,Eb.y);}
  t0=max(t0,0.);t1=min(t1,lim);if(t0>=t1)continue;
  float t=t0+J*6.;vec3 c=vec3(0.);float Ts=Tr,m=0.,w=0.;
  for(int n=0;n<STEPS;n++){
   if(t>t1||Tr<.02)break;
   vec3 p=ro+rd*t;float ds=260.,rh=0.,glow=.55;vec3 L=vec3(0.);
   vec3 q=vec3(p.x/sh,p.y>340.?340.+(p.y-340.)/sv:p.y,p.z/sh);
   vec4 v=texture(uVo,toV(q));
   // --- cloud
   float sd=(dec(v.r)+max(VY0-q.y,0.)+max(q.y-VY1,0.))*sm_+Sg.z;
   float fine=(3.+9.*zm+t*zm*.0075)*FINE;
   if(sd<95.){
    float near=1.-smoothstep(900.,2600.,t*zm);float b=bump(q,near),s=sd-b*sm_;
    ds=max(s*(.5+.35*J),fine*(.75+.5*J));
    if(s<0.){
     float ice=smoothstep(1040.,1160.,q.y)*smoothstep(420.,800.,length(q.xz-SHEAR*150.));
     float ro_=clamp(-s/mix(13.,70.,ice),0.,1.)*mix(.055,.017*fib,ice)*Sg.w;
     // slope toward the sun: baked large shapes plus this detail
     float hs=30.;float nl=v.a*2.-1.;
#if LIT
     nl+=(b-bump(q+uSun*hs,near))/hs*.9;
#else
     nl+=clamp(b*.012,-.5,.5);
#endif
     float dl=clamp(nl*.55+.42,0.,1.);dl*=dl*(3.-2.*dl)*.6+.4;
     float vis=v.g;
     vec3 sun=uCt*1.22*vis*mix(dl,.75,ice*.6)*ph*mix(.26,1.,smoothstep(290.,640.,q.y));
     float ao=mix(.55,1.1,clamp(b*.011+.5,0.,1.));
     vec3 amb=uCd*(.5+1.15*v.b)*ao+uSkyDn*.07*(1.-smoothstep(340.,560.,q.y))*(.6+.8*clamp(b*.012+.4,0.,1.));
     // clear slot: sinking dry air thins and brightens an arc of the base southwest of the wall cloud
     if(q.y<480.){float rr=length(q.xz),k=(rr-335.)/75.,sl=exp(-k*k)*smoothstep(.70,.94,dot(q.xz,vec2(-.669,.743))/max(rr,1.))*smoothstep(480.,390.,q.y);ro_*=1.-.85*sl;amb=mix(amb,sky*.85,sl*.65);}
     L+=ro_*(sun+amb);rh+=ro_;glow=.35+ao*ao;}
   }else ds=sd-60.;
   // --- funnel and debris
   if(tw&&p.y<372.){
    vec2 rel;float r,hh;float d=funnel(p,rel,r,hh);
    float am=.2*r+1.5;float ft=(max(r*.16,.9)+t*zm*.0022)*FINE;
    float cs2=dot(rel,uSun.xz)/max(length(uSun.xz),.01);
    if(d<am*1.5){
     vec2 e=rel/max(r,3.);float sp=uT*X.y-hh*5.;
     float k=texture(uN3,vec3(rot(sp)*e*.3,hh*.8-uT*.03)+Id).g*.65+texture(uN3,vec3(rot(sp*1.35+1.)*e*.62,hh*2.3-uT*.06)+Id).g*.35;
     float tz=t*zm;if(tz<900.)k+=(texture(uN3,vec3(rot(sp*1.2)*e*1.7,hh*7.-uT*.12)+Id).r-.62)*.16*(1.-tz/900.);
     float s=d-(k-.5)*am*2.4;
     ds=min(ds,max(s*(.5+.3*J),ft*(.7+.6*J)));
     if(s<0.){
      float ro_=clamp(-s/(.2*r+1.4),0.,1.)*min(3.6/(r+3.),.24)*smoothstep(372.,345.,p.y)*O.z;
      // light has to cross the funnel from the sun side
      float ch=-cs2+sqrt(max(cs2*cs2+r*r-dot(rel,rel),0.));float sl=exp(-ch/(r+1.)*1.35);
      vec3 cw=uCt*.8*mix(1.,.5,hh)*v.g*(sl*.95+.05)*(.4+1.4*(k-.2))*ph+uCd*(.45+1.1*k);
      float du=X.w*(1.-smoothstep(.02,.5,hh+(k-.5)*.5));
      vec3 cd=dust*(uSkyUp*.5+sunD*.22*v.g*(sl*.9+.1)*(.6+.8*k));
      L+=ro_*mix(cw,cd,du*.85);rh+=ro_;}
    }else ds=min(ds,(d-am)*.8+1.);
    if(X.z>.01){
     vec3 g=vec3(p.x-O.x,p.y-X.x,p.z-O.y);float gl=length(g.xz);
     float R1=RD*(.55+.45*X.z),H1=HD*(.4+.6*X.z);
     float d1=(length(vec3(g.xz/R1,max(g.y,0.)/H1))-1.)*min(R1,H1);
     float d2=(length(vec3(g.xz/(R1*1.5),max(g.y,0.)/(H1*.3+3.)))-1.)*(H1*.3+3.);
     float dd=min(d1,d2),amp=min(R1,H1)*.75;
     if(dd<amp){
      float a=uT*X.y*.45-gl/R1*1.1;
      vec3 z=vec3(rot(a)*g.xz/(R1*2.1),g.y/(H1*2.6)-uT*.07)+Id;
      float k=texture(uN3,z).r*.62+texture(uN3,z*2.9+.2).r*.38;
      float s=dd-(k-.7)*amp*2.7;ds=min(ds,max(s*.6,(R1*.07+t*.003)*FINE*(.7+.6*J)));
      if(s<0.){float ro_=clamp(-s/(amp*.9),0.,1.);ro_*=ro_*(3.-2.*ro_)*4.2/R1*X.z*mix(1.,.55,clamp(g.y/H1,0.,1.));
       float sl=clamp(.42+.5*dot(g.xz,uSun.xz)/R1+(k-.6)*2.4+.25*g.y/H1,.04,1.);sl*=sl*.6+.4;
       L+=ro_*dust*(uSkyUp*(.12+.55*k)+sunD*.3*sl*v.g);rh+=ro_;}
     }else ds=min(ds,(dd-amp*.8)*.8+1.);}
   }
   // --- rain core
   if(p.y<400.){
    vec2 g=q.xz-vec2(430.,-330.)-vec2(-.42,.2)*(340.-p.y);float gl=length(g)-300.;if(gl<240.)gl+=(texture(uN3,vec3(g/1300.,Id+p.y/9000.)).g-.5)*330.;
    if(gl<165.){ds=min(ds,46.*FINE+t*.01);
     // shafts of rain: broad ones and thin ones, drawn out along the fall
     float st=texture(uN3,vec3(g/760.,p.y/5200.+uT*.03)+Id).a*.62+texture(uN3,vec3(g/170.,p.y/3000.+uT*.1)).g*.38;
     float x=smoothstep(170.,-260.,gl+(st-.5)*560.),ro_=(x*x*.013+x*.0016)*(.25+1.5*st)*Sg.w*smoothstep(400.,330.,p.y)*smoothstep(.35,.8,Sg.x)*smoothstep(165.,40.,gl);
     vec3 rl=mix(uCd*(.5+.6*st),sky,.12)+uCt*.075*v.g*(.4+1.1*st)+bow*uCt*.26*v.g*day;
     L+=ro_*rl;rh+=ro_;}
    else ds=min(ds,(gl-150.)*sh+8.);}
   // --- add up
   if(rh>1e-5){
    vec3 a=p-Gl.xyz;L+=rh*vec3(.74,.77,1.)*Gl.w*(1.25*exp(-dot(a,a)*1.5e-5)+.32*exp(-dot(a,a)*2.6e-6)+.05*exp(-dot(a,a)*5e-7))*(1.5-v.b)*glow;
    float k=exp(-rh*ds),o=Tr*(1.-k);c+=o*L/rh;m+=o*t;w+=o;Tr*=k;if(Tr<.94&&front>9e4)front=t;}
   t+=ds;}
  if(w>1e-4){float tm=m/w,f=airA(tm,max(rd.y,.05));c=mix(c,sky*w,f);C+=c;M+=m;W+=w;}
 }
 o0=vec4(C,1.-Tr);o1=vec4(front,min(lim,6e4),W>0.?M/W:6e4,1.);}`;
// averages the noisy march with what was on screen before, moved to where it is now
const resF=`uniform sampler2D c0,c1,hist;uniform mat4 uPv;uniform mat3 uCw;uniform vec4 uPj,uRs;uniform vec3 uMv;uniform float uKeep;
void main(){vec2 px=1./uRs.xy;vec4 c=texture2D(c0,vU),m=c*.25,m1=c,m2=c*c;float L=texture2D(c1,vU).y,w=.25,n=1.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){if(x==0&&y==0)continue;vec2 u=vU+vec2(float(x),float(y))*px;vec4 a=texture2D(c0,u);
  float r=texture2D(c1,u).y/L,k=step(.7,r)*step(r,1.43),g=k*((x==0||y==0)?.125:.0625); // only neighbours that look equally far
  m+=a*g;w+=g;m1+=a*k;m2+=a*a*k;n+=k;}
 m/=w;m1/=n;vec4 sd=sqrt(max(m2/n-m1*m1,0.))*1.4+.002;
 float z=min(texture2D(c1,vU).b,2e4);vec3 p=uCw*(vec3((vU*2.-1.)*uPj.xy,-1.)*(z/length(vec3((vU*2.-1.)*uPj.xy,1.))))+uMv;
 vec4 q=uPv*vec4(p,1.);vec2 u=q.xy/q.w*.5+.5;float ok=step(0.,q.w)*step(abs(u.x-.5),.5)*step(abs(u.y-.5),.5)*uKeep;
 vec4 h=clamp(texture2D(hist,u),m1-sd,m1+sd);float mv=length((u-vU)*uRs.xy);
 gl_FragColor=mix(mix(m,c,ok*.6),h,ok*mix(.88,.72,clamp(mv*.25,0.,1.)));}`;
const linF='float lin(float z){return z>=.99999?1e5:uPj.z*uPj.w/(uPj.w-z*(uPj.w-uPj.z));}';
const compF=`uniform sampler2D c0,c1,uDep;uniform vec4 uPj,uRs;
#ifdef COPY
float lin(float z){return z>5e4?1e5:z;}
#else
${linF}
#endif
#ifdef SKY
// The sun's disc is so bright that it would shine like a moon through a rain curtain that lets one part in twenty pass. Thick rain and cloud hide it.
uniform mat3 uCw;uniform vec3 uSun,uHor;
vec4 hide(vec4 o){float T=1.-o.a,q=T*smoothstep(.9985,.9997,dot(normalize(uCw*vec3((vU*2.-1.)*uPj.xy,-1.)),uSun))*(1.-smoothstep(.12,.55,T));return vec4(o.rgb+q*uHor,o.a+q);}
#endif
void main(){
 vec2 nd=vU*2.-1.;float D=6e4;
#ifdef SKY
 if(texture2D(c1,vU).y>5.9e4){gl_FragColor=hide(texture2D(c0,vU));return;} // nothing solid in the neighbouring large pixels
#else
 // on an outline the single stored depth may be the sky's: take the nearest neighbour's instead
 float z=texture2D(uDep,vU).r;if(lin(z)>5e4){vec2 q=1./vec2(textureSize(uDep,0));z=min(min(texture2D(uDep,vU+vec2(q.x,0.)).r,texture2D(uDep,vU-vec2(q.x,0.)).r),min(texture2D(uDep,vU+vec2(0.,q.y)).r,texture2D(uDep,vU-vec2(0.,q.y)).r));}
 D=min(lin(z)*length(vec3(nd*uPj.xy,1.)),6e4);
#endif
 // take the large pixels that looked at least this far, then keep only the cloud in front of the solid
 vec2 g=vU*uRs.xy-.5,f=fract(g),b=floor(g);vec4 s=vec4(0.);float W=1e-4;
 for(int i=0;i<4;i++){vec2 o=vec2(float(i&1),float(i>>1));vec2 u=(b+o+.5)/uRs.xy;vec4 a=texture2D(c1,u);
  float w=mix(1.-f.x,f.x,o.x)*mix(1.-f.y,f.y,o.y)*(a.y>D*.86?1.:.004)+1e-5;
  s+=w*texture2D(c0,u)*(a.y<D*1.15?1.:smoothstep(-.3,1.6,(D-a.x)/max(a.z-a.x,4.)));W+=w;}
 gl_FragColor=s/W;
#ifdef SKY
 gl_FragColor=hide(gl_FragColor);
#endif
}`;

const Clouds=(()=>{
  const defs=[{STEPS:48,FINE:'1.6',LIT:0},{STEPS:64,FINE:'1.2',LIT:1},{STEPS:96,FINE:'.85',LIT:1}],scale=[.25,.35,.5];
  const mk=(f,u)=>mat('varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}','precision highp sampler3D;varying vec2 vU;\n'+f,{glslVersion:T.GLSL3,depthTest:false,depthWrite:false},u);
  const march=mk(marchF,stormU);march.defines=Object.assign({},defs[Q.tier]);
  // two quads at the far plane: one passes the depth test only on bare-sky samples, the other only on solid ones,
  // so anti-aliased outlines get the right mix without a bright rim
  const compU={c0:{value:null},c1:{value:null},uDep:{value:null},uPj:stormU.uPj,uRs:stormU.uRs,uCw:stormU.uCw,uSun:U.uSun,uHor:U.uHor};
  const cm=sky_=>{const m=Post.fs(compF,compU);m.vertexShader='varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,1.,1.);}';m.defines=sky_?{SKY:1}:{};
    return Object.assign(m,{depthTest:true,depthWrite:false,depthFunc:sky_?T.LessEqualDepth:T.GreaterDepth,transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation})};
  const compS=cm(true),compO=cm(false);
  // without multisampling the scene's own depth texture may not be read while drawing over the scene, so a copy in metres stands in
  const cpy=Post.fs('uniform sampler2D uDep;uniform vec4 uPj;'+linF+'void main(){gl_FragColor=vec4(min(lin(texture2D(uDep,vU).r),6e4));}',{uDep:stormU.uDep,uPj:stormU.uPj});let dz=null;
  const res=Post.fs(resF,{c0:{value:null},c1:{value:null},hist:{value:null},uPv:{value:new T.Matrix4()},uCw:stormU.uCw,uPj:stormU.uPj,uRs:stormU.uRs,uMv:{value:V()},uKeep:{value:0}});
  let hA=null,hB=null;const pv=new T.Matrix4(),pe=V(),nv=new T.Matrix4();
  let lo=null,W0=2,H0=2,fr=0;
  Q.on.push(n=>{march.defines=Object.assign({},defs[n]);march.needsUpdate=true});
  return{march,get lo(){return lo},
    size(w,h){W0=w;H0=h;if(lo)lo.dispose();const k=scale[Q.tier],a=Math.max(8,Math.round(w*k)),b=Math.max(8,Math.round(h*k));
      lo=new T.WebGLMultipleRenderTargets(a,b,2,{type:T.HalfFloatType,format:T.RGBAFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false});if(hA){hA.dispose();hB.dispose()}hA=Post.rtO(a,b);hB=Post.rtO(a,b);res.uniforms.uKeep.value=0;stormU.uRs.value.set(a,b,0,1);
      if(dz)dz.dispose();dz=null;const one=!(Post.rt&&Post.rt.samples);if(one)dz=Post.rtO(w,h,{format:T.RedFormat,minFilter:T.NearestFilter,magFilter:T.NearestFilter});if(one)compO.defines.COPY=1;else delete compO.defines.COPY;compO.needsUpdate=true},
    render(main,pass){
      if(!lo)this.size(main.width,main.height);
      Vol.ready();if(!storms.some(s=>s&&s.g>.01)){res.uniforms.uKeep.value=0;return}
      const u=stormU;u.uDep.value=main.depthTexture;u.uCw.value.setFromMatrix4(cam.matrixWorld);const th=Math.tan(cam.fov/114.59156);u.uPj.value.set(th*cam.aspect,th,cam.near,cam.far);
      u.uRs.value.z=calm?0:fr++%64;u.uRs.value.w=calm?0:1;
      pass(march,lo);
      // positions are kept relative to the eye so far-off coordinates lose nothing
      const r=res.uniforms;r.c0.value=lo.texture[0];r.c1.value=lo.texture[1];r.hist.value=hA.texture;r.uMv.value.copy(cam.position).sub(pe);if(r.uMv.value.length()>40)r.uKeep.value=0;r.uPv.value.copy(pv);pass(res,hB);[hA,hB]=[hB,hA];
      nv.copy(cam.matrixWorld).setPosition(0,0,0).invert();pv.multiplyMatrices(cam.projectionMatrix,nv);pe.copy(cam.position);r.uKeep.value=1;
      if(dz)pass(cpy,dz);compU.uDep.value=dz?dz.texture:main.depthTexture;compU.c0.value=hA.texture;compU.c1.value=lo.texture[1];pass(compS,main);pass(compO,main)}}})();
Post.clouds=Clouds;

// ----- things the tornado has picked up: planks, roofing and branches, solid, so the dust hides and fades them correctly -----
const DN=110,dg=new T.PlaneGeometry(2,2); // dg: the unit quad other particle systems share
const boards=(()=>{
  const g=new T.InstancedBufferGeometry(),b=new T.BoxGeometry(1,1,1),s=new Float32Array(DN*4);g.index=b.index;g.attributes={position:b.attributes.position,normal:b.attributes.normal};
  for(let i=0;i<s.length;i++)s[i]=Math.random();g.setAttribute('sd',new T.InstancedBufferAttribute(s,4));g.instanceCount=DN;
  const u={uTo:{value:new T.Vector4()},uRb:{value:new T.Vector3(10,1,1)}};
  const m=new T.Mesh(g,mat(`attribute vec4 sd;uniform vec4 uTo;uniform vec3 uRb;varying vec3 vW,vN,vC;
mat3 rx_(vec3 a){vec3 s=sin(a),c=cos(a);return mat3(c.y*c.z,c.y*s.z,-s.y,s.x*s.y*c.z-c.x*s.z,s.x*s.y*s.z+c.x*c.z,s.x*c.y,c.x*s.y*c.z+s.x*s.z,c.x*s.y*s.z-s.x*c.z,c.x*c.y);}
void main(){float rb=uRb.x,lift=fract(sd.y+uT*(.05+.05*sd.z));
 float r=rb*(.75+sd.z*1.7+lift*1.1),a=sd.x*6.283-uT*uRb.y*(1.5-sd.z*.8);
 vec3 p=vec3(uTo.x+cos(a)*r,uTo.y+1.5+pow(lift,.8)*rb*(1.2+3.*sd.x*sd.x),uTo.z+sin(a)*r);
 float k=fract(sd.w*7.);vec3 z=k<.6?vec3(1.2+2.*sd.w,.16,.07):k<.74?vec3(1.3,.05,.6+.6*sd.w):vec3(.16+.1*sd.x,.14,1.8+3.*sd.w); // plank, sheet, branch
 z*=uRb.z*smoothstep(0.,.08,lift)*smoothstep(1.,.88,lift)*step(sd.z,uTo.w);
 mat3 R=rx_(sd.wzx*6.3+uT*(sd.xyz*5.-1.7));vN=R*normal;p+=R*(position*z);
 vC=k<.6?mix(vec3(.17,.12,.08),vec3(.34,.29,.23),sd.x):k<.74?mix(vec3(.38,.4,.42),vec3(.3,.09,.06),step(.7,sd.x)):vec3(.075,.06,.04);
 vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,`varying vec3 vW,vN,vC;void main(){gl_FragColor=vec4(aerial(vC*lightAt(vW,normalize(vN),1.),vW-uEye),1.);}`,{side:T.DoubleSide},u));
  m.frustumCulled=false;m.visible=false;scene.add(m);return{m,u}})();

const SLOT=[0,1,2].map(k=>({k,gl:0,gt:rnd(1,4),gp:V()}));
let glT=0;
function drawStorms(){
  const e=cam.position,u=stormU,dt=cl(U.uT.value-glT,0,.1);glT=U.uT.value;
  const o=storms.filter(Boolean).map(s=>[Math.hypot(s.x-e.x,s.z-e.z),s]).sort((a,b)=>a[0]-b[0]);
  let bd=null; // boards fly around the nearest tornado only
  for(const s of storms){const t=s&&s.tor;if(!t||t.str<.05)continue;const D=Math.hypot(t.x-e.x,t.z-e.z);if(D<1300&&(!bd||D<bd.D))bd={D,t}}
  boards.m.visible=!!bd;if(bd){const t=bd.t,rb=t.o.f[0]*mix(.45,1,t.str)+9;boards.u.uTo.value.set(t.x,hgt(t.x,t.z),t.z,t.str*(Q.tier?1:.5));boards.u.uRb.value.set(rb,30/(rb+10),1)}
  for(let i=0;i<3;i++){const s=storms[i];if(s)U.uSt.value[i].set(s.x,s.z,cl(s.g),0);else U.uSt.value[i].set(0,0,0,0);
    const q=o[i]&&o[i][1];if(!q||q.g<=.01){u.uS.value[i].set(0,0,0,0);continue}
    const g=cl(q.g),die=q.st==='die',t=q.tor,gy=hgt(q.x,q.z)*.5,S0=SLOT[q.k];
    u.uS.value[i].set(e.x-q.x,e.y-gy,e.z-q.z,1);
    u.uSg.value[i].set(die?mix(.8,1,g):mix(.15,1,Math.pow(g,1.15)),(die?mix(.75,1,g):mix(.24,1,Math.pow(g,.8)))*(q.tall||1),die?(1-g)*120:(1-sm(.0,.5,g))*14,sm(.0,.25,g));
    u.uId.value.setComponent(i,q.k*.37);
    if(t&&t.d>.02){const left=q.dur-q.t,rope=sm(16,4,left),w=mix(.45,1,t.str)*mix(1,.3,rope),r0=t.o.f[0]*w,r1=t.o.f[1]*mix(1,.45,rope);
      u.uF.value[i].set(r0,r1,t.o.f[2],t.d);u.uO.value[i].set(t.x-q.x,t.z-q.z,1,t.o.b*mix(1,2.4,rope));u.uX.value[i].set(hgt(t.x,t.z)-gy,62/(r0*.6+r1*.4+14),t.str,sm(.9,1,t.d)*mix(.35,1,t.str))}
    else u.uF.value[i].set(1,1,1,0),u.uX.value[i].set(0,0,0,0);
    // lightning inside the cloud: the shared flash if it belongs to this storm, else a faint flicker of its own
    const f=U.uFl.value,own=f.w>.03&&Math.hypot(f.x-q.x,f.z-q.z)<900;
    S0.gt-=dt;S0.gl*=Math.exp(-dt*6);if(S0.gt<0){S0.gt=rnd(.5,3.4)/(1+U.uNight.value);S0.gl=calm?.15:rnd(.25,.8);S0.gp.set(rnd(-200,620),rnd(480,1080),rnd(-520,200))}
    if(own)u.uGl.value[i].set(f.x-q.x,Math.max(f.y,430),f.z-q.z,f.w*1.05);else u.uGl.value[i].set(S0.gp.x,S0.gp.y,S0.gp.z,g>.4?S0.gl*mix(.35,1,U.uNight.value):0)}
}
