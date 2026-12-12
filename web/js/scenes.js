/* full-screen release scenes: star (orb), storm (tornado in nature), little (Little Star) */
const sc=$('#sc'),sky=$('#sky'),SX=sky.getContext('2d'),cap=$('#cap'),stg=$('#stg');
let sRaf,sStop=[],sTimers=[],ST=[];
const MSG={Calm:['Nothing needs solving right now.','Let your shoulders drop.','Stillness is already here.'],
 Happy:['Let the good feeling stay a while.','You are allowed to enjoy this.','Notice what made today lighter.'],
 Anxious:['This worry is trying to protect you.','You do not have to solve it tonight.','Feel your feet on the ground.'],
 Sad:['This sadness is real, and it is here.','You do not have to explain it or fix it.','Feelings rise, crest and fall away.'],
 Angry:['The anger makes sense.','Let the heat move through you.','You can feel this and still be safe.'],
 Tired:['Rest is not something to earn.','You have carried a lot today.','Let the day end here.']};
function wrap(c,t,w){const L=[];let l='';t.split(' ').forEach(x=>{if(c.measureText(l+x).width>w&&l){L.push(l.trim());l=''}l+=x+' '});L.push(l.trim());return L}
/* gradient sky + a starfield that turns around a point below the screen (ROT.v is its speed) */
let ROT={w:0,v:0,last:0,fade:1,px:0};
const mkStar=(x,y)=>{const s=2.2+Math.random()*2.2;return{x,y,s,k:.5+s*.14,c:Math.random()<.5?'#ffd9a8':'#fff'}};
/* gradient sky + one starfield that drifts straight up (ROT.v = screen heights per second); every star looks like the burst stars */
function bg(now,c){const W=sky.width,H=sky.height,g=SX.createLinearGradient(0,0,0,H);g.addColorStop(0,c[0]);g.addColorStop(1,c[1]);SX.globalAlpha=1;SX.fillStyle=g;SX.fillRect(0,0,W,H);
 ROT.w+=ROT.v*Math.min(.1,(now-(ROT.last||now))/1000);ROT.last=now;
 ST.forEach(s=>{let x=(((s.x*W-(ROT.px||0)*s.k)%W)+W)%W,y=(((s.y-ROT.w*s.k)%1)+1)%1*H;if(s.b){const k=Math.min(1,(now-s.b)/1500),e=1-Math.pow(1-k,3);x=s.fx+(x-s.fx)*e;y=s.fy+(y-s.fy)*e}
  SX.globalAlpha=.85*ROT.fade*Math.min(1,y/50,(H-y)/50);SX.fillStyle=s.c;SX.fillRect(x,y,s.s,s.s)});SX.globalAlpha=1}
function say(el,L,D,cb){L.forEach((s,i)=>sTimers.push(setTimeout(()=>{el.style.opacity=0;sTimers.push(setTimeout(()=>{el.textContent=s;el.style.opacity=1;cb&&cb(i)},i?600:0))},i*D/L.length)))}

function runScene(text,style){const D=$('#min').value*6e4,W=sky.width=innerWidth,H=sky.height=innerHeight;let TAIL=7000;
 sc.className='on';sceneOn=1;sync();stg.innerHTML='';cap.textContent='';cap.style.opacity=1;stg.style.paddingBottom=style==='star'?'14vh':'0';A();ROT={w:0,v:0,last:0,fade:1,px:0};
 ST=Array.from({length:170},()=>mkStar(Math.random(),Math.random()));
 if(style==='little')return littleRun(text,W,H);
 const S=({star:starScene,storm:stormScene})[style](text,D,W,H),t0=performance.now();let cl=0,lf=0;TAIL=S.tail||7000;
 (function f(now){if(S.fps&&now-lf<1000/S.fps-3){sRaf=requestAnimationFrame(f);return}lf=now;
  const el=now-t0;if(el>=D&&!cl){cl=1;stg.innerHTML='';cap.style.opacity=0;if(!S.nocap)sTimers.push(setTimeout(()=>{cap.textContent='Hope you feel lighter.';cap.style.opacity=1},800))}
  if(el>=D+TAIL)return endScene();if(S.c)bg(now,S.c);S.draw(Math.max(0,el/D),now);sRaf=requestAnimationFrame(f)})(t0)}
function endScene(fast){cancelAnimationFrame(sRaf);sTimers.forEach(clearTimeout);sTimers=[];sStop.forEach(f=>f(fast));sStop=[];if(fast)killNow(LIVE);LIVE.length=0;sc.className='';sceneOn=0;sync();$('#msg').textContent='Released. '+note} /* the overlay fades out */
$('#exit').onclick=()=>endScene(true); /* End silences everything at once */

/* Star: the orb stays put and shrinks to a point; it bursts into small stars that join the turning starfield, which then sweeps away */
function starScene(text,D,W,H){stg.innerHTML='<div id="orb"><span></span></div>';const o=stg.firstChild,m=MSG[mood],B=['Take a deep breath in…','…and breathe out'],mu=new Audio('audio/star-theme.mp3'),ox=W/2,oy=H*.43;let sp=0;ROT.v=.05;
 o.firstChild.textContent=text;o.firstChild.style.fontSize=Math.max(15,Math.min(30,230/Math.sqrt(text.length)))+'px';
 const Q=['Relax and watch your thought',...B,m[0],...B,m[1],...B,m[2],'Let it move through you at its own speed'];
 mu.loop=true;mu.volume=0;mu.play().catch(()=>{});sStop.push(()=>mu.pause());say(cap,Q,D);
 return{c:['#070b11','#13202c'],draw:(t,now)=>{
  mu.volume=Math.max(0,.6*Math.min(1,t*D/1500)*(1-Math.max(0,(t-1)*D/5000))); /* the star theme fades in, then out over the closing seconds */
  if(t<.9)o.style.transform=`scale(${Math.max(.02,1-t/.9)})`;
  else{o.style.opacity=0;
   if(!sp){sp=now;const N=Math.max(8,Math.min(26,text.length)),px=W/2,py=H*1.15;
    for(let i=0;i<N;i++){const a0=Math.random()*6.28,d=30+Math.random()*Math.min(W,H)*.2,tx=ox+Math.cos(a0)*d,ty=oy+Math.sin(a0)*d*.8;
     {const q=mkStar(tx/W,0);q.y=(ty/H+ROT.w*q.k)%1;q.b=now;q.fx=ox;q.fy=oy;ST.push(q)}}}
   ROT.v=.05+.45*Math.min(1,Math.pow((now-sp)/5000,2))}
  ROT.fade=1-Math.min(1,Math.max(0,(t-1)*D-3000)/4000)}}}

/* Storm: copied from the reference clip. Your thought circles in glowing rings, a soft circle breathes slowly in the middle, fog clouds flash with the lightning, rain falls, and at the end the storm fades away */
let FOGC;
function fogTex(){const N=384,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),im=x.createImageData(N,N),d=im.data,G=[2,3,4,5,6,7].map(k=>({g:1<<k,v:Float32Array.from({length:1<<(2*k)},Math.random)})),
 sm=t=>t*t*(3-2*t),nz=(o,px,py)=>{const g=o.g,fx=px*g,fy=py*g,x0=Math.floor(fx),y0=Math.floor(fy),tx=sm(fx-x0),ty=sm(fy-y0),X0=x0%g,X1=(x0+1)%g,Y0=(y0%g)*g,Y1=((y0+1)%g)*g,a=o.v[Y0+X0],b=o.v[Y0+X1],c2=o.v[Y1+X0],d2=o.v[Y1+X1];return a+(b-a)*tx+(c2-a)*ty+(a-b-c2+d2)*tx*ty},
 fb=(px,py,a,b)=>{let s=0,amp=.5,t=0;for(let k=a;k<b;k++){s+=amp*nz(G[k],px,py);t+=amp;amp*=.55}return s/t};
 for(let y=0;y<N;y++)for(let xx=0;xx<N;xx++){const u=xx/N+4,v=y/N+4,qx=fb(u,v,0,3),qy=fb(u+.37,v+.71,0,3),s=fb(u+1.1*(qx-.5),v+1.1*(qy-.5),1,6); /* domain-warped noise: soft, swirling smoke that tiles seamlessly */
  const a=Math.min(1,Math.max(0,(s-.42)*3)),i=(y*N+xx)*4;d[i]=118;d[i+1]=132;d[i+2]=214;d[i+3]=Math.pow(a,1.6)*115}
 x.putImageData(im,0,0);return c}
function stormScene(text,D,W,H){stg.innerHTML='';if(!FOGC)FOGC=fogTex();
 const m=Math.min(W,H),cx=W/2,cy=H/2,Ds=D/1000,fs=Math.max(15,Math.round(m*.034)),th=text.length>44?text.slice(0,42)+'…':text,F=lsWords(text).or.replace(' or not.',''),
 TINT=[['#eaf6ff','#8fd0ff'],['#e8fff8','#6fe6d4'],['#fde7ff','#e08cff'],['#fff1d8','#ffbe5c'],['#ffffff','#9aa8ff']],
 SPR=TINT.map(ti=>{const c=document.createElement('canvas'),x=c.getContext('2d'),z=fs*1.4,f=`700 ${z}px Georgia,'Times New Roman',serif`;x.font=f;const wd=Math.ceil(x.measureText(th).width)+30,ht=Math.ceil(z*2);c.width=wd;c.height=ht;
  x.font=f;x.textAlign='center';x.textBaseline='middle';x.shadowColor=ti[1];x.shadowBlur=z*.35;x.fillStyle=ti[1];x.fillText(th,wd/2,ht/2);x.fillText(th,wd/2,ht/2);x.shadowBlur=z*.1;x.fillStyle=ti[0];x.fillText(th,wd/2,ht/2);x.fillText(th,wd/2,ht/2);return c}), /* bold serif with a coloured glow */
 WD=[],FG=document.createElement('canvas'),FX=FG.getContext('2d'),
 M=['Breathe in','Breathe out','You are okay…',`…even while feeling ${F}`,'Breathe in','Breathe out','You can be gentle with yourself…',`…even the part that feels ${F}`,'Breathe in','Breathe out','You can just be here…','…with the storm'],
 FL=[.7,2.4,6.4,9.4,11.5,14.3,20,22,26.6,28.2].map(t=>({t,s:.8+Math.random()*.2,d:Math.random()<.5})), /* lightning times taken from the clip, then random ones every 2-6 s */
 RN=Array.from({length:170},()=>({x:Math.random()*W*1.2,y:Math.random()*H,l:14+Math.random()*20,v:900+Math.random()*400})),RA=xloop('audio/rain.mp3',82,3);RA.play();
 FG.width=W;FG.height=H;SX.font=`600 ${Math.round(m*.024)}px Nunito,sans-serif`;const ML=M.map(t=>wrap(SX,t,m*.36)); /* each message is wrapped once, at a fixed width */
 let tl=28.2,last=0;while(tl<Ds-9){tl+=2+Math.random()*4;FL.push({t:tl,s:.7+Math.random()*.3,d:Math.random()<.5})}
 [[.46,26,1],[.37,18,.85],[.28,12,.6],[.2,8,.45]].forEach(([rho,n,al],ri)=>{for(let i=0;i<n;i++)WD.push({rho:rho+(Math.random()-.5)*.03,a0:Math.floor(Math.random()*10)*Math.PI/5+(Math.random()-.5)*.6,w:.12+ri*.01+Math.random()*.015,k:Math.random()*5|0,al:al*(.55+.45*Math.random()),ph:Math.random()*6,sz:.85+Math.random()*.3})});
 sStop.push(()=>{RA.stop();sfxStop('audio/thunder.mp3')});
 return{c:null,fps:30,tail:12500,nocap:1,draw:(t,now)=>{const ts=t*Ds,dt=Math.min(.1,(now-last)/1000||0);last=now;
  const sf=ts<Ds-5?1:Math.max(0,1-(ts-(Ds-5))/5),se=sf*sf*(3-2*sf),intro=Math.min(1,ts/1.2); /* the storm fades away over its last 5 seconds */
  let fl=0;FL.forEach(ev=>{const e=ts-ev.t;if(e<0||e>5)return;if(!ev.f){ev.f=1;if(se>.3&&!(SFX['audio/thunder.mp3']||[]).some(a=>!a.paused&&!a.ended))sTimers.push(setTimeout(()=>sfx('audio/thunder.mp3',.75*ev.s),250))} /* thunder.mp3 rolls in just after a flash, never over itself */let v=Math.min(1,e/.08)*Math.exp(-e/.75)*ev.s;if(ev.d&&e>.3)v=Math.max(v,.55*ev.s*Math.min(1,(e-.3)/.06)*Math.exp(-(e-.3)/.6));fl=Math.max(fl,v)});fl*=se;
  SX.globalAlpha=1;SX.fillStyle='#060919';SX.fillRect(0,0,W,H);SX.fillStyle=`rgba(110,125,225,${.08*fl})`;SX.fillRect(0,0,W,H);
  /* fog: two drifting cloud layers with a clear eye in the middle; they brighten with each flash */
  FX.globalCompositeOperation='source-over';FX.clearRect(0,0,W,H);const S1=Math.max(W,H);
  [[S1,14,-6,.75],[S1*1.5,-8,4,.5]].forEach(([S,vx,vy,al])=>{const ox=((now/1000*vx)%S+S)%S,oy=((now/1000*vy)%S+S)%S;FX.globalAlpha=al;for(let x=-ox;x<W;x+=S)for(let y=-oy;y<H;y+=S)FX.drawImage(FOGC,x,y,S,S)});
  FX.globalAlpha=1;FX.globalCompositeOperation='destination-out';const eg=FX.createRadialGradient(cx,cy,0,cx,cy,m*.6);eg.addColorStop(0,'rgba(0,0,0,.95)');eg.addColorStop(.55,'rgba(0,0,0,.55)');eg.addColorStop(1,'rgba(0,0,0,0)');FX.fillStyle=eg;FX.fillRect(0,0,W,H);
  SX.globalAlpha=Math.min(1,(.42+.6*fl)*se*intro);SX.drawImage(FG,0,0);
  if(fl>.05){SX.globalCompositeOperation='lighter';SX.globalAlpha=fl*.4*se;SX.drawImage(FG,0,0);SX.globalCompositeOperation='source-over'}SX.globalAlpha=1;
  /* your thought, repeated, circling counter-clockwise: near words big and bright, far words small and dim */
  WD.map(o=>{const a=o.a0-o.w*ts;return{o,a,z:Math.sin(a)}}).sort((p,q)=>p.z-q.z).forEach(({o,a,z})=>{const u=(z+1)/2,sc=(.7+.35*u)*o.sz/1.4,al=Math.min(1,o.al*(.4+.7*u))*(.8+.2*Math.sin(ts*.9+o.ph))*se*intro;if(al<.02)return;
   const s=SPR[o.k];SX.save();SX.globalAlpha=al;SX.translate(cx+Math.cos(a)*o.rho*m*1.08,cy+Math.sin(a)*o.rho*m);SX.rotate(.22*z);SX.scale(sc,sc);SX.drawImage(s,-s.width/2,-s.height/2);SX.restore()});
  /* the soft circle in the middle: 4.5 s in, 4.5 s out, in step with the messages (each lasts 4.5 s, and Breathe in starts every 18 s on a fresh breath) */
  const b=.5-.5*Math.cos(2*Math.PI*ts/9),r=m*(.045+.15*b)*(.45+.55*se);let g=SX.createRadialGradient(cx,cy,0,cx,cy,r*2.4);g.addColorStop(0,'rgba(150,160,255,.24)');g.addColorStop(1,'rgba(150,160,255,0)');
  SX.globalAlpha=se*intro;SX.fillStyle=g;SX.beginPath();SX.arc(cx,cy,r*2.4,0,7);SX.fill();
  g=SX.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,'rgba(244,242,255,.97)');g.addColorStop(.5,'rgba(205,205,245,.8)');g.addColorStop(.82,'rgba(150,150,220,.32)');g.addColorStop(1,'rgba(120,120,200,0)');SX.fillStyle=g;SX.beginPath();SX.arc(cx,cy,r,0,7);SX.fill();
  if(se>.02){const i=Math.floor(ts/4.5)%M.length,u=(ts%4.5)/4.5,f2=Math.round(m*.024);SX.font=`600 ${f2}px Nunito,sans-serif`;SX.textAlign='center';SX.fillStyle='#fff';SX.shadowColor='rgba(15,15,60,.7)';SX.shadowBlur=6;SX.globalAlpha=Math.min(1,u*5,(1-u)*5)*se*intro;
   const ls=ML[i];ls.forEach((l,j)=>SX.fillText(l,cx,cy+(j-(ls.length-1)/2)*f2*1.3+f2*.35));SX.shadowBlur=0}
  SX.globalAlpha=1;SX.strokeStyle='rgba(175,190,235,.1)';SX.lineWidth=1;SX.beginPath();const nR=RN.length*(.55+.45*fl)*se|0; /* fine, slightly slanted rain */
  for(let i=0;i<nR;i++){const d=RN[i];d.y+=d.v*dt;d.x-=d.v*.1*dt;if(d.y>H){d.y=-30;d.x=Math.random()*W*1.2}SX.moveTo(d.x,d.y);SX.lineTo(d.x+d.l*.1,d.y-d.l)}SX.stroke();
  RA.vol(.8*se*(.85+.25*fl));(SFX['audio/thunder.mp3']||[]).forEach(a=>{if(!a.paused)a.volume=.75*se}); /* the rain and thunder fade away with the storm */
  if(ts>Ds){const u=ts-Ds-.5,i=Math.floor(u/4); /* after the storm: three quiet lines on the dark screen */
   if(u>=0&&i<3){const v=u%4;SX.globalAlpha=Math.min(1,v/.9,(4-v)/.7);SX.font=`600 ${Math.round(m*.034)}px Nunito,sans-serif`;SX.textAlign='center';SX.fillStyle='#e9eeff';SX.fillText(['Storms always pass.','Let it pass.','You are safe here.'][i],cx,cy);SX.globalAlpha=1}}}}}

/* Little Star: plays by itself like the PixelThoughts original; its words are written from your thought */
const lsRR=(x,y,w,h,r)=>{SX.moveTo(x+r,y);SX.arcTo(x+w,y,x+w,y+h,r);SX.arcTo(x+w,y+h,x,y+h,r);SX.arcTo(x,y+h,x,y,r);SX.arcTo(x,y,x+w,y,r);SX.closePath()},
 lsEo=k=>1-Math.pow(1-Math.min(1,Math.max(0,k)),3),lsEb=k=>{k=Math.min(1,Math.max(0,k))-1;return 1+2.70158*k*k*k+1.70158*k*k},
 lsLine=()=>{SX.strokeStyle='rgba(225,232,245,.85)';SX.lineWidth=1.6;SX.lineCap=SX.lineJoin='round';SX.setLineDash([])},
 FEEL=[['lonely',/lonel|alone|isolat|left out/i],['overwhelmed',/overwhelm|too much|drown|can.?t cope/i],['stressed',/stress|pressure|deadline|exam|assignment|workload/i],
  ['anxious',/anxi|nervous|worr|panic|scared|afraid|fear|what if/i],['tired',/tired|exhaust|burn.?out|drain|sleep/i],['angry',/angry|anger|furious|\bmad\b|hate|annoy|irritat|frustrat/i],
  ['hurt',/hurt|heartbr|betray|cry/i],['guilty',/guilt|asham|shame|regret/i],['lost',/\blost\b|stuck|confus|pointless/i],['sad',/\bsad|depress|unhappy|\bdown\b|miserable/i],['happy',/happy|excited|glad|proud|grateful/i]],
 MF={Calm:'unsettled',Happy:'happy',Anxious:'anxious',Sad:'sad',Angry:'angry',Tired:'tired'},
 NEED={sad:'explain',lonely:'explain it',stressed:'do it all today',overwhelmed:'carry it all at once',anxious:'figure it all out',tired:'push through',angry:'hold it in',hurt:'be okay yet',guilty:'be perfect',lost:'know the way yet',happy:'hold on too tight',unsettled:'explain'};
/* the star's words come from the feeling found in your thought (or the mood you picked) */
function lsWords(text){const k=FEEL.find(([f,r])=>r.test(text)),F=k?k[0]:MF[mood];
 return{q:mood==='Calm'&&!k?'Something on your mind?':`Feeling ${F}?`,d1:F==='happy'?'Good days':`${F[0].toUpperCase()+F.slice(1)} days`,need2:`to ${NEED[F]||'explain'}.`,or:`${F} or not.`}}
function lsPaper(x,y,L,f,age,ts){ts=ts||[.12,.85];SX.font=`600 ${f}px Caveat,cursive`;const tw=Math.max(...L.map(l=>SX.measureText(l).width))+f*1.1,th=L.length*f*1.12+f*.6,a=lsEo(age/.45),s=.9+.1*a;
 SX.save();SX.globalAlpha*=a;SX.translate(x,y+(1-a)*f*.5);SX.scale(s,s);SX.shadowColor='rgba(0,0,0,.45)';SX.shadowBlur=14;SX.fillStyle='#f6edd6';SX.beginPath();lsRR(-tw/2,-th/2,tw,th,6);SX.fill();SX.shadowBlur=0;
 SX.strokeStyle='rgba(120,95,50,.35)';SX.lineWidth=1.2;SX.setLineDash([3,4]);SX.beginPath();lsRR(-tw/2+5,-th/2+5,tw-10,th-10,4);SX.stroke();SX.setLineDash([]);
 SX.fillStyle='#3a2f1a';SX.textAlign='center';L.forEach((l,i)=>{const la=lsEo((age-ts[Math.min(i,ts.length-1)])/.5);if(la<=0)return;SX.save();SX.globalAlpha*=la;SX.fillText(l,0,-th/2+f*.3+f*1.12*(i+.85)+(1-la)*f*.3);SX.restore()});SX.restore();return tw}
function lsPlanet(x,y,r,ring){lsLine();SX.fillStyle='#0f1826';SX.beginPath();SX.arc(x,y,r,0,7);SX.fill();SX.stroke();if(ring){SX.beginPath();SX.ellipse(x,y,r*1.8,r*.45,-.25,0,7);SX.stroke()}}
function lsMoon(x,y,r){SX.save();SX.beginPath();SX.arc(x,y,r,0,7);SX.clip();SX.beginPath();SX.rect(x-r,y-r,2*r,2*r);SX.arc(x+r*.45,y-r*.2,r*.85,0,7);SX.fillStyle='#e8dca8';SX.fill('evenodd');SX.restore()}
function lsSat(x,y,k){lsLine();SX.strokeRect(x-k*.5,y-k*.35,k,k*.7);SX.strokeRect(x-k*2.1,y-k*.25,k*1.4,k*.5);SX.strokeRect(x+k*.7,y-k*.25,k*1.4,k*.5)}
function lsRocket(x,y,k,n){SX.save();SX.translate(x,y);SX.rotate(-.5);lsLine();SX.fillStyle='#16233a';SX.beginPath();SX.ellipse(0,0,k*.8,k*1.9,0,0,7);SX.fill();SX.stroke();SX.beginPath();SX.arc(0,-k*.4,k*.35,0,7);SX.stroke();
 SX.beginPath();SX.moveTo(-k*.7,k*.9);SX.lineTo(-k*1.4,k*1.9);SX.lineTo(-k*.3,k*1.4);SX.moveTo(k*.7,k*.9);SX.lineTo(k*1.4,k*1.9);SX.lineTo(k*.3,k*1.4);SX.stroke();
 SX.fillStyle='#ff9a3c';SX.beginPath();SX.moveTo(-k*.4,k*1.8);SX.lineTo(0,k*(2.6+.4*Math.sin(n/60)));SX.lineTo(k*.4,k*1.8);SX.fill();SX.restore()}
function lsUfo(x,y,k,n){const ga=SX.globalAlpha;lsLine();SX.beginPath();SX.ellipse(x,y,k*1.6,k*.45,0,0,7);SX.stroke();SX.beginPath();SX.arc(x,y-k*.2,k*.8,Math.PI,0);SX.stroke();SX.fillStyle='#ffd75e';
 for(let q=-1;q<=1;q++){SX.globalAlpha=ga*(.4+.6*Math.abs(Math.sin(n/300+q)));SX.beginPath();SX.arc(x+q*k*.7,y+k*.05,2.5,0,7);SX.fill()}SX.globalAlpha=ga}
function lsHeart(x,y,s,c){SX.fillStyle=c||'#ff7b9c';SX.beginPath();SX.moveTo(x,y+s*.4);SX.bezierCurveTo(x-s*1.2,y-s*.3,x-s*.6,y-s*1.1,x,y-s*.5);SX.bezierCurveTo(x+s*.6,y-s*1.1,x+s*1.2,y-s*.3,x,y+s*.4);SX.fill()}
function lsNote(x,y){SX.fillStyle=SX.strokeStyle='#ffe9a8';SX.lineWidth=2;SX.beginPath();SX.ellipse(x,y,5,3.6,-.4,0,7);SX.fill();SX.beginPath();SX.moveTo(x+4.5,y-1);SX.lineTo(x+4.5,y-18);SX.lineTo(x+11,y-13);SX.stroke()}
const LS_HAND=[[396,554,396,562,410,579,414,591,429,599,620,1006],[535,186,530,189,530,209,526,218,530,296],[465,148,454,147,446,141,429,143,420,152,415,168],[864,969,609,598,598,594,577,566,564,543,560,524,555,440,556,359,549,295,552,212,547,191,541,186],[415,169,422,184,432,190,455,191,463,185],[395,553,384,537,384,529,375,513,375,501,370,488,368,438,371,432,374,352,389,290,392,211,400,179,414,169],[466,148,477,139,503,80,504,71,517,52,535,37,546,37,552,48,550,75,554,102],[546,158,546,177,541,185],[533,157,533,133,539,129],[533,157,529,160,530,180,535,185],[464,184,469,167,466,149],[554,104,553,122,547,129],[464,186,469,191,470,224,465,247,467,297,464,304,469,361,463,380],[546,156,550,135,547,129],[553,103,537,106,536,125,539,128]],LS_PIV=[480,600],LS_POSE={A:[0.419,27,-32],B:[-0.957,39,85]};
/* swipe demo hand, traced from the reference swipe clip: one cycle per second (two beats). It swings right, back to centre, lies down to the left, then comes back. */
function lsHand(W,H,cx,t){const P={C:[0,0,0],A:LS_POSE.A,B:LS_POSE.B,M:LS_POSE.B.map(v=>v*.45)},K=[[0,'C'],[.1,'A'],[.4,'A'],[.5,'C'],[.6,'B'],[.8,'B'],[.9,'M'],[1,'C']];
 t=((t%1)+1)%1;let i=0;while(i<K.length-2&&t>=K[i+1][0])i++;const a=K[i],b=K[i+1],k=Math.min(1,Math.max(0,(t-a[0])/(b[0]-a[0]))),e=k*k*(3-2*k),p=P[a[1]].map((v,j)=>v+(P[b[1]][j]-v)*e),sc=Math.min(W*.00134,H*.0012);
 SX.save();SX.translate(cx+W*.2,H);SX.scale(sc,sc);SX.translate(-486,-600);SX.translate(p[1],p[2]);SX.translate(LS_PIV[0],LS_PIV[1]);SX.rotate(p[0]);SX.translate(-LS_PIV[0],-LS_PIV[1]);
 SX.strokeStyle='rgba(240,244,250,.92)';SX.lineWidth=Math.max(2,4.4*sc)/sc;SX.setLineDash([17,12]);SX.lineCap=SX.lineJoin='round';
 LS_HAND.forEach(f=>{SX.beginPath();SX.moveTo(f[0],f[1]);for(let j=2;j<f.length-2;j+=2)SX.quadraticCurveTo(f[j],f[j+1],(f[j]+f[j+2])/2,(f[j+1]+f[j+3])/2);SX.lineTo(f[f.length-2],f[f.length-1]);SX.stroke()});SX.restore()}
function lsStar(x,y,R,face,now,glow,sc){const gl=SX.createRadialGradient(x,y,R*.3,x,y,R*3.2*glow);gl.addColorStop(0,`rgba(246,200,95,${.38*Math.min(1.4,glow)})`);gl.addColorStop(1,'rgba(246,200,95,0)');SX.fillStyle=gl;SX.fillRect(x-R*4*glow,y-R*4*glow,R*8*glow,R*8*glow);
 SX.save();SX.translate(x,y);SX.scale(sc,sc);SX.beginPath();for(let q=0;q<10;q++){const a=-Math.PI/2+q*Math.PI/5,r=q%2?R*.45:R;SX.lineTo(Math.cos(a)*r,Math.sin(a)*r)}SX.closePath();
 SX.lineJoin='round';SX.lineWidth=R*.28;SX.strokeStyle=SX.fillStyle='#f6c85f';SX.fill();SX.stroke();
 const closed=['sleep','calm','hug'].includes(face)||(now/1000)%3.4<.12,ey=R*.06;SX.fillStyle=SX.strokeStyle='#5a3b00';SX.lineWidth=R*.04;SX.lineCap='round';
 [-1,1].forEach(s=>{SX.beginPath();if(closed){SX.moveTo(s*R*.2-R*.08,ey);SX.quadraticCurveTo(s*R*.2,ey+R*.08,s*R*.2+R*.08,ey);SX.stroke()}else{SX.ellipse(s*R*.2,ey,R*.06,R*.07,0,0,7);SX.fill()}});
 SX.beginPath();if(face==='worry'){SX.arc(0,R*.38,R*.11,1.2*Math.PI,1.8*Math.PI);[-1,1].forEach(s=>{SX.moveTo(s*R*.3,ey-R*.1);SX.lineTo(s*R*.1,ey-R*.2)})}
 else if(face==='joy'){SX.arc(0,R*.2,R*.15,.1*Math.PI,.9*Math.PI);SX.closePath();SX.fillStyle='#8a3a2a';SX.fill()}
 else if(['heart','notes','glow','hug'].includes(face))SX.arc(0,R*.2,R*.13,.1*Math.PI,.9*Math.PI);else SX.arc(0,R*.24,R*.08,.2*Math.PI,.8*Math.PI);
 SX.stroke();if(face==='joy'||face==='hug'){SX.fillStyle='rgba(255,130,150,.5)';[-1,1].forEach(s=>{SX.beginPath();SX.ellipse(s*R*.34,R*.2,R*.08,R*.05,0,0,7);SX.fill()})}
 SX.restore();if(face==='heart')lsHeart(x+R*.95,y-R*.95,R*.2)}

/* plays by itself, timed to little-star.mp3: scenes change on the bars, the star pulses on the beats, sparkles follow the notes */
function littleRun(text,W,H){const R=Math.max(34,Math.min(W,H)*.06),cx=W/2,fs=Math.round(R*.78),w=lsWords(text),jw=Math.min(W*.8,360),nw=Math.min(W*.35,210),
 STT=[0,3.59,5.59,7.59,9.59,11.59,13.59,15.59],B0=.09,OUT=24.6; /* scene start times in song seconds: 120 BPM, so one scene per 2-second bar; the finale starts at the turn to the mellow section */
 let cur=0,prev=-1,sy=H*.42,gl=1,lf=0,oi=0,T=0,pu=0,en=0,ok=1;const t0=performance.now(),SP=[],au=new Audio('audio/little-star.mp3');ROT.v=0;
 au.volume=.9;au.play().catch(()=>{ok=0});sStop.push(()=>{au.pause();ok=0});
 if(document.fonts)document.fonts.load('600 40px Caveat');
 const two=(g,a,b)=>[a,b], /* both lines are laid out from the start so the note never resizes; the second one fades in just before beat 3 of the bar */
 S=[
  {ty:H*.42,face:'sleep',d:(g,n,y)=>{
    if(T>.59&&T<2.09){SX.save();SX.globalAlpha*=Math.min(1,(2.09-T)*3);lsPaper(cx-R*2.4,y-R*.3,['Got it!!'],Math.round(fs*.6),T-.59);SX.restore()}
    if(T>2.09){SX.save();SX.fillStyle='#fff';SX.globalAlpha*=Math.min(1,(T-2.09)*2)*.9;SX.font=`600 ${Math.round(fs*1.5)}px Caveat,cursive`;SX.textAlign='center';SX.fillText('swipe',cx,y-R*3.2+(1-lsEo((T-2.09)*2))*R*.3);SX.restore();
     SX.save();SX.globalAlpha*=Math.min(1,(T-2.09)*3);lsHand(W,H,cx,T-2.09);SX.restore()} /* one swipe per bar */
    if(T>3.09)lsPaper(cx-R*2.6,y-R*1.1,['Ready?!'],Math.round(fs*.6),T-3.09,[.12])}},
  {ty:H*.62,face:'worry',d:(g,n,y)=>{const ny=y-R*3.3,p0=ny-R*1.6,p1=ny-R*.6,Y=k=>(1-k)*(1-k)*p0+2*(1-k)*k*p1+k*k*p0;lsPlanet(cx-nw*1.1,p0,R*.55,0);lsPlanet(cx+nw*1.1,p0,R*.55,1);
    lsLine();SX.beginPath();SX.moveTo(cx-nw*1.1,p0);SX.quadraticCurveTo(cx,p1,cx+nw*1.1,p0);SX.stroke();
    for(let i=1;i<9;i++){const k=i/9;SX.fillStyle=`rgba(255,211,107,${.45+.35*Math.sin(n/300+i)+.3*pu})`;SX.beginPath();SX.arc(cx-nw*1.1+nw*2.2*k,Y(k)+R*.15,R*.12,0,7);SX.fill()}
    lsPaper(cx,ny,two(g,w.q,'Oh…'),fs,g)}},
  {ty:H*.58,face:'heart',d:(g,n,y)=>{const pr=R*5,py=y+R*1.15+pr,px=cx-R*1.9,top=y-R*4.2,L=two(g,'Come here.','I’m right here.');lsLine();SX.fillStyle='#0d1622';SX.beginPath();SX.arc(cx,py,pr,0,7);SX.fill();SX.stroke();
    SX.beginPath();SX.arc(cx+R*2.2,y+R*1.9,R*.35,0,7);SX.stroke();SX.beginPath();SX.moveTo(px,y+R*1.2);SX.lineTo(px,top-R*.3);SX.stroke();
    SX.font=`600 ${fs}px Caveat,cursive`;lsPaper(px+(Math.max(...L.map(l=>SX.measureText(l).width))+fs*1.1)/2+2,top+R*.4+(L.length-1)*fs*.56,L,fs,g)}},
  {ty:H*.62,face:'notes',d:(g,n,y)=>{const ny=y-R*3;lsPlanet(cx,ny-R*2.1,R*.9,1);lsPaper(cx,ny,two(g,w.d1,'happen to everyone.'),fs,g);lsNote(cx-R*1.7,y-R*.4+Math.sin(n/300)*4);lsNote(cx+R*1.7,y-R*.8+Math.sin(n/260)*4)}},
  {ty:H*.62,face:'calm',d:(g,n,y)=>{const L=two(g,'You don’t have',w.need2);SX.font=`600 ${fs}px Caveat,cursive`;const tw=Math.max(...L.map(l=>SX.measureText(l).width))+fs*1.6,th=L.length*fs*1.12+fs*.7,ny=y-R*3,a0=lsEo(g/.45),s=.9+.1*a0;
    SX.save();SX.globalAlpha*=a0;SX.translate(cx,ny+(1-a0)*fs*.5);SX.scale(s,s);SX.fillStyle='#f6edd6';SX.shadowColor='rgba(0,0,0,.45)';SX.shadowBlur=14;SX.beginPath();SX.moveTo(-tw/2,-th/2);SX.lineTo(tw/2,-th/2);SX.lineTo(tw/2-fs*.5,0);SX.lineTo(tw/2,th/2);SX.lineTo(-tw/2,th/2);SX.lineTo(-tw/2+fs*.5,0);SX.closePath();SX.fill();SX.shadowBlur=0;
    SX.fillStyle='#3a2f1a';SX.textAlign='center';L.forEach((l,i)=>{const la=lsEo((g-(i?.85:.12))/.5);if(la<=0)return;SX.save();SX.globalAlpha*=la;SX.fillText(l,0,-th/2+fs*.3+fs*1.12*(i+.85)+(1-la)*fs*.3);SX.restore()});SX.restore();lsSat(cx+tw/2+R*.9,ny-th/2-R*.6,R*.3)}},
  {ty:H*.66,face:'glow',d:(g,n,y)=>{const jh=R*4.4,jx=cx-jw/2,jy=y-R*1.8-jh;lsLine();SX.fillStyle='rgba(180,200,230,.06)';SX.beginPath();lsRR(jx,jy,jw,jh,R*.8);SX.fill();SX.stroke();SX.beginPath();lsRR(jx+jw*.12,jy-R*.55,jw*.76,R*.55,6);SX.stroke();
    for(let i=0;i<22;i++){SX.fillStyle=`rgba(255,215,110,${.5+.5*Math.sin(n/400+i)})`;SX.fillRect(jx+R*.5+((i*97)%100)/100*(jw-R),jy+jh-R*.35-((i*53)%100)/100*R*.8,3,3)}
    lsPaper(cx,jy+jh*.4,two(g,'I’m glowing','extra bright for you.'),Math.round(fs*.85),g)}},
  {ty:H*.68,face:'hug',d:(g,n,y)=>{const hy=y-R*3.3,s=Math.min(W,520)/520*R*3;SX.save();SX.translate(cx,hy);lsLine();SX.setLineDash([2,7]);SX.strokeStyle='rgba(255,224,170,.7)';SX.beginPath();SX.moveTo(0,s*.9);SX.bezierCurveTo(-s*1.6,-s*.1,-s*.8,-s*1.2,0,-s*.5);SX.bezierCurveTo(s*.8,-s*1.2,s*1.6,-s*.1,0,s*.9);SX.stroke();SX.setLineDash([]);
    SX.fillStyle='#ffe3a8';SX.font=`${Math.round(R*.5)}px sans-serif`;[[-1.5,-.7],[1.5,-.7],[0,1],[-.8,-1.1],[.8,-1.1],[-1.2,.3],[1.2,.3]].forEach(([a,b],i)=>{SX.globalAlpha*=.6+.4*Math.sin(n/350+i);SX.fillText('+',a*s,b*s)});SX.restore();
    lsPaper(cx,hy,two(g,'A big, soft hug,','from the stars.'),Math.round(fs*.9),g)}},
  {ty:H*.8,face:'joy',end:1,d:(g,n,y)=>{lsMoon(W*.8,H*.12,R*.8);lsSat(W*.2,H*.12,R*.28);const f1=Math.round(fs*1.15),ty=H*.3,tx=['You’re so easy','to love,',w.or];const NC=tx.join('').length;let kk=0; /* every letter fades in on its own eighth-note step */
    SX.font=`600 ${f1}px Caveat,cursive`;SX.textAlign='left';SX.fillStyle='#fff';tx.forEach((l,i)=>{const x0=cx-SX.measureText(l).width/2;for(let q=0;q<l.length;q++){const a=lsEo((g-(.26+Math.floor(kk*14/NC)*.25))/.35);kk++;if(a<=0)continue;SX.save();SX.globalAlpha*=a;SX.fillText(l[q],x0+SX.measureText(l.slice(0,q)).width,ty+f1*1.1*i+(1-a)*f1*.2);SX.restore()}});SX.textAlign='center';
    if(g>=4){SX.save();SX.globalAlpha*=lsEo((g-4)/.7);SX.fillStyle='#f6c85f';SX.fillText('I love you so much.',cx,ty+f1*3.8+(1-lsEo((g-4)/.7))*f1*.3);SX.restore(); /* lands on the bright peak of the song */
     if(g<5){SX.strokeStyle=`rgba(255,226,150,${1-(g-4)})`;SX.lineWidth=3;SX.beginPath();SX.arc(cx,y,R*(1+(g-4)*5),0,7);SX.stroke()}}
    lsLine();SX.setLineDash([6,9]);SX.beginPath();SX.moveTo(cx-R*5,y+R*1.4);SX.lineTo(cx+R*5,y+R*1.4);SX.stroke();SX.setLineDash([]);lsRocket(cx-R*3.4,y+R*.1-pu*6,R*.38,n);lsUfo(cx+R*3.4,y-R*.2-pu*5,R*.5,n);
    if(g>=4)for(let j=0;j<6;j++){const life=((n/2200)+j/6)%1,ga=SX.globalAlpha;SX.globalAlpha=ga*(1-life)*.9;lsHeart(cx+(j-2.5)*R*.5+Math.sin(n/500+j)*8,y+R*.3-life*R*2.6,R*.16);SX.globalAlpha=ga}}}];
 sRaf=requestAnimationFrame(function f(now){if(now-lf<33){sRaf=requestAnimationFrame(f);return}lf=now; /* 30 fps, locked to the song's own clock */
  if(ok&&!au.currentTime&&now-t0>2500)ok=0; /* if the song cannot play, fall back to the wall clock */
  T=au.ended?99:ok?au.currentTime:(now-t0)/1000;if(T>=30.2)return endScene();
  let k=0;while(k<S.length-1&&T>=STT[k+1])k++;if(k!==cur){prev=cur;cur=k}
  const g=T-STT[cur],e=lsEo(g/.45),cl=Math.max(0,T-OUT),ca=lsEo(cl),cz=lsEo(cl/3.4),bp=T>=B0?((T-B0)/.5)%1:0;
  pu=T>.09?Math.exp(-bp*6)*(1-cz):0; /* a soft pulse on every beat */
  en=(LS_ENV[Math.min(LS_ENV.length-1,Math.max(0,Math.round(T*20)))]||0)/99;ROT.fade=.55+.45*en; /* the sky brightens with the loudness */
  ROT.px+=((cur*W*.5)-ROT.px)*.08;bg(now,['#070b11','#13202c']);
  if(prev>=0&&g<.45){SX.save();SX.translate(-e*W*.7,0);SX.globalAlpha=1-e;S[prev].d(9,now,sy);SX.restore()}
  SX.save();SX.translate((1-e)*W*.7,0);SX.globalAlpha=Math.min(1,e*1.3)*(1-ca);S[cur].d(g,now,sy);SX.restore();
  sy+=(S[cur].ty-sy)*.07;gl+=((cur===5?1.8:1)-gl)*.06;const rise=lsEo(cl/3.8)*H*.25;
  while(oi<LS_ON.length&&LS_ON[oi]<=T){if(T-LS_ON[oi]<.3&&T>3.3&&T<OUT&&SP.length<40){const a=Math.random()*6.28,d=R*(1.4+Math.random()*1.4);SP.push({x:cx+Math.cos(a)*d,y:sy+Math.sin(a)*d*.8,l:1})}oi++} /* a sparkle for every note of the arpeggio */
  SP.forEach(p=>{p.l-=.06;if(p.l>0){const s=3+4*p.l;SX.strokeStyle=`rgba(255,233,168,${p.l})`;SX.lineWidth=1.6;SX.beginPath();SX.moveTo(p.x-s,p.y);SX.lineTo(p.x+s,p.y);SX.moveTo(p.x,p.y-s);SX.lineTo(p.x,p.y+s);SX.stroke()}});while(SP.length&&SP[0].l<=0)SP.shift();
  SX.globalAlpha=1;lsStar(cx,sy-rise,R*(1+.07*pu),S[cur].face,now,gl*(1+.5*en+.3*pu)*(1-.8*cz),lsEb((T-.09)/.7)*(1-.92*cz));
  if(T>29.2){SX.fillStyle=`rgba(7,11,17,${lsEo((T-29.2)/.9)})`;SX.fillRect(0,0,W,H)}
  sRaf=requestAnimationFrame(f)})}
