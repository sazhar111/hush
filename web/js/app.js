const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],
 esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),
 ld=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},
 sv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const MOODS=['Calm','Happy','Anxious','Sad','Angry','Tired'],
 VAL={Happy:2,Calm:1,Tired:0,Anxious:-1,Angry:-1,Sad:-2},
 COL={Calm:'#8fc47a',Happy:'#e3c27a',Anxious:'#b49fcf',Sad:'#6fa3c7',Angry:'#c97b6b',Tired:'#9aa79a',Focus:'#8fc47a'},
 SERIF="'Nunito',system-ui,sans-serif";
let diary=ld('hush_diary',[]),mood='Calm',note='';

/* navigation */
function go(p){cur=p;natureOn=(p==='relax'&&mode==='nat');sync();$$('section').forEach(s=>s.classList.toggle('on',s.id===p));
 $$('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.p===p));
 if(p!=='breathe')stopB();if(p!=='shared')stopRiver();if(p==='relax'){if(!mode||mode==='bub'||mode==='nat')setMode(mode||'bub')}else{cancelAnimationFrame(rraf);vid.pause()}if(p==='diary')showDiary();if(p==='garden')gardenOpen();else gardenClose();if(p==='focus')focusOpen();if(p==='shared')drawShared()}
$$('#nav button').forEach(b=>b.onclick=()=>go(b.dataset.p));

/* support (shown whenever text looks like self-harm; also always one tap away) */
const SH=/\b(kill(ing)? myself|end(ing)? my life|suicid\w*|want to die|wanna die|kms|self[- ]?harm\w*|hurt(ing)? myself|cut(ting)? myself|don'?t want to (be here|live|exist)|better off dead|no (point|reason) (in|to) (living|live|go(ing)? on)|can'?t go on)\b/i,
 SUP='That sounds really heavy, and you don’t have to carry it alone. If you might hurt yourself, please talk to someone now: in India call Tele-MANAS 14416 (free, 24x7) or KIRAN 1800-599-0019; elsewhere see findahelpline.com.';
const SUPH=SUP.replace('14416','<a href="tel:14416">14416</a>').replace('1800-599-0019','<a href="tel:18005990019">1800-599-0019</a>'); /* tap a number to call it */
const support=m=>{m?$('#sup-t').textContent=m:$('#sup-t').innerHTML=SUPH;$('#sup').showModal()};
$('#sup-b').onclick=()=>support();$('#sup-x').onclick=()=>$('#sup').close();

/* background music (forest.mp3): plays on every tab, including Release and Breathe, but stops instantly while a Release animation (Star, Storm, Little Star) runs or the Nature videos are open */
const bgm=new Audio('audio/forest.mp3'),uv=()=>$('#vol').value/100;let want=true,cur='release',sceneOn=0,natureOn=0,sleepOn=0,focusOn=0,fadeT; /* music is on by default */bgm.loop=true;bgm.volume=0;$('#vol').value=ld('hush_vol',35);
$('#vol').oninput=e=>{sv('hush_vol',+e.target.value);if(!bgm.paused&&!fadeT)bgm.volume=uv()};
function mfade(to,ms,done){clearInterval(fadeT);const from=bgm.volume,n=Math.max(1,ms/30);let i=0;fadeT=setInterval(()=>{i++;bgm.volume=Math.min(1,Math.max(0,from+(to-from)*i/n));if(i>=n){clearInterval(fadeT);fadeT=0;done&&done()}},30)}
function sync(){const on=want&&!sceneOn&&!natureOn&&!sleepOn&&!focusOn;
 if(on){if(bgm.paused){bgm.volume=0;bgm.play().catch(()=>{})}mfade(uv(),600)}
 else if(!bgm.paused){if(sceneOn||natureOn||sleepOn||focusOn){clearInterval(fadeT);fadeT=0;bgm.pause()}else mfade(0,350,()=>bgm.pause())}
 $('#mu').textContent=want?'Music on':'Music off'}
$('#mu').onclick=()=>{want=!want;sync()};
sync(); /* if the browser blocks autoplay, the music starts with the first tap (the Android app allows autoplay) */
const kick=()=>{sync();setTimeout(()=>{if(!bgm.paused||!want)['pointerdown','keydown','touchend'].forEach(e=>removeEventListener(e,kick))},500)};
['pointerdown','keydown','touchend'].forEach(e=>addEventListener(e,kick));
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(!sleepOn&&!bgm.paused){clearInterval(fadeT);fadeT=0;bgm.pause()}}else sync()}); /* pauses when the app goes to the background, unless Sleep sounds are playing */

/* release */
$('#rm').innerHTML=MOODS.map(m=>`<button data-m="${m}">${m}</button>`).join('');
$$('#rm button').forEach(b=>b.onclick=()=>{mood=b.dataset.m;$$('#rm button').forEach(x=>x.classList.toggle('on',x===b))});
$('#rm button').click();
$('#sty').onchange=()=>{$('#min').parentElement.style.visibility=['little','none'].includes($('#sty').value)?'hidden':'visible'}; /* Length does not apply to Little Star */
$('#go').onclick=()=>{const t=$('#txt').value.trim(),s=$('#sty').value;if(!t)return;
 const harm=SH.test(t);if(harm)support();
 note='';const id=Date.now();plantSeed({id,m:mood,ts:id});if($('#keep').checked||s==='none'){diary.push({id,t,m:mood,ts:id});sv('hush_diary',diary);note='Saved to your diary.'}
 note+=(note?' ':'')+'A seed was planted in your garden.';
 if($('#shr').checked&&!harm)post(t); /* the server moderates again */
 $('#txt').value='';$('#msg').textContent='';
 s==='none'?$('#msg').textContent=note:runScene(t,s)};

/* breathe */
const PAT={'Calm (4-4-6)':[4,4,6,0],'Box (4-4-4-4)':[4,4,4,4],'Deep (4-7-8)':[4,7,8,0]},LB=['Breathe in','Hold','Breathe out','Hold'];
let bt=null;
$('#pat').innerHTML=Object.keys(PAT).map(k=>`<option>${k}</option>`).join('');
$('#bb').onclick=()=>bt?stopB():startB();
function startB(){const p=PAT[$('#pat').value],tot=p.reduce((a,b)=>a+b),T0=performance.now(),END=$('#dur').value*6e4;let last=-1;
 $('#bb').textContent='End';A();
 bt=requestAnimationFrame(function f(now){const e=now-T0;if(e>END)return stopB();
  let s=(e/1000)%tot,i=0;while(s>=p[i]){s-=p[i];i++}
  const k=(1-Math.cos(Math.PI*s/p[i]))/2;
  $('#ring').style.transform=`scale(${[.55+.45*k,1,1-.45*k,.55][i]})`;$('#bl').textContent=LB[i];$('#bc').textContent=Math.ceil(p[i]-s);
  if(i!==last){last=i;if($('#snd').checked&&i%2==0)breath(i==0,p[i])}bt=requestAnimationFrame(f)})}
function stopB(){if(!bt)return;silence();cancelAnimationFrame(bt);bt=null;$('#bb').textContent='Begin';$('#ring').style.transform='scale(.55)';$('#bl').textContent='Ready';$('#bc').textContent=''}

/* diary */
function drawDiary(){$('#dl').innerHTML=diary.length?diary.slice().sort((a,b)=>b.ts-a.ts).map(e=>
 `<article class="e" style="--c:${COL[e.m]}"><div><small>${new Date(e.ts).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})}, feeling ${e.m.toLowerCase()}</small><p>${esc(e.t)}</p></div><button data-d="${e.id}">Delete</button></article>`).join('')
 :'<p class="mu">No entries yet. Write one in Release.</p>'}
$('#dl').onclick=e=>{const id=e.target.dataset.d;if(id){diary=diary.filter(x=>x.id!=id);sv('hush_diary',diary);drawDiary()}};
$('#clr').onclick=()=>{if(confirm('Delete every diary entry on this device?')){diary=[];sv('hush_diary',diary);drawDiary()}};
let dview='list'; /* the diary shows Entries or Insights */
function showDiary(){$('#dlist').hidden=dview!=='list';$('#ins').hidden=dview!=='ins';$$('#dv button').forEach(b=>b.classList.toggle('on',b.dataset.v===dview));dview==='ins'?drawIns():drawDiary()}
$$('#dv button').forEach(b=>b.onclick=()=>{dview=b.dataset.v;showDiary()});

/* insights (plain SVG, no libraries) */
const D=864e5,day=ts=>Math.floor((ts-new Date(ts).getTimezoneOffset()*6e4)/D);
const bars=(v,l,c)=>{const m=Math.max(1,...v),w=100/v.length;return `<svg class="ch" viewBox="0 0 100 44">${v.map((x,i)=>
 `<rect x="${i*w+w*.15}" y="${34-x/m*32}" width="${w*.7}" height="${x/m*32}" fill="${c?c[i]:'#e3c27a'}"/><text x="${i*w+w/2}" y="41" text-anchor="middle">${l[i]}</text>`).join('')}</svg>`};
const line=v=>{const w=100/(v.length-1),pt=v.map((x,i)=>x==null?null:[i*w,22-x*9]).filter(Boolean);
 return `<svg class="ch" viewBox="0 0 100 44"><path d="M0 22H100" stroke="#3c5f46" stroke-width=".3"/><polyline points="${pt.join(' ')}" fill="none" stroke="#8fc47a" stroke-width=".8"/>${pt.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="1.1" fill="#8fc47a"/>`).join('')}<text x="0" y="4">Lighter</text><text x="0" y="43">Heavier</text></svg>`};
function drawIns(){const today=day(Date.now()),n=14;
 if(!diary.length){$('#ins').innerHTML='<p class="mu">Charts appear after your first entries.</p><button class="main" id="smp">Load sample data</button>';$('#smp').onclick=sample;return}
 const cnt=Object.fromEntries(MOODS.map(m=>[m,0]));diary.forEach(e=>cnt[e.m]++);
 const days=Array.from({length:n},(_,i)=>today-n+1+i),per=days.map(d=>diary.filter(e=>day(e.ts)===d)),
  val=per.map(a=>a.length?a.reduce((s,e)=>s+VAL[e.m],0)/a.length:null);
 let streak=0;while(diary.some(e=>day(e.ts)===today-streak))streak++;
 $('#ins').innerHTML=`<div class="kpi"><div><b>${diary.length}</b>thoughts</div><div><b>${streak}</b>day streak</div><div><b>${Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0][0]}</b>most common mood</div></div>
 <h3>Mood, last 14 days</h3>${line(val)}<h3>Thoughts per day</h3>${bars(per.map(a=>a.length),days.map(d=>new Date(d*D).getUTCDate()))}
 <h3>Moods</h3>${bars(MOODS.map(m=>cnt[m]),MOODS,MOODS.map(m=>COL[m]))}
 <p class="mu">Mood score: Happy +2, Calm +1, Tired 0, Anxious −1, Angry −1, Sad −2. Calculated on this device only.</p>`}
function sample(){const T=['Deadline is close and I haven’t started.','A walk cleared my head.','Missed my family today.','The presentation went better than I feared.','Couldn’t sleep again.','Laughed a lot with friends.'];
 for(let i=0;i<30;i++)if(Math.random()<.75){const e={id:Date.now()+i,t:T[i%6],m:MOODS[Math.random()*6|0],ts:Date.now()-i*D-Math.random()*5e7};diary.push(e);plantSeed(e)}
 sv('hush_diary',diary);drawIns()}

/* shared thoughts (same backend as before; leave API empty to use samples) */
const API='',SAMPLE=['Everyone seems to be ahead of me.','I said the wrong thing in the meeting.','I miss home more than I admit.','What if it all goes wrong?','I’m tired but I can’t switch off.','I’m proud of one small thing today.','Nobody replied to my message.'];
let L=[],me=new Set(ld('hush_me',[]));const key=o=>o.id||'~'+o.t; /* sample thoughts have no id, so their Me too is not remembered */
async function api(path,o={}){let tok=localStorage.getItem('hush_token');
 if(!tok){tok=(await(await fetch(API+'/v1/anon',{method:'POST'})).json()).token;localStorage.setItem('hush_token',tok)}
 const r=await fetch(API+path,{method:o.method||'GET',headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:o.body&&JSON.stringify(o.body)});
 if(!r.ok)throw 0;return r.json()}
async function post(t){ /* the server never shows you your own thoughts, so they are also kept here to appear in your river */
 const rec={t,ts:Date.now()};sv('hush_mine',[...ld('hush_mine',[]),rec].slice(-20));
 if(!API)return;try{const r=await api('/v1/thoughts',{method:'POST',body:{text:t}});if(r.status!=='shared'){sv('hush_mine',ld('hush_mine',[]).filter(x=>x.ts!==rec.ts));if(r.support)support(r.support)}}catch(e){}}
/* shared thoughts: a river that winds toward you; thoughts drift downstream in soap bubbles you can pop */
const rc=$('#river'),R2=rc.getContext('2d'),RW=680,RH=520,
 rcx=y=>RW/2+Math.sin(y/120+.8)*70+Math.sin(y/47)*10,rhw=y=>70+y/RH*90,rsl=y=>(rcx(y+4)-rcx(y-4))/8;
const RIV=new Audio('audio/river.mp3');RIV.loop=true; /* river.mp3 plays while the Shared tab is open */
let rvR,BB=[],DR=[],RG=[],bank,lastR=0;
const FS=Array.from({length:90},()=>({u:Math.random()*1.8-.9,p:Math.random()*RH,s:40+Math.random()*60,l:10+Math.random()*22}));
function stopRiver(){cancelAnimationFrame(rvR);RIV.pause();RIV.currentTime=0} /* silent immediately */
function mkBank(){bank=document.createElement('canvas');bank.width=RW;bank.height=RH;const c=bank.getContext('2d'),g=c.createLinearGradient(0,0,0,RH);g.addColorStop(0,'#0c2218');g.addColorStop(1,'#18452b');c.fillStyle=g;c.fillRect(0,0,RW,RH);
 for(let i=0;i<260;i++){const y=Math.random()*RH,x=Math.random()*RW;if(Math.abs(x-rcx(y))<rhw(y)+16)continue;c.fillStyle=`hsla(${110+Math.random()*30},45%,${16+Math.random()*14}%,.9)`;c.beginPath();c.arc(x,y,(5+Math.random()*10)*(.6+y/RH*.8),0,7);c.fill()}}
function poly(sc,col){R2.beginPath();for(let y=0;y<=RH;y+=8)R2.lineTo(rcx(y)-rhw(y)*sc,y);for(let y=RH;y>=0;y-=8)R2.lineTo(rcx(y)+rhw(y)*sc,y);R2.closePath();R2.fillStyle=col;R2.fill()}
/* size each bubble once so the whole thought fits inside it; the text never reflows or resizes */
function fit(t){const c=document.createElement('canvas').getContext('2d');
 for(let r=Math.round(Math.min(100,36+4.2*Math.sqrt(t.length)));r<=104;r+=6)for(let fs=17;fs>=9;fs--){c.font=`600 ${fs}px Nunito,sans-serif`;const Ls=wrap(c,t,r*1.5);if(Ls.length*fs*1.2<=r*1.3&&Ls.every(l=>c.measureText(l).width<=r*1.55))return{r,fs,Ls}}
 c.font='600 9px Nunito,sans-serif';return{r:104,fs:9,Ls:wrap(c,t,156)}}
function riverFrame(now){const dt=Math.min(.05,(now-(lastR||now))/1000);lastR=now;R2.globalAlpha=1;R2.drawImage(bank,0,0);
 [['#0f4b5c',1.08],['#176478',1],['#1f7d92',.78],['#2a94a8',.55],['#3aa7b8',.32]].forEach(([c,s])=>poly(s,c)); /* deeper, lighter water toward the middle */
 FS.forEach(s=>{const y=(s.p+now/1000*s.s)%RH,x=rcx(y)+s.u*rhw(y)*.95;R2.strokeStyle=`rgba(255,255,255,${.08+Math.abs(s.u)*.18})`;R2.lineWidth=1+y/RH*1.5;R2.beginPath();R2.moveTo(x,y);R2.lineTo(x+rsl(y)*s.l,y+s.l);R2.stroke()});
 BB.forEach(b=>{if(b.off>0){b.off-=dt;return}b.y+=b.v*dt;b.ph+=dt;if(b.y>RH+b.r+20){b.y=Math.min(-b.r-20,Math.min(...BB.map(x=>x.y))-150);b.u=Math.random()*1.2-.6}b.x=rcx(b.y)+b.u*rhw(b.y)*.5+Math.sin(b.ph*1.1)*6;
  R2.drawImage(BS,b.k*256,0,256,256,b.x-b.r,b.y-b.r,b.r*2,b.r*2);
  if(b.mine){R2.strokeStyle='rgba(227,194,122,.9)';R2.lineWidth=2;R2.beginPath();R2.arc(b.x,b.y,b.r,0,7);R2.stroke()}
  R2.fillStyle='#fff';R2.shadowColor='rgba(5,25,30,.9)';R2.shadowBlur=3;R2.textAlign='center';R2.font=`600 ${b.fs}px Nunito,sans-serif`;
  b.Ls.forEach((l,i)=>R2.fillText(l,b.x,b.y+(i-(b.Ls.length-1)/2)*b.fs*1.2+b.fs*.35));R2.shadowBlur=0});
 RG=RG.filter(g=>g.l>0);RG.forEach(g=>{g.l-=dt*3;R2.strokeStyle=`rgba(255,255,255,${Math.max(0,g.l)*.8})`;R2.lineWidth=2;R2.beginPath();R2.arc(g.x,g.y,g.r*(1+(1-g.l)*.5),0,7);R2.stroke()});
 DR=DR.filter(d=>d.l>0);DR.forEach(d=>{d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=300*dt;d.l-=dt*1.6;R2.fillStyle=`rgba(230,245,250,${d.l})`;R2.beginPath();R2.arc(d.x,d.y,2.2,0,7);R2.fill()})}
function popB(b){pop();RG.push({x:b.x,y:b.y,r:b.r,l:1});for(let i=0;i<12;i++){const a=i/12*6.28;DR.push({x:b.x,y:b.y,vx:Math.cos(a)*90,vy:Math.sin(a)*90-40,l:1})}b.off=8;b.y=-b.r-20;pickT(b.i)}
rc.onclick=e=>{const r=rc.getBoundingClientRect(),x=(e.clientX-r.left)*RW/r.width,y=(e.clientY-r.top)*RH/r.height,b=BB.find(b=>b.off<=0&&Math.hypot(b.x-x,b.y-y)<b.r);if(b)popB(b)};
async function drawShared(){let O=SAMPLE.map(t=>({t,n:0}));
 if(API)try{O=(await api('/v1/river?limit=7')).thoughts.map(s=>({id:s.id,t:s.text,n:s.metoo}))}catch(e){}
 L=[...ld('hush_mine',[]).slice(-4).reverse().map(x=>({t:x.t,n:0,mine:1})),...O];
 stopRiver();if($('#shared').classList.contains('on')){RIV.volume=.7;RIV.play().catch(()=>{})}if(!bank)mkBank();
 BB=L.map((o,i)=>({...fit(o.t),i,t:o.t,k:i%3,mine:o.mine,y:330-i*150,u:((i*37)%12)/10-.6,v:30+(i%3)*7,ph:i,off:0,x:0}));
 $('#pick').innerHTML='<p class="mu">Pop a bubble to read the thought inside.</p>';lastR=0;
 (function loop(now){riverFrame(now);rvR=requestAnimationFrame(loop)})(performance.now())}
function pickT(i){const o=L[i],on=me.has(key(o));$('#pick').innerHTML=`<article><div><p>${esc(o.t)}</p>${o.mine?'<small>Shared by you</small>':on?'<small>Thanks. You’re not alone in this.</small>':''}</div>${o.mine?'':`<span><button data-a="m" data-i="${i}" ${on?'disabled':''}>Me too ${on?'✓ ':''}${o.n}</button>${o.id?`<button data-a="r" data-i="${i}">Report</button>`:''}</span>`}</article>`}
$('#pick').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i,o=L[i];
 if(b.dataset.a==='m'){o.n++;me.add(key(o));sv('hush_me',[...me].filter(k=>k[0]!=='~'));if(o.id)api('/v1/thoughts/'+o.id+'/metoo',{method:'POST'}).catch(()=>{});pickT(i)}
 else{api('/v1/thoughts/'+o.id+'/report',{method:'POST'}).catch(()=>{});b.textContent='Reported';b.disabled=true}};

/* Android app helpers: the Back button, and the native bridge (HushApp) that only exists inside the APK */
window.hushBack=()=>{if(FOC.on){fQuitOpen();return true}if(!$('#fo').hidden){fClose();return true}if(sc.className==='on'){endScene(true);return true}if(!$('#dim').hidden){undim();return true}if(cur!=='release'){go('release');return true}return false};
