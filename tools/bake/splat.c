// Height-buffer splatting for the tiling ground textures. Everything wraps around the N x N tile.
#include <math.h>
#include <stdint.h>
static uint32_t s0;static float R(void){s0^=s0<<13;s0^=s0>>17;s0^=s0<<5;return (s0>>8)/16777216.f;}
static inline int W(int a,int N){a%=N;return a<0?a+N:a;}
// angular stones: convex polygons with bevelled edges and a slight tilt
void stones(float*H,float*L,float*U,int N,int n,float rmin,float rmax,float pw,float zs,float round_,uint32_t seed){
  s0=seed;for(int i=0;i<n;i++){float r=rmin+(rmax-rmin)*powf(R(),pw),cx=R()*N,cy=R()*N,z0=zs*R(),lum=R(),hue=R(),tx=(R()-.5f)*.5f,ty=(R()-.5f)*.5f;
    int k=5+(int)(R()*5);float nx[10],ny[10],nd[10],a0=R()*6.283f;for(int q=0;q<k;q++){float a=a0+(q+R()*.7f)*6.283f/k;nx[q]=cosf(a);ny[q]=sinf(a);nd[q]=.62f+.38f*R();}
    float asp=.65f+.35f*R(),ca=cosf(a0),sa=sinf(a0);int e=(int)(r*1.7f)+2;
    for(int y=-e;y<=e;y++)for(int x=-e;x<=e;x++){float fx=x-(cx-floorf(cx)),fy=y-(cy-floorf(cy));float px=(fx*ca+fy*sa)/r,py=(-fx*sa+fy*ca)/(r*asp);
      float d=0;for(int q=0;q<k;q++){float v=(px*nx[q]+py*ny[q])/nd[q];if(v>d)d=v;}float rr=sqrtf(px*px+py*py);d=d*(1-round_)+rr*round_;if(d>=1)continue;
      float h=(1-d)*2.6f;h=h>1?1:h;h=h*(2-h);float z=z0+r*(.55f*h+(px*tx+py*ty)*.7f);int j=W((int)floorf(cy)+y,N)*N+W((int)floorf(cx)+x,N);
      if(z>H[j]){H[j]=z;L[j]=lum;U[j]=hue;}}}}
// blades or straws: curved strokes that rise from the ground; flat>0 makes lying straw
void blades(float*H,float*L,float*U,int N,int n,float lmin,float lmax,float wd,float rise,float flat,float dir,float spread,uint32_t seed){
  s0=seed;for(int i=0;i<n;i++){float x=R()*N,y=R()*N,l=lmin+(lmax-lmin)*R(),a=dir+(R()-.5f)*spread,c=(R()-.5f)*(flat>0?.3f:1.8f)/l,lum=R(),hue=R(),z0=R()*rise*.5f,zt=rise*(.4f+.6f*R()),w=wd*(.7f+.6f*R());
    int st=(int)(l*1.6f);for(int q=0;q<st;q++){float t=(float)q/st;x+=cosf(a)*l/st;y+=sinf(a)*l/st;a+=c*l/st;float z=z0+(flat>0?zt*.3f:zt*sinf(t*2.2f));float ww=w*(flat>0?1:1-t*.85f);int e=(int)ww+1;
      for(int v=-e;v<=e;v++)for(int u=-e;u<=e;u++){float fx=floorf(x)+u+.5f-x,fy=floorf(y)+v+.5f-y;float dd=fabsf(-fx*sinf(a)+fy*cosf(a)),al=fabsf(fx*cosf(a)+fy*sinf(a));if(al>1||dd>ww*.5f+.35f)continue;
        float zz=z-dd*dd*.3f;int j=W((int)floorf(y)+v,N)*N+W((int)floorf(x)+u,N);if(zz>H[j]){H[j]=zz;L[j]=lum*.55f+.45f*(flat>0?.7f+.3f*R():.25f+t);U[j]=hue;}}}}}
