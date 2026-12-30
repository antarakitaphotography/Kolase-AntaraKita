/* penyempurnaan edit: magnet, cubit, preset, cadangan, gaya teks, urutan elemen, foto, pemeriksaan, kemajuan */
(function(){
const mk=h=>{const d=document.createElement('div');d.innerHTML=h.trim();return d.firstChild};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const CH='style="width:auto;margin-right:6px"';

/* ---------- 1. garis bantu dan magnet ---------- */
window.GUIDES=[];
const _draw=draw;
draw=function(t){
  _draw(t);
  if(!exporting&&window.GUIDES.length){
    ctx.save();ctx.setLineDash([12,9]);ctx.lineWidth=Math.max(2,S.bw*.002);ctx.strokeStyle='#ff5c93';
    window.GUIDES.forEach(g=>{ctx.beginPath();if(g.v!=null){ctx.moveTo(g.v,0);ctx.lineTo(g.v,cv.height)}else{ctx.moveTo(0,g.h);ctx.lineTo(cv.width,g.h)}ctx.stroke()});
    ctx.restore();
  }
};
cv.addEventListener('pointermove',e=>{
  if(!idrag||isel<0||P.size>1)return;
  const a=items[isel];if(!a)return;
  const bw=S.bw,n=S.pano>1?S.pano:1,thr=9*cv.width/cv.getBoundingClientRect().width,[hw,hh]=ibox(a),vx=[],hy=[];
  for(let k=0;k<n;k++)vx.push((k+.5)*bw,k*bw+bw*.06,(k+1)*bw-bw*.06);
  hy.push(cv.height/2,cv.height*.06,cv.height*.94);
  R.forEach(r=>{vx.push(r.x,r.x+r.w/2,r.x+r.w);hy.push(r.y,r.y+r.h/2,r.y+r.h)});
  items.forEach((o,i)=>{if(i!=isel){vx.push(o.x*cv.width);hy.push(o.y*cv.height)}});
  let x=a.x*cv.width,y=a.y*cv.height,gx=null,gy=null,bx=thr+1,by=thr+1;
  for(const off of [0,-hw,hw])for(const v of vx){const d=Math.abs(x+off-v);if(d<bx){bx=d;gx={v,dx:v-off-x}}}
  for(const off of [0,-hh,hh])for(const v of hy){const d=Math.abs(y+off-v);if(d<by){by=d;gy={v,dy:v-off-y}}}
  const G=[];if(bx<=thr){x+=gx.dx;G.push({v:gx.v})}if(by<=thr){y+=gy.dy;G.push({h:gy.v})}
  window.GUIDES=G;a.x=clamp(x/cv.width,0,1);a.y=clamp(y/cv.height,0,1);
});
cv.addEventListener('pointerup',()=>{window.GUIDES=[]});
cv.addEventListener('pointercancel',()=>{window.GUIDES=[]});

/* ---------- 2. cubit dua jari dan roda mouse ---------- */
const P=new Map();let pg=null;
const pts=()=>{const a=[...P.values()];return[a[0],a[1]]};
cv.addEventListener('pointerdown',e=>{P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size==2)pbegin()});
cv.addEventListener('pointermove',e=>{if(!P.has(e.pointerId))return;P.set(e.pointerId,[e.clientX,e.clientY]);if(pg&&P.size>=2)pmove()});
const pend=e=>{P.delete(e.pointerId);if(P.size<2)pg=null};
cv.addEventListener('pointerup',pend);cv.addEventListener('pointercancel',pend);
function pbegin(){
  drag=null;idrag=null;window.GUIDES=[];
  const[a,b]=pts(),d=Math.hypot(a[0]-b[0],a[1]-b[1]),ang=Math.atan2(b[1]-a[1],b[0]-a[0]),r=cv.getBoundingClientRect(),k=cv.width/r.width;
  const mx=((a[0]+b[0])/2-r.left)*k,my=((a[1]+b[1])/2-r.top)*k;
  if(isel>=0&&items[isel])pg={k:'i',o:items[isel],d,ang,s:items[isel].s,r:items[isel].r};
  else{const i=hit(mx,my);if(i>=0&&!R[i].q){sel=i;ui();pg={k:'c',o:cells[i],d,z:cells[i].zoom}}}
}
function pmove(){
  const[a,b]=pts(),d=Math.hypot(a[0]-b[0],a[1]-b[1]),ang=Math.atan2(b[1]-a[1],b[0]-a[0]);
  if(pg.k=='i'){pg.o.s=clamp(pg.s*d/pg.d,.02,1.5);pg.o.r=((pg.r+(ang-pg.ang)*180/Math.PI+540)%360)-180;$('isz').value=pg.o.s;$('irot').value=pg.o.r}
  else{pg.o.zoom=clamp(pg.z*d/pg.d,1,12);$('zoom').value=pg.o.zoom}
}
cv.addEventListener('wheel',e=>{
  const[x,y]=pt(e),up=e.deltaY<0;
  if(isel>=0&&items[isel]&&ihit(x,y)==isel){items[isel].s=clamp(items[isel].s*(up?1.06:.94),.02,1.5);$('isz').value=items[isel].s;e.preventDefault();return}
  const i=hit(x,y);
  if(i>=0&&!R[i].q){cells[i].zoom=clamp(cells[i].zoom*(up?1.08:.92),1,12);if(i==sel)$('zoom').value=cells[i].zoom;e.preventDefault()}
},{passive:false});

/* ---------- 4. preset ekspor ---------- */
const PRE=[['','Pilih preset…'],['igpost','Instagram Post 4:5',1080,1350,0,'1080','1'],['igsq','Instagram Persegi 1:1',1080,1080,0,'1080','1'],['reels','Instagram Reels 9:16, 15 detik',1080,1920,15,'1080','1'],['tiktok','TikTok 9:16, 15 detik',1080,1920,15,'1080','1'],['story','Instagram Story 9:16, 15 detik',1080,1920,15,'1080','1'],['wa','Hemat untuk WhatsApp (720p, file kecil)',0,0,0,'720','.35']];
const pr=mk('<label>Preset ekspor<select id="preset">'+PRE.map(p=>'<option value="'+p[0]+'">'+p[1]+'</option>').join('')+'</select></label>');
$('vres').parentElement.before(pr);
$('preset').onchange=e=>{
  const p=PRE.find(x=>x[0]==e.target.value);if(!p||!p[0])return;
  if(p[2]){const v=p[2]+'x'+p[3],s=$('size');if([...s.options].some(o=>o.value==v)){s.value=v;s.dispatchEvent(new Event('change'))}else setSize(p[2],p[3])}
  S.dur=p[4];$('dur').value=p[4];
  RES_LOCK=0;resUI();$('vres').value=p[5];$('vres').dispatchEvent(new Event('change'));
  $('vq').value=p[6];$('vq').dispatchEvent(new Event('change'));
  $('st').textContent='Preset "'+p[1]+'" dipakai.';
};

/* ---------- 11. kemajuan dan batal ---------- */
const pgEl=mk('<div id="prog" hidden><div id="pbar"><i></i></div><div class="row"><span class="h" id="ptxt"></span><button id="pcancel">Batal</button></div></div>');
$('vres').parentElement.before(pgEl);
let PGN=0,PGT=null;
function pgTick(){const d=duration(),f=clamp((performance.now()-t0)/1000/d,0,1);pgEl.querySelector('i').style.width=(f*100)+'%';$('ptxt').textContent='Merekam '+Math.round(f*100)+'%, sisa '+Math.max(0,Math.ceil(d*(1-f)))+' detik'}
const _rec=record;
record=function(name,k){
  PGN++;pgEl.hidden=false;if(!PGT)PGT=setInterval(pgTick,200);
  return _rec(name,k).finally(()=>{PGN--;if(!PGN){pgEl.hidden=true;clearInterval(PGT);PGT=null}});
};
$('pcancel').onclick=()=>{window.CANCELREC=true;RECS.slice().forEach(r=>{if(r.state!='inactive')r.stop()});$('st').textContent='Perekaman dibatalkan.'};

/* ---------- 12. beberapa file jadi satu ZIP (tanpa kompresi) agar cukup sekali unduh ---------- */
const CRCT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(u8){let c=0xFFFFFFFF;for(let i=0;i<u8.length;i++)c=CRCT[(c^u8[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}
async function makeZip(files){
  const enc=new TextEncoder(),parts=[],cd=[];let off=0;
  for(const f of files){
    const name=enc.encode(f.name),data=new Uint8Array(await f.arrayBuffer()),crc=crc32(data),n=data.length;
    const lh=new Uint8Array(30+name.length),lv=new DataView(lh.buffer);
    lv.setUint32(0,0x04034b50,true);lv.setUint16(4,20,true);lv.setUint16(6,0x0800,true);lv.setUint16(8,0,true);lv.setUint16(10,0,true);lv.setUint16(12,0,true);
    lv.setUint32(14,crc,true);lv.setUint32(18,n,true);lv.setUint32(22,n,true);lv.setUint16(26,name.length,true);lv.setUint16(28,0,true);
    lh.set(name,30);
    const ch=new Uint8Array(46+name.length),cv2=new DataView(ch.buffer);
    cv2.setUint32(0,0x02014b50,true);cv2.setUint16(4,20,true);cv2.setUint16(6,20,true);cv2.setUint16(8,0x0800,true);cv2.setUint16(10,0,true);cv2.setUint16(12,0,true);cv2.setUint16(14,0,true);
    cv2.setUint32(16,crc,true);cv2.setUint32(20,n,true);cv2.setUint32(24,n,true);cv2.setUint16(28,name.length,true);cv2.setUint16(30,0,true);cv2.setUint16(32,0,true);cv2.setUint16(34,0,true);cv2.setUint16(36,0,true);cv2.setUint32(38,0,true);cv2.setUint32(42,off,true);
    ch.set(name,46);
    parts.push(lh,data);cd.push(ch);off+=lh.length+data.length;
  }
  const cdSize=cd.reduce((a,b)=>a+b.length,0),eo=new Uint8Array(22),ev=new DataView(eo.buffer);
  ev.setUint32(0,0x06054b50,true);ev.setUint16(8,files.length,true);ev.setUint16(10,files.length,true);ev.setUint32(12,cdSize,true);ev.setUint32(16,off,true);
  return new Blob([...parts,...cd,eo],{type:'application/zip'});
}
/* unduh semua file sekaligus sebagai satu ZIP; bila gagal, unduh satu per satu */
async function dlAll(files,zipName,label){
  try{
    $('st').textContent='Menyiapkan '+files.length+' '+label+'…';
    const z=await makeZip(files);LASTF.length=0;dl(z,zipName);
    $('st').textContent=files.length+' '+label+' tersimpan dalam satu file '+zipName+'.';
  }catch(e){
    $('st').textContent='File ZIP gagal dibuat. '+label[0].toUpperCase()+label.slice(1)+' diunduh satu per satu.';
    for(const f of files){const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);await wait(450)}
  }
}

window.dlAll=dlAll;

/* ---------- 3. simpan semua slide jadi gambar, satu file ZIP ---------- */
async function saveAllImages(){
  if(!preflight())return;
  window.NODL=true;LASTF.length=0;slides[cur]=snap();const keep=cur;
  try{for(let i=0;i<slides.length;i++){$('st').textContent='Membuat gambar slide '+(i+1)+' dari '+slides.length+'…';load(i);await shot('kolase-'+nn(i),0);await wait(150)}}
  finally{window.NODL=false;load(keep)}
  const files=LASTF.slice();
  if(!files.length){$('st').textContent='Tidak ada gambar yang bisa disimpan.';return}
  await dlAll(files,'kolase-slide.zip','gambar');
}
$('pngall').textContent='Simpan semua slide (gambar, 1 file ZIP)';
$('pngall').onclick=saveAllImages;

/* ---------- 10. pemeriksaan sebelum ekspor ---------- */
const chk=mk('<label><input type="checkbox" id="chk" '+CH+'>Periksa masalah sebelum ekspor</label>');
$('vres').parentElement.before(chk);
try{$('chk').checked=localStorage.getItem('kolase.chk')!=='0'}catch(e){$('chk').checked=true}
$('chk').onchange=e=>{try{localStorage.setItem('kolase.chk',e.target.checked?'1':'0')}catch(x){}};
function issues(){
  slides[cur]=snap();const W=[],fac=(+$('vres').value||S.bw)/S.bw;
  slides.forEach((o,si)=>{
    const lay=LAY[o.lay];if(!lay)return;
    const pn=o.pano>1?o.pano:0,w=(pn||1)*S.bw,h=S.bh,sp=S.pano;let L;
    S.pano=pn;try{L=lay[1](w,h)}catch(e){L={c:[]}}S.pano=sp;
    const empty=[],low=[];
    L.c.forEach((r,i)=>{
      if(r.q)return;const c=o.cells[i];if(!c)return;
      if(!c.imgs.length){empty.push(i+1);return}
      const m=c.imgs.find(x=>!x._v&&x.width);if(!m)return;
      const sw=(c.rt||0)%2,iw=sw?m.height:m.width,ih=sw?m.width:m.height;
      if(Math.max(r.w/iw,r.h/ih)*(c.zoom||1)*fac>1.6)low.push(i+1);
    });
    if(empty.length)W.push('Slide '+(si+1)+': kotak '+empty.join(', ')+' masih kosong');
    if(low.length)W.push('Slide '+(si+1)+': foto di kotak '+low.join(', ')+' beresolusi rendah, bisa terlihat pecah');
    if(S.bh/S.bw>1.6&&!pn&&(o.items||[]).some(a=>a.y<.14||a.y>.75))W.push('Slide '+(si+1)+': ada teks atau stiker di area yang bisa tertutup tombol Story/TikTok');
  });
  return W;
}
function preflight(){
  if(!$('chk').checked)return true;
  const w=issues();if(!w.length)return true;
  return confirm('Periksa dulu:\n\n• '+w.join('\n• ')+'\n\nTetap lanjut ekspor?');
}
['png','pngall','vid','vidall'].forEach(id=>$(id).addEventListener('click',e=>{
  if(id=='vid'||id=='vidall')window.CANCELREC=false;
  if(id=='pngall')return;                       /* saveAllImages memeriksa sendiri */
  if(!preflight())e.stopImmediatePropagation();
},true));

/* ---------- 5. cadangan proyek ke file ---------- */
const bk=mk('<div class="row"><button id="bkx">Cadangkan ke file</button><button id="bki">Pulihkan dari file</button></div>');
$('pload').after(bk);
const bkf=mk('<input id="bkf" type="file" accept=".kolase" hidden>');document.body.appendChild(bkf);
function ser(P){
  const blobs=[];
  const w=v=>{
    if(v instanceof Blob){blobs.push(v);return{$b:blobs.length-1}}
    if(typeof HTMLElement!='undefined'&&v instanceof HTMLElement)return undefined;
    if(Array.isArray(v))return v.map(w);
    if(v&&typeof v=='object'){const o={};for(const k in v)if(v[k]!==undefined)o[k]=w(v[k]);return o}
    return v;
  };
  return{h:w(P),blobs};
}
$('bkx').onclick=async()=>{
  try{
    $('st').textContent='Membuat cadangan…';
    const name=($('pname').value||'proyek').replace(/[^\w\- ]+/g,'').trim()||'proyek';
    const{h,blobs}=ser({P:await buildProj(),TPL:typeof TPL!='undefined'?TPL:[],name});
    const hdr=new TextEncoder().encode(JSON.stringify({v:1,h,b:blobs.map(b=>({t:b.type,s:b.size}))})),len=new Uint8Array(4);
    new DataView(len.buffer).setUint32(0,hdr.length);
    const out=new Blob([new TextEncoder().encode('KOLASE01'),len,hdr,...blobs],{type:'application/octet-stream'});
    const a=document.createElement('a');a.href=URL.createObjectURL(out);a.download=name+'.kolase';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
    $('st').textContent='Cadangan "'+name+'.kolase" diunduh ('+(out.size/1048576).toFixed(1)+' MB).';
  }catch(e){$('st').textContent='Gagal membuat cadangan.'}
};
$('bki').onclick=()=>bkf.click();
bkf.onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{
    $('st').textContent='Memulihkan cadangan…';
    const buf=await f.arrayBuffer(),dv=new DataView(buf);
    if(new TextDecoder().decode(buf.slice(0,8))!='KOLASE01')throw 0;
    const hl=dv.getUint32(8),hdr=JSON.parse(new TextDecoder().decode(buf.slice(12,12+hl)));let off=12+hl;
    const bl=hdr.b.map(m=>{const b=new Blob([buf.slice(off,off+m.s)],{type:m.t});off+=m.s;return b});
    const rv=v=>{if(v&&typeof v=='object'){if('$b' in v)return bl[v.$b];if(Array.isArray(v))return v.map(rv);const o={};for(const k in v)o[k]=rv(v[k]);return o}return v};
    const D=rv(hdr.h);
    await openProj(D.P);
    if(D.TPL&&typeof TPL!='undefined'){D.TPL.forEach(t=>{if(!TPL.find(x=>x.id==t.id)){TPL.push(t);regTpl(t)}});tselUI();try{await kv('put','tpl',TPL)}catch(x){}}
    $('pname').value=D.name||'Pulihan';$('psave').click();
    $('st').textContent='Cadangan dipulihkan.';
  }catch(err){$('st').textContent='File cadangan tidak valid atau rusak.'}
};

/* ---------- 6 dan 7. gaya teks, urutan elemen, kunci ---------- */
const ts=mk('<div id="tstyle" hidden>'+
'<div class="row"><label><input type="checkbox" id="tb" '+CH+'>Tebal</label><label><input type="checkbox" id="ti" '+CH+'>Miring</label></div>'+
'<label>Rata teks<select id="tal"><option value="left">Kiri</option><option value="center">Tengah</option><option value="right">Kanan</option></select></label>'+
'<label>Bayangan<input id="tsh" type="range" min="0" max="1" step=".05"></label>'+
'<div class="row"><label>Garis tepi<input id="tol" type="range" min="0" max="1" step=".05"></label><label>Warna<input id="tolc" type="color"></label></div>'+
'<div class="row"><label><input type="checkbox" id="tbgo" '+CH+'>Kotak latar</label><label>Warna<input id="tbg" type="color"></label></div>'+
'<label>Jarak antarbaris<input id="tlh" type="range" min=".8" max="2" step=".05"></label></div>');
$('ipanel').appendChild(ts);
$('ipanel').appendChild(mk('<div><div class="row"><button id="lfw">Maju</button><button id="lbk">Mundur</button></div><div class="row"><button id="lfr">Paling depan</button><button id="lbm">Paling belakang</button></div><button id="llk">Kunci posisi</button></div>'));
const il=mk('<div id="ilist" class="row" style="flex-wrap:wrap;gap:4px;margin-bottom:6px"></div>');
$('ipanel').before(il);
const cur_=()=>items[isel];
function setI(k,v){const a=cur_();if(a)a[k]=v}
$('tb').onchange=e=>setI('b',e.target.checked?1:0);$('ti').onchange=e=>setI('i',e.target.checked?1:0);
$('tal').onchange=e=>setI('al',e.target.value);
$('tsh').oninput=e=>setI('sh',+e.target.value);$('tol').oninput=e=>setI('ol',+e.target.value);$('tolc').oninput=e=>setI('olc',e.target.value);
$('tbgo').onchange=e=>{const a=cur_();if(a)a.bg=e.target.checked?$('tbg').value:''};
$('tbg').oninput=e=>{const a=cur_();if(a&&a.bg)a.bg=e.target.value};
$('tlh').oninput=e=>setI('lh',+e.target.value);
function mvI(f){const a=cur_();if(!a)return;const j=f(isel);if(j<0||j>=items.length||j==isel)return;items.splice(isel,1);items.splice(j,0,a);isel=j;iui()}
$('lfw').onclick=()=>mvI(i=>Math.min(items.length-1,i+1));$('lbk').onclick=()=>mvI(i=>Math.max(0,i-1));
$('lfr').onclick=()=>mvI(()=>items.length-1);$('lbm').onclick=()=>mvI(()=>0);
$('llk').onclick=()=>{const a=cur_();if(a){a.lk=a.lk?0:1;iui()}};
const NM={paper:'Kertas',envelope:'Amplop',sealred:'Segel merah',butterfly:'Kupu-kupu',seal:'Segel',tape:'Pita',line:'Garis',ring:'Cincin',sparkle:'Kilau',heart:'Hati',img:'Gambar'};
const _iui=iui;
iui=function(){
  _iui();
  const a=cur_();
  ts.hidden=!(a&&a.t=='text');
  if(a){
    $('tb').checked=!!a.b;$('ti').checked=!!a.i;$('tal').value=a.al||'center';$('tsh').value=a.sh||0;$('tol').value=a.ol||0;$('tolc').value=a.olc||'#000000';
    $('tbgo').checked=!!a.bg;if(a.bg)$('tbg').value=a.bg;$('tlh').value=a.lh||1.1;$('llk').textContent=a.lk?'Buka kunci posisi':'Kunci posisi';
  }
  il.innerHTML='';
  items.forEach((o,i)=>{
    const b=document.createElement('button');b.style.cssText='width:auto;margin:0;padding:5px 9px;font-size:12px';
    b.textContent=(o.lk?'🔒 ':'')+(o.t=='text'?'“'+(o.txt||'').replace(/\|/g,' ').slice(0,10)+'”':NM[o.t]||o.t);
    if(i==isel)b.classList.add('on');b.onclick=()=>{isel=i;iui()};il.appendChild(b);
  });
};

/* ---------- 8 dan 9. foto: putar, balik, filter siap pakai, durasi dan transisi per foto ---------- */
const FP={'':'Pilih filter…',asli:'Asli (tanpa filter)',hangat:'Hangat',sejuk:'Sejuk',sinema:'Sinematik',film:'Film pudar',bw:'Hitam putih',matte:'Matte',vivid:'Cerah (vivid)'};
const FV={asli:null,hangat:{bw:0,br:1.05,ct:1.05,sa:1.15,se:.18,hr:-8},sejuk:{bw:0,br:1.02,ct:1.05,sa:1.05,se:0,hr:12},sinema:{bw:0,br:.95,ct:1.2,sa:.85,se:.12,hr:-12},film:{bw:0,br:1.05,ct:.88,sa:.8,se:.2,hr:0},bw:{bw:1,br:1,ct:1.1,sa:1,se:0,hr:0},matte:{bw:0,br:1.05,ct:.85,sa:.9,se:0,hr:0},vivid:{bw:0,br:1.02,ct:1.15,sa:1.35,se:0,hr:0}};
const TRN={'':'Ikut pengaturan animasi',fade:'Pudar',slide:'Geser kiri',left:'Geser kanan',up:'Geser atas',down:'Geser bawah',zoom:'Zoom masuk',zoomout:'Zoom keluar',wipe:'Sapu',wipev:'Sapu vertikal',reel:'Gulir (reel)'};
const opts=o=>Object.entries(o).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('');
const px=mk('<div id="pxp"><div class="row"><button id="prot">↻ Putar 90°</button><button id="pfx">⇋ Balik</button><button id="pfy">⇅ Balik</button></div>'+
'<label>Filter siap pakai<select id="pflt">'+opts(FP)+'</select></label>'+
'<div id="pper" hidden><label>Lama foto ini (detik, 0 = ikut pengaturan)<input id="pdur" type="range" min="0" max="8" step=".1"></label>'+
'<label>Transisi masuk foto ini<select id="ptr">'+opts(TRN)+'</select></label></div></div>');
$('greset').after(px);
const cc=()=>cells[sel];
$('prot').onclick=()=>{cc().rt=((cc().rt||0)+1)%4};
$('pfx').onclick=()=>{cc().fx=cc().fx?0:1};$('pfy').onclick=()=>{cc().fy=cc().fy?0:1};
$('pflt').onchange=e=>{const k=e.target.value;if(!k)return;const c=cc();if(k=='asli')delete c.fl;else c.fl={...FV[k]};e.target.value='';ui()};
const pimg=()=>{const c=cc();return c&&c.imgs[csel]||c&&c.imgs[0]};
$('pdur').oninput=e=>{const o=pimg();if(o)o.dur=+e.target.value||0};
$('ptr').onchange=e=>{const o=pimg();if(o)o.tr=e.target.value};
const _cui=cui;
cui=function(){_cui();const o=pimg();$('pper').hidden=!o;if(o){$('pdur').value=o.dur||0;$('ptr').value=o.tr||''}};
const _slotOf=slotOf;
slotOf=function(lt,i,bt){
  const c=cells[i];
  if(!bt&&c&&c.imgs.length>1&&c.imgs.some(o=>o.dur)){
    const d=c.imgs.map(o=>o.dur||S.hold),L=d.reduce((a,b)=>a+b,0),cyc=Math.floor(lt/L);let rem=lt-cyc*L,k=0;
    while(k<d.length-1&&rem>=d[k]){rem-=d[k];k++}
    return[cyc*d.length+k,rem,Math.min(S.tdur,d[k]*.9)];
  }
  return _slotOf(lt,i,bt);
};
})();
