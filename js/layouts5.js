/* template tambahan: detail zoom dengan garis penghubung, dan nama tulisan sambung */
(function(){
  const B=(key,name,fn,preset,items)=>{LAY[key]=[name,fn,preset||null,items||null]};
  const TX=(txt,x,y,s,o)=>{o=o||{};return{t:'text',x,y,s,r:o.r||0,o:1,c:o.c||'#263440',txt,f:o.f||'Dancing Script',al:'center',lh:o.lh||1.05,sh:0,ol:0,olc:'#000000',b:0,i:0,bg:'',lk:0}};

  /* kotak sumber kecil di foto utama (posisi relatif terhadap foto utama) */
  const ZSRC=[[.535,.194,.062,.058],[.418,.368,.055,.075],[.352,.512,.062,.052],[.548,.822,.062,.058]];
  /* hitung kotak sumber dari data sel (dipakai gambar kanvas dan pengendali geser di ui.js) */
  const zbox=(w,h,C)=>{
    C=C||[];
    const g0=C[0]&&C[0].g,dx=g0&&g0.dx||0,dy=g0&&g0.dy||0,dw=g0&&g0.dw||0,dh=g0&&g0.dh||0;
    const mx=dx*w,my=dy*h,mw=Math.max(20,w+dw*w),mh=Math.max(20,h+dh*h);
    return ZSRC.map((s,i)=>{
      const sg=C[i+1]&&C[i+1].g;
      return{x:mx+s[0]*mw+(sg&&sg.sx||0)*w,y:my+s[1]*mh+(sg&&sg.sy||0)*h,w:s[2]*mw,h:s[3]*mh};
    });
  };
  window.__yzoomBoxes=(w,h)=>zbox(w,h,typeof cells!=='undefined'?cells:[]);

  /* 1. foto utama penuh + 4 foto detail + garis penghubung dari kotak di foto utama.
        Garis, kotak kecil, dan kotak detail bisa digeser sendiri-sendiri. */
  B('y_zoom','Detail Zoom',(w,h)=>{
    const C=typeof cells!=='undefined'?cells:[];
    const adj=(r,g)=>{g=g||{};return{x:r.x+(g.dx||0)*w,y:r.y+(g.dy||0)*h,w:Math.max(20,r.w+(g.dw||0)*w),h:Math.max(20,r.h+(g.dh||0)*h)}};
    const edge=(r,tx,ty)=>{const cx=r.x+r.w/2,cy=r.y+r.h/2,dx=tx-cx,dy=ty-cy;if(!dx&&!dy)return[cx,cy];const sx=dx?r.w/2/Math.abs(dx):1e9,sy=dy?r.h/2/Math.abs(dy):1e9,s=Math.min(sx,sy);return[cx+dx*s,cy+dy*s]};
    const base=[
      {x:.661,y:.099,w:.167,h:.178}, /* kanan atas */
      {x:.156,y:.217,w:.143,h:.152}, /* kiri atas */
      {x:.102,y:.602,w:.248,h:.247}, /* kiri bawah */
      {x:.699,y:.596,w:.190,h:.198}  /* kanan bawah */
    ];
    const ins=base.map(r=>({x:w*r.x,y:h*r.y,w:w*r.w,h:h*r.h,f:1}));
    const boxes=zbox(w,h,C);
    const lw=Math.max(1.5,w*.0017);
    const L=(x1,y1,x2,y2)=>[x1,y1,x2-x1,y2-y1,'#ffffff','ln',lw];
    const X=(x,y,ww,hh)=>[x,y,ww,hh,'#ffffff','bx',lw];
    const d2=[],bx=[];
    boxes.forEach((sb,i)=>{
      const ri=adj({x:w*base[i].x,y:h*base[i].y,w:w*base[i].w,h:h*base[i].h},C[i+1]&&C[i+1].g);
      const sc={x:sb.x+sb.w/2,y:sb.y+sb.h/2},ic={x:ri.x+ri.w/2,y:ri.y+ri.h/2};
      const a=edge(sb,ic.x,ic.y),b=edge(ri,sc.x,sc.y);
      d2.push(L(a[0],a[1],b[0],b[1]));
      bx.push(X(sb.x,sb.y,sb.w,sb.h));
    });
    return{c:[{x:0,y:0,w:w,h:h},...ins],d2:d2.concat(bx),t:[]};
  },{bg:'#0b0b0b',txt:'#ffffff',shape:'rect',bstyle:'solid',fc:'#ffffff',fw:.012});

  /* 2. satu foto 2:3 di tengah latar putih + nama tulisan sambung di atas */
  B('y_script','Nama Tulisan',(w,h)=>({
    c:[{x:w*.075,y:0,w:w*.85,h:h}],t:[]
  }),{bg:'#ffffff',txt:'#263440'},[TX('Rizqi|Via',.5,.135,.078)]);

  /* 3. tiga slide kolase yang menyambung (panorama 3 slide): foto lebar menyeberang batas slide */
  B('samk3','Sambung 3 Kolase',(w,h)=>{
    const u=w/3,P=(i,x,y,a,b)=>({x:(i+x)*u,y:y*h,w:a*u,h:b*h});
    return{c:[
      P(0,.011,.276,.179,.206), /* kiri atas: kotak kecil */
      P(0,.196,.132,.607,.195), /* atas: foto lebar */
      P(0,.196,.332,.607,.531), /* tengah: foto utama */
      P(0,.813,.201,.497,.600), /* menyeberang slide 1 ke slide 2 */
      P(1,.319,.036,.576,.560), /* slide 2 atas */
      P(1,.319,.601,.576,.351), /* slide 2 bawah */
      P(1,.906,.129,.623,.745), /* menyeberang slide 2 ke slide 3 */
      P(2,.544,.165,.353,.429), /* slide 3 kanan atas */
      P(2,.637,.601,.363,.390)  /* slide 3 kanan bawah */
    ],t:[]};
  },{bg:'#f7f3ea',txt:'#1c1c1c',pano:3},[
    TX('Wedding day',(0+.178)/3,.2,.024,{f:'Playfair Display',r:90,c:'#2a2a2a'}),
    TX('Shahrul & Nabilah',(0+.153)/3,.652,.062,{f:'Dancing Script',r:90,c:'#1c1c1c'})
  ]);

  /* 4. kanvas bebas: tidak ada kotak kosong. Foto muncul saat ditambahkan, lalu tiap foto
        bebas digeser, diubah bentuk (persegi/potret/lanskap) dan ukurannya. */
  const FOFF=[[.28,.16],[.34,.20],[.24,.24],[.32,.28],[.26,.32],[.38,.16],[.22,.18],[.30,.22],[.26,.26]];
  B('bebas','Kanvas Bebas',(w,h)=>{
    if(window.__bebasThumb)return{c:[{x:w*.07,y:h*.08,w:w*.46,h:h*.5,f:1,hid:1},{x:w*.4,y:h*.44,w:w*.46,h:h*.5,f:1,hid:1}],t:[]};
    const C=typeof cells!=='undefined'?cells:[],out=[];
    for(let i=0;i<9;i++){
      const c=C[i];
      if(!c||!c.imgs.length){out.push({x:-9999,y:-9999,w:0,h:0,hid:1});continue}
      const o=FOFF[i%FOFF.length];
      out.push({x:w*o[0],y:h*o[1],w:w*.4,h:h*.52,f:1});
    }
    return{c:out,t:[]};
  },{bg:'#f5f1ea',txt:'#263440',shape:'rect',bstyle:'solid',fc:'#ffffff',fw:.016});
})();
