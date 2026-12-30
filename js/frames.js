/* galeri bingkai: enam bingkai bawaan + bingkai PNG yang pernah diunggah (tersimpan di perangkat) */
(function(){
  const gold=x=>{const g=x.createLinearGradient(0,0,900,1125);[['0','#8a6a1f'],['.2','#f6e3a0'],['.45','#b58a2c'],['.65','#fff2bd'],['.85','#a37a25'],['1','#f0d98a']].forEach(a=>g.addColorStop(+a[0],a[1]));return g};
  const fc=fn=>{const c=document.createElement('canvas');c.width=900;c.height=1125;fn(c.getContext('2d'));c._ho=holeOf(c);return c};
  const ell=(x,cx,cy,a,b)=>x.ellipse(cx,cy,a,b,0,0,7);
  const heart=(x,cx,cy,a,b)=>{for(let k=0;k<=72;k++){const q=k/72*6.2832,X=16*Math.sin(q)**3,Y=13*Math.cos(q)-5*Math.cos(2*q)-2*Math.cos(3*q)-Math.cos(4*q),px=cx+a*X/16,py=cy-b*(Y+2.5)/14.5;k?x.lineTo(px,py):x.moveTo(px,py)}x.closePath()};
  const arch=(x,cx,top,w,h)=>{const r=w/2;x.beginPath();x.moveTo(cx-r,top+h);x.lineTo(cx-r,top+r);x.arc(cx,top+r,r,Math.PI,0);x.lineTo(cx+r,top+h);x.closePath()};
  function fGoldOval(){return fc(x=>{
    x.fillStyle=gold(x);x.beginPath();ell(x,450,562,430,535);ell(x,450,562,330,430);x.fill('evenodd');
    x.strokeStyle='rgba(80,50,5,.55)';x.lineWidth=6;x.beginPath();ell(x,450,562,345,445);x.stroke();
    x.fillStyle='#fff0b8';x.strokeStyle='rgba(90,60,10,.6)';x.lineWidth=2;
    for(let i=0;i<56;i++){const a=i/56*6.2832;x.beginPath();x.arc(450+Math.cos(a)*385,562+Math.sin(a)*487,11,0,7);x.fill();x.stroke()}
    x.strokeStyle='#fbe9a8';x.lineWidth=5;x.beginPath();ell(x,450,562,425,530);x.stroke();
  })}
  function fGoldArch(){return fc(x=>{
    x.fillStyle=gold(x);arch(x,450,30,860,1065);x.fill();
    x.globalCompositeOperation='destination-out';arch(x,450,150,660,860);x.fill();x.globalCompositeOperation='source-over';
    x.strokeStyle='rgba(80,50,5,.55)';x.lineWidth=6;arch(x,450,146,672,872);x.stroke();
    x.fillStyle='#fff0b8';x.strokeStyle='rgba(90,60,10,.6)';x.lineWidth=2;
    for(let i=0;i<=20;i++){const q=Math.PI+i/20*Math.PI;x.beginPath();x.arc(450+Math.cos(q)*322,150+330+Math.sin(q)*322,11,0,7);x.fill();x.stroke()}
    for(let i=0;i<2;i++)for(let j=0;j<11;j++){x.beginPath();x.arc(i?772:128,450+j*52,9,0,7);x.fill();x.stroke()}
  })}
  function fGoldRect(){return fc(x=>{
    x.fillStyle=gold(x);x.beginPath();x.roundRect(40,40,820,1045,40);x.fill();
    x.globalCompositeOperation='destination-out';x.beginPath();x.roundRect(150,190,600,745,16);x.fill();x.globalCompositeOperation='source-over';
    x.strokeStyle='rgba(80,50,5,.5)';x.lineWidth=6;x.beginPath();x.roundRect(158,198,584,729,12);x.stroke();
    x.strokeStyle='#fbe9a8';x.lineWidth=5;x.beginPath();x.roundRect(48,48,804,1029,36);x.stroke();
    x.fillStyle=gold(x);x.strokeStyle='rgba(80,50,5,.6)';x.lineWidth=3;
    [[92,92],[808,92],[92,1033],[808,1033]].forEach(([u,v])=>{x.save();x.translate(u,v);x.rotate(Math.PI/4);x.fillRect(-42,-42,84,84);x.strokeRect(-42,-42,84,84);x.restore()});
  })}
  function fCreamOval(){return fc(x=>{
    x.fillStyle='#efeae0';x.beginPath();ell(x,450,562,430,535);ell(x,450,562,330,430);x.fill('evenodd');
    for(let i=0;i<64;i++){const q=i/64*6.2832;x.beginPath();x.arc(450+Math.cos(q)*430,562+Math.sin(q)*535,17,0,7);x.fill()}
    x.strokeStyle='rgba(120,105,80,.35)';x.lineWidth=4;x.beginPath();ell(x,450,562,352,452);x.stroke();
  })}
  function fLineRect(){return fc(x=>{
    x.strokeStyle='#f1ece0';x.lineWidth=8;x.beginPath();x.roundRect(60,60,780,1005,24);x.stroke();
    x.lineWidth=3;x.beginPath();x.roundRect(84,84,732,957,16);x.stroke();
  })}
  function fGoldHeart(){return fc(x=>{
    x.fillStyle=gold(x);x.beginPath();heart(x,450,562,450,520);x.fill();
    x.globalCompositeOperation='destination-out';x.beginPath();heart(x,450,562,360,430);x.fill();x.globalCompositeOperation='source-over';
    x.strokeStyle='rgba(80,50,5,.55)';x.lineWidth=6;x.beginPath();heart(x,450,562,372,444);x.stroke();
    x.strokeStyle='#fbe9a8';x.lineWidth=5;x.beginPath();heart(x,450,562,442,511);x.stroke();
  })}

  const BUILT=[['Emas oval','oval',fGoldOval],['Emas lengkung','arch',fGoldArch],['Emas kotak','rect',fGoldRect],['Krem oval','oval',fCreamOval],['Garis ganda','rect',fLineRect],['Emas hati','heart',fGoldHeart]];
  const ASSETS=window.FRAME_ASSETS||[];
  let saved=[],SELKEY='';
  const cache={},acache={};
  function thumb(c){const t=document.createElement('canvas');t.width=64;t.height=80;const x=t.getContext('2d');x.fillStyle='#d6cfc0';x.fillRect(0,0,64,80);x.fillStyle='#c2b9a6';for(let j=0;j<4;j++)for(let i=0;i<4;i++)if((i+j)%2)x.fillRect(i*16,j*20,16,20);const s=Math.min(64/c.width,80/c.height),w=c.width*s,h=c.height*s;x.drawImage(c,(64-w)/2,(80-h)/2,w,h);return t}
  function assetCanvas(a,i,cb){
    if(acache[i]){cb(acache[i]);return}
    const im=new Image();
    im.onload=()=>{const c=document.createElement('canvas');c.width=800;c.height=Math.max(1,Math.round(800*im.naturalHeight/im.naturalWidth));c.getContext('2d').drawImage(im,0,0,c.width,c.height);c._ho=holeOf(c);acache[i]=c;cb(c)};
    im.src=a.src;
  }
  function mark(){const g=$('frgal');if(!g)return;[...g.children].forEach(b=>b.classList.toggle('on',b.dataset.k==SELKEY))}
  window.galMark=mark;
  function pick(c,shape,key){
    FR=c;S.frx=0;S.fry=0;S.fz=1;if($('fz'))$('fz').value=1;if(shape){S.shape=shape;if($('shape'))$('shape').value=shape}
    /* pilihan pertama: bingkai hanya untuk kotak yang sedang dipilih, kotak lain tidak ikut berbingkai */
    const cs=cells||[];if(!S.fall&&!cs.some(x=>x&&x.fr!=null))cs.forEach((x,i)=>{if(x)x.fr=(i===sel?1:0)});
    SELKEY=key;mark();if(typeof ui=='function')ui()
  }
  function refresh(){
    const g=$('frgal');if(!g)return;g.innerHTML='';for(const k in cache)delete cache[k];
    ASSETS.forEach((a,i)=>{
      const key='a:'+i;
      const btn=document.createElement('button');btn.dataset.k=key;btn.title='Pakai bingkai '+a.name;
      const ph=document.createElement('canvas');ph.width=64;ph.height=80;btn.appendChild(ph);
      const s=document.createElement('span');s.textContent=a.name;btn.appendChild(s);
      btn.onclick=()=>{const c=acache[i];if(c)pick(c,a.shape,key)};
      g.appendChild(btn);
      assetCanvas(a,i,c=>{if(!btn.isConnected)return;const t=thumb(c);ph.getContext('2d').drawImage(t,0,0);btn.disabled=false});
      btn.disabled=true;
    });
    BUILT.forEach((b,i)=>{ 
      const key='b:'+i,c=b[2]();cache[key]=c;
      const btn=document.createElement('button');btn.dataset.k=key;btn.title='Pakai bingkai '+b[0];btn.appendChild(thumb(c));
      const s=document.createElement('span');s.textContent=b[0];btn.appendChild(s);
      btn.onclick=()=>pick(c, b[1], key);g.appendChild(btn);
    });
    saved.forEach(f=>{
      const key='u:'+f.name;
      const btn=document.createElement('button');btn.dataset.k=key;btn.title='Pakai bingkai '+f.name;
      const ph=document.createElement('canvas');ph.width=64;ph.height=80;btn.appendChild(ph);
      const s=document.createElement('span');s.textContent=f.name;btn.appendChild(s);
      const del=document.createElement('i');del.textContent='×';del.title='Hapus dari daftar';btn.appendChild(del);
      btn.onclick=async e=>{
        if(e.target.tagName=='I'){e.stopPropagation();saved=saved.filter(q=>q.name!=f.name);try{await kv('put','frames',saved)}catch(_){}refresh();return}
        let c=cache[key];if(!c){try{c=await toCanvas(f.blob)}catch(_){return}cache[key]=c}
        pick(c,'',key);
      };
      g.appendChild(btn);
      toCanvas(f.blob).then(c=>{cache[key]=c;const t=thumb(c);ph.getContext('2d').drawImage(t,0,0)}).catch(()=>{});
    });
    mark();
  }
  window.galAdd=async function(name,f){
    name=(name||'Bingkai').slice(0,18);saved=saved.filter(x=>x.name!=name);saved.unshift({name,blob:f});saved=saved.slice(0,80);
    try{await kv('put','frames',saved)}catch(e){}
    SELKEY='u:'+name;refresh();
  };
  refresh();
  if(typeof kv=='function')kv('get','frames').then(a=>{if(Array.isArray(a)&&a.length){saved=a;refresh()}}).catch(()=>{});
})();
