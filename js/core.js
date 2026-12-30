const $=i=>document.getElementById(i),cv=$('cv'),oc=document.createElement('canvas'),outc=document.createElement('canvas'),octx=outc.getContext('2d');
const OC=[];let SL=null,ctx=cv.getContext('2d');
const S={lay:'oval',title:'SINTA & MUKHLAS',sub:'',foot:'PHOTO BY ANTARA KITA',font:'Cinzel',ts:1,bg:'#25402f',txt:'#f1ece0',ac:'#c9b27c',trans:'rand',hold:1.8,tdur:.55,stag:.35,dur:0,vol:1,fade:true,bw:1080,bh:1350,pano:0,beat:false,bpc:2,bfont:'Jost',qfont:'Dancing Script',quote2:'',ls:.14,wms:.18,wmo:.9,wmp:'br',grain:0,safe:false,quote:'Two souls, one timeless story.',wl:'a story|by|Antara Kita',wr:'the|moment|S & M',shape:'oval',bstyle:'scallop',fc:'#ecebe6',fw:.06,dim:.25,fz:1,frx:0,fry:0,fall:false};
let csel=0,FRM=0,noPre=0,slides=[],cur=0,BG=null,FR=null,WM=null,cells=Array.from({length:9},()=>({imgs:[],zoom:1,ox:0,oy:0})),sel=0,exporting=false,t0=performance.now(),T=0,R=[],drag=null,spread=false;

const K=['lay','title','sub','foot','quote','wl','wr','shape','bstyle','fc','fw','bg','txt','pano','font','bfont','qfont','quote2','ls','layData','frx','fry'];
const syn=()=>{K.forEach(k=>{const e=$(k);if(e)e.value=S[k]});['font','bfont','qfont'].forEach(k=>document.fonts.load('20px "'+S[k]+'"'))};
const VIDS=new Set();
const QC={1:['#f6f2ec','#1b2a4a'],2:['#a73a14','#f6f2ec'],3:['#efe6d8','#8c1f12']};
const grid=(c,r,x,y,W,H,g)=>{const cw=(W-g*(c-1))/c,ch=(H-g*(r-1))/r,o=[];for(let j=0;j<r;j++)for(let i=0;i<c;i++)o.push({x:x+i*(cw+g),y:y+j*(ch+g),w:cw,h:ch});return o};
const std=(w,h)=>[['title',w/2,h*.045,.032],['foot',w/2,h*.965,.02]];
const LAY={
oval:['Bingkai',(w,h)=>{const rx=w*.34,ry=Math.min(h*.36,rx*1.3),cy=h*.54;return{c:[{x:w/2-rx,y:cy-ry,w:rx*2,h:ry*2,f:1}],t:[['title',w/2,h*.075,.05],['sub',w/2,h*.11,.022],['foot',w/2,h*.95,.022]]}}],
g4:['Kolase 4',(w,h)=>({c:grid(2,2,w*.04,h*.09,w*.92,h*.84,w*.02),t:std(w,h)})],
g6:['Kolase 6',(w,h)=>({c:grid(2,3,w*.04,h*.09,w*.92,h*.84,w*.02),t:std(w,h)})],
s3:['Strip 3',(w,h)=>{const g=w*.012,m=w*.05,cw=(w-2*m-2*g)/3,ch=Math.min(cw*1.45,h*.5);return{c:grid(3,1,m,h*.46-ch/2,w-2*m,ch,g),t:[['foot',w/2,h*.15,.022],['title',w/2,h*.78,.05],['sub',w/2,h*.82,.022]]}}],
mos:['Mosaik',(w,h)=>{const s=Math.min(w,h)/3,gx=(w-3*s)/2,gy=(h-3*s)/2,P=[[0,0],[2,0],[1,1],[0,2],[2,2]],mx=gx+s*1.5,mw=s*.85;return{c:P.map(([i,j])=>({x:gx+i*s,y:gy+j*s,w:s,h:s})),t:[['title',mx,gy+s*.42,.03,mw],['sub',mx,gy+s*.42+w*.04,.016,mw],['foot',mx,gy+s*2.5,.016,mw]]}}],
duo:['Trio',(w,h)=>{const cw=w*.29,y=h*.3,ch=h*.34;return{c:[{x:w*.04,y,w:cw,h:ch},{x:w*.355,y,w:cw,h:ch},{x:w*.67,y,w:cw,h:ch,f:1}],t:[['foot',w/2,h*.8,.022],['title',w/2,h*.84,.04],['sub',w/2,h*.88,.02]]}}],
l3:['Kiri besar',(w,h)=>({c:[{x:w*.07,y:h*.2,w:w*.45,h:h*.6},{x:w*.55,y:h*.06,w:w*.4,h:h*.42},{x:w*.55,y:h*.52,w:w*.4,h:h*.42}],t:[['title',w*.295,h*.88,.03,w*.42],['sub',w*.295,h*.92,.018,w*.42]]})],
t4:['Atas + 3',(w,h)=>({c:[{x:0,y:0,w,h:h*.52},...grid(3,1,w*.08,h*.62,w*.84,h*.3,w*.015)],t:[['title',w/2,h*.575,.035],['foot',w/2,h*.965,.02]]})],
v2:['Atas bawah',(w,h)=>({c:grid(1,2,0,0,w,h,w*.008),t:[]})],
g9:['Kolase 9',(w,h)=>({c:grid(3,3,w*.03,h*.04,w*.94,h*.92,w*.01),t:[]})],
one:['Satu foto',(w,h)=>({c:[{x:w*.1,y:h*.12,w:w*.8,h:h*.76}],t:std(w,h)})],
full:['Foto penuh',(w,h)=>({c:[{x:0,y:0,w,h}],t:[['title',w/2,h*.92,.04],['sub',w/2,h*.955,.02]]})],
stair:['Tangga',(w,h)=>({c:[{x:w*.5,y:0,w:w*.5,h:h*.33},{x:w*.35,y:h*.33,w:w*.65,h:h*.34},...grid(3,1,w*.18,h*.67,w*.82,h*.33,0)],t:[['title',w*.25,h*.2,.03,w*.4],['sub',w*.25,h*.235,.016,w*.4]]})],
tiles6:['Kotak teks',(w,h)=>{const m=w*.1,g=w*.028,cw=(w-2*m-2*g)/3,c=grid(3,2,m,h*.32,w-2*m,cw*2+g,g);c[2].q=1;c[4].q=2;return{c,t:[['sub',w/2,h*.1,.026],['title',w/2,h*.17,.06,w*.8]],l:[['wl',w*.2,h*.92,w*.8,h*.92,.022]]}},{bg:'#0e1f45',txt:'#f7f4ee'}],
stag2:['Dua potret',(w,h)=>({c:[{x:w*.487,y:h*.149,w:w*.305,h:h*.36},{x:w*.25,y:h*.514,w:w*.245,h:h*.365}],t:[],l:[['wl',w*.2,h*.155,w*.2,h*.44,.02,'right'],['wr',w*.77,h*.58,w*.77,h*.87,.02,'left']]}),{bg:'#0c1a3d',txt:'#e8ecf5'}],
ticket:['Tiket',(w,h)=>({d:[[w*.315,h*.17,w*.385,h*.672,'#ece4da','tk']],c:[{x:w*.348,y:h*.256,w:w*.314,h:h*.34}],t:[],qp:[[w*.4,h*.63,w*.27,w*.024,'#1d1d1d','left',1]],l:[['wl',w*.235,h*.357,w*.235,h*.64,.02,'right'],['wr',w*.785,h*.357,w*.785,h*.64,.02,'left']]}),{bg:'#0a1020',txt:'#f1f1f1'}],
stamp2:['Perangko 2',(w,h)=>({c:[{x:w*.112,y:h*.31,w:w*.326,h:h*.386,f:1},{x:w*.567,y:h*.31,w:w*.326,h:h*.386,f:1,q:3}],t:[],l:[['wl',w*.2,h*.15,w*.8,h*.15,.02],['wl',w*.2,h*.85,w*.8,h*.85,.02]]}),{shape:'rect',bstyle:'stamp',fc:'#efe6d8',fw:.1,bg:'#0b1a3f',txt:'#f4f1ea'}],
spread:['Buku terbuka',(w,h)=>({d:[[w*.105,h*.305,w*.79,h*.39,'#ffffff']],c:[{x:w*.213,y:h*.428,w:w*.183,h:h*.145},{x:w*.5,y:h*.31,w:w*.385,h:h*.378}],t:[],l:[['wl',w*.3,h*.247,w*.75,h*.247,.026]]}),{bg:'#0a0a0a',txt:'#f4f4f4'}],
half:['Separuh',(w,h)=>({d:[[0,0,w,h*.514,'#e0d9d2']],c:[{x:w*.3,y:h*.108,w:w*.4,h:w*.4},{x:0,y:h*.514,w,h:h*.486}],t:[]}),{bg:'#0a0a0a'}],
overlap:['Tumpuk',(w,h)=>({d:[[0,0,w,h*.5,'#ede4db']],c:[{x:0,y:h*.5,w,h:h*.5},{x:w*.25,y:h*.25,w:w*.5,h:h*.516,f:1}],t:[],qp:[[w*.1,h*.6,w*.3,w*.05,'#f5efe6','left',1]],l:[['wl',w*.21,h*.158,w*.21,h*.44,.02,'right','#1a1f33'],['wr',w*.79,h*.585,w*.79,h*.875,.02,'left','#f4f1ea']]}),{shape:'rect',bstyle:'solid',fc:'#050505',fw:.012,bg:'#0a0a0a'}],
stamp1:['Perangko 1',(w,h)=>({d:[[0,0,w*.5,h,'#0b0b0b'],[w*.5,0,w*.5,h,'bg']],c:[{x:w*.287,y:h*.267,w:w*.437,h:h*.52,f:1}],t:[]}),{shape:'rect',bstyle:'stamp',fc:'#f3f1ed',fw:.14,bg:'#10224d'}],
reel3:['Reel 3 kolom',(w,h)=>({c:grid(3,1,0,0,w,h,w*.012),t:[]}),{trans:'reel',bg:'#0a0a0a'}],
sam2:['Sambung 2 slide',(w,h)=>{const u=w/2,P=(i,x,y,a,b)=>({x:(i+x)*u,y:y*h,w:a*u,h:b*h});return{c:[P(0,.013,.289,.173,.194),P(0,.198,.155,.603,.18),P(0,.198,.344,.603,.5),P(0,.814,.221,.46,.241),P(1,0,.5,.4,.35),P(1,.54,.39,.445,.33),P(1,.765,.79,.22,.18)],t:[['title',u*.115,h*.7,.045,h*.42,Math.PI/2]]}},{bg:'#fffcf6',txt:'#1c1c1c',pano:2}],
sam3:['Sambung 3 slide',(w,h)=>{const u=w/3,P=(i,x,y,a,b)=>({x:(i+x)*u,y:y*h,w:a*u,h:b*h});return{c:[P(0,.013,.289,.173,.194),P(0,.198,.155,.603,.18),P(0,.198,.344,.603,.5),P(0,.814,.221,.46,.241),P(1,0,.5,.4,.35),P(1,.38,.1,.5,.36),P(1,.76,.56,.5,.3),P(2,.34,.12,.5,.33),P(2,.34,.47,.5,.38)],t:[['title',u*.115,h*.7,.045,h*.42,Math.PI/2]]}},{bg:'#fffcf6',txt:'#1c1c1c',pano:3}],
noir:['Bingkai hitam',(w,h)=>({c:[{x:w*.207,y:h*.129,w:w*.586,h:h*.658,f:1}],t:[],qp:[[w*.5,h*.838,w*.58,w*.0185,S.txt,'center',1]]}),{shape:'rect',bstyle:'solid',fc:'#ffffff',fw:.008,bg:'#000000',txt:'#ffffff',font:'Bodoni Moda',bfont:'EB Garamond',qfont:'EB Garamond',ls:0}],
edit6:['Editorial 6',(w,h)=>({d:[[w*.368,h*.077,w*.26,h*.004,'txt'],[w*.368,h*.925,w*.26,h*.004,'txt']],c:grid(3,2,w*.131,h*.157,w*.738,h*.543,w*.0105),t:[['title',w/2,h*.775,.058,w*.6,0,'center','font']],qp:[[w*.082,h*.808,w*.84,w*.0175,S.txt,'left',1]]}),{bg:'#ffffff',txt:'#0a0a0a',font:'Bodoni Moda',bfont:'EB Garamond',qfont:'EB Garamond',ls:0}],
poster:['Poster teks',(w,h)=>({c:[{x:0,y:0,w,h}],t:[['title',w*.095,h*.145,.062,w*.7,0,'left','font',S.txt],['sub',w*.79,h*.125,.03,w*.2,0,'left','font',S.txt],['foot',w*.095,h*.9,.052,w*.4,0,'left','font',S.txt]],qp:[[w*.095,h*.235,w*.48,w*.0135,S.txt,'left',1]]}),{bg:'#000000',txt:'#ffffff',font:'Bodoni Moda',bfont:'EB Garamond',qfont:'EB Garamond',ls:0}],
ruang:['Ruang teks',(w,h)=>{const pw=w*.246,ph=h*.276,P=(x,y)=>({x:w*x,y:h*y,w:pw,h:ph});return{c:[P(.456,.072),P(.716,.072),P(.085,.363),P(.345,.363),P(.457,.654),P(.719,.654)],t:[['sub',w*.245,h*.075,.0115,w*.35,0,'center','bfont',S.txt],['title',w*.245,h*.19,.03,w*.4,0,'center','font',S.txt],['foot',w*.245,h*.295,.0105,w*.35,0,'center','bfont',S.txt]],qp:[[w*.8,h*.5,w*.27,w*.0112,S.txt,'center',0],[w*.25,h*.83,w*.3,w*.0112,S.txt,'center',0,2]]}},{bg:'#2a0000',txt:'#f6ece6',font:'Bodoni Moda',bfont:'EB Garamond',qfont:'EB Garamond',ls:0}],
hijau:['Dua foto + kutipan',(w,h)=>({d:[[w*.3,h*.852,w*.405,h*.0012,'txt']],c:[{x:w*.08,y:h*.269,w:w*.411,h:h*.462},{x:w*.51,y:h*.269,w:w*.411,h:h*.462}],t:[['title',w/2,h*.812,.058,w*.6,0,'center','font']],qp:[[w*.5,h*.868,w*.62,w*.0175,S.txt,'center',1]]}),{bg:'#3e4a31',txt:'#f4f1ea',font:'Bodoni Moda',bfont:'EB Garamond',qfont:'EB Garamond',ls:0}],
v3:['Tumpuk 3',(w,h)=>({c:grid(1,3,0,0,w,h,w*.004),t:[]}),{bg:'#ffffff'}],
v4:['Tumpuk 4',(w,h)=>({c:grid(1,4,0,0,w,h,w*.004),t:[]}),{bg:'#ffffff'}],
h2:['Kiri kanan',(w,h)=>({c:grid(2,1,0,0,w,h,w*.004),t:[]}),{bg:'#ffffff'}],
b21:['1 besar + 2',(w,h)=>({c:[{x:0,y:0,w,h:h*.6-w*.002},...grid(2,1,0,h*.6+w*.002,w,h*.4-w*.002,w*.004)],t:[]}),{bg:'#ffffff'}],
b12:['2 + 1 lebar',(w,h)=>({c:[...grid(2,1,0,0,w,h*.4-w*.002,w*.004),{x:0,y:h*.4+w*.002,w,h:h*.6-w*.002}],t:[]}),{bg:'#ffffff'}]
};

LAY.g4a=['Slideshow 4',LAY.g4[1]];
const TR=['fade','slide','up','zoom','wipe','left','down','zoomout','wipev','reel'];
const ease=p=>p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;

function tx(k,x,y,f,mw,rot,al,fk,col){
  const s=S[k];if(!s)return;mw=mw||S.bw*.9;
  let fs=f*S.ts*S.bw;const fam=S[fk||(k=='title'?'font':'bfont')],Ls=s.split('|'),hv=k=='title'||fk=='font';
  const set=()=>{ctx.font=(hv?'':'500 ')+fs+'px "'+fam+'",serif';ctx.letterSpacing=(fs*S.ls)+'px'};
  const wid=()=>Math.max(...Ls.map(l=>ctx.measureText(l).width));
  set();while(wid()>mw&&fs>8){fs-=2;set()}TXB.push({k,x,y,w:wid(),h:Ls.length*fs*1.08,rot,al:al||'center'});
  ctx.fillStyle=col||(k=='title'?S.txt:S.ac);ctx.textAlign=al||'center';ctx.textBaseline='middle';
  const lh=fs*1.08,y0=-(Ls.length-1)*lh/2;
  ctx.save();ctx.translate(x,y);if(rot)ctx.rotate(rot);Ls.forEach((l,i)=>ctx.fillText(l,0,y0+i*lh));ctx.restore();
}

const GR=(()=>{const c=document.createElement('canvas');c.width=c.height=200;const x=c.getContext('2d'),d=x.createImageData(200,200);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0);return c})();
function drawWM(ox){const w=S.bw,h=S.bh,sw=w*S.wms,sh=sw*WM.height/WM.width,m=w*.04,p=S.wmp;const x=ox+(p[1]=='l'?m:p[1]=='r'?w-sw-m:(w-sw)/2),y=p[0]=='t'?m:p[0]=='b'?h-sh-m:(h-sh)/2;ctx.save();ctx.globalAlpha=S.wmo;ctx.drawImage(WM,x,y,sw,sh);ctx.restore()}
let WVP=null;
function weavePat(){if(!WVP){const c=document.createElement('canvas');c.width=c.height=6;const g=c.getContext('2d');g.fillStyle='rgba(0,0,0,.11)';g.fillRect(0,0,6,2);g.fillStyle='rgba(255,255,255,.08)';g.fillRect(0,3,6,1);g.fillStyle='rgba(0,0,0,.11)';g.fillRect(0,0,2,6);g.fillStyle='rgba(255,255,255,.07)';g.fillRect(3,0,1,6);WVP=ctx.createPattern(c,'repeat')}return WVP}
function envBack(x,y,w,h,col){
  const bt=y+h*.36;
  ctx.save();ctx.shadowColor='#0007';ctx.shadowBlur=w*.03;ctx.shadowOffsetY=w*.012;
  ctx.fillStyle='#d9c8b9';ctx.beginPath();ctx.moveTo(x+w*.04,bt+2);
  ctx.bezierCurveTo(x+w*.01,y+h*.2,x+w*.16,y+h*.1,x+w*.27,y+h*.17);
  ctx.bezierCurveTo(x+w*.3,y+h*.0,x+w*.7,y+h*.0,x+w*.73,y+h*.17);
  ctx.bezierCurveTo(x+w*.84,y+h*.1,x+w*.99,y+h*.2,x+w*.96,bt+2);
  ctx.closePath();ctx.fill();ctx.shadowColor='transparent';
  ctx.strokeStyle=col;ctx.lineJoin='round';ctx.lineWidth=w*.045;ctx.stroke();
  ctx.lineCap='round';ctx.setLineDash([0,w*.028]);ctx.lineWidth=w*.014;ctx.strokeStyle='#d9c8b9';ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle=col;ctx.fillRect(x,bt,w,y+h-bt);
  ctx.restore();
}
function envFront(x,y,w,h,col){
  const bt=y+h*.36,bb=y+h;
  ctx.save();ctx.fillStyle='#e6dac4';
  ctx.beginPath();ctx.moveTo(x,bt);ctx.lineTo(x+w*.53,y+h*.74);ctx.lineTo(x,bb);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.moveTo(x+w,bt);ctx.lineTo(x+w*.47,y+h*.74);ctx.lineTo(x+w,bb);ctx.closePath();ctx.fill();
  ctx.fillStyle=col;ctx.shadowColor='#0005';ctx.shadowBlur=w*.02;ctx.shadowOffsetY=-w*.006;
  ctx.beginPath();ctx.moveTo(x,bb);ctx.lineTo(x,y+h*.86);
  ctx.bezierCurveTo(x+w*.1,y+h*.7,x+w*.3,y+h*.74,x+w*.5,y+h*.62);
  ctx.bezierCurveTo(x+w*.7,y+h*.74,x+w*.9,y+h*.7,x+w,y+h*.86);ctx.lineTo(x+w,bb);ctx.closePath();ctx.fill();
  ctx.restore();
}
function dec(a){
  const[x,y,w,h,c,k]=a;
  if(k=='gr'||k=='grt'){const g=ctx.createLinearGradient(0,y,0,y+h),z='rgba(0,0,0,0)';g.addColorStop(0,k=='gr'?z:c);g.addColorStop(1,k=='gr'?c:z);ctx.fillStyle=g;ctx.fillRect(x,y,w,h);return}
  const col=c=='bg'?S.bg:c=='txt'?S.txt:c;
  if(k=='ln'){ctx.save();ctx.strokeStyle=col;ctx.lineWidth=a[6]||1.5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w,y+h);ctx.stroke();ctx.restore();return}
  if(k=='bx'){ctx.save();ctx.strokeStyle=col;ctx.lineWidth=a[6]||1.5;ctx.strokeRect(x,y,w,h);ctx.restore();return}
  if(k=='rot'){ctx.save();ctx.translate(x+w/2,y+h/2);ctx.rotate((a[6]||0)*Math.PI/180);if(a[7]){ctx.shadowColor='#0007';ctx.shadowBlur=w*.03;ctx.shadowOffsetY=w*.012}ctx.fillStyle=col;ctx.fillRect(-w/2,-h/2,w,h);ctx.restore();return}
  if(k=='wv'){ctx.fillStyle=col;ctx.fillRect(x,y,w,h);ctx.fillStyle=weavePat();ctx.fillRect(x,y,w,h);return}
  if(k=='nz'){ctx.fillStyle=col;ctx.fillRect(x,y,w,h);ctx.save();ctx.globalAlpha=.55;ctx.globalCompositeOperation='overlay';ctx.fillStyle=ctx.createPattern(GR,'repeat');ctx.fillRect(x,y,w,h);ctx.restore();return}
  if(k=='envb'){envBack(x,y,w,h,col);return}
  if(k=='envf'){envFront(x,y,w,h,col);return}
  ctx.fillStyle=col;ctx.beginPath();
  if(k=='tk'){const rr=w*.045,f=y+h*.82;ctx.moveTo(x,y);ctx.lineTo(x+w,y);ctx.lineTo(x+w,f-rr);ctx.arc(x+w,f,rr,-1.5708,1.5708,true);ctx.lineTo(x+w,y+h);ctx.lineTo(x,y+h);ctx.lineTo(x,f+rr);ctx.arc(x,f,rr,1.5708,-1.5708,true);ctx.closePath()}
  else ctx.rect(x,y,w,h);
  ctx.fill();
}
function lst(k,x0,y0,x1,y1,f,al,col){
  const a=(S[k]||'').split('|').map(z=>z.trim()).filter(Boolean),n=a.length;if(!n)return;
  ctx.font='500 '+f*S.bw+'px "'+S.bfont+'",serif';ctx.letterSpacing='0px';ctx.fillStyle=col||S.txt;ctx.textAlign=al||'center';ctx.textBaseline='middle';
  a.forEach((z,i)=>{const q=n>1?i/(n-1):.5;ctx.fillText(z,x0+(x1-x0)*q,y0+(y1-y0)*q)});
}
function qtx(x,y,mw,fs,col,al,top,n){
  const s=n==2?S.quote2:S.quote;if(!s)return;
  ctx.font='500 '+fs+'px "'+S.qfont+'",serif';ctx.letterSpacing='0px';
  const L=[];
  s.split('|').forEach(seg=>{let cu='';seg.split(' ').forEach(wd=>{const t=cu?cu+' '+wd:wd;if(ctx.measureText(t).width>mw&&cu){L.push(cu);cu=wd}else cu=t});L.push(cu)});
  const lh=fs*1.15,y0=top?y:y-(L.length-1)*lh/2;
  TXB.push({k:n==2?'quote2':'quote',x,y:y0+(L.length-1)*lh/2,w:Math.min(mw,Math.max(...L.map(l=>ctx.measureText(l).width))),h:L.length*lh,rot:0,al:al||'center'});
  ctx.fillStyle=col;ctx.textAlign=al;ctx.textBaseline='middle';L.forEach((l,i)=>ctx.fillText(l,x,y0+i*lh));
}
function px(r,d,np){
  const{x,y,w,h}=r;let a=w/2,b=h/2;const cx=x+a,cy=y+b,s=r.sp||S.shape,pb=np?0:(r.pb||0)*h;
  ctx.beginPath();if(s=='circle')a=b=Math.min(a,b);
  if(s=='oval'||s=='circle')ctx.ellipse(cx,cy,a+d,b+d,0,0,7);
  else if(s=='heart'){for(let k=0;k<=64;k++){const q=k/64*6.2832,X=16*Math.sin(q)**3,Y=13*Math.cos(q)-5*Math.cos(2*q)-2*Math.cos(3*q)-Math.cos(4*q);ctx.lineTo(cx+(a+d)*X/16,cy-(b+d)*(Y+2.5)/14.5)}ctx.closePath()}
  else if(s=='hexa'||s=='octa'||s=='diamond'){const n=s=='hexa'?6:s=='octa'?8:4,o=s=='hexa'?-1.5708:s=='octa'?.3927:0,k2=1/Math.cos(Math.PI/n);for(let k=0;k<n;k++){const q=o+k/n*6.2832;ctx.lineTo(cx+(a+d*k2)*Math.cos(q),cy+(b+d*k2)*Math.sin(q))}ctx.closePath()}
  else if(s=='arch'){ctx.moveTo(x-d,y+h+d+pb);ctx.lineTo(x-d,y+a);ctx.arc(cx,y+a,a+d,Math.PI,0);ctx.lineTo(x+w+d,y+h+d+pb);ctx.closePath()}
  else if(s=='rounded')ctx.roundRect(x-d,y-d,w+2*d,h+2*d+pb,Math.min(w,h)*(r.rr||.14)+d);
  else ctx.rect(x-d,y-d,w+2*d,h+2*d+pb);
}
function rotWrap(r,fn){
  if(!r.rot){fn();return}
  const cx=r.x+r.w/2,cy=r.y+r.h/2;ctx.save();ctx.translate(cx,cy);ctx.rotate(r.rot*Math.PI/180);ctx.translate(-cx,-cy);
  try{fn()}finally{ctx.restore()}
}
function holeOf(c){
  const W=c.width,H=c.height;let d;try{d=c.getContext('2d').getImageData(0,0,W,H).data}catch(e){return{cx:W/2,cy:H/2,w:W,h:H,hole:0}}
  const A=(px,py)=>d[(py*W+px)*4+3],T=24,cx=W>>1,cy=H>>1;
  if(A(cx,cy)>T)return{cx:W/2,cy:H/2,w:W,h:H,hole:0};
  let l=cx,r=cx,t=cy,b=cy;
  while(l>0&&A(l-1,cy)<=T)l--;while(r<W-1&&A(r+1,cy)<=T)r++;
  while(t>0&&A(cx,t-1)<=T)t--;while(b<H-1&&A(cx,b+1)<=T)b++;
  return{cx:(l+r)/2,cy:(t+b)/2,w:Math.max(1,r-l+1),h:Math.max(1,b-t+1),hole:1};
}
function frameHole(im){return im._ho||(im._ho=holeOf(im))}
/* kotak gambar frame PNG: bentuk tidak gepeng, lubang frame pas di dalam kotak foto */
function frameBox(r,fr){
  fr=fr||FR;const ho=frameHole(fr),z=S.fz;
  const s=ho.hole?Math.min(r.w/ho.w,r.h/ho.h)*z:Math.max(r.w/fr.width,r.h/fr.height)*z;
  const w=fr.width*s,h=fr.height*s;
  return[r.x+r.w/2-ho.cx*s+(S.frx||0),r.y+r.h/2-ho.cy*s+(S.fry||0),w,h];
}
function frame(r){
  const st=r.bs||S.bstyle;if(st=='none')return;const th=r.w*(r.fw||S.fw),col=r.fc||S.fc;
  ctx.save();ctx.fillStyle=ctx.strokeStyle=col;
  if(st=='double'){ctx.lineWidth=Math.max(2,th*.12);px(r,th*.35);ctx.stroke();px(r,th);ctx.stroke()}
  else if(st=='stamp'){
    const M=ctx,o=oc.getContext('2d');
    if(oc.width!=cv.width||oc.height!=cv.height){oc.width=cv.width;oc.height=cv.height}else o.clearRect(0,0,oc.width,oc.height);
    ctx=o;o.globalCompositeOperation='source-over';o.fillStyle=col;px(r,th);o.fill();
    o.globalCompositeOperation='destination-out';o.lineCap='round';o.lineWidth=th*.7;o.setLineDash([0,th*1.2]);px(r,th);o.stroke();
    ctx=M;M.shadowColor='#0006';M.shadowBlur=20;M.shadowOffsetY=6;M.drawImage(oc,0,0);
  }
  else if(st=='renda'){
    const M=ctx,o=oc.getContext('2d');
    if(oc.width!=cv.width||oc.height!=cv.height){oc.width=cv.width;oc.height=cv.height}else o.clearRect(0,0,oc.width,oc.height);
    ctx=o;o.globalCompositeOperation='source-over';o.fillStyle=col;px(r,th);o.fill();
    o.lineCap='round';o.strokeStyle=col;o.setLineDash([0,th*.6]);o.lineWidth=th*.8;px(r,th);o.stroke();
    o.globalCompositeOperation='destination-out';
    o.setLineDash([0,th*.74]);o.lineWidth=th*.3;px(r,th*.62);o.stroke();
    o.setLineDash([0,th*.46]);o.lineWidth=th*.13;px(r,th*.27);o.stroke();
    o.setLineDash([]);o.globalCompositeOperation='source-over';
    ctx=M;M.shadowColor='#0005';M.shadowBlur=16;M.shadowOffsetY=5;M.drawImage(oc,0,0);
  }
  else if(st=='gold'||st=='goldline'){
    const g=ctx.createLinearGradient(r.x,r.y,r.x+r.w,r.y+r.h);
    [['0','#8a6a1f'],['.25','#f6e3a0'],['.5','#b58a2c'],['.75','#fff2bd'],['1','#8a6a1f']].forEach(a=>g.addColorStop(+a[0],a[1]));
    ctx.fillStyle=ctx.strokeStyle=g;
    if(st=='gold'){ctx.shadowColor='#0007';ctx.shadowBlur=30;ctx.shadowOffsetY=8;px(r,th);ctx.fill();ctx.shadowColor='transparent';
      ctx.strokeStyle='rgba(80,50,5,.6)';ctx.lineWidth=Math.max(2,th*.07);px(r,th*.5);ctx.stroke();px(r,0);ctx.stroke()}
    else{ctx.lineWidth=Math.max(3,th*.13);px(r,th*.4);ctx.stroke();px(r,th*.95);ctx.stroke()}
  }
  else if(st=='line'){ctx.lineWidth=Math.max(2,th*.1);px(r,th*.6);ctx.stroke()}
  else if(st=='glow'){ctx.lineWidth=Math.max(3,th*.14);ctx.shadowColor=col;ctx.shadowBlur=th*1.2;px(r,th*.6);ctx.stroke();ctx.stroke()}
  else if(st=='dots'){ctx.lineCap='round';ctx.lineWidth=th*.35;ctx.setLineDash([0,th*.7]);px(r,th*.7);ctx.stroke()}
  else{
    ctx.shadowColor='#0007';ctx.shadowBlur=30;ctx.shadowOffsetY=8;px(r,th);ctx.fill();ctx.shadowColor='transparent';
    if(st=='scallop'){ctx.lineCap='round';ctx.lineWidth=th*.8;ctx.setLineDash([0,th*.75]);px(r,th);ctx.stroke()}
  }
  ctx.restore();
}

function fstr(f){return'grayscale('+f.bw+') brightness('+f.br+') contrast('+f.ct+')'+(f.sa!=null&&f.sa!==1?' saturate('+f.sa+')':'')+(f.se?' sepia('+f.se+')':'')+(f.hr?' hue-rotate('+f.hr+'deg)':'')}
function ph(img,r,c,ox,oy,sc,al){
  if(!img||!img.width)return;
  const rt=(c.rt||0)%4,sw=rt%2,iw=sw?img.height:img.width,ih=sw?img.width:img.height;
  const k=Math.max(r.w/iw,r.h/ih)*c.zoom*sc,w=img.width*k,h=img.height*k;
  const cx=r.x+r.w/2+c.ox*r.w+ox,cy=r.y+r.h/2+c.oy*r.h+oy;
  ctx.globalAlpha=al;if(c.fl)ctx.filter=fstr(c.fl);
  ctx.save();ctx.translate(cx,cy);if(rt)ctx.rotate(rt*Math.PI/2);if(c.fx||c.fy)ctx.scale(c.fx?-1:1,c.fy?-1:1);
  ctx.drawImage(img,-w/2,-h/2,w,h);ctx.restore();
  ctx.filter='none';ctx.globalAlpha=1;
}

function path(r){if(r.f)px(r,0,1);else{ctx.beginPath();ctx.rect(r.x,r.y,r.w,r.h)}}
/* bingkai aktif untuk kotak ke-i: pilihan per kotak (cells[i].fr) menang, lalu opsi semua kotak, lalu bawaan template */
function frOn(i){const r=R[i],c=cells[i];if(!r)return 0;if(S.fall)return 1;return c&&c.fr!=null?c.fr:(r.f?1:0)}

function vs(o,key,main){
  if(!o||!o._v)return;o._f=FRM;
  if(main&&o._k!==key){o._k=key;try{o.currentTime=o.a}catch(e){}}
  if(o.paused)o.play().catch(()=>{});
  if(o.currentTime>=o.b-.04||o.currentTime<o.a-.05){try{o.currentTime=o.a}catch(e){}}
}
const MK=document.createElement('canvas');
function maskCell(r,i,t){
  const M=ctx,W=Math.max(2,Math.round(r.w)),H=Math.max(2,Math.round(r.h));
  if(MK.width!=W||MK.height!=H){MK.width=W;MK.height=H}
  const o=MK.getContext('2d');o.setTransform(1,0,0,1,0,0);o.clearRect(0,0,W,H);
  ctx=o;ctx.save();ctx.translate(-r.x,-r.y);
  try{cell0(Object.assign({},r,{mk:0}),i,t)}finally{ctx.restore();ctx=M}
  const lines=(S.title||'LOVE').split('|'),fam='"Alfa Slab One","Rozha One",Impact,serif';
  o.globalCompositeOperation='destination-in';o.fillStyle='#000';o.textAlign='center';o.textBaseline='middle';o.letterSpacing='0px';
  let fs=H/lines.length/.74;const set=()=>{o.font=fs+'px '+fam};set();
  while(Math.max(...lines.map(l=>o.measureText(l).width))>W*.99&&fs>6){fs*=.97;set()}
  const lh=fs*.78;lines.forEach((l,k)=>o.fillText(l,W/2,H/2+(k-(lines.length-1)/2)*lh+fs*.03));
  o.globalCompositeOperation='source-over';
  M.drawImage(MK,r.x,r.y);
}
function cell(r,i,t){if(r.mk)return maskCell(r,i,t);return cell0(r,i,t)}
function cell0(r,i,t){
  const c=cells[i],n=c.imgs.length;
  ctx.save();path(r);ctx.clip();
  if(r.q){const Q=QC[r.q];ctx.fillStyle=Q[0];ctx.fillRect(r.x,r.y,r.w,r.h);qtx(r.x+r.w/2,r.y+r.h/2,r.w*.8,r.w*.13,Q[1],'center')}
  else if(!n){
    ctx.fillStyle='rgba(255,255,255,.07)';ctx.fillRect(r.x,r.y,r.w,r.h);
    if(!exporting){ctx.fillStyle=S.ac;ctx.font='300 '+r.w*.2+'px Jost,sans-serif';ctx.letterSpacing='0px';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('+',r.x+r.w/2,r.y+r.h/2)}
  }else{
    const bt=S.beat&&MUS&&SWL.length>2,lt=bt?t:t-i*S.stag;let idx=0,p=1,prev=0,sl=0;
    if(lt>0&&n>1){const[slot,loc,td]=slotOf(lt,i,bt);sl=slot;idx=slot%n;prev=(idx+n-1)%n;if(slot>0)p=Math.min(1,loc/td)}
    const B=c.imgs[idx];vs(B,i+':'+sl,1);if(p<1)vs(c.imgs[prev],0,0);
    if(p>=1)ph(B,r,c,0,0,1,1);
    else{
      const A=c.imgs[prev],e=ease(p),W=r.w,H=r.h;
      switch(B&&B.tr?B.tr:(S.trans=='rand'?TR[Math.floor(((Math.sin(i*12.9898+sl*78.233)*43758.5453)%1+1)%1*TR.length)]:S.trans)){
        case'fade':ph(A,r,c,0,0,1,1);ph(B,r,c,0,0,1,e);break;
        case'slide':ph(A,r,c,-e*W,0,1,1);ph(B,r,c,(1-e)*W,0,1,1);break;
        case'up':ph(A,r,c,0,-e*H,1,1);ph(B,r,c,0,(1-e)*H,1,1);break;
        case'zoom':ph(A,r,c,0,0,1,1);ph(B,r,c,0,0,1.4-.4*e,e);break;
        case'left':ph(A,r,c,e*W,0,1,1);ph(B,r,c,-(1-e)*W,0,1,1);break;
        case'down':ph(A,r,c,0,e*H,1,1);ph(B,r,c,0,-(1-e)*H,1,1);break;
        case'zoomout':ph(B,r,c,0,0,1,1);ph(A,r,c,0,0,1+.4*e,1-e);break;
        case'wipev':ph(A,r,c,0,0,1,1);ctx.save();ctx.beginPath();ctx.rect(r.x,r.y,W,H*e);ctx.clip();ph(B,r,c,0,0,1,1);ctx.restore();break;
        case'reel':{const d=i%2?-1:1,g=H*.03,e2=1-Math.pow(1-p,3);ph(A,r,c,0,-d*e2*(H+g),1,1);ph(B,r,c,0,d*(1-e2)*(H+g),1,1);break}
        case'wipe':ph(A,r,c,0,0,1,1);ctx.save();ctx.beginPath();ctx.rect(r.x,r.y,W*e,H);ctx.clip();ph(B,r,c,0,0,1,1);ctx.restore();break;
      }
    }
  }
  ctx.restore();
}

function draw(t){
  TXB.length=0;if(S.beat&&MUS)ensureSW();
  const w=cv.width,h=cv.height,L=LAY[S.lay][1](w,h);R=L.c;R.forEach((r,i)=>{const g=cells[i]&&cells[i].g;if(g){r.x+=g.dx*w;r.y+=g.dy*h;r.w=Math.max(20,r.w+g.dw*w);r.h=Math.max(20,r.h+g.dh*h);if(g.dr)r.rot=(r.rot||0)+g.dr}});
  if(BG){const k=Math.max(w/BG.width,h/BG.height);ctx.drawImage(BG,(w-BG.width*k)/2,(h-BG.height*k)/2,BG.width*k,BG.height*k);ctx.fillStyle='rgba(0,0,0,'+S.dim+')';ctx.fillRect(0,0,w,h)}else{ctx.fillStyle=S.bg;ctx.fillRect(0,0,w,h);
  const g=ctx.createRadialGradient(w/2,h*.4,0,w/2,h*.4,Math.max(w,h)*.8);
  g.addColorStop(0,'rgba(255,255,255,.07)');g.addColorStop(1,'rgba(0,0,0,.25)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h)}
  if(S.grain>0){ctx.save();ctx.globalAlpha=S.grain*.3;ctx.globalCompositeOperation='overlay';ctx.fillStyle=ctx.createPattern(GR,'repeat');ctx.fillRect(0,0,w,h);ctx.restore()}
  (L.d||[]).forEach(dec);L.t.forEach(a=>tx(...a));(L.l||[]).forEach(a=>lst(...a));
  R.forEach((r,i)=>{if(r.hid)return;const on=frOn(i);rotWrap(r,()=>{if(on&&!FR)frame(r);cell(r,i,t)});if(on&&FR){const b=frameBox(r);ctx.drawImage(FR,b[0],b[1],b[2],b[3])}});
  (L.d2||[]).forEach(dec);
  (L.qp||[]).forEach(a=>qtx(...a));
  items.forEach(a=>drawItem(a,!exporting&&items[isel]===a));
  if(WM){const n=S.pano>1?S.pano:1;for(let i=0;i<n;i++)drawWM(i*S.bw)}
  if(!exporting&&S.safe){const n=S.pano>1?S.pano:1;ctx.fillStyle='rgba(255,60,60,.16)';for(let i=0;i<n;i++){ctx.fillRect(i*S.bw,0,S.bw,h*.13);ctx.fillRect(i*S.bw,h*.82,S.bw,h*.18)}}
  if(!exporting&&S.pano>1){const u=w/S.pano;ctx.save();ctx.setLineDash([16,12]);ctx.lineWidth=3;ctx.strokeStyle='rgba(201,178,124,.75)';for(let i=1;i<S.pano;i++){ctx.beginPath();ctx.moveTo(i*u,0);ctx.lineTo(i*u,h);ctx.stroke()}ctx.restore()}
  if(!exporting&&R[sel]&&!R[sel].hid){ctx.save();ctx.setLineDash([14,10]);ctx.lineWidth=4;ctx.strokeStyle=S.ac;rotWrap(R[sel],()=>{path(R[sel]);ctx.stroke()});ctx.restore()}
  if(!exporting&&drag&&drag.sw){
    const j=drag.over;
    if(j>=0){ctx.save();ctx.fillStyle='rgba(201,178,124,.28)';path(R[j]);ctx.fill();ctx.lineWidth=6;ctx.strokeStyle=S.ac;ctx.setLineDash([]);ctx.stroke();ctx.restore()}
    const im=cells[drag.from].imgs[0];
    if(im){const gw=cv.width*.16,gh=gw*im.height/im.width;ctx.save();ctx.globalAlpha=.85;ctx.shadowColor='#000a';ctx.shadowBlur=20;ctx.drawImage(im,drag.px-gw/2,drag.py-gh/2,gw,gh);ctx.restore()}
  }
}

function duration(){if(S.dur>0)return S.dur;const m=Math.max(1,...cells.slice(0,R.length||1).map(c=>c.imgs.length));return Math.max(3,S.hold*m)}
function loop(n){if(window.PREV){requestAnimationFrame(loop);return}T=((n-t0)/1000)%duration();FRM++;draw(T);VIDS.forEach(v=>{if(v._f!==FRM&&!v.paused)v.pause()});OC.forEach(o=>o.x.drawImage(cv,o.k*S.bw,0,S.bw,S.bh,0,0,o.c.width,o.c.height));requestAnimationFrame(loop)}

