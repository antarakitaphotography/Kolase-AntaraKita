/* pemilih warna sendiri: bekerja di HP dan PC, lengkap dengan pipet kanvas dan warna dari desain */
(function(){
  const STU=['#ffffff','#f4efe6','#e8dcc0','#f3ede0','#c9b27c','#e6c36a','#8a6f3a','#a73a14','#e9a7b3','#3e4a31','#25402f','#1c2b24','#173a2c','#0e1f45','#10224d','#2b2420','#2a0000','#0a0a0a','#000000','#6b5b45'];
  const el=document.createElement('div');el.id='cp';el.hidden=true;
  el.innerHTML='<div id="cphead"><button id="cpno">Batal</button><span id="cpprev"></span><input id="cphex" maxlength="7" spellcheck="false" autocomplete="off"><button id="cpok" class="pri">Pakai</button></div><div id="cpbody">'+
  '<canvas id="cpsv" width="240" height="120"></canvas><input id="cph" type="range" min="0" max="360" step="1">'+
  '<div class="cprow"><button id="cpeye">Pipet dari kanvas</button><button id="cpeye2" hidden>Pipet layar</button></div>'+
  '<div class="cplbl">Warna di desain ini</div><div id="cpdes" class="cpsw"></div>'+
  '<div class="cplbl">Warna studio</div><div id="cpstu" class="cpsw"></div>'+
  '<div class="cplbl">Terakhir dipakai</div><div id="cprec" class="cpsw"></div>'+
  '</div>';
  document.body.appendChild(el);
  const toast=document.createElement('div');toast.id='cptoast';toast.hidden=true;toast.textContent='Ketuk warna di kanvas (ketuk di sini untuk batal)';document.body.appendChild(toast);
  const $c=id=>document.getElementById(id),sv=$c('cpsv'),sx=sv.getContext('2d');
  let tgt=null,h=0,s=1,v=1,orig='#000000',picking=false;
  const hex2=n=>n.toString(16).padStart(2,'0');
  function hsv2hex(h,s,v){const f=n=>{const k=(n+h/60)%6;return v-v*s*Math.max(0,Math.min(k,4-k,1))};return'#'+[f(5),f(3),f(1)].map(x=>hex2(Math.round(x*255))).join('')}
  function hex2hsv(x){const r=parseInt(x.slice(1,3),16)/255,g=parseInt(x.slice(3,5),16)/255,b=parseInt(x.slice(5,7),16)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;let hh=0;
    if(d){hh=mx==r?((g-b)/d)%6:mx==g?(b-r)/d+2:(r-g)/d+4;hh*=60;if(hh<0)hh+=360}return[hh,mx?d/mx:0,mx]}
  const norm=x=>{x=(x||'').trim().toLowerCase();if(/^#[0-9a-f]{3}$/.test(x))x='#'+x[1]+x[1]+x[2]+x[2]+x[3]+x[3];return/^#[0-9a-f]{6}$/.test(x)?x:null};
  function drawSV(){
    const W=sv.width,H=sv.height;sx.fillStyle='hsl('+h+',100%,50%)';sx.fillRect(0,0,W,H);
    let g=sx.createLinearGradient(0,0,W,0);g.addColorStop(0,'#fff');g.addColorStop(1,'rgba(255,255,255,0)');sx.fillStyle=g;sx.fillRect(0,0,W,H);
    g=sx.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'#000');sx.fillStyle=g;sx.fillRect(0,0,W,H);
    sx.beginPath();sx.arc(s*W,(1-v)*H,8,0,7);sx.lineWidth=3;sx.strokeStyle='#fff';sx.stroke();sx.lineWidth=1;sx.strokeStyle='#000';sx.stroke();
  }
  function apply(commit){
    const hx=hsv2hex(h,s,v);$c('cpprev').style.background=hx;if(document.activeElement!==$c('cphex'))$c('cphex').value=hx;
    if(tgt){tgt.value=hx;tgt.dispatchEvent(new Event('input',{bubbles:true}));if(commit)tgt.dispatchEvent(new Event('change',{bubbles:true}))}
    drawSV();
  }
  function setHex(x,live){const n=norm(x);if(!n)return;[h,s,v]=hex2hsv(n);$c('cph').value=h;apply(live)}
  const swatches=(id,list)=>{const box=$c(id);box.innerHTML='';list.forEach(c=>{const i=document.createElement('i');i.style.background=c;i.title=c;i.onclick=()=>setHex(c,false);box.appendChild(i)});if(!list.length)box.innerHTML='<span class="cpnone">belum ada</span>'};
  const recent=()=>{try{return JSON.parse(localStorage.getItem('kolase.rc')||'[]')}catch(e){return[]}};
  function fromDesign(){
    try{
      const c=document.createElement('canvas');c.width=48;c.height=60;const x=c.getContext('2d');x.drawImage(cv,0,0,48,60);
      const d=x.getImageData(0,0,48,60).data,B={};
      for(let i=0;i<d.length;i+=4){const k=(d[i]>>4)<<8|(d[i+1]>>4)<<4|(d[i+2]>>4),o=B[k]||(B[k]=[0,0,0,0]);o[0]++;o[1]+=d[i];o[2]+=d[i+1];o[3]+=d[i+2]}
      const out=[];
      Object.values(B).sort((a,b)=>b[0]-a[0]).forEach(o=>{if(out.length>=10)return;const r=o[1]/o[0],g=o[2]/o[0],b=o[3]/o[0];
        if(out.every(q=>Math.hypot(q[0]-r,q[1]-g,q[2]-b)>38))out.push([r,g,b])});
      return out.map(q=>'#'+q.map(n=>hex2(Math.round(n))).join(''));
    }catch(e){return[]}
  }
  function open(inp){
    tgt=inp;orig=norm(inp.value)||'#000000';setHex(orig,false);
    swatches('cpdes',fromDesign());swatches('cpstu',STU);swatches('cprec',recent());
    el.hidden=false;$c('cpbody').scrollTop=0;
  }
  function close(keep){
    if(!keep&&tgt){tgt.value=orig;tgt.dispatchEvent(new Event('input',{bubbles:true}));tgt.dispatchEvent(new Event('change',{bubbles:true}))}
    el.hidden=true;toast.hidden=true;picking=false;el.style.visibility='';tgt=null;
  }
  $c('cpok').onclick=()=>{
    const hx=hsv2hex(h,s,v);apply(true);
    try{const r=[hx].concat(recent().filter(x=>x!=hx)).slice(0,14);localStorage.setItem('kolase.rc',JSON.stringify(r))}catch(e){}
    close(true);
  };
  $c('cpno').onclick=()=>close(false);
  $c('cphex').oninput=e=>{const n=norm(e.target.value);if(n){[h,s,v]=hex2hsv(n);$c('cph').value=h;const hx=hsv2hex(h,s,v);$c('cpprev').style.background=hx;if(tgt){tgt.value=n;tgt.dispatchEvent(new Event('input',{bubbles:true}))}drawSV()}};
  $c('cphex').onblur=()=>{$c('cphex').value=hsv2hex(h,s,v)};
  $c('cph').oninput=e=>{h=+e.target.value;apply(false)};
  let dragSV=false;
  const svset=e=>{const r=sv.getBoundingClientRect();s=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));v=1-Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));apply(false)};
  sv.onpointerdown=e=>{dragSV=true;sv.setPointerCapture(e.pointerId);svset(e)};
  sv.onpointermove=e=>{if(dragSV)svset(e)};sv.onpointerup=sv.onpointercancel=()=>{dragSV=false};
  /* pipet dari kanvas */
  $c('cpeye').onclick=()=>{picking=true;el.style.visibility='hidden';toast.hidden=false};
  toast.onclick=()=>{picking=false;toast.hidden=true;el.style.visibility=''};
  cv.addEventListener('pointerdown',e=>{
    if(!picking)return;e.stopImmediatePropagation();e.preventDefault();
    const r=cv.getBoundingClientRect(),px=Math.round((e.clientX-r.left)*cv.width/r.width),py=Math.round((e.clientY-r.top)*cv.height/r.height);
    try{const d=cv.getContext('2d').getImageData(Math.max(0,Math.min(cv.width-1,px)),Math.max(0,Math.min(cv.height-1,py)),1,1).data;setHex('#'+hex2(d[0])+hex2(d[1])+hex2(d[2]),false)}catch(x){}
    picking=false;toast.hidden=true;el.style.visibility='';
  },true);
  if(window.EyeDropper){const b=$c('cpeye2');b.hidden=false;b.onclick=async()=>{try{const r=await new EyeDropper().open();setHex(r.sRGBHex,false)}catch(e){}}}
  /* ganti pemilih warna bawaan browser */
  document.addEventListener('click',e=>{
    const i=e.target&&e.target.closest&&e.target.closest('input[type=color]');
    if(!i||i.disabled)return;
    e.preventDefault();e.stopPropagation();if(tgt&&tgt!==i)close(true);open(i);
  },true);
  addEventListener('keydown',e=>{if(e.key=='Escape'&&!el.hidden){if(picking){toast.onclick()}else close(false)}});
})();
