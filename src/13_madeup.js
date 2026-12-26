// ===== The invented maps, one for each place =====
// The places, numbers and names here are made up. They only borrow the habits of real plains country: section roads with gaps and jogs,
// a few numbered highways that bend around the land, creeks, a railway, small towns. A map made from OpenStreetMap replaces the one of its day.
// All points are [column, row] in sections; a map must join up with itself at 32.
const MadeUp=(()=>{
  const N=32,PLANT=['Antelope','Bluestem','Cedar','Dove','Elm','Foxtail','Grouse','Hackberry','Indigo','Juniper','Kestrel','Lark','Meadow','Nighthawk','Osage','Plum','Quail','Rye','Sumac','Thistle','Upland','Vine','Wheat','Yarrow','Zinnia','Ash','Badger','Coyote','Dogwood','Eagle','Finch','Goose'];
  const nth=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
  // roads: [line, class, name, number, shield, bends [[crossing, metres off the line],...], from, to]
  const SPEC=[
   {name:'Smoky Hills, Kansas',miss:.3,dirt:.14,ends:4,jog:[[10,26,38]],ew:i=>PLANT[i]+' Road',ns:j=>`${100+j*10}th Road`,woods:.16,
    e:[[6,4,'Highway 28','28','us',[[0,0],[4,0],[6,80],[11,80],[13,-40],[15,-40],[18,60],[21,60],[24,0]]],[18,4,'Highway 94','94','st',[[0,0],[9,0],[11,-95],[16,-95],[19,45],[25,45],[28,0]]],[15,3,0,0,0,[[0,0],[4,40],[9,40],[13,0],[23,0],[27,-30]]],[26,3],[12,3,0,0,0,[[0,0],[5,-50],[10,-50],[14,20],[22,20],[27,0]]]],
    s:[[8,4,'Highway 61','61','st',[[0,0],[4,0],[8,-75],[13,-75],[16,0],[20,0],[23,60],[28,60]]],[21,4,'Highway 117','117','st',[[0,0],[3,60],[8,60],[12,0],[17,0],[20,-85],[27,-85]]],[14,3,0,0,0,[[0,0],[8,45],[14,45],[18,-20],[28,-20]]],[29,3],[3,3]],
    creeks:[['Little Heron Creek',4.6,[[0,9.45],[4.5,8.4],[9.4,10.4],[14.5,8.5],[20,10.55],[27,8.6],[32,9.45]]],['Coldwater Draw',3.2,[[5.5,0],[3.6,5],[5.4,11.5],[3.5,19],[6.4,25],[5.5,32]]],['Turkey Track Creek',3.8,[[24.5,0],[22.5,7.5],[25.4,13],[23.6,21],[26.4,27],[24.5,32]]]],
    lakes:[['Cutbank Lake',17.5,22.6,300,180],['Miller’s Pond',10.45,13.55,70,48],['Heron Pond',19.6,3.45,60,75]],
    rail:[['Smoky Valley Railroad',[[0,18.63],[10.5,18.63],[16.5,15.63],[24.5,15.63],[30.5,18.63],[32,18.63]]]],towns:[['Plover Bend',412,18,8],['Sorrel City',1180,15,21]]},
   {name:'Caprock, Texas Panhandle',miss:.24,dirt:.1,ends:3,jog:[[7,20,-34]],ew:i=>`County Road ${201+i}`,ns:j=>`County Road ${'ABCDEFGHJKLMNPQRSTUVWXYZ'[j%24]}${j>23?j-22:''}`,woods:0,
    e:[[9,4,'Highway 73','73','us',[[0,0],[6,0],[10,0],[12,60],[17,60],[20,-60],[26,-60],[29,0]]],[23,4,'Highway 256','256','st',[[0,0],[5,-90],[11,-90],[14,0],[19,0],[22,80],[28,80]]],[16,3,'Farm Road 1140',0,0,[[0,0],[12,0],[15,35],[20,35],[24,0]]],[3,3,'Farm Road 88'],[28,3,'Farm Road 912']],
    s:[[7,4,'Highway 207','40','st',[[0,0],[7,0],[12,0],[15,90],[20,90],[23,0]]],[19,4,'Highway 73 Spur','19','st',[[0,0],[4,-70],[9,-70],[14,20],[20,20],[24,0]]],[26,4,'Highway 88','88','us',[[0,0],[12,0],[15,-90],[20,-90],[23,40],[28,40]]],[12,3],[1,3]],
    creeks:[['Red Mare Creek',5.5,[[28.5,0],[30.4,6],[28.6,12],[30.5,18],[28.4,25],[28.5,32]]],['Tin Cup Draw',3,[[0,20.5],[5.5,19.5],[10.5,21.4],[16.5,19.6],[23.5,20.5],[32,20.5]]]],
    lakes:[['Mirage Playa',3.5,12.5,120,105],['Round Playa',14.5,5.5,95,90],['Killdeer Playa',22.45,13.5,130,95],['Salt Playa',10.5,26.5,80,90],['Two Crane Playa',16.55,29.5,110,70]],
    rail:[['Caprock and Plains',[[0,9.64],[12,9.64],[18,12.64],[26,12.64],[32,9.64]]]],towns:[['Dry Tallow',655,9,7],['Mesa Junction',240,23,19]]},
   {name:'Sandhills, Nebraska',miss:.46,dirt:.24,ends:5,jog:[[12,24,42]],ew:i=>`${861+i} Road`,ns:j=>`${470+j} Avenue`,woods:.12,
    e:[[11,4,'Highway 24','24','us',[[0,0],[3,100],[7,100],[10,-40],[13,-40],[15,0],[19,0],[22,-110],[27,-110],[30,0]]],[25,4,'Highway 7','7','st',[[0,0],[4,0],[7,-120],[11,-120],[14,60],[17,60],[20,-80],[25,-80],[28,0]]],[18,3,0,0,0,[[0,0],[5,70],[9,70],[12,-60],[17,-60],[21,50],[26,50],[29,0]]],[4,3,0,0,0,[[0,0],[6,-60],[12,-60],[16,50],[24,50],[28,0]]]],
    s:[[15,4,'Highway 183','83','us',[[0,0],[4,90],[8,90],[11,0],[13,0],[16,-100],[21,-100],[24,40],[28,40]]],[4,4,'Highway 11','11','st',[[0,0],[5,-80],[10,-80],[14,50],[19,50],[23,0],[27,0]]],[24,3,0,0,0,[[0,0],[7,70],[12,70],[16,-60],[22,-60],[27,0]]],[29,3],[10,3,0,0,0,[[0,0],[6,60],[13,60],[18,-50],[25,-50]]]],
    creeks:[['Sand Reed River',7,[[0,14.5],[5.5,13.4],[11.5,15.5],[17.5,13.5],[24.5,15.4],[32,14.5]]],['Goose Wing Creek',3.4,[[19.5,0],[21.5,6],[18.6,12],[20.5,21],[18.5,27],[19.5,32]]]],
    lakes:[['Swan Lake',7.5,7.45,170,330],['Long Marsh',12.5,21.5,360,110],['Pelican Lake',26.5,20.55,150,300],['Willow Lake',21.45,28.5,120,100],['Hidden Lake',28.45,8.5,100,130],['Twin Lakes',2.5,28.5,90,70],['Twin Lakes',2.9,28.75,50,60]],
    rail:[['Sandhills Line',[[0,11.66],[4,11.66],[7,11.66],[13,11.66],[20,11.66],[32,11.66]]]],towns:[['Old Cranefield',188,11,15],['Marsh Hollow',96,25,4]]},
   {name:'Cross Timbers, Oklahoma',miss:.36,dirt:.2,ends:6,jog:[[5,14,34],[20,29,-40]],ew:i=>`E${710+i*10} Road`,ns:j=>`N${3440+j*10} Road`,woods:.36,
    e:[[13,4,'Highway 66 Loop','266','us',[[0,0],[5,-60],[9,-60],[12,0],[16,0],[19,110],[24,110],[28,0]]],[24,4,'Highway 18','18','st',[[0,0],[4,95],[8,95],[12,-70],[17,-70],[20,0],[24,0],[28,60]]],[6,3,0,0,0,[[0,0],[6,60],[12,60],[17,-50],[26,-50]]],[19,3,0,0,0,[[0,0],[8,-45],[15,-45],[20,40],[27,40]]]],
    s:[[13,4,'Highway 99','99','st',[[0,0],[5,-100],[9,-100],[12,0],[16,0],[19,85],[25,85],[29,0]]],[22,4,'Highway 33','33','st',[[0,0],[4,70],[10,70],[14,-90],[19,-90],[23,0],[26,0]]],[5,3,0,0,0,[[0,0],[7,60],[14,60],[20,-60],[27,-60]]],[28,3,0,0,0,[[0,0],[10,-50],[18,-50],[24,0]]]],
    creeks:[['Blackjack Creek',4.8,[[0,16.5],[5.5,17.5],[10.5,15.5],[16.6,17.4],[22.5,15.5],[27.5,17.4],[32,16.5]]],['Possum Hollow',3,[[8.5,0],[10.5,6],[7.6,11],[9.5,20],[7.5,27],[8.5,32]]],['Salt Fork',5.6,[[25.5,0],[23.6,8],[26.5,14],[24.5,22],[26.6,28],[25.5,32]]]],
    lakes:[['Lake Catalpa',18.55,8.5,320,150],['Bois d’Arc Pond',15.5,21.5,80,60],['Stave Mill Pond',2.5,9.45,70,90],['Hopper Pond',30.45,26.5,60,60]],
    rail:[['Timber Belt Railway',[[0,13.65],[17,13.65],[23,10.65],[27,10.65],[32,13.15],[33,13.65]]]],towns:[['Blackjack Mills',905,13,13],['Redbud Crossing',310,24,22]]},
   {name:'High Plains, Colorado',miss:.4,dirt:.26,ends:5,jog:[[9,21,36]],ew:i=>`County Road ${i+2}`,ns:j=>`County Road ${'ABCDEFGHJKLMNPQRSTUVWXYZ'[j%24]}${j>23?j-22:''}`,woods:0,
    e:[[8,4,'Highway 34','34','us',[[0,0],[5,0],[8,70],[13,70],[17,-50],[22,-50],[26,0]]],[22,4,'Highway 86','86','st',[[0,0],[6,-80],[11,-80],[15,0],[21,0],[24,60],[28,60]]],[15,3,0,0,0,[[0,0],[7,40],[12,40],[18,-40],[26,-40]]],[28,3]],
    s:[[10,4,'Highway 59','59','st',[[0,0],[5,0],[9,-80],[14,-80],[18,40],[25,40]]],[24,4,'Highway 385','385','us',[[0,0],[4,60],[11,60],[15,0],[19,0],[23,-70],[28,-70]]],[17,3],[3,3,0,0,0,[[0,0],[8,50],[15,50],[22,-30],[28,-30]]]],
    creeks:[['Dry Magpie Creek',4.4,[[0,12.4],[5.5,11.4],[10.6,13.4],[16.5,11.5],[22.5,13.5],[27.5,11.6],[32,12.4]]],['Rattle Gulch',3,[[19.5,0],[21.4,7],[19.6,14],[21.5,20],[19.4,26],[19.5,32]]]],
    lakes:[['Antelope Pond',6.5,25.5,85,60],['Stone Corral Lake',28.5,17.5,150,110]],
    rail:[['High Plains Short Line',[[0,8.64],[12,8.64],[18,5.64],[26,5.64],[32,8.64]]]],towns:[['Windy Gate',214,8,10],['Buckhorn Flats',96,22,24]]},
   {name:'Corn Belt, Iowa',miss:.16,dirt:.06,ends:2,jog:[[5,16,30]],ew:i=>`${180+i*10}th Street`,ns:j=>PLANT[j]+' Avenue',woods:.08,
    e:[[7,4,'Highway 44','44','st',[[0,0],[5,0],[9,60],[14,60],[18,0],[24,0],[28,-50]]],[19,4,'Highway 96','96','us',[[0,0],[4,-60],[10,-60],[14,40],[20,40],[24,0]]],[13,3,0,0,0,[[0,0],[8,35],[16,35],[23,-30],[28,-30]]],[26,3]],
    s:[[12,4,'Highway 25','25','st',[[0,0],[4,50],[9,50],[13,0],[18,0],[22,-70],[27,-70]]],[25,4,'Highway 169','169','us',[[0,0],[6,-60],[12,-60],[16,50],[23,50],[28,0]]],[5,3],[19,3,0,0,0,[[0,0],[7,-40],[14,-40],[21,40],[27,40]]]],
    creeks:[['Little Otter River',6.2,[[8.5,0],[10.4,6],[8.6,11],[10.5,17],[8.5,24],[10.4,28],[8.5,32]]],['Walnut Run',3.6,[[0,22.5],[6.5,23.5],[13.5,21.5],[20.5,23.5],[27.5,21.6],[32,22.5]]],['Plum Branch',3,[[21.5,0],[23.4,8],[21.6,15],[23.5,23],[21.5,32]]]],
    lakes:[['Tall Corn Lake',16.5,10.5,190,120],['Hatchery Pond',28.5,4.5,70,55],['Mill Pond',2.5,15.5,75,55]],
    rail:[['Corn Belt Central',[[0,7.64],[10,7.64],[16,4.64],[23,4.64],[29,7.64],[32,7.64]]]],towns:[['Maple Junction',1460,7,12],['Elm Prairie',520,19,25]]},
   {name:'Glacial Lakes, South Dakota',miss:.34,dirt:.18,ends:5,jog:[[14,27,-38]],ew:i=>nth(150+i)+' Street',ns:j=>nth(430+j)+' Avenue',woods:.06,
    e:[[10,4,'Highway 12','12','us',[[0,0],[5,70],[9,70],[13,-40],[18,-40],[22,0]]],[23,4,'Highway 28','28','st',[[0,0],[4,0],[8,80],[13,80],[17,0],[22,-60],[27,-60]]],[16,3,0,0,0,[[0,0],[6,-45],[13,-45],[19,45],[26,45]]],[4,3]],
    s:[[9,4,'Highway 25','25','st',[[0,0],[4,60],[8,60],[12,0],[17,-80],[22,-80],[27,0]]],[21,4,'Highway 81','81','us',[[0,0],[5,-60],[12,-60],[16,0],[20,70],[26,70]]],[15,3],[28,3,0,0,0,[[0,0],[9,45],[17,45],[23,-35],[28,-35]]]],
    creeks:[['Prairie Dog Creek',4.6,[[0,19.5],[6.5,20.5],[12.5,18.5],[18.5,20.5],[25.5,18.5],[32,19.5]]],['Skunk Hollow Creek',3.2,[[24.5,0],[26.4,7],[24.6,14],[26.5,22],[24.5,32]]]],
    lakes:[['Loon Lake',5.5,6.5,230,170],['Clear Heron Lake',12.5,13.5,190,260],['Medicine Bow Slough',18.5,7.5,140,110],['Long Lake',30.5,12.5,120,280],['Goose Egg Lake',4.5,26.5,170,130],['Cattail Slough',17.5,26.5,210,120],['Two Loon Pond',23.5,29.5,80,70],['Kettle Pond',11.5,2.5,75,75]],
    rail:[['Dakota Lakes Line',[[0,10.63],[8,10.63],[14,10.63],[22,10.63],[32,10.63]]]],towns:[['Kettle Lake',830,10,9],['Sunny Slough',178,23,21]]},
   {name:'Grand Prairie, Illinois',miss:.12,dirt:.04,ends:2,jog:[[11,22,28]],ew:i=>`${1000+i*100} North Road`,ns:j=>`${500+j*100} East Road`,woods:.07,
    e:[[9,4,'Highway 136','136','us',[[0,0],[7,0],[11,-50],[17,-50],[21,40],[27,40]]],[22,4,'Highway 9','9','st',[[0,0],[5,55],[11,55],[16,0],[22,0],[26,-45]]],[15,3],[29,3,0,0,0,[[0,0],[9,-30],[18,-30],[25,30]]]],
    s:[[11,4,'Highway 47','47','st',[[0,0],[6,-50],[12,-50],[17,0],[23,0],[27,50]]],[23,4,'Highway 45','45','us',[[0,0],[5,40],[13,40],[18,-60],[25,-60]]],[4,3],[17,3,0,0,0,[[0,0],[8,30],[15,30],[22,-30],[28,-30]]]],
    creeks:[['Big Panther Creek',5,[[0,12.5],[6.5,11.5],[13.5,13.5],[20.5,11.5],[27.5,13.5],[32,12.5]]],['Drummer Ditch',3,[[7.5,0],[7.5,8],[8.5,16],[7.5,24],[7.5,32]]]],
    lakes:[['Prairie Rose Lake',19.5,18.5,220,130],['Tile Pond',14.5,6.5,60,50],['Borrow Pit Pond',26.5,25.5,75,50]],
    rail:[['Grand Prairie Railroad',[[0,22.64],[9,22.64],[15,19.64],[24,19.64],[30,22.64],[32,22.64]]]],towns:[['Black Soil City',1840,9,11],['Tuscarora Grove',640,22,23]]}];

  const w_=(a,n)=>((a%n)+n)%n;
  // a closed curve through control points, with small meanders
  function creek(pts,seed){const P=pts.map(p=>[p[0]*S,p[1]*S]),n=P.length-1,D=[P[n][0]-P[0][0],P[n][1]-P[0][1]],g=k=>{const f=Math.floor(k/n),q=P[k-f*n];return[q[0]+D[0]*f,q[1]+D[1]*f]},out=[];let L=0,total=0;
    const raw=[];for(let k=0;k<n;k++){const a=g(k-1),b=g(k),c=g(k+1),d=g(k+2),m=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/22);for(let q=0;q<m;q++){const t=q/m,f=i=>.5*(2*b[i]+(c[i]-a[i])*t+(2*a[i]-5*b[i]+4*c[i]-d[i])*t*t+(3*b[i]-a[i]-3*c[i]+d[i])*t*t*t);raw.push([f(0),f(1)])}}
    raw.push([raw[0][0]+D[0],raw[0][1]+D[1]]);for(let q=1;q<raw.length;q++)total+=Math.hypot(raw[q][0]-raw[q-1][0],raw[q][1]-raw[q-1][1]);const T2=Math.PI*2/total,k1=Math.round(total/310),k2=Math.round(total/137),k3=Math.round(total/1370);
    raw.forEach((p,q)=>{const a=raw[Math.max(0,q-1)],b=raw[Math.min(raw.length-1,q+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;if(q)L+=Math.hypot(p[0]-a[0],p[1]-a[1]);const o=34*(.45+.55*Math.sin(L*T2*k3+seed))*Math.sin(L*T2*k1+seed*2.1+1.3*Math.sin(L*T2*k3*2))+11*Math.sin(L*T2*k2+seed*5)*Math.cos(L*T2*k3+seed*3);out.push(p[0]-(b[1]-a[1])/l*o,p[1]+(b[0]-a[0])/l*o)});out[out.length-2]=out[0]+D[0];out[out.length-1]=out[1]+D[1];return out}
  function lake([n,x,z,a,b],seed){const p=[];for(let k=0;k<44;k++){const g=k/44*6.2832,r=1+.16*Math.sin(g*2+seed)+.1*Math.sin(g*3+seed*2.3)+.05*Math.sin(g*7+seed*4);p.push(x*S+Math.cos(g)*a*r,z*S+Math.sin(g)*b*r)}return{n,p}}
  function rail(pts){let P=pts.map(p=>[p[0]*S,p[1]*S]);for(let k=0;k<4;k++){const o=[P[0]];for(let q=1;q<P.length-1;q++){const cut=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),t=Math.min(k?.25:260/l,.5);return[mix(a[0],b[0],t),mix(a[1],b[1],t)]};o.push(cut(P[q],P[q-1]),cut(P[q],P[q+1]))}o.push(P[P.length-1]);P=o}
    const out=[];P.forEach((p,q)=>{if(q){const a=P[q-1],m=Math.max(1,Math.ceil(Math.hypot(p[0]-a[0],p[1]-a[1])/60));for(let i=1;i<=m;i++)out.push(mix(a[0],p[0],i/m),mix(a[1],p[1],i/m))}else out.push(p[0],p[1])});return out}
  function build(day){
    const D=SPEC[day],n=N*N,at=(i,j)=>w_(i,N)*N+w_(j,N),E=[],Z=[],oz=new Array(n).fill(0),ox=new Array(n).fill(0),mz=new Array(n).fill(0),mx=new Array(n).fill(0),we={},ws={},ne=new Array(n).fill(0),ns=new Array(n).fill(0),names=[null],h=(a,b,c)=>HS(a,b,c+day*977+400);
    for(let i=0;i<N;i++){E.push(new Array(N).fill(2));Z.push(new Array(N).fill(2))}
    const nm=(t,r,k)=>{names.push(r?{t,r,k}:{t});return names.length-1};
    // plain section roads: gravel, some dirt, with the hand-laid lines a few metres off true
    for(let k=0;k<N;k++){const a=nm(D.ew(k)),b=nm(D.ns(k));for(let q=0;q<N;q++){if(h(k,q>>2,1)<D.dirt)E[k][q]=1;if(h(k,q>>2,2)<D.dirt)Z[q][k]=1;ne[k*N+q]=a;ns[q*N+k]=b;oz[k*N+q]=(h(k,q,3)-.5)*5;ox[q*N+k]=(h(k,q,4)-.5)*5}}
    // correction lines: between two rows the north-south roads stand to one side, as where two surveys met
    for(const[a,b,J]of D.jog)for(let j=0;j<N;j++)if(h(j,a,5)<.75){for(let i=a;i<b;i++)ox[i*N+j]+=J;ws[(a-1)*N+j]=ws[(b-1)*N+j]=.62}
    for(let k=0;k<10;k++){const i=h(k,1,6)*N|0,a=h(k,2,6)*N|0,l=5+h(k,3,6)*9|0,J=h(k,4,6)<.5?-36:36;for(let q=0;q<l;q++)oz[at(i,a+q)]+=J;we[at(i,a-1)]=we[at(i,a+l-1)]=.62}
    // the numbered roads bend smoothly from point to point
    const fixed=new Set();
    for(const[ew,list]of[[1,D.e],[0,D.s]])for(const[k,c,t,r,sh,b=[[0,0]]]of list){const no=t?nm(t,r,sh):0,B=[...b,[b[0][0]+N,b[0][1]]];
      for(let q=0;q<N;q++){let g=0;while(g<B.length-2&&q>=B[g+1][0])g++;const[a0,o0]=B[g],[a1,o1]=B[g+1],u=(q-a0)/(a1-a0),o=mix(o0,o1,u*u*(3-2*u)),m=(o1-o0)*6*u*(1-u)/((a1-a0)*S);
        if(ew){E[k][q]=c;oz[k*N+q]=o;mz[k*N+q]=m;delete we[k*N+q];if(no)ne[k*N+q]=no;fixed.add('e'+(k*N+q))}else{Z[q][k]=c;ox[q*N+k]=o;mx[q*N+k]=m;delete ws[q*N+k];if(no)ns[q*N+k]=no;fixed.add('s'+(q*N+k))}}}
    const keep=new Set(),M={name:D.name,src:'made',nx:N,nz:N,oz,ox,mz,mx,we,ws,names,ne,ns,
      lakes:D.lakes.map((o,q)=>lake(o,q*1.7+day)),rail:D.rail.map(([n_,p])=>({n:n_,p:rail(p)})),towns:D.towns.map(([n_,pop,i,j])=>({n:n_,pop,i,j})),woods:[],creeks:D.creeks.map(([n_,w,p],q)=>({n:n_,w,p:creek(p,q+day*3+1)}))};
    for(const t of D.towns){const[,,i,j]=t;for(const s of['e'+at(i,j),'s'+at(i,j),'e'+at(i+1,j),'s'+at(i,j+1)])keep.add(s)}
    const get=(a,q)=>a==='e'?E[q/N|0][q%N]:Z[q/N|0][q%N],set=(a,q,v)=>{if(a==='e')E[q/N|0][q%N]=v;else Z[q/N|0][q%N]=v},ends=(a,q)=>{const i=q/N|0,j=q%N;return[at(i,j),a==='e'?at(i,j+1):at(i+1,j)]},
      deg=q=>{const i=q/N|0,j=q%N;return(E[i][j]?1:0)+(E[i][w_(j-1,N)]?1:0)+(Z[i][j]?1:0)+(Z[w_(i-1,N)][j]?1:0)};
    // no road through a lake
    for(const L of M.lakes){const p=L.p,m=p.length/2,inn=(x,z)=>{let f=false;for(let q=0,k=m-1;q<m;k=q++)if(p[q*2+1]>z!==p[k*2+1]>z&&x<(p[k*2]-p[q*2])*(z-p[q*2+1])/(p[k*2+1]-p[q*2+1])+p[q*2])f=!f;return f};let a=1e9,b=-1e9,c=1e9,d=-1e9;for(let q=0;q<m;q++){a=Math.min(a,p[q*2]);b=Math.max(b,p[q*2]);c=Math.min(c,p[q*2+1]);d=Math.max(d,p[q*2+1])}
      for(let i=Math.floor(c/S)-1;i<=d/S+1;i++)for(let j=Math.floor(a/S)-1;j<=b/S+1;j++)for(let u=0;u<=1;u+=.1){const q=at(i,j);if(inn((j+u)*S,i*S+oz[q])||inn((j+u)*S,i*S+oz[q]+14)||inn((j+u)*S,i*S+oz[q]-14))set('e',q,0);if(inn(j*S+ox[q],(i+u)*S)||inn(j*S+ox[q]+14,(i+u)*S)||inn(j*S+ox[q]-14,(i+u)*S))set('s',q,0)}}
    // leave out runs of section road, so that the roads across them go straight on; corners only now and then, and never a dead end
    const straight=(q,a)=>{const i=q/N|0,j=q%N;return a==='e'?Z[i][j]&&Z[w_(i-1,N)][j]:E[i][j]&&E[i][w_(j-1,N)]},cut=[],want=D.miss*n*2;
    for(let k=0;k<4000&&cut.length<want;k++){const a=h(k,1,7)<.5?'e':'s',L=h(k,2,7)*N|0,q0=h(k,3,7)*N|0,len=2+h(k,4,7)*7|0,bend=h(k,5,7)<.12;
      for(let u=0;u<len;u++){const q=a==='e'?at(L,q0+u):at(q0+u,L);if(fixed.has(a+q)||keep.has(a+q)||!get(a,q))break;const c=get(a,q),[x,y]=ends(a,q),fit=v=>deg(v)>3||deg(v)>2&&(bend||straight(v,a));if(!fit(x)||!fit(y))break;cut.push([a,q,c]);set(a,q,0)}}
    // a few lanes that stop at a gate
    let left=D.ends;for(let k=0;k<400&&left;k++){const q=h(k,9,8)*n|0,i=q/N|0,j=q%N,S4=[['e',q],['s',q],['e',at(i,j-1)],['s',at(i-1,j)]].filter(o=>get(...o));if(S4.some(o=>fixed.has(o[0]+o[1])||keep.has(o[0]+o[1]))||S4.length<2)continue;const st=S4[k%S4.length],go=S4.filter(o=>o!==st);if(go.some(o=>{const e=ends(...o);return deg(e[0]===q?e[1]:e[0])<3}))continue;for(const o of go)set(...o,0);set(...st,1);left--}
    // join up anything that was cut off
    const par=[...Array(n).keys()],root=q=>{while(par[q]!==q)q=par[q]=par[par[q]];return q};for(let q=0;q<n;q++)for(const a of['e','s'])if(get(a,q)){const[x,y]=ends(a,q);par[root(x)]=root(y)}for(const[a,q,c]of cut){const[x,y]=ends(a,q);if(root(x)!==root(y)&&deg(x)&&deg(y)){set(a,q,c);par[root(x)]=root(y)}}
    // creeks keep clear of the crossings
    for(const c of M.creeks)for(let q=0;q<c.p.length;q+=2){const x=c.p[q],z=c.p[q+1],i=Math.round(z/S),j=Math.round(x/S);for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){const g=at(a,b);if(!deg(g))continue;const X=b*S+ox[g],Z_=a*S+oz[g],dx=c.p[q]-X,dz=c.p[q+1]-Z_,d=Math.hypot(dx,dz)||1;if(d<95){const f=mix(62,95,d/95);c.p[q]=X+dx/d*f;c.p[q+1]=Z_+dz/d*f}}}
    M.e=E.map(r=>r.join(''));M.s=Z.map(r=>r.join(''));for(let q=0;q<n;q++)if(h(q,3,9)*.5+h((q/N|0)>>1,(q%N)>>1,10)*.5<D.woods)M.woods.push([q/N|0,q%N]);return M}
  const done=[];return{map:d=>done[d]||(done[d]=build(d))}})();
