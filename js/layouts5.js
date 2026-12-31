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

  /* 7. template 1 dan 2 foto */
  const LN=w=>Math.max(2,w*.0018);

  B('n1_sampul','1 Sampul Nama',(w,h)=>({
    d:[[w*.34,h*.775,w*.32,0,'#b08a45','ln',LN(w)]],
    c:[{x:w*.08,y:h*.07,w:w*.84,h:h*.665}],t:[]
  }),{bg:'#f2eadc',txt:'#1f3a2e',ac:'#b08a45',shape:'rect',bstyle:'solid',fc:'#fbf8f1',fw:.016,font:'Cormorant Garamond',bfont:'Jost',qfont:'Dancing Script',grain:.1},[
    TX('Sinta & Mukhlas',.5,.83,.085,{f:'Cormorant Garamond',c:'#1f3a2e'}),
    TX('20 NOVEMBER 2026',.5,.89,.022,{f:'Jost',c:'#8a6f3a'}),
    TX('ANTARA KITA PHOTOGRAPHY',.5,.94,.016,{f:'Jost',c:'#8a6f3a'})]);

  B('n1_arch','1 Bingkai Lengkung',(w,h)=>({
    c:[{x:w*.24,y:h*.10,w:w*.52,h:h*.58,f:1,sp:'arch'}],t:[]
  }),{bg:'#f2eadc',txt:'#1f3a2e',ac:'#b08a45',shape:'arch',bstyle:'solid',fc:'#fbf6ec',fw:.03,font:'Cormorant Garamond',bfont:'Jost',qfont:'Dancing Script'},[
    TX('Terima kasih',.5,.77,.085,{f:'Dancing Script',c:'#1f3a2e'}),
    TX('untuk setiap doa dan restu',.5,.84,.028,{f:'Jost',c:'#6b5b45'}),
    TX('Sinta & Mukhlas',.5,.905,.04,{f:'Cormorant Garamond',c:'#8a6f3a'})]);

  B('n1_polaroid','1 Polaroid Miring',(w,h)=>({
    c:[{x:w*.25,y:h*.14,w:w*.5,h:h*.58,f:1,rot:-4}],t:[]
  }),{bg:'#e8dcc9',txt:'#2b2420',ac:'#8a6f3a',shape:'rect',bstyle:'solid',fc:'#fbfbf8',fw:.05,font:'Cormorant Garamond',bfont:'Jost',qfont:'Dancing Script'},[
    ST('tape',.36,.15,.24,{r:-10,c:'#d8cfb8'}),
    ST('tape',.69,.68,.24,{r:6,c:'#d8cfb8'}),
    TX('our story',.52,.84,.075,{f:'Dancing Script',c:'#2b2420',r:-4}),
    TX('Sinta & Mukhlas · 20.11.2026',.5,.915,.022,{f:'Jost',c:'#6b5b45'})]);

  B('n1_bulat','1 Foto Bulat',(w,h)=>({
    c:[{x:w*.30,y:h*.10,w:w*.40,h:w*.40,f:1,sp:'circle'}],t:[]
  }),{bg:'#f4efe6',txt:'#2b2420',ac:'#b08a45',shape:'circle',bstyle:'solid',fc:'#ffffff',fw:.035,font:'Cormorant Garamond',bfont:'Jost',qfont:'Dancing Script'},[
    TX('“',.5,.585,.13,{f:'Cormorant Garamond',c:'#b08a45'}),
    TX('Dengan penuh syukur kami|mengundang Anda di hari bahagia kami.',.5,.695,.036,{i:1,c:'#2b2420',f:'Cormorant Garamond',lh:1.4}),
    TX('Sinta & Mukhlas',.5,.825,.06,{f:'Dancing Script',c:'#1f3a2e'}),
    TX('20 NOVEMBER 2026',.5,.895,.022,{f:'Jost',c:'#8a6f3a'})]);

  B('n1_majalah','1 Halaman Majalah',(w,h)=>({
    d:[[w*.645,h*.17,0,h*.66,'#b08a45','ln',LN(w)]],
    c:[{x:0,y:0,w:w*.60,h:h}],t:[]
  }),{bg:'#f2eadc',txt:'#1f3a2e',ac:'#b08a45',shape:'rect',bstyle:'solid',fc:'#ffffff',fw:.014,font:'Cormorant Garamond',bfont:'Jost',qfont:'Dancing Script'},[
    TX('THE|WEDDING|ISSUE',.815,.30,.05,{f:'Cormorant Garamond',c:'#1f3a2e',lh:1.2}),
    TX('Sinta & Mukhlas',.825,.545,.042,{f:'Dancing Script',c:'#8a6f3a'}),
    TX('20.11.2026',.825,.635,.022,{f:'Jost',c:'#6b5b45'}),
    TX('01',.825,.84,.075,{f:'Cormorant Garamond',c:'#b08a45'})]);

  B('n2_arch','2 Lengkung Kembar',(w,h)=>({
    d:[[w*.5,h*.26,0,h*.40,'#b08a45','ln',LN(w)]],
    c:[
      {x:w*.07,y:h*.21,w:w*.39,h:h*.50,f:1,sp:'arch'},
      {x:w*.54,y:h*.21,w:w*.39,h:h*.50,f:1,sp:'arch'}
    ],t:[]
  }),{bg:'#f2eadc',txt:'#1f3a2e',ac:'#b08a45',shape:'arch',bstyle:'solid',fc:'#fbf6ec',fw:.03,font:'Cormorant Garamond',bfont:'Jost',qfont:'Dancing Script'},[
    TX('Two hearts,|one story',.5,.085,.052,{f:'Dancing Script',c:'#1f3a2e',lh:1.15}),
    TX('Sinta & Mukhlas',.5,.795,.06,{f:'Cormorant Garamond',c:'#1f3a2e'}),
    TX('20 NOVEMBER 2026',.5,.865,.022,{f:'Jost',c:'#8a6f3a'})]);

  B('n2_besar','2 Besar + Kecil',(w,h)=>({
    c:[
      {x:w*.06,y:h*.10,w:w*.60,h:h*.66,f:1},
      {x:w*.58,y:h*.55,w:w*.36,h:h*.28,f:1}
    ],t:[]
  }),{bg:'#f4efe4',txt:'#263440',ac:'#b08a45',shape:'rect',bstyle:'solid',fc:'#ffffff',fw:.018,font:'Cormorant Garamond',bfont:'Jost',qfont:'Dancing Script'},[
    TX('kisah kita',.5,.905,.07,{f:'Dancing Script',c:'#263440'})]);

  B('n2_momen','2 Dua Momen',(w,h)=>({
    c:[
      {x:w*.06,y:h*.13,w:w*.42,h:h*.54,f:1},
      {x:w*.52,y:h*.13,w:w*.42,h:h*.54,f:1}
    ],t:[]
  }),{bg:'#1c2b24',txt:'#f3ede0',ac:'#e6c36a',shape:'rect',bstyle:'solid',fc:'#ffffff',fw:.014,font:'Cormorant Garamond',bfont:'Jost',qfont:'Dancing Script'},[
    TX('RANGKAIAN ACARA',.5,.06,.026,{f:'Jost',c:'#e6c36a'}),
    TX('Akad',.27,.74,.06,{f:'Cormorant Garamond',c:'#f3ede0'}),
    TX('Resepsi',.73,.74,.06,{f:'Cormorant Garamond',c:'#f3ede0'}),
    TX('08.00 WIB',.27,.80,.022,{f:'Jost',c:'#d9c9a0'}),
    TX('11.00 WIB',.73,.80,.022,{f:'Jost',c:'#d9c9a0'}),
    TX('Sinta & Mukhlas',.5,.89,.045,{f:'Dancing Script',c:'#e6c36a'})]);

  B('n2_polaroid','2 Tumpuk Polaroid',(w,h)=>({
    c:[
      {x:w*.10,y:h*.10,w:w*.46,h:h*.46,f:1,rot:-5},
      {x:w*.45,y:h*.33,w:w*.46,h:h*.46,f:1,rot:5}
    ],t:[]
  }),{bg:'#e8dfcf',txt:'#2b2420',ac:'#8a6f3a',shape:'rect',bstyle:'solid',fc:'#fbfbf8',fw:.045,font:'Cormorant Garamond',bfont:'Jost',qfont:'Dancing Script'},[
    ST('tape',.33,.105,.22,{r:-10,c:'#d8cfb8'}),
    ST('tape',.68,.325,.22,{r:8,c:'#d8cfb8'}),
    TX('our story',.5,.885,.065,{f:'Dancing Script',c:'#2b2420'}),
    TX('Sinta & Mukhlas',.5,.945,.026,{f:'Jost',c:'#6b5b45'})]);

  B('n2_sim','2 Simetris Klasik',(w,h)=>({
    d:[[w*.24,h*.185,w*.52,0,'#c9b27c','ln',LN(w)],[w*.24,h*.735,w*.52,0,'#c9b27c','ln',LN(w)]],
    c:[
      {x:w*.08,y:h*.24,w:w*.38,h:h*.46,f:1},
      {x:w*.54,y:h*.24,w:w*.38,h:h*.46,f:1}
    ],t:[]
  }),{bg:'#15201a',txt:'#f3ede0',ac:'#c9b27c',shape:'rect',bstyle:'gold',fc:'#c9b27c',fw:.028,font:'Cormorant Garamond',bfont:'Jost',qfont:'Dancing Script',grain:.15},[
    TX('SINTA & MUKHLAS',.5,.105,.05,{f:'Cormorant Garamond',c:'#f3ede0'}),
    TX('20 NOVEMBER 2026',.5,.155,.022,{f:'Jost',c:'#c9b27c'}),
    TX('Dengan penuh syukur',.5,.785,.038,{f:'Cormorant Garamond',c:'#f3ede0'}),
    TX('kami mengundang Anda di hari bahagia kami',.5,.84,.024,{f:'Jost',c:'#d9c9a0'}),
    TX('@antarakitaphotography',.5,.925,.018,{f:'Jost',c:'#c9b27c'})]);

  /* 8. gelombang kedua template 1 dan 2 foto */
  B('m1_undangan','1 Undangan Formal',(w,h)=>({
    d:[[w*.06,h*.05,w*.88,h*.90,'#b08a45','bx',Math.max(2,w*.002)],[w*.085,h*.075,w*.83,h*.85,'#b08a45','bx',Math.max(1,w*.001)],
       [w*.5,h*.565,0,h*.06,'#b08a45','ln',LN(w)]],
    c:[{x:w*.22,y:h*.13,w:w*.56,h:h*.42,f:1,sp:'oval'}],t:[]
  }),{bg:'#f7f2e8',txt:'#2b2420',ac:'#b08a45',shape:'oval',bstyle:'solid',fc:'#ffffff',fw:.028,font:'Cormorant Garamond',bfont:'Jost',qfont:'Dancing Script'},[
    TX('UNDANGAN PERNIKAHAN',.5,.635,.024,{f:'Jost',c:'#8a6f3a'}),
    TX('Sinta & Mukhlas',.5,.71,.085,{f:'Cormorant Garamond',c:'#2b2420'}),
    TX('Sabtu, 20 November 2026',.5,.785,.03,{f:'Cormorant Garamond',i:1,c:'#2b2420'}),
    TX('Jakarta',.5,.845,.022,{f:'Jost',c:'#8a6f3a'})]);

  B('m1_gelap','1 Sinematik Gelap',(w,h)=>({
    d:[[0,0,w,h*.24,'rgba(0,0,0,.55)','grt'],[0,h*.58,w,h*.42,'rgba(0,0,0,.78)','gr']],
    c:[{x:0,y:0,w,h}],t:[]
  }),{bg:'#0b0b0b',txt:'#ffffff',ac:'#c9b27c',shape:'rect',bstyle:'solid',fc:'#ffffff',fw:.012,font:'Cormorant Garamond',bfont:'Jost',qfont:'Dancing Script'},[
    TX('THE WEDDING OF',.5,.075,.024,{f:'Jost',c:'#e6c36a'}),
    TX('Sinta & Mukhlas',.5,.76,.09,{f:'Cormorant Garamond',c:'#ffffff',sh:.5}),
    TX('20 NOVEMBER 2026',.5,.835,.024,{f:'Jost',c:'#e6c36a',sh:.5}),
    TX('Antara Kita Photography',.5,.925,.026,{f:'Dancing Script',c:'#ffffff'})]);

  B('m1_kutipan','1 Kutipan Besar',(w,h)=>({
    d:[[w*.34,h*.475,w*.32,0,'#b08a45','ln',LN(w)]],
    c:[{x:w*.28,y:h*.08,w:w*.44,h:h*.34,f:1,sp:'circle'}],t:[]
  }),{bg:'#f4efe6',txt:'#2b2420',ac:'#b08a45',shape:'circle',bstyle:'solid',fc:'#ffffff',fw:.032,font:'Cormorant Garamond',bfont:'Jost',qfont:'Dancing Script'},[
    TX('“',.5,.565,.14,{f:'Cormorant Garamond',c:'#b08a45'}),
    TX('Cinta bukan tentang menemukan|seseorang yang sempurna, tetapi belajar|melihat yang tidak sempurna dengan sempurna.',.5,.70,.034,{f:'Cormorant Garamond',i:1,c:'#2b2420',lh:1.45}),
    TX('— Sinta & Mukhlas',.5,.885,.028,{f:'Jost',c:'#8a6f3a'})]);

  B('m1_emas','1 Oval Emas',(w,h)=>({
    d:[[0,h*.70,w,h*.30,'rgba(0,0,0,.45)','gr']],
    c:[{x:w*.2,y:h*.09,w:w*.6,h:h*.62,f:1,sp:'oval'}],t:[]
  }),{bg:'#15201a',txt:'#f3ede0',ac:'#c9b27c',shape:'oval',bstyle:'gold',fc:'#c9b27c',fw:.032,font:'Cormorant Garamond',bfont:'Jost',qfont:'Dancing Script',grain:.15},[
    TX('Sinta & Mukhlas',.5,.79,.075,{f:'Cormorant Garamond',c:'#f3ede0'}),
    TX('20 · 11 · 2026',.5,.86,.03,{f:'Jost',c:'#c9b27c'}),
    TX('ANTARA KITA PHOTOGRAPHY',.5,.93,.018,{f:'Jost',c:'#c9b27c'})]);

  B('m1_strip','1 Photo Strip',(w,h)=>({
    d:(()=>{const d=[[w*.14,0,w*.72,h,'#161616']];for(let k=0;k<20;k++){const y=h*(.016+k*.049);d.push([w*.165,y,w*.04,h*.028,'rgba(240,235,220,.9)']);d.push([w*.795,y,w*.04,h*.028,'rgba(240,235,220,.9)'])}return d})(),
    c:[{x:w*.25,y:h*.06,w:w*.5,h:h*.72}],t:[]
  }),{bg:'#0a0a0a',txt:'#f3ede0',ac:'#c9b27c',shape:'rect',bstyle:'line',fc:'#c9b27c',fw:.02,font:'Cormorant Garamond',bfont:'Jost',qfont:'Dancing Script'},[
    TX('OUR STORY',.5,.84,.035,{f:'Jost',c:'#f3ede0'}),
    TX('Sinta & Mukhlas',.5,.905,.055,{f:'Dancing Script',c:'#c9b27c'})]);

  B('m2_oval','2 Oval Kembar',(w,h)=>({
    d:[[w*.5,h*.30,0,h*.36,'#b08a45','ln',LN(w)]],
    c:[
      {x:w*.08,y:h*.17,w:w*.37,h:h*.54,f:1,sp:'oval'},
      {x:w*.55,y:h*.17,w:w*.37,h:h*.54,f:1,sp:'oval'}
    ],t:[]
  }),{bg:'#f2eadc',txt:'#1f3a2e',ac:'#b08a45',shape:'oval',bstyle:'solid',fc:'#fbf6ec',fw:.028,font:'Cormorant Garamond',bfont:'Jost',qfont:'Dancing Script'},[
    TX('Sinta & Mukhlas',.5,.085,.07,{f:'Dancing Script',c:'#1f3a2e'}),
    TX('DUA HATI, SATU CERITA',.5,.145,.02,{f:'Jost',c:'#8a6f3a'}),
    TX('20 NOVEMBER 2026',.5,.805,.028,{f:'Jost',c:'#8a6f3a'}),
    TX('Terima kasih telah menjadi bagian|dari kisah kami',.5,.885,.03,{f:'Cormorant Garamond',i:1,c:'#1f3a2e',lh:1.35})]);

  B('m2_putih','2 Putih Minimalis',(w,h)=>({
    c:[
      {x:w*.06,y:h*.10,w:w*.42,h:h*.58},
      {x:w*.52,y:h*.10,w:w*.42,h:h*.58}
    ],t:[]
  }),{bg:'#ffffff',txt:'#1c1c1c',ac:'#8a6f3a',shape:'rect',bstyle:'solid',fc:'#f4f4f4',fw:.014,font:'Cormorant Garamond',bfont:'Jost',qfont:'Dancing Script'},[
    TX('Sinta & Mukhlas',.5,.80,.065,{f:'Cormorant Garamond',c:'#1c1c1c'}),
    TX('20 NOVEMBER 2026',.5,.86,.022,{f:'Jost',c:'#8a6f3a'}),
    TX('antarakitaphotography',.5,.935,.02,{f:'Jost',c:'#a0988a'})]);

  B('m2_hati','2 Hati',(w,h)=>({
    c:[
      {x:w*.08,y:h*.16,w:w*.38,h:h*.42,f:1,sp:'heart'},
      {x:w*.54,y:h*.16,w:w*.38,h:h*.42,f:1,sp:'heart'}
    ],t:[]
  }),{bg:'#fbeee9',txt:'#5a2a2a',ac:'#c98a8a',shape:'heart',bstyle:'solid',fc:'#ffffff',fw:.03,font:'Cormorant Garamond',bfont:'Jost',qfont:'Dancing Script'},[
    ST('heart',.5,.445,.07,{c:'#e9a7b3'}),
    TX('Sinta & Mukhlas',.5,.66,.08,{f:'Dancing Script',c:'#5a2a2a'}),
    TX('20 NOVEMBER 2026',.5,.735,.026,{f:'Jost',c:'#b06f6f'}),
    TX('With love, always',.5,.84,.036,{f:'Cormorant Garamond',i:1,c:'#5a2a2a'})]);

  B('m2_diagonal','2 Diagonal',(w,h)=>({
    d:[[w*.52,h*.06,w*.06,h*.92,'#b08a45','ln',LN(w)]],
    c:[
      {x:w*.06,y:h*.08,w:w*.46,h:h*.44,f:1},
      {x:w*.48,y:h*.48,w:w*.46,h:h*.44,f:1}
    ],t:[]
  }),{bg:'#f4efe4',txt:'#263440',ac:'#b08a45',shape:'rect',bstyle:'solid',fc:'#ffffff',fw:.018,font:'Cormorant Garamond',bfont:'Jost',qfont:'Dancing Script'},[
    TX('20',.79,.14,.11,{f:'Cormorant Garamond',c:'#b08a45'}),
    TX('11',.79,.25,.11,{f:'Cormorant Garamond',c:'#b08a45'}),
    TX('2026',.79,.345,.03,{f:'Jost',c:'#8a6f3a'}),
    TX('Sinta|&|Mukhlas',.2,.70,.062,{f:'Dancing Script',c:'#263440',lh:1.15})]);

  B('m2_split','2 Setengah Layar',(w,h)=>({
    c:[
      {x:0,y:0,w,h:h*.5},
      {x:0,y:h*.5,w,h:h*.5}
    ],t:[]
  }),{bg:'#0a0a0a',txt:'#ffffff',ac:'#c9b27c',shape:'rect',bstyle:'solid',fc:'#ffffff',fw:.012,font:'Cormorant Garamond',bfont:'Jost',qfont:'Dancing Script'},[
    ST('paper',.5,.5,.68,{c:'#15201a'}),
    TX('Sinta & Mukhlas',.5,.445,.06,{f:'Cormorant Garamond',c:'#f3ede0'}),
    TX('20 NOVEMBER 2026',.5,.565,.026,{f:'Jost',c:'#c9b27c'}),
    TX('TWO MOMENTS · ONE STORY',.5,.115,.021,{f:'Jost',c:'#ffffff',sh:.5}),
    TX('ANTARA KITA PHOTOGRAPHY',.5,.89,.019,{f:'Jost',c:'#ffffff',sh:.5})]);

  /* 9. slide kosong yang saling menyambung: 2 slide dan 3 slide panorama tanpa teks dan hiasan */
  const blankPano=n=>(w,h)=>{
    const u=w/n,c=[];
    for(let i=0;i<n;i++)c.push({x:i*u,y:0,w:u,h:h,f:1});
    return{c,t:[]};
  };
  const BP={bg:'#ffffff',txt:'#1c1c1c',ac:'#b08a45',shape:'rect',bstyle:'none',fc:'#ffffff',fw:.018,trans:'slide',font:'Cormorant Garamond',bfont:'Jost',qfont:'Dancing Script',ls:.12};
  B('pano2k','2 Slide Kosong Sambung',blankPano(2),{...BP,pano:2});
  B('pano3k','3 Slide Kosong Sambung',blankPano(3),{...BP,pano:3});
})();
