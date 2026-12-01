/* template tematik studio foto: sampul, detail, acara, penutup, testimoni, paket, sebelum-sesudah, portofolio, promo, dan gaya visual */
(function(){
  QC[4]=['#c9b27c','#15201a'];
  const TX=(txt,x,y,s,o)=>{o=o||{};return{t:'text',x,y,s,r:o.r||0,o:1,c:o.c||'#ffffff',txt,f:o.f||'Playfair Display',al:'center',lh:o.lh||1.15,sh:o.sh||0,ol:0,olc:'#000000',b:o.b||0,i:o.i||0,bg:o.bg||'',lk:0}};
  const ST=(t,x,y,s,o)=>{o=o||{};return{t,x,y,s,r:o.r||0,o:1,c:o.c||'#f3e6c8',txt:'',f:'Playfair Display',al:'center',lh:1.1,sh:0,ol:0,olc:'#000000',b:0,i:0,bg:'',lk:0}};
  const FR={shape:'rect',bstyle:'solid',fc:'#ffffff',fw:.05};
  const REG=(m,w,h,a)=>({x:w*m+a[0]*w*(1-2*m),y:a[1]*h,w:a[2]*w*(1-2*m),h:a[3]*h});
  const B=(key,name,fn,preset,items)=>{LAY[key]=[name,fn,preset||null,items||null]};

  B('y_cover','Sampul Pembuka',(w,h)=>({c:[{x:0,y:0,w,h}],d:[[0,h*.42,w,h*.58,'rgba(0,0,0,.7)','gr']],t:[]}),{bg:'#0a0a0a'},[
    TX('THE WEDDING OF',.5,.69,.026,{f:'Jost',c:'#f3e6c8'}),
    TX('Sinta & Mukhlas',.5,.78,.1),
    TX('20 NOVEMBER 2026',.5,.87,.028,{f:'Jost',c:'#f3e6c8'}),
    TX('JAKARTA',.5,.915,.022,{f:'Jost',c:'#d9c9a0'})]);

  B('y_detail','Detail Pernikahan',(w,h)=>{
    const m=.06,y0=.14,H=.8,r=a=>({x:w*m+a[0]*w*(1-2*m),y:h*(y0+a[1]*H),w:a[2]*w*(1-2*m),h:a[3]*h*H});
    return{c:[[0,0,.58,.5],[.6,0,.4,.3],[.6,.32,.4,.18],[0,.52,.4,.48],[.42,.52,.58,.48]].map(r),t:[]}},
    {bg:'#f4efe6',txt:'#2b2420'},[TX('The Details',.5,.075,.075,{f:'Dancing Script',c:'#2b2420'})]);

  B('y_acara','Rangkaian Acara',(w,h)=>({c:[0,1,2].map(i=>({x:w*.06,y:h*(.16+.27*i),w:w*.42,h:h*.23})),t:[]}),{bg:'#1c2b24',txt:'#f3ede0'},
    [TX('RANGKAIAN ACARA',.5,.075,.04,{f:'Jost',c:'#e6c36a'})].concat(
      [['Akad Nikah','08.00 WIB'],['Resepsi','11.00 WIB'],['Adat','19.00 WIB']].flatMap((a,i)=>[
        TX(a[0],.74,.255+.27*i,.055,{c:'#f3ede0'}),TX(a[1],.74,.315+.27*i,.03,{f:'Jost',c:'#d9c9a0'})])));

  B('y_tutup','Penutup dan Ajakan',(w,h)=>({c:[{x:w*.22,y:h*.07,w:w*.56,h:h*.4,f:1}],t:[]}),
    {shape:'arch',bstyle:'solid',fc:'#e8dcc0',fw:.03,bg:'#15201a',txt:'#f3ede0'},[
    TX('Terima kasih',.5,.56,.09,{f:'Dancing Script',c:'#f3ede0'}),
    TX('Siap mengabadikan hari bahagia Anda',.5,.63,.03,{f:'Jost',c:'#d9c9a0'}),
    TX('SLOT TANGGAL TERBATAS',.5,.72,.032,{f:'Jost',b:1,c:'#15201a',bg:'#c9b27c'}),
    TX('WhatsApp 08xx-xxxx-xxxx',.5,.81,.034,{f:'Jost',c:'#f3ede0'}),
    TX('@antarakitaphotography',.5,.86,.03,{f:'Jost',c:'#d9c9a0'})]);

  B('y_testi','Testimoni Klien',(w,h)=>({c:[{x:w*.3,y:h*.09,w:w*.4,h:w*.4,f:1}],t:[]}),
    {shape:'circle',bstyle:'solid',fc:'#e8dcc0',fw:.03,bg:'#f4efe6',txt:'#2b2420'},[
    TX('“',.5,.54,.16,{c:'#c9b27c'}),
    TX('Terima kasih sudah mengabadikan|hari bahagia kami dengan begitu indah.',.5,.65,.04,{i:1,c:'#2b2420',lh:1.3}),
    TX('— Sinta & Mukhlas',.5,.79,.03,{f:'Jost',c:'#8a6f3a'}),
    TX('★★★★★',.5,.86,.04,{f:'Jost',c:'#c9a24a'})]);

  B('y_paket','Daftar Paket',(w,h)=>({c:[0,1,2].map(i=>({x:w*(.05+.31*i),y:h*.17,w:w*.28,h:h*.26})),t:[]}),{bg:'#f4efe6',txt:'#2b2420'},
    [TX('DAFTAR PAKET',.5,.075,.045,{c:'#2b2420'}),TX('Pilih paket sesuai kebutuhan Anda',.5,.115,.026,{f:'Jost',c:'#6b5b45'})].concat(
      [['SILVER','Rp 3.500.000','1 fotografer|150 foto edit|Album 20x30'],['GOLD','Rp 5.500.000','2 fotografer|300 foto edit|Album 25x35'],['PLATINUM','Rp 8.500.000','2 fotografer + video|500 foto edit|Album premium']].flatMap((a,i)=>{
        const x=.19+.31*i;return[TX(a[0],x,.5,.04,{b:1,c:'#2b2420'}),TX(a[1],x,.555,.032,{f:'Jost',c:'#8a6f3a'}),TX(a[2],x,.67,.022,{f:'Jost',c:'#2b2420',lh:1.6})]})));

  B('y_ba','Sebelum dan Sesudah',(w,h)=>({c:[{x:w*.04,y:h*.15,w:w*.455,h:h*.66},{x:w*.505,y:h*.15,w:w*.455,h:h*.66}],d:[[w*.495,h*.15,w*.01,h*.66,'#ffffff']],t:[]}),{bg:'#101010',txt:'#ffffff'},[
    TX('EDIT FOTO',.5,.075,.05),TX('SEBELUM',.265,.86,.034,{f:'Jost'}),TX('SESUDAH',.735,.86,.034,{f:'Jost',c:'#c9b27c'}),
    ST('ring',.5,.48,.08,{c:'#ffffff'}),TX('‹ ›',.5,.48,.034,{f:'Jost'})]);

  B('y_porto','Portofolio + Logo',(w,h)=>{
    const g=w*.012,cw=(w*.92-2*g)/3,H=3*cw+2*g,c=grid(3,3,w*.04,(h-H)/2,w*.92,H,g);c[4].q=4;
    return{c,t:[]}},{bg:'#101612',txt:'#f3ede0',quote:'ANTARA KITA|PHOTOGRAPHY',qfont:'Cormorant Garamond'},
    [TX('PORTOFOLIO',.5,.075,.04,{f:'Jost',c:'#e6c36a'}),TX('@antarakitaphotography',.5,.925,.03,{f:'Jost',c:'#d9c9a0'})]);

  B('y_promo','Promo Musiman',(w,h)=>({c:[{x:w*.07,y:h*.46,w:w*.4,h:h*.36},{x:w*.53,y:h*.4,w:w*.4,h:h*.36}],t:[]}),{bg:'#173a2c',txt:'#f3ede0'},[
    TX('PROMO',.5,.12,.2,{f:'Dancing Script',c:'#e6c36a'}),TX('AKHIR TAHUN',.5,.235,.05,{f:'Jost'}),
    TX('Diskon hingga 20%',.5,.32,.04,{i:1}),TX('Booking sebelum 31 Desember',.5,.88,.03,{f:'Jost'}),
    TX('WA 08xx-xxxx-xxxx',.5,.93,.034,{f:'Jost',b:1,c:'#e6c36a'}),ST('sparkle',.12,.22,.08,{c:'#e6c36a'}),ST('sparkle',.88,.33,.06,{c:'#e6c36a'})]);

  B('y_film','Film Strip',(w,h)=>{
    const d=[[w*.05,0,w*.9,h,'#161616']];
    for(let k=0;k<22;k++){const y=h*(.015+k*.0445);d.push([w*.075,y,w*.045,h*.026,'rgba(240,235,220,.9)']);d.push([w*.88,y,w*.045,h*.026,'rgba(240,235,220,.9)'])}
    return{c:[0,1,2,3].map(i=>({x:w*.2,y:h*(.035+.2375*i),w:w*.6,h:h*.22})),d,t:[]}},{bg:'#0a0a0a',txt:'#f3ede0'});

  B('y_pol','Tumpukan Polaroid',(w,h)=>({c:[[.08,.07,.5,.36],[.42,.2,.5,.36],[.1,.48,.5,.36],[.42,.6,.5,.34]].map(a=>({x:w*a[0],y:h*a[1],w:w*a[2],h:h*a[3],f:1})),t:[]}),
    Object.assign({bg:'#e8dfcf',txt:'#2b2420'},FR),[ST('tape',.25,.075,.25,{r:-12}),ST('tape',.78,.2,.25,{r:10})]);

  B('y_scrap','Scrapbook',(w,h)=>({c:[[.06,.08,.5,.34],[.5,.3,.44,.3],[.1,.6,.42,.3]].map(a=>({x:w*a[0],y:h*a[1],w:w*a[2],h:h*a[3],f:1})),t:[]}),
    Object.assign({bg:'#efe6d6',txt:'#2b2420'},FR),[ST('tape',.2,.085,.22,{r:-8}),ST('tape',.72,.31,.22,{r:7}),ST('tape',.25,.61,.22,{r:-5}),
      TX('our story',.74,.82,.07,{f:'Dancing Script',c:'#2b2420',r:-8}),ST('heart',.86,.12,.07,{c:'#e9a7b3'})]);

  B('y_maj','Halaman Majalah',(w,h)=>({c:[{x:0,y:0,w,h}],d:[[0,0,w,h*.28,'rgba(0,0,0,.65)','grt'],[0,h*.7,w,h*.3,'rgba(0,0,0,.7)','gr']],t:[]}),{bg:'#0a0a0a'},[
    TX('WEDDING JOURNAL',.5,.085,.085,{b:1,sh:.6}),TX('THE LOVE ISSUE',.5,.14,.028,{f:'Jost',sh:.6}),
    TX('Sinta & Mukhlas',.5,.82,.07,{sh:.6}),TX('Sebuah kisah cinta yang indah',.5,.89,.03,{f:'Jost',i:1,sh:.6})]);

  B('y_pos','Kartu Pos',(w,h)=>({c:[{x:w*.07,y:h*.12,w:w*.5,h:h*.62,f:1},{x:w*.68,y:h*.1,w:w*.24,h:h*.22,f:1}],
    d:[[w*.62,h*.5,w*.3,2,'rgba(43,36,32,.55)'],[w*.62,h*.56,w*.3,2,'rgba(43,36,32,.55)'],[w*.62,h*.62,w*.3,2,'rgba(43,36,32,.55)']],t:[]}),
    {shape:'rect',bstyle:'stamp',fc:'#f7f1e3',fw:.045,bg:'#e9dfc9',txt:'#2b2420'},[
    TX('Salam dari|Jakarta',.77,.42,.05,{f:'Dancing Script',c:'#2b2420'}),TX('Sinta & Mukhlas',.77,.7,.03,{f:'Jost',c:'#8a6f3a'}),TX('20.11.2026',.35,.84,.04,{f:'Dancing Script',c:'#2b2420'})]);
})();
