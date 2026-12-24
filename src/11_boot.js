
// ===== Boot: the menus wait for the first real picture, and a phone that cannot draw it gets a plainer way, then a plain answer =====
const Boot=(()=>{
  const B={fall:0,safe:false,err:'',n:0,bad:0,lost:0,gpu:''},root=document.documentElement;try{B.safe=localStorage.getItem('dryline.safe2')==='2'}catch(e){}
  if(!noGL&&!window.dryStop){try{const g=R.getContext(),x=g.getExtension('WEBGL_debug_renderer_info');B.gpu=x?String(g.getParameter(x.UNMASKED_RENDERER_WEBGL)):'';}catch(e){}
    R.debug.onShaderError=(g,p,vs,fs)=>{B.err=(g.getShaderInfoLog(fs)||g.getShaderInfoLog(vs)||g.getProgramInfoLog(p)||'shader').slice(0,160)};R.debug.checkShaderErrors=B.safe;
    // two ways a phone gives up: the picture is taken away while the page lives, or the whole page dies (then 'busy' is still set next time)
    const fell=()=>{B.fall++;try{localStorage.setItem('dryline.fall2',B.fall);if(B.fall>1)localStorage.setItem('dryline.safe2','2')}catch(e){}};
    try{B.fall=+localStorage.getItem('dryline.fall2')||0;if(localStorage.getItem('dryline.busy')==='1')fell();localStorage.setItem('dryline.busy','1');setTimeout(()=>localStorage.removeItem('dryline.busy'),25000);addEventListener('pagehide',()=>localStorage.removeItem('dryline.busy'))}catch(e){}
    $('view').addEventListener('webglcontextlost',()=>{fell();B.err='picture lost';const id=B.lost=Date.now();setTimeout(()=>{if(B.lost===id&&R.getContext().isContextLost())B.stop('Your phone dropped the 3D picture. Dryline will reopen with lighter graphics.')},3500)})}
  B.stop=t=>{let e=$('noPic');if(!e){e=document.createElement('div');e.id='noPic';e.innerHTML='<p></p><small></small><button class="go">Try again</button>';e.lastChild.addEventListener('click',()=>location.reload());document.body.append(e)}e.children[0].textContent=t;e.children[1].textContent=B.info()};
  B.info=()=>[B.gpu.replace(/^ANGLE \(|\)$/g,'').slice(0,70),window.Pace_i?.()||'',B.fall?'light mode '+B.fall:'',B.safe?'safe picture':'',B.err].filter(Boolean).join(', ');
  const plain=()=>{B.safe=true;try{localStorage.setItem('dryline.safe2','2')}catch(e){}R.debug.checkShaderErrors=true;Post.size()};
  const blank=()=>{const c=document.createElement('canvas');c.width=c.height=12;const x=c.getContext('2d');x.drawImage($('view'),0,0,12,12);const d=x.getImageData(0,0,12,12).data;let s=0;for(let i=0;i<d.length;i+=4)s+=d[i]+d[i+1]+d[i+2];return s<144*4};
  // draw one frame and be sure of it
  B.draw=f=>{try{f()}catch(e){B.err=String(e&&e.message||e).slice(0,160);console.error(e);if(++B.bad===3){if(!B.safe)plain();else B.stop('The 3D picture will not start here.')}else if(B.bad===8)B.stop('The 3D picture will not start here.');return}
    if(++B.n===2||B.n===5){if(blank()&&!R.getContext().isContextLost()){if(!B.safe){plain();B.n=0}else if(B.n===5)B.stop('The 3D picture stays dark here.')}else if(root.classList.contains('boot')){root.classList.remove('boot');title();if(typeof Family!=='undefined')Family.chip()}}};
  return B})();
