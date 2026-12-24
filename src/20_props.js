const GEO={
 barn:merge([P(ext([[-8,0],[-8,6],[-6.2,9.6],[0,12.6],[6.2,9.6],[8,6],[8,0]],22),'#9c3324'),
  P(box(4.7,.35,23.4),'#5b6166',-7.4,7.8,0,0,0,1.11),P(box(4.7,.35,23.4),'#6c7378',7.4,7.8,0,0,0,-1.11),P(box(7.4,.35,23.4),'#5b6166',-3.3,11.4,0,0,0,.45),P(box(7.4,.35,23.4),'#757d82',3.3,11.4,0,0,0,-.45),
  ...[1,-1].flatMap(s=>[P(box(6,6,.2),'#efe9da',0,3,11.05*s),P(box(5.3,5.3,.24),'#83281b',0,2.9,11.08*s),P(box(7.2,.35,.3),'#efe9da',0,2.9,11.1*s,0,0,.785),P(box(7.2,.35,.3),'#efe9da',0,2.9,11.1*s,0,0,-.785),P(box(2,2,.3),'#efe9da',0,8.7,11.05*s),P(box(1.4,1.4,.34),'#2a1a16',0,8.7,11.08*s)])]),
 silo:merge([P(cyl(3.6,3.6,13,18),'#b9c0c2',0,6.5,0),P(cone(3.9,2.6,18),'#8f989b',0,14.3,0),...[2,4.5,7,9.5,12].map(y=>P(cyl(3.68,3.68,.22,18),'#8d9699',0,y,0)),P(box(.5,13,.5),'#737b7e',3.7,6.5,0)]),
 house:merge([P(box(11,5.6,8),'#e9e4d6',0,2.8,0),P(ext([[-4.8,0],[0,3.8],[4.8,0]],12),'#4d5256',0,5.5,0,0,Math.PI/2),P(box(7,.4,3),'#6d6a62',-1,3.3,5.2),P(box(.4,3.2,.4),'#e9e4d6',-4.2,1.6,6.4),P(box(.4,3.2,.4),'#e9e4d6',2.2,1.6,6.4),P(box(1.2,2.4,.2),'#7a3b28',-1,1.4,4.05),...[-3.8,2.4].map(x=>P(box(1.5,1.7,.2),'#ffdf8a',x,2.6,4.05)),P(box(1,2.8,1),'#8a4a38',3.4,8.4,-1)]),
 tree:merge([P(cyl(.35,.6,4,6),'#5a4330',0,2,0),P(new T.IcosahedronGeometry(3,1),'#4a6630',0,6.4,0,0,0,0,1,.95,1),P(new T.IcosahedronGeometry(2.2,1),'#5c7a3a',1.8,5.3,.8),P(new T.IcosahedronGeometry(2.1,1),'#3f5829',-1.7,5.4,-.7),P(new T.IcosahedronGeometry(1.6,1),'#688743',.2,8.6,.3)]),
 bale:merge([P(cyl(1.35,1.35,1.6,14),'#d2ad5c',0,1.3,0,0,0,Math.PI/2),P(cyl(.9,.9,1.64,14),'#b08a40',0,1.3,0,0,0,Math.PI/2),P(cyl(.4,.4,1.68,10),'#d8b768',0,1.3,0,0,0,Math.PI/2)]),
 pole:merge([P(cyl(.16,.22,10,6),'#6b513b',0,5,0),P(box(3,.22,.22),'#6b513b',0,9.2,0),...[-1.3,0,1.3].map(x=>P(cyl(.08,.08,.4,5),'#d8dcd6',x,9.5,0))]),
 tower:merge([P(cyl(1.1,2.2,72,12),'#eceeec',0,36,0),P(box(3,3,8),'#dfe3e2',0,73,1),P(sph(1.6),'#eceeec',0,73,-4)]),
 rotor:merge([0,1,2].map(k=>{const g=box(1.7,34,.35);g.translate(0,17.6,0);return P(g,'#f4f5f3',0,0,0,0,0,k*2.0944)})),
 pump:merge([...[[-1.5,-1.5],[1.5,-1.5],[-1.5,1.5],[1.5,1.5]].map(([x,z])=>P(cyl(.1,.12,11,5),'#7b8488',x*.55,5.4,z*.55,z*.09,0,-x*.09)),P(box(1.7,.12,1.7),'#7b8488',0,4,0),P(box(1.2,.12,1.2),'#7b8488',0,7.4,0),P(box(.12,1.5,2.6),'#a33a28',0,11.2,2.2),P(cyl(2,2,1.4,14),'#8d979b',3.4,.7,0)]),
 fan:merge([...Array(12)].map((_,k)=>{const g=box(.5,1.7,.06);g.translate(0,1.15,0);return P(g,k%4?'#cdd4d5':'#a33a28',0,0,0,0,0,k*Math.PI/6)})),
 cow:merge([P(box(.9,1,2.1),'#2b2522',0,1.25,0),P(box(.94,.6,.8),'#efeae0',0,1.35,.2),P(box(.5,.55,.8),'#efeae0',0,1.6,-1.3),P(box(.42,.36,.3),'#d9a49a',0,1.45,-1.72),...[[-.3,-.8],[.3,-.8],[-.3,.8],[.3,.8]].map(([x,z])=>P(box(.2,.8,.2),'#2b2522',x,.4,z))]),
 water:merge([P(sph(6.2,18,12),'#dfe7e6',0,27,0,0,0,0,1,.78,1),P(cyl(6.25,6.25,1.6,18),'#2f7f86',0,27,0),P(cyl(1,1.4,24,10),'#c3cccb',0,12,0),...[0,1,2,3,4,5].map(k=>P(cyl(.3,.35,25,6),'#c3cccb',Math.cos(k*1.047)*4.9,12.4,Math.sin(k*1.047)*4.9)),P(cone(1.2,2,10),'#2f7f86',0,32.6,0)]),
 post:merge([P(cyl(.06,.06,1.1,5),'#e9e9e2',0,.55,0),P(box(.16,.26,.08),'#ffd23a',0,1,0)]),
 shop:merge([P(box(16,.7,9),'#f8f6ee',0,5.6,0),P(box(16.2,.45,9.2),'#d42a1e',0,5.35,0),...[-6,6].map(x=>P(box(.6,5.3,.6),'#c8ccca',x,2.6,0)),...[-3,3].map(x=>P(box(1.1,1.9,.8),'#d42a1e',x,.95,0)),...[-3,3].map(x=>P(box(.8,.6,.86),'#1a2220',x,1.4,0)),P(box(12,4.6,7),'#e4dfcf',0,2.3,-13),P(box(10,2,.2),'#ffe9a8',0,2.4,-9.45),P(box(12.6,.7,7.6),'#00694a',0,4.8,-13),P(cyl(.35,.35,15,8),'#c8ccca',11,7.5,4),P(box(6.4,6.4,.7),'#ffcf1a',11,16.5,4,0,0,.785),P(box(1.1,4.6,.9),'#121a18',11,16.2,4,0,0,.6),P(cyl(1.2,1.2,.9,6),'#121a18',12.3,18.1,4,Math.PI/2)])
};
const CAP={barn:80,silo:160,house:80,tree:700,bale:460,pole:220,tower:26,rotor:26,pump:80,fan:80,cow:200,water:10,post:160,shop:16};
const inst={};for(const k in GEO){const m=inst[k]=new T.InstancedMesh(GEO[k],lam,CAP[k]);m.count=0;m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);caster(m);scene.add(m)}
const wires=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0x1c1c1c,transparent:true,opacity:.75}));wires.frustumCulled=false;scene.add(fx(wires));
const padMat=new T.MeshBasicMaterial({color:0xffcf1a,transparent:true,opacity:.5,depthWrite:false,side:T.DoubleSide});
const pads=new T.InstancedMesh(new T.RingGeometry(6.5,8.5,32).rotateX(-Math.PI/2),padMat,16);pads.frustumCulled=false;pads.renderOrder=1;scene.add(fx(pads));

let solids=[],marks=[],shops=[],spin=[],built={x:1e9,z:1e9};
const gone=new Set();
const stationAt=(i,j)=>HS(i,j,77)<.17&&(isHi(i)||isHi(j));
function put(k,x,z,ry=0,s=1,y=0){const m=inst[k];if(m.count>=CAP[k])return-1;_e.set(0,ry,0);_m.compose(_v.set(x,hgt(x,z)+y,z),_q.setFromEuler(_e),_s.set(s,s,s));m.setMatrixAt(m.count,_m);return m.count++}
function populate(px,pz){
  Fields.update(px,pz);built={x:px,z:pz};solids=[];marks=[];shops=[];spin=[];for(const k in inst)inst[k].count=0;pads.count=0;
  const ci=Math.floor(px/S),cj=Math.floor(pz/S),cells=[];
  for(let a=-6;a<=6;a++)for(let b=-6;b<=6;b++)cells.push([ci+a,cj+b,a*a+b*b]);cells.sort((a,b)=>a[2]-b[2]);
  const sol=(x,z,r,t,id)=>solids.push({x,z,r,t,id}), mk=(x,z,h,t)=>marks.push({x,z,h,t});
  for(const[cx,cz,d]of cells){const h=n=>HS(cx,cz,n),t=h(1);
    if(t<.34){ // farmstead beside the road
      const z=(cz+.3+.4*h(2))*S,x=rx(cx,z)+44+h(3)*12;
      put('barn',x+16,z,0);for(let q=-8;q<=8;q+=8)sol(x+16,z+q,8.5,'barn');mk(x+16,z,12,'barn');
      const ns=h(4)<.5?1:3;for(let q=0;q<ns;q++){put('silo',x+33,z-9+q*8.6);sol(x+33,z-9+q*8.6,4,'silo')}mk(x+33,z,15,'silo');
      put('house',x+4,z+32,-Math.PI/2);sol(x+4,z+32,6.5,'house');
      put('pump',x+30,z+27);sol(x+30,z+27,1.6,'pump');mk(x+30,z+27,12,'windmill');spin.push({k:'fan',i:put('fan',x+30,z+27,0,1,11.2),x:x+30,z:z+27,y:11.2,r:h(5)*6,w:2.6});
      for(let q=0;q<6;q++){const X=x+h(20+q)*46-4,Z=z+46+h(30+q)*22;put('tree',X,Z,h(q)*6,.7+h(q+9)*.6);sol(X,Z,1,'tree')}
    }else if(t<.5){for(let q=0;q<13;q++){const X=(cx+.24+.52*h(40+q))*S,Z=(cz+.24+.52*h(60+q))*S,id=cx+'_'+cz+'_'+q;if(gone.has(id))continue;put('bale',X,Z,h(q)*6);if(d<8)sol(X,Z,1.6,'bale',id)}}
    else if(t<.62){const X=(cx+.5+.2*(h(6)-.5))*S,Z=(cz+.5+.2*(h(7)-.5))*S;put('tower',X,Z,-.8);sol(X,Z,2.6,'tower');mk(X,Z,90,'wind turbine');spin.push({k:'rotor',i:put('rotor',X,Z,-.8,1,73),x:X,z:Z,y:73,r:h(8)*6,w:1.3,ry:-.8,o:5.2})}
    else if(t<.76&&d<14){const X0=(cx+.3+.4*h(9))*S,Z0=(cz+.3+.4*h(10))*S;for(let q=0;q<11;q++)put('cow',X0+(h(q+11)-.5)*60,Z0+(h(q+31)-.5)*60,h(q+51)*6)}
    else if(t<.79){const X=rx(cx,(cz+.5)*S)+60,Z=(cz+.5)*S;put('water',X,Z);sol(X,Z,6,'water');mk(X,Z,34,'water tower')}
    if(h(12)<.5)for(let q=0;q<7;q++){const X=(cx+.2+.6*h(70+q))*S,Z=rz(cz,X)+24+h(80+q)*9;put('tree',X,Z,q,.75+h(q+90)*.7);if(d<9)sol(X,Z,1,'tree')}
    if(stationAt(cz,cx)){const o=cross(cz,cx),x=o.x+27,z=o.z+26;put('shop',x,z,0);sol(x,z-13,8,'house');shops.push({x,z,i:cz,j:cx});if(pads.count<16){_m.makeTranslation(x,hgt(x,z)+.3,z);pads.setMatrixAt(pads.count++,_m)}}
  }
  // power lines and reflector posts along the highways
  const w=[];const line=(f,k)=>{let prev=null;for(const[x,z,ry]of f){put('pole',x,z,ry);const y=hgt(x,z)+9.6,c=Math.cos(ry),s=Math.sin(ry);const now=[-1.3,0,1.3].map(o=>[x+c*o,y,z-s*o]);if(prev)now.forEach((n,q)=>{const p=prev[q],mx=(p[0]+n[0])/2,mz=(p[2]+n[2])/2,my=(p[1]+n[1])/2-1.3;w.push(...p,mx,my,mz,mx,my,mz,...n)});prev=now}};
  const i0=Math.round(pz/S),j0=Math.round(px/S);
  for(let q=-3;q<=3;q++){if(isHi(i0+q)){const f=[];for(let n=-14;n<=14;n++){const x=(Math.round(px/70)+n)*70+35,k=i0+q;f.push([x,rz(k,x)-15.5,Math.PI/2+Math.atan(dwv(x,k))])}line(f);
      if(Math.abs(q)<2)for(let n=-10;n<=10;n++)for(const s of[-1,1]){const x=(Math.round(px/36)+n)*36,z=rz(i0+q,x)+s*10.6;if(Math.abs(x-rx(Math.round(x/S),z))>12)put('post',x,z,Math.PI/2)}}
    if(isHi(j0+q)){const f=[];for(let n=-14;n<=14;n++){const z=(Math.round(pz/70)+n)*70+35,k=j0+q;f.push([rx(k,z)-15.5,z,Math.atan(dwv(z,k+.5))])}line(f);
      if(Math.abs(q)<2)for(let n=-10;n<=10;n++)for(const s of[-1,1]){const z=(Math.round(pz/36)+n)*36,x=rx(j0+q,z)+s*10.6;if(Math.abs(z-rz(Math.round(z/S),x))>12)put('post',x,z,0)}}}
  wires.geometry.dispose();wires.geometry=new T.BufferGeometry();wires.geometry.setAttribute('position',new T.Float32BufferAttribute(w,3));
  for(const k in inst)inst[k].instanceMatrix.needsUpdate=true;pads.instanceMatrix.needsUpdate=true;
}
function spinners(dt){for(const s of spin){if(s.i<0)continue;s.r+=s.w*dt;const ry=s.ry||0,o=s.o||.6;_e.set(0,ry,s.r,'YXZ');_m.compose(_v.set(s.x-Math.sin(ry)*o,hgt(s.x,s.z)+s.y,s.z-Math.cos(ry)*o),_q.setFromEuler(_e),_s.set(1,1,1));inst[s.k].setMatrixAt(s.i,_m)}_e.order='XYZ';inst.fan.instanceMatrix.needsUpdate=inst.rotor.instanceMatrix.needsUpdate=true}
