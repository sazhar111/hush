/* Thought garden: every released thought plants a seed, and the plants grow a little each day for a week. Each mood grows its own kind of plant. */
const GX=$('#gcv').getContext('2d'),GW=680,GH=440,GCAP=38,
 GSPECIES={Focus:'Tree',Calm:'Fern',Happy:'Sunflower',Anxious:'Lavender',Sad:'Bluebell',Angry:'Poppy',Tired:'Mushroom'},
 GCOL={Focus:['#5b3f27','#4f9a5a','#f4b6c8'],Calm:['#5fae83','#3f8f6d','#9fd6b8'],Happy:['#6fb35a','#f6c85f','#7a4b1a'],Anxious:['#6e9f63','#a58de0','#d2c3ff'],Sad:['#6a9a7c','#6f9fd8','#bcd5f5'],Angry:['#6a9a55','#e0584f','#2b1d1d'],Tired:['#e0cdb0','#c98f7b','#f3e3cf']},
 gLerp=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),x=p(a),y=p(b);return'rgb('+x.map((v,i)=>Math.round(v+(y[i]-v)*t)).join(',')+')'},
 gHash=n=>(Math.floor(n)%2147483647*48271)%2147483647,
 gGrow=e=>e.m==='Focus'?1:Math.min(1,.14+.86*Math.max(0,(Date.now()-e.ts)/864e5)/7); /* 14% when planted, fully grown after 7 days */
let GP=[],GBG,gDay=1,gRaf=0,gSel=null,gLast=0,GFF=Array.from({length:14},(_,i)=>({ph:i*1.7}));
function plantSeed(e){sv('hush_garden',[...ld('hush_garden',[]),{id:e.id,m:e.m,ts:e.ts}].slice(-300))}
function gardenList(){let g=ld('hush_garden',null);
 if(g===null||!ld('hush_garden_init',0)){g=g||[];const have=new Set(g.map(x=>x.id));diary.forEach(e=>{if(!have.has(e.id))g.push({id:e.id,m:e.m,ts:e.ts})});sv('hush_garden',g.slice(-300));sv('hush_garden_init',1)} /* first run: diary entries become plants */
 return g.slice().sort((a,b)=>a.ts-b.ts)}
const GSLOTS=(()=>{const S=[];[[.6,.7,10],[.7,.85,9],[.8,1,10],[.9,1.18,9]].forEach(([fy,s,n],r)=>{for(let i=0;i<n;i++){const k=S.length;S.push({x:(i+.5+(r%2?.5:0)*0)/n*GW+((k*37)%100/100-.5)*16,y:fy*GH+((k*53)%100/100-.5)*10,s})}});return S})();
function gardenLayout(){const list=gardenList(),vis=list.slice(-GCAP),used=new Array(GCAP).fill(0);GP=[];
 vis.forEach(e=>{let i=gHash(e.id)%GCAP;while(used[i])i=(i+1)%GCAP;used[i]=1;const sl=GSLOTS[i];GP.push({e,x:sl.x,y:sl.y,s:sl.s,g:gGrow(e),sd:i*1.3})});
 GP.sort((a,b)=>a.y-b.y);return{n:list.length,hidden:list.length-vis.length}}
function gardenBuild(){const h=new Date().getHours()+new Date().getMinutes()/60;gDay=Math.max(0,Math.min(1,Math.sin((h-6)/12*Math.PI)*1.6)); /* daylight follows your clock */
 const c=(GBG=document.createElement('canvas')).getContext('2d');GBG.width=GW;GBG.height=GH;
 let g=c.createLinearGradient(0,0,0,GH*.5);g.addColorStop(0,gLerp('#0b1530','#8fc3e0',gDay));g.addColorStop(1,gLerp('#1c3a4a','#dcefd5',gDay));c.fillStyle=g;c.fillRect(0,0,GW,GH);
 if(gDay>.4){g=c.createRadialGradient(GW*.82,GH*.16,0,GW*.82,GH*.16,70);g.addColorStop(0,'rgba(255,240,190,.95)');g.addColorStop(.25,'rgba(255,230,160,.5)');g.addColorStop(1,'rgba(255,230,160,0)');c.fillStyle=g;c.fillRect(0,0,GW,GH*.5)}
 else{c.save();c.beginPath();c.arc(GW*.82,GH*.16,20,0,7);c.clip();c.beginPath();c.rect(0,0,GW,GH);c.arc(GW*.82+9,GH*.16-4,17,0,7);c.fillStyle='#f0e6b8';c.fill('evenodd');c.restore();for(let i=0;i<50;i++){c.fillStyle='rgba(255,255,255,'+(.2+.5*((i*37)%10)/10)+')';c.fillRect((i*131)%GW,(i*71)%(GH*.42),1.5,1.5)}}
 [[.40,'#1d4430','#2c5a3e',.012],[.46,'#173626','#245238',.02]].forEach(([y0,a,b,f],k)=>{c.fillStyle=gLerp(a,b,gDay);c.beginPath();c.moveTo(0,GH*.55);for(let x=0;x<=GW;x+=10)c.lineTo(x,GH*y0+Math.sin(x*f*3+k*2)*14+Math.sin(x*f*8+k)*5);c.lineTo(GW,GH*.55);c.fill()});
 g=c.createLinearGradient(0,GH*.45,0,GH);g.addColorStop(0,gLerp('#24502f','#5a9a50',gDay));g.addColorStop(1,gLerp('#112c1c','#2f6a3a',gDay));c.fillStyle=g;c.fillRect(0,GH*.45,GW,GH*.55);
 c.lineWidth=1.2;for(let i=0;i<340;i++){const x=(i*97)%GW,y=GH*.47+((i*57)%100)/100*GH*.52,h2=3+(i%5)*1.6;c.strokeStyle=gLerp('#1d4a2a','#7cb866',((i*13)%10)/10*.7+gDay*.3);c.beginPath();c.moveTo(x,y);c.lineTo(x+((i%3)-1)*2,y-h2);c.stroke()}}
function gPlant(c,k,x,y,s,g,t,sd,e){if(k==='Focus')return gMini(c,e,x,y,s,t);const col=GCOL[k],sw=Math.sin(t*1.1+sd)*3*s;c.save();c.translate(x,y);c.lineCap=c.lineJoin='round';
 c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(0,1*s,13*s,4*s,0,0,7);c.fill();c.fillStyle='#2b1f14';c.beginPath();c.ellipse(0,0,11*s,3.5*s,0,0,7);c.fill();
 if(g<.3){const q=Math.max(.25,g/.3),h=16*s*q;c.strokeStyle=col[0];c.lineWidth=2*s;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(sw*.2,-h*.5,sw*.4,-h);c.stroke();
  c.fillStyle=col[0];[-1,1].forEach(d=>{c.beginPath();c.ellipse(d*4.5*s*q+sw*.4,-h,4.5*s*q,2.4*s*q,d*.5,0,7);c.fill()})}
 else{const q=(g-.3)/.7,h=(26+62*q)*s,bd=sw*(.5+q),P=u=>[2*(1-u)*u*bd*.4+u*u*bd,-(2*(1-u)*u*h*.55+u*u*h)],lf=(u,d,len,cl)=>{const[px,py]=P(u);c.fillStyle=cl;c.beginPath();c.ellipse(px+d*len*.55,py-len*.15,len*.6,len*.22,d*-.6,0,7);c.fill()};
  c.strokeStyle=col[0];c.lineWidth=(k==='Tired'?0:2.2)*s;
  if(k!=='Tired'&&k!=='Sad'){c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(bd*.4,-h*.55,bd,-h);c.stroke()}
  if(k==='Calm'){const n=Math.floor(5+7*q);for(let i=1;i<=n;i++){const u=i/(n+1),l=(1-u*.55)*15*s*(.6+.4*q);lf(u,-1,l,i%2?col[0]:col[1]);lf(u,1,l,i%2?col[1]:col[0])}}
  else if(k==='Happy'){lf(.35,-1,12*s*q,col[0]);lf(.5,1,12*s*q,col[0]);const[tx,ty]=P(1),r=(5+9*q)*s;for(let i=0;i<12;i++){const a=i*Math.PI/6+t*.1;c.fillStyle=col[1];c.beginPath();c.ellipse(tx+Math.cos(a)*r*1.15,ty+Math.sin(a)*r*1.15,r*.55,r*.22,a,0,7);c.fill()}c.fillStyle=col[2];c.beginPath();c.arc(tx,ty,r*.8,0,7);c.fill()}
  else if(k==='Anxious'){lf(.3,-1,9*s*q,col[0]);const n=Math.floor(6+8*q);for(let i=0;i<n;i++){const u=.5+.5*i/n,[px,py]=P(u),tr=Math.sin(t*9+sd+i)*.9*s;c.fillStyle=i%2?col[1]:col[2];c.beginPath();c.ellipse(px+(i%2?3:-3)*s+tr,py,2.4*s,3.6*s,0,0,7);c.fill()}}
  else if(k==='Sad'){c.strokeStyle=col[0];c.lineWidth=2.2*s;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(bd*.2,-h*1.05,bd+11*s*q,-h*.8);c.stroke();lf(.3,-1,11*s*q,col[0]);
   for(let i=0;i<3;i++){const u=.55+.2*i,px=2*(1-u)*u*bd*.2+u*u*(bd+11*s*q)+0,py=-(2*(1-u)*u*h*1.05+u*u*h*.8),w=(3+2*q)*s;c.fillStyle=col[1];c.beginPath();c.moveTo(px-w*.6,py);c.quadraticCurveTo(px-w*1.1,py+w*2,px-w*1.3,py+w*2.4);c.lineTo(px+w*1.3,py+w*2.4);c.quadraticCurveTo(px+w*1.1,py+w*2,px+w*.6,py);c.fill();c.fillStyle=col[2];c.fillRect(px-w*1.3,py+w*2.1,w*2.6,w*.4)}}
  else if(k==='Angry'){lf(.3,-1,12*s*q,col[0]);lf(.5,1,12*s*q,col[0]);const[tx,ty]=P(1),r=(5+8*q)*s;for(let i=0;i<4;i++){const a=i*Math.PI/2+.4+Math.sin(t+sd)*.05;c.fillStyle=col[1];c.beginPath();c.ellipse(tx+Math.cos(a)*r*.6,ty+Math.sin(a)*r*.6,r*.75,r*.6,a,0,7);c.fill()}c.fillStyle=col[2];c.beginPath();c.arc(tx,ty,r*.32,0,7);c.fill()}
  else{const night=1-gDay;[[0,1],[-9,.6],[8,.5]].forEach(([dx,sc2],i)=>{if(i>0&&q<.4)return;const mh=h*.42*sc2,mw=(7+7*q)*s*sc2;if(night>.3){const gl=c.createRadialGradient(dx*s,-mh,0,dx*s,-mh,mw*2.2);gl.addColorStop(0,'rgba(255,200,170,'+(.3*night)+')');gl.addColorStop(1,'rgba(255,200,170,0)');c.fillStyle=gl;c.fillRect(dx*s-mw*2.5,-mh-mw*2.5,mw*5,mw*5)}
   c.fillStyle=col[0];c.beginPath();c.ellipse(dx*s,-mh*.5,mw*.34,mh*.5,0,0,7);c.fill();c.fillStyle=col[1];c.beginPath();c.ellipse(dx*s,-mh,mw,mw*.72,0,Math.PI,0);c.fill();c.beginPath();c.ellipse(dx*s,-mh,mw,mw*.16,0,0,Math.PI);c.fill();c.fillStyle=col[2];[[-.4,-.45],[.3,-.5],[0,-.25]].forEach(([a,b])=>{c.beginPath();c.arc(dx*s+a*mw,-mh+b*mw*.7,mw*.13,0,7);c.fill()})})}}
 c.restore()}
/* a tree from a Focus session: fully grown, or withered if you gave up */
function gMini(c,e,x,y,s,t){const w=e.ok?0:1,sw=Math.sin(t*.9+x)*1.5*s;c.save();c.translate(x,y);c.lineCap='round';
 c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(0,1*s,15*s,4.5*s,0,0,7);c.fill();
 c.strokeStyle=w?'#7a6048':'#5b3f27';c.lineWidth=4*s;c.beginPath();c.moveTo(0,0);c.lineTo(0,-34*s);c.stroke();
 if(e.tree==='pine'){for(let i=0;i<4;i++){const wd=(15-i*3.2)*s,y0=-14*s-i*13*s;c.fillStyle=w?'#7a6a45':(i%2?'#2f7a4b':'#3a8a55');c.beginPath();c.moveTo(-wd+sw*i*.3,y0+11*s);c.lineTo(wd+sw*i*.3,y0+11*s);c.lineTo(sw*i*.4,y0-9*s);c.closePath();c.fill()}}
 else if(w){c.lineWidth=2.4*s;[-1,1].forEach(d=>{c.beginPath();c.moveTo(0,-26*s);c.lineTo(d*13*s,-44*s);c.stroke();c.beginPath();c.moveTo(d*7*s,-34*s);c.lineTo(d*14*s,-33*s);c.stroke()});c.fillStyle='#8a6a3a';for(let i=0;i<7;i++){c.beginPath();c.ellipse((i-3)*5*s,1.5*s,2.6*s,1.2*s,i,0,7);c.fill()}}
 else{const cl=e.tree==='cherry'?['#f4b6c8','#f9d1dd','#e98fac']:['#4f9a5a','#6fb35a','#3f8a52'];[[0,-46,15],[-11,-37,11],[11,-38,11],[0,-33,10]].forEach(([dx,dy,r],i)=>{c.fillStyle=cl[i%3];c.beginPath();c.arc(dx*s+sw,dy*s,r*s,0,7);c.fill()})}
 c.restore()}
function gStage(g){return g<.3?'a seedling':g<.55?'a young sprout':g<1?'still growing':'fully grown'}
function gardenInfo(p){const d=Math.floor((Date.now()-p.e.ts)/864e5),when=d<1?'planted today':d===1?'planted yesterday':'planted '+d+' days ago',t=diary.find(x=>x.id===p.e.id);
 const f=p.e.m==='Focus';$('#gcard').innerHTML=`<article class="e" style="--c:${COL[p.e.m]}"><div><small>${f?(FTREE[p.e.tree]||'Tree')+' (focus), '+when+(p.e.ok?'':', withered'):GSPECIES[p.e.m]+' ('+p.e.m.toLowerCase()+'), '+when+', '+gStage(p.g)}</small><p>${f?(p.e.ok?p.e.mins+' minutes of focus grew this tree.':'This tree withered. You stayed '+p.e.mins+' minutes.'):t?esc(t.t):'The words were not saved, but the plant remains.'}</p></div></article>`}
function gardenSummary(n,hidden){const full=GP.filter(p=>p.g>=1).length,sprout=GP.filter(p=>p.g<.3).length;
 $('#gsum').textContent=n?`${n} plant${n===1?'':'s'}${full?`, ${full} fully grown`:''}${sprout?`, ${sprout} just sprouting`:''}${hidden?`. ${hidden} older plants rest in the meadow.`:'.'} Tap a plant to see its thought.`:'Release a thought and a seed is planted here. Plants grow a little every day for a week.'}
function gFrame(now){const t=now/1000;if(now-gLast<33){gRaf=requestAnimationFrame(gFrame);return}gLast=now;GX.drawImage(GBG,0,0);
 GP.forEach(p=>{gPlant(GX,p.e.m,p.x,p.y,p.s,p.g,t,p.sd,p.e);if(gSel&&gSel.e.id===p.e.id){GX.strokeStyle='rgba(255,233,168,.8)';GX.lineWidth=2;GX.beginPath();GX.ellipse(p.x,p.y+2,17*p.s,6*p.s,0,0,7);GX.stroke()}});
 if(gDay<.5)GFF.forEach(f=>{const x=(Math.sin(t*.3+f.ph*3)*.5+.5)*GW,y=GH*.55+Math.sin(t*.5+f.ph)*30+f.ph*5%60,a=.5+.5*Math.sin(t*2+f.ph),g=GX.createRadialGradient(x,y,0,x,y,9);g.addColorStop(0,'rgba(255,240,150,'+a+')');g.addColorStop(1,'rgba(255,240,150,0)');GX.fillStyle=g;GX.fillRect(x-9,y-9,18,18)});
 if(!GP.length){GX.fillStyle='rgba(240,247,230,.9)';GX.font='600 26px Caveat,cursive';GX.textAlign='center';GX.fillText('Your garden is waiting for its first seed',GW/2,GH*.35)}
 gRaf=requestAnimationFrame(gFrame)}
function gardenOpen(){gardenBuild();const r=gardenLayout();gardenSummary(r.n,r.hidden);gSel=null;$('#gcard').innerHTML='';cancelAnimationFrame(gRaf);gRaf=requestAnimationFrame(gFrame)}
function gardenClose(){cancelAnimationFrame(gRaf)}
$('#gcv').onclick=e=>{const r=$('#gcv').getBoundingClientRect(),x=(e.clientX-r.left)*GW/r.width,y=(e.clientY-r.top)*GH/r.height;let best=null,bd=1e9;
 GP.forEach(p=>{const d=Math.hypot(p.x-x,(p.y-(20+30*p.g)*p.s)-y);if(d<bd&&d<34*p.s){bd=d;best=p}});if(best){gSel=best;gardenInfo(best)}};
$('#gsmp').onclick=()=>{sample();gardenOpen()};
$('#gclr').onclick=()=>{if(confirm('Remove every plant from the garden? Your diary stays.')){sv('hush_garden',[]);sv('hush_garden_init',1);gardenOpen()}};
