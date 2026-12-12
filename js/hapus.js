/* hapus cepat: tombol X di kanvas (HP dan PC) dan tombol Delete di keyboard */
(function(){
  let XH=null;
  const _draw=draw;
  draw=function(t){
    _draw(t);XH=null;
    if(exporting||window.PREV)return;
    const sc=cv.width/cv.getBoundingClientRect().width,rad=17*sc;
    let x,y,kind;
    if(false&&isel>=0&&items[isel]){
      const a=items[isel],bb=ibox(a),ang=(a.r||0)*Math.PI/180,px=bb[0],py=-bb[1];
      x=a.x*cv.width+px*Math.cos(ang)-py*Math.sin(ang);y=a.y*cv.height+px*Math.sin(ang)+py*Math.cos(ang);kind='i';
    }else if(sel>=0&&R[sel]&&!R[sel].q&&cells[sel]&&cells[sel].imgs.length){
      const r=R[sel];x=r.x+r.w-rad-8*sc;y=r.y+rad+8*sc;kind='c';
    }else return;
    x=Math.min(Math.max(x,rad+2*sc),cv.width-rad-2*sc);y=Math.min(Math.max(y,rad+2*sc),cv.height-rad-2*sc);
    XH={x,y,rad,kind};
    ctx.save();ctx.beginPath();ctx.arc(x,y,rad,0,7);ctx.fillStyle='#e5484d';ctx.fill();
    ctx.lineWidth=2*sc;ctx.strokeStyle='#ffffff';ctx.stroke();
    const d=rad*.36;ctx.lineWidth=2.6*sc;ctx.lineCap='round';ctx.beginPath();
    ctx.moveTo(x-d,y-d);ctx.lineTo(x+d,y+d);ctx.moveTo(x+d,y-d);ctx.lineTo(x-d,y+d);ctx.stroke();ctx.restore();
  };
  const hitX=e=>{if(!XH)return false;const p=pt(e);return Math.hypot(p[0]-XH.x,p[1]-XH.y)<=XH.rad*1.35};
  function del(kind){
    if(kind=='i'){$('idel').click();return}
    const c=cells[sel];if(!c||!c.imgs.length)return;
    if(csel>=c.imgs.length)csel=c.imgs.length-1;if(csel<0)csel=0;
    $('cdel').click();
    if(!c.imgs.length)Object.assign(c,{zoom:1,ox:0,oy:0});
    csel=Math.max(0,Math.min(csel,c.imgs.length-1));ui();
  }
  cv.addEventListener('pointerdown',e=>{if(!hitX(e))return;e.stopImmediatePropagation();e.preventDefault();del(XH.kind)},true);
  cv.addEventListener('pointermove',e=>{if(e.pointerType=='mouse')cv.style.cursor=hitX(e)?'pointer':''});
  addEventListener('keydown',e=>{
    if(window.PREV||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key!='Delete'&&e.key!='Backspace')return;
    const t=e.target;if(/INPUT|TEXTAREA|SELECT/.test(t&&t.tagName||'')||(t&&t.isContentEditable))return;
    if(document.querySelector('dialog[open]'))return;
    if(isel>=0&&items[isel]){e.preventDefault();del('i');return}
    if(sel>=0&&cells[sel]&&cells[sel].imgs.length){e.preventDefault();if(e.shiftKey)$('clr').click();else del('c')}
  });
})();
