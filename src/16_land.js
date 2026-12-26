// ===== The land: textures, field map, ground shader and everything that grows =====
// Baked by tools/bake/*.py: tiling materials (tone, hue, normal) and a plant atlas. Until the images arrive flat stand-ins are used.
const LandTex=(()=>{
  const u={uG:{value:null},uPr:{value:null},uPl:{value:null}},ready=[];
  const flat=(L,ov)=>{const d=new Uint8Array(4*L).fill(128);if(ov)d.set([0,0,128,0],20);const t=new T.DataArrayTexture(d,1,1,L);t.needsUpdate=true;return t};
  u.uG.value=flat(6,true);u.uPr.value=flat(9);{const t=new T.DataTexture(new Uint8Array(4),1,1);t.needsUpdate=true;u.uPl.value=t}
  const img=s=>new Promise((r,x)=>{const i=new Image();i.onload=()=>r(i);i.onerror=x;i.src=s});
  const px=(i,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0,w,h);return x.getImageData(0,0,w,h).data};
  const tex=t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());t.needsUpdate=true;return t};
  // planes to an RGBA texture array: tone, hue, normal x, normal y. The raw layer keeps its three planes as they are.
  function stack(a,b,N,L,bump,raw){const A=px(a,N*L,N*2),B=px(b,N*L,N),W4=N*L*4,o=new Uint8Array(N*N*4*L),m=N-1;
    for(let l=0;l<L;l++){const k=bump[l],x0=l*N*4;for(let y=0;y<N;y++){const t=y*W4+x0,h=(N+y)*W4+x0,hu=(N+((y+m)&m))*W4+x0,hd=(N+((y+1)&m))*W4+x0;let q=(l*N+y)*N*4;
      for(let x=0;x<N;x++,q+=4){const i=x*4;o[q]=A[t+i];o[q+1]=B[t+i];
        if(l===raw){o[q+2]=A[h+i];o[q+3]=0}else{const nx=128+(A[h+((x+m)&m)*4]-A[h+((x+1)&m)*4])*k,ny=128+(A[hu+i]-A[hd+i])*k;o[q+2]=nx<0?0:nx>255?255:nx;o[q+3]=ny<0?0:ny>255?255:ny}}}}
    return tex(new T.DataArrayTexture(o,N,N,L))}
  async function start(){if(typeof LANDTEX==='undefined')return;const D=LANDTEX,[ga,gb,pa,pb,c,al]=await Promise.all([D.ground_a,D.ground_b,D.props_a,D.props_b,D.plants_rgb,D.plants_a].map(img));
    const rest=()=>new Promise(r=>setTimeout(r,0)); // give the page a frame between the heavy steps
    u.uG.value=stack(ga,gb,512,6,[.55,.8,.9,.7,.8,0],5);await rest();u.uPr.value=stack(pa,pb,256,9,[.12,.7,.6,1.1,.6,.8,.15,.5,.6],-1);await rest();
    const w=c.width,h=c.height,p=px(c,w,h),q=px(al,w,h),o=new Uint8Array(p.buffer.slice(0));for(let i=0;i<o.length;i+=4)o[i+3]=q[i];
    const t=new T.DataTexture(o,w,h,T.RGBAFormat);t.colorSpace=T.SRGBColorSpace;tex(t);t.wrapS=t.wrapT=T.ClampToEdgeWrapping;u.uPl.value=t;await rest();
    for(const f of ready)f();if(window.dryStop&&window.dryline)window.dryline.render()}
  return{u,ready,start(){start().catch(e=>console.warn('land textures',e))}}})();

// Field map: which crop grows in every quarter cell, and what stands in every cell. The same tables feed the shaders and the prop placement.
// kinds: 0 wheat, 1 stubble, 2 corn, 3 ploughed, 4 pasture, 5 sorghum, 6 prairie, 7 low row crop
const Fields=(()=>{
  const DAY=[ // five crops a day (colours are DAYS.crop): kind and share, then soil, gravel and dry grass colours
    {k:[[0,.36],[1,.14],[2,.18],[3,.1],[4,.22]],soil:'#75604a',grav:'#c9bca4',dry:'#b7a56c'},
    {k:[[3,.2],[7,.26],[1,.14],[5,.16],[4,.24]],soil:'#7d5440',grav:'#bb9c84',dry:'#b79f6e'},
    {k:[[6,.34],[2,.16],[4,.26],[1,.1],[6,.14]],soil:'#8f7a58',grav:'#c8bca2',dry:'#bdb07a'},
    {k:[[4,.3],[1,.18],[2,.14],[3,.1],[6,.28]],soil:'#6b4a3a',grav:'#b0947f',dry:'#9c9058'},
    {k:[[0,.3],[3,.18],[4,.28],[6,.14],[5,.1]],soil:'#94785a',grav:'#cbb894',dry:'#c2ad73'},
    {k:[[2,.42],[7,.34],[4,.13],[1,.05],[6,.06]],soil:'#4a3b2e',grav:'#c4bda9',dry:'#a39a5c'},
    {k:[[0,.22],[2,.24],[7,.16],[4,.24],[6,.14]],soil:'#5b4a38',grav:'#c2b698',dry:'#b5a76a'},
    {k:[[2,.44],[7,.42],[4,.07],[1,.04],[3,.03]],soil:'#3a3029',grav:'#c2beb2',dry:'#979257'}],
   H=[.95,.26,2.25,.0,.36,1.2,.8,.58],ROW=[0,.42,.76,.95,0,.76,0,.98]; // full height and row spacing in metres
  const N=64,M=N*2,q=new Uint8Array(M*M*4),c=new Float32Array(N*N*4),tq=new T.DataTexture(q,M,M),tc=new T.DataTexture(c,N,N,T.RGBAFormat,T.FloatType);
  for(const t of[tq,tc]){t.magFilter=t.minFilter=T.NearestFilter;t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true}
  // mean colour of each plant card in linear light, so that cards and far fields match
  const MEAN={wheat:[.337,.221,.078],stub:[.34,.242,.096],corn:[.105,.16,.035],short:[.17,.176,.054],milo:[.1,.115,.03],tall:[.17,.164,.051],cotton:[.052,.088,.019]};
  const CARD=['wheat','stub','corn','stub','short','milo','tall','cotton'];
  const u={uCM:{value:tq},uFM:{value:tc},uKind:{value:[0,1,2,3,4].map(()=>new T.Vector4())},uTint:{value:[0,1,2,3,4].map(()=>V(1,1,1))},uTintV:{value:V(1,1,1)},uSoil:{value:C(0)},uGrav:{value:C(0)},uDry:{value:C(0)},uLq:{value:2}};
  // What stands in the fields on a day of the year (doy) at a latitude. Winter wheat is green in spring, gold for two weeks, then cut, about
  // five days later for each degree north. Corn comes up in May and is taller than a rig by mid July. Without a date everything is grown.
  let K=null,dressed=0;
  const season=(k,doy,la)=>{if(doy==null)return[k,H[k]];const ripe=152+(la-35)*5,up=k===2?128+(la-40)*1.5:k===7?138+(la-40)*1.2:155,g=(a,b)=>sm(a,b,doy);
    if(k===0)return doy<ripe-12?[0,H[0]*Math.max(.32,g(ripe-85,ripe-28)),'#5c7a3a']:doy<ripe+12?[0,H[0]]:[1,H[1],'#bda57c'];
    if(k===2||k===5||k===7){if(doy<up)return[3,0,DAY_SOIL];const h=H[k]*g(up-6,up+(k===2?62:55));return k!==7&&h<.6?[7,Math.max(.16,h),'#5f8440']:[k,Math.max(.16,h),doy<up+45?'#58793a':null]}
    if(k===4||k===6)return[k,H[k],null,.5*(1-g(100+(la-36)*3,140+(la-36)*3))]; // last year's dead grass still shows in April
    return[k,H[k]]},DAY_SOIL='soil';
  function dress(n){const d=DAYS[n],D=DAY[n],mixc=(a,b,t)=>'#'+C(a).lerp(C(b),t).getHexString();K=D.k.map(([k,share],i)=>{const[k1,h,c,dead]=season(k,d.doy,d.la);return[k1,share,h,c==='soil'?D.soil:c||(dead?mixc(LAND0[n].crop[i],D.dry,dead):LAND0[n].crop[i])]});d.crop=K.map(k=>k[3]);const v=season(4,d.doy,d.la)[3];d.verge=v?mixc(LAND0[n].verge,D.dry,v):LAND0[n].verge;dressed++}
  const now=()=>K||(dress(Math.max(day,0)),K);
  let day=-1,worn=-1;const own=new Float64Array(N*N);
  // a place inside a cell, u and v from its west and north road to its east and south road
  const spot=(cx,cz,u,v)=>{let x=(cx+u)*S,z=(cz+v)*S;for(let n=0;n<2;n++){z=mix(rz(cz,x),rz(cz+1,x),v);x=mix(rx(cx,z),rx(cx+1,z),u)}return[x,z]};
  // what stands in a cell: 1 farm, 2 bales, 3 wind turbine, 4 cattle, 6 town, 7 wood, 8 open grass, 0 nothing. Everything keeps clear of water, rails and missing roads.
  const PIV=[.2,.34,.16,.0,.26,.0,.1,.0],free=(l,r)=>l.every(([x,z])=>Roads.gap(x,z)>r);let tyC=new Map(),from=null,ser=0; // from: the map these cells belong to. Two towns can share one kind of land
  function type(cx,cz){if(Roads.map!==from){from=Roads.map;ser++;tyC=new Map()}const key=cz*65536+cx;let v=tyC.get(key);if(v!==undefined)return v;const o=Roads.cellThing(cx,cz),t=HS(cx,cz,1);v=0;
    if(o)v=o===1?7:o===2?(t<.4?4:8):6;
    else if(t<.34){const z=(cz+.3+.4*HS(cx,cz,2))*S,x=rx(cx,z)+44;if(Roads.cls('z',cx,z)>1&&free([[x+16,z-24],[x+16,z],[x+4,z+34],[x+30,z+66]],24)&&z-rz(cz,x+20)>50&&rz(cz+1,x+20)-z>88)v=1}
    else if(t<.5)v=2;else if(t<.68){if(Math.max(day,0)!==2&&HS(cx>>2,cz>>2,207)<.36&&free([spot(cx,cz,.5,.5)],60))v=3}else if(t<.82)v=4;
    if(tyC.size>9000)tyC=new Map();tyC.set(key,v);return v}
  // centre-pivot irrigation: four round fields in a flat, dry, square cell
  const pivot=(cx,cz)=>{if(HS(cx>>1,cz>>1,211)*.6+HS(cx,cz,210)*.4>PIV[Math.max(day,0)]*1.35||Roads.cellThing(cx,cz)||type(cx,cz)===1||type(cx,cz)===3)return false;for(const[u,v]of[[0,0],[1,0],[0,1],[1,1]]){const c=cross(cz+v,cx+u);if(Math.abs(c.x-(cx+u)*S)>9||Math.abs(c.z-(cz+v)*S)>9)return false}for(let q=0;q<9;q++)if(Roads.gap((cx+.12+.38*(q%3))*S,(cz+.12+.38*(q/3|0))*S)<60)return false;return true};
  const at4=(cx,cz)=>{const y=type(cx,cz);if(y===1){const z=(cz+.3+.4*HS(cx,cz,2))*S;return[rx(cx,z)+44+HS(cx,cz,3)*12,z,1]}if(y===3){const[x,z]=spot(cx,cz,.5+.2*(HS(cx,cz,6)-.5),.5+.2*(HS(cx,cz,7)-.5));return[x,z,3]}if(y===6){const c=cross(cz,cx);return[c.x,c.z,6]}return[0,0,y]};
  // crop slot of a quarter cell; bales lie on stubble and cows graze on grass
  function slot(cx,cz,sx,sz){const m=HS(cx,cz,201);if(m<.35)sx=0;else if(m<.7)sz=0;const D=now(),y=type(cx,cz),want=y===2?1:y===4||y>6?4:-1;
    if(want>=0){const s=D.findIndex(k=>k[0]===want);if(s>=0&&(y>6||!(sx&&sz)))return s}
    let r=HS(cx*2+sx,cz*2+sz,202);for(let s=0;s<5;s++){r-=D[s][1];if(r<0)return s}return 0}
  const grass=()=>{const D=now(),s=D.findIndex(k=>k[0]===4);return s<0?D.findIndex(k=>k[0]===6):s};
  const cell=(x,z)=>{const i=Math.round(z/S),j=Math.round(x/S),d1=z-rz(i,x),d2=x-rx(j,z);return{cx:d2>0?j:j-1,cz:d1>0?i:i-1,e:Math.min(Math.abs(d1)-hw(i,'x',x),Math.abs(d2)-hw(j,'z',z)),d1,d2,i,j}};
  const kind=(cx,cz,sx,sz)=>now()[pivot(cx,cz)?grass():slot(cx,cz,sx,sz)][0]; // along the edge of a cell
  const kindAt=(x,z)=>{const c=cell(x,z);return kind(c.cx,c.cz,x>(c.cx+.5)*S?1:0,z>(c.cz+.5)*S?1:0)};
  // tint that takes a card's mean colour m to the field colour c; hue moves only part of the way so that heads and leaves keep their own colours
  const tone=(o,c,m,k)=>{const L=(a,b,c)=>a*.25+b*.65+c*.1,g=cl(L(c.r,c.g,c.b)/L(...m),.35,2.4);o.set(...[c.r/m[0],c.g/m[1],c.b/m[2]].map(v=>g*mix(1,cl(v/g,.4,2),k)))};
  function update(px,pz){
    type(0,0);if(G.day!==day||dressed!==worn){if(G.day!==day||!K)dress(G.day);day=G.day;worn=dressed;tyC=new Map();ser++;const D=DAY[day],cr=DAYS[day].crop.map(C);K.forEach(([k,,h],s)=>{u.uKind.value[s].set(k,h,ROW[k],0);tone(u.uTint.value[s],cr[s],MEAN[CARD[k]],k===2||k===5?.35:.75)});
      tone(u.uTintV.value,C(DAYS[day].verge),MEAN.tall,.75);u.uSoil.value.set(D.soil);u.uGrav.value.set(D.grav);u.uDry.value.set(D.dry)}
    const ci=Math.floor(px/S),cj=Math.floor(pz/S),w=(a,n)=>((a%n)+n)%n,tag=ser*1e8;let fresh=0;
    for(let b=-20;b<=20;b++)for(let a=-20;a<=20;a++){const cx=ci+a,cz=cj+b,m=HS(cx,cz,201),o=(w(cz,N)*N+w(cx,N))*4,id=tag+(cz+4000)*10000+cx+4000;if(own[o>>2]===id)continue;own[o>>2]=id;fresh=1;const f=at4(cx,cz);c[o]=f[0];c[o+1]=f[1];c[o+2]=f[2];c[o+3]=Roads.station(cz,cx)?1:0;const pv=pivot(cx,cz);
      for(let y=0;y<2;y++)for(let x=0;x<2;x++){const p=(w(cz*2+y,M)*M+w(cx*2+x,M))*4,rx_=m<.35?0:x,rz_=m>=.35&&m<.7?0:y;q[p]=slot(cx,cz,pv?x:x,y);if(pv&&HS(cx*2+x,cz*2+y,212)<.85)q[p]+=64+8*grass();q[p+1]=HS(cx*2+rx_,cz*2+rz_,203)*255;q[p+2]=(HS(cx*2+rx_,cz*2+rz_,204)<.5?1:0)+(pv||m>=.35?2:0)+(pv||m<.35||m>=.7?4:0);q[p+3]=HS(cx*2+rx_,cz*2+rz_,205)*255}}
    if(fresh)tq.needsUpdate=tc.needsUpdate=true}
  Q.on.push(n=>u.uLq.value=n);
  return{u,update,dress,season,get now(){return now()},cell,kindAt,kind,slot,type,spot,pivot,H,MEAN}})();

// shader code shared by the ground, the plants and the trees
const LANDLIB=`
uniform highp sampler2D uCM,uFM;uniform vec4 uKind[5];uniform vec3 uTint[5],uTintV,uSoil,uGrav,uDry;uniform float uLq;
// under a centre pivot the crop is round (98 m) and the corners are grass
vec4 fieldAt(vec2 c,vec2 p){vec2 h=step((c+.5)*S,p);vec4 f=floor(texelFetch(uCM,ivec2(mod(c*2.+h+.5,128.)),0)*255.+.5);
 if(f.r>63.5){f.r-=64.;float g=floor(f.r/8.);vec2 q=p-(c+.25+.5*h)*S;f.r=dot(q,q)<9604.?f.r-g*8.:g;}return f;}
vec4 thingAt(vec2 c){return texelFetch(uFM,ivec2(mod(c+.5,64.)),0);}
// distance to the line where two fields of one cell meet
float seam(vec2 c,vec2 p,float fl){vec2 q=abs(p-(c+.5)*S);float sx=mod(floor(fl/2.+.01),2.),sz=mod(floor(fl/4.+.01),2.);return min(sx>.5?q.x:1e3,sz>.5?q.y:1e3);}
// farmyards and fuel stops: x mown grass, y gravel, z concrete
vec3 yardAt(vec2 p,vec4 f,float d1,float d2){vec3 o=vec3(0.);float n=(texture2D(uN,p*.11).r-.5)*2.;
 if(abs(f.z-1.)<.3){vec2 q=p-f.xy;vec2 b=abs(q-vec2(17.,17.))-vec2(27.,37.);o.x=1.-smoothstep(-2.,2.,max(b.x,b.y)+n*3.);
  float g=min(length((q-vec2(20.,18.5))*vec2(1.,1.15))-9.5,max(abs(q.y-18.)-2.3,q.x-20.));g=min(g,max(abs(q.x-26.8)-2.2,abs(q.y-2.)-16.));o.y=(1.-smoothstep(-.5,.5,g+n*.9));}
 else if(abs(f.z-3.)<.3){vec2 q=p-f.xy;o.y=1.-smoothstep(-.6,.6,length(q)-9.+n);}
 else if(abs(f.z-6.)<.3){vec2 q=p-f.xy,a=abs(mod(q+35.,70.)-35.);if(min(q.x,q.y)>0.&&q.x<289.6&&q.y<219.6){float st=1e3;if(q.x>30.)st=a.x;if(q.y>30.)st=min(st,a.y); // small-town streets, 70 m blocks, and a paved front along the main road
  if(q.x>76.&&q.x<204.)st=min(st,max(abs(q.y-15.)-8.,0.)*3.);o.x=1.;o.z=1.-smoothstep(-.12,.12,st-3.4+n*.12);}}
 if(f.w>.5&&gS>.5){vec2 b=abs(vec2(gR2,gR1)-vec2(27.,29.))-vec2(19.,23.);float e=max(b.x,b.y);o.z=max(o.z,1.-smoothstep(-.05,.05,e));o.x=max(o.x,1.-smoothstep(3.,5.,e+n*2.));}
 return o;}
// pools of lamp light around fuel stops and in farmyards after dark
vec3 lampAt(vec2 p,vec4 f,float d1,float d2){if(uNight<.3)return vec3(0.);vec3 l=vec3(0.);if(f.w>.5&&gS>.5){vec2 q=max(abs(vec2(gR2,gR1)-vec2(27.,26.))-vec2(7.,3.5),0.);l+=vec3(1.,.84,.58)*.55/(1.+dot(q,q)*.045);q=abs(vec2(gR2,gR1)-vec2(27.,35.5));l+=vec3(1.,.7,.34)*.3*exp(-dot(q*vec2(.12,.25),q));}
 if(abs(f.z-1.)<.3){vec2 q=p-f.xy;vec2 a=q-vec2(27.,17.),b=q-vec2(-2.5,31.);l+=vec3(.72,.86,1.)*.34/(1.+dot(a,a)*.035);l+=vec3(1.,.66,.3)*.14*exp(-dot(b,b)*.02);}
 else if(abs(f.z-6.)<.3){vec2 q=p-f.xy;if(min(q.x,q.y)>-12.&&q.x<290.&&q.y<220.){vec2 a=abs(mod(q-7.,70.)-0.);a=min(a,70.-a);l+=vec3(1.,.72,.38)*.42/(1.+dot(a,a)*.03);}}return l*uNight;}
// moving gusts, 0 calm to 1 bent over; stronger near the storms
float gustAt(vec2 p){float w=.35;for(int k=0;k<3;k++)w+=.75*uSt[k].z*exp(-length(p-uSt[k].xy)*.0021);float g=texture2D(uN,p*.0052+vec2(.011,.022)*uT).b*.65+texture2D(uN,p*.019+vec2(.026,.052)*uT).g*.35;return clamp(w,0.,1.3)*(.35+1.1*g);}
// plants catch light like many small upright leaves: bend the normal toward the viewer, and let the sun glow through when looking into it
vec3 vegLight(vec3 wp,vec3 N,vec3 v,float sh,float thru){vec3 n=normalize(N*.55-vec3(v.x,.1*v.y,v.z)*.62);vec3 L=lightAt(wp,n,sh);float st=stormShade(wp.xz);
 return L+uSunC*vec3(.95,1.,.55)*sh*st*st*thru*pow(max(dot(v,uSun),0.),4.);}
// cheap sky for reflections
vec3 skyR(vec3 d,vec2 p){float y=max(d.y,0.);vec3 c=mix(hz(d),uMid,smoothstep(0.,.3,y));c=mix(c,uTop,smoothstep(.15,.75,y));float st=stormShade(p+d.xz*900.*(1.-y));return mix(uCd*.55,c,.3+.7*st)+vec3(.5,.5,.72)*uFl.w*.16;}
`;

// ----- ground: fields, verges, roads and paint, drawn in one shader on a mesh that follows the camera -----
const NG=150,gg=new T.BufferGeometry();{
  const p=[],ix=[],f=u=>Math.sign(u)*(Math.abs(u)*190+Math.pow(Math.abs(u),3.4)*6200);
  for(let a=0;a<=NG;a++)for(let b=0;b<=NG;b++)p.push(f(b/NG*2-1),0,f(a/NG*2-1));
  for(let a=0;a<NG;a++)for(let b=0;b<NG;b++){const q=a*(NG+1)+b;ix.push(q,q+NG+1,q+1,q+1,q+NG+1,q+NG+2)}
  gg.setAttribute('position',new T.Float32BufferAttribute(p,3));gg.setIndex(ix)}
const ground=new T.Mesh(gg,mat(`varying vec3 vW,vN2;void main(){vec3 p=position;p.xz+=uEye.xz;p.y=hgt(p.xz);float e=2.;
 vN2=normalize(vec3(hgt(p.xz-vec2(e,0.))-hgt(p.xz+vec2(e,0.)),2.*e,hgt(p.xz-vec2(0.,e))-hgt(p.xz+vec2(0.,e))));vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,LANDLIB+`
uniform sampler2DArray uG;varying vec3 vW,vN2;
vec2 X,Y; // how far one pixel reaches over the ground
vec4 G(vec2 p,float s,float l){return textureGrad(uG,vec3(p*s,l),X*s,Y*s);}
float line(float d,float w,float aa){return clamp((w-d)/aa+.5,0.,1.)*min(1.,w*2./aa);}
void main(){
 vec2 p=vW.xz;X=dFdx(p);Y=dFdy(p);vec3 e=vW-uEye;float D=length(e);vec3 v=e/D;
 float d1,d2,i,j;vec2 cc=cellOf(p,d1,d2,i,j);
 float cA=gC1,cB=gC2,hi1=step(3.5,cA),hi2=step(3.5,cB),pv1=step(2.5,cA),pv2=step(2.5,cB),w1=gW1,w2=gW2,e1=abs(d1)-w1,e2=abs(d2)-w2,line_=min(gR1,gR2);
 vec4 ld=landAt(p);vec2 lx=dFdx(ld.rb),ly=dFdy(ld.rb);float det=X.x*Y.y-X.y*Y.x;det=abs(det)<1e-9?1e-9:det;vec2 cg=vec2(lx.x*Y.y-ly.x*X.y,X.x*ly.x-Y.x*lx.x)/det; // creek, rail, lake; cg points away from the creek's middle line
 float crk_=dot(cg,cg)<4.?abs(ld.r):99.,rail_=abs(ld.g),wa=0.;
 vec2 ru=max(6.-vec2(e1,e2),0.);float E=max(6.,min(e1,e2))-length(ru); // distance outside the road, with rounded corners
 float fp=max(length(X),length(Y)),fn=min(length(X),length(Y)); // long and short side of the pixel's footprint
 float n=texture2D(uN,p*.0023).r,m=texture2D(uN,p*.019).g,f=texture2D(uN,p*.11).r;
 vec3 c=vec3(0.);vec2 nn=vec2(0.);float veg=0.,gloss=0.,film=0.,pud=0.,retro=0.,ao=1.;vec3 refl=vec3(0.);
 vec4 th=thingAt(cc);vec3 yd=yardAt(p,th,d1,d2);
 float sh=sunShadow(vW);vec2 gE=e1<e2?vec2(0.,sign(d1)):vec2(sign(d2),0.);
 if(E>-.6){
  // ---- fields ----
  vec4 fd=fieldAt(cc,p);int s=int(fd.r+.5);float k=uKind[s].x,ht=uKind[s].y,sp=uKind[s].z,ax=mod(fd.b+.01,2.);ax=step(.5,ax);
  float r=mix(p.x,p.y,ax),al=mix(p.y,p.x,ax),fr=mix(abs(X.x)+abs(Y.x),abs(X.y)+abs(Y.y),ax);vec3 can=uCrop[s];
  float edge=min(seam(cc,p,fd.b),line_);float vg=max(1.-smoothstep(8.5,11.,E+(f-.5)*4.),1.-smoothstep(1.6,2.8,edge+(f-.5)*2.));vg=max(vg,yd.x);vg=max(vg,1.-smoothstep(10.,18.,min(min(crk_,ld.b+4.),rail_*1.5)+(m-.5)*7.));
  bool turf=k>3.5&&k<4.5||k>5.5&&k<6.5;float soily=(k>1.5&&k<3.5||k>4.5&&k<5.5||k>6.5)?1.:0.;
  float lay=turf?3.:soily>.5?2.:4.;
  vec4 g=G(p,soily>.5?.29:.385,lay),g2=uLq>.5?G(p.yx+31.,.057,lay):vec4(.5);
  float patch_=(n-.5)*.75+(m-.5)*.5;                       // damp hollows, poor ground
  vec3 so=uSoil*(g.r*2.)*(.82+.5*m)*(1.-.35*smoothstep(.1,.5,n-.35));so=mix(so,uDry*1.1*g.r*2.,smoothstep(.75,.95,g.g));
  r+=(m-.5)*1.1+(f-.5)*.3;float rows=1.-smoothstep(.22,.55,fr/max(sp,.1)),rp=sp>0.?cos(r*6.2832/sp):0.;
  nn=(g.ba-.5)*2.;
  if(turf){float dead=clamp(g.g*.75+patch_*1.1+(g2.g-.5)*.8+.06,0.,1.);c=mix(can*.92,uDry*.9,dead*.62)*(.3+1.4*g.r)*(.55+.9*g2.r);veg=1.;
   float tus=smoothstep(.5,.72,texture2D(uN,p*.052).b);c*=1.-.28*tus*(1.-smoothstep(150.,400.,D));}
  else{
   if(k<1.5)c=mix(uSoil*.8,uDry*1.25,g.g)*(g.r*2.);else{c=so;nn.x+=0.;}
   if(k>2.5&&k<3.5){c*=1.+rows*.3*rp*(.3+1.4*g.r);nn+=mix(vec2(1.,0.),vec2(0.,1.),ax)*rows*.42*sin(r*6.2832/sp)*(.45+1.1*f);nn*=1.25;c*=.9+.2*g2.r;}
   if(k<1.5&&k>.5){float dr=rows*rp;c*=1.+.22*dr;veg=.35;c*=1.+.16*smoothstep(.6,1.,abs(sin(r*.35)))*(1.-smoothstep(1.5,5.,fr));}
   // the crop canopy as seen from afar, where the standing plants thin out
   if(ht>.3){float cv=smoothstep(14.,75.,D);cv=mix(cv,1.,cv);vec3 cp=can*(.52+.96*g2.r)*(.75+.5*g.r);cp*=mix(1.,.72+.5*(.5+.5*rp),rows*(k>6.5?1.:.55));
    if(k>6.5)cp=mix(cp,so,.34*(1.-rows)+rows*smoothstep(.1,-.7,rp)*.8);
    c=mix(c*(ht>.7?.55:.8),cp,cv);veg=cv;nn*=1.-cv*.6;}
  }
  // the marks of machines, drainage and weather that make a field read as worked land
  if(k<3.5||k>4.5&&k<5.5||k>6.5){float tr=abs(fract(r/27.+fd.a*.01)-.5)*27.,ta=max(fr,.05);c*=1.-.34*line(abs(tr-.95),.24,ta)*(1.-smoothstep(1.2,4.,fr));
   c*=1.+.075*(smoothstep(-.25,.25,sin(r*.349))-.5)*2.*(1.-smoothstep(4.,9.,fr));
   if(fd.g>128.){float y=vW.y/1.5,dy=fwidth(y)+.02,q=abs(fract(y)-.5);c=mix(c,mix(uVerge,uDry,.5)*.8,.6*(1.-smoothstep(.05,.05+dy,q))*(1.-smoothstep(.2,.5,dy)));}}
  c*=1.+patch_*.5;c=mix(c,c*vec3(1.1,.97,.82),clamp((m-.5)*1.6,0.,1.));
  if(ht>.4||turf){float gu=gustAt(p);c*=1.+(gu-.5)*.26*step(1.,ht*2.5)*smoothstep(10.,60.,D);}
  // ---- verge: ditch, mown strip, tall grass ----
  if(vg>.001||E<12.){vec4 t=lay==3.?g:G(p,.385,3.),t2=uLq>.5&&lay!=3.?G(p.yx+31.,.057,3.):g2;float dead=clamp(t.g*.8+(m-.5)*1.1+(f-.5)*.7+.1,0.,1.);
   vec3 vc=mix(uVerge*.95,uDry*.95,dead*.6)*(.3+1.4*t.r)*(.65+.7*t2.r);vc*=mix(1.,.62,smoothstep(2.6,5.,E)*(1.-smoothstep(6.,9.,E))*(1.-yd.x)); // damp ditch floor
   vc=mix(vc,mix(uVerge,uDry,.12+.35*m)*(.25+1.5*t.r)*(.6+.8*t2.r)*(.8+.4*f),yd.x*.8);
   c=mix(c,vc,vg);veg=mix(veg,1.,vg);nn=mix(nn,(t.ba-.5)*2.,vg);
   float dz=(E-5.4)/2.3;nn-=gE*.62*dz*exp(-dz*dz)*(1.-max(yd.y,yd.z))*(1.-smoothstep(120.,260.,D))*-1.;}
  // ---- gravel shoulder, drives, yards, field entrances ----
  float isP=max(pv1*step(e1,e2+.5)*(.45+.55*hi1),pv2*step(e2,e1+.5)*(.45+.55*hi2)),sw=mix(.5,1.7,isP);vec4 q=G(p,.385,1.);
  float gs=1.-smoothstep(-.28,.28,E-sw+(f-.5)*2.2-(q.r-.5)*1.1);gs=max(gs,yd.y*smoothstep(.1,.6,yd.y+q.r-.4));
  if(gs>.003){vec3 gc=mix(uGrav*.8,uGrav*vec3(1.18,1.14,1.1),q.g)*(q.r*2.)*(.78+.34*m);gc=mix(gc,uSoil*(.7+.6*q.r),.25*f+.12);c=mix(c,gc,gs);veg*=1.-gs;nn=mix(nn,(q.ba-.5)*2.,gs);film=gs*.5;}
  if(yd.z>.01){vec2 jt=abs(fract(p/4.6)-.5)*4.6;float jl=max(line(2.3-jt.x,.012,fp),line(2.3-jt.y,.012,fp));vec4 a=G(p,.385,0.);vec3 cq=vec3(.36,.345,.32)*(.75+.5*a.r)*(.8+.4*m)*(1.-.5*jl);cq*=1.-.2*smoothstep(.6,.85,texture2D(uN,p*.045).b);c=mix(c,cq,yd.z);veg*=1.-yd.z;nn=mix(nn,(a.ba-.5)*.6,yd.z);film=mix(film,1.,yd.z);}
  // creeks, lakes and the railway bed
  if(crk_<16.){float a=crk_+(f-.5)*2.4+(m-.5)*2.2;vec4 t=G(p,.29,2.);float bk=1.-smoothstep(5.6,9.5,a);c=mix(c,uSoil*(t.r*2.)*(.5+.45*m),bk*.85);veg*=1.-bk;vec2 up=cg*sign(ld.r);nn-=up*.95*smoothstep(3.6,5.,a)*(1.-smoothstep(7.5,14.,a));wa=1.-smoothstep(3.9-fp*.6,4.2+fp*.6,a);}
  if(ld.b<16.){float a=ld.b+(f-.5)*3.+(m-.5)*6.;vec4 t=G(p,.29,2.);float bk=1.-smoothstep(1.5,7.5,a);c=mix(c,mix(uSoil,uDry,.45)*(t.r*2.)*(.55+.6*smoothstep(0.,4.,a)),bk*.9);veg*=1.-bk;wa=max(wa,1.-smoothstep(-.3-fp*.6,.3+fp*.6,a));}
  if(rail_<5.){vec4 t=G(p,.385,1.);float a=rail_+(f-.5)*.9,b=1.-smoothstep(2.2,3.2,a);c=mix(c,vec3(.23,.215,.2)*(t.r*2.)*(.7+.6*t.g),b);veg*=1.-b;nn=mix(nn,(t.ba-.5)*2.4,b);c=mix(c,vec3(.05,.042,.036),line(abs(rail_-.74),.06,fp)*b*.9);}
  // tall crops throw their shadow over the verge
  if(uLq>1.5&&E>-.5&&E<13.&&D<220.){vec2 sd=normalize(uSun.xz),q2=p+sd*5.;float a1,a2,b1,b2;vec2 c2=cellOf(q2,a1,a2,b1,b2);float ee=min(abs(a1)-gW1,abs(a2)-gW2);ee=min(ee,1e2);vec4 f2=fieldAt(c2,q2);float h2=uKind[int(f2.r+.5)].y;sh*=1.-.75*smoothstep(1.,2.,h2)*smoothstep(9.5,12.,ee)*(1.-smoothstep(150.,220.,D));}
 }
 if(E<.25){
  // ---- roads ----
  bool on1=e1<.12,on2=e2<.12,pav=pv1>.5&&on1||pv2>.5&&on2||pv1+pv2>1.5;
  bool one=pav?(on1&&on2||!on1&&!on2?(abs(cA-cB)<.5?abs(d1)<abs(d2):cA>cB):on1&&pv1>.5||pv2<.5):e1<e2; // where two roads meet the bigger one goes through
  float d=one?d1:d2,t=one?p.x:p.y,w=one?w1:w2,oe=one?e2:e1,rk=one?i:j+37.,cR=one?cA:cB,a=abs(d),dt=one?abs(X.x)+abs(Y.x):abs(X.y)+abs(Y.y),da=one?abs(X.y)+abs(Y.y):abs(X.x)+abs(Y.x);
  float hiR=step(3.5,cR),el=mix(5.95,7.,hiR); // where the edge line runs
  vec2 ta=one?vec2(1.,0.):vec2(0.,1.);vec3 rc;vec2 rn;float rg,on;
  if(pav){
   vec4 g=G(p,.385,0.);vec2 uv=vec2(t/24.,d/17.+.5);vec2 ux=one?vec2(X.x/24.,X.y/17.):vec2(X.y/24.,X.x/17.),uy=one?vec2(Y.x/24.,Y.y/17.):vec2(Y.y/24.,Y.x/17.);vec4 o=textureGrad(uG,vec3(uv,5.),ux,uy);
   float age=texture2D(uN,vec2(t*.0017,rk*.37)).g,age2=texture2D(uN,vec2(t*.0041+.3,rk*.61)).r,x=smoothstep(4.,7.,oe);
   rc=vec3(.205,.196,.183)*(.5+1.*g.r)*(.8+.4*m)*(.9+.24*f)*(.86+.3*age2);
   float tw=abs(a-w*.48),tk=exp(-pow((tw-.87)*2.1,2.))*x;                                   // two tyre tracks in each lane
   rc*=1.-.26*tk*(.7+.6*m);rc*=1.-.3*exp(-tw*tw*4.)*(.5+.7*f)*x;gloss=.25+.5*tk;                         // polished tracks, oil between them
   rc*=1.+.16*smoothstep(el+.05,el+.15,a);                                                      // paler shoulder
   float pt=o.b;rc*=mix(1.,.74,smoothstep(.6,.68,pt)*smoothstep(.46,.56,age));rc*=mix(1.,1.18,smoothstep(.4,.32,pt)*smoothstep(.48,.56,age2));
   float ra=line(abs(a-7.62),.2,da)*x*step(.28,age2)*hiR;rc*=1.-ra*.4*clamp(sin(t*20.94)*3.*(1.-smoothstep(.05,.13,dt))+.55,0.,1.);      // rumble strip
   float px=clamp(fn*2.6,.05,1.),crk=clamp((o.g-.8)/px+.5,0.,1.)*min(1.,.3/px)*smoothstep(.36,.52,age);rc*=1.-.5*crk;
   float tar=clamp((o.r-.86)/px+.5,0.,1.)*min(1.,.35/px)*smoothstep(.44,.54,age2+(f-.5)*.25);rc=mix(rc,vec3(.034,.033,.033),tar*.85);gloss=mix(gloss,1.,tar);
   rn=(g.ba-.5)*(1.6-tk*.8)*(1.-tar);
   // paint: worn through on the high stones, chipped, dirty
   float gap=smoothstep(5.6,6.2,oe),aa=max(da,.012),wear=g.r*.7+f*.55+(m-.5)*.7-(tk*.12);float keep=smoothstep(.34,.56,wear+.12+min(D*.004,.2));
   float ed=line(abs(a-el),.075,aa)*gap*step(.5,hiR+step(.45,fract(rk*.618))),nz=texture2D(uN,vec2(t*.0009+.2,rk*.53)).g;
   float dash=smoothstep(0.,.02+dt/12.,.5*.26-abs(fract(t/12.2)-.5)*1.)*gap,cl_=line(abs(a-.13),.065,aa),mid=hi1+hi2>1.5&&oe<60.?1.:step(.62,nz);
   float yl=mid>.5?cl_*gap:line(a,.075,aa)*dash;
   float sb=(hi1+hi2>1.5)?line(abs(oe-7.),.3,max(dt,.012))*step(.4,a)*step(a,6.8)*step(0.,(one?d1*sign(d2):-d2*sign(d1))):0.;       // stop bar at highway crossings
   float wp=max(ed,sb);rc=mix(rc,vec3(.6,.59,.55)*(.7+.5*g.r)*(.85+.3*m),wp*keep*.94);rc=mix(rc,vec3(.62,.36,.045)*(.7+.5*g.r),yl*keep*.94);retro=max(wp,yl)*keep;rn*=1.-.6*retro;gloss*=1.-.5*retro;
   on=1.-smoothstep(-.02,.1+fn,E+(f-.5)*.22+(g.r-.5)*.1);film=1.;
   float low=tk*.55+smoothstep(7.4,8.3,a)*.5+(texture2D(uN,p*.05).b-.5)*1.5+(o.b-.5)*.4;pud=smoothstep(1.02,1.2,low*.62+uWet*.98)*step(.02,uWet);
  }else if(cR>1.5){
   // gravel: packed wheel tracks, loose stone between them, washboard, a little grass along the crown
   vec4 g=G(p,.385,1.),g2=G(p.yx+17.,.12,1.);float x=smoothstep(2.,6.,oe),wob=(texture2D(uN,vec2(t*.006,rk*.7)).r-.5)*1.6,b=d+wob*.7,tw=abs(abs(b)-w*.48);
   float tk=exp(-pow((tw-.85)*1.75,2.))*x,ck=exp(-b*b*1.1)*x,eg=smoothstep(w-1.9,w-.2,a+(f-.5)*2.);
   vec3 st=mix(uGrav*.78,uGrav*vec3(1.2,1.15,1.1),g.g)*(g.r*2.),fi=mix(uGrav,uDust,.55)*(.86+.28*g2.r)*(.8+.42*m);
   float loose=clamp(.5+.6*ck+.55*eg-.75*tk+(m-.5)*.8+(g.r-.5)*.5,.12,1.);rc=mix(fi*(.72+.5*g.r),st*.92,loose);rc*=1.+.12*tk;
   float wb=smoothstep(.5,.75,texture2D(uN,vec2(t*.004,rk*.9)).b)*tk,rp=t*8.4+wob*4.+sin(b*1.3)*.8;float wf=1.-smoothstep(.12,.34,dt);
   rn=(g.ba-.5)*2.*mix(.35,1.1,loose)+ta*cos(rp)*.2*wb*wf;rc*=1.+.06*sin(rp)*wb*wf;
   rn+=(one?vec2(0.,1.):vec2(1.,0.))*sign(b)*(tk*.22*sign(abs(b)-w*.48));
   float gr=smoothstep(.62,.8,ck*.75+(f-.5)*1.4+step(.55,fract(rk*.37))*.25)*.8+smoothstep(.55,.95,eg*.8+(f-.5)*.9)*.85;gr=clamp(gr,0.,1.)*x*smoothstep(.2,.5,g2.r+.1);
   rc=mix(rc,mix(uVerge,uDry,.55)*(.35+1.3*G(p,.385,3.).r)*.8,gr);veg=gr*.8;
   on=1.-smoothstep(-.5,.35,E+(f-.5)*1.6+(g.r-.5)*.8);film=.75;
   float low=tk*.75+(texture2D(uN,p*.05).b-.5)*1.7-ck*.3;pud=smoothstep(1.02,1.14,low*.7+uWet*.95)*step(.02,uWet)*(1.-gr);
   retro=0.;gloss=0.;
  }else{
   // dirt: two bare tracks in the grass, rutted, holding water
   vec4 g=G(p,.29,2.),g2=G(p,.385,3.);float x=smoothstep(2.,6.,oe),wob=(texture2D(uN,vec2(t*.008,rk*.7)).r-.5)*1.8,b=d+wob,tw=abs(abs(b)-.95),tk=exp(-pow(tw*1.7,2.)),wide=1.-smoothstep(3.6,5.4,a+(f-.5)*2.2);
   float bare=clamp(max(tk*1.25,wide*(.55+.7*(m-.35)))+(1.-x),0.,1.);vec3 so=mix(uSoil,uDust,.45)*(g.r*2.)*(.75+.5*m)*(1.-.22*tk);vec3 gr=mix(uVerge,uDry,.45+.4*m)*(.3+1.4*g2.r)*.85;
   rc=mix(gr,so,smoothstep(.3,.62,bare+(g2.g-.5)*.35));rn=mix((g2.ba-.5)*2.,(g.ba-.5)*2.2,bare);rn+=(one?vec2(0.,1.):vec2(1.,0.))*sign(b)*sign(abs(b)-.95)*tk*.34;veg=(1.-bare)*.9;
   on=1.-smoothstep(-1.6,.2,E+(f-.5)*2.4);film=.8;pud=smoothstep(1.,1.12,tk*.72+(texture2D(uN,p*.05).b-.5)*1.7+uWet*.95)*step(.02,uWet);retro=0.;gloss=0.;}
  // rails and panels where the railway crosses
  if(rail_<2.9){float pn=(1.-smoothstep(2.15,2.25+fp,rail_))*on;vec4 g=G(p,.385,0.);rc=mix(rc,vec3(.17,.16,.15)*(.5+g.r)*(1.-.45*line(abs(abs(rail_-.74)-.1),.03,fp)),pn);rc=mix(rc,vec3(.34,.31,.29),line(abs(rail_-.74),.04,fp)*on);retro*=1.-pn;}
  c=mix(c,rc,on);nn=mix(nn,rn,on);veg*=pav?1.-on:1.;gloss*=on;pud*=on;film*=pav?on:1.;wa*=1.-on;}
 if(wa>.001){c=mix(c,mix(vec3(.03,.036,.024),vec3(.07,.062,.042),m)*.8,wa);veg*=1.-wa;nn*=1.-wa;pud=max(pud,wa);retro=0.;}
 // ---- light ----
 vec3 N=normalize(vN2);float nf=1.-smoothstep(90.,260.,D);N=normalize(vec3(N.x+nn.x*nf,N.y,N.z+nn.y*nf));
 float wt=uWet*film;c*=1.-.52*max(wt,pud*.9)*(1.-retro*.4);c*=1.-uWet*.25*veg;
 vec3 L=lightAt(vW,N,sh);if(veg>.01)L=mix(L,vegLight(vW,N,v,sh,.5),veg);
 L+=lampAt(p,th,d1,d2);vec3 col=c*L;col+=retro*c*beam(vW)*2.6;
 // sheen: rough asphalt lights up a little at grazing angles, wet film and puddles mirror the sky
 float sheen=max(gloss*.3,max(wt*.75,pud));
 if(sheen>.01){vec3 Nr=normalize(mix(N,normalize(vN2),max(pud,.35)));
  if(uLq>1.5&&uWet>.05&&D<34.){vec2 rq=p*2.6,ic=floor(rq);float h=h1(ic),ph=fract(uT*1.6+h*7.);vec2 rd=fract(rq)-.3-.4*vec2(h,fract(h*17.));float rl=length(rd),wv_=sin((rl-ph*.55)*34.)*exp(-abs(rl-ph*.55)*16.)*(1.-ph);Nr.xz+=rd/max(rl,.02)*wv_*.3*uWet*(1.-smoothstep(16.,34.,D));Nr=normalize(Nr);}
  if(wa>.01){vec2 q=(texture2D(uN,p*.21+uT*vec2(.018,.011)).rg-.5)+(texture2D(uN,p.yx*.47-uT*vec2(.02,.026)).rg-.5)*.6;Nr=normalize(mix(Nr,normalize(vec3(q.x,mix(8.,22.,smoothstep(20.,300.,D)),q.y)),wa));}
  float nv=max(dot(-v,Nr),0.),F=.03+.97*pow(1.-nv,5.);vec3 rv=reflect(v,Nr);rv.y=abs(rv.y);vec3 sk=skyR(rv,p);
  float dry=(1.-max(wt,pud))*gloss;col=mix(col,sk,F*clamp(max(wt*.72,pud*.97),0.,1.));col+=sk*F*dry*.3;
  float st=stormShade(p);vec3 H=normalize(uSun-v);float nh=max(dot(Nr,H),0.);col+=uSunC*sh*st*st*sunVis(p)*F*(pow(nh,mix(40.,700.,pud))*mix(.5,14.,pud)*max(wt,pud)+pow(nh,24.)*dry*1.4);
  col+=beam(vW)*F*max(wt,pud)*.25;}
 gl_FragColor=vec4(aerial(col,e),1.);}`,{},Object.assign({},LandTex.u,Fields.u)));
ground.frustumCulled=false;scene.add(ground);

// ----- plants: cards that wrap around the camera in three rings. Which plant grows, how tall, and where rows run comes from the field map. -----
const Plants=(()=>{
  // atlas cells: x, y, w, h in 2048 x 1536, then metres across
  const CELL={corn1:[0,0,256,512,1.15],corn2:[256,0,256,512,1.15],milo:[512,0,512,512,1.42],wheat:[0,512,512,512,1],tall:[512,512,512,512,1.15],short:[0,1024,512,256,1.1],stub:[0,1280,512,256,1.1],cotton:[512,1024,512,256,1.15],yucca:[512,1280,512,256,1.15],forbs:[1024,1024,512,512,1.6]};
  const cv=k=>{const c=CELL[k];return`vec4(${(c[0]/2048).toFixed(6)},${(c[1]/1536).toFixed(6)},${(c[2]/2048).toFixed(6)},${(c[3]/1536).toFixed(6)})`},cm=k=>{const c=CELL[k];return`vec2(${c[4].toFixed(3)},${(c[4]*c[3]/c[2]).toFixed(4)})`};
  const pickC=(k,cell,h)=>`{ce=${cv(cell)};sz=${cm(cell)};${h}}`;
  // shV() comes from COMMON
  const vs=LANDLIB+`
attribute vec4 sd;uniform vec4 uR;varying vec2 vU;varying vec4 vCe;varying vec3 vL,vH;varying float vF;varying vec3 vT;
void main(){
 vec2 fw=normalize(-vec2(viewMatrix[0][2],viewMatrix[2][2])+1e-5);float B=uR.x;vec2 o=uEye.xz+fw*B*.38,n=floor(o/B-sd.xy+.5),w=(n+sd.xy)*B;
 float r=fract(sd.z+h1(n+.7)),r2=fract(sd.w+h1(n+9.1));
 vec2 q=abs(w-o)/(.5*B);float gone=max(q.x,q.y),D=length(w-uEye.xz),keep=1.-smoothstep(.8,1.,gone);keep*=smoothstep(uR.y*.75,uR.y*1.15+.01,D+.02);
 gl_Position=vec4(2.,2.,2.,1.);vU=vec2(0.);vCe=vec4(0.);vL=vH=vT=vec3(0.);vF=0.;
 if(keep<.02||dot(w-uEye.xz,fw)<-1.5)return;
 float d1,d2,i,j;vec2 cc=cellOf(w,d1,d2,i,j);vec4 fd=fieldAt(cc,w);int s=int(fd.r+.5);float k=uKind[s].x,ht=uKind[s].y,sp=uKind[s].z,ax=step(.5,mod(fd.b+.01,2.));
 // rows
 if(sp>0.&&k!=3.){float g=sp*max(1.,floor(uR.w));if(ax>.5)w.y=(floor(w.y/g)+.5)*g+(r-.5)*.08;else w.x=(floor(w.x/g)+.5)*g+(r-.5)*.08;cc=cellOf(w,d1,d2,i,j);}
 vec4 ld=landAt(w);float cr_=abs(ld.r),rl_=abs(ld.g);if(cr_<5.||ld.b<1.||rl_<3.3)return;
 float e1=abs(d1)-gW1,e2=abs(d2)-gW2;vec2 ru=max(6.-vec2(e1,e2),0.);float E=max(6.,min(e1,e2))-length(ru);
 vec4 th=thingAt(cc);vec3 yd=yardAt(w,th,d1,d2);float nz=texture2D(uN,w*.052).b,ng=texture2D(uN,w*.0061).r,edge=min(seam(cc,w,fd.b),min(gR1,gR2)),wet_=min(min(cr_-1.,ld.b+3.),rl_*1.3);if(wet_<12.)E=min(E,mix(8.,5.,step(rl_,9.)));
 vec4 ce=vec4(0.);vec2 sz=vec2(1.);vec3 ti=vec3(1.);float h=0.,dens=1.,sway=1.,ruff=1.,lean=.45,soft=0.;
 float paved=(gC1>2.5&&e1<=e2+3.||gC2>2.5&&e2<=e1+3.)?1.:0.;
 if(E<11.+(nz-.5)*3.||edge<2.+nz){ // verge
  float lo=mix(.9,2.,paved);if(E<lo+(r2-.5)*.9)return;
  float tallz=smoothstep(2.6,4.6,E+(nz-.5)*3.);if(edge<3.&&E>11.)tallz=.8;
  if(r<.7*tallz+.08)${pickC(0,'tall','h=mix(.42,1.02,tallz)*(.65+.55*r2)*(.7+.6*nz);')}
  else if(r<.86||tallz<.5)${pickC(0,'short','h=mix(.2,.46,tallz)*(.7+.6*r2);')}
  else if(r<.925)${pickC(0,'forbs','h=.75+.65*r2;')}
  else ${pickC(0,'tall','h=.7+.5*r2;ti=vec3(1.25,.98,.8);')}
  ti*=uTintV*mix(vec3(1.),vec3(1.18,1.,.86),smoothstep(.45,.75,ng+(r2-.5)*.5));ruff=.7;
 }else{
  ti=uTint[s];float R=.82+.36*r2;
  if(k<.5)${pickC(0,'wheat','h=ht*(.86+.2*r)*(.88+.24*ng);')}
  else if(k<1.5)${pickC(0,'stub','h=ht*2.*(.7+.5*r)/1.1;sway=.05;if(r2>.955&&uR.w<1.5){h=.42;}')}
  else if(k<2.5){${`if(r<.5)`+pickC(0,'corn1','')+`else `+pickC(0,'corn2','')}h=ht*(.88+.2*r2)*(.86+.28*ng);sway=.45;}
  else if(k<3.5)return;
  else if(k<4.5){if(r<.8||nz<.45)${pickC(0,'short','h=ht*(.55+.7*nz+.35*r2);')}else if(r<.93)${pickC(0,'tall','h=.55+.35*r2;ti*=vec3(1.1,.97,.9);')}else ${pickC(0,'yucca','h=.5+.3*r2;ti=vec3(1.);sway=.08;if(r2<.55)return;')}}
  else if(k<5.5)${pickC(0,'milo','h=ht*(.9+.2*r2);sway=.4;')}
  else if(k<6.5){if(r<.62)${pickC(0,'tall','h=ht*(.45+.75*nz+.3*r2);')}else if(r<.9)${pickC(0,'short','h=.42*(.7+.7*r2);')}else if(r<.955)${pickC(0,'forbs','h=.7+.5*r2;')}else ${pickC(0,'yucca','h=.55+.3*r2;ti=vec3(1.);sway=.08;')}}
  else ${pickC(0,'cotton','h=ht*(.85+.3*r2);sway=.3;')}
  ti*=1.+(ng-.5)*.45;
 }
 if(yd.x>.45){if(r<.35||yd.y>.2)return;${pickC(0,'short','h=.12+.12*r2;ti=uTintV*vec3(.88,1.04,.8);')}}
 if(sz.y<.6&&sz.x<1.12&&sway>.5&&h<.75){soft=1.;lean=1.3;if(uR.w<1.5){sz.x*=.5;ce.z*=.5;if(r>.5)ce.x+=ce.z;h*=1.1;}}
 if(max(yd.y,yd.z)>.2)return;
 // pressed flat by the car and for a while behind it
 vec2 cv=w-uCar.xy;float al=dot(cv,uCar.zw),sd2=abs(dot(cv,vec2(-uCar.w,uCar.z)));float pr=(1.-smoothstep(1.,1.45,sd2))*step(-34.,al)*(1.-smoothstep(1.8,3.2,al));
 h*=keep;float wide=h/max(sz.y,.01);wide=max(wide,min(1.,keep));float rep=max(1.,floor(uR.w+.01));if(k>1.5&&k<2.5&&E>11.)rep=max(1.,rep);
 vec2 wd=vec2(sz.x*mix(clamp(wide,.75,1.5),1.,.3)*rep*uR.z,h);
 float a=r*6.2832+r2*2.;if(E>12.&&(k>.5&&k<1.5||k>4.5&&k<5.5||k>6.5))a=(ax>.5?0.:1.5708)+(r-.5)*.3+step(.5,r2)*3.1416;vec2 cd=vec2(cos(a),sin(a));vec3 P=vec3(w.x,hgt(w),w.y);float y=position.y,gu=gustAt(w);
 P.xz+=cd*position.x*wd.x+vec2(-cd.y,cd.x)*y*h*(r2-.5)*lean;P.y+=y*wd.y*(1.-.94*pr)-.02;P.xz+=(uCar.zw+cd*(r2-.5)*.7)*y*wd.y*.95*pr;
 float fl=sin(uT*(3.1+r)+r2*6.+w.x*.3)*.35+sin(uT*7.3+r*9.)*.12;vec2 dir=vec2(-.45,-.893);
 float st0=uSt[0].z*exp(-length(w-uSt[0].xy)*.0021);dir=normalize(dir+(uSt[0].xy-w)*.004*st0);
 float bend=y*y*h*sway*(gu*(.42+.2*fl)+.04);P.xz+=dir*bend;P.y-=bend*bend*.35/max(h,.1);
 // light, per vertex: shade gathers at the root
 vec3 v=normalize(P-uEye);float sh=1.;if(uLq>.5&&D<95.)sh=shV(P+vec3(0.,.12,0.));
 vec3 N=normalize(vec3((r-.5)*.5,1.,(r2-.5)*.5));float rt=mix(uR.w>3.?.82:uR.w>1.?.55:E<11.?.42:.3,1.,smoothstep(0.,h>1.2?.75:.6,y*(.6+.4*min(1.,h*2.))+(1.-min(1.,h*1.7))*.62));rt*=mix(1.+.5*(1.-smoothstep(.35,.75,h)),1.,min(1.,y*1.6));
 float dep=E>12.&&uR.w<3.?mix(.72,1.,y):1.; // neighbours shade the lower part from the sun as well
 vL=(vegLight(P,N,v,sh*dep,(k>1.5&&k<2.5&&E>11.?.25:.55+.4*y))+lampAt(w,th,d1,d2))*ti*rt*(.8+.4*r2)*(1.+(gu-.5)*.22*y);
 float F=fogA(length(P-uEye));vL*=1.-F;vH=hz(v)*F;
 vU=vec2((position.x+.5)*rep,1.-y);if(r2>.5)vU.x=rep-vU.x;vCe=ce;vF=soft;
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`;
  const fs=`uniform sampler2D uPl;uniform float uA2C;varying vec2 vU;varying vec4 vCe;varying vec3 vL,vH;varying float vF;
void main(){vec2 u=vec2(fract(vU.x),clamp(vU.y,.004,.996)),k=vCe.zw;vec2 gx=dFdx(vU)*k,gy=dFdy(vU)*k;vec4 t=textureGrad(uPl,vCe.xy+u*k,gx,gy);
 float lod=max(0.,.5*log2(max(dot(gx*vec2(2048.,1536.),gx*vec2(2048.,1536.)),dot(gy*vec2(2048.,1536.),gy*vec2(2048.,1536.)))));float a=t.a*(1.+lod*.42);a*=mix(1.,smoothstep(1.,.62,u.y+t.g*.2),vF);
 if(uA2C>.5){a=clamp((a-.36)/max(fwidth(a),.12)+.5,0.,1.);if(a<.06)discard;}else if(a<.42)discard;
 gl_FragColor=vec4(t.rgb*vL+vH,a);}`;
  const MAX=15000,sdA=new Float32Array(MAX*4);{let a=12345;const rn=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};for(let i=0;i<MAX*4;i++)sdA[i]=rn()}
  const at=new T.InstancedBufferAttribute(sdA,4),quad=rows=>{const p=[],ix=[];for(let y=0;y<=rows;y++)p.push(-.5,y/rows,0,.5,y/rows,0);for(let y=0;y<rows;y++){const q=y*2;ix.push(q,q+1,q+2,q+1,q+3,q+2)}return[new T.Float32BufferAttribute(p,3),ix]};
  // box size, inner radius, width scale, copies side by side; plants per quality level
  const RING=[{r:[46,0,1,1],rows:3,n:[3200,8000,13500]},{r:[150,20,1.15,2],rows:2,n:[3600,8500,14500]},{r:[520,66,1.3,4],rows:1,n:[2600,7000,12500]}],a2c={value:1};
  const rings=RING.map((g,i)=>{const b=new T.InstancedBufferGeometry(),[p,ix]=quad(g.rows);b.setAttribute('position',p);b.setIndex(ix);b.setAttribute('sd',at);
    const m=mat(vs,fs,{side:T.DoubleSide,alphaToCoverage:true},Object.assign({uR:{value:new T.Vector4(...g.r)},uA2C:a2c},LandTex.u,Fields.u)),o=new T.Mesh(b,m);o.frustumCulled=false;o.renderOrder=-2+i;scene.add(o);
    const set=n=>{b.instanceCount=g.n[n];m.uniforms.uR.value.z=g.r[2]*[1.5,1.2,1][n];m.alphaToCoverage=n>0;a2c.value=n>0?1:0};set(Q.tier);Q.on.push(set);return o});
  return{rings,CELL}})();
