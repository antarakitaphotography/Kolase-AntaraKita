/* filter dan urutan template menurut jumlah foto */
(function(){
  const TF=[['all','Semua'],['1','1 Foto'],['2','2 Foto'],['3','3 Foto'],['4','4 Foto'],['5','5 Foto'],['6-9','6–9 Foto']];
  const bar=document.createElement('div');bar.id='tfilter';bar.className='row';bar.style.cssText='flex-wrap:wrap;gap:6px;margin-bottom:6px';
  bar.innerHTML=TF.map(([k,n])=>'<button data-f="'+k+'" style="width:auto;flex:none;margin:0;padding:6px 11px;font-size:13px">'+n+'</button>').join('');
  const info=document.createElement('p');info.className='h';info.id='tcount';
  lays.before(bar);lays.before(info);
  let cur='all';try{cur=localStorage.getItem('kolase.tf')||'all'}catch(e){}
  const match=(n,f)=>f=='all'||(f=='6-9'?n>=6&&n<=9:n==+f);
  window.tplApply=function(){
    const bs=[...lays.children];
    bs.sort((a,b)=>(+a.dataset.n)-(+b.dataset.n)||(+a.dataset.o)-(+b.dataset.o));
    bs.forEach(b=>lays.appendChild(b));
    let shown=0;
    bs.forEach(b=>{const ok=match(+b.dataset.n,cur);b.style.display=ok?'':'none';if(ok)shown++});
    info.textContent='Menampilkan '+shown+' dari '+bs.length+' model tata letak';
    bar.querySelectorAll('[data-f]').forEach(x=>x.classList.toggle('on',x.dataset.f==cur));
  };
  bar.onclick=e=>{const b=e.target.closest('[data-f]');if(!b)return;cur=b.dataset.f;try{localStorage.setItem('kolase.tf',cur)}catch(x){}tplApply()};
  tplApply();
})();
