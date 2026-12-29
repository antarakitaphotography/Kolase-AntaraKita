/* unggah banyak foto lalu susun otomatis acak ke layout atau template */
(function(){
  'use strict';

  function shuffle(a){var r=a.slice();for(var i=r.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=r[i];r[i]=r[j];r[j]=t}return r}
  function photoAsp(im){
    var a=im&&im.width&&im.height?im.width/im.height:0.8;
    if(!(a>0.05&&a<20))a=0.8;
    return Math.max(0.3,Math.min(4,a));
  }
  function hasPhotos(){
    try{return slides.some(function(o){return o.cells&&o.cells.some(function(c){return c.imgs&&c.imgs.length})})||cells.some(function(c){return c.imgs&&c.imgs.length})}catch(e){return false}
  }
  function makeSlide(base,patch){
    var o={};
    K.forEach(function(k){o[k]=base[k]});
    o.cells=newCells();o.items=[];o.layData=null;o.pano=0;
    Object.keys(patch).forEach(function(k){o[k]=patch[k]});
    return o;
  }
  var tplKeys=null;
  function candidates(){
    if(tplKeys)return tplKeys;
    tplKeys=Object.keys(LAY).filter(function(k){
      var v=LAY[k];if(!v||typeof v[1]!='function')return false;
      if(v[2]&&v[2].pano>1)return false;
      if(k==='smart')return false;
      var n=window.phcount?phcount(k):0;
      return n>=1&&n<=9;
    });
    return tplKeys;
  }
  function smartPages(photos,base){
    var W=S.bw,H=S.bh,M=W*.055;
    var top=(base.title?H*.075:M),bottom=(base.foot?H*.055:M);
    var opt={W:W,H:H,G:W*.02,bx:M,by:top,bw:W-2*M,bh:H-top-bottom,shuffle:true};
    if(opt.bw<40||opt.bh<40)throw new Error('Ukuran kanvas terlalu kecil.');
    var pages=window.__smartLayout.plan(photos,opt);
    if(!pages||!pages.length)throw new Error('Susunan tidak bisa dibuat.');
    return pages.map(function(pg){
      var cs=newCells();
      pg.photos.forEach(function(p,i){if(i<9)cs[i]={imgs:[p.img],zoom:1,ox:0,oy:0}});
      return makeSlide(base,{lay:'smart',layData:pg.cells.map(function(c){return[c[0]/W,c[1]/H,c[2]/W,c[3]/H]}),cells:cs});
    });
  }
  function tplPages(photos,base){
    var keys=candidates();if(!keys.length)throw new Error('Tidak ada template yang cocok.');
    var list=shuffle(photos),out=[],pos=0;
    while(pos<list.length){
      var rem=list.length-pos;
      var pool=keys.filter(function(k){var n=phcount(k);return n>=2&&n<=9&&n<=rem});
      if(!pool.length)pool=keys.filter(function(k){return phcount(k)<=rem});
      var k=pool[Math.floor(Math.random()*pool.length)];
      var n=phcount(k);
      var cs=newCells(),idx=0;
      var cc=LAY[k][1](S.bw,S.bh).c||[];
      for(var i=0;i<cc.length&&idx<n&&pos+idx<list.length;i++){
        if(cc[i].q)continue;
        cs[i]={imgs:[list[pos+idx].img],zoom:1,ox:0,oy:0};idx++;
      }
      if(!idx)break;
      pos+=idx;
      var P=LAY[k][2]||{},patch={lay:k,layData:null,cells:cs};
      Object.keys(P).forEach(function(pk){if(pk!='pano'&&pk!='items')patch[pk]=P[pk]});
      out.push(makeSlide(base,patch));
    }
    return out;
  }
  async function onFiles(fs){
    var list=Array.prototype.slice.call(fs||[]);
    if(!list.length)return;
    var st=$('st');st.textContent='Memuat '+list.length+' foto…';
    var photos=[],bad=[];
    for(var i=0;i<list.length;i++){
      var f=list[i];
      if(!(f.type.indexOf('image/')===0||f.type.indexOf('video/')===0)){bad.push(f.name);continue}
      var im=null;
      try{im=f.type.indexOf('video/')===0?await loadVideo(f):await loadImg(f)}catch(e){im=null}
      if(!im){bad.push(f.name);continue}
      photos.push({id:'b'+i+'_'+photos.length,img:im,asp:photoAsp(im)});
    }
    if(!photos.length){
      st.textContent='Tidak ada foto yang bisa dibaca.';
      if(bad.length)alert('File ini tidak bisa dibaca (format tidak didukung HP atau browser ini):\n'+bad.join('\n')+'\n\nUntuk video, coba MP4 (H.264).');
      return;
    }
    if(hasPhotos()&&!confirm('Ganti semua slide dengan susunan acak dari '+photos.length+' foto ini? Foto dan slide yang sekarang akan hilang.')){
      st.textContent='Dibatalkan.';return;
    }
    slides[cur]=snap();
    var base=slides[cur];
    var mode=$('bulkmode')?$('bulkmode').value:'smart';
    var pages;
    try{pages=mode==='tpl'?tplPages(photos,base):smartPages(photos,base)}
    catch(err){console.error(err);st.textContent='Gagal: '+err.message;return}
    if(!pages||!pages.length){st.textContent='Susunan tidak bisa dibuat.';return}
    slides=pages;cur=0;load(0);bar();
    st.textContent=(mode==='tpl'?'Acak template':'Acak Pintar')+': '+photos.length+' foto disusun ke '+pages.length+' slide, urutan foto diacak.';
    if(bad.length)alert('File ini tidak bisa dibaca (format tidak didukung HP atau browser ini):\n'+bad.join('\n')+'\n\nUntuk video, coba MP4 (H.264).');
  }

  function init(){
    var lays=$('lays'),anchor=null;
    if(lays){var p=lays.previousElementSibling;while(p&&p.tagName!=='H3')p=p.previousElementSibling;anchor=p}
    if(!anchor&&$('tsave'))anchor=$('tsave').parentElement;
    if(!anchor)return;
    var row=document.createElement('div');row.className='row';
    var sel=document.createElement('select');sel.id='bulkmode';
    sel.innerHTML='<option value="smart">Acak Pintar (sesuai rasio foto)</option><option value="tpl">Template acak (gaya bervariasi)</option>';
    var btn=document.createElement('button');btn.id='bulkrand';btn.className='pri';btn.textContent='Unggah banyak foto + acak';
    btn.title='Pilih banyak foto sekaligus, lalu foto diacak dan disusun otomatis ke layout atau template';
    row.appendChild(sel);row.appendChild(btn);
    var hint=document.createElement('p');hint.className='h';
    hint.textContent='Pilih banyak foto sekaligus. Urutan foto diacak lalu disusun otomatis. Bila foto lebih banyak dari kapasitas layout, dibuat slide baru.';
    anchor.after(row);row.after(hint);
    var inp=document.createElement('input');inp.type='file';inp.id='bulkfile';inp.accept='image/*,video/*';inp.multiple=true;inp.hidden=true;
    inp.onchange=async function(e){
      var fs=[].slice.call(e.target.files||[]);e.target.value='';
      try{await onFiles(fs)}catch(err){console.error(err);$('st').textContent='Gagal: '+err.message}
    };
    document.body.appendChild(inp);
    btn.onclick=function(){inp.click()};
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
