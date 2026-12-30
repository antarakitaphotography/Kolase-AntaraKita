/* carousel */
const newCells=()=>Array.from({length:9},()=>({imgs:[],zoom:1,ox:0,oy:0}));
const snap=()=>{const o={cells,items,bgimg:BG};K.forEach(k=>o[k]=S[k]);return o};
function bar(){const b=$('sbar');b.innerHTML='';slides.forEach((_,i)=>{const e=document.createElement('button');e.textContent=i+1;e.className=i==cur?'on':'';e.onclick=()=>go(i);b.appendChild(e)})}
function load(i){
  cur=i;const o=slides[i];K.forEach(k=>{if(o[k]!==undefined)S[k]=o[k]});BG=o.bgimg||null;cells=o.cells;sel=0;items=o.items||(o.items=[]);isel=-1;if(!LAY[S.lay])S.lay='oval';
  syn();
  noPre=1;lays.querySelector('[data-k="'+S.lay+'"]').click();noPre=0;fit();bar();ui();iui();
}
function go(i){slides[cur]=snap();load(i)}
$('sadd').onclick=()=>{slides[cur]=snap();slides.push({...snap(),cells:newCells(),items:[],bgimg:null});load(slides.length-1)};
$('sdup').onclick=()=>{slides[cur]=snap();const o=slides[cur];slides.splice(cur+1,0,{...o,items:(o.items||[]).map(a=>({...a})),cells:o.cells.map(c=>({...c,g:c.g&&{...c.g},fl:c.fl&&{...c.fl},imgs:[...c.imgs]}))});load(cur+1)};
$('sdel').onclick=()=>{if(slides.length<2)return;slides[cur]=snap();slides.splice(cur,1);load(Math.min(cur,slides.length-1))};
const mv=d=>{const j=cur+d;if(j<0||j>=slides.length)return;slides[cur]=snap();[slides[cur],slides[j]]=[slides[j],slides[cur]];load(j)};
$('sl').onclick=()=>mv(-1);$('sr').onclick=()=>mv(1);
$('sdemo').onclick=()=>{
  if(slides.some(o=>o.cells.some(c=>c.imgs.length))||cells.some(c=>c.imgs.length)){if(!confirm('Ganti semua slide dengan susunan contoh? Foto yang sudah diunggah akan hilang.'))return}
  slides[cur]=snap();const b=slides[cur];slides=['tiles6','stag2','ticket','stamp2','spread','half','overlap','stamp1'].map(k=>({...b,...(LAY[k][2]||{}),lay:k,cells:newCells(),items:[]}));load(0);
};
$('scar').onclick=()=>{
  if(slides.some(o=>o.cells.some(c=>c.imgs.length))||cells.some(c=>c.imgs.length)){if(!confirm('Ganti semua slide dengan carousel aesthetic 5 slide? Foto yang sudah diunggah akan hilang.'))return}
  slides[cur]=snap();const b=slides[cur],keys=['aes_cover','aes_detail','aes_main','aes_quote','aes_close'];
  slides=keys.map(k=>({...b,...(LAY[k][2]||{}),lay:k,cells:newCells(),items:(LAY[k][3]||[]).map(a=>({...a})),bgimg:null,pano:0}));
  load(0);
};
['dx','dy','dw','dh','dr'].forEach(k=>{$('g'+k).oninput=e=>{const c=cells[sel],g=c.g||(c.g={dx:0,dy:0,dw:0,dh:0});g[k]=+e.target.value}});
$('greset').onclick=()=>{delete cells[sel].g;delete cells[sel].fl;ui()};
/* stiker dan teks bebas */
let items=[],isel=-1,idrag=null;
const TXB=[];
const ISZ={paper:.3,envelope:.3,sealred:.14,butterfly:.22,seal:.14,tape:.3,line:.4,ring:.3,sparkle:.1,heart:.1,text:.06,img:.3};
const ICOL={paper:'#f2ead9',envelope:'#cdb9a0',sealred:'#a8281f',butterfly:'#efe3cd',seal:'#c9a24a',tape:'#f3e6c8',line:'#c9b27c',ring:'#c9b27c',sparkle:'#f3e6c8',heart:'#e9a7b3',text:'#ffffff',img:'#ffffff'};
$('ifnt').innerHTML=$('font').innerHTML;
function ibox(a){
  const sz=a.s*S.bw;
  if(a.t=='text'){ctx.save();ctx.font=(a.b?'bold ':'')+(a.i?'italic ':'')+sz+'px "'+a.f+'",serif';ctx.letterSpacing=(a.ls||0)*sz+'px';const Ls=wrapLines(a,sz),wl=Math.max(...Ls.map(l=>ctx.measureText(l).width)),w=a.w>0?a.w*S.bw:wl;ctx.restore();const pd=a.bg?sz*.35:0;return[w/2+8+pd,Ls.length*sz*(a.lh||1.1)/2+6+pd*.4]}
  if(a.t=='img'&&a.img)return[sz/2,sz*a.img.height/a.img.width/2];
  if(a.t=='tape')return[sz/2,sz*.15];
  if(a.t=='paper')return[sz/2,sz*.58];
  if(a.t=='envelope')return[sz/2,sz*.36];
  if(a.t=='butterfly')return[sz/2,sz*.45];
  if(a.t=='line')return[sz/2,Math.max(10,sz*.02)];
  return[sz/2,sz/2];
}
function wrapLines(a,sz){
  const segs=(a.txt||'').split('|');if(!(a.w>0))return segs;
  const mw=a.w*S.bw,out=[];
  segs.forEach(seg=>{let cur='';seg.split(' ').forEach(wd=>{const t=cur?cur+' '+wd:wd;if(ctx.measureText(t).width>mw&&cur){out.push(cur);cur=wd}else cur=t});out.push(cur)});
  return out;
}
function drawItem(a,ex){
  const sz=a.s*S.bw;ctx.save();ctx.translate(a.x*cv.width,a.y*cv.height);ctx.rotate(a.r*Math.PI/180);ctx.globalAlpha=a.o;
  ctx.fillStyle=ctx.strokeStyle=a.c;
  switch(a.t){
    case'seal':{
      const R=sz/2,g=ctx.createRadialGradient(-R*.3,-R*.3,R*.1,0,0,R);g.addColorStop(0,'#f3dc8e');g.addColorStop(.6,a.c);g.addColorStop(1,'#6e5217');
      ctx.shadowColor='#0007';ctx.shadowBlur=R*.2;ctx.shadowOffsetY=R*.06;ctx.fillStyle=g;ctx.beginPath();
      for(let i=0;i<=40;i++){const q=i/40*6.2832,rr=R*(1+.035*Math.sin(q*9)+.02*Math.sin(q*5));if(i)ctx.lineTo(rr*Math.cos(q),rr*Math.sin(q));else ctx.moveTo(rr,0)}
      ctx.closePath();ctx.fill();ctx.shadowColor='transparent';ctx.strokeStyle='rgba(70,45,5,.45)';ctx.lineWidth=R*.04;
      ctx.beginPath();ctx.arc(0,0,R*.72,0,7);ctx.stroke();ctx.lineWidth=R*.05;ctx.beginPath();ctx.moveTo(0,R*.5);ctx.quadraticCurveTo(R*.08,0,0,-R*.5);ctx.stroke();
      for(let i=0;i<4;i++){const y=R*(.3-i*.22);[-1,1].forEach(sd=>{ctx.beginPath();ctx.ellipse(sd*R*.17,y-R*.05,R*.17,R*.07,sd*-.7,0,7);ctx.stroke()})}
      break}
    case'paper':{
      const w=sz,h=sz*1.15;ctx.shadowColor='#0006';ctx.shadowBlur=sz*.04;ctx.shadowOffsetY=sz*.015;ctx.fillStyle=a.c;
      ctx.beginPath();ctx.moveTo(-w/2,h/2);ctx.lineTo(-w/2,-h/2);
      for(let i=0;i<=26;i++)ctx.lineTo(-w/2+w*i/26,-h/2+((i*7919)%5)*h*.007);
      ctx.lineTo(w/2,h/2);ctx.closePath();ctx.fill();ctx.shadowColor='transparent';
      ctx.fillStyle='rgba(120,90,50,.08)';for(let i=0;i<40;i++)ctx.fillRect(((i*37)%100/100-.5)*w,((i*53)%100/100-.5)*h,w*.012,h*.004);
      break}
    case'envelope':{
      const w=sz,h=sz*.72;ctx.shadowColor='#0007';ctx.shadowBlur=sz*.05;ctx.shadowOffsetY=sz*.02;ctx.fillStyle=a.c;ctx.fillRect(-w/2,-h/2,w,h);ctx.shadowColor='transparent';
      ctx.fillStyle='rgba(0,0,0,.07)';ctx.beginPath();ctx.moveTo(-w/2,-h/2);ctx.lineTo(0,h*.12);ctx.lineTo(w/2,-h/2);ctx.closePath();ctx.fill();
      ctx.strokeStyle='rgba(90,70,45,.4)';ctx.lineWidth=sz*.006;ctx.beginPath();ctx.moveTo(-w/2,h/2);ctx.lineTo(-w*.1,0);ctx.moveTo(w/2,h/2);ctx.lineTo(w*.1,0);ctx.moveTo(-w/2,-h/2);ctx.lineTo(0,h*.12);ctx.lineTo(w/2,-h/2);ctx.stroke();
      ctx.fillStyle='#e9a7b3';const hr=sz*.11;ctx.beginPath();for(let q=0;q<=64;q++){const t2=q/64*6.2832,X=16*Math.sin(t2)**3,Y=13*Math.cos(t2)-5*Math.cos(2*t2)-2*Math.cos(3*t2)-Math.cos(4*t2);ctx.lineTo(hr*X/16,h*.12-hr*(Y+2.5)/14.5)}ctx.closePath();ctx.fill();
      break}
    case'sealred':{
      const R=sz/2,g=ctx.createRadialGradient(-R*.3,-R*.3,R*.1,0,0,R);g.addColorStop(0,'#d9503f');g.addColorStop(.6,a.c);g.addColorStop(1,'#5a0f0b');
      ctx.shadowColor='#0007';ctx.shadowBlur=R*.2;ctx.shadowOffsetY=R*.06;ctx.fillStyle=g;ctx.beginPath();
      for(let i=0;i<=40;i++){const q=i/40*6.2832,rr=R*(1+.05*Math.sin(q*7)+.03*Math.sin(q*3));if(i)ctx.lineTo(rr*Math.cos(q),rr*Math.sin(q));else ctx.moveTo(rr,0)}
      ctx.closePath();ctx.fill();ctx.shadowColor='transparent';ctx.strokeStyle='rgba(60,8,5,.55)';ctx.lineWidth=R*.05;
      ctx.beginPath();ctx.arc(0,0,R*.68,0,7);ctx.stroke();ctx.lineWidth=R*.06;ctx.beginPath();ctx.moveTo(0,R*.45);ctx.quadraticCurveTo(R*.1,0,0,-R*.4);ctx.stroke();
      [-1,1].forEach(sd=>{ctx.beginPath();ctx.ellipse(sd*R*.18,-R*.1,R*.2,R*.08,sd*-.8,0,7);ctx.stroke();ctx.beginPath();ctx.ellipse(sd*R*.16,R*.2,R*.17,R*.07,sd*-.6,0,7);ctx.stroke()});
      break}
    case'butterfly':{
      const R=sz/2;ctx.shadowColor='#0005';ctx.shadowBlur=R*.08;ctx.shadowOffsetY=R*.03;
      for(const sd of[-1,1]){
        ctx.save();ctx.scale(sd,1);ctx.fillStyle=a.c;
        ctx.beginPath();ctx.moveTo(R*.04,-R*.05);ctx.bezierCurveTo(R*.3,-R*.9,R*.95,-R*.8,R*.98,-R*.3);ctx.bezierCurveTo(R*1,R*.05,R*.5,R*.1,R*.04,R*.02);ctx.closePath();ctx.fill();
        ctx.beginPath();ctx.moveTo(R*.04,R*.02);ctx.bezierCurveTo(R*.6,R*.05,R*.8,R*.55,R*.55,R*.8);ctx.bezierCurveTo(R*.3,R*.95,R*.08,R*.6,R*.04,R*.02);ctx.closePath();ctx.fill();
        ctx.shadowColor='transparent';ctx.strokeStyle='rgba(120,90,60,.55)';ctx.lineWidth=Math.max(1,R*.012);
        for(let q=1;q<=4;q++){ctx.beginPath();ctx.ellipse(R*(.2+q*.15),-R*(.45-q*.04),R*.09,R*.05,-.5,0,7);ctx.stroke()}
        ctx.beginPath();ctx.arc(R*.55,R*.45,R*.15,0,7);ctx.stroke();ctx.beginPath();ctx.arc(R*.55,R*.45,R*.07,0,7);ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle='#e9dcc3';ctx.beginPath();ctx.ellipse(0,R*.1,R*.05,R*.4,0,0,7);ctx.fill();
      ctx.strokeStyle='rgba(120,90,60,.6)';ctx.lineWidth=Math.max(1,R*.012);ctx.beginPath();ctx.moveTo(0,-R*.25);ctx.quadraticCurveTo(-R*.2,-R*.6,-R*.3,-R*.62);ctx.moveTo(0,-R*.25);ctx.quadraticCurveTo(R*.2,-R*.6,R*.3,-R*.62);ctx.stroke();
      break}
    case'tape':ctx.globalAlpha=a.o*.82;ctx.fillRect(-sz/2,-sz*.15,sz,sz*.3);ctx.globalAlpha=a.o*.25;ctx.fillStyle='#fff';for(let i=-4;i<=4;i++)ctx.fillRect(i*sz*.1,-sz*.15,sz*.035,sz*.3);break;
    case'line':ctx.lineWidth=Math.max(2,sz*.008);ctx.beginPath();ctx.moveTo(-sz/2,0);ctx.lineTo(sz/2,0);ctx.stroke();break;
    case'ring':ctx.lineWidth=Math.max(2,sz*.012);ctx.beginPath();ctx.arc(0,0,sz/2,0,7);ctx.stroke();ctx.lineWidth=Math.max(1,sz*.005);ctx.beginPath();ctx.arc(0,0,sz/2*.93,0,7);ctx.stroke();break;
    case'sparkle':{const R=sz/2;ctx.beginPath();for(let i=0;i<4;i++){const q=i*Math.PI/2;ctx.lineTo(Math.cos(q)*R,Math.sin(q)*R);ctx.lineTo(Math.cos(q+Math.PI/4)*R*.2,Math.sin(q+Math.PI/4)*R*.2)}ctx.closePath();ctx.fill();break}
    case'heart':{const R=sz/2;ctx.beginPath();for(let k=0;k<=64;k++){const q=k/64*6.2832,X=16*Math.sin(q)**3,Y=13*Math.cos(q)-5*Math.cos(2*q)-2*Math.cos(3*q)-Math.cos(4*q);ctx.lineTo(R*X/16,-R*(Y+2.5)/14.5)}ctx.closePath();ctx.fill();break}
    case'text':{
      ctx.font=(a.b?'bold ':'')+(a.i?'italic ':'')+sz+'px "'+a.f+'",serif';ctx.letterSpacing=(a.ls||0)*sz+'px';ctx.textBaseline='middle';
      const al=a.al||'center',Ls=wrapLines(a,sz),lh=sz*(a.lh||1.1),y0=-(Ls.length-1)*lh/2,wl=Math.max(...Ls.map(l=>ctx.measureText(l).width)),wm=a.w>0?Math.max(a.w*S.bw,1):wl,ax=al=='left'?-wm/2:al=='right'?wm/2:0;
      ctx.textAlign=al;
      if(a.bg){ctx.save();ctx.fillStyle=a.bg;const pd=sz*.35;ctx.fillRect(-wm/2-pd,y0-lh/2-pd*.4,wm+pd*2,Ls.length*lh+pd*.8);ctx.restore()}
      if(a.sh){ctx.shadowColor='rgba(0,0,0,.6)';ctx.shadowBlur=sz*.18*a.sh;ctx.shadowOffsetY=sz*.05*a.sh}
      Ls.forEach((l,i)=>{const yy=y0+i*lh;if(a.ol){ctx.save();ctx.lineJoin='round';ctx.lineWidth=sz*.1*a.ol;ctx.strokeStyle=a.olc||'#000000';ctx.strokeText(l,ax,yy);ctx.restore()}ctx.fillText(l,ax,yy)});ctx.letterSpacing='0px';break}
    case'img':if(a.img){const h=sz*a.img.height/a.img.width;ctx.drawImage(a.img,-sz/2,-h/2,sz,h)}break;
  }
  if(ex&&!window.TKS){ctx.globalAlpha=1;ctx.shadowColor='transparent';const[hw,hh]=ibox(a);ctx.setLineDash([10,8]);ctx.lineWidth=3;ctx.strokeStyle='#c9b27c';ctx.strokeRect(-hw-6,-hh-6,hw*2+12,hh*2+12)}
  ctx.restore();
}
function ihit(x,y){
  for(let i=items.length-1;i>=0;i--){
    const a=items[i];if(a.lk)continue;const dx=x-a.x*cv.width,dy=y-a.y*cv.height,c=Math.cos(-a.r*Math.PI/180),s=Math.sin(-a.r*Math.PI/180),lx=dx*c-dy*s,ly=dx*s+dy*c,[hw,hh]=ibox(a);
    if(Math.abs(lx)<=hw+6&&Math.abs(ly)<=hh+6)return i;
  }
  return -1;
}
function thitText(x,y){
  for(let i=TXB.length-1;i>=0;i--){
    const b=TXB[i],dx=x-b.x,dy=y-b.y,c=Math.cos(-(b.rot||0)),s=Math.sin(-(b.rot||0)),lx=dx*c-dy*s,ly=dx*s+dy*c,l=b.al=='left'?0:b.al=='right'?-b.w:-b.w/2;
    if(lx>=l-12&&lx<=l+b.w+12&&Math.abs(ly)<=b.h/2+12)return b;
  }
  return null;
}
function iui(){
  const a=items[isel];$('ipanel').hidden=!a;if(!a)return;
  $('itx').hidden=$('ifnt').hidden=a.t!='text';$('itx').value=a.txt||'';if(a.t=='text')$('ifnt').value=a.f;
  $('icol').value=a.c;$('icol').parentElement.hidden=a.t=='img';$('isz').value=a.s;$('irot').value=a.r;$('iop').value=a.o;
}
function addItem(t,img){
  items.push({t,x:.5,y:.5,s:ISZ[t],r:0,o:1,c:t=='text'?S.txt:ICOL[t],txt:'Teks baru',f:S.font,al:'center',lh:1.1,sh:0,ol:0,olc:'#000000',b:0,i:0,bg:'',lk:0,img});isel=items.length-1;iui();
}
document.querySelectorAll('#stk [data-t]').forEach(b=>b.onclick=()=>addItem(b.dataset.t));
$('stkimg').onclick=()=>$('stkf').click();
$('stkf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(f)addItem('img',await loadImg(f))};
$('itx').oninput=e=>{if(items[isel])items[isel].txt=e.target.value};
$('ifnt').onchange=e=>{if(items[isel])items[isel].f=e.target.value;document.fonts.load('40px "'+e.target.value+'"')};
$('icol').oninput=e=>{if(items[isel])items[isel].c=e.target.value};
[['isz','s'],['irot','r'],['iop','o']].forEach(([id,k])=>$(id).oninput=e=>{if(items[isel])items[isel][k]=+e.target.value});
$('idel').onclick=()=>{if(isel>=0){items.splice(isel,1);isel=-1;iui()}};
$('idup').onclick=()=>{const a=items[isel];if(a){items.push({...a,x:Math.min(.95,a.x+.04),y:Math.min(.95,a.y+.04)});isel=items.length-1;iui()}};
cv.ondblclick=e=>{
  const[x,y]=pt(e),ii=ihit(x,y);
  if(ii>=0&&items[ii].t=='text'){isel=ii;iui();if(window.TKS)TKS.edit();return}
  if(ii>=0)return;
  const tb=thitText(x,y);
  if(tb&&window.TKS){TKS.fromTemplate(tb.k);return}
  spread=false;$('file').click();
};

