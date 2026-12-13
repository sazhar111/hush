/* all sounds are synthesised here, so no audio files are needed */
let AC,NB,WN,OUT;const LIVE=[]; /* breath and chime sounds that can be cut instantly */
function A(){if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();OUT=AC.createGain();OUT.gain.value=.8;OUT.connect(AC.destination);
 const n=AC.sampleRate*3;NB=AC.createBuffer(1,n,AC.sampleRate);WN=AC.createBuffer(1,n,AC.sampleRate);
 const b=NB.getChannelData(0),w=WN.getChannelData(0);let l=0;for(let i=0;i<n;i++){w[i]=Math.random()*2-1;l=(l+.02*w[i])/1.02;b[i]=l*3.5}}
 if(AC.state==='suspended')AC.resume();return AC}
/* breathing: a soft hiss that swells and brightens on inhale, then fades and darkens on exhale */
function breath(up,sec){const a=A(),t=a.currentTime,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=WN;s.loop=true;f.type='bandpass';f.Q.value=.7;
 f.frequency.setValueAtTime(up?500:1500,t);f.frequency.linearRampToValueAtTime(up?1500:450,t+sec);
 g.gain.setValueAtTime(up?.01:.28,t);g.gain.linearRampToValueAtTime(up?.28:.01,t+sec*.9);g.gain.linearRampToValueAtTime(.0001,t+sec);
 s.connect(f);f.connect(g);g.connect(OUT);s.start(t);s.stop(t+sec+.1);BR={s,g};LIVE.push(BR);if(LIVE.length>40)LIVE.splice(0,20)}
let BR;function silence(){if(BR){try{BR.g.gain.cancelScheduledValues(0);BR.g.gain.value=0;BR.s.stop()}catch(e){}BR=null}}
function scrape(v){const a=A(),t=a.currentTime,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=WN;f.type='bandpass';f.frequency.value=1800+Math.random()*1500;f.Q.value=1.2;
 g.gain.setValueAtTime(Math.min(.25,v/80),t);g.gain.linearRampToValueAtTime(0,t+.08);s.connect(f);f.connect(g);g.connect(OUT);s.start(t,Math.random()*2);s.stop(t+.09)}
const killNow=L=>L.forEach(n=>{try{n.g.gain.cancelScheduledValues(0);n.g.gain.value=0;n.s.stop()}catch(e){}});
/* button click: a soft wooden "tock" with a tiny tick; main buttons add a gentle rising second note */
function click(big){const a=A(),t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(big?520:760,t);o.frequency.exponentialRampToValueAtTime(big?260:420,t+.07);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.16,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+.12);o.connect(g);g.connect(OUT);o.start(t);o.stop(t+.13);
 const s=a.createBufferSource(),f=a.createBiquadFilter(),g2=a.createGain();s.buffer=WN;f.type='highpass';f.frequency.value=3000;g2.gain.setValueAtTime(.05,t);g2.gain.exponentialRampToValueAtTime(.0001,t+.025);s.connect(f);f.connect(g2);g2.connect(OUT);s.start(t);s.stop(t+.03);
 if(big){const o2=a.createOscillator(),g3=a.createGain();o2.frequency.value=784;g3.gain.setValueAtTime(.0001,t+.06);g3.gain.exponentialRampToValueAtTime(.1,t+.07);g3.gain.exponentialRampToValueAtTime(.0001,t+.3);o2.connect(g3);g3.connect(OUT);o2.start(t+.06);o2.stop(t+.32)}}
document.addEventListener('click',e=>{const b=e.target.closest('button,select');if(b&&!b.disabled)try{click(b.classList.contains('main'))}catch(x){}},true);
/* real audio files. A small pool per file lets the same sound overlap (several bubble pops at once) */
const SFX={'audio/bubble-pop.mp3':Array.from({length:4},()=>{const a=new Audio('audio/bubble-pop.mp3');a.preload='auto';return a})};
function sfx(name,vol,rate){const p=SFX[name]||(SFX[name]=[]);let a=p.find(x=>x.paused||x.ended);if(!a){if(p.length<6){a=new Audio(name);p.push(a)}else a=p[0]}
 a.currentTime=0;a.volume=vol==null?1:vol;a.playbackRate=rate||1;a.play().catch(()=>{});return a}
function sfxStop(name){(SFX[name]||[]).forEach(a=>{a.pause();a.currentTime=0})}
function pop(){sfx('audio/bubble-pop.mp3',.85,.92+Math.random()*.16)} /* bubble.mp3 for every bubble that pops */
/* loops a file that fades out at its end: the next play starts while the old one fades (at = where the overlap begins, xf = its length) */
function xloop(src,at,xf){const P=[new Audio(src),new Audio(src)];let i=0,live=0;
 return{play(){live=1;P[0].currentTime=0;P[0].volume=0;P[0].play().catch(()=>{})},
  vol(v){if(!live)return;const a=P[i],b=P[1-i],t=a.currentTime;
   if(t>=at){if(b.paused){b.currentTime=0;b.play().catch(()=>{})}const k=Math.min(1,(t-at)/xf);a.volume=v*(1-k);b.volume=v*k;if(k>=1){a.pause();i=1-i}}else a.volume=v},
  stop(){live=0;P.forEach(p=>{p.pause();p.currentTime=0})}}}
/* a soft three-note bell when a focus tree is fully grown */
function bell(v=.14){const a=A(),t=a.currentTime;[[784,0],[1175,.18],[1568,.36]].forEach(([f,dl])=>{const o=a.createOscillator(),g=a.createGain();o.frequency.value=f;g.gain.setValueAtTime(.0001,t+dl);g.gain.exponentialRampToValueAtTime(v,t+dl+.02);g.gain.exponentialRampToValueAtTime(.0001,t+dl+1.8);o.connect(g);g.connect(OUT);o.start(t+dl);o.stop(t+dl+1.9)})}
