/* mode pratinjau: geser antar slide seperti Instagram, panorama tampil menyambung */
(function(){
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const ov=document.createElement('div');ov.id='pv';ov.hidden=true;
  ov.innerHTML='<div id="pvtop"><b>Pratinjau</b><span id="pvinfo"></span><div class="pvb">'+
    '<button id="pvplay" title="Jeda animasi">⏸</button><button id="pvrs" title="Ulang dari awal">↺</button>'+
    '<button id="pvsnd" title="Suara musik">🔇</button>'+
    '<button id="pvstrip" title="Semua slide tampil memanjang dalam satu gambar">⛓ Memanjang</button>'+
    '<button id="pvedit" title="Seret teks, stiker, atau foto langsung di pratinjau">✎ Edit posisi</button>'+
    '<button id="pvfit" title="Kecilkan semua slide agar muat di layar, atau perbesar untuk detail" hidden>⤢ Ringkas</button>'+
    '<button id="pvjoin" title="Gulir otomatis menyambung semua slide">▶ Gulir otomatis</button>'+
    '<button id="pvseam" title="Tampilkan batas slide">┆</button><button id="pvx" title="Tutup">✕</button></div></div>'+
    '<div id="pvmain"><button id="pvl" aria-label="Sebelumnya">‹</button><div id="pvwrap"><canvas id="pvc"></canvas><span id="pvcount"></span></div><button id="pvr" aria-label="Berikutnya">›</button></div>'+
    '<div id="pvdots"></div><div id="pvhint">Geser seperti di Instagram, atau tekan ⛓ Memanjang / ▶ Gulir otomatis untuk memeriksa sambungan antar slide</div>';
  document.body.appendChild(ov);
  const $p=id=>document.getElementById(id),vc=$p('pvc'),vx=vc.getContext('2d');
  let F=[],DUR=[],SC={},BK=null,off=0,tgt=0,drag=null,PT=0,playing=true,seam=false,join=false,strip=false,stripFit=false,STRIP=null,raf=0,last=0,PM=null,wheelT=0;
  const fDur=k=>{const f=F[k];return Math.max(.4,(DUR[f.s]||3)/(f.n||1))};
  const jump=k=>{if(strip)return;tgt=clamp(k,0,F.length-1);if(join){off=tgt;PT=0}};

  const btn=document.createElement('button');btn.id='pvbtn';btn.textContent='▶ Pratinjau';btn.title='Pratinjau hasil akhir';
  document.querySelector('.brand').insertBefore(btn,$('undo'));
  btn.onclick=openPV;
  const nav=document.getElementById('tabs');
  if(nav){const b2=document.createElement('button');b2.id='pvbtn2';b2.className='on';b2.textContent='▶ Pratinjau';b2.onclick=openPV;nav.insertBefore(b2,nav.firstChild)}

  const useSlide=o=>{K.forEach(k=>{if(o[k]!==undefined)S[k]=o[k]});cells=o.cells;items=o.items||[];isel=-1;sel=-1};
  function frames(){const L=[];slides.forEach((o,si)=>{const n=o.pano>1?o.pano:1;for(let p=0;p<n;p++)L.push({s:si,p,n})});return L}
  function renderSlide(si){
    useSlide(slides[si]);fit();
    draw(PT%(DUR[si]||3));
    let c=SC[si];if(!c)c=SC[si]=document.createElement('canvas');
    if(c.width!=cv.width||c.height!=cv.height){c.width=cv.width;c.height=cv.height}
    c.getContext('2d').drawImage(cv,0,0);
  }
  /* ukuran gambar memanjang: semua frame slide berjajar dalam satu gambar */
  function stripBox(){
    const r=S.bw/S.bh,n=Math.max(1,F.length);
    const aw=Math.min(innerWidth-24,innerWidth>820?900:innerWidth),ah=Math.max(160,innerHeight-(innerWidth>820?190:170));
    if(stripFit){
      const fw=Math.min(aw/n,ah*r);
      return{w:Math.max(120,Math.round(fw*n)),h:Math.max(60,Math.round(fw/r)),aw,ah};
    }
    /* mode detail: tinggi tiap slide penuh setinggi layar; bila total lebih lebar, geser ke samping */
    const fw=Math.min(ah*r,aw);
    return{w:Math.max(120,Math.round(fw*n)),h:Math.max(60,Math.round(fw/r)),aw,ah};
  }
  function layoutWrap(){
    const wrap=$p('pvwrap'),n=Math.max(1,F.length);
    const aw=Math.min(innerWidth-24,innerWidth>820?900:innerWidth),ah=Math.max(160,innerHeight-(innerWidth>820?190:170));
    const scroll=strip&&!stripFit;
    wrap.style.overflowX=scroll?'auto':'';wrap.style.overflowY=scroll?'hidden':'';
    wrap.style.maxWidth=scroll?aw+'px':'';wrap.style.maxHeight=scroll?ah+'px':'';
    $p('pvl').style.visibility=strip?'hidden':'';$p('pvr').style.visibility=strip?'hidden':'';
    const fb=$p('pvfit');fb.hidden=!strip;fb.classList.toggle('on',scroll);fb.textContent=stripFit?'🔍 Detail':'⤢ Ringkas';
    info();
  }
  function info(){
    const n=Math.max(1,F.length);
    if(edit){$p('pvinfo').textContent='Mode edit posisi: seret teks, stiker, atau foto. Cubit atau pakai roda mouse untuk zoom foto.';return}
    if(strip)$p('pvinfo').textContent='Memanjang: '+n+' bingkai'+(stripFit?' · semua muat di layar':' · geser ke samping untuk melihat detail');
    else $p('pvinfo').textContent=F.length+' bingkai dari '+slides.length+' slide';
  }
  function buildStrip(){
    const n=F.length;if(!n)return;
    const vw=vc.width,vh=vc.height;
    if(!STRIP)STRIP=document.createElement('canvas');
    STRIP.width=vw;STRIP.height=vh;
    const sx=STRIP.getContext('2d');sx.fillStyle='#000';sx.fillRect(0,0,vw,vh);
    const cc={};
    F.forEach((f,k)=>{
      let c=cc[f.s];
      if(!c){
        useSlide(slides[f.s]);fit();draw(0);
        c=cc[f.s]=document.createElement('canvas');c.width=cv.width;c.height=cv.height;
        c.getContext('2d').drawImage(cv,0,0);
      }
      const x0=Math.round(k*vw/n),x1=Math.round((k+1)*vw/n);
      sx.drawImage(c,f.p*S.bw,0,S.bw,S.bh,x0,0,x1-x0,vh);
    });
  }
  function sizeCanvas(){
    if(strip){
      const b=stripBox();
      const dp=Math.max(.3,Math.min(devicePixelRatio||1,2,12000/b.w));
      vc.style.width=b.w+'px';vc.style.height=b.h+'px';
      vc.width=Math.round(b.w*dp);vc.height=Math.round(b.h*dp);
      layoutWrap();
      return;
    }
    const r=S.bw/S.bh,aw=Math.min(innerWidth-24,innerWidth>820?560:innerWidth),ah=innerHeight-(innerWidth>820?190:170);
    let w=Math.min(aw,ah*r),h=w/r;
    vc.style.width=w+'px';vc.style.height=h+'px';
    const dp=Math.min(devicePixelRatio||1,2);vc.width=Math.round(Math.min(w*dp,S.bw));vc.height=Math.round(vc.width/r);
    layoutWrap();
  }
  /* ---------- mode edit posisi langsung di pratinjau ---------- */
  const EP=new Map();const ZMIN=1,ZMAX=12;let edit=false,edrag=null,epinch=null,esel=-1;
  const curFrame=()=>F[clamp(Math.round(off),0,F.length-1)];
  /* siapkan slide yang sedang tampil agar kotak dan elemen bisa diuji dan diubah */
  function prepEdit(){const f=curFrame();if(!f)return null;const si=f.s;useSlide(slides[si]);fit();draw(0);isel=-1;return{f,si}}
  function c2s(cx,cy,f){const b=vc.getBoundingClientRect();return[(cx-b.left)*S.bw/(b.width||1)+f.p*S.bw,(cy-b.top)*S.bh/(b.height||1),f]}
  const p2s=e=>{const f=curFrame()||{p:0};return c2s(e.clientX,e.clientY,f)};
  const dirty=()=>{if(typeof markDirty=='function')markDirty()};
  function setEdit(v){
    edit=v;edrag=null;epinch=null;esel=-1;EP.clear();
    $p('pvedit').classList.toggle('on',edit);
    if(edit){
      if(strip){strip=false;stripFit=false;STRIP=null;$p('pvstrip').classList.remove('on');$p('pvdots').style.visibility=''}
      if(join){join=false;$p('pvjoin').classList.remove('on')}
      playing=false;$p('pvplay').textContent='▶';off=tgt=clamp(Math.round(off),0,F.length-1);
      sizeCanvas();
    }
    info();
  }
  function eDown(e){
    if(!edit||e.button>0)return;
    const o=prepEdit();if(!o)return;
    EP.set(e.pointerId,[e.clientX,e.clientY]);
    try{vc.setPointerCapture(e.pointerId)}catch(_){}
    if(EP.size>=2){startPinch(o);return}
    const[x,y]=p2s(e),ii=ihit(x,y);
    if(ii>=0){const a=items[ii];isel=ii;esel=-1;edrag={k:'item',si:o.si,id:e.pointerId,idx:ii,dx:x-a.x*cv.width,dy:y-a.y*cv.height};return}
    const i=hit(x,y);if(i<0||R[i].q){esel=-1;return}
    esel=i;const c=cells[i];
    if(frameHit(i,x,y)||isFreeLayout())edrag={k:'mv',si:o.si,id:e.pointerId,from:i,x,y};
    else edrag={k:'pan',si:o.si,id:e.pointerId,from:i,x,y,ox:c.ox||0,oy:c.oy||0};
  }
  function startPinch(o){
    const pts=[...EP.values()],d=Math.hypot(pts[0][0]-pts[1][0],pts[0][1]-pts[1][1])||1;
    const mx=(pts[0][0]+pts[1][0])/2,my=(pts[0][1]+pts[1][1])/2;
    const[x,y]=c2s(mx,my,o.f),i=hit(x,y);
    edrag=null;
    if(i<0||!cells[i]||!cells[i].imgs.length){epinch=null;return}
    const c=cells[i];esel=i;
    epinch={si:o.si,from:i,z0:c.zoom||1,d0:d,mx,my,ox0:c.ox||0,oy0:c.oy||0,ids:[...EP.keys()]};
  }
  function eMove(e){
    if(!edit)return;
    if(EP.has(e.pointerId))EP.set(e.pointerId,[e.clientX,e.clientY]);
    if(epinch){
      const a=EP.get(epinch.ids[0]),b=EP.get(epinch.ids[1]);if(!a||!b)return;
      const c=cells[epinch.from],r=R[epinch.from];if(!c||!r)return;
      const d=Math.hypot(a[0]-b[0],a[1]-b[1])||1,mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;
      c.zoom=clamp(epinch.z0*d/epinch.d0,ZMIN,ZMAX);
      const b0=vc.getBoundingClientRect(),kx=S.bw/(b0.width||1),m=.6*c.zoom;
      c.ox=clamp(epinch.ox0+(mx-epinch.mx)*kx/r.w,-m,m);
      c.oy=clamp(epinch.oy0+(my-epinch.my)*kx/r.h,-m,m);
      return;
    }
    if(!edrag||e.pointerId!==edrag.id)return;
    const[x,y]=p2s(e);
    if(edrag.k=='item'){const it=items[edrag.idx];if(it){it.x=clamp((x-edrag.dx)/cv.width,0,1);it.y=clamp((y-edrag.dy)/cv.height,0,1)}return}
    const i=edrag.from,r=R[i],c=cells[i];if(!r||!c)return;
    if(edrag.k=='pan'){
      const m=.6*(c.zoom||1);
      c.ox=clamp(edrag.ox+(x-edrag.x)/r.w,-m,m);c.oy=clamp(edrag.oy+(y-edrag.y)/r.h,-m,m);
    }else if(edrag.k=='mv'){
      const g=c.g||(c.g={dx:0,dy:0,dw:0,dh:0});
      g.dx=clamp((g.dx||0)+(x-edrag.x)/cv.width,-.75,.75);g.dy=clamp((g.dy||0)+(y-edrag.y)/cv.height,-.75,.75);
    }
    edrag.x=x;edrag.y=y;
  }
  function eUp(e){
    EP.delete(e.pointerId);
    if(epinch){if(EP.size<2){epinch=null;edrag=null;dirty()}return}
    if(!edrag||e.pointerId!==edrag.id)return;
    edrag=null;dirty();
  }
  function eWheel(e){
    const o=prepEdit();if(!o)return;
    const[x,y]=p2s(e),i=hit(x,y);
    if(i<0||!cells[i]||!cells[i].imgs.length)return;
    const c=cells[i];c.zoom=clamp((c.zoom||1)*(e.deltaY<0?1.08:1/1.08),ZMIN,ZMAX);esel=i;dirty();
  }
  function drawEdit(vw,vh){
    const f=curFrame();if(!f)return;
    const sx=vw/S.bw,sy=vh/S.bh,xo=f.p*S.bw;
    vx.save();vx.lineWidth=2.5;vx.setLineDash([8,6]);vx.strokeStyle='rgba(124,92,255,.95)';
    if(esel>=0&&R[esel]&&!R[esel].hid&&cells[esel]&&cells[esel].imgs.length){const r=R[esel];vx.strokeRect((r.x-xo)*sx,r.y*sy,r.w*sx,r.h*sy)}
    if(edrag&&edrag.k=='item'){const a=items[edrag.idx];if(a){const[hw,hh]=ibox(a);vx.translate((a.x*cv.width-xo)*sx,a.y*cv.height*sy);vx.rotate((a.r||0)*Math.PI/180);vx.strokeRect(-hw*sx,-hh*sy,hw*2*sx,hh*2*sy)}}
    vx.restore();
  }
  function openPV(){
    if(window.PREV)return;
    slides[cur]=snap();BK={bw:S.bw,bh:S.bh,cur,exp:exporting};
    const k=Math.min(1,720/S.bw);S.bw=Math.round(S.bw*k/2)*2;S.bh=Math.round(BK.bh*k/2)*2;
    window.PREV=true;exporting=true;
    document.body.style.overflow='hidden';ov.hidden=false;
    F=frames();DUR=[];SC={};
    slides.forEach((o,si)=>{useSlide(o);fit();draw(0);DUR[si]=duration()});
    VIDS.forEach(v=>{try{v.currentTime=v.a||0}catch(e){}});
    off=tgt=Math.max(0,F.findIndex(f=>f.s==BK.cur));
    PT=0;playing=true;$p('pvplay').textContent='⏸';seam=false;$p('pvseam').classList.remove('on');
    join=false;$p('pvjoin').classList.remove('on');strip=false;stripFit=false;STRIP=null;$p('pvstrip').classList.remove('on');$p('pvdots').style.visibility='';
    edit=false;edrag=null;epinch=null;esel=-1;EP.clear();$p('pvedit').classList.remove('on');
    $p('pvsnd').hidden=!MUS;setSnd(false);
    sizeCanvas();buildDots();last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(tick);
  }
  function closePV(){
    if(!window.PREV)return;
    cancelAnimationFrame(raf);setSnd(false);
    S.bw=BK.bw;S.bh=BK.bh;exporting=BK.exp;window.PREV=false;SC={};
    strip=false;stripFit=false;join=false;STRIP=null;$p('pvstrip').classList.remove('on');$p('pvjoin').classList.remove('on');$p('pvdots').style.visibility='';
    edit=false;edrag=null;epinch=null;esel=-1;EP.clear();$p('pvedit').classList.remove('on');
    layoutWrap();const w0=$p('pvwrap');w0.scrollLeft=0;w0.style.maxWidth='';w0.style.maxHeight='';w0.style.overflowX='';w0.style.overflowY='';
    ov.hidden=true;document.body.style.overflow='';
    VIDS.forEach(v=>{if(!v.paused)v.pause()});
    load(BK.cur);
  }
  function setSnd(on){
    if(PM){PM.stop();PM=null}
    if(on&&MUS){PM=startMusic(3600,true);PM.go()}
    $p('pvsnd').textContent=on?'🔊':'🔇';$p('pvsnd').classList.toggle('on',on);
  }
  function buildDots(){
    $p('pvdots').innerHTML=F.map((f,i)=>'<i data-i="'+i+'"></i>').join('');
    $p('pvdots').onclick=e=>{const i=e.target.dataset&&e.target.dataset.i;if(i!=null)jump(+i)};
  }
  function tick(now){
    const dt=Math.min(.05,(now-last)/1000);last=now;
    /* mode memanjang: satu gambar berisi semua slide, tanpa gulir otomatis */
    if(strip){
      VIDS.forEach(v=>{if(!v.paused)v.pause()});
      const vw=vc.width,vh=vc.height,n=Math.max(1,F.length);
      vx.fillStyle='#000';vx.fillRect(0,0,vw,vh);
      if(STRIP)vx.drawImage(STRIP,0,0,vw,vh);
      if(seam&&n>1){vx.save();vx.strokeStyle='rgba(255,92,147,.9)';vx.lineWidth=2;vx.setLineDash([8,6]);for(let k=1;k<n;k++){const x=Math.round(k*vw/n);vx.beginPath();vx.moveTo(x,0);vx.lineTo(x,vh);vx.stroke()}vx.restore()}
      $p('pvcount').textContent='Semua';
      raf=requestAnimationFrame(tick);
      return;
    }
    if(playing)PT+=dt;
    if(!drag){
      if(join){
        /* gulir menyambung: maju terus melewati batas tiap frame dan slide tanpa berhenti */
        if(playing&&F.length){off+=dt/fDur(Math.min(F.length-1,Math.floor(off)));if(off>F.length-1)off=0;tgt=off}
      }else{off+=(tgt-off)*(1-Math.exp(-dt*10.5));if(Math.abs(tgt-off)<.0008)off=tgt}
    }
    const k0=Math.floor(off),k1=k0+1,vis=[];
    if(k0>=0&&k0<F.length)vis.push(k0);
    if(k1-off>.001&&k1<F.length)vis.push(k1);
    FRM++;
    [...new Set(vis.map(k=>F[k].s))].forEach(renderSlide);
    VIDS.forEach(v=>{if(v._f!==FRM&&!v.paused)v.pause()});
    const vw=vc.width,vh=vc.height;
    vx.fillStyle='#000';vx.fillRect(0,0,vw,vh);
    vis.forEach(k=>{const f=F[k],c=SC[f.s],x=(k-off)*vw;vx.drawImage(c,f.p*S.bw,0,S.bw,S.bh,x,0,vw,vh)});
    if(seam){vx.save();vx.strokeStyle='rgba(255,92,147,.9)';vx.lineWidth=2;vx.setLineDash([8,6]);vis.forEach(k=>{const x=(k-off)*vw;vx.beginPath();vx.moveTo(x,0);vx.lineTo(x,vh);vx.stroke()});vx.restore()}
    if(edit)drawEdit(vw,vh);
    const near=clamp(Math.round(off),0,F.length-1);
    $p('pvcount').textContent=(near+1)+'/'+F.length;
    $p('pvdots').querySelectorAll('i').forEach((d,i)=>d.classList.toggle('on',i==near));
    raf=requestAnimationFrame(tick);
  }
  /* geser dengan jari atau mouse, seperti Instagram */
  vc.onpointerdown=e=>{
    if(strip){
      if(stripFit)return;
      const wrap=$p('pvwrap');
      drag={sx:e.clientX,sy:e.clientY,sl:wrap.scrollLeft,st:wrap.scrollTop,scroll:true};
      vc.style.cursor='grabbing';vc.setPointerCapture(e.pointerId);return;
    }
    drag={x:e.clientX,off,base:Math.round(off),lx:e.clientX,lt:e.timeStamp,v:0};vc.setPointerCapture(e.pointerId);
  };
  vc.onpointermove=e=>{
    if(!drag)return;
    if(drag.scroll){const wrap=$p('pvwrap');wrap.scrollLeft=drag.sl-(e.clientX-drag.sx);wrap.scrollTop=drag.st-(e.clientY-drag.sy);return}
    const w=vc.getBoundingClientRect().width,dt=Math.max(1,e.timeStamp-drag.lt);
    off=drag.off-(e.clientX-drag.x)/w;
    const over=off<0?off:off>F.length-1?off-(F.length-1):0;if(over)off-=over*.6;
    drag.v=.5*((e.clientX-drag.lx)/w/dt*1000)+.5*drag.v;drag.lx=e.clientX;drag.lt=e.timeStamp;
  };
  const up=()=>{
    if(!drag)return;
    if(drag.scroll){drag=null;vc.style.cursor='';return}
    const v=-drag.v,b=drag.base;drag=null;
    if(join){tgt=clamp(off,0,F.length-1);return}
    tgt=clamp(clamp(Math.round(off+v*.22),b-1,b+1),0,F.length-1);
  };
  vc.onpointerup=up;vc.onpointercancel=up;
  vc.onwheel=e=>{if(strip){e.preventDefault();if(!stripFit){const wrap=$p('pvwrap'),d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;wrap.scrollLeft+=d}return}e.preventDefault();const n=performance.now();if(n-wheelT<260)return;const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;if(Math.abs(d)<4)return;wheelT=n;jump(Math.round(join?off:tgt)+(d>0?1:-1))};
  $p('pvl').onclick=()=>jump(Math.round(join?off:tgt)-1);
  $p('pvr').onclick=()=>jump(Math.round(join?off:tgt)+1);
  $p('pvx').onclick=closePV;
  $p('pvplay').onclick=()=>{if(edit)setEdit(false);playing=!playing;$p('pvplay').textContent=playing?'⏸':'▶'};
  $p('pvrs').onclick=()=>{if(strip)return;PT=0;if(join){off=0;tgt=0}VIDS.forEach(v=>{try{v.currentTime=v.a||0}catch(e){}});if(PM)setSnd(true)};
  $p('pvsnd').onclick=()=>setSnd(!PM);
  $p('pvseam').onclick=()=>{seam=!seam;$p('pvseam').classList.toggle('on',seam)};
  /* edit posisi teks, stiker, dan foto langsung di pratinjau */
  $p('pvedit').onclick=()=>setEdit(!edit);
  vc.addEventListener('pointerdown',e=>{if(!edit)return;e.stopImmediatePropagation();e.preventDefault();eDown(e)},true);
  vc.addEventListener('pointermove',e=>{if(!edit)return;e.stopImmediatePropagation();eMove(e)},true);
  vc.addEventListener('pointerup',e=>{if(!edit)return;e.stopImmediatePropagation();eUp(e)},true);
  vc.addEventListener('pointercancel',e=>{if(!edit)return;eUp(e)},true);
  vc.addEventListener('wheel',e=>{if(!edit)return;e.stopImmediatePropagation();e.preventDefault();eWheel(e)},{passive:false,capture:true});
  /* pilihan 1: semua slide langsung tampil memanjang dalam satu gambar */
  $p('pvstrip').onclick=()=>{
    if(edit)setEdit(false);
    strip=!strip;stripFit=false;STRIP=null;
    $p('pvstrip').classList.toggle('on',strip);
    if(strip){join=false;$p('pvjoin').classList.remove('on');if(!seam){seam=true;$p('pvseam').classList.add('on')}}
    $p('pvdots').style.visibility=strip?'hidden':'';
    drag=null;vc.style.cursor='';sizeCanvas();$p('pvwrap').scrollLeft=0;
    if(strip)buildStrip();
    info();
    last=performance.now();
  };
  /* ringkas (semua muat) atau detail (geser ke samping) untuk mode memanjang */
  $p('pvfit').onclick=()=>{
    if(!strip)return;
    stripFit=!stripFit;STRIP=null;sizeCanvas();buildStrip();$p('pvwrap').scrollLeft=0;last=performance.now();info();
  };
  /* pilihan 2: gulir otomatis menyambung semua slide */
  $p('pvjoin').onclick=()=>{
    if(edit)setEdit(false);
    if(strip){strip=false;stripFit=false;STRIP=null;$p('pvstrip').classList.remove('on');$p('pvdots').style.visibility='';sizeCanvas()}
    join=!join;$p('pvjoin').classList.toggle('on',join);
    if(join){seam=true;$p('pvseam').classList.add('on');tgt=off}else{tgt=clamp(Math.round(off),0,F.length-1)}
    last=performance.now();
  };
  addEventListener('keydown',e=>{
    if(!window.PREV)return;
    if(e.key=='Escape')closePV();
    else if(strip){if(e.key==' '){e.preventDefault();$p('pvseam').click()}}
    else if(e.key=='ArrowRight')jump(Math.round(join?off:tgt)+1);
    else if(e.key=='ArrowLeft')jump(Math.round(join?off:tgt)-1);
    else if(e.key==' '){e.preventDefault();$p('pvplay').click()}
  });
  addEventListener('resize',()=>{if(!window.PREV)return;sizeCanvas();if(strip)buildStrip()});
})();
