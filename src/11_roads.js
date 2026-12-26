// ===== The map of the day =====
// A map is a block of nx by nz sections that repeats for ever. East-west road i and north-south road j follow their section line,
// one line every S metres, with a sideways offset. Every stretch between two crossings has its own class: 0 none, 1 dirt, 2 gravel,
// 3 paved county road, 4 highway. On top lie creeks, lakes, a railway and towns.
// Maps made from OpenStreetMap by tools/osm/convert.py arrive in data/data_map_*.js as DRY_MAPS[day]. Where there is none, the
// invented map from 13_madeup.js is used. Both have the same shape:
//   {name, src:'osm'|'made', nx, nz, e, s, oz, ox, mz, mx, we, ws, names, ne, ns, creeks, lakes, rail, towns, woods}
//   e[i][j] class of row i between crossings j and j+1, s[i][j] class of column j between crossings i and i+1 (strings of digits)
//   oz, ox offsets of the row and the column at crossing i*nx+j in metres; mz, mx their slopes; we, ws {i*nx+j: share of the stretch an S-bend takes}
//   names [{t:'Quail Road'} or {t:'Highway 28', r:'28', k:'us'|'st'|'co'}]; ne, ns: name number of each stretch (0 none)
//   creeks [{n, w: half width, p:[x,z,...]}], lakes [{n, p}], rail [{n, p}], towns [{n, pop, i, j}] (the section south-east of a crossing), woods, grass [[i,j]], rows of trees [{p}]
const Roads=(()=>{
  const N=1024,FAR=99;               // the land features live in one N x N texture, 13 m a texel for 32 sections
  let M=null,nx=1,nz=1,RE,RS,ND,CE,CS,CX,CZ,ORD,hiE,hiS,altA=new Float32Array(1),gapA=new Float32Array(1),iu=0,iv=0,X=[],stations=null;
  const w_=(a,n)=>((a%n)+n)%n,id=(i,j)=>w_(i,nz)*nx+w_(j,nx),wid=c=>c>3?8.5:6.5;
  // ----- one road line -----
  const seg4=(ax,k,q)=>ax?[RS,id(q,k)*4]:[RE,id(k,q)*4];
  function off(ax,k,t){const f=t/S,q=Math.floor(f),[A,o]=seg4(ax,k,q);let u=f-q;const a=A[o],m=A[o+1],b=A[o+2],n=A[o+3];
    if(n>500){u=cl((u-.5)/(n-1000)+.5);return a+(b-a)*u*u*(3-2*u)}const v=1-u;return a*v*v*(1+2*u)+b*u*u*(1+2*v)+(m*v-n*u)*u*v}
  function slope(ax,k,t){const f=t/S,q=Math.floor(f),[A,o]=seg4(ax,k,q);let u=f-q;const a=A[o],m=A[o+1],b=A[o+2],n=A[o+3];
    if(n>500){const w=n-1000;u=(u-.5)/w+.5;return u<=0||u>=1?0:(b-a)*6*u*(1-u)/(w*S)}return((b-a)*6*u*(1-u)+m*(1-4*u+3*u*u)+n*(3*u*u-2*u))/S}
  const zAx=ax=>ax===1||ax==='z';
  // heading of a road at t, driving toward larger t (dir 1) or smaller (dir -1)
  const yaw=(ax,k,t,dir)=>zAx(ax)?Math.atan2(slope(1,k,t)*dir,-dir):Math.atan2(dir,-slope(0,k,t)*dir);
  const cross=(i,j)=>{const n=id(i,j);return{x:j*S+CX[n],z:i*S+CZ[n]}};
  // number of the stretch that holds t: it runs from crossing q to q+1
  function segOf(ax,k,t){const q=Math.round(t/S),n=zAx(ax)?id(q,k):id(k,q),c=q*S+(zAx(ax)?CZ[n]:CX[n]);return t>c?q:q-1}
  const segCls=(ax,k,q)=>zAx(ax)?CS[id(q,k)]:CE[id(k,q)],cls=(ax,k,t)=>segCls(ax,k,segOf(ax,k,t));
  // directions: 0 east, 1 south, 2 west, 3 north; +1 is a right turn
  const DI=[0,1,0,-1],DJ=[1,0,-1,0],exit=(i,j,d)=>d===0?CE[id(i,j)]:d===1?CS[id(i,j)]:d===2?CE[id(i,j-1)]:CS[id(i-1,j)];
  const legs=(i,j)=>[0,1,2,3].reduce((n,d)=>n+(exit(i,j,d)?1:0),0);
  const nameNo=(ax,k,q)=>{const a=zAx(ax)?M.ns:M.ne;return a?a[zAx(ax)?id(q,k):id(k,q)]|0:0},name=(ax,k,t)=>M.names[nameNo(ax,k,segOf(ax,k,t))]||null;
  // ----- the nearest road that also points roughly the way we are heading -----
  function at(x,z,yw){
    const i0=Math.round(z/S),j0=Math.round(x/S);let s0=1e9,b=null,ax0=0,k0=0,d0=0,a0=0,e0=0,c0=0,on=false,pav=false;
    for(let R=1;R<7&&!b;R++)for(let ax=0;ax<2;ax++)for(let q=-R;q<=R;q++){const k=(ax?j0:i0)+q,t=ax?z:x,c=cls(ax,k,t);if(!c)continue;
      const d=(ax?x-rx(k,z):z-rz(k,x)),h=wid(c);let a=yaw(ax,k,t,1),e=angd(yw,a);if(Math.abs(e)>Math.PI/2){a+=Math.PI;e=angd(yw,a)}
      if(Math.abs(d)<h+.5){on=true;if(c>2)pav=true}
      const s=Math.max(0,Math.abs(d)-h)+Math.abs(e)*14;if(s<s0){s0=s;b=true;ax0=ax;k0=k;d0=d;a0=a;e0=e;c0=c}}
    const st=!on&&street(x,z);
    // d: metres off the centre line, lat: the same, measured to the driver's right
    return{ax:ax0?'z':'x',k:k0,d:d0,a:a0,e:e0,cls:c0,hw:wid(c0),hi:c0>3,on:Math.abs(d0)<wid(c0)+.5,onAny:on||st,gravel:!pav&&!st,street:st,
      lat:ax0?(-Math.cos(a0)<0?d0:-d0):(Math.sin(a0)>0?d0:-d0)}}
  // closest point on any road, for putting a car back on it
  function nearest(x,z){const i0=Math.round(z/S),j0=Math.round(x/S);let b=null;for(let R=1;R<9&&!b;R++)for(let ax=0;ax<2;ax++)for(let q=-R;q<=R;q++){const k=(ax?j0:i0)+q,t=ax?z:x;if(!cls(ax,k,t))continue;const d=Math.abs(ax?x-rx(k,z):z-rz(k,x));if(!b||d<b.d)b={ax:ax?'z':'x',k,t,d}}return b}
  // the crossing ahead on road r: distance, and which ways lead on. h is the driving direction (0-3)
  const heading=r=>r.ax==='x'?(Math.sin(r.a)>0?0:2):(Math.cos(r.a)>0?3:1);
  function ahead(r,x,z,min=-7){const h=heading(r),X_=r.ax==='x',t=X_?x:z,dir=h<2?1:-1;let q=Math.round(t/S)-dir;for(let n=0;n<4;n++,q+=dir){const i=X_?r.k:q,j=X_?q:r.k,c=cross(i,j),a=((X_?c.x:c.z)-t)*dir;if(a>min)return{i,j,c,a,h,on:exit(i,j,h),r:exit(i,j,(h+1)%4),l:exit(i,j,(h+3)%4)}}return null}
  // ----- the way to a place: A* over the crossings. Never leads into a dead end; keeps to its last answer unless a new one is clearly better -----
  const RD=40,G_=new Float32Array(4*(2*RD+1)**2),FROM=new Int32Array(G_.length),SEEN=new Int32Array(G_.length),SPD=[9,1.45,1,.86,.8];let run=0,last=new Set();
  function find(r,x,z,tx,tz,sp=0){
    const h=heading(r),X_=r.ax==='x',t=X_?x:z,dir=h<2?1:-1,q0=segOf(r.ax,r.k,t),qa=dir>0?q0+1:q0,qb=dir>0?q0:q0+1,nd=q=>X_?[r.k,q]:[q,r.k],[ai,aj]=nd(qa),[bi,bj]=nd(qb),i0=ai,j0=aj,L=2*RD+1;run++;
    const key=(i,j,d)=>((i-i0+RD)*L+j-j0+RD)*4+d,heap=[],push=(k,f)=>{let n=heap.length;heap.push([f,k]);while(n){const p=(n-1)>>1;if(heap[p][0]<=heap[n][0])break;[heap[p],heap[n]]=[heap[n],heap[p]];n=p}},
      popm=()=>{const o=heap[0],e=heap.pop();if(heap.length){heap[0]=e;let n=0;for(;;){let c=2*n+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[n][0]<=heap[c][0])break;[heap[n],heap[c]]=[heap[c],heap[n]];n=c}}return o};
    const crow=(i,j)=>{const c=cross(i,j);return Math.hypot(c.x-tx,c.z-tz)},put=(i,j,d,g,from)=>{const k=key(i,j,d);if(SEEN[k]===run&&G_[k]<=g)return;SEEN[k]=run;G_[k]=g;FROM[k]=from;push(k,g+crow(i,j)*.78)};
    const f=SPD[r.cls]||1,ca=cross(ai,aj),cb=cross(bi,bj),da=Math.abs((X_?ca.x:ca.z)-t),db=Math.abs((X_?cb.x:cb.z)-t),oa=ORD[id(ai,aj)],ob=ORD[id(bi,bj)],near=10+sp*.3;
    if(oa>=ob)put(ai,aj,h,da*f,-1);if(ob>=oa)put(bi,bj,(h+2)%4,db*f+(oa<ob?0:620),-2);
    let best=null,bt=1e9;
    while(heap.length){const[f0,k]=popm();if(f0>=bt)break;const g=G_[k],d=k&3,n=k>>2,i=(n/L|0)-RD+i0,j=n%L-RD+j0,s=g+2.2*crow(i,j);if(s<bt&&ORD[id(i,j)]===1e6){bt=s;best=k}
      if(Math.abs(i-i0)>=RD-1||Math.abs(j-j0)>=RD-1)continue;const o=ORD[id(i,j)],tight=FROM[k]===-1&&da<near&&exit(i,j,d);
      for(let e=0;e<4;e++){const w=(e-d+4)%4;if(w===2||tight&&w)continue;const c=exit(i,j,e);if(!c)continue;const a=i+DI[e],b=j+DJ[e];if(ORD[id(a,b)]<o)continue;const q=key(a,b,e);put(a,b,e,g+S*SPD[c]*(last.has(q)?.93:1)+(w?55:0),k)}}
    if(best===null)return null;const path=[];let k=best;for(;;){path.push([(k>>2)/L|0,(k>>2)%L,k&3,k]);const p=FROM[k];if(p<0){k=p;break}k=p}path.reverse();last=new Set(path.map(p=>p[3]));
    const P=path.map(p=>({i:p[0]-RD+i0,j:p[1]-RD+j0,d:p[2]})),u=k===-2;
    // legs: [axis, line, from, to]
    const out=[];let a=X_?x:z,d=P[0].d,tn=null,len=0;const line=(n,d_)=>d_%2?['z',n.j]:['x',n.i],pos=(n,d_)=>{const c=cross(n.i,n.j);return d_%2?c.z:c.x};
    for(let q=0;q<P.length;q++){const n=P[q],nx_=P[q+1];if(nx_&&nx_.d===n.d)continue;const e=pos(n,d);out.push([...line(n,d),a,e]);if(!tn&&!u){len+=Math.abs(e-a);if(nx_)tn={k:(nx_.d-n.d+4)%4===1?'r':'l',d:len}}if(nx_){a=pos(n,nx_.d);d=nx_.d}}
    return{legs:out,turn:u?{k:'u',d:0}:tn,nodes:P}}
  // ----- land features -----
  const T4=N*N*4,LB=M_=>[nx*S,nz*S];
  const alt=(x,z)=>{const u=x*iu-.5,v=z*iv-.5,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,i1=i+1&N-1,I=i&N-1,j0=(j&N-1)*N,j1=(j+1&N-1)*N;return(altA[j0+I]*(1-a)+altA[j0+i1]*a)*(1-b)+(altA[j1+I]*(1-a)+altA[j1+i1]*a)*b};
  // metres to the nearest water or rail, 99 at most, below 0 inside a lake
  const gap=(x,z)=>{const u=x*iu-.5,v=z*iv-.5,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,i1=i+1&N-1,I=i&N-1,j0=(j&N-1)*N,j1=(j+1&N-1)*N;return(gapA[j0+I]*(1-a)+gapA[j0+i1]*a)*(1-b)+(gapA[j1+I]*(1-a)+gapA[j1+i1]*a)*b};
  // calls f(o, x, z) for every thing within R of a place, wherever the repeating map puts it
  function near(list,x,z,R,f){const W=nx*S,H=nz*S;for(const o of list){const dx=w_(o.x-x+W/2,W)-W/2,dz=w_(o.z-z+H/2,H)-H/2;if(dx*dx+dz*dz<R*R)f(o,x+dx,z+dz)}}
  // small-town streets: 70 m blocks, south-east of the main crossing
  const TB=70,TW=286,TH=216;
  const townAt=(x,z)=>{let r=null;near(M.towns,x,z,700,(o,X0,Z0)=>{if(x>X0-10&&x<X0+S&&z>Z0-10&&z<Z0+S)r={o,x:X0,z:Z0}});return r};
  let cells=new Map();const cellThing=(cx,cz)=>cells.get(id(cz,cx)); // a town {n,...}, 1 for a wood, 2 for open grass
  const street=(x,z)=>{if(!M.towns.length)return false;const t=townAt(x,z);if(!t)return false;const a=x-t.x,b=z-t.z;if(a<0||b<0||a>TW||b>TH)return false;const m=q=>Math.abs((q+TB/2)%TB-TB/2)<3.6;return a>30&&m(a)||b>30&&m(b)};
  function features(){
    const W=nx*S,H=nz*S,sx=W/N,sz=H/N,tex=new Uint16Array(T4),hf=T.DataUtils.toHalfFloat,F=hf(FAR);for(let i=0;i<T4;i++)tex[i]=(i&3)===3?0:F;
    iu=N/W;iv=N/H;altA=new Float32Array(N*N);gapA=new Float32Array(N*N).fill(FAR);const cr=new Float32Array(N*N).fill(FAR),rl=new Float32Array(N*N).fill(FAR),lk=new Float32Array(N*N).fill(FAR);
    // signed distance to a line: left and right of it have different signs, so that it stays sharp when the texture is interpolated
    const stamp=(p,R,f)=>{for(let q=0;q+3<p.length;q+=2){const ax=p[q],az=p[q+1],bx=p[q+2]-ax,bz=p[q+3]-az,l=Math.hypot(bx,bz);if(l<.01)continue;const ux=bx/l,uz=bz/l;
        for(let j=Math.floor((Math.min(az,az+bz)-R)/sz);j<=(Math.max(az,az+bz)+R)/sz;j++)for(let i=Math.floor((Math.min(ax,ax+bx)-R)/sx);i<=(Math.max(ax,ax+bx)+R)/sx;i++){const px=(i+.5)*sx-ax,pz=(j+.5)*sz-az,t=px*ux+pz*uz,c=px*uz-pz*ux,o=t<0?t:t>l?t-l:0,d=o?Math.hypot(c,o):Math.abs(c);if(d<R)f((j&N-1)*N+(i&N-1),c<0?-d:d,d)}}};
    for(const c of M.creeks)stamp(c.p,170,(i,sd,d)=>{const v=sd*4/c.w;if(Math.abs(v)<Math.abs(cr[i]))cr[i]=v;altA[i]=Math.min(altA[i],-(c.v??4.2)*Math.exp(-d*d/5200));gapA[i]=Math.min(gapA[i],d-c.w)});
    for(const c of M.rail)stamp(c.p,60,(i,sd,d)=>{if(d<Math.abs(rl[i]))rl[i]=sd;gapA[i]=Math.min(gapA[i],d-4)});
    const base=(x,z)=>hgt(x,z)-alt(x,z);
    for(const o of M.lakes){const p=o.p,n=p.length/2;let lv=0,a=1e9,b=1e9,c=-1e9,d=-1e9;for(let q=0;q<n;q++){const x=p[q*2],z=p[q*2+1];lv+=(base(x,z)+altA[(Math.floor(z*iv)&N-1)*N+(Math.floor(x*iu)&N-1)])/n;a=Math.min(a,x);c=Math.max(c,x);b=Math.min(b,z);d=Math.max(d,z)}lv-=1.2;const R=80;
      for(let j=Math.floor((b-R)/sz);j<=(d+R)/sz;j++)for(let i=Math.floor((a-R)/sx);i<=(c+R)/sx;i++){const x=(i+.5)*sx,z=(j+.5)*sz;let m=1e9,ins=false;
        for(let q=0,k=n-1;q<n;k=q++){const x0=p[q*2],z0=p[q*2+1],x1=p[k*2],z1=p[k*2+1],ex=x1-x0,ez=z1-z0,t=cl(((x-x0)*ex+(z-z0)*ez)/(ex*ex+ez*ez||1)),dx=x-x0-ex*t,dz=z-z0-ez*t;m=Math.min(m,dx*dx+dz*dz);if(z0>z!==z1>z&&x<(x1-x0)*(z-z0)/(z1-z0)+x0)ins=!ins}
        m=Math.sqrt(m);const g=(j&N-1)*N+(i&N-1),v=ins?-m:m;if(v>R)continue;if(v<lk[g])lk[g]=v;gapA[g]=Math.min(gapA[g],v);const bx=base(x,z);altA[g]=mix(altA[g],lv-bx,1-sm(8,R,v))}}
    for(let i=0;i<N*N;i++){const o=i*4;if(cr[i]!==FAR)tex[o]=hf(cl(cr[i],-FAR,FAR));if(rl[i]!==FAR)tex[o+1]=hf(rl[i]);if(lk[i]!==FAR)tex[o+2]=hf(cl(lk[i],-FAR,FAR));if(altA[i])tex[o+3]=hf(altA[i])}
    return tex}
  // where creeks and rails meet roads
  function meets(list,kind){const out=[];for(const c of list)for(let q=0;q+3<c.p.length;q+=2){const a=[c.p[q],c.p[q+1]],b=[c.p[q+2],c.p[q+3]],hdg=Math.atan2(b[0]-a[0],-(b[1]-a[1]));
      for(let ax=0;ax<2;ax++){const f=(p,k)=>ax?p[0]-rx(k,p[1]):p[1]-rz(k,p[0]),k0=Math.round((ax?a[0]:a[1])/S);for(let k=k0-1;k<=k0+1;k++){const u=f(a,k),v=f(b,k);if(u===0||u*v>0)continue;const t=u/(u-v),x=mix(a[0],b[0],t),z=mix(a[1],b[1],t),r=ax?z:x,cl_=cls(ax,k,r);if(!cl_)continue;
          const n=Math.round(r/S),cx_=ax?cross(n,k):cross(k,n);out.push({x,z,kind,ax:ax?'z':'x',k,t:r,cls:cl_,w:c.w||0,n:c.n,yaw:yaw(ax,k,r,1),h:hdg,node:Math.hypot(x-cx_.x,z-cx_.z)})}}}return out}
  // ----- take a map into use -----
  const flat=(a,n)=>{const o=new Float32Array(n);if(a)for(let i=0;i<n;i++)o[i]=a[i]||0;return o};
  function load(day){
    const D=window.DRY_MAPS,own=D&&(G.place&&D[G.place.id]||D[day]),m=own||MadeUp.map(day);if(M===m)return M;M=m;nx=M.nx;nz=M.nz;const n=nx*nz;for(const k of['creeks','lakes','rail','towns','woods','grass','rows'])M[k]=M[k]||[];M.names=M.names||[null];
    CE=new Uint8Array(n);CS=new Uint8Array(n);RE=new Float32Array(n*4);RS=new Float32Array(n*4);CX=new Float32Array(n);CZ=new Float32Array(n);
    const oz=flat(M.oz,n),ox=flat(M.ox,n),mz=flat(M.mz,n),mx=flat(M.mx,n);
    for(let i=0;i<nz;i++)for(let j=0;j<nx;j++){const q=i*nx+j,o=q*4,E=i*nx+(j+1)%nx,D=((i+1)%nz)*nx+j,we=M.we&&M.we[q],ws=M.ws&&M.ws[q];CE[q]=+M.e[i][j];CS[q]=+M.s[i][j];
      RE.set([oz[q],mz[q]*S,oz[E],we?1000+we:mz[E]*S],o);RS.set([ox[q],mx[q]*S,ox[D],ws?1000+ws:mx[D]*S],o)}
    for(let i=0;i<nz;i++)for(let j=0;j<nx;j++){let x=j*S,z=i*S;for(let k=0;k<12;k++){x=j*S+off(1,j,z);z=i*S+off(0,i,x)}CX[i*nx+j]=x-j*S;CZ[i*nx+j]=z-i*S}
    // dead ends, peeled from their tips: ORD grows toward the connected part, where it is 1e6
    ORD=new Int32Array(n).fill(1e6);{const deg=new Uint8Array(n),st=[];for(let i=0;i<nz;i++)for(let j=0;j<nx;j++){const q=i*nx+j;deg[q]=legs(i,j);if(deg[q]===1)st.push([i,j]);if(!deg[q])ORD[q]=0}let o=1;
      while(st.length){const[i,j]=st.shift(),q=id(i,j);if(ORD[q]<1e6)continue;ORD[q]=o++;for(let d=0;d<4;d++)if(exit(i,j,d)){const a=i+DI[d],b=j+DJ[d],e=id(a,b);if(ORD[e]===1e6&&--deg[e]===1)st.push([w_(a,nz),w_(b,nx)])}}}
    hiE=new Set();hiS=new Set();for(let i=0;i<nz;i++)for(let j=0;j<nx;j++){if(CE[i*nx+j]>3)hiE.add(i);if(CS[i*nx+j]>3)hiS.add(j)}
    const tex=features();for(const t of['creeks','rail'])for(const c of M[t]){let x=0,z=0;c.x=c.p[0];c.z=c.p[1]}
    X=[...meets(M.creeks,'creek'),...meets(M.rail,'rail')];cells=new Map([...M.grass.map(o=>[id(...o),2]),...M.woods.map(o=>[id(...o),1])]);for(const t of M.towns){const c=cross(t.i,t.j);t.x=c.x;t.z=c.z;cells.set(id(t.i,t.j),t)}
    // every point of the creeks and rails, for the trees, reeds and track pieces near the player
    api.creekPts=[];api.railPts=[];api.rowPts=[];for(const[l,o]of[[M.creeks,api.creekPts],[M.rail,api.railPts],[M.rows,api.rowPts]])l.forEach((c,ci)=>{for(let q=0;q+3<c.p.length;q+=2)o.push({x:c.p[q],z:c.p[q+1],x1:c.p[q+2],z1:c.p[q+3],w:c.w||0,id:ci*4096+q})});
    api.lakePts=M.lakes.map(o=>{let x=0,z=0;const k=o.p.length/2;for(let q=0;q<k;q++){x+=o.p[q*2]/k;z+=o.p[q*2+1]/k}return{x,z,p:o.p,n:o.n}});
    const d=new Float32Array(nx*nz*3*4);d.set(RE,0);d.set(RS,n*4);for(let i=0;i<nz;i++)for(let j=0;j<nx;j++){const q=i*nx+j;d.set([exit(i,j,0)+8*exit(i,j,2)+64*exit(i,j,3)+512*exit(i,j,1),CX[q],CZ[q],0],(2*n+q)*4)}
    for(const u of[U.uRd,U.uFt])if(u.value)u.value.dispose();
    const a=new T.DataTexture(d,nx,nz*3,T.RGBAFormat,T.FloatType);a.magFilter=a.minFilter=T.NearestFilter;a.needsUpdate=true;U.uRd.value=a;
    const b=new T.DataTexture(tex,N,N,T.RGBAFormat,T.HalfFloatType);b.magFilter=b.minFilter=T.LinearFilter;b.wrapS=b.wrapT=T.RepeatWrapping;b.needsUpdate=true;U.uFt.value=b;U.uMap.value.set(nx,nz,1/(nx*S),1/(nz*S));
    last=new Set();stations=null;
    $('mapCred').innerHTML=M.src==='osm'?'Map: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>, Overture Maps Foundation (ODbL)':'Map: made up for this game';return M}
  // a good place to start a chase: a paved stretch that goes on straight at both ends. way: 0 east, 1 west, 2 north, 3 south
  function start(way,run){const ax=way>1?1:0,l=[];for(let i=0;i<nz;i++)for(let j=0;j<nx;j++){const c=ax?CS[i*nx+j]:CE[i*nx+j],k=ax?j:i,q=ax?i:j;if(c<3||segCls(ax,k,q-1)<3||segCls(ax,k,q+1)<3)continue;if(gap(ax?rx(k,(q+.33)*S):(q+.33)*S,ax?(q+.33)*S:rz(k,(q+.33)*S))<30)continue;l.push([HS(i,j,c+91)+(c>3?0:1),k,q])}
    const T0=G.place&&M.towns.find(t=>t.n===G.place.n);if(T0){const near=l.filter(o=>{const i=ax?o[2]:o[1],j=ax?o[1]:o[2],d=Math.hypot(i-T0.i,j-T0.j);return d>1.5&&d<7});if(near.length>5)l.splice(0,l.length,...near)} // a chase starts just outside the town that was picked
    if(!l.length)return ax?start(0,run):{ax:'x',k:0,t:140};l.sort((a,b)=>a[0]-b[0]);const h=l.filter(o=>o[0]<1),u=h.length>5?h:l,o=u[w_(run*5+way,u.length)];return{ax:ax?'z':'x',k:o[1],t:(o[2]+.33)*S}}
  // fuel stops stand south-east of a paved crossing
  const station=(i,j)=>{if(!stations){stations=new Uint8Array(nx*nz);for(let a=0;a<nz;a++)for(let b=0;b<nx;b++){const E=exit(a,b,0),D=exit(a,b,1),m=Math.max(E,D,exit(a,b,2),exit(a,b,3)),c=cross(a,b),t=M.towns.some(o=>w_(o.i,nz)===a&&w_(o.j,nx)===b);
      if(t||m>2&&(E||D)&&legs(a,b)>2&&HS(a,b,77)<.24&&gap(c.x+27,c.z+26)>34&&Math.abs(CX[a*nx+b])<130)stations[a*nx+b]=1}}return!!stations[id(i,j)]};
  const api={load,off,slope,yaw,cross,cls,segCls,segOf,exit,legs,name,at,nearest,ahead,heading,find,alt,gap,near,street,townAt,cellThing,start,station,wid,anyHi:k=>hiE.has(w_(k,nz))||hiS.has(w_(k,nx)),trap:(i,j)=>ORD[id(i,j)]<1e6,
    TB,TW,TH,get map(){return M},get meets(){return X},get real(){return!!M&&M.src==='osm'},creekPts:[],railPts:[],rowPts:[],lakePts:[]};
  return api})();
