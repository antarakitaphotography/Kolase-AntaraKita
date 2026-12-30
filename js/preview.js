/* mode pratinjau: geser antar slide seperti Instagram, panorama tampil menyambung */
(function(){
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const ov=document.createElement('div');ov.id='pv';ov.hidden=true;
  ov.innerHTML='<div id="pvtop"><b>Pratinjau</b><span id="pvinfo"></span><div class="pvb">'+
    '<button id="pvplay" title="Jeda animasi">⏸</button><button id="pvrs" title="Ulang dari awal">↺</button>'+
    '<button id="pvsnd" title="Suara musik">🔇</button>'+
    '<button id="pvstrip" title="Semua slide tampil memanjang dalam satu gambar">⛓ Memanjang</button>'+
    '<button id="pvjoin" title="Gulir otomatis menyambung semua slide">▶ Gulir otomatis</button>'+
    '<button id="pvseam" title="Tampilkan batas slide">┆</button><button id="pvx" title="Tutup">✕</button></div></div>'+
    '<div id="pvmain"><button id="pvl" aria-label="Sebelumnya">‹</button><div id="pvwrap"><canvas id="pvc"></canvas><span id="pvcount"></span></div><button id="pvr" aria-label="Berikutnya">›</button></div>'+
    '<div id="pvdots"></div><div id="pvhint">Geser seperti di Instagram, atau tekan ⛓ Memanjang / ▶ Gulir otomatis untuk memeriksa sambungan antar slide</div>';
  document.body.appendChild(ov);
  const $p=id=>document.getElementById(id),vc=$p('pvc'),vx=vc.getContext('2d');
  let F=[],DUR=[],SC={},BK=null,off=0,tgt=0,drag=null,PT=0,playing=true,seam=false,join=false,strip=false,STRIP=null,raf=0,last=0,PM=null,wheelT=0;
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
    const aw=Math.min(innerWidth-24,innerWidth>820?900:innerWidth),ah=innerHeight-(innerWidth>820?190:170);
    let w=Math.min(aw,ah*n*r),h=w/(n*r);
    return{w:Math.max(120,Math.round(w)),h:Math.max(60,Math.round(h))};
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
      const b=stripBox(),dp=Math.min(devicePixelRatio||1,2);
      vc.style.width=b.w+'px';vc.style.height=b.h+'px';
      vc.width=Math.round(b.w*dp);vc.height=Math.round(b.h*dp);
      return;
    }
    const r=S.bw/S.bh,aw=Math.min(innerWidth-24,innerWidth>820?560:innerWidth),ah=innerHeight-(innerWidth>820?190:170);
    let w=Math.min(aw,ah*r),h=w/r;
    vc.style.width=w+'px';vc.style.height=h+'px';
    const dp=Math.min(devicePixelRatio||1,2);vc.width=Math.round(Math.min(w*dp,S.bw));vc.height=Math.round(vc.width/r);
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
    join=false;$p('pvjoin').classList.remove('on');strip=false;STRIP=null;$p('pvstrip').classList.remove('on');$p('pvdots').style.visibility='';
    $p('pvsnd').hidden=!MUS;setSnd(false);
    sizeCanvas();buildDots();last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(tick);
    $p('pvinfo').textContent=F.length+' bingkai dari '+slides.length+' slide';
  }
  function closePV(){
    if(!window.PREV)return;
    cancelAnimationFrame(raf);setSnd(false);
    S.bw=BK.bw;S.bh=BK.bh;exporting=BK.exp;window.PREV=false;SC={};
    strip=false;join=false;STRIP=null;$p('pvstrip').classList.remove('on');$p('pvjoin').classList.remove('on');$p('pvdots').style.visibility='';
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
    const near=clamp(Math.round(off),0,F.length-1);
    $p('pvcount').textContent=(near+1)+'/'+F.length;
    $p('pvdots').querySelectorAll('i').forEach((d,i)=>d.classList.toggle('on',i==near));
    raf=requestAnimationFrame(tick);
  }
  /* geser dengan jari atau mouse, seperti Instagram */
  vc.onpointerdown=e=>{if(strip)return;drag={x:e.clientX,off,base:Math.round(off),lx:e.clientX,lt:e.timeStamp,v:0};vc.setPointerCapture(e.pointerId)};
  vc.onpointermove=e=>{
    if(!drag)return;
    const w=vc.getBoundingClientRect().width,dt=Math.max(1,e.timeStamp-drag.lt);
    off=drag.off-(e.clientX-drag.x)/w;
    const over=off<0?off:off>F.length-1?off-(F.length-1):0;if(over)off-=over*.6;
    drag.v=.5*((e.clientX-drag.lx)/w/dt*1000)+.5*drag.v;drag.lx=e.clientX;drag.lt=e.timeStamp;
  };
  const up=()=>{
    if(!drag)return;const v=-drag.v,b=drag.base;drag=null;
    if(join){tgt=clamp(off,0,F.length-1);return}
    tgt=clamp(clamp(Math.round(off+v*.22),b-1,b+1),0,F.length-1);
  };
  vc.onpointerup=up;vc.onpointercancel=up;
  vc.onwheel=e=>{if(strip)return;e.preventDefault();const n=performance.now();if(n-wheelT<260)return;const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;if(Math.abs(d)<4)return;wheelT=n;jump(Math.round(join?off:tgt)+(d>0?1:-1))};
  $p('pvl').onclick=()=>jump(Math.round(join?off:tgt)-1);
  $p('pvr').onclick=()=>jump(Math.round(join?off:tgt)+1);
  $p('pvx').onclick=closePV;
  $p('pvplay').onclick=()=>{playing=!playing;$p('pvplay').textContent=playing?'⏸':'▶'};
  $p('pvrs').onclick=()=>{if(strip)return;PT=0;if(join){off=0;tgt=0}VIDS.forEach(v=>{try{v.currentTime=v.a||0}catch(e){}});if(PM)setSnd(true)};
  $p('pvsnd').onclick=()=>setSnd(!PM);
  $p('pvseam').onclick=()=>{seam=!seam;$p('pvseam').classList.toggle('on',seam)};
  /* pilihan 1: semua slide langsung tampil memanjang dalam satu gambar */
  $p('pvstrip').onclick=()=>{
    strip=!strip;STRIP=null;
    $p('pvstrip').classList.toggle('on',strip);
    if(strip){join=false;$p('pvjoin').classList.remove('on');if(!seam){seam=true;$p('pvseam').classList.add('on')}}
    $p('pvdots').style.visibility=strip?'hidden':'';
    drag=null;sizeCanvas();
    if(strip)buildStrip();
    last=performance.now();
  };
  /* pilihan 2: gulir otomatis menyambung semua slide */
  $p('pvjoin').onclick=()=>{
    if(strip){strip=false;STRIP=null;$p('pvstrip').classList.remove('on');$p('pvdots').style.visibility='';sizeCanvas()}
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
