/* teks ala Canva: kotak dengan pegangan (ukuran, lebar, putar), bilah duplikat/kunci/hapus, editor dengan baris baru */
(function(){
  const TKS=window.TKS={};
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const k2c=()=>cv.width/cv.getBoundingClientRect().width;
  const mk=h=>{const d=document.createElement('div');d.innerHTML=h.trim();return d.firstChild};
  const main=document.querySelector('main');
  function geo(a){const bb=ibox(a),th=(a.r||0)*Math.PI/180;return{cx:a.x*cv.width,cy:a.y*cv.height,hw:bb[0],hh:bb[1],th,c:Math.cos(th),s:Math.sin(th)}}
  const rot=(g,lx,ly)=>[g.cx+lx*g.c-ly*g.s,g.cy+lx*g.s+ly*g.c];
  function handles(a){
    const g=geo(a),hw=g.hw+6,hh=g.hh+6,H=[{k:'nw',p:rot(g,-hw,-hh)},{k:'ne',p:rot(g,hw,-hh)},{k:'se',p:rot(g,hw,hh)},{k:'sw',p:rot(g,-hw,hh)}];
    if(a.t=='text')H.push({k:'w',p:rot(g,-hw,0)},{k:'e',p:rot(g,hw,0)});
    H.push({k:'rot',p:rot(g,0,hh+28*k2c())});
    return{g,H,hw,hh};
  }
  TKS.handles=handles;

  /* gambar kotak dan pegangan di atas elemen terpilih */
  const _draw=draw;
  draw=function(t){
    _draw(t);
    if(exporting||window.PREV||isel<0||!items[isel])return;
    const a=items[isel],o=handles(a),g=o.g,sc=k2c(),r=7.5*sc;
    ctx.save();ctx.translate(g.cx,g.cy);ctx.rotate(g.th);ctx.setLineDash([]);ctx.lineWidth=2*sc;ctx.strokeStyle='#7c5cff';
    ctx.strokeRect(-o.hw,-o.hh,o.hw*2,o.hh*2);ctx.beginPath();ctx.moveTo(0,o.hh);ctx.lineTo(0,o.hh+28*sc);ctx.stroke();ctx.restore();
    if(a.lk)return;
    o.H.forEach(h=>{ctx.save();ctx.beginPath();ctx.arc(h.p[0],h.p[1],h.k=='w'||h.k=='e'?r*.85:r,0,7);ctx.fillStyle='#fff';ctx.fill();ctx.lineWidth=2*sc;ctx.strokeStyle='#7c5cff';ctx.stroke();ctx.restore()});
  };

  /* seret pegangan */
  let hd=null;
  function hitH(e){
    if(isel<0||!items[isel]||items[isel].lk||exporting||window.PREV)return null;
    const p=pt(e),tol=14*k2c();let best=null,bd=1e9;
    handles(items[isel]).H.forEach(h=>{const d=Math.hypot(p[0]-h.p[0],p[1]-h.p[1]);if(d<=tol&&d<bd){bd=d;best=h}});
    return best;
  }
  cv.addEventListener('pointerdown',e=>{
    const h=hitH(e);if(!h)return;
    e.stopImmediatePropagation();e.preventDefault();
    const a=items[isel],g=geo(a),p=pt(e),ib=ibox(a),pad=8+(a.bg?a.s*S.bw*.35:0);
    hd={k:h.k,id:e.pointerId,a,g,s0:a.s,w0:a.w||0,hw0:ib[0]-pad,dist0:Math.hypot(p[0]-g.cx,p[1]-g.cy)||1};
    cv.setPointerCapture(e.pointerId);
  },true);
  cv.addEventListener('pointermove',e=>{
    if(!hd){
      if(e.pointerType=='mouse'){const h=hitH(e);cv.style.cursor=h?(h.k=='rot'?'grab':(h.k=='w'||h.k=='e')?'ew-resize':(h.k=='nw'||h.k=='se')?'nwse-resize':'nesw-resize'):''}
      return;
    }
    if(e.pointerId!==hd.id)return;
    const p=pt(e),a=hd.a,g=hd.g,bw=S.bw;
    if(hd.k=='rot'){
      let deg=Math.atan2(p[1]-g.cy,p[0]-g.cx)*180/Math.PI-90;deg=((deg+540)%360)-180;
      [-180,-135,-90,-45,0,45,90,135,180].forEach(s=>{if(Math.abs(deg-s)<4)deg=s});a.r=Math.round(deg*10)/10;
    }else if(hd.k=='w'||hd.k=='e'){
      const dx=p[0]-g.cx,dy=p[1]-g.cy,lx=dx*g.c+dy*g.s,min=.06*bw,L0=-hd.hw0,R0=hd.hw0;
      let l=L0,r=R0;if(hd.k=='e')r=Math.max(L0+min,lx);else l=Math.min(R0-min,lx);
      const cl=(l+r)/2;a.w=(r-l)/bw;a.x=(g.cx+cl*g.c)/cv.width;a.y=(g.cy+cl*g.s)/cv.height;
    }else{
      const f=clamp(Math.hypot(p[0]-g.cx,p[1]-g.cy)/hd.dist0,.15,6);
      a.s=clamp(hd.s0*f,.008,1.6);if(hd.w0>0)a.w=hd.w0*f;
    }
  });
  const up=e=>{if(hd&&e.pointerId===hd.id){hd=null;iui()}};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);

  /* bilah alat melayang */
  const bar=mk('<div id="itb" hidden><button data-a="edit">Ubah teks</button><button data-a="dup">Duplikat</button><button data-a="lock">Kunci</button><button data-a="del">Hapus</button></div>');
  main.appendChild(bar);
  bar.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;
    if(a=='dup')$('idup').click();else if(a=='del'){ed.hidden=true;$('idel').click()}else if(a=='lock')$('llk').click();else if(a=='edit')TKS.edit();
  };
  const ed=mk('<div id="ited" hidden><textarea id="itxa" placeholder="Ketik teks di sini. Tekan Enter untuk baris baru."></textarea><div class="row"><span class="h">Enter = baris baru</span><button class="pri" id="itok">Selesai</button></div></div>');
  main.appendChild(ed);
  TKS.edit=()=>{
    const a=items[isel];if(!a||a.t!='text')return;
    $('itxa').value=(a.txt||'').replace(/\|/g,'\n');lastSel=isel;ed.hidden=false;place();$('itxa').focus();
  };
  $('itxa').oninput=e=>{const a=items[isel];if(a){a.txt=e.target.value.replace(/\r?\n/g,'|');$('itx').value=a.txt}};
  $('itok').onclick=()=>{ed.hidden=true};
  addEventListener('keydown',e=>{
    if(e.key=='Escape'&&!ed.hidden){ed.hidden=true;return}
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()=='d'&&isel>=0&&items[isel]&&!/INPUT|TEXTAREA|SELECT/.test((e.target&&e.target.tagName)||'')){e.preventDefault();$('idup').click()}
  });
  let lastSel=-2;
  function place(){
    const a=items[isel];
    if(window.PREV||isel<0||!a){bar.hidden=true;ed.hidden=true;lastSel=isel;return}
    if(lastSel!==isel){ed.hidden=true;lastSel=isel}
    const o=handles(a),cr=cv.getBoundingClientRect(),mr=main.getBoundingClientRect(),k=cr.width/cv.width;
    const xs=o.H.slice(0,4).map(h=>cr.left-mr.left+h.p[0]*k),ys=o.H.slice(0,4).map(h=>cr.top-mr.top+h.p[1]*k);
    const minx=Math.min(...xs),maxx=Math.max(...xs),miny=Math.min(...ys),maxy=Math.max(...ys);
    bar.hidden=false;bar.querySelector('[data-a=edit]').hidden=a.t!='text';bar.querySelector('[data-a=lock]').textContent=a.lk?'Buka kunci':'Kunci';
    const bwid=bar.offsetWidth,x=clamp((minx+maxx)/2,bwid/2+4,mr.width-bwid/2-4);
    let y=miny-58;if(y<4)y=Math.min(maxy+62,mr.height-48);
    bar.style.left=x+'px';bar.style.top=y+'px';
    if(!ed.hidden){const ew=ed.offsetWidth;ed.style.left=clamp(x,ew/2+4,mr.width-ew/2-4)+'px';ed.style.top=Math.min(y+50,Math.max(4,mr.height-ed.offsetHeight-4))+'px'}
  }
  (function loop(){place();requestAnimationFrame(loop)})();

  /* lebar kotak dan jarak huruf */
  $('tstyle').appendChild(mk('<div><label>Lebar kotak teks (0 = otomatis, satu baris)<input id="iw" type="range" min="0" max="1" step=".01"></label><label>Jarak huruf<input id="ils" type="range" min="0" max=".4" step=".01"></label></div>'));
  $('tstyle').appendChild(mk('<button id="ifit">Pas dengan lebar kanvas</button>'));
  $('ifit').onclick=()=>{
    const a=items[isel];if(!a||a.t!='text')return;
    const bb=ibox(a),pad=8+(a.bg?a.s*S.bw*.35:0),wbox=(bb[0]-pad)*2,target=S.bw*.88;
    if(a.w>0)a.w=.88;else if(wbox>0)a.s=clamp(a.s*target/wbox,.008,1.6);
    if(!(S.pano>1))a.x=.5;
  };
  $('iw').oninput=e=>{const a=items[isel];if(a)a.w=+e.target.value};
  $('ils').oninput=e=>{const a=items[isel];if(a)a.ls=+e.target.value};
  const _iui=iui;
  iui=function(){_iui();const a=items[isel];if(a&&a.t=='text'){$('iw').value=a.w||0;$('ils').value=a.ls||0}};

  /* ubah teks template menjadi teks bebas */
  function convert(only){
    const w=cv.width,h=cv.height,L=LAY[S.lay][1](w,h),made=[],ent={},hasQ=(L.c||[]).some(r=>r.q),hasMk=(L.c||[]).some(r=>r.mk);
    (L.t||[]).forEach(e=>{ent[e[0]]=e});
    TXB.slice().forEach(b=>{
      const k=b.k,e=ent[k];if(!e||!S[k]||made.includes(k)||(only&&only!=k)||(k=='title'&&hasMk))return;
      const lines=String(S[k]).split('|').length,fs=b.h/(lines*1.08),al=e[6]||'center';
      const cx=al=='left'?b.x+b.w/2:al=='right'?b.x-b.w/2:b.x;
      items.push({t:'text',x:cx/w,y:b.y/h,s:fs/S.bw,r:(b.rot||0)*180/Math.PI,o:1,c:e[8]||(k=='title'?S.txt:S.ac),txt:S[k],f:S[e[7]||(k=='title'?'font':'bfont')],al,lh:1.08,sh:0,ol:0,olc:'#000000',b:0,i:0,bg:'',lk:0,ls:S.ls,w:0});
      S[k]='';const el=$(k);if(el)el.value='';made.push(k);
    });
    (L.qp||[]).forEach(q=>{
      const key=q[7]==2?'quote2':'quote',b=TXB.find(t=>t.k==key);
      if(!b||!S[key]||made.includes(key)||(only&&only!=key)||(key=='quote'&&hasQ))return;
      const al=q[5]||'center',cx=al=='left'?q[0]+q[2]/2:al=='right'?q[0]-q[2]/2:q[0];
      items.push({t:'text',x:cx/w,y:b.y/h,s:q[3]/S.bw,r:0,o:1,c:q[4],txt:S[key],f:S.qfont,al,lh:1.15,sh:0,ol:0,olc:'#000000',b:0,i:0,bg:'',lk:0,ls:0,w:q[2]/S.bw});
      S[key]='';const el=$(key);if(el)el.value='';made.push(key);
    });
    if(made.length){isel=items.length-1;iui()}
    return made.length;
  }
  TKS.convert=convert;
  TKS.fromTemplate=k=>{if(convert(k)){TKS.edit()}else{const v=prompt('Ubah teks',S[k]||'');if(v!==null){S[k]=v;const el=$(k);if(el)el.value=v}}};
  const btn=mk('<button id="totxt">Jadikan semua teks template teks bebas</button>');
  $('font').parentElement.before(btn);
  btn.onclick=()=>{const n=convert();$('st').textContent=n?n+' teks diubah menjadi teks bebas. Ketuk teksnya untuk mengubah ukuran, lebar, atau menggandakan.':'Tidak ada teks template yang bisa diubah di tata letak ini.'};
  const lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
  const hexRGB=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  const _add=addItem;
  addItem=function(t,img){
    _add(t,img);const a=items[isel];
    if(a&&a.t=='text'){
      try{
        const bg=cv.getContext('2d').getImageData(Math.round(a.x*cv.width),Math.round(a.y*cv.height),1,1).data,lb=lum(bg),cr=(l1,l2)=>(Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05);
        if(/^#[0-9a-f]{6}$/i.test(a.c)&&cr(lum(hexRGB(a.c)),lb)<3)a.c=cr(1,lb)>=cr(0,lb)?'#ffffff':'#1d1d1d';
        iui();
      }catch(e){}
    }
  };
  window.TKS=TKS;
})();
