// ----- ground: fields, roads, paint, all drawn in the shader -----
const NG=150,gg=new T.BufferGeometry();{
  const p=[],ix=[],f=u=>Math.sign(u)*(Math.abs(u)*190+Math.pow(Math.abs(u),3.4)*6200);
  for(let a=0;a<=NG;a++)for(let b=0;b<=NG;b++)p.push(f(b/NG*2-1),0,f(a/NG*2-1));
  for(let a=0;a<NG;a++)for(let b=0;b<NG;b++){const q=a*(NG+1)+b;ix.push(q,q+NG+1,q+1,q+1,q+NG+1,q+NG+2)}
  gg.setAttribute('position',new T.Float32BufferAttribute(p,3));gg.setIndex(ix)}
const ground=new T.Mesh(gg,mat(`varying vec3 vW,vN2;void main(){vec3 p=position;p.xz+=uEye.xz;p.y=hgt(p.xz);float e=2.;
 vN2=normalize(vec3(hgt(p.xz-vec2(e,0.))-hgt(p.xz+vec2(e,0.)),2.*e,hgt(p.xz-vec2(0.,e))-hgt(p.xz+vec2(0.,e))));vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,`
varying vec3 vW,vN2;
vec3 road(vec3 c,float d,float t,float hi,float oth,float ohw,vec2 p,inout float rd){
 float a=abs(d),aa=fwidth(d)+.015,w=mix(6.5,8.5,hi);
 float n=texture2D(uN,p*.05).r,fn=texture2D(uN,p*.31).g;
 c=mix(uVerge*(.7+.5*n),c,smoothstep(w+4.,w+13.,a));
 c=mix(mix(vec3(.42,.38,.33),uDust*.8,.6)*(.8+.4*fn),c,smoothstep(w+.6,w+2.4,a));
 float on=1.-smoothstep(w-aa,w+aa,a);
 vec3 pv=vec3(.235,.24,.25)*(.82+.36*n)*(.92+.16*fn);pv*=1.-.16*exp(-pow((a-2.2)*1.3,2.))-.16*exp(-pow((a-5.6)*1.3,2.));
 float cr=smoothstep(ohw+1.,ohw+3.,oth);
 float y1=(1.-smoothstep(.0,aa,abs(a-.0)-.17))*step(fract(t/13.),.5)*.17/(.17+aa*.5);
 float w1=(1.-smoothstep(.0,aa,abs(a-(w-.7))-.15))*.15/(.15+aa*.5);
 pv=mix(pv,vec3(1.,.78,.12),y1*cr*.95);pv=mix(pv,vec3(.93),w1*cr*.9);
 vec3 gv=uDust*(.74+.4*n)*(.88+.24*fn);gv*=1.+.17*exp(-pow((a-2.6)*1.1,2.))-.2*exp(-pow(a*1.1,2.));
 rd=max(rd,on);return mix(c,mix(gv,pv,hi),on);}
void main(){vec2 p=vW.xz;vec3 e=vW-uEye;float D=length(e);float d1,d2,i,j;vec2 cc=cellOf(p,d1,d2,i,j);
 float id=cropId(cc,p);vec3 c=uCrop[0];c=id<.2?uCrop[0]:id<.4?uCrop[1]:id<.6?uCrop[2]:id<.8?uCrop[3]:uCrop[4];
 float nr=exp(-D*.011);float ax=step(.5,fract(id*7.));float r=mix(p.x,p.y,ax);
 float n=texture2D(uN,p*.0023).r,m=texture2D(uN,p*.019).g,f=texture2D(uN,p*.17).r;
 c*=.72+.5*n;c*=1.+(m-.5)*.34;c*=1.+(f-.5)*.5*nr;c*=1.+.2*sin(r*2.4)*nr;c*=1.+.07*sign(sin(r*.23))*exp(-D*.0016);
 float rd=0.;float hi1=isHi(i),hi2=isHi(j),w1=mix(6.5,8.5,hi1),w2=mix(6.5,8.5,hi2);
 if(hi1>hi2){c=road(c,d2,p.y,hi2,abs(d1),w1,p,rd);c=road(c,d1,p.x,hi1,abs(d2),w2,p,rd);}
 else{c=road(c,d1,p.x,hi1,abs(d2),w2,p,rd);c=road(c,d2,p.y,hi2,abs(d1),w1,p,rd);}
 vec3 col=c*lightAt(vW,normalize(vN2),sunShadow(vW));
 col=mix(col,col*.55+hz(reflect(normalize(e),vec3(0.,1.,0.)))*.3*pow(1.-max(-normalize(e).y,0.),3.),rd*uWet);
 col=aerial(col,e);gl_FragColor=vec4(col,1.);}`));
ground.frustumCulled=false;scene.add(ground);

// ----- crops: blades that wrap around the car and grow by field -----
const NB=6000,tg=new T.InstancedBufferGeometry();{
  const p=[];for(let i=0;i<8;i++){const a=i*2.4,r=.12+HS(i,1)*.62,x=Math.cos(a)*r,z=Math.sin(a)*r,c=Math.cos(a*1.7)*.085,s=Math.sin(a*1.7)*.085,h=.72+HS(i,2)*.4;p.push(x-c,0,z-s,x+c,0,z+s,x+(HS(i,3)-.5)*.5,h,z+(HS(i,4)-.5)*.5)}
  tg.setAttribute('position',new T.Float32BufferAttribute(p,3));
  const s=new Float32Array(NB*3);for(let i=0;i<NB*3;i++)s[i]=Math.random();tg.setAttribute('sd',new T.InstancedBufferAttribute(s,3));tg.instanceCount=NB}
const crops=new T.Mesh(tg,mat(`attribute vec3 sd;varying vec3 vC;varying float vF;varying vec3 vE,vN3,vP3;void main(){const float B=150.;
 vec2 o=uEye.xz+uCar.zw*48.;vec2 w=(floor(o/B-sd.xy+.5)+sd.xy)*B;float d1,d2,i,j;vec2 cc=cellOf(w,d1,d2,i,j);float id=cropId(cc,w);
 float hi=max(isHi(i),isHi(j));float nr=min(abs(d1)-mix(6.5,8.5,isHi(i)),abs(d2)-mix(6.5,8.5,isHi(j)));
 vec3 c;float t;if(id<.2){c=uCrop[0];t=1.05;}else if(id<.4){c=uCrop[1];t=.95;}else if(id<.6){c=uCrop[2];t=1.7;}else if(id<.8){c=uCrop[3];t=.22;}else{c=uCrop[4];t=.5;}
 if(nr<11.){c=uVerge;t=.5;}float ed=1.-smoothstep(.36,.5,max(abs(w.x-o.x),abs(w.y-o.y))/B);
 float k=step(2.6,nr)*ed*t*(.7+.6*sd.z);vec3 p=position;float a=sd.z*6.28;p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;p.xz*=min(k,1.)*(.8+.5*t);p.y*=k;
 p.x+=position.y*k*(.25*sin(uT*3.+w.x*.12+w.y*.07)+.18);p.xz+=w;p.y+=hgt(w);
 vE=p-uEye;vC=c*(.42+.62*position.y)*(.82+.32*sd.z);vN3=normalize(vec3(uSun.x*.6,1.,uSun.z*.6));vP3=p;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,`varying vec3 vC,vE,vN3,vP3;void main(){gl_FragColor=vec4(aerial(vC*lightAt(vP3,vN3,sunShadow(vP3)),vE),1.);}`,{side:T.DoubleSide}));
crops.frustumCulled=false;scene.add(crops);

