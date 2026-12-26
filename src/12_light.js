
// ===== Light and lens: day looks, sun, shadows, reflections, HDR develop =====
// One entry per chase day. Colours are sRGB hex. Strengths are in scene units where 1.0 lights white paper to 1.0. LOOK holds the sky and cloud colours; LENS below holds the light and the film.
const LOOK=[
 {top:'#4a79b0',mid:'#a2bcd2',hor:'#ddcdb4',glow:'#ffd090',sky:1.05,sun:'#ffd9a8',sunI:3.2,up:'#a9bed4',upI:.62,dn:'#8a7450',dnI:.34,cd:'#4a525b',ct:'#ffdeb0',expo:.82},
 {top:'#526a98',mid:'#a9a9b6',hor:'#e2b490',glow:'#ff9c50',sky:1.0,sun:'#ffab74',sunI:2.6,up:'#a48bb0',upI:.55,dn:'#8a5540',dnI:.3,cd:'#474759',ct:'#ffc08c',expo:.9},
 {top:'#4f7d9c',mid:'#a5bfc6',hor:'#d6d8c8',glow:'#ffeec0',sky:1.0,sun:'#fff0c8',sunI:2.2,up:'#9fbfb0',upI:.62,dn:'#6c7a4c',dnI:.32,cd:'#414e4d',ct:'#fdf0d6',expo:.9},
 {top:'#171e2e',mid:'#242d40',hor:'#424a5b',glow:'#565a68',sky:.8,sun:'#9fb2e0',sunI:.12,up:'#4a5a88',upI:.1,dn:'#2c2c30',dnI:.04,cd:'#141922',ct:'#5c677f',expo:1.5},
 {top:'#3a6fae',mid:'#93b9da',hor:'#dcd9c8',glow:'#ffe2ac',sky:1.08,sun:'#ffe6bc',sunI:3.2,up:'#a4c0dc',upI:.62,dn:'#94805a',dnI:.36,cd:'#4c5560',ct:'#fff0d4',expo:.82},
 {top:'#5a7f98',mid:'#a9bdb8',hor:'#d3cfae',glow:'#ffe09a',sky:1.0,sun:'#ffe2ac',sunI:2.7,up:'#a2bab4',upI:.62,dn:'#5f6d42',dnI:.32,cd:'#46534f',ct:'#fbe6bc',expo:.88},
 {top:'#56709e',mid:'#b0adc0',hor:'#eebc9c',glow:'#ff9f66',sky:1.0,sun:'#ffb27c',sunI:2.6,up:'#a598b8',upI:.56,dn:'#77694c',dnI:.3,cd:'#494b5e',ct:'#ffc79c',expo:.9},
 {top:'#3b4570',mid:'#7d7796',hor:'#d08d84',glow:'#ff7f52',sky:.92,sun:'#ff9566',sunI:1.7,up:'#7f78a4',upI:.46,dn:'#4e463f',dnI:.2,cd:'#33364a',ct:'#e8a08c',expo:1.05}
];
// Light, exposure and film grade per day, in the same order. These replace LOOK's sun, sunI, expo and up/dn (kept only as a first guess for sky light).
//  sun, sunI: sunlight or moonlight. env: gain on everything lit by the sky. dusty: low field dust. beam: headlamps.
//  expo: base exposure. adapt: how far the lens may open or close by itself, in stops. key: brightness it aims for.
//  wb: white balance. con, sat: contrast and saturation. lo, hi: colour pushed into shadows and highlights.
const LENS=[
 {sun:'#ffdcae',sunI:3.3,env:1.0,dusty:.45,beam:.0,expo:1.0,adapt:.9,key:.225,wb:[.955,1.0,1.10],con:1.24,sat:1.1,lo:[-.006,.0,.010],hi:[.014,.004,-.012]},
 {sun:'#ffbd86',sunI:3.3,env:.95,dusty:.6,beam:.35,expo:1.0,adapt:.9,key:.2,wb:[.985,1.0,1.03],con:1.24,sat:1.02,lo:[-.004,.0,.006],hi:[.014,.004,-.012]},
 {sun:'#fff0d2',sunI:3.1,env:1.0,dusty:.2,beam:.2,expo:.95,adapt:.9,key:.215,wb:[1.04,.99,1.0],con:1.22,sat:1.0,lo:[-.004,.004,.006],hi:[.012,.008,-.008]},
 {sun:'#a9bbe6',sunI:.26,env:1.35,dusty:.25,beam:3.6,expo:1.5,adapt:.7,key:.085,wb:[1.0,1.0,1.0],con:1.2,sat:.84,lo:[-.004,.0,.010],hi:[.010,.004,-.006]},
 {sun:'#ffe8c2',sunI:3.4,env:1.0,dusty:.4,beam:.0,expo:1.0,adapt:.9,key:.23,wb:[.965,1.0,1.07],con:1.24,sat:1.08,lo:[-.006,.0,.010],hi:[.012,.005,-.010]},
 {sun:'#ffe6b8',sunI:3.0,env:1.0,dusty:.28,beam:.15,expo:.97,adapt:.9,key:.215,wb:[1.0,1.0,1.02],con:1.22,sat:1.06,lo:[-.004,.004,.004],hi:[.012,.008,-.010]},
 {sun:'#ffc190',sunI:3.1,env:.95,dusty:.25,beam:.3,expo:1.0,adapt:.9,key:.2,wb:[.985,1.0,1.04],con:1.23,sat:1.05,lo:[-.004,.0,.008],hi:[.014,.004,-.010]},
 {sun:'#ffa274',sunI:1.9,env:1.0,dusty:.3,beam:1.7,expo:1.15,adapt:.8,key:.145,wb:[.99,1.0,1.05],con:1.22,sat:1.0,lo:[-.004,.0,.012],hi:[.014,.004,-.008]}
];
const sunL=new T.DirectionalLight(0xffffff,3);sunL.layers.enableAll();scene.add(sunL,sunL.target); // its shadows come from Shade below, shared with the custom shaders
const caster=o=>{o.traverse(c=>{if(c.isMesh){c.castShadow=true;c.receiveShadow=true}});return o};
function applyLook(day){
  const d=DAYS[day],l=LOOK[d.sky??day],g=LENS[d.sky??day],c=(u,h,k=1)=>u.value.set(h).multiplyScalar(k);c(U.uTop,l.top,l.sky);c(U.uMid,l.mid,l.sky);c(U.uHor,l.hor,l.sky);c(U.uGlow,l.glow,l.sky*1.25);c(U.uCd,l.cd);c(U.uCt,l.ct);
  c(U.uVerge,d.verge);c(U.uDust,d.dust);d.crop.forEach((h,i)=>U.uCrop.value[i].set(h));U.uSun.value.set(...d.sun).normalize();U.uNight.value=d.night;U.uBeam.value=g.beam;U.uEnvI.value=g.env;U.uDusty.value=g.dusty;
  c(U.uSunC,g.sun,g.sunI);c(U.uSkyUp,l.up,l.upI);c(U.uSkyDn,l.dn,l.dnI);
  // a first guess of the sky light, replaced as soon as the sky has been captured
  const sh=U.uSH.value,u=U.uSkyUp.value,n=U.uSkyDn.value;sh.forEach(v=>v.set(0,0,0));sh[0].set(u.r+n.r,u.g+n.g,u.b+n.b).multiplyScalar(.5);sh[1].set(u.r-n.r,u.g-n.g,u.b-n.b).multiplyScalar(.5);
  sunL.position.copy(U.uSun.value);sunL.target.position.set(0,0,0);sunL.color.set(g.sun);sunL.intensity=g.sunI*Math.PI;
  Post.expo=g.expo;Post.grade(g);Env.dirty=true;Shade.far.stale=true}

// ----- sun shadows: a near map that follows the car and a far one that is redrawn only as the car moves on -----
const Shade=(()=>{
  const X=V(),Y=V(),Z=V(),c=V();
  // half width and half height on the ground, how far back the casters can be
  const mk=(w,hy,back,size)=>{const l=new T.DirectionalLight();l.castShadow=true;l.shadow.mapSize.set(...size);
    const d=new T.DepthTexture(size[0],size[1],T.UnsignedIntType);d.compareFunction=T.LessEqualCompare;d.magFilter=d.minFilter=T.LinearFilter;
    const m=l.shadow.map=new T.WebGLRenderTarget(size[0],size[1],{minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthTexture:d});
    l.shadow.autoUpdate=false;return{l,w,hy,back,size,map:m,depth:d,x:1e9,z:1e9,stale:true}};
  const near=mk(34,8,180,[2048,1024]),far=mk(430,44,1000,[2048,1024]);
  U.uShD.value=near.map.texture;U.uShM.value=near.l.shadow.matrix;U.uShG.value=far.l.shadow.matrix;
  // aim one map at a point on the ground, snapped to its own pixels so that edges do not crawl
  const aim=(m,x,z)=>{const s=U.uSun.value,h=m.w*s.y+m.hy,cm=m.l.shadow.camera;Z.copy(s);X.set(Z.z,0,-Z.x).normalize();Y.crossVectors(Z,X);
    c.set(x,hgt(x,z),z);const tx=2*m.w/m.size[0],ty=2*h/m.size[1],a=Math.round(c.dot(X)/tx)*tx,b=Math.round(c.dot(Y)/ty)*ty,e=c.dot(Z);
    const t=m.l.target.position;t.copy(X).multiplyScalar(a).addScaledVector(Y,b).addScaledVector(Z,e);m.l.position.copy(t).addScaledVector(Z,m.back);
    cm.left=-m.w;cm.right=m.w;cm.top=h;cm.bottom=-h;cm.near=1;cm.far=m.back+m.w*1.1;cm.updateProjectionMatrix();m.l.updateMatrixWorld();m.l.target.updateMatrixWorld();
    (m===near?U.uShP:U.uShQ).value.set(cm.far-cm.near,2*m.w,2*h);m.l.shadow.needsUpdate=true;m.x=x;m.z=z;m.stale=false};
  // instanced things are stored nearest first: draw only as many into a map as can reach it
  const reach=(m,o)=>{const a=o.instanceMatrix.array,s=U.uSun.value,l=Math.hypot(s.x,s.z),sx=s.x/l,sz=s.z/l,w=m.w*1.42+14;let n=o.count;
    while(n>0){const x=a[n*16-4]-m.x,z=a[n*16-2]-m.z,t=cl(x*sx+z*sz,0,m.back),u=x-sx*t,v=z-sz*t;if(u*u+v*v<w*w)break;n--}return n};
  // three.js draws its shadow maps from inside render(); hand it our two maps there
  const draw=R.shadowMap.render;let want=false;R.shadowMap.autoUpdate=true;
  const fill=(m,sc,cm)=>{if(!m.l.shadow.needsUpdate)return;const keep=[];for(const o of sc.children)if(o.isInstancedMesh&&o.castShadow&&o.visible){keep.push(o,o.count);o.count=reach(m,o)}
    draw.call(R.shadowMap,[m.l],sc,cm);for(let i=0;i<keep.length;i+=2)keep[i].count=keep[i+1]};
  R.shadowMap.render=(l,sc,cm)=>{if(!want||sc!==scene)return;want=false;fill(near,sc,cm);fill(far,sc,cm)};
  return{near,far,update(){
    U.uShT.value=near.depth;U.uShF.value=far.depth; // from the first real shadow pass on
    U.uShN.value=[3,5,8][Q.tier];const k=U.uCar.value;
    aim(near,k.x+k.z*22,k.y+k.w*22);
    const fx=k.x+k.z*250,fz=k.y+k.w*250;if(far.stale||Math.hypot(fx-far.x,fz-far.z)>70)aim(far,fx,fz);
    want=true}}})();
Q.on.push(()=>{Shade.far.stale=true});

// ----- the sky around the car, captured for reflections (built-in materials) and as soft light for everything (uSH) -----
const Env=(()=>{
  const N=128,sc=new T.Scene(),cube=new T.WebGLCubeRenderTarget(N,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter});
  const eye=new T.CubeCamera(.1,2000,cube);eye.coordinateSystem=R.coordinateSystem;eye.updateCoordinateSystem();eye.updateMatrixWorld();
  // the sky mesh is added by 14_sky.js; this shell adds the lit ground with its road below, and the dark mass of the storms above
  const shell=new T.Mesh(new T.SphereGeometry(700,32,24),mat('varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',`
  varying vec3 vD;void main(){vec3 d=normalize(vD);float l=length(d.xz)+1e-4;
   if(d.y<0.){vec2 p=uCar.xy+d.xz*(1.1/max(-d.y,.003));float d1,d2,i,j;vec2 cc=cellOf(p,d1,d2,i,j);float e=min(abs(d1)-gW1,abs(d2)-gW2);
    vec3 a=mix(vec3(.07),mix(uVerge,(uCrop[0]+uCrop[1]+uCrop[2]+uCrop[3]+uCrop[4])*.2,smoothstep(8.,16.,e))*.75,smoothstep(-1.,1.5,e));
    gl_FragColor=vec4(mix(a*(uSunC*uSun.y*sunVis(p)+ambient(vec3(0.,1.,0.))*mix(.5,1.,stormShade(p))/uEnvI),hz(d),exp(d.y*26.)),1.);return;}
   vec4 o=vec4(0.);for(int k=0;k<3;k++){vec4 s=uSt[k];if(s.z<=0.)continue;vec2 q=s.xy-uEye.xz;float D=length(q),t=dot(q,d.xz)/l,lat=abs(q.x*d.z-q.y*d.x)/l,y=t*d.y/l;
     float w=smoothstep(700.,330.,lat+90.*(texture2D(uN,vec2(lat*.0009,y*.001)).r-.5))*smoothstep(220.,380.,y)*smoothstep(1500.,1000.,y)*step(0.,t); // the tower, side on
     vec2 b=uEye.xz+d.xz*(330./max(d.y,.02))-s.xy;w=max(w,smoothstep(640.,380.,length(b))*smoothstep(.02,.2,d.y));  // the base, overhead
     w*=s.z*.92;vec3 c=mix(uCd*.8,uCt*.5,smoothstep(420.,1250.,y)*.6);c=mix(c,hz(d),1.-exp(-D*.0003));o=vec4(mix(o.rgb,c,w/(w+o.a*(1.-w)+1e-4)),w+o.a*(1.-w));}
   gl_FragColor=o;}`,{side:T.BackSide,depthTest:false,depthWrite:false,transparent:true}));
  shell.frustumCulled=false;shell.renderOrder=50;sc.add(shell);
  // nine numbers that hold the soft light, summed on the GPU from a small copy of the cube
  const K9=new T.WebGLRenderTarget(9,1,{type:T.HalfFloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:false}),goal=U.uSH.value.map(()=>V()),buf=new Float32Array(36),gl=R.getContext();
  const sum=new T.ShaderMaterial({vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',depthTest:false,depthWrite:false,uniforms:{c:{value:cube.texture}},fragmentShader:`precision highp float;precision highp samplerCube;uniform samplerCube c;
   void main(){int q=int(gl_FragCoord.x);vec3 s=vec3(0.);for(int f=0;f<6;f++)for(int y=0;y<8;y++)for(int x=0;x<8;x++){vec2 u=(vec2(float(x),float(y))+.5)*.25-1.;
    vec3 d=f==0?vec3(1.,u.y,u.x):f==1?vec3(-1.,u.y,u.x):f==2?vec3(u.x,1.,u.y):f==3?vec3(u.x,-1.,u.y):f==4?vec3(u.x,u.y,1.):vec3(u.x,u.y,-1.);float r=dot(d,d),w=.0625/(r*sqrt(r));vec3 n=d/sqrt(r);
    float b=q==0?.0795775:q==1?.159155*n.y:q==2?.159155*n.z:q==3?.159155*n.x:q==4?.298415*n.x*n.y:q==5?.298415*n.y*n.z:q==6?.0248679*(3.*n.z*n.z-1.):q==7?.298415*n.x*n.z:.0746039*(n.x*n.x-n.y*n.y);
    s+=min(textureLod(c,d,4.).rgb,vec3(30.))*(b*w);}
    gl_FragColor=vec4(s,1.);}`});
  const tri=new T.Scene(),oc=new T.OrthographicCamera(-1,1,1,-1,0,1);{const m=new T.Mesh(new T.PlaneGeometry(2,2),sum);m.frustumCulled=false;tri.add(m)}
  let this_=null,fails=0,gen=null,rt=null,step=0,wait=0,pbo=null,fence=null,last=1;
  const face=i=>{R.setRenderTarget(cube,i);R.clear(true,true,true);R.render(sc,eye.children[i])};
  const blur=()=>{gen=gen||new T.PMREMGenerator(R);rt=gen.fromCubemap(cube.texture,rt);scene.environment=rt.texture};
  const take=snap=>{const g=U.uEnvI.value;if(!(buf[0]>=0)||buf[3]<.5||!buf.every(v=>Math.abs(v)<8)){this_.dirty=!snap&&fails++<3;return}fails=0;for(let i=0;i<9;i++){const r=buf[i*4],v=buf[i*4+1],b=buf[i*4+2],l=(r*.3+v*.59+b*.11)*.22;goal[i].set(r*.78+l,v*.78+l,b*.78+l).multiplyScalar(g)} // many bounces grey the sky's colour a little
    if(snap)U.uSH.value.forEach((v,i)=>v.copy(goal[i]))};
  const soft=now=>{R.setRenderTarget(K9);R.render(tri,oc);if(now){gl.readPixels(0,0,9,1,gl.RGBA,gl.FLOAT,buf);take(true);return}
    pbo=pbo||gl.createBuffer();gl.bindBuffer(gl.PIXEL_PACK_BUFFER,pbo);gl.bufferData(gl.PIXEL_PACK_BUFFER,144,gl.STREAM_READ);gl.readPixels(0,0,9,1,gl.RGBA,gl.FLOAT,0);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush()};
  const over=(x,z)=>{let s=1;for(const o of U.uSt.value){const a=x-o.x,b=z-o.y;s*=1-.72*Math.exp(-(a*a+b*b)/9e5)*o.z}return s};
  const mixSky=()=>{const h=U.uSH.value,f=(a,s)=>Math.max(0,h[0][a]+s*h[1][a]-h[6][a]-h[8][a]),k=(u,s)=>u.value.setRGB(f('x',s),f('y',s),f('z',s));k(U.uSkyUp,1);k(U.uSkyDn,-1)};
  return this_={dirty:true,scene:sc,get rt(){return rt},goal,reset(){gen=rt=pbo=fence=null;step=0;this.dirty=true},
    // everything at once, for a new day
    update(){const w=U.uFl.value.w;U.uFl.value.w=0;for(let p=0;p<2;p++){for(let i=0;i<6;i++)face(i);soft(true)}blur();U.uFl.value.w=w;this.dirty=false;step=0;wait=2;last=over(U.uEye.value.x,U.uEye.value.z);mixSky()},
    // while driving: one small job per frame, sooner when a storm base slides overhead
    tick(dt){if(this.dirty)return this.update();
      const h=U.uSH.value,k=1-Math.exp(-dt*1.6);for(let i=0;i<9;i++)h[i].lerp(goal[i],k);mixSky();
      if(fence){const r=gl.clientWaitSync(fence,0,0);if(r===gl.ALREADY_SIGNALED||r===gl.CONDITION_SATISFIED){gl.deleteSync(fence);fence=null;gl.bindBuffer(gl.PIXEL_PACK_BUFFER,pbo);gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,buf);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);take(false)}}
      if(step===0){const o=over(U.uEye.value.x,U.uEye.value.z);wait-=dt*(1+Math.abs(o-last)*25);if(!Number.isFinite(wait)){wait=0;last=1} // a timer that is not a number would never ring again
        if(wait<0&&U.uFl.value.w<.05){step=1;last=o}}
      else{const w=U.uFl.value.w;U.uFl.value.w=0;if(step<7)face(step-1);else if(step===7)blur();else if(!fence)soft(false);U.uFl.value.w=w;step=step>7?0:step+1;if(!step)wait=[14,5,2.5][Q.tier]}}}})();

// ----- the lens: HDR picture, contact shading, bloom, motion, water on the glass, exposure and film -----
const Post=(()=>{
  const V0='varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',sc=new T.Scene(),oc=new T.OrthographicCamera(-1,1,1,-1,0,1),qd=new T.Mesh(new T.PlaneGeometry(2,2));qd.frustumCulled=false;sc.add(qd);
  const fs=(f,u,vs)=>new T.ShaderMaterial({vertexShader:'precision highp float;precision highp sampler2D;\n'+(vs||V0),fragmentShader:'precision highp float;precision highp sampler2D;varying vec2 vU;\n'+f,uniforms:u,depthTest:false,depthWrite:false});
  const pass=(m,t)=>{qd.material=m;R.setRenderTarget(t||null);
    if(t&&!Boot.safe&&m.blending===T.NormalBlending&&!m.transparent&&gl.invalidateFramebuffer)gl.invalidateFramebuffer(gl.FRAMEBUFFER,[gl.COLOR_ATTACHMENT0]); // about to be painted over in full: phones need not load the old picture
    R.render(sc,oc)};
  const rtO=(w,h,o={})=>new T.WebGLRenderTarget(w,h,Object.assign({type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false},o));
  const vec=(...a)=>({value:a.length===2?new T.Vector2(...a):a.length===3?V(...a):new T.Vector4(...a)}),tex=()=>({value:null});
  const pr=vec(1,1,.3,14000),px=vec(1,1); // lens shape for turning depth back into metres; size of a half-resolution pixel
  const LZ='uniform vec4 pr;float lz(sampler2D d,vec2 u){float z=texture2D(d,u).r*2.-1.;return 2.*pr.z*pr.w/(pr.w+pr.z-z*(pr.w-pr.z));}vec3 vp(vec2 u,float z){return vec3((u*2.-1.)*pr.xy*z,-z);}float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}\n';
  // darkening where things meet, from depth. r: light left, g: distance in metres, b: 1/(1+distance/50), which blends well between pixels (U.uZ, for soft dust and rain)
  const occ=fs(LZ+`uniform sampler2D d;uniform vec2 px;uniform int n;vec2 at(vec2 u){vec2 f=px*.5;return(floor(clamp(u,px,1.-px)/f)+.5)*f;}
    void main(){vec2 c=at(vU+px*.25);float z=lz(d,c),o=0.;if(z<700.&&n>0){vec3 P=vp(c,z); // every read sits on the middle of a depth pixel, or flat ground shows stripes
    vec2 ex=vec2(px.x,0.),ey=vec2(0.,px.y);float r=lz(d,c+ex),l=lz(d,c-ex),t=lz(d,c+ey),b=lz(d,c-ey);
    vec3 X=abs(r-z)<abs(l-z)?vp(c+ex,r)-P:P-vp(c-ex,l),Y=abs(t-z)<abs(b-z)?vp(c+ey,t)-P:P-vp(c-ey,b),N=normalize(cross(X,Y));
    float R=.75+z*.022,s=min(R/(z*pr.y)*.5,.13),a=ign(gl_FragCoord.xy)*6.2832;
    for(int i=0;i<n;i++){float q=(float(i)+.6)/float(n);vec2 u=at(vU+vec2(cos(a),sin(a))*vec2(px.x/px.y,1.)*s*q);a+=2.4;vec3 v=vp(u,lz(d,u))-P;float e=dot(v,v);o+=max(dot(v,N)-.012*z*.12-.015,0.)*max(1.-e/(R*R*1.5),0.)/(e+.03*R)*R;}
    o=clamp(o*.85/float(n),0.,1.);}
    gl_FragColor=vec4(1.-o,z,1./(1.+z*.02),1.);}`,{d:tex(),pr,px,n:{value:8}});
  const occB=fs(`uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture2D(t,vU).rgb;float s=c.r,w=1.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){if(x==0&&y==0)continue;vec2 q=texture2D(t,vU+vec2(float(x),float(y))*px*1.5).rg;float k=max(0.,1.-abs(q.g-c.g)/(c.g*.03+.06));s+=q.r*k;w+=k;}gl_FragColor=vec4(s/w,c.gb,1.);}`,{t:tex(),px});
  const occA=fs(`uniform sampler2D t;void main(){float a=texture2D(t,vU).r;gl_FragColor=vec4(pow(vec3(a),vec3(1.12,1.18,1.2)),1.);}`,{t:tex()});
  Object.assign(occA,{transparent:true,blending:T.CustomBlending,blendSrc:T.ZeroFactor,blendDst:T.SrcColorFactor,blendEquation:T.AddEquation,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor});
  // half-size copy. alpha 0 marks the player's rig, which moves with the camera and must stay sharp
  const half=fs(LZ+`uniform sampler2D t,d;uniform vec2 px;uniform mat4 cv;void main(){vec2 o=px*.5;vec3 c=texture2D(t,vU+vec2(-o.x,-o.y)*.5).rgb+texture2D(t,vU+vec2(o.x,-o.y)*.5).rgb+texture2D(t,vU+vec2(-o.x,o.y)*.5).rgb+texture2D(t,vU+vec2(o.x,o.y)*.5).rgb;
    vec3 q=(cv*vec4(vp(vU,lz(d,vU)),1.)).xyz;float m=step(1.75,abs(q.x))+step(4.1,abs(q.z))+step(abs(q.y-2.1),2.02)*-1.+1.;gl_FragColor=vec4(min(c*.25,vec3(60.)),min(m,1.));}`,{t:tex(),d:tex(),px,pr,cv:{value:new T.Matrix4()}});
  const down=fs('uniform sampler2D t;uniform vec2 q;uniform float k;void main(){vec3 c=vec3(0.);float w=0.;for(int i=0;i<5;i++){vec2 o=i==4?vec2(0.):vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);vec3 s=texture2D(t,vU+o*q).rgb;float l=max(s.r,max(s.g,s.b)),e=(i==4?1.:.75)/(1.+k*l*.25);c+=s*mix(1.,.12+.88*smoothstep(.5,2.6,l),k)*e;w+=e;}gl_FragColor=vec4(c/w,1.);}',{t:tex(),q:vec(1,1),k:{value:0}});
  const up=fs('uniform sampler2D t;uniform vec2 q;uniform float g;void main(){vec3 c=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){float w=(x==0?2.:1.)*(y==0?2.:1.)/16.;c+=texture2D(t,vU+vec2(float(x),float(y))*q).rgb*w;}gl_FragColor=vec4(c*g,1.);}',{t:tex(),q:vec(1,1),g:{value:.85}});up.blending=T.AdditiveBlending;up.transparent=true;
  // blur from the camera's own movement over a short exposure, or a soft foreground when shooting photos
  const mot=fs(LZ+`uniform sampler2D t,d;uniform mat4 pm;uniform vec2 px;uniform int n;uniform float dof;void main(){float z=lz(d,vU);vec4 c=texture2D(t,vU);if(c.a<.5&&dof<=0.){gl_FragColor=vec4(c.rgb,0.);return;}
    vec2 v;float w;vec3 s=c.rgb;float k=1.,j=ign(gl_FragCoord.xy);
    if(dof>0.){float r=dof*clamp(1.-z/26.,0.,1.);w=smoothstep(.6,2.2,r);if(w>0.)for(int i=0;i<n;i++){float a=j*6.28+float(i)*2.4,q=sqrt((float(i)+.5)/float(n))*r;s+=texture2D(t,vU+vec2(cos(a),sin(a))*q*px).rgb;k+=1.;}}
    else{vec4 q=pm*vec4(vp(vU,z),1.);v=vU-(q.xy/q.w*.5+.5);float l=length(v/px);v*=min(1.,34./max(l,1e-3));w=smoothstep(.7,2.6,l);
     if(w>0.)for(int i=0;i<n;i++){vec4 b=texture2D(t,vU+v*((float(i)+j)/float(n)-.5));s+=b.rgb*b.a;k+=b.a;}}
    gl_FragColor=vec4(s/k,w);}`,{t:tex(),d:tex(),pm:{value:new T.Matrix4()},px,pr,n:{value:8},dof:{value:0}});
  // light that hangs in the air: headlamp beams at night, or shafts from a low sun in front of the lens
  const mist=fs(COMMON+LZ.replace(/float ign[^\n]*/,'')+`uniform sampler2D zt;uniform mat4 cw;uniform float dens;void main(){float z=min(texture2D(zt,vU).g,75.);vec3 d=mat3(cw)*vec3((vU*2.-1.)*pr.xy,-1.);vec3 s=vec3(0.);float n=0.,j=ign(gl_FragCoord.xy);
    for(int i=0;i<10;i++){float q=(float(i)+j)*.1,t=q*q*z;vec3 p=uEye+d*t;float g=.5+texture2D(uN,p.xz*.021+vec2(uT*.05,p.y*.06)).r;s+=beam(p)*g*(2.*q*z*.1);}
    gl_FragColor=vec4(s*dens,1.);}`,Object.assign({},U,{pr,zt:tex(),cw:{value:new T.Matrix4()},dens:{value:.01}}));
  const shaft=fs(`uniform sampler2D t,zt;uniform vec4 sp;float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}void main(){vec2 v=(sp.xy-vU);vec3 s=vec3(0.);float j=ign(gl_FragCoord.xy);for(int i=0;i<12;i++){float q=(float(i)+j)/12.;vec2 u=vU+v*q*.85;float g=step(3000.,texture2D(zt,u).g);s+=min(texture2D(t,u).rgb,vec3(3.))*g*(1.-q*.6)*exp(-dot(u-sp.xy,u-sp.xy)*14.);}gl_FragColor=vec4(s*sp.w*.009,1.);}`,{t:tex(),zt:tex(),sp:vec(0,0,0,0)});
  const tiny=fs('uniform sampler2D t;void main(){vec3 c=vec3(0.);for(int y=0;y<4;y++)for(int x=0;x<4;x++){vec3 q=texture2D(t,vU+(vec2(float(x),float(y))-1.5)*vec2(.25/14.,.25/18.)).rgb;c+=min(q,vec3(6.));}gl_FragColor=vec4(c/16.,1.);}',{t:tex()});
  // exposure: one pixel that drifts toward what the scene needs
  const eyeM=fs(`uniform sampler2D t,o;uniform float rate,key,lim;void main(){float s=0.,w=0.;for(int y=0;y<9;y++)for(int x=0;x<7;x++){vec2 u=(vec2(float(x),float(y))+.5)/vec2(7.,9.);float k=exp(-dot(u-vec2(.5,.45),u-vec2(.5,.45))*3.);vec3 c=texture2D(t,u).rgb;s+=log2(clamp(dot(c,vec3(.25,.65,.1)),.002,6.))*k;w+=k;}
    float e=clamp((log2(key)-s/w)*.62,-lim,lim);float p=texture2D(o,vec2(.5)).r;gl_FragColor=vec4(rate>=1.?e:mix(p,e,rate),0.,0.,1.);}`,{t:tex(),o:tex(),rate:{value:1},key:{value:.2},lim:{value:1}});
  // rain and mud on the glass. rg: how far the picture is bent, b: blur from water film, a: mud
  const glass=fs(`uniform sampler2D uN;uniform float tm,wet,mud,asp,run;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   vec3 drops(vec2 u,float n,float sp,float s){vec2 g=u*n;float c=floor(g.x);g.y+=tm*sp*(.4+h(vec2(c,s)))+h(vec2(c,s+9.))*17.;vec2 i=floor(g),f=fract(g)-.5;float r=h(i+s),q=fract(r*7.+tm*(.12+.2*r));if(r>wet*.62)return vec3(0.);
     vec2 o=(vec2(h(i+s+3.),h(i+s+5.))-.5)*.5;f-=o;f.x+=.05*sin(g.y*9.+r*40.);float R=(.05+.12*fract(r*31.))*smoothstep(1.,.75,q)*smoothstep(0.,.05,q),d=length(f*vec2(1.,sp>0.?.72:1.));float m=smoothstep(R,R*.55,d);return vec3(f/max(R,.02)*m,m);}
   void main(){vec2 u=vec2(vU.x*asp,vU.y);vec3 a=vec3(0.);float mu=0.,film=0.;
    if(wet>.01){vec3 b=drops(u,5.,.05,1.),c=drops(u*1.13+3.7,11.,0.,2.),e=drops(u+1.9,3.2,.5+run,4.);a=b+c*.8+e;
     // thin water dragged up the glass by the wind, wiped by the airflow in slow bands
     float s=texture2D(uN,vec2(u.x*2.6+.02*sin(u.y*9.),u.y*.16-tm*.09)).g;film=smoothstep(.56,.8,s)*wet*.8*smoothstep(.2,.9,abs(vU.x-.5)*1.2+abs(vU.y-.42));a.x+=(s-.5)*film*.5;}
    if(mud>.01){for(int k=0;k<2;k++){float n=k==0?6.:13.;vec2 g=u*n+float(k)*5.3,i=floor(g);float r=h(i+77.);if(r<mud*.34){vec2 o=(vec2(h(i+31.),h(i+13.))-.5)*.6,f=fract(g)-.5-o;float R=.05+.13*fract(r*57.);mu=max(mu,smoothstep(R,R*.25,length(f)+.05*(texture2D(uN,u*2.7).r-.5))*(.45+.5*fract(r*91.)));}}}
    gl_FragColor=vec4(-a.xy,clamp(film+a.z,0.,1.),mu);}`,{uN:U.uN,tm:{value:0},wet:{value:0},mud:{value:0},asp:{value:1},run:{value:0}});
  // the final print
  const dev=fs(`uniform sampler2D t,b,m,ai,g,uN;uniform float expo,tm,vig,bl,con,sat;uniform vec2 res;uniform vec3 wb,lo,hi,dirt;uniform vec4 k,sp,sh;varying float vE,vS;
   // k: colour fringe, sharpening, motion or soft focus on, light in the air on. sp: sun on screen, size, strength. sh: heat shimmer height, strength, glass on, grain
   vec3 film(vec3 c){c=mat3(.842479,.0423282,.0423757,.0784336,.8784686,.0784336,.0792237,.0791661,.879143)*c;c=clamp((log2(max(c,1e-8))+12.47393)/16.5,0.,1.);vec3 a=c*c,q=a*a;
     c=15.5*q*a-40.14*q*c+31.96*q-6.868*a*c+.4298*a+.1191*c-.00232;return mat3(1.196879,-.0528968,-.0529716,-.0980209,1.151903,-.0980434,-.0990297,-.0989612,1.151074)*c;}
   float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   void main(){vec2 u=vU,c0=vU-.5,p=1./res;vec4 gl=vec4(0.);
    if(sh.y>0.){float w=exp(-pow((u.y-sh.x)*26.,2.));if(w>.02)u+=(vec2(texture2D(uN,vec2(u.x*3.,u.y*9.-tm*.35)).r,texture2D(uN,vec2(u.x*4.+.5,u.y*12.-tm*.5)).g)-.5)*p*sh.y*w;}
    if(sh.z>0.){gl=texture2D(g,vU);u+=gl.xy*.013;}
    vec3 c=texture2D(t,u).rgb;
    if(k.y>0.){vec3 a=texture2D(t,u+vec2(p.x,p.y)*.8).rgb+texture2D(t,u+vec2(-p.x,p.y)*.8).rgb+texture2D(t,u+vec2(p.x,-p.y)*.8).rgb+texture2D(t,u-p*.8).rgb;a*=.25;
      // sharpen in proportion, so that bright edges do not ring
      vec3 e=(c-a)/(c+a+.02);c*=1.+clamp(e*k.y,-.22,.22);}
    if(k.x>0.){vec2 f=c0*dot(c0,c0)*k.x;c.r=mix(c.r,texture2D(t,u+f).r,.8);c.b=mix(c.b,texture2D(t,u-f).b,.8);}
    if(k.z>0.){vec4 q=texture2D(m,u);c=mix(c,q.rgb,q.a);}
    vec3 bm=texture2D(b,u).rgb;c+=bm*bl;
    if(sh.z>0.){c=mix(c,texture2D(m,u+gl.xy*.026).rgb*1.04+bm*.02,gl.z*.75);c=mix(c,dirt*(.6+.4*h(floor(vU*90.))),gl.w*.9);}
    if(k.w>0.)c+=texture2D(ai,vU).rgb;
    if(vS>0.){vec2 a=vec2(res.x/res.y,1.),d=(vU-sp.xy)*a;float r=length(d);vec3 s=vec3(1.,.82,.6)*(3.*exp(-r*r*2600.)+.5*exp(-r*22.)+.16*exp(-r*5.)+.035*exp(-r*1.6));
      for(int i=0;i<3;i++){float q=i==0?.55:i==1?1.35:1.8;vec2 o=(vU-mix(sp.xy,vec2(1.)-sp.xy,q*.72))*a;float R=i==0?.035:i==1?.07:.11;s+=(i==1?vec3(.5,.7,.5):vec3(.75,.5,.35))*smoothstep(R,R*.82,length(o))*.018;}
      c+=s*vS*sp.w;}
    c*=wb*expo*exp2(vE);c*=1.-vig*dot(c0,c0)*(1.4+dot(c0,c0));
    c=clamp(film(c),0.,1.);
    // grade in display light: contrast around middle grey, colour in shadows and highlights, saturation
    c=mix(c,c*c*(3.-2.*c),(con-1.)*3.4);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);c+=lo*(1.-l)*(1.-l)+hi*l*l;
    c+=(h(gl_FragCoord.xy+fract(tm)*61.)+h(gl_FragCoord.yx+fract(tm*1.7)*37.)-1.)*sh.w*(.35+1.3*sqrt(max(l*(1.-l),0.)));
    gl_FragColor=vec4(c,1.);}`,
   {t:tex(),b:tex(),m:tex(),ai:tex(),g:tex(),ad:tex(),uN:U.uN,expo:{value:1},tm:{value:0},vig:{value:.62},bl:{value:.03},con:{value:1.1},sat:{value:1},res:vec(1,1),wb:vec(1,1,1),lo:vec(0,0,0),hi:vec(0,0,0),dirt:{value:C(0)},k:vec(0,0,0,0),sp:vec(0,0,0,0),sh:vec(0,0,0,0)},
   `uniform sampler2D ad,t;uniform vec4 sp;uniform float expo;varying vec2 vU;varying float vE,vS;void main(){vU=uv;vE=texture2D(ad,vec2(.5)).r;vS=0.;
     if(sp.w>0.){for(int i=0;i<9;i++){vec2 o=vec2(float(i%3)-1.,float(i/3)-1.)*sp.z,q=sp.xy+o;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)continue;vec3 c=texture2D(t,q).rgb;vS+=smoothstep(.8,2.2,max(c.r,c.g))/9.;}}gl_Position=vec4(position.xy,0.,1.);}`);

  let ms=null,main=null,chain=[],aoA=null,aoB=null,mo=null,air=null,gls=null,w=2,h=2,ad=[rtO(1,1),rtO(1,1)],met=rtO(14,18),tLast=-1,warm=false;
  const m4=new T.Matrix4(),m5=new T.Matrix4(),sunS=V(),gl=R.getContext();
  const kill=()=>{for(const r of[ms,main,aoA,aoB,mo,air,gls,...chain])if(r){r.dispose();if(r.depthTexture)r.depthTexture.dispose()}ms=null};
  return{expo:1,pass,fs,rtO,get rt(){return main},clouds:null,dev,wet:0,mud:0,view:{p:V(),q:new T.Quaternion(),dt:.016,v:V()},
    grade(g){const u=dev.uniforms;u.con.value=g.con;u.sat.value=g.sat;u.wb.value.set(...g.wb);u.lo.value.set(...g.lo);u.hi.value.set(...g.hi);eyeM.uniforms.key.value=g.key;eyeM.uniforms.lim.value=g.adapt;tLast=-1},
    size(){const s=R.getDrawingBufferSize(new T.Vector2());w=s.x;h=s.y;kill();const hw=Math.max(2,w>>1),hh=Math.max(2,h>>1);
      const d=new T.DepthTexture(w,h,T.UnsignedIntType);
      // solid things are drawn with multisampling and resolved once; everything after that works on the plain picture
      main=rtO(w,h,{depthBuffer:true,depthTexture:d});
      if(Q.tier>0){ms=rtO(w,h,{depthBuffer:true,depthTexture:d,samples:Boot.safe?0:Q.tier>1?4:2});ms.texture=main.texture;R.setRenderTarget(ms)}
      R.setRenderTarget(main);R.setRenderTarget(null);
      chain=[];let a=w,b=h;for(let i=0;i<6;i++){a=Math.max(2,a>>1);b=Math.max(2,b>>1);chain.push(rtO(a,b))}
      aoA=aoB=mo=air=gls=null;if(Q.tier>0){aoA=rtO(hw,hh,{minFilter:T.NearestFilter,magFilter:T.LinearFilter});aoB=rtO(hw,hh,{minFilter:T.NearestFilter,magFilter:T.LinearFilter});mo=rtO(hw,hh);air=rtO(hw>>1,hh>>1)}
      gls=rtO(hw,hh,{});px.value.set(1/hw,1/hh);U.uRes.value.set(w,h);
      if(this.clouds&&this.clouds.size)this.clouds.size(w,h)},
    render(){
      const full=Q.tier>1,mid=Q.tier>0,now=K.t,dt=tLast<0||now<tLast?9:now-tLast;tLast=now;
      const th=Math.tan(cam.fov/114.592);pr.value.set(th*cam.aspect,th,cam.near,cam.far);
      Env.tick(Math.min(dt,.1));Shade.update();
      if(!warm){warm=true;R.compile(scene,cam);for(const m of[mist,shaft,glass,mot,occ,occB])pass(m,met)} // build every shader now, not when the first bolt or raindrop appears
      cam.layers.set(0);R.setRenderTarget(ms||main);R.autoClear=true;R.render(scene,cam);R.autoClear=false; // clears by itself, after the shadow maps
      if(ms&&gl.invalidateFramebuffer){R.setRenderTarget(ms);gl.invalidateFramebuffer(gl.FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT])} // the samples are not needed again
      const dz=main.depthTexture;
      if(mid){const u=occ.uniforms;u.d.value=dz;u.n.value=full?9:5;pass(occ,aoA);occB.uniforms.t.value=aoA.texture;pass(occB,aoB);occA.uniforms.t.value=aoB.texture;pass(occA,main);U.uZ.value=aoB.texture;U.uZOn.value=1}else U.uZOn.value=0;
      if(this.clouds)this.clouds.render(main,pass); // may read main.depthTexture into its own target, then blend over main
      cam.layers.set(1);R.setRenderTarget(main);R.render(scene,cam);cam.layers.enableAll();
      // half-size copy, then bloom
      m4.copy(rig?rig.matrixWorld:m4.identity()).invert().multiply(cam.matrixWorld);
      {const u=half.uniforms;u.t.value=main.texture;u.d.value=dz;u.cv.value.copy(m4);pass(half,chain[0])}
      for(let i=1;i<chain.length;i++){const u=down.uniforms,s=chain[i-1];u.t.value=s.texture;u.q.value.set(1/s.width,1/s.height);u.k.value=i===1?1:0;pass(down,chain[i])}
      {const u=eyeM.uniforms;tiny.uniforms.t.value=chain[0].texture;pass(tiny,met);ad.reverse();u.t.value=met.texture;u.o.value=ad[1].texture;u.rate.value=dt>1?1:1-Math.exp(-dt*1.1);pass(eyeM,ad[0])}
      for(let i=chain.length-1;i>1;i--){const u=up.uniforms,s=chain[i];u.t.value=s.texture;u.q.value.set(1/s.width,1/s.height);pass(up,chain[i-1])}
      const u=dev.uniforms,vw=this.view,sp=Math.hypot(P0.vx,P0.vz),drive=G.mode==='drive',photo=G.mode==='cam'||G.mode==='air';
      // motion blur or photo focus
      let blur=0;if(mid&&(photo||drive&&!calm&&(sp>6||P0.air>0))){const q=mot.uniforms;q.t.value=chain[0].texture;q.d.value=dz;q.n.value=full?9:5;q.dof.value=photo?cl((60-cam.fov)/45)*9*(h/1230):0;
        if(!photo){const f=.0135/Math.max(vw.dt,.004);m5.copy(cam.projectionMatrix).multiply(m4.compose(vw.p.clone().multiplyScalar(f),new T.Quaternion().slerp(vw.q,Math.min(f,1.6)),_s.set(1,1,1)));q.pm.value.copy(m5);_s.set(1,1,1)}
        if(!photo||q.dof.value>.5){pass(mot,mo);blur=1}}
      // light in the air
      let lit=0;if(mid&&U.uBeam.value>.5){const q=mist.uniforms;q.zt.value=U.uZ.value;q.cw.value.copy(cam.matrixWorld);q.dens.value=.0007+.0016*U.uWet.value+.0012*U.uDusty.value;pass(mist,air);lit=1}
      sunS.copy(U.uSun.value).transformDirection(cam.matrixWorldInverse);const front=-sunS.z,sx=sunS.x/front/pr.value.x*.5+.5,sy=sunS.y/front/pr.value.y*.5+.5,edge=front>.05?cl(1.6-2*Math.max(Math.abs(sx-.5),Math.abs(sy-.5))):0,day=1-U.uNight.value;
      if(edge>0&&day>.3){u.sp.value.set(sx,sy,.012,edge*day);if(full&&!lit){const q=shaft.uniforms;q.t.value=chain[0].texture;q.zt.value=U.uZ.value;q.sp.value.copy(u.sp.value);pass(shaft,air);lit=1}}else u.sp.value.w=0;
      // water and mud on the glass
      const wet=this.wet,mud=this.mud,gl2=wet>.02||mud>.02;if(gl2){const q=glass.uniforms;q.tm.value=calm?3:U.uT.value;q.wet.value=wet;q.mud.value=mud;q.asp.value=w/h;q.run.value=sp*.01;pass(glass,gls);u.dirt.value.copy(U.uDust.value).multiplyScalar(.22).multiply(U.uSkyUp.value)}
      const hy=.5+Math.tan(-cam.rotation.x)/pr.value.y*.5,tele=cl(40/cam.fov,.4,3);
      u.t.value=main.texture;u.b.value=chain[1].texture;u.m.value=blur?mo.texture:chain[0].texture;u.ai.value=air?air.texture:null;u.g.value=gls.texture;u.ad.value=ad[0].texture;
      u.expo.value=this.expo*(photo?CamSet.expo:1);u.tm.value=calm?0:U.uT.value;u.res.value.set(w,h);
      u.k.value.set(full?.011:0,full?.9:mid?.6:0,blur,lit);u.sh.value.set(hy,full&&!calm&&day>.7&&U.uWet.value<.1?2.6*tele:0,gl2?1:0,photo?.022:.015);
      pass(dev,null)}}})();
Q.on.push(()=>Post.lock||Post.size());
