/* Acak Pintar: susun layout otomatis sesuai rasio foto, minim crop, tanpa foto dobel, jarak seragam, + contoh template */
(function(){
  'use strict';
  var MAX_PER_PAGE=6, shapesMemo={};

  /* ---------- 1. mesin susunan (fungsi murni) ---------- */
  function shapesFor(n){
    if(shapesMemo[n])return shapesMemo[n];
    var memo={};
    function gen(lo,hi){
      var key=lo+'_'+hi;if(memo[key])return memo[key];
      var out=[];
      if(lo===hi)out.push({leaf:true,i:lo,sig:'o'});
      else for(var m=lo;m<hi;m++){
        var L=gen(lo,m),R=gen(m+1,hi);
        for(var a=0;a<L.length;a++)for(var b=0;b<R.length;b++)for(var d=0;d<2;d++)
          out.push({leaf:false,d:d,l:L[a],r:R[b],sig:(d?'V':'H')+'('+L[a].sig+','+R[b].sig+')'});
      }
      memo[key]=out;return out;
    }
    shapesMemo[n]=gen(0,n-1);return shapesMemo[n];
  }
  function natAsp(node,asps){
    if(node.leaf)return asps[node.i];
    var a=natAsp(node.l,asps),b=natAsp(node.r,asps);
    return node.d===0?a+b:1/(1/a+1/b);
  }
  function lay(node,asps,x,y,w,h,G,out){
    if(node.leaf){var c=out[node.i]||(out[node.i]=[0,0,0,0]);c[0]=x;c[1]=y;c[2]=w;c[3]=h;return}
    var aL=natAsp(node.l,asps),aR=natAsp(node.r,asps);
    if(node.d===0){
      var wl=(w-G)*aL/(aL+aR);
      lay(node.l,asps,x,y,wl,h,G,out);lay(node.r,asps,x+wl+G,y,w-G-wl,h,G,out);
    }else{
      var hl=(h-G)*(1/aL)/(1/aL+1/aR);
      lay(node.l,asps,x,y,w,hl,G,out);lay(node.r,asps,x,y+hl+G,w,h-G-hl,G,out);
    }
  }
  function scoreCells(cells,asps,Rw,Rh,ctx){
    var tot=0,cs=0,maxCrop=0,minA=1e9,ext=0;
    for(var i=0;i<asps.length;i++){
      var c=cells[i],ca=c[2]/c[3],a=asps[i],ar=c[2]*c[3];
      var crop=1-Math.min(a,ca)/Math.max(a,ca);
      cs+=crop*ar;tot+=ar;if(crop>maxCrop)maxCrop=crop;if(ar<minA)minA=ar;
      if(ca>3||ca<0.33)ext+=0.3;
    }
    var avg=cs/tot,ws=1-(Rw*Rh)/(ctx.bw*ctx.bh),minR=minA/(ctx.bw*ctx.bh);
    return 1.7*avg+0.5*ws+1.2*Math.max(0,ws-0.35)+1.0*Math.max(0,maxCrop-0.3)+6*Math.max(0,0.07-minR)+ext;
  }
  var TS=[0,0.35,0.7,1];
  function fitR(Aa,t,ctx){
    var B=ctx.bw/ctx.bh,Ar=Aa*Math.pow(B/Aa,t),Rw,Rh;
    if(Ar>=B){Rw=ctx.bw;Rh=Rw/Ar}else{Rh=ctx.bh;Rw=Rh*Ar}
    return{Rw:Rw,Rh:Rh};
  }
  function evalGroup(asps,ctx){
    var n=asps.length,shapes=shapesFor(n),cells=[],res=[];
    for(var ti=0;ti<shapes.length;ti++){
      var node=shapes[ti],Aa=natAsp(node,asps),bestT=null;
      for(var k=0;k<TS.length;k++){
        var r=fitR(Aa,TS[k],ctx);lay(node,asps,0,0,r.Rw,r.Rh,ctx.G,cells);
        var s=scoreCells(cells,asps,r.Rw,r.Rh,ctx);
        if(!bestT||s<bestT.score)bestT={score:s,ti:ti,t:TS[k],sig:node.sig};
      }
      res.push(bestT);
    }
    res.sort(function(a,b){return a.score-b.score});
    var seen={},out=[];
    for(var q=0;q<res.length&&out.length<8;q++){if(seen[res[q].sig])continue;seen[res[q].sig]=1;out.push(res[q])}
    return out;
  }
  function realize(cand,asps,ctx){
    var node=shapesFor(asps.length)[cand.ti],r=fitR(natAsp(node,asps),cand.t,ctx),cells=[];
    lay(node,asps,0,0,r.Rw,r.Rh,ctx.G,cells);
    var ox=ctx.bx+(ctx.bw-r.Rw)/2,oy=ctx.by+(ctx.bh-r.Rh)*0.45;
    return cells.map(function(c){return[c[0]+ox,c[1]+oy,c[2],c[3]]});
  }
  function shuffle(a){var r=a.slice();for(var i=r.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=r[i];r[i]=r[j];r[j]=t}return r}
  function photoAsp(p){
    var a=p&&p.width&&p.height?p.width/p.height:0.8;
    if(!(a>0.05&&a<20))a=0.8;
    return Math.max(0.3,Math.min(4,a));
  }
  function countsFor(P,N,shuffleFlag){
    var base=Math.floor(P/N),rem=P-base*N,c=[],i;
    for(i=0;i<N;i++)c.push(base);
    shuffle(Array.apply(null,Array(N)).map(function(_,k){return k})).slice(0,rem).forEach(function(k){c[k]++});
    var moves=shuffleFlag?Math.floor(Math.random()*(N+1)):0;
    for(var m=0;m<moves;m++){
      var a=Math.floor(Math.random()*N),b=Math.floor(Math.random()*N);
      if(a!==b&&c[a]>1&&c[b]<MAX_PER_PAGE){c[a]--;c[b]++}
    }
    return c;
  }
  /* rencanakan seluruh halaman: photos = [{id,asp}], opt {W,H,G,bx,by,bw,bh,shuffle} */
  function plan(photos,opt){
    var total=photos.length;if(!total)return null;
    var N=Math.max(1,Math.ceil(total/MAX_PER_PAGE));
    var list=(opt.shuffle?shuffle(photos):photos.slice());
    var cache={};
    function groupInfo(arr){
      var key=arr.map(function(p){return p.id}).join('|');
      return cache[key]||(cache[key]=evalGroup(arr.map(function(p){return p.asp}),opt));
    }
    function totalOf(order,counts){
      var s=0,pos=0;
      for(var i=0;i<counts.length;i++){
        var g=order.slice(pos,pos+counts[i]);pos+=counts[i];
        s+=groupInfo(g)[0].score;
        if(i>=2&&counts[i]===counts[i-1]&&counts[i]===counts[i-2])s+=0.05;
      }
      return s;
    }
    var bestOrder=list.slice(),bestCounts=null,bestScore=Infinity,trials=opt.shuffle?24:40;
    for(var t=0;t<trials;t++){
      var ord=opt.shuffle?shuffle(list):list,cn=countsFor(total,N,opt.shuffle),sc=totalOf(ord,cn);
      if(sc<bestScore){bestScore=sc;bestOrder=ord.slice();bestCounts=cn.slice()}
    }
    for(var it=0;it<120;it++){
      if(opt.shuffle&&Math.random()<0.55&&total>1){
        var i1=Math.floor(Math.random()*total),i2=Math.floor(Math.random()*total);
        if(i1===i2)continue;
        var tmp=bestOrder[i1];bestOrder[i1]=bestOrder[i2];bestOrder[i2]=tmp;
        var ns=totalOf(bestOrder,bestCounts);
        if(ns<bestScore-1e-9)bestScore=ns;else{tmp=bestOrder[i1];bestOrder[i1]=bestOrder[i2];bestOrder[i2]=tmp}
      }else if(N>1){
        var b=Math.floor(Math.random()*(N-1)),d=Math.random()<0.5?-1:1;
        if(bestCounts[b]+d<1||bestCounts[b]+d>MAX_PER_PAGE||bestCounts[b+1]-d<1||bestCounts[b+1]-d>MAX_PER_PAGE)continue;
        bestCounts[b]+=d;bestCounts[b+1]-=d;
        var ns2=totalOf(bestOrder,bestCounts);
        if(ns2<bestScore-1e-9)bestScore=ns2;else{bestCounts[b]-=d;bestCounts[b+1]+=d}
      }
    }
    var pages=[],pos=0,prevSig=null;
    for(var i=0;i<N;i++){
      var grp=bestOrder.slice(pos,pos+bestCounts[i]);pos+=bestCounts[i];
      var cands=groupInfo(grp);
      var ok=cands.filter(function(c){return c.score<=cands[0].score+0.06});
      var diff=ok.filter(function(c){return c.sig!==prevSig});
      var pick=(diff.length?diff:ok)[Math.floor(Math.random()*(diff.length?diff.length:ok.length))];
      prevSig=pick.sig;
      var cells=realize(pick,grp.map(function(p){return p.asp}),opt);
      pages.push({photos:grp,cells:cells});
    }
    return pages;
  }

  /* ---------- 2. layout dinamis "Acak Pintar" ---------- */
  var FALLBACK=[[.05,.08,.43,.4],[.51,.08,.43,.4],[.05,.52,.43,.4],[.51,.52,.43,.4]];
  LAY.smart=['Acak Pintar',function(w,h){
    var d=Array.isArray(S.layData)&&S.layData.length?S.layData:FALLBACK;
    var c=d.map(function(a){return{x:a[0]*w,y:a[1]*h,w:a[2]*w,h:a[3]*h}});
    var t=[];
    if(S.title)t.push(['title',w/2,h*.045,.032]);
    if(S.foot)t.push(['foot',w/2,h*.965,.02]);
    return{c:c,t:t};
  }];

  /* ---------- 3. terapkan ke editor ---------- */
  function collectPhotos(){
    var out=[],seen=[];
    for(var i=0;i<9;i++){
      var c=cells[i];if(!c||!c.imgs)continue;
      for(var j=0;j<c.imgs.length;j++){
        var im=c.imgs[j];if(!im||!im.width||!im.height)continue;
        if(seen.indexOf(im)>=0)continue;seen.push(im);
        out.push({id:i+'_'+j+'_'+seen.length,img:im,asp:photoAsp(im)});
      }
    }
    return out;
  }
  function smartCellsFor(photos){
    var c=newCells();
    photos.forEach(function(p,i){
      if(i<9)c[i]={imgs:[p.img],zoom:1,ox:0,oy:0};
    });
    return c;
  }
  function runSmart(){
    var src=collectPhotos();
    if(!src.length){alert('Tambahkan foto dulu ke slide ini, lalu tekan Acak Pintar.');return}
    var W=S.bw,H=S.bh,M=W*.055,G=W*.02;
    var top=(S.title?H*.075:M),bottom=(S.foot?H*.055:M);
    var opt={W:W,H:H,G:G,bx:M,by:top,bw:W-2*M,bh:H-top-bottom,shuffle:true};
    if(opt.bw<40||opt.bh<40){alert('Ukuran kanvas terlalu kecil untuk Acak Pintar.');return}
    var pages=plan(src,opt);
    if(!pages||!pages.length){alert('Susunan tidak bisa dibuat. Tambahkan foto lain.');return}
    var pagesData=pages.map(function(pg){
      var cells=newCells();
      pg.photos.forEach(function(p,i){if(i<9)cells[i]={imgs:[p.img],zoom:1,ox:0,oy:0}});
      return{n:cells,layData:pg.cells.map(function(c){return[c[0]/W,c[1]/H,c[2]/W,c[3]/H]})};
    });
    // slide sekarang -> halaman pertama
    slides[cur]=snap();
    var curSnap=slides[cur];
    Object.assign(curSnap,{lay:'smart',layData:pagesData[0].layData,cells:pagesData[0].n,items:curSnap.items||[]});
    // halaman sisa -> slide baru setelah slide ini
    var extra=[];
    for(var i=1;i<pagesData.length;i++){
      var o={cells:pagesData[i].n,items:[]};
      K.forEach(function(k){if(k!=='layData')o[k]=curSnap[k]});
      o.lay='smart';o.layData=pagesData[i].layData;
      extra.push(o);
    }
    if(extra.length)slides.splice.apply(slides,[cur+1,extra.length].concat(extra));
    busy=true;
    S.layData=pagesData[0].layData;
    S.lay='smart';
    cells=pagesData[0].n;sel=0;isel=-1;
    noPre=1;var chip=lays.querySelector('[data-k="smart"]');if(chip)chip.click();noPre=0;
    [...lays.children].forEach(function(x){x.classList.toggle('on',x.dataset.k==='smart')});
    fit();bar();ui();iui();busy=false;
    $('st').textContent='Acak Pintar: '+src.length+' foto disusun ke '+pages.length+' slide tanpa foto dobel.';
  }

  /* ---------- 4. contoh template (gaya Adipict) ---------- */
  var EXAMPLES={
    wedding:{name:'Wedding Ribbon (7 slide)',slides:[
      {lay:'full',bg:'#f4efe6',txt:'#2b2420',ac:'#c9b27c',title:'THE WEDDING OF|SINTA & MUKHLAS',sub:'20 NOVEMBER 2026',foot:'PHOTO BY ANTARA KITA'},
      {lay:'duo',bg:'#f4efe6',txt:'#2b2420',ac:'#8a6f3a',shape:'oval',bstyle:'gold',title:'OUR STORY',sub:'',foot:'ANTARA KITA'},
      {lay:'oval',bg:'#2b2420',txt:'#f1ece0',ac:'#c9b27c',shape:'oval',bstyle:'gold',title:'THE CEREMONY',sub:'30 NOVEMBER 2026',foot:'ANTARA KITA'},
      {lay:'g4',bg:'#efe6d6',txt:'#2b2420',ac:'#8a6f3a',shape:'rect',bstyle:'line',title:'BEAUTIFUL MOMENTS',sub:'',foot:'ANTARA KITA'},
      {lay:'spread',bg:'#0a0a0a',txt:'#f4f1ea',ac:'#c9b27c',title:'THE RECEPTION',sub:'',foot:'ANTARA KITA'},
      {lay:'tiles6',bg:'#f6f2ec',txt:'#1b2a4a',ac:'#a73a14',title:'DETAILS & DECOR',sub:'',foot:'ANTARA KITA'},
      {lay:'oval',bg:'#f4efe6',txt:'#2b2420',ac:'#8a6f3a',shape:'oval',bstyle:'gold',title:'FOREVER & ALWAYS',sub:'ANTARA KITA PHOTOGRAPHY',foot:'ANTARA KITA'}
    ]},
    magazine:{name:'Editorial Magazine (8 slide)',slides:[
      {lay:'poster',bg:'#0a0a0a',txt:'#ffffff',ac:'#c9b27c',title:'ISSUE NO. 09',sub:'ATELIER',foot:'ANTARA KITA'},
      {lay:'edit6',bg:'#ffffff',txt:'#0a0a0a',ac:'#8a6f3a',title:'THE ART OF MOMENTS',sub:'',foot:'ANTARA KITA'},
      {lay:'l3',bg:'#f4f1ea',txt:'#1c1c1c',ac:'#a73a14',title:'STYLE & DETAIL',sub:'',foot:'ANTARA KITA'},
      {lay:'noir',bg:'#000000',txt:'#ffffff',ac:'#c9b27c',title:'',sub:'',foot:'',quote:'A story told without color.'},
      {lay:'stair',bg:'#efe6d8',txt:'#2b2420',ac:'#8a6f3a',title:'LOOKBOOK',sub:'AUTUMN / WINTER',foot:'ANTARA KITA'},
      {lay:'ruang',bg:'#2a0000',txt:'#f6ece6',ac:'#c9b27c',title:'THE COVER',sub:'EDITORIAL',foot:'ANTARA KITA'},
      {lay:'hijau',bg:'#3e4a31',txt:'#f4f1ea',ac:'#c9b27c',title:'THE STORIES',sub:'',foot:'ANTARA KITA'},
      {lay:'poster',bg:'#f4efe6',txt:'#1c1917',ac:'#8a6f3a',title:'END OF CHAPTER',sub:'ISSUE 09',foot:'ANTARA KITA'}
    ]},
    scrapbook:{name:'Torn Scrapbook (6 slide)',slides:[
      {lay:'y_scrap',bg:'#efe6d6',txt:'#2b2420',ac:'#8a6f3a',title:'LITTLE MEMORIES',sub:'',foot:'ANTARA KITA'},
      {lay:'y_pol',bg:'#e8dfcf',txt:'#2b2420',ac:'#8a6f3a',title:'OUR POLAROID',sub:'',foot:'ANTARA KITA'},
      {lay:'z_strip',bg:'#1f4a12',txt:'#f4f0e0',ac:'#c9a24a',title:'MOMENTS TO REMEMBER',sub:'',foot:'ANTARA KITA'},
      {lay:'z_bulat',bg:'#1f4a12',txt:'#f4f0e0',ac:'#c9a24a',title:'A CELEBRATION',sub:'',foot:'ANTARA KITA'},
      {lay:'stamp1',bg:'#10224d',txt:'#f1f1f1',ac:'#c9b27c',shape:'rect',bstyle:'stamp',title:'WITH LOVE',sub:'',foot:'ANTARA KITA'},
      {lay:'z_perangko',bg:'#8c3a2c',txt:'#f6ecdc',ac:'#c9b27c',title:'TWO PEOPLE ONE STORY',sub:'',foot:'ANTARA KITA'}
    ]},
    goldnoir:{name:'Gold Noir Luxury (6 slide)',slides:[
      {lay:'stamp2',bg:'#0b1a3f',txt:'#f4f1ea',ac:'#c9b27c',title:'LUXURY GOLD',sub:'',foot:'ANTARA KITA'},
      {lay:'ticket',bg:'#0a1020',txt:'#f1f1f1',ac:'#c9b27c',title:'',sub:'',foot:'ANTARA KITA',quote:'Two souls, one timeless story.'},
      {lay:'spread',bg:'#0a0a0a',txt:'#f4f1ea',ac:'#c9b27c',title:'THE GOLDEN HOUR',sub:'',foot:'ANTARA KITA'},
      {lay:'noir',bg:'#000000',txt:'#ffffff',ac:'#c9b27c',title:'',sub:'',foot:'',quote:'Elegance is timeless.'},
      {lay:'z_perangko',bg:'#8c3a2c',txt:'#f6ecdc',ac:'#c9b27c',title:'GOLD & NOIR',sub:'',foot:'ANTARA KITA'},
      {lay:'duo',bg:'#111111',txt:'#e8cd96',ac:'#c9b27c',shape:'oval',bstyle:'gold',title:'SINTA & MUKHLAS',sub:'ANTARA KITA PHOTOGRAPHY',foot:'ANTARA KITA'}
    ]},
    sage:{name:'Sage Garden (6 slide)',slides:[
      {lay:'oval',bg:'#dde5d8',txt:'#2f3e34',ac:'#3e4a31',shape:'oval',bstyle:'scallop',title:'SAGE GARDEN',sub:'AND THE DAY WAS BEAUTIFUL',foot:'ANTARA KITA'},
      {lay:'h2',bg:'#f4f6ef',txt:'#2f3e34',ac:'#3e4a31',title:'',sub:'',foot:''},
      {lay:'duo',bg:'#eaf0e4',txt:'#2f3e34',ac:'#3e4a31',shape:'arch',bstyle:'line',title:'THE VOWS',sub:'ANTARA KITA',foot:'ANTARA KITA'},
      {lay:'v3',bg:'#ffffff',txt:'#2f3e34',ac:'#3e4a31',title:'',sub:'',foot:''},
      {lay:'y_ba',bg:'#101010',txt:'#ffffff',ac:'#c9b27c',title:'SEBELUM & SESUDAH',sub:'',foot:'ANTARA KITA'},
      {lay:'hijau',bg:'#3e4a31',txt:'#f4f1ea',ac:'#c9b27c',title:'TERIMA KASIH',sub:'',foot:'ANTARA KITA'}
    ]},
    ivory:{name:'Ivory & Espresso (6 slide)',slides:[
      {lay:'poster',bg:'#f4ede4',txt:'#3a2a22',ac:'#8a6f3a',title:'IVORY & ESPRESSO',sub:'THE LOVE ISSUE',foot:'ANTARA KITA'},
      {lay:'g4',bg:'#efe6d2',txt:'#3a2a22',ac:'#8a6f3a',title:'OUR MOMENTS',sub:'',foot:'ANTARA KITA'},
      {lay:'spread',bg:'#faf8f5',txt:'#3a2a22',ac:'#8a6f3a',title:'THE STORY',sub:'',foot:'ANTARA KITA'},
      {lay:'t4',bg:'#2a1a14',txt:'#f4ede4',ac:'#c9b27c',title:'THE DETAILS',sub:'',foot:'ANTARA KITA'},
      {lay:'edit6',bg:'#ffffff',txt:'#2b2420',ac:'#8a6f3a',title:'A DAY TO REMEMBER',sub:'',foot:'ANTARA KITA'},
      {lay:'oval',bg:'#f4ede4',txt:'#3a2a22',ac:'#8a6f3a',shape:'oval',bstyle:'gold',title:'THE END',sub:'ANTARA KITA PHOTOGRAPHY',foot:'ANTARA KITA'}
    ]}
  };
  function applyExample(key){
    var ex=EXAMPLES[key];if(!ex)return;
    var hasPhoto=false;
    try{hasPhoto=slides.some(function(o){return o.cells&&o.cells.some(function(c){return c.imgs&&c.imgs.length})})||cells.some(function(c){return c.imgs&&c.imgs.length})}catch(e){}
    if(hasPhoto&&!confirm('Ganti semua slide dengan contoh "'+ex.name+'"? Foto yang sudah diunggah akan hilang.'))return;
    slides[cur]=snap();
    var base=slides[cur];
    slides=ex.slides.map(function(sp){
      var o={cells:newCells(),items:[],layData:null,pano:0,title:'',sub:'',foot:'',quote:'',quote2:'',wl:'',wr:''};
      K.forEach(function(k){if(k in base)o[k]=base[k]});
      o.lay=sp.lay;o.layData=null;o.pano=0;
      var P=(LAY[sp.lay]&&LAY[sp.lay][2])||{};
      Object.keys(P).forEach(function(k){if(k!=='pano'&&!(k in sp))o[k]=P[k]});
      if(P.pano>1)o.pano=P.pano;
      Object.keys(sp).forEach(function(k){if(sp[k]!==undefined)o[k]=sp[k]});
      if(!('pano' in sp)&&!(LAY[sp.lay]&&LAY[sp.lay][2]&&LAY[sp.lay][2].pano>1))o.pano=0;
      return o;
    });
    // teks kosong -> input ikut diperbarui saat load
    cur=0;load(0);bar();
    $('st').textContent='Contoh template "'+ex.name+'" dimuat. Tambahkan foto ke kotak yang tersedia.';
  }

  /* ---------- 5. tombol di panel Template ---------- */
  function init(){
    var anchor=$('tsave')?$('tsave').parentElement:null;
    if(anchor){
      var btn=document.createElement('button');
      btn.id='smartrand';btn.className='pri';btn.textContent='🎲 Acak Pintar (sesuai rasio foto)';
      btn.title='Susun layout otomatis sesuai rasio foto, minim crop, tanpa foto dobel';
      anchor.after(btn);
      var hint=document.createElement('p');hint.className='h';
      hint.textContent='Pakai foto di kotak slide ini. Lebih dari 6 foto dibagi otomatis ke slide baru. Jarak seragam dan tanpa foto dobel.';
      btn.after(hint);
      btn.onclick=function(){try{runSmart()}catch(err){console.error(err);alert('Acak Pintar gagal: '+err.message)}};
      var row=document.createElement('div');row.className='row';
      var sel=document.createElement('select');sel.id='examp';
      sel.innerHTML='<option value="">Contoh template…</option>'+Object.keys(EXAMPLES).map(function(k){return'<option value="'+k+'">'+EXAMPLES[k].name+'</option>'}).join('');
      var go=document.createElement('button');go.id='exampgo';go.textContent='Pakai';
      go.onclick=function(){if(!sel.value){alert('Pilih contoh template dulu.');return}applyExample(sel.value)};
      row.appendChild(sel);row.appendChild(go);
      hint.after(row);
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
  window.__smartLayout={plan:plan,run:runSmart,examples:EXAMPLES};
})();
