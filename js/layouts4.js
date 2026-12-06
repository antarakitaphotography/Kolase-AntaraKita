/* template scrapbook: huruf bergambar, kolase acak, kartu membulat, polaroid + amplop, photo strip, amplop renda, perangko + renda */
(function(){
  document.fonts.load('40px "Alfa Slab One"');
  const D2R=Math.PI/180;
  const TX=(txt,x,y,s,o)=>{o=o||{};return{t:'text',x,y,s,r:o.r||0,o:1,c:o.c||'#f4f0e0',txt,f:o.f||'Caveat',al:o.al||'center',lh:o.lh||1.15,sh:o.sh||0,ol:0,olc:'#000000',b:o.b||0,i:o.i||0,bg:'',lk:0}};
  const ST=(t,x,y,s,o)=>{o=o||{};return{t,x,y,s,r:o.r||0,o:1,c:o.c||(t=='tape'?'#f3ece0':t=='paper'?'#f2ead9':t=='envelope'?'#cdb9a0':t=='sealred'?'#a8281f':t=='butterfly'?'#efe3cd':'#c9a24a'),txt:'',f:'Caveat',al:'center',lh:1.1,sh:0,ol:0,olc:'#000000',b:0,i:0,bg:'',lk:0}};
  const GREEN={bg:'#1f4a12',txt:'#f4f0e0'};
  const B=(key,name,fn,preset,items)=>{LAY[key]=[name,fn,preset||null,items||null]};
  const bgd=(w,h,kind)=>[0,0,w,h,'bg',kind||'nz'];

  /* 1. huruf bergambar + bingkai renda */
  B('z_love','Huruf Bergambar',(w,h)=>({
    d:[bgd(w,h)],
    c:[{x:w*.095,y:h*.13,w:w*.81,h:h*.205,mk:1},
       {x:w*.143,y:h*.415,w:w*.343,h:h*.41,f:1,sp:'oval',bs:'renda',fw:.15,fc:'#f1ead8'},
       {x:w*.622,y:h*.741-w*.109,w:w*.218,h:w*.218,f:1,sp:'circle',bs:'renda',fw:.25,fc:'#f1ead8'}],t:[]}),
    Object.assign({title:'LOVE',font:'Alfa Slab One'},GREEN),
    [TX('“Loved you yesterday, love you still,|always have, always will”',.72,.475,.03,{f:'Caveat'})]);

  /* 2. kolase acak 8 foto */
  B('z_acak','Kolase Acak 8',(w,h)=>({
    d:[bgd(w,h),[w*.516,h*.688,w*.124,h*.03,'#0a0a0a']],
    c:[[.102,.156,.213,.288],[.333,.088,.337,.17],[.333,.27,.337,.402],[.689,.195,.2,.258],[.119,.459,.2,.27],[.689,.465,.21,.24],[.248,.688,.243,.22],[.516,.725,.324,.163]]
       .map(a=>({x:w*a[0],y:h*a[1],w:w*a[2],h:h*a[3]})),t:[]}),
    GREEN,[TX('The Moment|Niken & Fajar',.8,.115,.033,{f:'Caveat'})]);

  /* 3. tiga kartu membulat + paragraf */
  B('z_bulat','Kartu Membulat',(w,h)=>({
    d:[bgd(w,h)],
    c:[[.108,.08,.43,.567],[.514,.197,.378,.486],[.244,.565,.309,.347]].map(a=>({x:w*a[0],y:h*a[1],w:w*a[2],h:h*a[3],f:1,sp:'rounded',rr:.2,bs:'none'})),
    qp:[[w*.733,h*.78,w*.3,w*.0125,'#f4f0e0','center',0]],t:[]}),
    Object.assign({bstyle:'none',shape:'rounded',qfont:'Space Mono',quote:'A celebration of love, laughter, and lifelong promises, every frame from this couple’s photoshoot beautifully reflects the magic of their union. From tender glances to joyful smiles, each moment tells a story of two souls becoming one'},GREEN),
    [ST('butterfly',.86,.67,.17,{r:12})]);

  /* 4. dua polaroid miring + amplop kraft */
  B('z_polamp','Polaroid + Amplop',(w,h)=>({
    d:[bgd(w,h)],
    c:[{x:w*.16,y:h*.1,w:w*.5,h:h*.5,f:1,rot:7,pb:.12},{x:w*.37,y:h*.465,w:w*.46,h:h*.36,f:1,rot:9,pb:.2}],t:[]}),
    Object.assign({shape:'rect',bstyle:'solid',fc:'#fbfbf8',fw:.035},GREEN),
    [ST('tape',.33,.075,.3,{r:-6}),ST('envelope',.82,.5,.3,{r:-4}),TX('our wedding story',.33,.93,.055,{f:'Homemade Apple'})]);

  /* 5. photo strip + catatan sobek */
  B('z_strip','Photo Strip + Catatan',(w,h)=>{
    const ang=3,cx=w*.395,cy=h*.515,sw=w*.39,sh=h*.85,ca=Math.cos(ang*D2R),sa=Math.sin(ang*D2R),lh=.28*sh,lw=.92*sw;
    const cells=[0,1,2].map(i=>{const ly=-sh/2+.025*sh+i*.3*sh+lh/2;return{x:cx-ly*sa-lw/2,y:cy+ly*ca-lh/2,w:lw,h:lh,rot:ang}});
    return{d:[bgd(w,h),[cx-sw/2,cy-sh/2,sw,sh,'#fbfbf8','rot',ang,1]],c:cells,t:[]}},
    GREEN,[ST('paper',.775,.53,.32,{r:4}),TX('moments|to|remember ♡',.775,.535,.055,{f:'Homemade Apple',c:'#7a3b2a',r:4,lh:1.25}),
      ST('tape',.4,.095,.22,{r:-4,c:'#c9cdb0'}),ST('tape',.78,.43,.2,{r:-3,c:'#c9cdb0'}),ST('seal',.6,.835,.14)]);

  /* 6. amplop renda dengan dua foto instax */
  B('z_amplop','Amplop Renda',(w,h)=>{
    const ex=w*.12,ey=h*.155,ew=w*.76,eh=h*.685;
    return{d:[bgd(w,h),[ex,ey,ew,eh,'#efe6d3','envb']],d2:[[ex,ey,ew,eh,'#f1e9d6','envf']],
      c:[{x:w*.265,y:h*.355,w:w*.215,h:h*.222,f:1,rot:-5,pb:.16},{x:w*.5,y:h*.3,w:w*.235,h:h*.22,f:1,rot:3,pb:.16}],t:[]}},
    {bg:'#6e1f1f',txt:'#f6ecdc',shape:'rect',bstyle:'solid',fc:'#fbfbf8',fw:.045},
    [TX('Wedding',.2,.125,.034,{f:'Special Elite',c:'#f6ecdc'}),TX('Story',.8,.125,.034,{f:'Special Elite',c:'#f6ecdc'}),ST('sealred',.5,.625,.12)]);

  /* 7. dua perangko + bingkai renda oval + kupu-kupu renda */
  B('z_perangko','Perangko + Renda',(w,h)=>({
    d:[[0,0,w,h,'bg','wv']],
    c:[{x:w*.169,y:h*.089,w:w*.31,h:h*.323,f:1,sp:'rect',bs:'stamp',fw:.1,fc:'#f6f2ea'},
       {x:w*.474,y:h*.293,w:w*.415,h:h*.434,f:1,sp:'rect',bs:'stamp',fw:.1,fc:'#f6f2ea'},
       {x:w*.125,y:h*.575,w:w*.36,h:h*.31,f:1,sp:'oval',bs:'renda',fw:.13,fc:'#efe6d3'}],t:[]}),
    {bg:'#8c3a2c',txt:'#f6ecdc',shape:'rect',bstyle:'stamp',fc:'#f6f2ea',fw:.1},
    [TX('Two people, one|little photo strip,|and memories worth|keeping.',.74,.145,.024,{f:'Space Mono',al:'left',c:'#f4f0e0',lh:1.35}),
     ST('butterfly',.62,.845,.26,{r:-12}),ST('butterfly',.7,.955,.22,{r:6})]);
})();
