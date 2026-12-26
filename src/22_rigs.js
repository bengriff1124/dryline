
// ===== Rigs. Cars face north (-z) at yaw 0. Models come from data/data_rigs.js, made by tools/rigs/build.py. =====
// w: width between the outer tyre faces' centres, r: tyre radius, ax: axle positions ahead of the middle, tr: half track
const RIGS={mudcat:{w:2,r:.5,ax:[1.75,-1.7],tr:.88},hopper:{w:1.84,r:.38,ax:[1.3,-1.28],tr:.8},skillet:{w:2.5,r:.58,ax:[2,-1.9],tr:1.06},kingfisher:{w:2.1,r:.42,ax:[1.75,-1.75],tr:.9}};
const RigKit=(()=>{
  const D=window.RIGDATA||{mats:[],m:{}},cache={};
  const bytes=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a};
  const chan=h=>[1,3,5].map(k=>parseInt(h.slice(k,k+2),16));
  // unpack one model: positions, normals, material table, and the mirrored right-to-left copy
  function decode(id){
    if(cache[id])return cache[id];const d=D.m[id],n=d.n,ns=d.ns,N=n+ns,p=new Uint16Array(bytes(d.p).buffer),o=new Int16Array(bytes(d.o).buffer),o8=new Int8Array(bytes(d.o8).buffer),ad=bytes(d.a);
    const P=new Float32Array(N*3),Nr=new Int16Array(N*4),C=new Uint8Array(N*4),M=new Uint8Array(N*4),E=new Uint8Array(N*4);
    let v=0,a=0,b=0;
    for(let r=0;r<d.m.length;r+=2){const m=D.mats[d.m[r]],col=chan(m[1]),big=m[7]!==1,pf=m[0]==='paint'?255:m[0]==='paint2'?128:0,al={glass:150,glassd:215,lens:26,lensr:150,lensa:120,radm:190}[m[0]]||255;
      for(let k=d.m[r+1];k--;v++){let x=big?o[a++]/32767:o8[b++]/127,y=big?o[a++]/32767:o8[b++]/127,z=1-Math.abs(x)-Math.abs(y);if(z<0){const t=x;x=(1-Math.abs(y))*(t<0?-1:1);y=(1-Math.abs(t))*(y<0?-1:1)}const l=32767/Math.hypot(x,y,z);
        const g=[v];if(v<ns)g.push(n+v);
        for(let q=0;q<g.length;q++){const i=g[q],s=q?-1:1;P[i*3]=s*(d.lo[0]+p[v*3]/65535*d.sz[0]);P[i*3+1]=d.lo[1]+p[v*3+1]/65535*d.sz[1];P[i*3+2]=d.lo[2]+p[v*3+2]/65535*d.sz[2];
          Nr[i*4]=s*x*l;Nr[i*4+1]=y*l;Nr[i*4+2]=z*l;C[i*4]=col[0];C[i*4+1]=col[1];C[i*4+2]=col[2];C[i*4+3]=ad[v];
          M[i*4]=m[2]*255;M[i*4+1]=m[3]*255;M[i*4+2]=m[4]*255;M[i*4+3]=ad[n+v];E[i*4]=m[5];E[i*4+1]=m[6]*16;E[i*4+2]=pf;E[i*4+3]=al}}}
    const ib=bytes(d.i),raw=new Uint32Array(d.g.reduce((s,x)=>s+x,0));let h=0,q=0;for(let i=0;i<raw.length;i++){let k=0,s=0,c;do{c=ib[q++];k|=(c&127)<<s;s+=7}while(c>127);raw[i]=h-k;if(!k)h++}
    const I=new Uint32Array(2*(d.g[0]+d.g[1]+d.g[2])+d.g[3]+d.g[4]+d.g[5]),G=[];let w=0;const st=[0];d.g.forEach((x,i)=>st.push(st[i]+x));
    for(let g=0;g<3;g++){const w0=w;for(let i=st[g];i<st[g+1];i++)I[w++]=raw[i];for(let i=st[g];i<st[g+1];i+=3){I[w++]=raw[i]+n;I[w++]=raw[i+2]+n;I[w++]=raw[i+1]+n}for(let i=st[g+3];i<st[g+4];i++)I[w++]=raw[i];G.push([w0,w-w0])}
    const A={position:new T.BufferAttribute(P,3),normal:new T.BufferAttribute(Nr,4,true),aC:new T.BufferAttribute(C,4,true),aM:new T.BufferAttribute(M,4,true),aE:new T.BufferAttribute(E,4,true)};
    const gs={},geo=g=>{if(gs[g])return gs[g];const o=gs[g]=new T.BufferGeometry();for(const k in A)o.setAttribute(k,A[k]);o.setIndex(new T.BufferAttribute(g===undefined?I:I.subarray(G[g][0],G[g][0]+G[g][1]),1));o.boundingSphere=new T.Sphere(V(0,1.2,0),6+(d.sz[2]>8?4:0));return o};
    let dec=null;if(d.dec){const e=d.dec,p=new Uint16Array(bytes(e.p).buffer),nn=new Int8Array(bytes(e.n).buffer),uv=bytes(e.uv),P=new Float32Array(e.c*3),UV=new Float32Array(e.c*2),gl=new Float32Array(e.c),Nn=new Float32Array(e.c*3);let i=0;
      for(const[k,c]of e.k){const r=Sheet.cell(k),lit=/^(gauge|radio|laptop|screen)/.test(k)?1:/^plate/.test(k)?.12:0;for(let j=0;j<c;j++,i++){for(let q=0;q<3;q++){P[i*3+q]=d.lo[q]+p[i*3+q]/65535*d.sz[q];Nn[i*3+q]=nn[i*3+q]/127}UV[i*2]=(r[0]+1+uv[i*2]/255*(r[2]-2))/Sheet.S;UV[i*2+1]=1-(r[1]+1+(1-uv[i*2+1]/255)*(r[3]-2))/Sheet.S;gl[i]=lit}}
      dec=new T.BufferGeometry();dec.setAttribute('position',new T.BufferAttribute(P,3));dec.setAttribute('normal',new T.BufferAttribute(Nn,3));dec.setAttribute('uv',new T.BufferAttribute(UV,2));dec.setAttribute('aG',new T.BufferAttribute(gl,1));dec.setIndex(new T.BufferAttribute(new Uint16Array(bytes(e.i).buffer),1))}
    let sh=null;if(d.sh){const s=d.sh,a=bytes(s.a),W2=s.w*2,px=new Uint8Array(W2*s.l*4);for(let y=0;y<s.l;y++)for(let x=0;x<s.w;x++){const e=Math.min(1,(s.w-1-x)/7,y/7,(s.l-1-y)/7),v=255*(1-Math.pow(1-a[y*s.w+x]/255,2.5))*e;px[(y*W2+s.w+x)*4+3]=v;px[(y*W2+s.w-1-x)*4+3]=v}const t=new T.DataTexture(px,W2,s.l,T.RGBAFormat);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;
      const g=new T.PlaneGeometry(s.x*2,s.z1-s.z0).rotateX(Math.PI/2).translate(0,0,(s.z0+s.z1)/2);{const i=g.index.array;for(let k=0;k<i.length;k+=3){const t=i[k+1];i[k+1]=i[k+2];i[k+2]=t}}sh={t,g}}
    return cache[id]={geo,dec,sh,d,A,I}}

  // ----- one sheet of drawn pictures: plates, lettering, dials, screens. All names and numbers are invented. -----
  const Sheet=(()=>{const S=1024,cells={},todo=[];let cv=null,tx=null;
    const def=(k,x,y,w,h,f)=>{cells[k]=[x,y,w,h];todo.push([k,f])};
    const txt=(c,s,x,y,sz,col,o={})=>{c.font=`${o.w||800} ${sz}px ${o.f||'"Arial Narrow",Arial,sans-serif'}`;c.textAlign=o.a||'center';c.textBaseline='middle';c.fillStyle=col;if(o.sx){c.save();c.translate(x,y);c.scale(o.sx,1);c.fillText(s,0,0);c.restore()}else c.fillText(s,x,y)};
    let firm='';const fitTxt=(c,s,x,y,sz,col,o,max)=>{c.font=`${o.w||800} ${sz}px "Arial Narrow",Arial,sans-serif`;const w=c.measureText(s).width*(o.sx||1);txt(c,s,x,y,sz,col,{...o,sx:(o.sx||1)*Math.min(1,max/w)})}; // firm: the player's company, painted on the rig
    const PL={};const plate=(st,no,bg,fg,band)=>(c,w,h)=>{c.fillStyle=bg;c.beginPath();c.roundRect(1,1,w-2,h-2,9);c.fill();c.fillStyle=band;c.fillRect(3,3,w-6,h*.2);txt(c,st,w/2,h*.13,h*.15,'#fff',{w:700});c.shadowColor='#0006';c.shadowOffsetY=1.5;txt(c,PL[no]??no,w/2,h*.6,h*.62,fg,{sx:.86});c.shadowColor='transparent';c.strokeStyle='#0005';c.lineWidth=2;c.beginPath();c.roundRect(3,3,w-6,h-6,8);c.stroke();c.fillStyle='#444';for(const x of[w*.22,w*.78]){c.beginPath();c.arc(x,h*.1,3,0,7);c.arc(x,h*.93,3,0,7);c.fill()}};
    def('plate0',0,0,256,96,plate('GREAT PLAINS','MUD 407','#e9e6d8','#23406e','#23406e'));def('plate1',256,0,256,96,plate('GREAT PLAINS','HOP 88','#e9e6d8','#23406e','#23406e'));def('plate2',512,0,256,96,plate('GREAT PLAINS','SKL 13','#e9e6d8','#7a2418','#7a2418'));def('plate3',768,0,256,96,plate('GREAT PLAINS','WX 5150','#e9e6d8','#1b5a50','#1b5a50'));
    ['KTR 392','B8 0147','PNW 61','4RD 228'].forEach((s,i)=>def('tplate'+i,i*128,96,128,48,plate('GREAT PLAINS',s,'#e9e6d8','#23406e',['#23406e','#7a2418','#1b5a50','#5a4a1c'][i])));
    def('mudcat',0,144,512,96,(c,w,h)=>{txt(c,'MUDCAT',w/2,h*.55,h*.92,'#1b1713',{w:900,sx:1.28});c.globalCompositeOperation='destination-out';c.fillStyle='#000';for(let i=0;i<90;i++){c.globalAlpha=.5;c.fillRect(HS(i,1,5)*w,HS(i,2,5)*h,2+HS(i,3,5)*7,1.4)}c.globalAlpha=1;c.globalCompositeOperation='source-over'});
    def('mudside',0,240,512,108,(c,w,h)=>{fitTxt(c,firm||'TANAKA STORM & SALVAGE',w*.5,h*.33,h*.36,'#1b1713',{w:900,sx:.96},w*.94);c.fillStyle='#1b1713';c.fillRect(w*.03,h*.58,w*.94,3);txt(c,'DIRT ROADS OUR SPECIALTY   UNIT 407',w*.5,h*.78,h*.2,'#1b1713',{w:700})});
    def('lift',512,96,192,96,(c,w,h)=>{txt(c,'4x4',w*.5,h*.42,h*.72,'#1b1713',{w:900,f:'Arial,sans-serif'});c.fillStyle='#8f1d12';c.fillRect(w*.14,h*.8,w*.72,6)});
    const stick=(c,x,y,w,h,bg,fg,a,b)=>{c.fillStyle=bg;c.beginPath();c.roundRect(x,y,w,h,6);c.fill();txt(c,a,x+w/2,y+h*(b?.36:.5),h*(b?.42:.5),fg,{w:900});if(b)txt(c,b,x+w/2,y+h*.74,h*.24,fg,{w:700})};
    def('stick0',704,96,160,96,(c,w,h)=>{stick(c,4,6,88,40,'#e9e4d2','#1d3a2a','HAIL','YES');stick(c,98,10,58,58,'#c4471d','#fff','EF?');stick(c,10,54,80,34,'#20324a','#e8c33a','KDRY 98.7','plains radio')});
    def('gauge',512,192,256,76,(c,w,h)=>{c.fillStyle='#05080a';c.fillRect(0,0,w,h);for(const[x,r,a]of[[w*.27,33,2.4],[w*.73,33,4.1],[w*.5,16,3.4]]){c.strokeStyle='#9fd8e6';c.lineWidth=2;c.beginPath();c.arc(x,h*.54,r-3,2.3,7.1);c.stroke();c.lineWidth=1.5;for(let i=0;i<13;i++){const t=2.3+i*.4;c.beginPath();c.moveTo(x+Math.cos(t)*(r-9),h*.54+Math.sin(t)*(r-9));c.lineTo(x+Math.cos(t)*(r-4),h*.54+Math.sin(t)*(r-4));c.stroke()}c.strokeStyle='#ff6a3a';c.lineWidth=3;c.beginPath();c.moveTo(x,h*.54);c.lineTo(x+Math.cos(a)*(r-9),h*.54+Math.sin(a)*(r-9));c.stroke()}});
    def('radio',768,192,128,128,(c,w,h)=>{c.fillStyle='#0b0d0f';c.fillRect(0,0,w,h);c.fillStyle='#10333c';c.fillRect(8,8,w-16,40);txt(c,'146.550',w/2,28,26,'#7fe6f2',{w:700,f:'monospace'});c.fillStyle='#24282b';for(let i=0;i<8;i++)c.fillRect(10+i%4*28,56+(i>>2)*20,22,13);c.fillStyle='#3a2a10';c.fillRect(8,98,w-16,22);txt(c,'WX ALERT',w/2,109,14,'#ffb13a',{w:700,f:'monospace'})});
    const radar=(c,w,h)=>{c.fillStyle='#03080a';c.fillRect(0,0,w,h);c.strokeStyle='#16383a';for(let i=1;i<5;i++){c.beginPath();c.arc(w*.5,h*.55,i*h*.16,0,7);c.stroke()}for(let i=0;i<260;i++){const t=HS(i,1,8)*6.28,r=Math.sqrt(HS(i,2,8)),x=w*.56+Math.cos(t)*r*w*.22+r*20,y=h*.45+Math.sin(t)*r*h*.26;c.fillStyle=r<.35?'#d8232c':r<.55?'#ef8a1d':r<.75?'#e8d92c':'#1f9a3a';c.globalAlpha=.8;c.fillRect(x-4,y-3,9,6)}c.globalAlpha=1;c.strokeStyle='#fff';c.lineWidth=2;c.strokeRect(w*.4,h*.3,w*.3,h*.42);c.fillStyle='#0c2226';c.fillRect(0,0,w,13);txt(c,'REFLECTIVITY 0.5',w*.36,7,10,'#9fe',{w:700,f:'monospace'})};
    def('laptop',896,96,128,96,radar);def('screen',896,192,128,96,(c,w,h)=>{radar(c,w,h);c.fillStyle='#0c1a24';c.fillRect(w*.72,13,w*.28,h);c.strokeStyle='#5fe08a';c.beginPath();for(let i=0;i<30;i++)c.lineTo(w*.73+i*1.1,h*.4+Math.sin(i*.7)*6*HS(i,1,2));c.stroke();c.strokeStyle='#ff9a4a';c.beginPath();for(let i=0;i<30;i++)c.lineTo(w*.73+i*1.1,h*.7+Math.cos(i*.4)*8);c.stroke()});
    def('hopnum',0,352,192,192,(c,w,h)=>{c.fillStyle='#f2efe6';c.beginPath();c.arc(w/2,h/2,w*.485,0,7);c.fill();txt(c,'57',w/2,h*.54,h*.74,'#15171a',{w:900,f:'Arial,sans-serif',sx:.9})});
    def('hopside',192,352,384,96,(c,w,h)=>{txt(c,'HOPPER',w*.5,h*.36,h*.6,'#f2efe6',{w:900,sx:1.25,f:'Arial,sans-serif'});fitTxt(c,firm||'GRAVEL & GALE RALLY TEAM',w*.5,h*.82,h*(firm?.3:.2),'#f2efe6',{w:700},w*.9)});
    def('hoprear',192,448,384,72,(c,w,h)=>{txt(c,'HOPPER',w*.5,h*.54,h*.8,'#17191c',{w:900,sx:1.3,f:'Arial,sans-serif'})});
    def('spon',576,352,128,192,(c,w,h)=>{[['#f2efe6','#1a1c1e','WINDROW','TYRES'],['#1a1c1e','#ffcf33','BOBWHITE','OILS'],['#12436b','#fff','LOW JET','COFFEE'],['#f2efe6','#a3251a','SQUALL','DAMPERS']].forEach((s,i)=>stick(c,3,3+i*47,w-6,42,s[0],s[1],s[2],s[3]))});
    def('skname',0,800,320,64,(c,w,h)=>{if(firm){txt(c,'SKILLET',w*.5,h*.32,h*.6,'#d8d4c6',{w:900,sx:1.3,f:'"Arial Black",Arial,sans-serif'});fitTxt(c,firm,w*.5,h*.8,h*.38,'#d8d4c6',{w:700},w*.96)}else txt(c,'SKILLET',w*.5,h*.54,h*.86,'#d8d4c6',{w:900,sx:1.3,f:'"Arial Black",Arial,sans-serif'});c.globalCompositeOperation='destination-out';for(let i=0;i<60;i++){c.globalAlpha=.6;c.fillRect(HS(i,1,6)*w,HS(i,2,6)*h,3+HS(i,3,6)*9,1.2)}c.globalAlpha=1;c.globalCompositeOperation='source-over'});
    def('skwarn',704,352,192,96,(c,w,h)=>{c.fillStyle='#d9a514';c.fillRect(0,0,w,h);c.fillStyle='#151515';for(let i=-2;i<12;i++){c.beginPath();c.moveTo(i*28,h);c.lineTo(i*28+14,h);c.lineTo(i*28+14+h*.6,0);c.lineTo(i*28+h*.6,0);c.fill()}});
    def('skart',704,448,192,96,(c,w,h)=>{c.fillStyle='#17191b';c.beginPath();c.ellipse(w*.4,h*.55,w*.27,h*.33,0,0,7);c.fill();c.fillRect(w*.62,h*.46,w*.32,h*.16);c.fillStyle='#c9c4b4';c.beginPath();c.ellipse(w*.4,h*.55,w*.21,h*.25,0,0,7);c.fill();txt(c,'WELL DONE',w*.4,h*.55,h*.2,'#8f1d12',{w:900,sx:.8})});
    def('kingside',0,544,640,112,(c,w,h)=>{txt(c,'KINGFISHER',w*.5,h*.38,h*.66,'#0c6884',{w:900,sx:1.12,f:'Arial,sans-serif'});fitTxt(c,firm||'MOBILE WEATHER LABORATORY',w*.5,h*.84,h*(firm?.28:.22),'#33444a',{w:700,sx:1.1},w*.94)});
    def('kingrear',640,544,384,96,(c,w,h)=>{txt(c,'KINGFISHER',w*.5,h*.36,h*.56,'#eef1ee',{w:900,sx:1.05,f:'Arial,sans-serif'});txt(c,'FREQUENT STOPS FOR SCIENCE',w*.5,h*.8,h*.22,'#dfe6e4',{w:700})});
    def('kinglogo',896,352,128,128,(c,w,h)=>{c.fillStyle='#f0f2ef';c.beginPath();c.arc(w/2,h/2,62,0,7);c.fill();c.fillStyle='#0c6884';c.beginPath();c.arc(w/2,h/2,57,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(18,52);c.quadraticCurveTo(58,44,72,58);c.quadraticCurveTo(98,60,104,90);c.quadraticCurveTo(80,78,64,86);c.quadraticCurveTo(48,80,46,64);c.fill();c.fillStyle='#ffb52e';c.beginPath();c.arc(66,62,4,0,7);c.fill()});
    def('chev',0,656,256,96,(c,w,h)=>{c.fillStyle='#c81f14';c.fillRect(0,0,w,h);c.fillStyle='#e8d21c';for(let i=-3;i<9;i++){c.beginPath();c.moveTo(i*48,h);c.lineTo(i*48+24,h);c.lineTo(i*48+24+h,0);c.lineTo(i*48+h,0);c.fill()}});
    def('freight',256,656,512,128,(c,w,h)=>{txt(c,'BLUESTEM FREIGHT',w/2,h*.42,h*.56,'#24507a',{w:900,sx:.72});c.fillStyle='#c4622a';c.fillRect(w*.06,h*.78,w*.88,8)});
    // draw one picture again: in a flat colour, left out, or with new plate letters
    const redo=(k,ink,no,word)=>{if(no)PL[no]=word||no;if(!tx)this_tex();const r=cells[k],f=todo.find(t=>t[0]===k)[1],c=cv.getContext('2d');c.save();c.translate(r[0],r[1]);c.beginPath();c.rect(0,0,r[2],r[3]);c.clip();c.clearRect(0,0,r[2],r[3]);if(ink!=='none'){f(c,r[2],r[3]);c.globalAlpha=1;c.shadowColor='transparent';if(ink){c.globalCompositeOperation='source-in';c.fillStyle=ink;c.fillRect(0,0,r[2],r[3])}}c.restore();tx.needsUpdate=true};
    const O={S,redo,set firm(n){firm=n.toUpperCase()},cell:k=>cells[k]||[0,0,4,4],get tex(){if(tx)return tx;cv=document.createElement('canvas');cv.width=cv.height=S;const c=cv.getContext('2d');for(const[k,f]of todo){const r=cells[k];c.save();c.translate(r[0],r[1]);c.beginPath();c.rect(0,0,r[2],r[3]);c.clip();f(c,r[2],r[3]);c.restore()}
      tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.generateMipmaps=true;tx.minFilter=T.LinearMipmapLinearFilter;tx.anisotropy=8;return tx}};const this_tex=()=>O.tex;return O})();

  // ----- materials -----
  // Lamp levels by channel: 1 head, 2 tail and brake, 3 dash and screens, 4 amber, 5 light bar, 6 plate and reverse
  const LV={value:new Float32Array(8)},LT={value:new Float32Array(8)},GND={value:C(0)},NIGHT=U.uNight;
  const VTX=`attribute vec4 aC,aM,aE;varying vec4 vC,vM,vE;varying vec3 vO,vOn;\n`;
  const VBODY=`#include <begin_vertex>\nvO=position;vOn=normal;vC=aC;vC.rgb=pow(aC.rgb,vec3(2.2));vM=aM;vE=vec4(aE.x*255.,aE.y*15.94,aE.z,aE.w);`;
  // light that a lacquered car picks up from the road and the horizon, which the sky map knows nothing about
  const ENV=`//ENVHOOK
  float aoV=vC.a,occ=clamp(aoV*1.5-.12,0.,1.);
  {vec3 rw=inverseTransformDirection(reflect(-geometryViewDir,geometryNormal),viewMatrix);float w=.05+material.roughness*.55,g=smoothstep(w,-w,rw.y+.015);
   vec3 gc=uGnd*mix(1.,.35,smoothstep(-.35,-1.,rw.y));float tl=(1.-smoothstep(.0,.07,abs(rw.y-.02)))*(1.-material.roughness)*.45;
   #ifdef USE_ENVMAP
   radiance=mix(radiance*(1.-tl),gc,g)*mix(occ,1.,.12);
   #endif
   vec3 nw=inverseTransformDirection(geometryNormal,viewMatrix);iblIrradiance*=mix(.42,1.,smoothstep(-.7,.6,nw.y));
   #ifdef USE_CLEARCOAT
   vec3 rc=inverseTransformDirection(reflect(-geometryViewDir,geometryClearcoatNormal),viewMatrix);float gk=smoothstep(.05,-.045,rc.y+.012);float t2=(1.-smoothstep(.0,.06,abs(rc.y-.03)))*.5;
   clearcoatRadiance=mix(clearcoatRadiance*(1.-t2),uGnd*mix(1.,.3,smoothstep(-.3,-1.,rc.y)),gk)*mix(occ,1.,.1);
   #endif
  }`;
  const AO=`#include <aomap_fragment>\n reflectedLight.indirectDiffuse*=mix(aoV,1.,.06);reflectedLight.directDiffuse*=mix(1.,smoothstep(0.,.45,aoV),.8);reflectedLight.directSpecular*=smoothstep(.05,.5,aoV);
  // the rig's own lamps on its own body, and the red wash of the tail lights
  {vec3 q=vec3(abs(vO.x),vO.yz)-uTailR.xyz;float d2=dot(q,q);vec3 l=-q/sqrt(d2+1e-4);reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.07,.03)*uLv[2]*uTailR.w*max(dot(normalize(vOn),l)+.12,0.)/(d2*9.+.18)*step(0.,vO.z-uTailR.z+.5);
   vec3 w=vO-uWork.xyz;float w2=dot(w,w);vec3 wl=-w/sqrt(w2+1e-4);reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.88,.7)*uWork.w*uLv[5]*max(dot(normalize(vOn),wl),0.)*smoothstep(-.1,.5,dot(-wl,uWorkD))/(w2+.25)*mix(aoV,1.,.3)*step(.55,vO.y);
   // moonlit fill, and the glow of the lit road ahead coming back onto the nose
   reflectedLight.indirectDiffuse+=diffuseColor.rgb*aoV*uNight*(vec3(.034,.042,.066)*(.55+.45*vOn.y)+vec3(.30,.27,.21)*max(-vOn.z*.8-vOn.y*.35,0.)*uLv[1]*.5);}`;
  // the coarse sun map (7 cm a texel) is told to ignore casters within 5.5 m; the rig gets a sharp shadow map of its own
  const SHV=`#include <shadowmap_vertex>\n#if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0\nvDirectionalShadowCoord[0].z-=.0131;\n#endif\n#ifdef RIGSH\nvRS=(uRSM*vec4((modelMatrix*vec4(transformed,1.)).xyz+normalize(mat3(modelMatrix)*normal)*.014,1.)).xyz;\n#endif`;
  const SHF=`#ifdef RIGSH\nuniform highp sampler2DShadow uRS;varying vec3 vRS;float rigShadow(){if(min(vRS.x,vRS.y)<0.||max(vRS.x,vRS.y)>1.)return 1.;float v=0.,a=h1(gl_FragCoord.xy)*6.283;for(int i=0;i<5;i++){float t=a+float(i)*2.4;v+=texture(uRS,vec3(vRS.xy+vec2(cos(t),sin(t))*(.0006+.0007*float(i)),vRS.z));}return v*.2;}\n#else\nfloat rigShadow(){return 1.;}\n#endif\n`;
  const SHL=T.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );','getDirectionalLightInfo( directionalLight, directLight );\n\t\tdirectLight.color*=rigSh;');
  const LIT=`#include <emissivemap_fragment>\n {int ch=int(vE.x+.5);float k=ch==0?0.:uLv[ch];totalEmissiveRadiance+=vC.rgb*vE.y*k;}`;
  // road dirt: baked where it gathers, broken up by noise, in the day's own soil colour
  const DIRT=`vec2 dq=abs(vOn.x)>.62?vO.zy:abs(vOn.y)>.62?vO.xz:vO.xy;float dN=texture2D(uN,dq*1.05+uSeed).r,dF=texture2D(uN,dq*5.3+uSeed*3.).g*.5+texture2D(uN,mat2(.8,.6,-.6,.8)*dq*2.17).r*.5;
  float dd=vM.a*uDirt,dirt=.92*smoothstep(.66,1.0,dd+(dN-.5)*.6+(dF-.5)*1.5);float film=clamp(dd*.42+smoothstep(.6,1.,vOn.y)*.07*uDirt+(dN-.45)*.12,0.,.5)*(1.-.6*uWet);dirt=clamp(dirt*.88+film*(1.-dirt),0.,1.);vec3 soil=uDust*mix(.55,.28,uWet)*(.7+dF*.6);`;
  // the rig's own shadow map: 1024 square over 7 m, drawn just before the frame
  const RS={map:{value:noShadow},m:{value:new T.Matrix4()},rt:null,cam:new T.OrthographicCamera(-3.5,3.5,3.5,-3.5,.5,14),scene:new T.Scene(),on:false,mt:new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:1.5,polygonOffsetUnits:3}),
    set(list){this.scene.clear();this.scene.matrixWorldAutoUpdate=false;for(const s of list){const p=new T.Mesh(s.geometry,this.mt);p.matrixAutoUpdate=false;p.frustumCulled=false;p.src=s;this.scene.add(p)}},
    draw(g){const n=Q.tier>1?1024:768;if(!this.rt||this.rt.width!==n){if(this.rt){this.rt.depthTexture.dispose();this.rt.dispose()}const d=new T.DepthTexture(n,n,T.UnsignedIntType);d.compareFunction=T.LessEqualCompare;d.minFilter=d.magFilter=T.LinearFilter;this.rt=new T.WebGLRenderTarget(n,n,{depthTexture:d,minFilter:T.NearestFilter,magFilter:T.NearestFilter});this.map.value=d}
      g.updateMatrixWorld(true);for(const p of this.scene.children)p.matrixWorld.copy(p.src.matrixWorld);const c=this.cam,s=U.uSun.value;_v.copy(g.position);_v.y+=1.15;c.position.copy(s).multiplyScalar(7).add(_v);c.up.set(0,1,0);c.lookAt(_v);c.updateMatrixWorld();c.updateProjectionMatrix();
      this.m.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);R.setRenderTarget(this.rt);R.clear(true,true,false);R.render(this.scene,c);R.setRenderTarget(null)}};
  const hook=(m,key,uni,cut)=>{m.onBeforeCompile=(s)=>{Object.assign(s.uniforms,{uLv:LV,uGnd:GND,uRS:RS.map,uRSM:RS.m},uni);if(uni.uSpin)s.uniforms.uLv=LT;s.vertexShader=VTX+'#ifdef RIGSH\nuniform mat4 uRSM;varying vec3 vRS;\n#endif\n'+s.vertexShader.replace('#include <begin_vertex>',VBODY).replace('#include <shadowmap_vertex>',SHV);
      s.fragmentShader=`#define SUNOFF uSun*5.5
varying vec4 vC,vM,vE;varying vec3 vO,vOn;uniform float uLv[8];uniform vec3 uGnd;uniform vec4 uTailR;uniform float uDirt,uSeed;uniform vec4 uWork;uniform vec3 uWorkD,uCol,uCol2;uniform int uLiv;\n`+s.fragmentShader.replace('void main() {',SHF+'void main() {float rigSh=rigShadow();').replace('#include <lights_fragment_begin>',SHL).replace('//ENVHOOK',ENV).replace('#include <aomap_fragment>',AO).replace('#include <emissivemap_fragment>',LIT);cut(s)};world(m);m.customProgramCacheKey=()=>'rig-'+key;return m};
  // factory graphics as functions of position, so their edges stay sharp at any size
  const LIVERY=`uniform vec4 uFin;uniform float uShift;
float tri(float x){return abs(fract(x)-.5)*2.;}
vec3 livery(vec3 p,vec3 n,out float metalK){metalK=0.;float e=max(fwidth(p.x)+fwidth(p.y)+fwidth(p.z),.0012)*.6;vec3 c=uCol;float x=abs(p.x);
  #define BAND(v,a,b) (smoothstep((a)-e,(a)+e,v)*smoothstep((b)+e,(b)-e,v))
  if(uLiv==0){c=mix(c,c*vec3(1.06,1.09,1.25)+.012,smoothstep(.75,1.,n.y)*(.35+.5*texture2D(uN,p.xz*.21).r));} // sun-faded top
  else if(uLiv==1){float s=BAND(x,.10,.34)*step(.35,max(n.y,abs(n.z)));float q=p.y-(.60+.055*(p.z+1.2));s=max(s,BAND(q,0.,.055)*step(.5,abs(n.x)));s=max(s,BAND(q,.075,.095)*step(.5,abs(n.x)));c=mix(c,uCol2,s);}
  else if(uLiv==2){metalK=.32;float s=BAND(p.y,1.36,1.50)*step(.93,abs(n.x))*step(-1.42,p.z);s=max(s,BAND(p.x,-.74,-.60)*step(.3,n.y)*step(p.z,-.4));c=mix(c,uCol2,s*smoothstep(.2,.32,texture2D(uN,vec2(p.z,p.y)*1.7).r));metalK*=1.-s;}
  else if(uLiv==3){float sd=step(abs(n.y),.72)*step(n.z,.7);float k=p.y-(.90+.42*smoothstep(-.2,2.6,p.z));float s=BAND(k,-3.,0.);c=mix(c,uCol2,s*sd);c=mix(c,vec3(.78,.42,.03),BAND(k,.03,.075)*sd);float r=step(.7,n.z);c=mix(c,uCol2,BAND(p.y,-1.,1.32)*r);c=mix(c,vec3(.78,.42,.03),BAND(p.y,1.35,1.395)*r);}
  else if(uLiv>4){float sd=step(.5,abs(n.x)),tp=step(.55,n.y),s=0.,f=e*1.4;
    if(uLiv==5)s=max(BAND(x,.09,.33)*step(.35,max(n.y,abs(n.z))),BAND(p.y-.62,0.,.05)*sd);
    else if(uLiv==6){float q=(p.z+1.3)-(p.y-.6)*.9,k=fract(q*2.4),w=clamp((q+.2)*.24,0.,.86);s=smoothstep(w+f*2.4,w-f*2.4,abs(k-.5)*2.)*sd*step(0.,q);}
    else if(uLiv==7)s=smoothstep(1.+f,1.-f,p.y-.05*sin(p.z*1.1))*(1.-tp);
    else if(uLiv==8){float y=p.y-1.0-.17*(tri(p.z*.72+.1)-.5)*2.*(1.+.25*p.z);s=BAND(y,-.075,.075)*sd;s=max(s,BAND(p.x-.22*(tri(p.z*.72+.1)-.5)*2.,-.1,.1)*tp);}
    else if(uLiv==9){vec2 g=(tp>.5?p.xz:sd>.5?p.zy:p.xy)*5.2,i=floor(g);float h=h1(i+17.);vec2 o=(vec2(h1(i+3.3),h1(i+8.8))-.5)*.4;s=smoothstep(f*5.2,-f*5.2,length(fract(g)-.5-o)-(.10+.24*h))*step(h1(i+31.),.62-.13*p.z);}
    else if(uLiv==10){vec2 g=(sd>.5?p.zy:p.xz)*5.;float k=(tri(g.x*.5)-.5)*(tri(g.y*.5)-.5);s=smoothstep(-f*3.,f*3.,k)*max(sd*step(.55,p.z+.0),tp*step(abs(p.x),.62)*step(-1.,p.z)*step(p.z,1.2));}
    else if(uLiv==11){float r=length(vec2(p.z-.15,p.y-.95))*3.6;s=smoothstep(.36+f*7.,.36-f*7.,abs(fract(r)-.5)*2.)*sd*smoothstep(7.5,2.,r*1.);s=step(.02,s)*s;float a=atan(p.y-.95,p.z-.15);s=max(s,sd*step(r,6.5)*smoothstep(.0,.5,fract(a/6.2832+.15)-.82)*.9);}
    else if(uLiv==12)s=smoothstep(-f,f,p.x+.35*p.z*.3);
    c=mix(c,uCol2,clamp(s,0.,1.));}
  return c;}\n`;
  const paintCut=s=>{s.fragmentShader=LIVERY+s.fragmentShader;const i=s.fragmentShader.indexOf('uniform int uLiv;');const L=LIVERY;s.fragmentShader=s.fragmentShader.replace(L,'').replace('void main() {',L+'void main() {')
      .replace('#include <color_fragment>',`${DIRT} float mk;vec3 base=mix(vC.rgb,livery(vO,vOn,mk),step(.4,vE.z)*step(vE.z,.9)+step(.9,vE.z));base=vE.z<.9&&vE.z>.4?uCol2:base;{float nv=abs(dot(normalize(vNormal),normalize(vViewPosition)));base=mix(base,uCol2*1.15,uShift*smoothstep(.86,.28,nv));}diffuseColor.rgb=mix(base,soil,dirt);`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(mix(vM.g,.52,mk),uFin.y,uFin.w),.95,dirt);roughnessFactor*=1.-.3*uWet;')
      .replace('#include <metalnessmap_fragment>','float metalnessFactor=max(max(vM.r,mk),uFin.x)*(1.-dirt);')
      .replace('#include <normal_fragment_maps>',`vec3 dentN=vec3(0.);
       if(uDent>0.){vec2 g=(abs(vOn.y)>.6?vO.xz:abs(vOn.x)>.5?vO.zy:vO.xy)*7.5;vec2 c=floor(g),f=fract(g)-.5;float h=h1(c+3.7);vec2 o=(vec2(h1(c+9.1),h1(c+1.3))-.5)*.5;vec2 r=f-o;float R=.12+.14*h,d=length(r)/R;if(h>1.-uDent&&d<1.){vec3 t=abs(vOn.y)>.6?vec3(r.x,0.,r.y):abs(vOn.x)>.5?vec3(0.,r.y,r.x):vec3(r.x,r.y,0.);dentN=normalMatrix2(t/R*sin(d*3.14159)*.16);normal=normalize(normal-dentN);}}
       #ifdef FLAKE
       {vec3 q=floor(vO*520.);float fk=h1(q.xy+q.z*7.1);normal=normalize(normal+(vec3(h1(q.yz),h1(q.zx+3.),h1(q.xy+5.))-.5)*.10*step(.55,fk)*smoothstep(12.,3.,length(vViewPosition)));}
       #endif`)
      .replace('#include <clearcoat_normal_fragment_maps>','#ifdef USE_CLEARCOAT\n{vec2 w=vO.zy*vec2(3.,3.7)+vO.x*2.3;float pe=(texture2D(uN,w*.9).r-.5);clearcoatNormal=normalize(clearcoatNormal-dentN+vec3(dFdx(pe),dFdy(pe),0.)*.02);}\n#endif')
      .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoatF0=vec3(.065);material.clearcoat*=vM.b*uFin.z*(1.-dirt)*mix(1.,.45,mk);material.clearcoatRoughness=mix(material.clearcoatRoughness,.35,film);\n#endif')
      .replace('#include <aomap_fragment>','#include <aomap_fragment>');
    s.fragmentShader=s.fragmentShader.replace('vec3 livery(','uniform float uDent;vec3 normalMatrix2(vec3 t){return (viewMatrix*vec4(t*vec3(1.,1.,1.),0.)).xyz;}\nvec3 livery(').replace('reflectedLight.directSpecular*=smoothstep(.05,.5,aoV);','reflectedLight.directSpecular*=smoothstep(.05,.5,aoV);\n#ifdef USE_CLEARCOAT\n{float st=stormShade(vWp.xz);clearcoatSpecularDirect*=st*st*smoothstep(.05,.5,aoV);}\n#endif\n')};
  const trimCut=s=>{s.fragmentShader=s.fragmentShader
      .replace('#include <color_fragment>',`${DIRT} dirt*=step(vE.x,.5);diffuseColor.rgb=mix(vC.rgb*mix(1.,.6,uWet),soil,dirt);`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(vM.g,.95,dirt);roughnessFactor*=1.-.45*uWet;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vM.r*(1.-dirt);')};
  // glass: reflects like glass, and only its tint hides what is behind it
  const glassCut=s=>{s.fragmentShader='uniform float uTint;\n'+s.fragmentShader
      .replace('#include <color_fragment>',`${DIRT} dirt*=.55;float wip=0.;diffuseColor.rgb=mix(vC.rgb*.6,soil,dirt);float al=max(vE.x<.5?mix(vE.w,.97,uTint):vE.w,dirt);`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.04,.7,dirt);').replace('#include <metalnessmap_fragment>','float metalnessFactor=0.;')
      .replace('#include <opaque_fragment>',`float fz=pow(1.-saturate(dot(geometryNormal,geometryViewDir)),5.);gl_FragColor=vec4(totalDiffuse*al+totalSpecular*1.15+totalEmissiveRadiance,clamp(al+(1.-al)*(.04+.96*fz),0.,1.));`)};
  const looks={mudcat:{c:'#d8a412',c2:'#1b1713',liv:0,dirt:1,dent:.16,tail:[.89,1.12,2.72,1],work:[0,2.12,.92,1.1]},hopper:{c:'#e2440e',c2:'#ece8dc',liv:1,dirt:.7,dent:0,tail:[.73,.82,1.92,1],work:[0,1.0,2.6,.0]},skillet:{c:'#737d82',c2:'#9c2414',liv:2,dirt:.9,dent:.3,tail:[1.045,1.3,2.76,1],work:[0,2.7,2.7,1.2]},kingfisher:{c:'#dfe2dd',c2:'#0c6884',liv:3,dirt:.62,dent:.05,tail:[.93,1.3,2.69,1],work:[0,2.45,2.9,1.2]}};
  const own={uFin:{value:new T.Vector4(0,0,1,0)},uShift:{value:0},uTint:{value:0},uCol:{value:C(0)},uCol2:{value:C(0)},uLiv:{value:0},uDirt:{value:1},uSeed:{value:.37},uDent:{value:0},uTailR:{value:new T.Vector4(1,1,2.7,1)},uWork:{value:new T.Vector4()},uWorkD:{value:V(0,-.8,.6)}};
  let paint,trim,glass,pics,light=false;
  const make=()=>{light=Q.tier<1;
    paint=light?new T.MeshStandardMaterial({}):new T.MeshPhysicalMaterial({clearcoat:1,clearcoatRoughness:.03});paint.defines=Object.assign(paint.defines||{},Q.tier>1?{FLAKE:1}:{},Q.tier>0?{RIGSH:1}:{});hook(paint,'paint'+Q.tier,own,paintCut);
    trim=new T.MeshStandardMaterial({});if(Q.tier>0)trim.defines.RIGSH=1;hook(trim,'trim'+Q.tier,own,trimCut);
    glass=hook(new T.MeshStandardMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}),'glass',own,glassCut);
    pics=new T.MeshStandardMaterial({map:Sheet.tex,transparent:true,depthWrite:false,roughness:.55,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
    pics.onBeforeCompile=s=>{s.uniforms.uLv=LV;s.vertexShader='attribute float aG;varying float vG;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvG=aG;');s.fragmentShader='varying float vG;uniform float uLv[8];\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*vG*uLv[3]*2.2;')};world(pics);pics.customProgramCacheKey=()=>'rig-pics'};
  if(!noGL)make();

  // ----- lamp glare: one small soft point per lamp, seen only from the front of the lamp -----
  const glareMat=lv=>mat(`attribute vec4 aL;attribute vec3 aD;uniform float uLv[8],uH;varying vec3 vCol;varying float vK;
   void main(){vec4 w=modelMatrix*vec4(position,1.);vec3 e=uEye-w.xyz;float D=length(e);vec3 dir=normalize(mat3(modelMatrix)*aD);float f=max(dot(dir,e/D),0.);int ch=int(aL.w+.5);float k=uLv[ch]*smoothstep(.0,.5,f)*mix(.6,1.,f*f);
    vCol=aL.w<1.5?uHl*vec3(1.,.93,.84):aL.w<2.5?vec3(1.,.10,.04):aL.w<4.5?vec3(1.,.42,.08):vec3(1.,.9,.72);gl_Position=projectionMatrix*viewMatrix*w;gl_Position.z-=.12*gl_Position.w/max(D,1.);
    float s=aL.x*uH*projectionMatrix[1][1]*.5/max(gl_Position.w,.1);float m=aL.y*uH/1200.;gl_PointSize=clamp(max(s,m),1.,220.);vK=k*aL.z*mix(1.,min(1.,.35+s/m),step(s,m));vCol*=exp(-D*.0006);if(k<.01)gl_Position=vec4(2.,2.,2.,1.);}`,
   `varying vec3 vCol;varying float vK;void main(){vec2 q=gl_PointCoord*2.-1.;float r2=dot(q,q);if(r2>1.)discard;float a=exp(-r2*26.)*.9+exp(-r2*5.)*.10*(1.-r2);gl_FragColor=vec4(vCol*a*vK*uK2,1.);}`.replace('void main()','uniform float uK2;void main()'),{transparent:true,depthWrite:false,blending:T.AdditiveBlending},{uLv:lv,uH:GH,uK2:GK});const GH={value:900},GK={value:1},glareM=glareMat(LV);
  // lamps: [x, y, z, facing (-1 front, 1 back), size m, least pixels, strength, channel]
  const glare=(L,mt=glareM)=>{const n=L.length,g=new T.BufferGeometry(),p=new Float32Array(n*3),a=new Float32Array(n*4),d=new Float32Array(n*3);L.forEach((l,i)=>{p.set(l.slice(0,3),i*3);d.set([0,.05,l[3]],i*3);a.set(l.slice(4,8),i*4)});g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('aL',new T.BufferAttribute(a,4));g.setAttribute('aD',new T.BufferAttribute(d,3));const o=new T.Points(g,mt);o.frustumCulled=false;o.renderOrder=62;return fx(o)};
  const lamps={mudcat:[[.69,1.05,-2.72,-1,.5,0,1.5,1],[.885,1.165,2.72,1,.32,0,.5,2]],hopper:[[.60,.64,-2.02,-1,.42,0,1.4,1],[.32,.9,-2.12,-1,.5,0,1.1,5],[.73,.83,1.92,1,.28,0,.5,2]],skillet:[[.70,1.10,-2.98,-1,.55,0,1.6,1],[1.045,1.30,2.76,1,.34,0,.5,2]],kingfisher:[[.61,.87,-2.74,-1,.45,0,1.4,1],[.93,1.36,2.69,1,.32,0,.5,2]]};
  const tips={mudcat:[.60,.49,2.80],hopper:[.42,.33,2.04],skillet:[.62,.47,2.98],kingfisher:[.55,.36,2.78]};

  // ----- boost: a short unsteady flame from each tailpipe, turned toward the camera along its axis -----
  const flameM=mat(`attribute vec2 aQ;varying vec2 vQ;uniform float uL;void main(){vQ=aQ;vec3 ax=normalize(mat3(modelMatrix)*vec3(0.,.02,1.));vec3 o=(modelMatrix*vec4(position,1.)).xyz;vec3 e=normalize(uEye-o);vec3 s=normalize(cross(ax,e));float end=abs(dot(ax,e));
    vec3 w=o+ax*(aQ.y*uL*1.15-.05)+s*(aQ.x*.21)+cross(s,ax)*0.+e*.02;w+=(cross(e,s)*aQ.x*0.);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
   `varying vec2 vQ;uniform float uL,uS;void main(){float y=vQ.y,x=vQ.x;float n=texture2D(uN,vec2(x*.10+uS,y*.22-uT*2.6)).r-.5,n2=texture2D(uN,vec2(x*.2-uS,y*.5-uT*4.1)).g-.5;x+=(n*.9+n2*.35)*y;float w=.30*(1.-y*.55)*smoothstep(-.02,.06,y);
    float b=exp(-x*x/(w*w)*1.6)*pow(max(1.-y,0.),1.15)*(1.+n2*1.2);float core=exp(-x*x/(w*w)*9.)*smoothstep(.55,.0,y);float di=.5+.5*cos(y*30.);
    vec3 c=mix(vec3(.10,.22,1.),vec3(1.,.34,.06),smoothstep(.12,.6,y+n*.5))*b*.95+vec3(.75,.85,1.)*core*(.7+di*.7)*2.6;gl_FragColor=vec4(c*uK*(1.-exp(-b*9.)),1.);}`.replace('void main()','uniform float uK;void main()'),{transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide},{uL:{value:1},uS:{value:0},uK:{value:1}});
  const flame=(t)=>{const g=new T.BufferGeometry(),p=[],q=[],ix=[];for(const s of[-1,1]){const o=p.length/3;for(const[a,b]of[[-1,0],[1,0],[1,1],[-1,1]]){p.push(s*t[0],t[1],t[2]);q.push(a,b)}ix.push(o,o+1,o+2,o,o+2,o+3)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('aQ',new T.Float32BufferAttribute(q,2));g.setIndex(ix);const m=new T.Mesh(g,flameM);m.frustumCulled=false;m.renderOrder=61;m.visible=false;return fx(m)};
  // red wash that the lamps throw on the road behind the car
  const poolM=mat(`varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`varying vec2 vP;uniform float uK,uWk;uniform vec2 uW;void main(){vec2 q=vP-vec2(0.,uW.y);float a=0.;for(int i=0;i<2;i++){vec2 d=q-vec2(i==0?-uW.x:uW.x,.25);a+=pow(1./(1.+dot(d,d)*1.1),1.6);}float e=max(0.,1.-length(vec2(q.x/4.4,(q.y-1.)/4.4)));a*=smoothstep(-.3,.5,q.y)*e*uK;vec2 w=q-vec2(0.,.6);float b=pow(1./(1.+dot(w,w)*.5),1.5)*smoothstep(-.2,.9,q.y)*e*uWk;gl_FragColor=vec4(vec3(1.,.07,.025)*a+vec3(1.,.86,.66)*b,1.);}`,{transparent:true,depthWrite:false,blending:T.AdditiveBlending},{uK:{value:0},uWk:{value:0},uW:{value:new T.Vector2(.9,2.7)}});

  let rigNow=null;const made={};
  // ----- the player's own look for a rig (chosen in the garage, kept in SAVE.looks) -----
  const FIN={gloss:[0,0,1,0],satin:[0,.5,.22,1],matte:[0,.86,0,1],metal:[.62,.3,1,1],chrome:[1,.07,1,1],shift:[.5,.26,1,1]};
  const stock=id=>({c:looks[id].c,c2:looks[id].c2,pat:-1,fin:'gloss',rim:'',size:0,ride:0,hl:'',glow:'',bar:0,wing:0,bea:0,flag:'',tint:0,dirt:looks[id].dirt,dent:1,ink:1,plate:''});
  const WORDS={mudcat:[['mudcat',0],['mudside',0],['lift',0]],hopper:[['hoprear',0]],skillet:[['skname',0]],kingfisher:[['kingside',0],['kingrear',1]]},PLATE={mudcat:['plate0','MUD 407'],hopper:['plate1','HOP 88'],skillet:['plate2','SKL 13'],kingfisher:['plate3','KNG 260']};
  const RIMS={mudcat:['alloyd','alloy'],hopper:['wheelw'],skillet:['steeld','steel'],kingfisher:['steel']},AT={mudcat:{wing:2.42,bea:.1},hopper:{wing:null,bea:.05},skillet:{wing:1.7,bea:-.85},kingfisher:{wing:2.25,bea:-1.0}};
  const lum=h=>{const c=chan(h);return(c[0]*.3+c[1]*.59+c[2]*.11)/255};
  function rims(id,hex){const m=decode('w_'+id),d=m.d,C=m.A.aC,M=m.A.aM;m.c0??=C.array.slice();m.m0??=M.array.slice();C.array.set(m.c0);M.array.set(m.m0);
    if(hex){const c=chan(hex);let v=0;for(let r=0;r<d.m.length;r+=2){const k=d.m[r+1];if(RIMS[id].includes(D.mats[d.m[r]][0]))for(let i=v;i<v+k;i++)for(const q of i<d.ns?[i,d.n+i]:[i]){C.array.set(c,q*4);M.array[q*4]=hex==='#d6d9da'||hex==='#c08a2c'?200:60;M.array[q*4+1]=62}v+=k}}C.needsUpdate=M.needsUpdate=true}
  // bolt-on parts, made here from tubes and boxes with the same vertex channels as the baked models
  const kit=()=>{const L=[];const add=(g,col,o={})=>{g=g.index?g.toNonIndexed():g;L.push([g,chan(col),o])};
    const tube=(a,b,r,col,o)=>{const A=V(...a),B=V(...b),g=new T.CylinderGeometry(r,r,A.distanceTo(B),10);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),B.clone().sub(A).normalize()));g.translate((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2);add(g,col,o)},box=(x,y,z,w,h,d,col,o={})=>{const g=new T.BoxGeometry(w,h,d);if(o.rx)g.rotateX(o.rx);g.translate(x,y,z);add(g,col,o)};
    const geo=()=>{const n=L.reduce((s,l)=>s+l[0].attributes.position.count,0),p=new Float32Array(n*3),nn=new Float32Array(n*3),c=new Uint8Array(n*4),m=new Uint8Array(n*4),e=new Uint8Array(n*4);let o=0;for(const[g,col,q]of L){const k=g.attributes.position.count;p.set(g.attributes.position.array,o*3);nn.set(g.attributes.normal.array,o*3);for(let i=o;i<o+k;i++){c.set([...col,235],i*4);m.set([(q.m??.2)*255,(q.r??.45)*255,q.p?230:0,0],i*4);e.set([q.ch||0,(q.s||0)*16,q.p||0,255],i*4)}o+=k}
      const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(nn,3));for(const[k,a]of[['aC',c],['aM',m],['aE',e]])g.setAttribute(k,new T.BufferAttribute(a,4,true));return g};return{L,tube,box,add,geo}};
  function spots(id){const m=decode(id);if(m.sp)return m.sp;const P=m.A.position.array,E=m.A.aE.array,n=P.length/3,a=AT[id],top=(z,x0,x1)=>{let y=0;for(let i=0;i<n;i++)if(E[i*4+2]>0&&Math.abs(P[i*3+2]-z)<.32&&Math.abs(P[i*3])>=x0&&Math.abs(P[i*3])<=x1)y=Math.max(y,P[i*3+1]);return y};
    let zf=0;for(let i=0;i<n;i++)if(P[i*3+1]>.45&&P[i*3+1]<1&&Math.abs(P[i*3])<.6)zf=Math.min(zf,P[i*3+2]);return m.sp={zf,wing:a.wing!==null?top(a.wing,.5,1.1):0,bea:top(a.bea,.2,.7)}}
  function parts(id,k){const s=spots(id),a=AT[id],t=kit(),q=kit(),L=[],hw=RIGS[id].w/2,blk='#141516',st='#8d9194';
    if(k.bar){const z=s.zf-.07,h=id==='hopper'?.72:1.02,w=hw*.56;for(const x of[-w,w]){t.tube([x,.42,z],[x*.94,h,z+.02],.034,blk);t.tube([x,.5,z],[x,.5,z+.34],.03,blk);t.tube([x*.94,h,z+.02],[x*1.5,h-.2,z+.05],.028,blk);t.tube([x*1.5,h-.2,z+.05],[x*1.5,.55,z+.07],.028,blk);t.tube([x*1.5,.55,z+.07],[x,.5,z],.028,blk)}
      t.tube([-w*.94,h,z+.02],[w*.94,h,z+.02],.034,blk);t.tube([-w,.62,z],[w,.62,z],.03,blk);t.box(0,.5,z-.01,w*1.7,.13,.02,st,{m:.8,r:.35});
      if(k.bar>1)for(const x of[-w*.55,w*.55]){t.tube([x,h-.13,z-.09],[x,h-.13,z+.01],.098,blk);t.tube([x,h-.13,z-.096],[x,h-.13,z-.088],.084,k.hl||'#fff2dc',{ch:1,s:3,r:.1});L.push([x,h-.13,z-.12,-1,.4,0,1.1,1])}}
    if(k.wing&&a.wing!==null){const y=s.wing,z=a.wing,b=k.wing>1?.46:.13,w=hw*1.62;for(const x of[-hw*.55,hw*.55])t.box(x,y+b/2-.02,z+.02,.03,b+.06,.16,blk);q.box(0,y+b+.02,z+.06,w,.035,.34,'#ffffff',{p:128,rx:-.16,m:0,r:.4});if(k.wing>1){q.box(0,y+b+.12,z+.21,w,.025,.15,'#ffffff',{p:128,rx:-.5,m:0,r:.4});for(const x of[-w/2,w/2])t.box(x,y+b+.05,z+.08,.02,.26,.46,blk)}}
    if(k.bea){const n=k.bea>1?[-.6,-.2,.2,.6]:[-.55,.55];for(const x of n){t.tube([x,s.bea-.03,a.bea],[x,s.bea+.035,a.bea],.082,blk);t.tube([x,s.bea+.035,a.bea],[x,s.bea+.135,a.bea],.066,'#ff8a1c',{ch:4,s:2.4,r:.2});for(const f of[-1,1])L.push([x,s.bea+.09,a.bea+f*.08,f,.34,3,.8,4])}}
    if(k.flag){const x=-hw*.78,z=(a.wing??1.5)-.1,y=.95,h=id==='kingfisher'?3.5:id==='skillet'?3.3:2.75;t.tube([x-.12,y,z],[x-.16,h,z+.1],.011,'#d8d8d0');const f=k.flag==='check'?['#f2efe6','#141516']:[k.flag];for(let i=0;i<6;i++)for(let j=0;j<4;j++)t.box(x-.16+.022*Math.sin(i*1.1),h-.05-j*.075-i*.006,z+.15+i*.085,.008,.076,.087,f[(i+j)%f.length],{r:.8,m:0})}
    return[t.L.length?t.geo():null,q.L.length?q.geo():null,L]}
  function dress(id,g){const L={...stock(id),...((SAVE.looks||{})[id]||{})},k=looks[id],u=g.userData,co=Firm.name(),cu=JSON.stringify(L)+co;
    own.uCol.value.set(L.c);own.uCol2.value.set(L.c2);own.uLiv.value=L.pat<0?k.liv:L.pat;own.uFin.value.set(...(FIN[L.fin]||FIN.gloss));own.uShift.value=L.fin==='shift'?.85:0;own.uDirt.value=L.dirt;own.uDent.value=L.dent?k.dent:0;own.uTint.value=L.tint;U.uHl.value.set(...(L.hl?C(L.hl).toArray():[1,.93,.8]));
    if(u.look===cu)return;u.look=cu;rims(id,L.rim==='body'?L.c:L.rim==='trim'?L.c2:L.rim);const ts=1+L.size;for(const w of u.wh){w.p.position.y=u.r*ts;w.p.scale.setScalar(ts);w.p.scale.x=1+L.size*.6}u.b.position.y=u.by=L.ride+u.r*L.size;
    if(u.kit){u.b.remove(u.kit);u.kit.traverse(o=>o.geometry&&o.geometry.dispose())}const[t,p,la]=parts(id,L);u.kit=new T.Group();if(t)u.kit.add(new T.Mesh(t,trim));if(p)u.kit.add(new T.Mesh(p,paint));caster(u.kit);if(la.length)u.kit.add(glare(la));u.b.add(u.kit);
    if(!u.glow){u.glow=new T.Mesh(new T.PlaneGeometry(7,10).rotateX(-Math.PI/2),glowM);u.glow.position.y=.08;u.glow.renderOrder=2;g.add(fx(u.glow))}u.glow.visible=!!L.glow;if(L.glow)glowM.uniforms.uC.value.set(L.glow);glowM.uniforms.uB.value.set(RIGS[id].w*.5,k.tail[2]);
    Sheet.firm=co;if(id==='hopper')Sheet.redo('hopside','');const same=L.c===k.c&&L.c2===k.c2&&L.pat<0;for(const[w,b]of WORDS[id])Sheet.redo(w,!L.ink?'none':same?'':lum(b?L.c2:L.c)>.36?'#17191c':'#f2efe6');Sheet.redo(PLATE[id][0],'',PLATE[id][1],L.plate)}
  const glowM=noGL?null:mat(`varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`varying vec2 vP;uniform vec3 uC;uniform vec2 uB;uniform float uK;void main(){vec2 q=abs(vP)-uB+vec2(.25,.5);float d=length(max(q,0.));float e=smoothstep(1.9,0.,d);gl_FragColor=vec4(uC*e*e*uK,1.);}`,{transparent:true,depthWrite:false,blending:T.AdditiveBlending},{uC:{value:C(0)},uB:{value:new T.Vector2(1,2)},uK:{value:1}});
  function rig(id){
    const d=RIGS[id],k=looks[id];own.uTailR.value.set(...k.tail);own.uWork.value.set(...k.work);poolM.uniforms.uW.value.set(k.tail[0],k.tail[2]+.05);
    if(!made[id])made[id]=build(id,d,k);const g=rigNow=made[id];RS.set([...g.userData.b.children.slice(0,2)]);dress(id,g);scene.add(g);return g}
  function build(id,d,k){
    const g=new T.Group(),b=new T.Group(),m=decode(id),w=decode('w_'+id);
    b.add(new T.Mesh(m.geo(0),paint),new T.Mesh(m.geo(1),trim));caster(b);b.children[1].castShadow=Q.tier>1;const gl=new T.Mesh(m.geo(2),glass);gl.renderOrder=58;gl.receiveShadow=false;b.add(fx(gl));
    if(m.dec){const p=new T.Mesh(m.dec,pics);p.receiveShadow=true;p.renderOrder=3;b.add(p)}
    const wh=[],wg=w.geo(1);for(const z of d.ax)for(const s of[-1,1]){const p=new T.Group(),q=new T.Group(),c=new T.Mesh(wg,trim);c.rotation.y=s<0?Math.PI:0;q.add(c);p.add(q);caster(p);p.position.set(s*d.tr,d.r,-z);g.add(p);wh.push({p,m:q,front:z>0})}
    const fl=glare(lamps[id].flatMap(l=>[l,[-l[0],...l.slice(1)]]));b.add(fl);const jet=flame(tips[id]);b.add(jet);
    const sh=new T.Mesh(m.sh.g,new T.MeshBasicMaterial({map:m.sh.t,color:0,transparent:true,opacity:.92,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));sh.position.y=.065;sh.renderOrder=1;g.add(fx(sh));
    const pool=new T.Mesh(new T.PlaneGeometry(9,6).rotateX(-Math.PI/2).translate(0,0,k.tail[2]+2.6),poolM);pool.position.y=.07;pool.renderOrder=2;g.add(fx(pool));
    g.add(b);g.userData={b,wh,jet,pool,sh,r:d.r,id};return g}
  // lamp levels and other per-frame state; brake 0..1, boost 0..1
  const hv=new T.Vector2();let bk=0;
  function lights(u,brake,boost){if(Q.tier>0&&rigNow&&rigNow.visible)RS.draw(rigNow);const n=NIGHT.value,dk=Math.max(sm(.0,.6,n),(K.rain||0)*.5),v=LV.value;bk+=(brake-bk)*.45;v[0]=0;v[1]=mix(.2,1,dk);v[2]=mix(.16,.62,dk)+bk*mix(1.7,1.5,dk);v[3]=mix(.35,1,dk);v[4]=mix(.25,1,dk);v[5]=mix(0,.9,sm(.5,1,n));v[6]=mix(.0,1,dk);
    // the lit road, as the bodywork mirrors it
    GND.value.copy(U.uSunC.value).multiplyScalar(Math.max(U.uSun.value.y,.05)*.09).add(_c.copy(U.uSkyUp.value).multiplyScalar(.085));
    R.getDrawingBufferSize(hv);GH.value=hv.y;GK.value=mix(.35,1,dk);const lt=LT.value;lt[1]=mix(.3,1,dk);lt[2]=mix(.14,.6,dk);lt[3]=dk*.6;lt[4]=mix(.3,1,dk);lt[6]=dk;poolM.uniforms.uK.value=v[2]*mix(.006,.055,dk);poolM.uniforms.uWk.value=v[5]*own.uWork.value.w*.05;u.sh.visible=!(P0.air>0);u.pool.visible=u.sh.visible&&(dk>.05||bk>.1);
    if(u.glow)glowM.uniforms.uK.value=mix(.16,.75,dk);u.jet.visible=boost>0;if(boost>0){const t=U.uT.value;flameM.uniforms.uL.value=.8+.16*Math.sin(t*47)+.12*Math.sin(t*83+1)+(calm?0:rnd(-.06,.06));flameM.uniforms.uS.value=t*.37%1;flameM.uniforms.uK.value=mix(1.1,2.2,dk)}}
  Q.on.push(()=>{if(noGL)return;const p=[paint,trim,glass,pics];make();for(const g of Object.values(made)){g.traverse(o=>{const i=p.indexOf(o.material);if(i>=0)o.material=[paint,trim,glass,pics][i]});g.userData.b.children[1].castShadow=Q.tier>1}for(const m of pool){const b=m.userData.body,o=b.material;b.material=carMat(o.userData.u.uCol.value);Object.assign(b.material.userData.u.uDirt,{value:o.userData.u.uDirt.value});m.traverse(c=>{const i=p.indexOf(c.material);if(i>=0)c.material=[paint,trim,glass,pics][i]});o.dispose()}p.forEach(m=>m.dispose())});

  // ----- everyday traffic: one draw call for a whole car, wheels turned in the vertex shader, cars pooled and reused -----
  const TR=[{id:'sedan',r:.335,ax:[-1.42,1.38],tr:.78,len:2.35,wid:.95,wt:5,front:[.66,.70,-2.3],back:[.70,.78,2.32]},{id:'suv',r:.37,ax:[-1.4,1.4],tr:.8,len:2.3,wid:.98,wt:4,front:[.68,.84,-2.2],back:[.76,.95,2.24]},{id:'pickup',r:.41,ax:[-1.78,1.78],tr:.84,len:2.8,wid:1.02,wt:4,front:[.74,.92,-2.7],back:[.9,1.0,2.8]},
    {id:'semi',r:.5,ax:[-5.45],tr:1.04,dual:[-1.75,-.45,5.75,7],len:7.4,wid:1.35,wt:3,front:[.86,.98,-6.4],back:[.88,1.18,8.16]}];
  const CARC=['#d9dad6','#a9aeb0','#54585b','#17191b','#6d1a16','#1c3350','#8c8064','#2d3f32','#7d93a3','#b3a98f'],SEMC=['#d9dad6','#7a1c17','#1d3a63','#22262a','#5a2f14'];
  const trafficCut=s=>{s.vertexShader='attribute vec2 aW;uniform float uSpin;\n'+s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nfloat wc=cos(uSpin),ws=sin(uSpin);if(aW.y>0.)objectNormal.yz=vec2(wc*objectNormal.y-ws*objectNormal.z,ws*objectNormal.y+wc*objectNormal.z);').replace('vO=position;','vO=position;if(aW.y>0.){vec2 q=vec2(position.y-aW.y,position.z-aW.x);transformed.yz=vec2(wc*q.x-ws*q.y+aW.y,ws*q.x+wc*q.y+aW.x);}');
    s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`${DIRT} dirt*=step(vE.x,.5);diffuseColor.rgb=mix(mix(vC.rgb,uCol,step(.4,vE.z)),soil,dirt);`).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(vM.g,.95,dirt)*(1.-.35*uWet);').replace('#include <metalnessmap_fragment>','float metalnessFactor=vM.r*(1.-dirt);')
      .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat*=vM.b*(1.-dirt);\n#endif')};
  function trafficGeo(t){if(t.geo)return t.geo;const b=decode(t.id),w=decode('w_'+t.id),dw=t.dual&&decode('w_dual'),L=[];for(const z of t.ax)for(const s of[-1,1])L.push([w,s,z]);if(t.dual)for(const z of t.dual)for(const s of[-1,1])L.push([dw,s,z]);
    const nb=b.A.position.count,N=L.reduce((q,l)=>q+l[0].A.position.count,nb),ni=L.reduce((q,l)=>q+l[0].I.length,b.I.length),g=new T.BufferGeometry(),A={},W=new Float32Array(N*2),I=new Uint32Array(ni);
    for(const k in b.A){const S=b.A[k].itemSize;A[k]=new b.A[k].array.constructor(N*S);A[k].set(b.A[k].array)}I.set(b.I);let o=nb,q=b.I.length;
    for(const[m,s,z]of L){const n=m.A.position.count,p=m.A.position.array,nn=m.A.normal.array,tr=m===dw?.98:t.tr;for(const k of['aC','aM','aE'])A[k].set(m.A[k].array,o*4);
      for(let i=0;i<n;i++){const j=o+i;A.position[j*3]=s*(p[i*3]+tr);A.position[j*3+1]=p[i*3+1]+t.r;A.position[j*3+2]=s*p[i*3+2]+z;A.normal[j*4]=s*nn[i*4];A.normal[j*4+1]=nn[i*4+1];A.normal[j*4+2]=s*nn[i*4+2];W[j*2]=z;W[j*2+1]=t.r}
      for(let i=0;i<m.I.length;i++)I[q++]=m.I[i]+o;o+=n}
    for(const k in A)g.setAttribute(k,new T.BufferAttribute(A[k],b.A[k].itemSize,b.A[k].normalized));g.setAttribute('aW',new T.BufferAttribute(W,2));g.setIndex(new T.BufferAttribute(I,1));g.computeBoundingSphere();return t.geo=g}
  const pool=[],glareT=noGL?null:glareMat(LT),shT={};
  const carMat=(col)=>{const u={uCol:{value:col},uCol2:own.uCol2,uLiv:{value:0},uDirt:{value:.8},uSeed:{value:0},uDent:{value:0},uTailR:{value:new T.Vector4()},uWork:{value:new T.Vector4()},uWorkD:own.uWorkD,uSpin:{value:0}};const m=Q.tier<1?new T.MeshStandardMaterial({}):new T.MeshPhysicalMaterial({clearcoat:1,clearcoatRoughness:.04});m.userData.u=u;return hook(m,'traffic'+(Q.tier<1?0:1),u,trafficCut)};
  function traffic(){let n=Math.random()*TR.reduce((a,t)=>a+t.wt,0),t=TR[0];for(const q of TR){if((n-=q.wt)<0){t=q;break}}
    let m=pool.find(p=>!p.parent&&p.userData.t===t);const hex=pick(t.id==='semi'?SEMC:CARC);
    if(!m){m=new T.Group();const col=C(0),b=new T.Mesh(trafficGeo(t),carMat(col)),d=decode(t.id);caster(b);m.add(b);
      if(!shT[t.id])shT[t.id]=new T.MeshBasicMaterial({map:d.sh.t,color:0,transparent:true,opacity:.9,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});const sh=new T.Mesh(d.sh.g,shT[t.id]);sh.position.y=.05;sh.renderOrder=1;m.add(fx(sh));
      const p=new T.Mesh(d.dec,pics);p.renderOrder=3;m.add(p);const f=t.front,k=t.back;m.add(glare([[f[0],f[1],f[2],-1,.6,5,1.5,1],[-f[0],f[1],f[2],-1,.6,5,1.5,1],[k[0],k[1],k[2],1,.34,3.4,.55,2],[-k[0],k[1],k[2],1,.34,3.4,.55,2]],glareT));
      const u=()=>b.material.userData.u;let lx=0,lz=0;b.onBeforeRender=(r,s,c)=>{if(c!==cam)return;const P=m.position,D=Math.hypot(P.x-lx,P.z-lz);lx=P.x;lz=P.z;if(D<9)u().uSpin.value=(u().uSpin.value-D/t.r)%6.2832;const q=Math.hypot(P.x-cam.position.x,P.z-cam.position.z);p.visible=q<(t.id==='semi'?500:45);sh.visible=q<260};
      m.userData={t,len:t.len,wid:t.wid,body:b};pool.push(m)}
    const u=m.userData.body.material.userData.u;u.uCol.value.set(hex);u.uSeed.value=Math.random();u.uDirt.value=rnd(.5,1.15);m.rotation.set(0,0,0);scene.add(m);return m}
  // unpack everything else in quiet moments after the start, so that changing rigs or meeting a new car never stutters
  if(!noGL){const todo=[()=>Sheet.tex,...TR.map(t=>()=>trafficGeo(t)),...Object.keys(RIGS).flatMap(k=>[()=>decode(k),()=>decode('w_'+k)])],next=()=>{const f=todo.shift();if(f){f();setTimeout(next,140)}};setTimeout(next,900)}
  return{rig,stock,dress:()=>dress(rigNow.userData.id,rigNow),AT,lights,traffic,TR,pool,carMat,decode,D,hook,paintCut,own,glare,glareM,looks,LV,DIRT,kit,trafficGeo,trafficCut,LIVERY,glareT,get pics(){return pics}}})();
const makeRig=id=>RigKit.rig(id);
const makeTraffic=()=>RigKit.traffic();
