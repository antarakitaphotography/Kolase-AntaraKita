/* UI */
function ui(){
  $('selname').textContent=sel+1;$('zoom').value=cells[sel].zoom;{const g=cells[sel].g||{};['dx','dy','dw','dh','dr'].forEach(k=>$('g'+k).value=g[k]||0)}
  {const f=cells[sel].fl||{bw:0,br:1,ct:1};$('flbw').value=f.bw;$('flbr').value=f.br;$('flct').value=f.ct}
  if($('fcell')){$('fcell').checked=!!frOn(sel);$('fcell').disabled=!!S.fall}
  $('cnt').textContent=cells[sel].imgs.length+' item di kotak ini (foto atau video)';cui();
}
function setSize(w,h){S.bw=w;S.bh=h;fit()}
function fit(){cv.width=S.bw*(S.pano>1?S.pano:1);cv.height=S.bh;resUI()}
$('size').onchange=e=>{
  const v=e.target.value;$('cust').hidden=v!='c';
  if(v!='c'){const[a,b]=v.split('x');setSize(+a,+b)}
};
['cw','ch'].forEach(k=>$(k).oninput=()=>{const a=+$('cw').value,b=+$('ch').value;if(a>=200&&b>=200&&a<=4000&&b<=4000)setSize(a,b)});
const FG={'Serif klasik':['Bodoni Moda','EB Garamond','Cormorant Garamond','Cormorant','Playfair Display','Playfair Display SC','Libre Baskerville','Libre Caslon Text','Lora','Prata','Marcellus','DM Serif Display','Cinzel','Fraunces','Instrument Serif','Italiana','Cinzel Decorative','Yeseva One','Gilda Display','Newsreader'],'Display dan poster':['Bebas Neue','Anton','Oswald','Archivo Black','Unbounded','Abril Fatface'],'Mesin tik dan tebal':['Special Elite','Courier Prime','Space Mono','Alfa Slab One'],'Tulisan tangan':['Caveat','Homemade Apple','Dancing Script','Great Vibes','Allura','Pinyon Script','Parisienne','Sacramento','Alex Brush','Mrs Saint Delafield','Italianno','Satisfy','Luxurious Script','Ephesis','WindSong','MonteCarlo','Imperial Script','Moon Dance','Style Script','Meow Script'],'Sans modern':['Jost','Poppins','Montserrat','Raleway','Lato','Josefin Sans','Syne','Space Grotesk','Plus Jakarta Sans','Outfit','Sora','Manrope']};
const FONTS=Object.values(FG).flat();
const fopt=f=>'<option style="font-family:\''+f+'\',serif">'+f+'</option>';
['font','bfont','qfont'].forEach(id=>{
  $(id).innerHTML=Object.entries(FG).map(([g,a])=>'<optgroup label="'+g+'">'+a.map(fopt).join('')+'</optgroup>').join('');
  $(id).addEventListener('change',e=>document.fonts.load('40px "'+e.target.value+'"'));
});
['title','sub','foot','font','trans','shape','bstyle','quote','wl','wr','quote2','bfont','qfont','wmp'].forEach(k=>{const e=$(k);e.value=S[k];e.oninput=()=>S[k]=e.value});
['ts','hold','tdur','stag','fw','dim','fz','dur','vol','ls','wms','wmo','grain'].forEach(k=>{const e=$(k);e.value=S[k];e.oninput=()=>S[k]=+e.value});
['bg','txt','ac','fc'].forEach(k=>{const e=$(k);e.value=S[k];e.oninput=()=>S[k]=e.value});
$('fall').onchange=e=>{S.fall=e.target.checked;ui()};
if($('fcell'))$('fcell').onchange=e=>{const c=cells[sel];if(!c)return;c.fr=e.target.checked?1:0;ui()};
$('zoom').oninput=e=>cells[sel].zoom=+e.target.value;

function thumb(k){
  const v=LAY[k],P=v[2]||{},pn=P.pano>1?P.pano:0,W=(pn||1)*96,H=120,c=document.createElement('canvas');
  c.width=W;c.height=H;const x=c.getContext('2d'),sp=S.pano;S.pano=pn;
  let L;const bt=window.__bebasThumb;window.__bebasThumb=1;try{L=v[1](W,H)}catch(e){L={c:[],t:[]}}finally{window.__bebasThumb=bt}S.pano=sp;
  const bg=P.bg||S.bg,tc=P.txt||'#e9e5d8',shp=P.shape||S.shape,fcol=P.fc||S.fc,fwv=P.fw!=null?P.fw:S.fw,bst=P.bstyle||S.bstyle;
  const PAL=['#8b9b8d','#bba88e','#7f8ba3','#c7b8a8','#9aa89c','#ab949c','#a3b0b8','#c2a99a','#8e9a86'];
  x.fillStyle=bg;x.fillRect(0,0,W,H);
  (L.d||[]).forEach(([dx,dy,dw,dh,col,kd,ag])=>{x.save();if(kd=='rot'){x.translate(dx+dw/2,dy+dh/2);x.rotate((ag||0)*Math.PI/180);x.translate(-dx-dw/2,-dy-dh/2)}if(kd=='gr'||kd=='grt'){const g=x.createLinearGradient(0,dy,0,dy+dh),z='rgba(0,0,0,0)';g.addColorStop(0,kd=='gr'?z:col);g.addColorStop(1,kd=='gr'?col:z);x.fillStyle=g}else x.fillStyle=col=='bg'?bg:col=='txt'?tc:col;x.fillRect(dx,dy,dw,dh);x.restore()});
  const rnd=shp=='oval'||shp=='circle'||shp=='heart';
  const ell=(r,d)=>{x.beginPath();x.ellipse(r.x+r.w/2,r.y+r.h/2,r.w/2+d,r.h/2+d,0,0,7)};
  (L.c||[]).forEach((r,i)=>{x.save();if(r.rot){const cx_=r.x+r.w/2,cy_=r.y+r.h/2;x.translate(cx_,cy_);x.rotate(r.rot*Math.PI/180);x.translate(-cx_,-cy_)}
    const th=fwv*r.w;
    if(r.f&&bst!='none'){x.fillStyle=fcol;if(rnd){ell(r,th);x.fill()}else x.fillRect(r.x-th,r.y-th,r.w+2*th,r.h+2*th)}
    x.save();
    if(r.f&&rnd){ell(r,0)}else{x.beginPath();x.rect(r.x,r.y,r.w,r.h)}
    x.clip();
    if(r.q){x.fillStyle=QC[r.q][0];x.fillRect(r.x,r.y,r.w,r.h);x.fillStyle=QC[r.q][1];[.4,.55].forEach(f=>x.fillRect(r.x+r.w*.2,r.y+r.h*f,r.w*.6,1.5))}
    else{const g=x.createLinearGradient(r.x,r.y,r.x+r.w,r.y+r.h);g.addColorStop(0,PAL[i%9]);g.addColorStop(1,PAL[(i+4)%9]);x.fillStyle=g;x.fillRect(r.x,r.y,r.w,r.h)}
    x.restore();x.restore();
  });
  x.fillStyle=tc;x.globalAlpha=.85;
  (L.t||[]).forEach(([kk,tx,ty,f,mw,rot,al])=>{const lw=Math.min(mw||W*.5,W*.38)*(kk=='title'?1:.6);x.save();x.translate(tx,ty);if(rot)x.rotate(rot);x.fillRect(al=='left'?0:-lw/2,-1,lw,kk=='title'?3:2);x.restore()});
  (L.qp||[]).forEach(([qx,qy,mw,fs,col,al,top])=>{const lw=Math.min(mw,W*.4);[0,3.5].forEach(o=>x.fillRect(al=='left'?qx:qx-lw/2,qy+o-(top?0:2),lw,1.5))});
  (L.l||[]).forEach(([kk,x0,y0,x1,y1])=>{for(let i=0;i<3;i++){const q=i/2;x.fillRect(x0+(x1-x0)*q-3,y0+(y1-y0)*q-1,6,2)}});
  (v[3]||[]).forEach(a=>{if(a.t=='text'){const lw=Math.min(W*.7,Math.max(10,(a.txt||'').split('|')[0].length*a.s*W*.5));x.fillStyle=a.c||tc;x.globalAlpha=.8;x.fillRect(a.x*W-lw/2,a.y*H-1,lw,Math.max(2,a.s*W*.12))}else{x.fillStyle=a.c||tc;x.globalAlpha=.85;x.beginPath();x.arc(a.x*W,a.y*H,Math.max(2,a.s*W*.25),0,7);x.fill()}});
  return c;
}
const lays=$('lays');
const addChip=k=>{const v=LAY[k];
  const b=document.createElement('button');b.dataset.k=k;b.dataset.n=window.phcount?phcount(k):0;b.dataset.o=lays.children.length;b.appendChild(thumb(k));const sp=document.createElement('span');sp.textContent=v[0];b.appendChild(sp);
  b.onclick=()=>{S.lay=k;sel=0;{const P=LAY[k][2];if(!noPre){S.pano=0;if(P){Object.assign(S,P);syn();$('trans').value=S.trans}fit();const V=LAY[k];items=items.filter(a=>{if(!a._tpl)return true;const c={...a};delete c._tpl;return JSON.stringify(c)!==a._tpl});if(V[3])items=items.concat(JSON.parse(JSON.stringify(V[3])).map(a=>{a._tpl=JSON.stringify(a);return a}));items.forEach(a=>{if(a.f)document.fonts.load('20px "'+a.f+'"')});if(V[4])V[4].forEach((g,i)=>{if(cells[i])cells[i].g=g?{...g}:undefined});isel=-1;iui()}}$('auto').hidden=$('autoh').hidden=k!='g4a';[...lays.children].forEach(x=>x.classList.toggle('on',x.dataset.k==k));ui()};
  lays.appendChild(b);if(window.tplApply)tplApply();
};
Object.keys(LAY).forEach(addChip);
lays.firstChild.classList.add('on');

const pt=e=>{const b=cv.getBoundingClientRect(),k=cv.width/b.width;return[(e.clientX-b.left)*k,(e.clientY-b.top)*k]};
const hit=(x,y)=>{let i=-1;R.forEach((r,j)=>{let qx=x,qy=y;if(r.rot){const cx=r.x+r.w/2,cy=r.y+r.h/2,a=-r.rot*Math.PI/180,dx=x-cx,dy=y-cy;qx=cx+dx*Math.cos(a)-dy*Math.sin(a);qy=cy+dx*Math.sin(a)+dy*Math.cos(a)}if(qx>=r.x&&qx<=r.x+r.w&&qy>=r.y&&qy<=r.y+r.h)i=j});return i};
/* kanvas bebas: kotak hanya ada bila berisi foto, foto bebas digeser dan diubah ukurannya */
function isFreeLayout(){const L=LAY[S.lay],F=LAY.bebas;return !!(L&&F&&L[1]===F[1])}
function freeSlot(){for(let j=0;j<cells.length;j++)if(!cells[j].imgs.length)return j;return sel}
/* titik sudut kanan bawah kotak terpilih (ikut putaran kotak) */
function hpt(r){const cx=r.x+r.w/2,cy=r.y+r.h/2,dx=r.w/2,dy=r.h/2,a=(r.rot||0)*Math.PI/180;return[cx+dx*Math.cos(a)-dy*Math.sin(a),cy+dx*Math.sin(a)+dy*Math.cos(a)]}
function handleHit(x,y){
  const r=R[sel];if(!r||r.hid||r.q||!cells[sel]||!cells[sel].imgs.length)return false;
  const sc=cv.width/(cv.getBoundingClientRect().width||cv.width),s=16*sc,p=hpt(r);
  return Math.abs(x-p[0])<=s&&Math.abs(y-p[1])<=s;
}
/* dekati tepi/bingkai kotak berbingkai = pegang untuk memindahkan kotak */
function frameHit(i,x,y){
  const r=R[i];if(!r||!frOn(i)||r.q)return false;
  const sc=cv.width/(cv.getBoundingClientRect().width||cv.width),gap=12*sc;
  const dx=Math.max(r.x-x,0,x-(r.x+r.w)),dy=Math.max(r.y-y,0,y-(r.y+r.h)),out=dx>0||dy>0;
  const d=out?Math.hypot(dx,dy):Math.min(x-r.x,r.x+r.w-x,y-r.y,r.y+r.h-y);
  return d<=(out?gap:gap*.7);
}
/* kotak sumber kecil (penghubung) di Detail Zoom bisa digeser sendiri */
function zoomBoxes(){
  /* berlaku juga untuk template simpanan (★) yang dasarnya Detail Zoom */
  const L=LAY[S.lay],Z=LAY.y_zoom;
  return L&&Z&&window.__yzoomBoxes&&L[1]===Z[1]?window.__yzoomBoxes(cv.width,cv.height):null;
}
function srcBoxHit(x,y){
  const bx=zoomBoxes();if(!bx)return -1;
  const sc=cv.width/(cv.getBoundingClientRect().width||cv.width),gap=8*sc;
  return bx.findIndex(b=>x>=b.x-gap&&x<=b.x+b.w+gap&&y>=b.y-gap&&y<=b.y+b.h+gap);
}
/* magnet dan garis bantu saat kotak, sudut kotak, atau frame digeser */
function axisSnap(vals,targets,thr){let b=null;for(const v of vals)for(const t of targets){const d=t-v;if(Math.abs(d)<=thr&&(!b||Math.abs(d)<Math.abs(b.d)))b={d,t}}return b}
cv.onpointerdown=e=>{
  window.GUIDES=[];
  const[x,y]=pt(e),ii=ihit(x,y);
  if(ii>=0){isel=ii;const a=items[ii];idrag={dx:x-a.x*cv.width,dy:y-a.y*cv.height};cv.setPointerCapture(e.pointerId);iui();return}
  if(isel>=0){isel=-1;iui()}
  if(sel>=0&&handleHit(x,y)){const r=R[sel],c=cells[sel],g=c.g||(c.g={dx:0,dy:0,dw:0,dh:0});
    drag={rh:true,from:sel,x0:x,y0:y,w0:r.w,h0:r.h,bw:r.w-(g.dw||0)*cv.width,bh:r.h-(g.dh||0)*cv.height,rot:r.rot||0};cv.setPointerCapture(e.pointerId);return}
  const bi=srcBoxHit(x,y);
  if(bi>=0){const c=cells[bi+1];sel=bi+1;const g=c.g||(c.g={dx:0,dy:0,dw:0,dh:0});const b0={...zoomBoxes()[bi]};drag={x0:x,y0:y,from:bi+1,bx:true,b0,sx:g.sx||0,sy:g.sy||0};cv.setPointerCapture(e.pointerId);ui();return}
  if(FR){for(let j=0;j<R.length;j++){const r=R[j];if(!r||r.hid||!frOn(j))continue;const b=frameBox(r);if(x>=b[0]&&x<=b[0]+b[2]&&y>=b[1]&&y<=b[1]+b[3]){drag={fr:true,fi:j,id:e.pointerId,x0:x,y0:y,frx0:S.frx||0,fry0:S.fry||0};cv.setPointerCapture(e.pointerId);return}}}
  const i=hit(x,y);if(i<0)return;
  sel=i;
  if(frameHit(i,x,y)||isFreeLayout()){drag={x,y,from:i,mv:true};cv.setPointerCapture(e.pointerId);ui();return}
  drag={x,y,from:i,o:{ox:cells[i].ox,oy:cells[i].oy},sw:false,over:-1,px:x,py:y};cv.setPointerCapture(e.pointerId);ui();
};
cv.onpointermove=e=>{
  if(idrag){const[x,y]=pt(e),a=items[isel];if(a){a.x=Math.max(0,Math.min(1,(x-idrag.dx)/cv.width));a.y=Math.max(0,Math.min(1,(y-idrag.dy)/cv.height))}return}
  if(!drag)return;const[x,y]=pt(e);
  if(drag.fr){if(e.pointerId!==drag.id)return;
    const W=cv.width,H=cv.height,thr=7*W/(cv.getBoundingClientRect().width||W),G=[];const r=R[drag.fi];
    S.frx=drag.frx0+(x-drag.x0);S.fry=drag.fry0+(y-drag.y0);
    if(r){const cx=r.x+r.w/2,cy=r.y+r.h/2;
      const vx=[{t:0,g:cx},{t:W/2-cx,g:W/2}],hy=[{t:0,g:cy},{t:H/2-cy,g:H/2}];
      let bx=thr+1,by=thr+1,gx=null,gy=null;
      vx.forEach(o=>{const d=Math.abs(S.frx-o.t);if(d<bx){bx=d;gx=o}});
      hy.forEach(o=>{const d=Math.abs(S.fry-o.t);if(d<by){by=d;gy=o}});
      if(bx<=thr){S.frx=gx.t;G.push({v:gx.g})}if(by<=thr){S.fry=gy.t;G.push({h:gy.g})}
    }
    window.GUIDES=G;return}
  if(drag.rh){const c=cells[drag.from],g=c.g||(c.g={dx:0,dy:0,dw:0,dh:0}),r=R[drag.from];if(!r){drag=null;return}
    const a=drag.rot*Math.PI/180,dx=x-drag.x0,dy=y-drag.y0,lx=dx*Math.cos(a)+dy*Math.sin(a),ly=-dx*Math.sin(a)+dy*Math.cos(a);
    const minS=Math.max(50,Math.min(cv.width,cv.height)*.06);
    let nw=Math.max(minS,Math.min(cv.width-r.x,drag.w0+lx)),nh=Math.max(minS,Math.min(cv.height-r.y,drag.h0+ly));
    if(!drag.rot){const W=cv.width,H=cv.height,thr=7*W/(cv.getBoundingClientRect().width||W),vx=[W/2,W],hy=[H/2,H],G=[];
      R.forEach((q,j)=>{if(j==drag.from||!q||q.hid)return;vx.push(q.x,q.x+q.w/2,q.x+q.w);hy.push(q.y,q.y+q.h/2,q.y+q.h)});
      const sx=axisSnap([r.x+nw],vx,thr);if(sx){nw+=sx.d;G.push({v:sx.t})}
      const sy=axisSnap([r.y+nh],hy,thr);if(sy){nh+=sy.d;G.push({h:sy.t})}
      window.GUIDES=G}
    g.dw=(nw-drag.bw)/cv.width;g.dh=(nh-drag.bh)/cv.height;return}
  if(drag.mv){const W=cv.width,H=cv.height,thr=7*W/(cv.getBoundingClientRect().width||W),c=cells[drag.from],g=c.g||(c.g={dx:0,dy:0,dw:0,dh:0}),r=R[drag.from];
    let dx=Math.max(-.75,Math.min(.75,(g.dx||0)+(x-drag.x)/W)),dy=Math.max(-.75,Math.min(.75,(g.dy||0)+(y-drag.y)/H));
    if(r){const bx=r.x-(g.dx||0)*W,by=r.y-(g.dy||0)*H,bw=r.w,bh=r.h,vx=[0,W/2,W],hy=[0,H/2,H],G=[];
      R.forEach((q,j)=>{if(j==drag.from||!q||q.hid)return;vx.push(q.x,q.x+q.w/2,q.x+q.w);hy.push(q.y,q.y+q.h/2,q.y+q.h)});
      const sx=axisSnap([bx+dx*W,bx+dx*W+bw/2,bx+dx*W+bw],vx,thr);if(sx){dx+=sx.d/W;G.push({v:sx.t})}
      const sy=axisSnap([by+dy*H,by+dy*H+bh/2,by+dy*H+bh],hy,thr);if(sy){dy+=sy.d/H;G.push({h:sy.t})}
      window.GUIDES=G}
    g.dx=dx;g.dy=dy;drag.x=x;drag.y=y;return}
  if(drag.bx){const c=cells[drag.from],g=c.g||(c.g={dx:0,dy:0,dw:0,dh:0}),b=drag.b0;
    const nx=Math.max(0,Math.min(cv.width-b.w,b.x+x-drag.x0)),ny=Math.max(0,Math.min(cv.height-b.h,b.y+y-drag.y0));
    g.sx=drag.sx+(nx-b.x)/cv.width;g.sy=drag.sy+(ny-b.y)/cv.height;return}
  const f=drag.from,r=R[f],c=cells[f];
  const out=x<r.x||x>r.x+r.w||y<r.y||y>r.y+r.h;
  drag.sw=out&&!r.q;drag.px=x;drag.py=y;
  if(drag.sw){c.ox=drag.o.ox;c.oy=drag.o.oy;const j=hit(x,y);drag.over=j>=0&&j!=f&&!R[j].q?j:-1}
  else if(!r.q){const m=.6*c.zoom;c.ox=Math.max(-m,Math.min(m,c.ox+(x-drag.x)/r.w));c.oy=Math.max(-m,Math.min(m,c.oy+(y-drag.y)/r.h));drag.over=-1}
  drag.x=x;drag.y=y;
};
cv.onpointerup=()=>{
  window.GUIDES=[];
  idrag=null;
  if(drag&&(drag.mv||drag.bx||drag.rh||drag.fr)){drag=null;ui();return}
  if(drag&&drag.sw&&drag.over>=0){const a=drag.from,b=drag.over;{const ga=cells[a].g,gb=cells[b].g;[cells[a],cells[b]]=[cells[b],cells[a]];cells[a].g=ga;cells[b].g=gb}sel=b;ui()}
  drag=null;
};
cv.onpointercancel=()=>{drag=null;idrag=null;window.GUIDES=[]};
/* bentuk kotak terpilih: persegi, potret, lanskap (luas tetap, titik tengah tetap) */
function setAspect(ratio){
  const r=R[sel],c=cells[sel];if(!r||r.hid)return;
  const W=cv.width,H=cv.height,g=c.g||(c.g={dx:0,dy:0,dw:0,dh:0});
  const bx=r.x-(g.dx||0)*W,bw=r.w-(g.dw||0)*W,bh=r.h-(g.dh||0)*H;
  const by=r.y-(g.dy||0)*H,cx=r.x+r.w/2,cy=r.y+r.h/2,A=r.w*r.h;
  let nw=Math.sqrt(A*ratio),nh=nw/ratio,k=1;
  if(nw>W*.96)k=Math.min(k,W*.96/nw);if(nh>H*.96)k=Math.min(k,H*.96/nh);
  nw*=k;nh*=k;
  const nx=Math.max(0,Math.min(W-nw,cx-nw/2)),ny=Math.max(0,Math.min(H-nh,cy-nh/2));
  g.dw=(nw-bw)/W;g.dh=(nh-bh)/H;g.dx=(nx-bx)/W;g.dy=(ny-by)/H;ui();
}
['ar11','ar45','ar32'].forEach((id,j)=>{const e=$(id);if(e)e.onclick=()=>setAspect([1,4/5,3/2][j])});
/* pegangan sudut untuk ukuran bebas kotak terpilih */
function resizeHandle(){
  if(exporting||window.PREV||sel<0||!R[sel])return;
  const r=R[sel];if(r.hid||r.q||!cells[sel]||!cells[sel].imgs.length)return;
  const p=hpt(r),sc=cv.width/(cv.getBoundingClientRect().width||cv.width),s=13*sc;
  ctx.save();ctx.translate(p[0],p[1]);ctx.rotate((r.rot||0)*Math.PI/180);
  ctx.shadowColor='rgba(0,0,0,.35)';ctx.shadowBlur=4*sc;ctx.fillStyle='#ffffff';
  ctx.beginPath();ctx.rect(-s/2,-s/2,s,s);ctx.fill();ctx.shadowColor='transparent';
  ctx.strokeStyle=S.ac;ctx.lineWidth=Math.max(2,2.4*sc);ctx.stroke();
  ctx.lineWidth=Math.max(1.4,1.8*sc);ctx.beginPath();ctx.moveTo(-s*.18,s*.3);ctx.lineTo(s*.3,-s*.18);ctx.moveTo(-s*.02,s*.3);ctx.lineTo(s*.3,s*.02);ctx.stroke();
  ctx.restore();
}
const _drawUI=draw;draw=function(t){_drawUI(t);resizeHandle()};
/* dblclick diatur di blok stiker */

const loadImg=f=>new Promise(res=>{
  const im=new Image();
  im.onload=()=>{const k=Math.min(1,3200/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(im.src);res(c)};
  im.onerror=()=>res(null);im.src=URL.createObjectURL(f);
});
const loadVideo=(f,pre)=>new Promise(res=>{
  const v=document.createElement('video'),u=URL.createObjectURL(f);
  v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';
  v.onloadedmetadata=()=>{
    if(!v.videoWidth){res(null);return}
    v.width=v.videoWidth;v.height=v.videoHeight;v._v=1;v.blob=f;v._u=u;v.name=f.name||'video';v.dur=v.duration||1;
    v.a=pre?pre.a:0;v.b=pre?pre.b:Math.min(v.dur,8);
    VIDS.add(v);
    v.onseeked=()=>{v.onseeked=null;const c=document.createElement('canvas');c.width=c.height=44;const k=Math.max(44/v.width,44/v.height);c.getContext('2d').drawImage(v,(44-v.width*k)/2,(44-v.height*k)/2,v.width*k,v.height*k);v._t=c;cui()};
    try{v.currentTime=Math.min(v.a+.1,v.dur)}catch(e){}
    res(v);
  };
  v.onerror=()=>res(null);v.src=u;
});
$('add').onclick=()=>{spread=false;$('file').click()};
$('auto').onclick=()=>{spread='auto';$('file').click()};
$('all').onclick=()=>{spread=true;$('file').click()};
$('clr').onclick=()=>{Object.assign(cells[sel],{imgs:[],zoom:1,ox:0,oy:0});ui()};
$('file').onchange=async e=>{
  const fs=[...e.target.files];e.target.value='';let k=0;
  if(spread=='auto'){for(let j=0;j<R.length;j++)Object.assign(cells[j],{imgs:[],zoom:1,ox:0,oy:0});S.stag=S.hold/4;$('stag').value=S.stag;sel=0}
  const bad=[],free=isFreeLayout(),toSel=free&&!spread&&cells[sel].imgs.length>0;let done=0;
  for(const f of fs){
    const im=f.type.startsWith('video/')?await loadVideo(f):await loadImg(f);if(!im){bad.push(f.name);continue}
    const i=spread?(spread=='auto'?k++%R.length:(sel+k++)%R.length):(free?(toSel?sel:freeSlot()):sel);cells[i].imgs.push(im);done++;
  }
  ui();
  if(free&&!spread&&toSel&&done)$('st').textContent=done+' foto ditambahkan ke kotak '+(sel+1)+'. Foto berganti bergiliran dengan transisi (slideshow).';
  if(bad.length)alert('File ini tidak bisa dibaca (format tidak didukung HP atau browser ini):\n'+bad.join('\n')+'\n\nUntuk video, coba MP4 (H.264).');
};
/* item di kotak: foto dan video, urutan, dan trim */
function thumbOf(o){
  if(o._t)return o._t;if(o._v)return null;
  const c=document.createElement('canvas');c.width=c.height=44;const k=Math.max(44/o.width,44/o.height);
  c.getContext('2d').drawImage(o,(44-o.width*k)/2,(44-o.height*k)/2,o.width*k,o.height*k);return o._t=c;
}
function vlen(o){$('vlen').textContent='Mulai '+o.a.toFixed(1)+' dtk, selesai '+o.b.toFixed(1)+' dtk, panjang '+(o.b-o.a).toFixed(1)+' dtk'}
function vui(o){
  $('vname').textContent=o.name+' ('+o.dur.toFixed(1)+' dtk)';
  $('va').max=o.dur;$('vb').max=o.dur;$('va').value=o.a;$('vb').value=o.b;vlen(o);
  const p=$('vprev');if(p._o!==o){p._o=o;p.src=o._u;p.pause();$('vplay').textContent='Putar potongan'}
}
function cui(){
  const c=cells[sel],box=$('citems');box.innerHTML='';
  if(csel>=c.imgs.length)csel=Math.max(0,c.imgs.length-1);
  c.imgs.forEach((o,i)=>{
    const b=document.createElement('button');if(i==csel)b.className='on';
    const t=thumbOf(o);if(t){const cc=document.createElement('canvas');cc.width=cc.height=44;cc.getContext('2d').drawImage(t,0,0);b.appendChild(cc)}
    const sp=document.createElement('span');sp.textContent=o._v?'▶ '+Math.round(o.b-o.a)+' dtk':'Foto '+(i+1);b.appendChild(sp);
    b.onclick=()=>{csel=i;cui()};box.appendChild(b);
  });
  const o=c.imgs[csel];$('vpanel').hidden=!(o&&o._v);
  if(o&&o._v)vui(o);else{const p=$('vprev');if(!p.paused)p.pause()}
}
const cv1=()=>{const o=cells[sel].imgs[csel];return o&&o._v?o:null};
$('va').oninput=e=>{const o=cv1();if(!o)return;o.a=Math.min(+e.target.value,o.b-.3);e.target.value=o.a;vlen(o);const p=$('vprev');p.pause();p.currentTime=o.a;$('vplay').textContent='Putar potongan';cui()};
$('vb').oninput=e=>{const o=cv1();if(!o)return;o.b=Math.max(+e.target.value,o.a+.3);e.target.value=o.b;vlen(o);const p=$('vprev');p.pause();p.currentTime=Math.max(o.a,o.b-.05);$('vplay').textContent='Putar potongan';cui()};
$('vplay').onclick=()=>{const o=cv1(),p=$('vprev');if(!o)return;if(!p.paused){p.pause();$('vplay').textContent='Putar potongan';return}p.currentTime=o.a;p.play();$('vplay').textContent='Henti'};
$('vprev').ontimeupdate=()=>{const o=cv1(),p=$('vprev');if(o&&!p.paused&&p.currentTime>=o.b)p.currentTime=o.a};
$('vhold').onclick=()=>{const o=cv1();if(!o)return;S.hold=Math.max(.5,Math.min(6,+(o.b-o.a).toFixed(1)));$('hold').value=S.hold};
$('cdel').onclick=()=>{const c=cells[sel];if(c.imgs[csel]){c.imgs.splice(csel,1);ui()}};
$('cleft').onclick=()=>{const a=cells[sel].imgs;if(csel>0){[a[csel-1],a[csel]]=[a[csel],a[csel-1]];csel--;ui()}};
$('cright').onclick=()=>{const a=cells[sel].imgs;if(csel<a.length-1){[a[csel+1],a[csel]]=[a[csel],a[csel+1]];csel++;ui()}};

$('bgb').onclick=()=>$('bgf').click();
$('bgf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(f)BG=await loadImg(f)};
$('bgx').onclick=()=>BG=null;
$('frb').onclick=()=>$('frf').click();
$('frf').onchange=async e=>{
  const fs=[...e.target.files];e.target.value='';
  for(const f of fs){const c=await loadImg(f);if(!c)continue;FR=c;S.frx=0;S.fry=0;S.fz=1;$('fz').value=1;if(window.galAdd)await galAdd(f.name.replace(/\.[^.]+$/,'')||'Bingkai',f)}
};
$('frx').onclick=()=>{FR=null;if(window.galMark)galMark()};
if($('frpas'))$('frpas').onclick=()=>{S.frx=0;S.fry=0;S.fz=1;$('fz').value=1};
const LASTF=[];
const dl=(b,n)=>{LASTF.push(new File([b],n,{type:b.type}));if(window.NODL)return;const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
async function shot(name,t){
  const bk=applyRes();if(!bk)return;
  try{await shot0(name,t)}finally{restoreRes(bk)}
}
async function shot0(name,t){
  exporting=true;draw(t);const n=S.pano>1?S.pano:0;
  if(n){for(let k=0;k<n;k++){const c=document.createElement('canvas');c.width=S.bw;c.height=S.bh;c.getContext('2d').drawImage(cv,k*S.bw,0,S.bw,S.bh,0,0,S.bw,S.bh);dl(await toBlob(c,'image/png'),name+'-'+(k+1)+'.png');await wait(300)}}
  else dl(await toBlob(cv,'image/png'),name+'.png');
  exporting=false;
}
$('png').onclick=()=>{LASTF.length=0;shot('kolase',T)};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
/* resolusi ekspor */
const RESL=[[0,'Sama dengan kanvas'],[480,'480p'],[720,'720p (HD)'],[1080,'1080p (Full HD)'],[1440,'1440p (2K)'],[2160,'2160p (4K)']];
const ev2=v=>Math.max(2,Math.round(v/2)*2);
const resDims=W=>{const b=W||S.bw;return[ev2(b),ev2(b*S.bh/S.bw)]};
let RES_LOCK=0;
function resUI(){
  if(RES_LOCK)return;const sel=$('vres'),v=sel.value||(()=>{try{return localStorage.getItem('kolase.vres')}catch(e){return null}})()||'0';
  sel.innerHTML=RESL.map(([W,n])=>{const[w,h]=resDims(W);return'<option value="'+W+'">'+n+' ('+w+'×'+h+')</option>'}).join('');sel.value=v;
}
function applyRes(){
  const W=+$('vres').value||0,n=S.pano>1?S.pano:1,bk={bw:S.bw,bh:S.bh},[w,h]=resDims(W);
  if(w*n*h>16.7e6){alert('Resolusi terlalu besar untuk '+n+' slide sekaligus ('+(w*n)+'×'+h+' piksel). Pilih resolusi yang lebih kecil.');return null}
  if(W&&(w!=S.bw||h!=S.bh)){RES_LOCK=1;S.bw=w;S.bh=h;fit()}
  return bk;
}
function restoreRes(bk){if(S.bw!=bk.bw||S.bh!=bk.bh){S.bw=bk.bw;S.bh=bk.bh;fit()}RES_LOCK=0;resUI()}
resUI();
$('vres').onchange=e=>{try{localStorage.setItem('kolase.vres',e.target.value)}catch(x){}};
try{$('vq').value=localStorage.getItem('kolase.vq')||'1'}catch(e){}
$('vq').onchange=e=>{try{localStorage.setItem('kolase.vq',e.target.value)}catch(x){}};
const RECS=[];window.CANCELREC=false;
function record(name,k){return new Promise(res=>{
  const d=duration(),A=startMusic(d),q=+$('vq').value||1;let o=null;
  if(k!=null||cv.width%2||cv.height%2){const c=document.createElement('canvas');c.width=ev2(S.bw);c.height=ev2(S.bh);o={c,k:k==null?0:k,x:c.getContext('2d')};OC.push(o)}
  const vs=(o?o.c:cv).captureStream(30);
  if(A)A.dest.stream.getAudioTracks().forEach(t=>vs.addTrack(t));
  const mime=(A?['video/mp4;codecs=avc1,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm']:['video/mp4;codecs=avc1','video/webm;codecs=vp9','video/webm']).find(m=>MediaRecorder.isTypeSupported(m));
  const rec=new MediaRecorder(vs,{mimeType:mime,videoBitsPerSecond:Math.max(1.5e6,Math.round((o?o.c.width*o.c.height:cv.width*cv.height)*30*.18*q))}),ch=[];
  exporting=true;t0=performance.now();
  rec.ondataavailable=e=>ch.push(e.data);
  rec.onstop=()=>{exporting=false;RECS.splice(RECS.indexOf(rec),1);if(o)OC.splice(OC.indexOf(o),1);if(A)A.stop();if(!window.CANCELREC)dl(new Blob(ch,{type:mime}),name+'.'+(mime.includes('mp4')?'mp4':'webm'));res()};
  RECS.push(rec);rec.start();if(A)A.go();setTimeout(()=>{if(rec.state!='inactive')rec.stop()},d*1000+200);
})}
async function recSlide(name){
  const bk=applyRes();if(!bk)return;
  try{
    if(S.bw!=bk.bw)await wait(200);
    const n=S.pano>1?S.pano:0;
    if(n){await Promise.all([...Array(n).keys()].map(k=>record(name+'-'+(k+1),k)))}else await record(name);
  }finally{restoreRes(bk)}
}
const okRec=()=>window.MediaRecorder?true:($('st').textContent='Browser ini belum mendukung perekaman. Coba Chrome.',false);
const nn=i=>String(i+1).padStart(2,'0');
$('vid').onclick=async()=>{if(!okRec())return;LASTF.length=0;$('st').textContent='Merekam '+duration().toFixed(1)+' detik. Jangan tutup tab ini.';await recSlide('kolase');$('st').textContent=window.CANCELREC?'Perekaman dibatalkan.':'Video selesai diunduh.'};
$('vidall').onclick=async()=>{
  if(!okRec())return;LASTF.length=0;slides[cur]=snap();const keep=cur;window.NODL=true;
  try{for(let i=0;i<slides.length;i++){if(window.CANCELREC)break;load(i);$('st').textContent='Merekam slide '+(i+1)+' dari '+slides.length+'. Jangan tutup tab ini.';await wait(300);await recSlide('kolase-'+nn(i));await wait(500)}}
  finally{window.NODL=false;load(keep)}
  if(window.CANCELREC){$('st').textContent='Perekaman dibatalkan.';return}
  const files=LASTF.slice();
  if(!files.length){$('st').textContent='Tidak ada video yang bisa disimpan.';return}
  await dlAll(files,'kolase-video.zip','video');
};
$('pngall').onclick=async()=>{
  LASTF.length=0;slides[cur]=snap();const keep=cur;exporting=true;
  for(let i=0;i<slides.length;i++){load(i);await shot('kolase-'+nn(i),0);await wait(350)}
  exporting=false;load(keep);$('st').textContent='Semua PNG selesai diunduh.';
};

['Cinzel','Cormorant Garamond','Playfair Display','Montserrat','Jost','Poppins','Dancing Script','Bodoni Moda','EB Garamond'].forEach(f=>document.fonts.load('20px "'+f+'"'));
