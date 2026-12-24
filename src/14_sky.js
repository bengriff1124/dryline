// ----- sky -----
// SKYLIB is shared by the dome and by the storm clouds, so distant cloud fades into exactly the sky behind it.
const SKYLIB=`
// clear-air gradient with the wide glow around the sun, no clouds
vec3 skyGrad(vec3 d){
 float y=max(d.y,0.),a=1.-exp(-y*7.5),b=1.-exp(-y*2.3);
 vec3 c=mix(mix(hz(d),uMid,a),uTop,b*b*1.18);
 float s=max(dot(d,uSun),0.),lo=exp(-y*1.6);
 c+=uGlow*(.16*pow(s,5.)+.34*pow(s,30.))*lo*mix(1.,.16,uNight);
 return mix(c,mix(mix(uCd,vec3(dot(uCd,vec3(.33))),.55)*2.1,hz(d)*.9,exp(-y*8.)),uWet*.9);} // inside the rain the sky closes in
// how much air lies in front of something at distance D in direction d: thinner the higher it is
float airA(float D,float dy){float h=max(D*dy,0.)/520.;float k=h<.02?1.:(1.-exp(-h))/h;return fogA(D*mix(k,1.,uWet*.7))*.92;}
`;
const sky=new T.Mesh(new T.SphereGeometry(900,40,24),mat(`varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,SKYLIB+`
varying vec3 vD;
float fb(vec2 p){return texture2D(uN,p).r*.55+texture2D(uN,p*2.17+.31).g*.28+texture2D(uN,p*5.03+.7).r*.17;}
void main(){vec3 d=normalize(vD);float y=max(d.y,0.),day=1.-uNight*.94;
 vec3 g=skyGrad(d),c=g;float s=max(dot(d,uSun),0.);
 // sunlight reaching high cloud: strong forward glow near the sun, plain light elsewhere
 vec3 lit=mix(uCt,uGlow,.35)*(.62+1.5*pow(s,9.)+.25*s)*mix(1.,1.3,uNight);
 vec2 q=d.xz/(y+.11);vec2 w=vec2(q.x*.8-q.y*.6,q.x*.6+q.y*.8); // w.x runs along the high wind
 // cirrus: long combed streaks torn by the jet
 vec2 wp=vec2(texture2D(uN,w*.021+.4).r,texture2D(uN,w*.021+.9).g)-.5;
 vec2 e=vec2(w.x*.022,w.y*.092)+wp*vec2(.05,.2)+uT*vec2(.00012,0.);
 float ci=fb(e)+(texture2D(uN,vec2(w.x*.055,w.y*.62)+wp*.5).g-.5)*.2+(texture2D(uN,vec2(w.x*.11,w.y*1.7)+wp*.9).r-.5)*.1,pa=texture2D(uN,w*.011+.15).r;
 float cir=smoothstep(.36,.8,ci+(pa-.5)*.8)*smoothstep(.01,.16,y)*(1.-uWet);
 c=mix(c,mix(g*1.12,lit,.62),cir*.72);
 // a patchy deck of small cells, thick enough to have a shaded side
 vec2 m=w*.075+wp*.12+uT*.0002;float sh=.013;vec2 sd=normalize(vec2(uSun.x*.8-uSun.z*.6,uSun.x*.6+uSun.z*.8));
 float a0=texture2D(uN,m*2.1).a*.5+fb(m)*.62,a1=texture2D(uN,(m+sd*sh)*2.1).a*.5+fb(m+sd*sh)*.62;
 float pm=smoothstep(.44,.7,texture2D(uN,w*.017+.6).g+.12*wp.x);
 float ac=smoothstep(.42,.72,a0)*pm*smoothstep(.03,.16,y)*(1.-uWet);
 c=mix(c,mix(mix(uCd*1.5,g,.55),lit*1.02,clamp(.45+(a0-a1)*3.2,0.,1.)),ac*.7);
 // a far line of ordinary cumulus along the horizon, nearly lost in haze
 float az=atan(d.x,-d.z)/6.28318;float hh=0.;{float t0=texture2D(uN,vec2(az*3.,.13)).r,t1=texture2D(uN,vec2(az*11.,.57)).g;hh=(max(t0-.4,0.)*.3+(t1-.45)*.06);}
 float lump=texture2D(uN,vec2(az*26.,y*5.)).b;float l2=texture2D(uN,vec2(az*26.+.012,y*5.+.05)).b;
 float cu=smoothstep(.0,.016,hh+(lump-.5)*.03-y)*smoothstep(.006,.016,y);
 float front=dot(normalize(d.xz),normalize(uSun.xz))*.5+.5; // 0 faces the sun-lit side
 vec3 cc=mix(uCd*1.4,mix(uCt,uHor,.35),clamp(.35+(lump-l2)*2.+y*7.-front*.5,0.,1.)*mix(1.,.6,uNight));
 c=mix(c,mix(hz(d),cc,.4+2.2*min(y,.1)),cu*.85*(1.-uWet));
 // sun or moon
 float cover=1.-clamp(cir*.55+ac*.85+cu+uWet,0.,1.);
 float disc=smoothstep(.99985,.99993,dot(d,uSun));
 c+=mix(uGlow*(pow(s,1400.)*3.+disc*22.),vec3(.75,.82,1.)*(disc*2.2*(.7+.6*texture2D(uN,d.xy*9.).r)+pow(s,900.)*.12+pow(s,60.)*.022),step(.6,uNight))*cover;
 if(uNight>.6){
  vec2 sq=q*38.,gc=floor(sq);float k=h1(gc+3.),b=step(.976,k);vec2 o=vec2(h1(gc+9.),h1(gc+17.))*.7+.15;
  c+=b*vec3(.8,.88,1.)*(.05+.5*pow(h1(gc+5.),7.))*smoothstep(.09,.02,length(fract(sq)-o)*(.5+y))*cover*smoothstep(.06,.35,y);
  // town lights over the horizon
  float tw=pow(max(dot(normalize(d.xz),vec2(.93,-.36)),0.),26.)+.6*pow(max(dot(normalize(d.xz),vec2(-.2,.98)),0.),60.);
  c+=vec3(.05,.031,.014)*tw*exp(-y*13.);}
 c+=vec3(.5,.52,.72)*uFl.w*(.05+.1*(cir+ac))*mix(.5,1.,uNight);
 // below the horizon: haze, then sunlit ground, so reflections of this dome have a floor
 if(d.y<0.){vec3 gr=mix(uVerge,uCrop[0],.5)*(uSkyUp*.9+uSunC*max(uSun.y,0.));c=mix(hz(d),gr,smoothstep(0.,-.12,d.y));}
 gl_FragColor=vec4(c,1.);}`,{side:T.BackSide,depthWrite:false,depthTest:false}));
sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky);
{const m=new T.Mesh(sky.geometry,sky.material);m.frustumCulled=false;Env.scene.add(m)}
