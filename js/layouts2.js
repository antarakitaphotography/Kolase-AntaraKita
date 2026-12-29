/* model tata letak tambahan (dikelompokkan menurut jumlah foto) dan penghitung jumlah foto */
(function(){
  const gu=.02;
  const U=(w,h,list,m)=>{
    const mg=w*(m==null?.05:m),W=w-2*mg,H=h-2*mg;
    return list.map(a=>{const r={x:mg+a[0]*W,y:mg+a[1]*H,w:a[2]*W,h:a[3]*H};if(a[4])r.f=1;return r});
  };
  const G=(cols,rows)=>{
    const cw=(1-gu*(cols-1))/cols,ch=(1-gu*(rows-1))/rows,o=[];
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)o.push([i*(cw+gu),j*(ch+gu),cw,ch]);
    return o;
  };
  const FR={shape:'rect',bstyle:'solid',fc:'#ffffff',fw:.05};
  const L=(name,cells,p,m,tf)=>[name,(w,h)=>({c:U(w,h,cells,m),t:tf?tf(w,h):[]}),p];
  Object.assign(LAY,{
    x_f2:L('2 Fokus Utama',[[0,0,.64,1],[.66,0,.34,1]]),
    x_sud:L('2 Bingkai Sudut',[[0,0,1,1],[.62,.64,.3,.28,1]],FR),
    x_dt:L('Dua Foto Tengah',[[.08,.28,.4,.44],[.52,.28,.4,.44]],null,.05,(w,h)=>[['title',w/2,h*.82,.04,w*.8],['foot',w/2,h*.9,.02]]),
    x_sk:L('3 Sorotan Kanan',[[0,0,.34,.49],[0,.51,.34,.49],[.36,0,.64,1]]),
    x_tg3:L('3 Tangga Estetik',[[0,.04,.5,.5],[.58,.04,.42,.22],[.3,.46,.7,.5,1]],FR),
    x_mz4:L('4 Mozaik Dinamis',[[0,0,.58,.55],[.64,0,.36,.3],[0,.62,.32,.38],[.34,.38,.66,.62,1]],FR),
    x_gs4:L('4 Galeri Samping',[[0,0,.7,1],[.72,0,.28,.31],[.72,.345,.28,.31],[.72,.69,.28,.31]]),
    x_pl4:L('4 Pilar Vertikal',G(4,1)),
    x_pp1:L('Potret Utama + Polaroid',[[0,0,.88,1],[.7,.62,.26,.24,1]],FR),
    x_bm5:L('5 Bento Modern',[[0,0,.5,.52],[.52,0,.48,.24],[.52,.28,.48,.24],[0,.56,.28,.44],[.3,.56,.7,.44]]),
    x_st5:L('5 Sorotan Tengah',[[0,0,.49,.49],[.51,0,.49,.49],[0,.51,.49,.49],[.51,.51,.49,.49],[.36,.36,.28,.28,1]],FR),
    x_ed5:L('5 Editorial 2+3',[[0,0,.49,.55],[.51,0,.49,.55],[0,.57,.32,.43],[.34,.57,.32,.43],[.68,.57,.32,.43]]),
    x_sy5:L('5 Simetri Plus',[[0,0,.26,.49],[0,.51,.26,.49],[.28,0,.44,1],[.74,0,.26,.49],[.74,.51,.26,.49]]),
    x_gp2:L('3 Galeri + 2 Polaroid',[[.12,0,.42,.38],[.56,0,.44,.38],[.12,.42,.88,.58],[0,.12,.22,.26,1],[0,.52,.22,.26,1]],FR),
    x_g32:L('6 Grid 3×2',G(3,2)),
    x_mj6:L('6 Majalah Utama',[[0,0,.66,.62],[.68,0,.32,.3],[.68,.32,.32,.3],[0,.64,.32,.36],[.34,.64,.32,.36],[.68,.64,.32,.36]]),
    x_pp2:L('Potret Utama + 2 Polaroid',[[0,0,.86,1],[.74,.22,.24,.2,1],[.72,.52,.24,.18,1]],FR),
    x_kal:L('Sampul Kalender',[[0,0,1,1],[.04,.04,.22,.17,1],[.68,.6,.26,.2,1],[.55,.78,.16,.12,1]],FR),
    x_bg7:L('7 Bento Galeri',[[0,0,.5,.34],[.52,0,.22,.16],[.76,0,.24,.16],[.52,.18,.48,.16],[0,.36,.32,.64],[.34,.36,.32,.64],[.68,.36,.32,.64]]),
    x_g24:L('8 Galeri 2×4',G(2,4)),
    x_bt8:L('8 Bingkai Tengah',G(3,3).filter((_,i)=>i!=4))
  });
  window.phcount=k=>{
    const v=LAY[k];if(!v)return 0;
    const sp=S.pano;S.pano=(v[2]&&v[2].pano>1)?v[2].pano:0;
    let n=0;try{n=v[1](96,120).c.filter(r=>!r.q&&!r.hid).length}catch(e){}
    S.pano=sp;return n;
  };
})();
