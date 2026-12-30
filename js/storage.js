/* font sendiri */
const CF=[];
async function addFont(name,blob,save){
  const ff=new FontFace(name,await blob.arrayBuffer());await ff.load();document.fonts.add(ff);
  if(!FONTS.includes(name)){
    FONTS.push(name);
    ['font','bfont','qfont','ifnt'].forEach(id=>{
      const sel=$(id);let g=sel.querySelector('optgroup[label="Font impor"]');
      if(!g){g=document.createElement('optgroup');g.label='Font impor';sel.appendChild(g)}
      const o=document.createElement('option');o.textContent=name;o.style.fontFamily='"'+name+'",serif';g.appendChild(o);
    });
  }
  if(!CF.find(c=>c.name==name))CF.push({name,blob});
  if(save)await kv('put','fonts',CF);
}
$('fadd').onclick=()=>$('ffile').click();
$('ffile').onchange=async e=>{
  const fs=[...e.target.files];e.target.value='';
  for(const f of fs){
    try{
      let n=f.name.replace(/\.[^.]+$/,'').replace(/["']/g,'').trim()||'Font';
      if(FONTS.includes(n)&&!CF.find(c=>c.name==n))n+=' (impor)';
      await addFont(n,f,true);S.font=n;$('font').value=n;
      $('fmsg').textContent='Font "'+n+'" ditambahkan dan dipakai sebagai font judul. Pilih di Font teks lain atau Font kutipan untuk teks lainnya.';
    }catch(err){$('fmsg').textContent='Font tidak bisa dibaca. Coba file .ttf, .otf, atau .woff.'}
  }
};

/* penyimpanan lokal (IndexedDB) */
const G=['font','ts','ac','trans','hold','tdur','stag','dim','fz','dur','vol','wms','wmo','wmp','grain','bpc','layData','frx','fry'];
const DB=()=>new Promise((ok,no)=>{const q=indexedDB.open('kolase',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
const kv=async(m,k,v)=>{const d=await DB();return new Promise((ok,no)=>{const t=d.transaction('kv',m=='get'||m=='keys'?'readonly':'readwrite'),st=t.objectStore('kv'),r=m=='get'?st.get(k):m=='keys'?st.getAllKeys():m=='del'?st.delete(k):st.put(v,k);t.oncomplete=()=>ok(r.result);t.onerror=()=>no(t.error)})};
const toBlob=(c,type,q)=>new Promise(r=>c.toBlob(r,type,q));
const toCanvas=async b=>{const i=await createImageBitmap(b),c=document.createElement('canvas');c.width=i.width;c.height=i.height;c.getContext('2d').drawImage(i,0,0);return c};
const blobOf=async(i,t)=>{if(i._v)return{v:1,blob:i.blob,a:i.a,b:i.b,dur:i.dur,tr:i.tr};const b=i._b||(i._b=await toBlob(i,t||'image/jpeg',.92));return(i.dur||i.tr)?{w:1,blob:b,dur:i.dur,tr:i.tr}:b};
async function buildProj(){
  /* saat pratinjau aktif, cells milik slide yang sedang ditampilkan pratinjau, bukan slide aktif: jangan timpa slide aktif */
  if(!window.PREV&&!busy) slides[cur]=snap();
  const P={cur,w:S.bw,h:S.bh,S:{fall:!!S.fall,fade:!!S.fade,safe:!!S.safe,beat:!!S.beat},fonts:CF,music:MUS?MUS.blob:null,m:MUS?{a:MUS.a,b:MUS.b,n:MUS.name}:null,slides:[],
    bg:BG?await blobOf(BG):null,fr:FR?await blobOf(FR,'image/png'):null,wm:WM?await blobOf(WM,'image/png'):null};
  G.forEach(k=>P.S[k]=S[k]);
  for(const o of slides){const q={cells:[]};K.forEach(k=>q[k]=o[k]);q.bgimg=o.bgimg?await blobOf(o.bgimg):null;
    for(const c of o.cells)q.cells.push({zoom:c.zoom,ox:c.ox,oy:c.oy,g:c.g,fl:c.fl,fr:c.fr,rt:c.rt,fx:c.fx,fy:c.fy,imgs:await Promise.all(c.imgs.map(i=>blobOf(i)))});
    q.items=await Promise.all((o.items||[]).map(async a=>a.img?{...a,img:await blobOf(a.img,'image/png')}:{...a}));
    P.slides.push(q)}
  return P;
}
async function openProj(P){
  busy=true;
  for(const c of P.fonts||[])await addFont(c.name,c.blob,true);
  Object.assign(S,P.S);G.forEach(k=>{const e=$(k);if(e)e.value=S[k]});$('fall').checked=!!S.fall;$('fade').checked=S.fade!==false;$('safe').checked=!!S.safe;$('beat').checked=!!S.beat;
  const v=P.w+'x'+P.h,o=[...$('size').options].find(x=>x.value==v);
  $('size').value=o?v:'c';$('cust').hidden=!!o;$('cw').value=P.w;$('ch').value=P.h;S.bw=P.w;S.bh=P.h;
  if(P.music)await setMusic(P.music,P.m,P.m&&P.m.n);else clearMusic();
  BG=P.bg?await toCanvas(P.bg):null;FR=P.fr?await toCanvas(P.fr):null;WM=P.wm?await toCanvas(P.wm):null;
  slides=[];const legBG=P.bg?await toCanvas(P.bg).catch(()=>null):null;
  for(const q of P.slides){const o={cells:newCells()};K.forEach(k=>o[k]=q[k]);o.bgimg=q.bgimg?await toCanvas(q.bgimg):(q.bgimg===undefined?legBG:null);
    for(let i=0;i<q.cells.length&&i<9;i++){const c=q.cells[i];Object.assign(o.cells[i],{zoom:c.zoom,ox:c.ox,oy:c.oy,g:c.g,fl:c.fl,fr:c.fr,rt:c.rt,fx:c.fx,fy:c.fy,imgs:(await Promise.all(c.imgs.map(x=>x&&x.v?loadVideo(x.blob,x).then(vo=>{if(vo){vo.dur=x.dur;vo.tr=x.tr}return vo}):x&&x.w?toCanvas(x.blob).then(cn=>{cn.dur=x.dur;cn.tr=x.tr;return cn}):toCanvas(x)))).filter(Boolean)})}
    o.items=await Promise.all((q.items||[]).map(async a=>a.img?{...a,img:await toCanvas(a.img)}:{...a}));
    slides.push(o)}
  load(Math.min(P.cur,slides.length-1));lastFp=fp();busy=false;
}
async function listProj(){
  const a=((await kv('keys'))||[]).filter(k=>String(k).startsWith('p:')).map(k=>String(k).slice(2));
  $('plist').innerHTML=a.map(n=>'<option>'+n+'</option>').join('')||'<option value="">(belum ada proyek)</option>';
}
const pjm=t=>$('pmsg').textContent=t;
$('psave').onclick=async()=>{
  const n=($('pname').value||'Proyek 1').trim().replace(/[<>&"]/g,'');
  try{pjm('Menyimpan…');await kv('put','p:'+n,await buildProj());await listProj();$('plist').value=n;pjm('Proyek "'+n+'" tersimpan di perangkat ini.')}
  catch(e){pjm('Gagal menyimpan: penyimpanan perangkat mungkin penuh.')}
};
$('pload').onclick=async()=>{
  const n=$('plist').value;if(!n){pjm('Belum ada proyek tersimpan.');return}
  try{pjm('Membuka…');const P=await kv('get','p:'+n);if(!P){pjm('Proyek tidak ditemukan.');return}await openProj(P);$('pname').value=n;pjm('Proyek "'+n+'" dibuka.')}
  catch(e){busy=false;pjm('Gagal membuka proyek.')}
};
$('pdel').onclick=async()=>{const n=$('plist').value;if(n&&confirm('Hapus proyek "'+n+'"?')){await kv('del','p:'+n);await listProj();pjm('Proyek dihapus.')}};
let dirty=false,asT=null;
function markDirty(){dirty=true;clearTimeout(asT);asT=setTimeout(async()=>{if(!dirty)return;dirty=false;try{await kv('put','autosave',await buildProj())}catch(e){}},4000)}

/* template sendiri */
let TPL=[];
const baseOf=k=>LAY[k].base||k;
function regTpl(t){
  const k='u:'+t.id;LAY[k]=['★ '+t.name,LAY[t.lay][1],t.style,t.items,t.g];LAY[k].base=t.lay;addChip(k);
}
function tselUI(){$('tsel').innerHTML=TPL.map(t=>'<option value="'+t.id+'">'+t.name+'</option>').join('')||'<option value="">(belum ada)</option>'}
$('tsave').onclick=async()=>{
  const name=($('tname').value||'').trim().replace(/[<>&"]/g,'');if(!name){alert('Isi nama template dulu.');return}
  const style={};['shape','bstyle','fc','fw','bg','txt','pano','font','bfont','qfont','ls'].forEach(k=>style[k]=S[k]);
  const t={id:Date.now().toString(36),name,lay:baseOf(S.lay),style,g:cells.map(c=>c.g?{...c.g}:null),items:items.filter(a=>a.t!='img').map(a=>({...a,img:undefined}))};
  TPL.push(t);regTpl(t);tselUI();$('tsel').value=t.id;
  try{await kv('put','tpl',TPL)}catch(e){}
  $('tname').value='';alert('Template "'+name+'" tersimpan. Pilih lewat tombol ★ di daftar template.');
};
$('tdel').onclick=async()=>{
  const id=$('tsel').value;if(!id||!confirm('Hapus template ini?'))return;
  TPL=TPL.filter(t=>t.id!=id);const k='u:'+id,b=lays.querySelector('[data-k="'+k+'"]');if(b)b.remove();delete LAY[k];
  tselUI();try{await kv('put','tpl',TPL)}catch(e){}
};
kv('get','tpl').then(a=>{TPL=a||[];TPL.forEach(regTpl);tselUI()}).catch(()=>{});

/* PWA */
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js');
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();

/* undo / redo */
let IDC=0,Hs=[],hp=-1,lastFp='',busy=false;
const cp=st=>({cur:st.cur,S:{...st.S},slides:st.slides.map(o=>({...o,items:(o.items||[]).map(a=>({...a})),cells:o.cells.map(c=>({...c,g:c.g&&{...c.g},fl:c.fl&&{...c.fl},imgs:[...c.imgs]}))}))});
const GG=()=>{const o={};G.forEach(k=>o[k]=S[k]);return o};
const fp=()=>{slides[cur]=snap();return JSON.stringify([cur,GG(),slides.map(o=>[K.map(k=>o[k]),o.bgimg?(o.bgimg._id||(o.bgimg._id=++IDC)):0,o.cells.map(c=>[c.zoom,c.ox,c.oy,c.g,c.fl,c.fr,c.rt,c.fx,c.fy,c.imgs.map(i=>(i._id||(i._id=++IDC))+(i._v?'v'+i.a+'-'+i.b:'')+'|'+i.dur+'|'+i.tr)]),(o.items||[]).map(a=>[a.t,a.x,a.y,a.s,a.r,a.o,a.c,a.txt,a.f,a.b,a.i,a.sh,a.ol,a.olc,a.bg,a.al,a.lh,a.lk,a.img&&(a.img._id||(a.img._id=++IDC))])])])};
function restore(st){busy=true;const c=cp(st);slides=c.slides;Object.assign(S,c.S);G.forEach(k=>{const e=$(k);if(e)e.value=S[k]});load(Math.min(c.cur,slides.length-1));lastFp=fp();busy=false}
setInterval(()=>{
  /* saat pratinjau atau ekspor, S/cells sedang dipakai slide lain: jangan rekam riwayat */
  if(busy||drag||idrag||window.PREV||exporting)return;const f=fp();if(f===lastFp)return;
  if(!lastFp){lastFp=f;Hs=[cp({cur,S:GG(),slides})];hp=0;return}
  lastFp=f;Hs=Hs.slice(0,hp+1);Hs.push(cp({cur,S:GG(),slides}));if(Hs.length>50)Hs.shift();hp=Hs.length-1;markDirty();
},400);
$('undo').onclick=()=>{if(hp>0)restore(Hs[--hp])};
$('redo').onclick=()=>{if(hp<Hs.length-1)restore(Hs[++hp])};
addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;if(e.key=='z'){e.preventDefault();$('undo').click()}if(e.key=='y'){e.preventDefault();$('redo').click()}});
/* logo, filter, area aman, bagikan, panduan */
$('wmb').onclick=()=>$('wmf').click();
$('wmf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(f)WM=await loadImg(f)};
$('wmx').onclick=()=>WM=null;
[['bw','flbw'],['br','flbr'],['ct','flct']].forEach(([k,id])=>{$(id).oninput=e=>{const c=cells[sel],f=c.fl||(c.fl={bw:0,br:1,ct:1});f[k]=+e.target.value}});
$('safe').onchange=e=>S.safe=e.target.checked;
$('share').onclick=async()=>{
  if(!LASTF.length){alert('Simpan dulu PNG atau video, lalu tekan Bagikan.');return}
  if(navigator.canShare&&navigator.canShare({files:LASTF})){try{await navigator.share({files:LASTF})}catch(e){}}
  else alert('Browser ini belum mendukung berbagi file. Pakai file yang sudah diunduh.');
};
$('help').onclick=()=>$('dlg').showModal();$('dclose').onclick=()=>$('dlg').close();
try{if(!localStorage.getItem('kg')){localStorage.setItem('kg','1');setTimeout(()=>$('dlg').showModal(),700)}}catch(e){}
listProj();
kv('get','autosave').then(P=>{if(P&&P.slides&&P.slides.some(q=>q.cells.some(c=>c.imgs.length))&&confirm('Lanjutkan proyek terakhir yang tersimpan otomatis?'))openProj(P).catch(()=>{busy=false})}).catch(()=>{});

kv('get','fonts').then(a=>(a||[]).forEach(c=>addFont(c.name,c.blob,false).catch(()=>{}))).catch(()=>{});
slides=[snap()];bar();ui();requestAnimationFrame(loop);
