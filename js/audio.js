/* musik latar */
let AC=null,MUS=null,pv=null;
const AX=()=>AC||(AC=new (window.AudioContext||window.webkitAudioContext)());
function startMusic(d,mon){
  if(!MUS)return null;
  const x=AX(),g=x.createGain(),dest=x.createMediaStreamDestination(),src=x.createBufferSource(),v=S.vol;
  src.buffer=MUS.buf;src.loop=true;src.loopStart=MUS.a;src.loopEnd=MUS.b;src.connect(g);g.connect(dest);if(mon)g.connect(x.destination);g.gain.value=v;
  return{dest,
    go(){x.resume();const t=x.currentTime;
      if(S.fade){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.5);g.gain.setValueAtTime(v,t+Math.max(.5,d-1));g.gain.linearRampToValueAtTime(0,t+d)}
      src.start(t,MUS.a);src.stop(t+d+.3)},
    stop(){try{src.stop()}catch(e){}}};
}
const wf=$('wf');let wd=null;
function lenTxt(){$('mlen').textContent=MUS?'Potongan '+(MUS.b-MUS.a).toFixed(1)+' dtk dari total '+MUS.buf.duration.toFixed(1)+' dtk':''}
function drawWF(){
  const x=wf.getContext('2d'),W=wf.width,H=wf.height;x.clearRect(0,0,W,H);x.fillStyle='#0f1511';x.fillRect(0,0,W,H);
  if(!MUS)return;
  const D=MUS.buf.duration;x.fillStyle='#55655a';
  MUS.pk.forEach((p,i)=>x.fillRect(i,H/2-p*H/2,1,Math.max(1,p*H)));
  const A=MUS.a/D*W,B=MUS.b/D*W;x.fillStyle='rgba(201,178,124,.25)';x.fillRect(A,0,B-A,H);
  x.fillStyle='#c9b27c';x.fillRect(A-1,0,3,H);x.fillRect(B-2,0,3,H);
  if(MUS.ph!=null){x.fillStyle='#fff';x.fillRect(MUS.ph/D*W,0,2,H)}
}
function musUI(){
  if(MUS){$('ma').value=MUS.a.toFixed(1);$('mb').value=MUS.b.toFixed(1)}else{$('ma').value='';$('mb').value='';$('mname').textContent='Belum ada musik.'}
  lenTxt();drawWF();
}
function stopPv(){
  if(!pv)return;const p=pv;pv=null;p.s.onended=null;try{p.s.stop()}catch(e){}
  if(MUS)MUS.ph=null;$('mplay').textContent='Putar potongan';drawWF();
}
function tick(){if(!pv)return;MUS.ph=MUS.a+pv.x.currentTime-pv.t;drawWF();requestAnimationFrame(tick)}
async function setMusic(f,r,nm){
  try{
    $('st').textContent='Membaca musik…';
    const buf=await AX().decodeAudioData(await f.arrayBuffer()),W=600,pk=new Float32Array(W),ch=buf.getChannelData(0),step=ch.length/W;
    for(let i=0;i<W;i++){let m=0;for(let j=Math.floor(i*step),e=Math.floor((i+1)*step);j<e;j+=16){const v=Math.abs(ch[j]);if(v>m)m=v}pk[i]=m}
    const mx=Math.max(...pk)||1;for(let i=0;i<W;i++)pk[i]/=mx;
    stopPv();MUS={buf,blob:f,name:nm||f.name||'musik',pk,a:r?r.a:0,b:r?r.b:Math.min(buf.duration,30),ph:null};MUS.bt=analyzeBeats(buf);swKey='';$('bpm').textContent=MUS.bt?'Tempo terdeteksi: sekitar '+MUS.bt.bpm+' ketukan per menit.':'';
    $('mname').textContent=MUS.name;musUI();$('st').textContent='Musik siap dipakai.';
  }catch(e){$('st').textContent='Musik tidak bisa dibaca. Coba format MP3 atau M4A.'}
}
function clearMusic(){stopPv();MUS=null;musUI();$('bpm').textContent='';swKey='';SWL=[]}
$('mpick').onclick=()=>$('mfile').click();
$('mfile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(f)await setMusic(f)};
$('mclr').onclick=clearMusic;
$('fade').checked=S.fade;$('fade').onchange=e=>S.fade=e.target.checked;
document.querySelectorAll('.dp').forEach(b=>b.onclick=()=>{S.dur=+b.dataset.d;$('dur').value=S.dur});
$('msync').onclick=()=>{if(!MUS)return;S.dur=Math.round(MUS.b-MUS.a);$('dur').value=S.dur};
$('ma').oninput=()=>{if(!MUS)return;MUS.a=Math.max(0,Math.min(+$('ma').value||0,MUS.b-1));lenTxt();drawWF()};
$('mb').oninput=()=>{if(!MUS)return;MUS.b=Math.min(MUS.buf.duration,Math.max(+$('mb').value||0,MUS.a+1));lenTxt();drawWF()};
const wt=e=>{const r=wf.getBoundingClientRect();return Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*MUS.buf.duration};
function wmv(e){const t=wt(e);if(wd=='a')MUS.a=Math.max(0,Math.min(t,MUS.b-1));else MUS.b=Math.min(MUS.buf.duration,Math.max(t,MUS.a+1));musUI()}
wf.onpointerdown=e=>{if(!MUS)return;const t=wt(e);wd=Math.abs(t-MUS.a)<Math.abs(t-MUS.b)?'a':'b';wf.setPointerCapture(e.pointerId);wmv(e)};
wf.onpointermove=e=>{if(wd&&MUS)wmv(e)};
wf.onpointerup=wf.onpointercancel=()=>{wd=null};
$('mplay').onclick=()=>{
  if(pv){stopPv();return}if(!MUS)return;stopPrev();
  const x=AX();x.resume();const s=x.createBufferSource(),g=x.createGain();
  g.gain.value=S.vol;s.buffer=MUS.buf;s.connect(g);g.connect(x.destination);
  s.start(0,MUS.a,MUS.b-MUS.a);s.onended=stopPv;pv={s,x,t:x.currentTime};
  $('mplay').textContent='Henti';tick();
};
let pm=null;
function stopPrev(){if(!pm)return;clearTimeout(pm.tm);pm.A.stop();pm=null;$('mprev').textContent='▶ Pratinjau video + musik'}
$('mprev').onclick=()=>{
  if(pm){stopPrev();return}
  if(!MUS){alert('Pilih musik dulu lewat tombol Pilih musik.');return}
  stopPv();const d=duration();t0=performance.now();
  const A=startMusic(d,true);A.go();pm={A,tm:setTimeout(stopPrev,d*1000+300)};
  $('mprev').textContent='■ Henti pratinjau';
};
drawWF();

/* ketukan musik */
let SWL=[],swKey='';
function analyzeBeats(buf){
  try{
    const sr=buf.sampleRate,ch=buf.getChannelData(0),hop=Math.floor(sr*.01),win=hop*2,n=Math.floor((ch.length-win)/hop);
    if(n<300)return null;
    const E=new Float32Array(n);
    for(let i=0;i<n;i++){let s=0;const o=i*hop;for(let j=0;j<win;j+=2){const v=ch[o+j];s+=v*v}E[i]=Math.sqrt(s/(win/2))}
    const O=new Float32Array(n);
    for(let i=1;i<n;i++){const d=Math.log(1e-4+E[i])-Math.log(1e-4+E[i-1]);O[i]=d>0?d:0}
    let best=-1,bl=50;
    for(let L=33;L<=100;L++){let s=0;for(let i=L;i<n;i++)s+=O[i]*O[i-L];if(s>best){best=s;bl=L}}
    let bp=0,bs=-1;
    for(let p=0;p<bl;p++){let s=0;for(let i=p;i<n;i+=bl)s+=O[i];if(s>bs){bs=s;bp=p}}
    const beats=[];for(let i=bp;i<n;i+=bl)beats.push(i*hop/sr);
    return{bpm:Math.round(60/(bl*.01)),beats,iv:bl*.01};
  }catch(e){return null}
}
function ensureSW(){
  const d=duration(),key=[MUS.a,MUS.b,S.bpc,d,MUS.bt&&MUS.bt.bpm].join();
  if(key==swKey)return;swKey=key;SWL=[];
  const bt=MUS.bt;if(!bt)return;
  const seg=MUS.b-MUS.a,tb=bt.beats.filter(b=>b>=MUS.a&&b<MUS.b).map(b=>b-MUS.a);
  if(tb.length<2||seg<=0)return;
  const step=Math.max(1,+S.bpc||1);
  for(let k=0;k*seg<d+seg;k++)tb.forEach((b,j)=>{if(j%step==0&&b+k*seg<=d+seg)SWL.push(b+k*seg)});
  SWL.sort((a,b)=>a-b);
}
function slotOf(lt,i,bt){
  if(bt){
    const L=SWL;let s=0;for(let j=i;j<L.length&&L[j]<=lt;j++)s++;
    const st=s>0?L[i+s-1]:0,nx=L[i+s]!==undefined?L[i+s]:st+S.hold;
    return[s,lt-st,Math.min(S.tdur,Math.max(.12,(nx-st)*.6))];
  }
  const s=Math.floor(lt/S.hold);return[s,lt-s*S.hold,S.tdur];
}
$('beat').checked=S.beat;$('beat').onchange=e=>{S.beat=e.target.checked;swKey=''};
$('bpc').value=S.bpc;$('bpc').onchange=e=>{S.bpc=+e.target.value;swKey=''};

