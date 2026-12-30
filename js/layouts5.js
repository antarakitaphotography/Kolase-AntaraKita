/* template tambahan: detail zoom dengan garis penghubung, dan nama tulisan sambung */
(function(){
  const B=(key,name,fn,preset,items)=>{LAY[key]=[name,fn,preset||null,items||null]};
  const TX=(txt,x,y,s,o)=>{o=o||{};return{t:'text',x,y,s,r:o.r||0,o:1,c:o.c||'#263440',txt,f:o.f||'Dancing Script',al:o.al||'center',lh:o.lh||1.05,sh:0,ol:0,olc:'#000000',b:o.b||0,i:o.i||0,bg:o.bg||'',lk:0}};
  const ST=(t,x,y,s,o)=>{o=o||{};return{t,x,y,s,r:o.r||0,o:1,c:o.c||'#c9b27c',txt:'',f:'Caveat',al:'center',lh:1.1,sh:0,ol:0,olc:'#000000',b:0,i:0,bg:'',lk:0}};
  const CT={bg:'#f2eadc',txt:'#1f3a2e',ac:'#b08a45',shape:'rect',bstyle:'solid',fc:'#ffffff',fw:.018,pano:0,trans:'slide',grain:.12,ls:.12,wms:.16,wmo:.9,wmp:'br',font:'Cormorant Garamond',bfont:'Jost',qfont:'Dancing Script'};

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

  /* 4. enam template yang saling menyambung antar slide */
  B('conn_pan4','Sambung Panorama 4',(w,h)=>{
    const u=w/4,P=(i,x,y,a,b)=>({x:(i+x)*u,y:y*h,w:a*u,h:b*h,f:1});
    return{c:[
      P(0,.03,.08,.90,.38),
      P(0,.03,.50,.52,.42),
      P(0,.58,.50,.84,.42),
      P(1,.10,.08,.80,.36),
      P(1,.62,.48,.78,.44),
      P(2,.10,.08,.82,.36),
      P(2,.50,.48,.94,.44),
      P(3,.10,.08,.84,.36),
      P(3,.08,.48,.86,.44)
    ],t:[]};
  },{bg:'#fffcf6',txt:'#1c1c1c',ac:'#b08a45',pano:4,trans:'slide',shape:'rect',bstyle:'solid',fc:'#ffffff',fw:.016,font:'Cormorant Garamond',bfont:'Jost'},
  [TX('OUR JOURNEY',.5,.035,.028,{f:'Jost',c:'#8a6f3a'})]);

  B('conn_tl3','Garis Waktu 3',(w,h)=>{
    const u=w/3,P=(i,x,y,a,b)=>({x:(i+x)*u,y:y*h,w:a*u,h:b*h,f:1});
    const y=h*.5,lw=Math.max(2,w*.0022),col='#b08a45',d=[[w*.025,y,w*.95,0,col,'ln',lw]];
    const cells=[P(0,.07,.11,.38,.31),P(0,.50,.58,.38,.31),P(1,.07,.11,.38,.31),P(1,.50,.58,.38,.31),P(2,.07,.11,.38,.31),P(2,.50,.58,.38,.31)];
    cells.forEach((r,i)=>{
      const cx=r.x+r.w/2,cy=i%2?r.y:r.y+r.h;
      d.push([cx,Math.min(cy,y),0,Math.abs(y-cy),col,'ln',lw]);
      d.push([cx-w*.008,y-w*.008,w*.016,w*.016,col]);
    });
    return{d,c:cells,t:[]};
  },{bg:'#f5efe3',txt:'#2b2420',ac:'#b08a45',shape:'rect',bstyle:'solid',fc:'#ffffff',fw:.018,pano:3,trans:'slide',font:'Cormorant Garamond',bfont:'Jost'},
  [TX('perjalanan kita',.5,.5,.05,{f:'Dancing Script',c:'#8a6f3a',bg:'#f5efe3'})]);

  B('conn_tx3','Teks Berjalan 3',(w,h)=>{
    const u=w/3,P=(i,x,y,a,b)=>({x:(i+x)*u,y:y*h,w:a*u,h:b*h,f:1});
    const y=h*.16,lw=Math.max(2,w*.0022),d=[[w*.03,y,w*.94,0,'#b08a45','ln',lw]];
    return{c:[P(0,.14,.23,.72,.53),P(1,.14,.23,.72,.53),P(2,.14,.23,.72,.53)],d,t:[]};
  },{bg:'#f5efe3',txt:'#2b2420',ac:'#b08a45',shape:'rect',bstyle:'solid',fc:'#ffffff',fw:.018,pano:3,trans:'slide',font:'Cormorant Garamond',bfont:'Jost'},
  [TX('Setiap langkah',1/6,.09,.045,{f:'Dancing Script',c:'#2b2420'}),
   TX('menuju satu',.5,.09,.045,{f:'Dancing Script',c:'#2b2420'}),
   TX('cerita abadi',5/6,.09,.045,{f:'Dancing Script',c:'#2b2420'}),
   TX('01',1/6,.88,.026,{f:'Jost',c:'#8a6f3a'}),
   TX('02',.5,.88,.026,{f:'Jost',c:'#8a6f3a'}),
   TX('03',5/6,.88,.026,{f:'Jost',c:'#8a6f3a'})]);

  B('conn_pol3','Polaroid Bersambung 3',(w,h)=>{
    const u=w/3,P=(i,x,y,a,b,rot)=>({x:(i+x)*u,y:y*h,w:a*u,h:b*h,f:1,rot});
    return{c:[
      P(0,.07,.12,.42,.42,-4),
      P(0,.52,.56,.68,.36,2),
      P(1,.06,.10,.42,.42,3),
      P(1,.62,.54,.68,.38,-3),
      P(2,.10,.12,.42,.42,-2),
      P(2,.62,.56,.34,.34,4)
    ],t:[]};
  },{bg:'#e8dcc9',txt:'#2b2420',ac:'#8a6f3a',shape:'rect',bstyle:'solid',fc:'#fbfbf8',fw:.035,pano:3,trans:'slide',font:'Cormorant Garamond',bfont:'Jost'},
  [ST('tape',.093,.105,.18,{r:-6,c:'#d8cfb8'}),
   ST('tape',.287,.54,.18,{r:4,c:'#d8cfb8'}),
   ST('tape',.423,.085,.18,{r:-4,c:'#d8cfb8'}),
   ST('tape',.653,.52,.18,{r:5,c:'#d8cfb8'}),
   ST('tape',.77,.105,.18,{r:4,c:'#d8cfb8'}),
   TX('our story',.5,.95,.05,{f:'Dancing Script',c:'#3a2f24'})]);

  B('conn_grid3','Grid Bergeser 3',(w,h)=>{
    const u=w/3,P=(i,x,y,a,b)=>({x:(i+x)*u,y:y*h,w:a*u,h:b*h,f:1});
    return{c:[
      P(0,.05,.10,.42,.34),
      P(0,.52,.10,.62,.34),
      P(1,.22,.10,.34,.34),
      P(1,.62,.10,.56,.34),
      P(2,.26,.10,.34,.34),
      P(2,.66,.10,.29,.34),
      P(0,.10,.56,.44,.34),
      P(0,.62,.56,.72,.34),
      P(1,.44,.56,1.46,.34)
    ],t:[]};
  },{bg:'#f4efe7',txt:'#263440',ac:'#b08a45',shape:'rect',bstyle:'solid',fc:'#ffffff',fw:.02,pano:3,trans:'slide',font:'Cormorant Garamond',bfont:'Jost'},
  [TX('kisah kita',.5,.95,.04,{f:'Dancing Script',c:'#8a6f3a'})]);

  B('conn_tema','Tema Senada',(w,h)=>{
    const m=w*.06,g=w*.025,y0=h*.09,H=h*.66;
    return{c:grid(2,2,m,y0,w-2*m,H,g).map(r=>({...r,f:1})),t:[]};
  },{bg:'#f4efe4',txt:'#263440',ac:'#b08a45',shape:'rect',bstyle:'solid',fc:'#ffffff',fw:.018,pano:0,trans:'slide',font:'Cormorant Garamond',bfont:'Jost',qfont:'Dancing Script'},
  [TX('Kisah Kita',.5,.84,.065,{f:'Dancing Script',c:'#263440'}),
   TX('SATU TEMA · SATU CERITA',.5,.92,.022,{f:'Jost',c:'#8a6f3a'})]);

  /* 5. paket carousel aesthetic 5 slide: cream, hijau tua, emas, serif dan script */
  B('aes_cover','Carousel 1 Sampul',(w,h)=>({
    d:[[w*.32,h*.748,w*.36,0,'#b08a45','ln',Math.max(2,w*.0018)]],
    c:[{x:w*.08,y:h*.12,w:w*.84,h:h*.56,f:1}],t:[]
  }),{...CT},[
    TX('Sinta & Mukhlas',.5,.805,.078,{f:'Cormorant Garamond',c:'#1f3a2e'}),
    TX('20 NOVEMBER 2026',.5,.858,.022,{f:'Jost',c:'#8a6f3a'}),
    TX('ANTARA KITA PHOTOGRAPHY',.5,.905,.017,{f:'Jost',c:'#8a6f3a'}),
    TX('01 / 05',.93,.955,.015,{f:'Jost',c:'#8a6f3a'})]);

  B('aes_detail','Carousel 2 Detail',(w,h)=>({
    d:[[w*.35,h*.112,w*.3,0,'#b08a45','ln',Math.max(2,w*.0018)]],
    c:[
      {x:w*.08,y:h*.15,w:w*.40,h:h*.31,f:1},
      {x:w*.52,y:h*.15,w:w*.40,h:h*.31,f:1},
      {x:w*.08,y:h*.50,w:w*.84,h:h*.31,f:1}
    ],t:[]
  }),{...CT},[
    TX('The Details',.5,.085,.06,{f:'Dancing Script',c:'#1f3a2e'}),
    TX('02 / 05',.93,.955,.015,{f:'Jost',c:'#8a6f3a'})]);

  B('aes_main','Carousel 3 Utama',(w,h)=>({
    c:[
      {x:w*.08,y:h*.12,w:w*.54,h:h*.67,f:1},
      {x:w*.66,y:h*.12,w:w*.26,h:h*.32,f:1},
      {x:w*.66,y:h*.47,w:w*.26,h:h*.32,f:1}
    ],t:[]
  }),{...CT},[
    TX('Momen Utama',.5,.86,.065,{f:'Cormorant Garamond',c:'#1f3a2e'}),
    TX('03 / 05',.93,.955,.015,{f:'Jost',c:'#8a6f3a'})]);

  B('aes_quote','Carousel 4 Kutipan',(w,h)=>({
    c:[{x:w*.33,y:h*.11,w:w*.34,h:w*.34,f:1,sp:'circle'}],t:[]
  }),{...CT},[
    TX('“',.5,.485,.11,{f:'Cormorant Garamond',c:'#b08a45'}),
    TX('Terima kasih sudah|mengabadikan hari bahagia kami.',.5,.575,.039,{f:'Cormorant Garamond',c:'#1f3a2e',lh:1.25}),
    TX('— Sinta & Mukhlas',.5,.70,.03,{f:'Jost',c:'#8a6f3a'}),
    TX('04 / 05',.93,.955,.015,{f:'Jost',c:'#8a6f3a'})]);

  B('aes_close','Carousel 5 Penutup',(w,h)=>({
    d:[[w*.32,h*.56,w*.36,0,'#b08a45','ln',Math.max(2,w*.0018)]],
    c:[{x:w*.2,y:h*.10,w:w*.6,h:h*.42,f:1,sp:'arch'}],t:[]
  }),{...CT},[
    TX('Terima kasih',.5,.63,.085,{f:'Dancing Script',c:'#1f3a2e'}),
    TX('Siap mengabadikan hari bahagia Anda',.5,.70,.028,{f:'Jost',c:'#1f3a2e'}),
    TX('WA 08xx-xxxx-xxxx',.5,.785,.034,{f:'Jost',c:'#1f3a2e',b:1}),
    TX('@antarakitaphotography',.5,.84,.024,{f:'Jost',c:'#8a6f3a'}),
    TX('05 / 05',.93,.955,.015,{f:'Jost',c:'#8a6f3a'})]);

  /* 6. kanvas bebas: tidak ada kotak kosong. Foto muncul saat ditambahkan, lalu tiap foto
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
