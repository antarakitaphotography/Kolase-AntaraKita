/* seret dan lepas foto/video dari komputer atau HP ke kanvas, dan seret item kotak ke kotak lain */
(function(){
  const hasFiles=e=>{const t=e.dataTransfer&&e.dataTransfer.types;return !!t&&[...t].includes('Files')};
  let over=-2,itemDrag=null,act=true;
  const startIdx=i=>i>=0?i:sel;

  /* sorot kotak tujuan saat file atau item diseret di atas kanvas */
  const _draw=draw;
  draw=function(t){
    _draw(t);
    if(exporting||!act||over<0||!R[over])return;
    const r=R[over],sc=cv.width/cv.getBoundingClientRect().width;
    ctx.save();ctx.fillStyle='rgba(201,178,124,.22)';ctx.lineWidth=Math.max(3,4*sc);ctx.strokeStyle=S.ac;ctx.setLineDash([14,10]);
    rotWrap(r,()=>{path(r);ctx.fill();ctx.stroke()});
    ctx.restore();
  };

  /* kotak di bawah kursor: -2 bila di luar kanvas atau bukan kotak foto */
  function target(e){
    if(e.target!==cv)return -2;
    const[x,y]=pt(e),i=hit(x,y);
    return i>=0&&R[i]&&!R[i].q?i:-2;
  }

  const badMsg=a=>alert('File ini tidak bisa dibaca (format tidak didukung HP atau browser ini):\n'+a.join('\n')+'\n\nUntuk video, coba MP4 (H.264).');

  async function addFiles(fs,i){
    const imgs=[],bad=[];
    for(const f of fs){
      if(!(f.type.startsWith('image/')||f.type.startsWith('video/'))){bad.push(f.name);continue}
      const im=f.type.startsWith('video/')?await loadVideo(f):await loadImg(f);
      if(!im){bad.push(f.name);continue}
      imgs.push(im);
    }
    if(!imgs.length){if(bad.length)badMsg(bad);return}
    const n=Math.max(1,R.length),start=startIdx(i),free=typeof isFreeLayout=='function'&&isFreeLayout();
    if(free){
      if(i>=0){
        /* kanvas bebas: lepas tepat di kotak = semua foto masuk kotak itu, jadi slideshow */
        imgs.forEach(im=>{(cells[i]||cells[0]).imgs.push(im)});
      }else{
        /* lepas di area kosong kanvas: isi kotak yang masih kosong dulu */
        const empty=[];for(let j=0;j<cells.length;j++)if(!cells[j].imgs.length)empty.push(j);
        imgs.forEach((im,k)=>{const j=k<empty.length?empty[k]:start;(cells[j]||cells[0]).imgs.push(im)});
      }
    }else if(imgs.length==1){
      (cells[start]||cells[0]).imgs.push(imgs[0]);
    }else{
      imgs.forEach((im,k)=>{(cells[(start+k)%n]||cells[0]).imgs.push(im)});
    }
    if(i>=0)sel=i;
    ui();
    $('st').textContent=imgs.length+' foto ditambahkan dengan seret-lepas'+(imgs.length==1?' ke kotak '+(start+1):' mulai kotak '+(start+1))+'.';
    if(bad.length)badMsg(bad);
  }

  addEventListener('dragenter',e=>{if(!hasFiles(e))return;e.preventDefault();act=true;over=target(e)});
  addEventListener('dragover',e=>{if(!hasFiles(e))return;e.preventDefault();e.dataTransfer.dropEffect='copy';over=target(e)});
  addEventListener('dragleave',e=>{if(!hasFiles(e))return;if(e.relatedTarget==null)over=-2});
  addEventListener('drop',e=>{
    if(!hasFiles(e))return;e.preventDefault();
    let i=target(e);over=-2;
    if(i===-2&&e.target===cv&&typeof isFreeLayout=='function'&&isFreeLayout())i=-1;
    const fs=[...(e.dataTransfer.files||[])];
    if(fs.length)addFiles(fs,i);
  });

  /* seret thumbnail di daftar item kotak lalu lepas ke kotak lain */
  const _cui=cui;
  cui=function(){_cui();[...$('citems').children].forEach(b=>{b.draggable=true})};
  document.addEventListener('dragstart',e=>{
    const b=e.target&&e.target.closest?e.target.closest('#citems button'):null;
    if(!b)return;
    const idx=[...b.parentElement.children].indexOf(b);if(idx<0)return;
    itemDrag={cell:sel,idx};
    try{e.dataTransfer.setData('text/plain','item');e.dataTransfer.effectAllowed='move'}catch(x){}
  });
  document.addEventListener('dragend',()=>{itemDrag=null;over=-2});
  cv.addEventListener('dragover',e=>{
    if(!itemDrag||hasFiles(e))return;
    e.preventDefault();e.dataTransfer.dropEffect='move';
    const j=target(e);over=j>=0&&j!=itemDrag.cell?j:-2;
  });
  cv.addEventListener('drop',e=>{
    if(!itemDrag||hasFiles(e))return;
    e.preventDefault();e.stopImmediatePropagation();
    const j=over;over=-2;
    const d=itemDrag;itemDrag=null;
    const src=cells[d.cell],dst=j>=0?cells[j]:null;
    if(dst&&j!=d.cell&&src.imgs[d.idx]){
      const[it]=src.imgs.splice(d.idx,1);dst.imgs.push(it);
      csel=Math.max(0,Math.min(csel,src.imgs.length-1));sel=j;ui();
      $('st').textContent='Foto dipindah ke kotak '+(j+1)+'.';
    }
  });
})();
