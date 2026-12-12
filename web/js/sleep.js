/* Sleep mode (inside Relax): a night-sound mixer (rain, river, forest, thunder) with a sleep timer and a dim screen */
const SL={on:0,end:0,rain:null,river:null,forest:null,tick:0,th:0,wl:null,master:1},
 SLK=['rain','river','forest','thunder'],
 SLPRE={rain:{rain:70,river:0,forest:20,thunder:0},forest:{rain:0,river:25,forest:75,thunder:0},river:{rain:0,river:75,forest:30,thunder:0},storm:{rain:65,river:0,forest:0,thunder:55}},
 slMix=()=>Object.fromEntries(SLK.map(k=>[k,+$('#v-'+k).value/100])),
 slGain=v=>v*v, /* a gentler curve, so quiet levels are fine-grained */
 slFmt=ms=>{const s=Math.max(0,Math.round(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60);return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s%60).padStart(2,'0')};
function slSave(){sv('hush_sleep',{...Object.fromEntries(SLK.map(k=>[k,+$('#v-'+k).value])),timer:+$('#s-timer').value})}
function sleepOpen(){const m=ld('hush_sleep',null);if(m&&!SL.on){SLK.forEach(k=>$('#v-'+k).value=m[k]||0);$('#s-timer').value=m.timer==null?30:m.timer}slUI()}
function slUI(){$('#s-go').textContent=SL.on?'Stop':'Start';$('#s-left').textContent=SL.on?(SL.end?'Stops in '+slFmt(SL.end-Date.now()):'Plays until you stop it'):''}
function slPreset(n){SLK.forEach(k=>$('#v-'+k).value=SLPRE[n][k]);slSave();slUI()}
function slStart(){if(SL.on)return;if(!SLK.some(k=>+$('#v-'+k).value))slPreset('rain'); /* nothing chosen yet: start with gentle rain */
 SL.on=1;sleepOn=1;sync(); /* the app music stops while the night sounds play */
 SL.rain=xloop('audio/rain.mp3',82,3);SL.rain.play();
 SL.river=new Audio('audio/river.mp3');SL.river.loop=true;SL.river.volume=0;SL.river.play().catch(()=>{});
 SL.forest=new Audio('audio/forest.mp3');SL.forest.loop=true;SL.forest.volume=0;SL.forest.play().catch(()=>{});
 const mins=+$('#s-timer').value;SL.end=mins?Date.now()+mins*6e4:0;SL.master=1;
 if(window.HushApp)HushApp.keepAlive(true); /* keeps the sound going if the screen turns off */
 SL.tick=setInterval(slTick,250);slTick();slThunder();slUI()}
function slTick(){const left=SL.end?SL.end-Date.now():Infinity;SL.master=left<4e4?Math.max(0,left/4e4):1; /* the last 40 seconds fade out */
 const v=slMix(),m=SL.master;SL.rain.vol(slGain(v.rain)*m);SL.river.volume=slGain(v.river)*m;SL.forest.volume=slGain(v.forest)*m;
 (SFX['audio/thunder.mp3']||[]).forEach(a=>{if(!a.paused)a.volume=Math.min(1,slGain(v.thunder)*m)});
 $('#dim-t').textContent=SL.end?slFmt(left):'';if(SL.end&&left<=0)return slStop();slUI()}
function slThunder(){clearTimeout(SL.th);if(!SL.on)return;const v=+$('#v-thunder').value/100; /* a rumble every 10-90 s; more often when the slider is high */
 SL.th=setTimeout(()=>{const t=+$('#v-thunder').value/100;if(SL.on&&t>0&&!(SFX['audio/thunder.mp3']||[]).some(a=>!a.paused&&!a.ended))sfx('audio/thunder.mp3',Math.min(1,slGain(t)*SL.master));slThunder()},(20+Math.random()*40)*(1.6-v)*1000)}
function slStop(){if(!SL.on)return;clearInterval(SL.tick);clearTimeout(SL.th);SL.rain.stop();[SL.river,SL.forest].forEach(a=>a.pause());sfxStop('audio/thunder.mp3');
 SL.on=0;sleepOn=0;sync();if(window.HushApp){HushApp.keepAlive(false);HushApp.keepAwake(false);HushApp.setBrightness(-1)}slUI()}
function dimOn(){const d=$('#dim');d.hidden=false;d.classList.remove('hint');void d.offsetWidth;d.classList.add('hint');
 if(window.HushApp){HushApp.keepAwake(true);HushApp.setBrightness(.01)} /* real screen brightness goes to the minimum */
 if(navigator.wakeLock)navigator.wakeLock.request('screen').then(l=>SL.wl=l).catch(()=>{})}
function undim(){$('#dim').hidden=true;if(window.HushApp){HushApp.keepAwake(false);HushApp.setBrightness(-1)}if(SL.wl){SL.wl.release().catch(()=>{});SL.wl=null}}
$('#dim').onclick=undim;
$$('#sp button').forEach(b=>b.onclick=()=>slPreset(b.dataset.pre));
SLK.forEach(k=>$('#v-'+k).oninput=()=>{slSave();slUI()});
$('#s-timer').onchange=()=>{slSave();if(SL.on){const m=+$('#s-timer').value;SL.end=m?Date.now()+m*6e4:0;slUI()}}; /* changing the timer restarts the countdown */
$('#s-go').onclick=()=>SL.on?slStop():slStart();
$('#s-dim').onclick=()=>{slStart();dimOn()};
