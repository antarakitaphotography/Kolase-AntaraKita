/* tampilan HP: panel dibagi jadi tab, pratinjau dan tab menempel di atas */
(function(){
  const TABS=[['slide','Slide'],['tpl','Template'],['foto','Foto'],['teks','Teks'],['gerak','Gerak'],['simpan','Simpan']];
  const MAP=[['Carousel','slide'],['Ukuran','slide'],['Template','tpl'],['Bingkai','tpl'],['Kotak terpilih','foto'],['Teks','teks'],['Warna','teks'],['Logo','teks'],['Stiker','teks'],['Animasi','gerak'],['Durasi','gerak'],['Simpan','simpan'],['Proyek','simpan']];
  const ae=document.querySelector('aside'),isM=()=>matchMedia('(max-width:820px)').matches;
  let sec=null;
  [...ae.children].forEach(n=>{
    if(n.tagName=='H3'){
      const t=n.textContent.trim(),m=MAP.find(([p])=>t.startsWith(p));
      sec=document.createElement('section');sec.dataset.tab=m?m[1]:'slide';
      ae.insertBefore(sec,n);sec.appendChild(n);
    }else if(sec&&n.tagName!='DIALOG')sec.appendChild(n);
  });
  const nav=document.createElement('nav');nav.id='tabs';
  nav.innerHTML='<button id="undo2" aria-label="Urungkan">↶</button><button id="redo2" aria-label="Ulangi">↷</button>'+TABS.map(([k,n])=>'<button data-t="'+k+'">'+n+'</button>').join('');
  const main=document.querySelector('main');
  const mq=matchMedia('(max-width:820px)');
  function place(){if(mq.matches)main.appendChild(nav);else ae.insertBefore(nav,ae.firstChild)}
  place();
  if(mq.addEventListener)mq.addEventListener('change',place);else if(mq.addListener)mq.addListener(place);
  function show(k){
    ae.querySelectorAll(':scope>section').forEach(s=>s.classList.toggle('on',s.dataset.tab==k));
    nav.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t==k));
    const ab=nav.querySelector('[data-t="'+k+'"]');if(ab)nav.scrollLeft=Math.max(0,ab.offsetLeft-80);
    try{localStorage.setItem('kolase.tab',k)}catch(e){}
  }
  nav.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{show(b.dataset.t);if(isM())scrollTo({top:0})});
  $('undo2').onclick=()=>$('undo').click();$('redo2').onclick=()=>$('redo').click();
  /* mengetuk kanvas membuka tab yang sesuai */
  $('cv').addEventListener('pointerdown',()=>{if(!isM())return;setTimeout(()=>show(typeof isel!='undefined'&&isel>=0?'teks':'foto'),0)});
  let k0='tpl';try{k0=localStorage.getItem('kolase.tab')||'tpl'}catch(e){}
  show(TABS.some(t=>t[0]==k0)?k0:'tpl');
})();
