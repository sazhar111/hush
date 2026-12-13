/* Focus mode (like the Forest app): plant a tree and put the phone down. The tree grows while you stay.
   Leaving early, or leaving the app for more than FGRACE seconds, withers it. The only way out is typing the quit phrase. */
const FQ='i quit',FGRACE=15, /* the quit phrase, and the seconds you may be away before the tree withers */
 FMSG=['Stay with it. Your tree is growing.','One small thing at a time.','Breathe in. Breathe out. Keep going.','Your phone can wait.','Every minute counts.','You are doing something kind for yourself.'],
 FTREE={oak:'Oak',pine:'Pine',cherry:'Cherry blossom'},
 fNorm=s=>s.toLowerCase().replace(/[^a-z ]/g,'').replace(/\s+/g,' ').trim(),
 fEase=k=>1-Math.pow(1-Math.min(1,Math.max(0,k)),3),
 fRnd=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)},
 fFmt=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')},
 fMin=m=>m<60?m+' min':Math.floor(m/60)+' h '+(m%60)+' min',
 FC=$('#fcv'),FCX=FC.getContext('2d');
let FOC={on:0,p:0,start:0,total:0,tree:'oak',snd:'forest',away:0,raf:0,aud:[],rain:null,rv:0,wither:0,ok:0,pinHint:0},fLast=0,fTimer=0,fChimes=[],fLock=null;
/* browsers: ask for the screen to stay on (the app does this through HushApp.keepAwake) */
function fWake(){if(navigator.wakeLock&&!document.hidden)navigator.wakeLock.request('screen').then(l=>{if(FOC.on)fLock=l;else l.release().catch(()=>{})}).catch(()=>{})}
/* finished: the bell rings four times, until Done is tapped */
function fChime(){bell(.35);fChimes=[1,2,3].map(n=>setTimeout(()=>bell(.35),n*2500))}
function fHush(){fChimes.forEach(clearTimeout);fChimes=[]}

function focusOpen(){const L=ld('hush_focus',[]),ok=L.filter(x=>x.ok),mins=ok.reduce((a,x)=>a+x.mins,0),today=ok.filter(x=>new Date(x.ts).toDateString()===new Date().toDateString()).reduce((a,x)=>a+x.mins,0);
 $('#f-note').textContent=window.HushApp?'On Android the phone is pinned to Hush while you focus. If Android asks, choose Got it. For a full lock, turn on Screen pinning in Settings, Security.':'In a browser Hush cannot lock your device. Leaving this page for more than '+FGRACE+' seconds withers the tree.';
 $('#f-stats').innerHTML=L.length?`<div class="kpi"><div><b>${ok.length}</b>trees grown</div><div><b>${fMin(mins)}</b>focused in total</div><div><b>${fMin(today)}</b>today</div></div>`+L.slice(-5).reverse().map(x=>`<article class="e" style="--c:${x.ok?'#8fc47a':'#9aa79a'}"><div><small>${new Date(x.ts).toLocaleDateString(undefined,{day:'numeric',month:'short'})}, ${FTREE[x.tree]||'Tree'}</small><p>${x.ok?x.mins+' minutes, the tree grew':'Left after '+x.mins+' min, the tree withered'}</p></div></article>`).join(''):'<p class="mu">Your focus sessions will be listed here.</p>'}

/* nature sounds while you focus */
function fSound(){const k=FOC.snd;FOC.aud=[];FOC.rain=null;if(k==='none')return;
 const loop=(src,v)=>{const a=new Audio(src);a.loop=true;a.volume=0;a.play().catch(()=>{});FOC.aud.push({a,v})};
 if(k==='forest'||k==='mix')loop('audio/forest.mp3',k==='mix'?.5:.85);
 if(k==='river')loop('audio/river.mp3',.85);
 if(k==='rain'||k==='mix'){FOC.rain=xloop('audio/rain.mp3',82,3);FOC.rain.play();FOC.rv=k==='mix'?.6:.85}}
function fVol(m){FOC.aud.forEach(o=>o.a.volume=Math.max(0,Math.min(1,o.v*m)));if(FOC.rain)FOC.rain.vol(Math.max(0,Math.min(1,FOC.rv*m)))}
function fSilence(){FOC.aud.forEach(o=>o.a.pause());FOC.aud=[];if(FOC.rain){FOC.rain.stop();FOC.rain=null}}
function fSize(){FC.width=innerWidth;FC.height=innerHeight}

function fStart(){if(FOC.on)return;if(SL.on)slStop(); /* Sleep sounds would overlap */
 Object.assign(FOC,{on:1,p:0,start:Date.now(),total:+$('#f-min').value*6e4,tree:$('#f-tree').value,snd:$('#f-snd').value,away:0,wither:0,ok:0,pinHint:Date.now()+9000});
 focusOn=1;sync();$('#fo').hidden=false;$('#fo-res').hidden=true;$('#fo-top').hidden=false;$('#fo-bot').hidden=false;fSize();fSound();
 if(window.HushApp){HushApp.startPin();HushApp.keepAwake(true);HushApp.keepAlive(true)}
 else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{});
 fWake();clearTimeout(fTimer);fTimer=setTimeout(()=>fEnd(true),FOC.total); /* finishes on time even if no frames are being drawn */
 cancelAnimationFrame(FOC.raf);FOC.raf=requestAnimationFrame(fFrame)}
function fFrame(now){FOC.raf=requestAnimationFrame(fFrame);if(now-fLast<33)return;fLast=now;
 const el=Date.now()-FOC.start;if(FOC.on&&el>=FOC.total){fEnd(true);return}
 if(FOC.on){FOC.p=Math.min(1,el/FOC.total);const left=FOC.total-el;$('#fo-t').textContent=fFmt(left);
  $('#fo-m').textContent=Date.now()<FOC.pinHint&&window.HushApp&&HushApp.pinState&&HushApp.pinState()===0&&el>2500?'Tip: turn on Screen pinning in Android Settings for a full lock.':FMSG[Math.floor(el/25000)%FMSG.length];
  fVol(Math.min(1,el/3000,left/4000))} /* sounds fade in over 3 s and out over the last 4 s */
 const wk=FOC.wither?fEase((Date.now()-FOC.wither)/2500):0;fDraw(FCX,FC.width,FC.height,FOC.tree,FOC.p,now/1000,wk,FOC.ok,FOC.snd==='rain'||FOC.snd==='mix')}
function fRelease(){clearTimeout(fTimer);if(fLock){fLock.release().catch(()=>{});fLock=null}if(window.HushApp){HushApp.stopPin();HushApp.keepAwake(false);HushApp.keepAlive(false)}if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(()=>{})}
function fEnd(ok,why){if(!FOC.on)return;FOC.on=0;FOC.ok=ok?1:0;const el=Math.min(FOC.total,Date.now()-FOC.start),mins=ok?Math.round(FOC.total/6e4):Math.floor(el/6e4);
 if(ok)FOC.p=1;else FOC.wither=Date.now();fSilence();fRelease();if($('#fq').open)$('#fq').close();
 if(ok||el>=10000){const id=Date.now();sv('hush_focus',[...ld('hush_focus',[]),{ts:id,mins,tree:FOC.tree,ok:FOC.ok}].slice(-200));sv('hush_garden',[...ld('hush_garden',[]),{id,m:'Focus',ts:id,tree:FOC.tree,ok:FOC.ok,mins}].slice(-300))} /* grown and withered trees both join the garden */
 $('#fo-top').hidden=true;$('#fo-bot').hidden=true;
 $('#fo-rt').textContent=ok?'Your tree is fully grown':why==='quit'?'You gave up this tree':'You left Hush';
 $('#fo-rd').textContent=ok?mins+' minutes of focus. It now lives in your garden.':el<10000?'That was very short, so no tree was planted.':'It withered after '+mins+' minute'+(mins===1?'':'s')+'. It stays in your garden. Try again when you are ready.';
 $('#fo-res').hidden=false;if(ok)fChime()}
function fClose(){fHush();$('#fo').hidden=true;cancelAnimationFrame(FOC.raf);focusOn=0;sync();focusOpen()}
function fQuitOpen(){if(!FOC.on)return;$('#fq-in').value='';$('#fq-yes').disabled=true;if(!$('#fq').open)$('#fq').showModal()}
$('#f-go').onclick=fStart;$('#fo-quit').onclick=fQuitOpen;$('#fo-sup').onclick=()=>support();
$('#fq-in').oninput=()=>{$('#fq-yes').disabled=fNorm($('#fq-in').value)!==FQ}; /* only the exact phrase unlocks the Leave button */
$('#fq-yes').onclick=()=>{if(fNorm($('#fq-in').value)===FQ)fEnd(false,'quit')};
$('#fq-no').onclick=()=>$('#fq').close();
$('#fo-ok').onclick=fClose;$('#fo-gd').onclick=()=>{fClose();go('garden')};
$('#fq-ph').textContent=FQ;
document.addEventListener('visibilitychange',()=>{if(!FOC.on)return;if(document.hidden)FOC.away=Date.now();else if(FOC.away){fWake();const gap=(Date.now()-FOC.away)/1000;FOC.away=0;if(gap>FGRACE)fEnd(false,'left');else $('#fo-m').textContent='Welcome back. Your tree waited.'}});
addEventListener('beforeunload',e=>{if(FOC.on){e.preventDefault();e.returnValue=''}});
addEventListener('resize',()=>{if(!$('#fo').hidden)fSize()});

/* the tree: grows with p (0 to 1); wk is how withered it is (0 to 1) */
function fDraw(c,W,H,type,p,t,wk,ok,rain){
 let g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0c2016');g.addColorStop(.7,'#16402a');g.addColorStop(1,'#0f2c1c');c.fillStyle=g;c.fillRect(0,0,W,H);
 g=c.createRadialGradient(W/2,H*.45,0,W/2,H*.45,H*.6);g.addColorStop(0,'rgba(143,196,122,'+(.1+.12*p)*(1-wk*.7)+')');g.addColorStop(1,'rgba(143,196,122,0)');c.fillStyle=g;c.fillRect(0,0,W,H);
 const bx=W/2,by=H*.8,M=Math.min(W,H*.75),leafG=fEase((p-.5)/.4)*(1-wk),brown=wk>0?`rgb(${Math.round(91+60*wk)},${Math.round(63+20*wk)},${Math.round(39+10*wk)})`:'#5b3f27';
 c.fillStyle='#10301d';c.beginPath();c.ellipse(bx,by+6,M*.42,M*.07,0,0,7);c.fill();c.fillStyle='#2b1f14';c.beginPath();c.ellipse(bx,by,M*.11,M*.027,0,0,7);c.fill();
 for(let i=0;i<46;i++){const x=bx+(fRnd(i)-.5)*M*.8,y=by+fRnd(i+50)*M*.05;c.strokeStyle=wk>.5?'#4a5a3a':'#2f6a3a';c.lineWidth=1.4;c.beginPath();c.moveTo(x,y);c.lineTo(x+(fRnd(i+9)-.5)*4,y-3-fRnd(i+19)*7);c.stroke()}
 if(p<.06){const q=Math.max(.3,p/.06);c.fillStyle='#6b4a2a';c.beginPath();c.ellipse(bx,by-2,M*.012*q,M*.008*q,0,0,7);c.fill()}
 c.lineCap='round';
 if(type==='pine'){const n=Math.max(1,Math.ceil(9*fEase(p/.9))),th=M*.14*fEase(p/.3);c.strokeStyle=brown;c.lineWidth=M*.03*(.3+.7*fEase(p));c.beginPath();c.moveTo(bx,by);c.lineTo(bx,by-th-M*.1);c.stroke();
  for(let i=0;i<n;i++){const gr=fEase((p-.08-i*.09)/.16);if(gr<=0)continue;const w=M*.19*(1-i/9*.75)*gr,y0=by-th-i*M*.062+M*.02,sw=Math.sin(t*.9+i)*2*i/9;c.fillStyle=wk>0?`rgb(${Math.round(40+70*wk)},${Math.round(110-30*wk)},${Math.round(60-20*wk)})`:(i%2?'#2f7a4b':'#3a8a55');c.beginPath();c.moveTo(bx-w+sw,y0+M*.07);c.lineTo(bx+w+sw,y0+M*.07);c.lineTo(bx+sw*1.3,y0-M*.055*gr);c.closePath();c.fill()}}
 else{const spread=type==='cherry'?.58:.46,DM=6,col=type==='cherry'?['#f4b6c8','#f9d1dd','#e98fac']:['#4f9a5a','#6fb35a','#3f8a52'];let kk=0;
  const br=(x,y,L,a,d,w)=>{const lg=fEase((p-d*.11)/.2);if(lg<=0)return;const l=L*lg,aa=a+Math.sin(t*.9+d*1.3+x*.01)*.018*d+wk*.12*d*(a<0?-1:1),x2=x+Math.sin(aa)*l,y2=y-Math.cos(aa)*l;
   c.strokeStyle=brown;c.lineWidth=Math.max(1,w*lg);c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();
   if(d<DM){br(x2,y2,L*.74,aa-spread,d+1,w*.68);br(x2,y2,L*.74,aa+spread,d+1,w*.68);if(d>=2&&d<DM-1&&fRnd(kk++)>.55)br(x2,y2,L*.6,aa+(fRnd(kk)-.5)*.5,d+1,w*.6)}
   if(d>=DM-3&&leafG>0)for(let i=0;i<(d>=DM-2?3:2);i++){const k2=kk++;c.globalAlpha=.9*leafG;c.fillStyle=col[k2%3];c.beginPath();c.arc(x2+(fRnd(k2*3+i)-.5)*M*.05,y2+(fRnd(k2*3+i+7)-.5)*M*.05,M*(.016+.012*fRnd(k2+i))*leafG*(d>=DM-2?1:.85),0,7);c.fill();c.globalAlpha=1}};
  br(bx,by,M*.2,0,0,M*.036*(.25+.75*fEase(p)))}
 if(wk>0)for(let i=0;i<70;i++){c.globalAlpha=Math.min(1,wk*1.5)*.8;c.fillStyle=i%3?'#8a6a3a':'#6a5a30';c.beginPath();c.ellipse(bx+(fRnd(i+3)-.5)*M*.62,by+fRnd(i+88)*M*.05,3.5,1.8,fRnd(i)*3,0,7);c.fill();c.globalAlpha=1} /* fallen leaves */
 if(ok&&type==='cherry')for(let i=0;i<26;i++){const y=(t*34+fRnd(i+5)*M)%(M*.85);c.fillStyle='rgba(249,209,221,.85)';c.beginPath();c.ellipse(bx+(fRnd(i)-.5)*M*.8+Math.sin(t+i)*12,by-M*.8+y,3.4,2,t+i,0,7);c.fill()} /* blossom falls once grown */
 if(ok){const gl=c.createRadialGradient(bx,by-M*.35,0,bx,by-M*.35,M*.5);gl.addColorStop(0,'rgba(255,240,190,'+(.2+.08*Math.sin(t*2))+')');gl.addColorStop(1,'rgba(255,240,190,0)');c.fillStyle=gl;c.fillRect(0,0,W,H)}
 if(rain){c.strokeStyle='rgba(180,200,235,.14)';c.lineWidth=1;c.beginPath();for(let i=0;i<70;i++){const y=(t*620+fRnd(i)*H)%H,x=fRnd(i+7)*W*1.1-y*.08;c.moveTo(x,y);c.lineTo(x-2,y+16)}c.stroke()}
 if(wk<.5&&!ok)for(let i=0;i<9;i++){const x=(Math.sin(t*.3+i*2.1)*.5+.5)*W,y=H*.35+(Math.sin(t*.4+i)*.5+.5)*H*.4,a=.4+.4*Math.sin(t*2+i),f=c.createRadialGradient(x,y,0,x,y,8);f.addColorStop(0,'rgba(255,240,150,'+a+')');f.addColorStop(1,'rgba(255,240,150,0)');c.fillStyle=f;c.fillRect(x-8,y-8,16,16)}}
