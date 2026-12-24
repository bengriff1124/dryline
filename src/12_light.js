
// ===== Light and lens: day looks, sun, shadows, reflections, HDR develop =====
// One entry per chase day. Colours are sRGB hex. sunC and sky strengths are in scene units where 1.0 lights white paper to 1.0.
const LOOK=[
 {top:'#4a79b0',mid:'#a2bcd2',hor:'#ddcdb4',glow:'#ffd090',sky:1.05,sun:'#ffd9a8',sunI:3.2,up:'#a9bed4',upI:.62,dn:'#8a7450',dnI:.34,cd:'#46525f',ct:'#ffe4bd',expo:.82},
 {top:'#526a98',mid:'#b9a6b0',hor:'#e6b088',glow:'#ff9c50',sky:1.0,sun:'#ffab74',sunI:2.6,up:'#a48bb0',upI:.55,dn:'#8a5540',dnI:.3,cd:'#474759',ct:'#ffc08c',expo:.9},
 {top:'#4f7d9c',mid:'#a5bfc6',hor:'#d6d8c8',glow:'#ffeec0',sky:1.0,sun:'#fff0c8',sunI:2.2,up:'#9fbfb0',upI:.62,dn:'#6c7a4c',dnI:.32,cd:'#3b4d4c',ct:'#fdf0d6',expo:.9},
 {top:'#1b2846',mid:'#2c3c5e',hor:'#4c5772',glow:'#5a5f78',sky:.9,sun:'#9fb2e0',sunI:.12,up:'#4a5a88',upI:.1,dn:'#2c2c30',dnI:.04,cd:'#171d2a',ct:'#5a688c',expo:1.5}
];
const sunL=new T.DirectionalLight(0xffffff,3);sunL.layers.enableAll();sunL.castShadow=true;sunL.shadow.mapSize.set(2048,2048);sunL.shadow.bias=-.0006;sunL.shadow.normalBias=.03;
{const c=sunL.shadow.camera;c.left=c.bottom=-70;c.right=c.top=70;c.near=1;c.far=420;c.updateProjectionMatrix()}
const hemi=new T.HemisphereLight(0xffffff,0x888866,.7);hemi.layers.enableAll();scene.add(sunL,sunL.target,hemi);
const caster=o=>{o.traverse(c=>{if(c.isMesh){c.castShadow=true;c.receiveShadow=true}});return o};
function applyLook(day){
  const d=DAYS[day],l=LOOK[day],c=(u,h,k=1)=>u.value.set(h).multiplyScalar(k);c(U.uTop,l.top,l.sky);c(U.uMid,l.mid,l.sky);c(U.uHor,l.hor,l.sky);c(U.uGlow,l.glow,l.sky*1.25);c(U.uCd,l.cd);c(U.uCt,l.ct);
  c(U.uVerge,d.verge);c(U.uDust,d.dust);d.crop.forEach((h,i)=>U.uCrop.value[i].set(h));U.uSun.value.set(...d.sun).normalize();U.uNight.value=d.night;U.uBeam.value=d.night*3.2;
  c(U.uSunC,l.sun,l.sunI);c(U.uSkyUp,l.up,l.upI);c(U.uSkyDn,l.dn,l.dnI);
  sunL.color.set(l.sun);sunL.intensity=l.sunI*Math.PI;hemi.color.set(l.up);hemi.intensity=0; // soft light comes from the sky reflection map
  Post.expo=l.expo;Env.dirty=true}
// the sky, captured as a reflection and soft-light map for every built-in material
const Env={dirty:true,rt:null,scene:new T.Scene(),gen:null,update(){if(!this.gen)this.gen=new T.PMREMGenerator(R);const o=this.rt;this.rt=this.gen.fromScene(this.scene,.02,.1,2000);scene.environment=this.rt.texture;if(o)o.dispose();this.dirty=false}};
function aimSun(e){const s=140/2048,t=sunL.target.position;t.set(Math.round((e.x+U.uCar.value.z*34)/s)*s,hgt(e.x,e.z),Math.round((e.z+U.uCar.value.w*34)/s)*s);sunL.position.copy(U.uSun.value).multiplyScalar(210).add(t);sunL.target.updateMatrixWorld();sunL.updateMatrixWorld()}

const Post=(()=>{
  const V0='varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',sc=new T.Scene(),oc=new T.OrthographicCamera(-1,1,1,-1,0,1),qd=new T.Mesh(new T.PlaneGeometry(2,2));qd.frustumCulled=false;sc.add(qd);
  const fs=(f,u)=>new T.ShaderMaterial({vertexShader:V0,fragmentShader:'precision highp float;varying vec2 vU;\n'+f,uniforms:u,depthTest:false,depthWrite:false});
  const pass=(m,t)=>{qd.material=m;R.setRenderTarget(t||null);R.render(sc,oc)};
  const rtO=(w,h,o={})=>new T.WebGLRenderTarget(w,h,Object.assign({type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false},o));
  let main=null,chain=[],w=2,h=2;
  const down=fs('uniform sampler2D t;uniform vec2 px;uniform float k;void main(){vec3 c=texture2D(t,vU).rgb*.5;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=texture2D(t,vU+o*px).rgb*.125;}if(k>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(k*.6,k*1.6,l);c=min(c,vec3(12.));}gl_FragColor=vec4(c,1.);}',{t:{value:null},px:{value:new T.Vector2()},k:{value:0}});
  const up=fs('uniform sampler2D t;uniform vec2 px;uniform float g;void main(){vec3 c=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){float w=(x==0?2.:1.)*(y==0?2.:1.)/16.;c+=texture2D(t,vU+vec2(float(x),float(y))*px).rgb*w;}gl_FragColor=vec4(c*g,1.);}',{t:{value:null},px:{value:new T.Vector2()},g:{value:1}});up.blending=T.AdditiveBlending;up.transparent=true;
  const dev=fs(`uniform sampler2D t,b;uniform float expo,tm,vig,bl;uniform vec2 res;
   vec3 aces(vec3 v){v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v;vec3 a=v*(v+.0245786)-.000090537,c=v*(.983729*v+.432951)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/c),0.,1.);}
   float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   void main(){vec3 c=texture2D(t,vU).rgb+texture2D(b,vU).rgb*bl;c*=expo;vec2 q=vU-.5;c*=1.-vig*dot(q,q)*1.3;c=aces(c*1.5);c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));
   c+=(h(gl_FragCoord.xy+fract(tm)*61.)-.5)*.022;gl_FragColor=vec4(c,1.);}`,{t:{value:null},b:{value:null},expo:{value:1},tm:{value:0},vig:{value:.55},bl:{value:.09},res:{value:new T.Vector2()}});
  return{expo:1,pass,fs,rtO,get rt(){return main},clouds:null,dev,
    size(){const s=R.getDrawingBufferSize(new T.Vector2());w=s.x;h=s.y;if(main){main.dispose();main.depthTexture.dispose();chain.forEach(c=>c.dispose())}
      const d=new T.DepthTexture(w,h,T.UnsignedIntType);main=rtO(w,h,{depthBuffer:true,depthTexture:d,samples:Q.tier>0?4:0});chain=[];let a=w,b=h;for(let i=0;i<5;i++){a=Math.max(2,a>>1);b=Math.max(2,b>>1);chain.push(rtO(a,b))}if(this.clouds&&this.clouds.size)this.clouds.size(w,h)},
    render(){
      if(Env.dirty)Env.update();aimSun(cam.position);
      R.shadowMap.needsUpdate=true;cam.layers.set(0);R.setRenderTarget(main);R.clear(true,true,true);R.render(scene,cam);
      if(sunL.shadow.map){U.uShT.value=sunL.shadow.map.texture;U.uShM.value.copy(sunL.shadow.matrix);U.uShOn.value=1}
      if(this.clouds)this.clouds.render(main,pass); // may read main.depthTexture into its own target, then blend over main
      cam.layers.set(1);R.setRenderTarget(main);R.render(scene,cam);cam.layers.enableAll();
      let src=main;down.uniforms.k.value=1.1;for(const c of chain){down.uniforms.t.value=src.texture;down.uniforms.px.value.set(1/src.width,1/src.height);pass(down,c);down.uniforms.k.value=0;src=c}
      for(let i=chain.length-1;i>0;i--){up.uniforms.t.value=chain[i].texture;up.uniforms.px.value.set(1/chain[i].width,1/chain[i].height);pass(up,chain[i-1])}
      const u=dev.uniforms;u.t.value=main.texture;u.b.value=chain[0].texture;u.expo.value=this.expo;u.tm.value=calm?0:U.uT.value;u.res.value.set(w,h);pass(dev,null)}}})();
Q.on.push(()=>Post.size());

