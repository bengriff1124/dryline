// ----- sky -----
const sky=new T.Mesh(new T.SphereGeometry(900,40,24),mat(`varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`
varying vec3 vD;void main(){vec3 d=normalize(vD);float y=max(d.y,0.);
 vec3 c=mix(hz(d),uMid,smoothstep(0.,.3,y));c=mix(c,uTop,smoothstep(.15,.75,y));
 float s=max(dot(d,uSun),0.);c+=uGlow*(pow(s,7.)*.3+pow(s,900.)*1.2)*(1.-uNight);
 vec2 q=d.xz/(y+.09);
 float n=texture2D(uN,q*.045+uT*.0006).r*.62+texture2D(uN,q*.13-uT*.0009).g*.38;
 float n2=texture2D(uN,(q+uSun.xz*.35)*.045+uT*.0006).r*.62+texture2D(uN,(q+uSun.xz*.35)*.13-uT*.0009).g*.38;
 float cv=smoothstep(.46,.74,n)*smoothstep(.0,.12,y);
 c=mix(c,mix(uCd*1.25,mix(uCt,uGlow,.3),clamp((n-n2)*3.+.45,0.,1.)),cv*.62);
 // anvils spreading overhead, with mammatus on the underside
 for(int k=0;k<3;k++){vec4 w=uSt[k];vec2 p=uEye.xz+d.xz/max(d.y,.03)*1050.;vec2 e=p-w.xy-vec2(620.,-460.);float a=length(e)/2300.;
  float ed=texture2D(uN,p*.0003).r;float cov=(1.-smoothstep(.5,1.02,a+ed*.35))*w.z*smoothstep(.03,.16,y);
  float m=texture2D(uN,p*.0011).a;float m2=texture2D(uN,p*.0011+uSun.xz*.02).a;
  vec3 ac=mix(uCd*.8,uCt,clamp(.18+(m-m2)*1.6+.22*m,0.,1.)*mix(.75,.4,uNight));ac+=vec3(.6,.58,.9)*flash(vec3(p.x,500.,p.y))*.8;
  c=mix(c,ac,cov*.94);}
 if(uNight>.6){vec2 g=floor(q*46.);float st=step(.988,h1(g+3.))*(1.-cv)*smoothstep(.1,.4,y);c+=st*.35*smoothstep(.5,.0,length(fract(q*46.)-.5));}
 c+=vec3(.5,.5,.72)*uFl.w*.16;
 gl_FragColor=vec4(c,1.);}`,{side:T.BackSide,depthWrite:false,depthTest:false}));
sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky);
{const m=new T.Mesh(sky.geometry,sky.material);m.frustumCulled=false;Env.scene.add(m)}

