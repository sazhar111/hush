/* Relax tab: bubbles, wood carving, drawing, nature videos */
const cv=$('#cv'),c1=cv.getContext('2d'),cv2=$('#cv2'),c2=cv2.getContext('2d'),vid=$('#vid'),Wd=680,Hd=440;
const BS=new Image(),BGI=new Image();BS.src='img/bubble-sprites.png';BGI.src='img/bubble-bg.jpg'; /* BS: 3 soap-bubble sprites, also used by the river */
let mode='',rraf,brush='#111111',size=6;
const pos=e=>{const r=cv2.getBoundingClientRect();return[(e.clientX-r.left)*Wd/r.width,(e.clientY-r.top)*Hd/r.height]},
 tool=(l,f)=>{const b=document.createElement('button');b.className='link';b.textContent=l;b.onclick=f;$('#tools').append(b)};
$$('#rx button').forEach(b=>b.onclick=()=>setMode(b.dataset.r));
function setMode(m){mode=m;cancelAnimationFrame(rraf);vid.pause();$$('#rx button').forEach(b=>b.classList.toggle('on',b.dataset.r===m));
 const n=m==='nat',sl=m==='slp';$('#rbox').classList.toggle('nat',n);$('#rbox').hidden=sl;$('#slp').hidden=!sl;natureOn=n;sync();cv.style.display=cv2.style.display=n?'none':'block';vid.style.display=n?'block':'none';
 cv2.onpointerdown=cv2.onpointermove=cv2.onpointerup=null;c1.clearRect(0,0,Wd,Hd);c2.clearRect(0,0,Wd,Hd);$('#tools').innerHTML='';$('#tools').onclick=null;$('#rmsg').textContent='';
 ({bub:bubbles,carve:carve,draw:draw,nat:nature,slp:sleepOpen})[m]();if(n)$('#rbox').scrollIntoView({behavior:'smooth'})} /* Nature: bring the whole player into view */

function bubbles(){const B=[],pt=[],rg=[];$('#rmsg').textContent='Tap or drag across the bubbles to pop them.';
 const kill=(x,y)=>B.forEach(b=>{if(!b.dead&&Math.hypot(b.x-x,b.y-y)<b.r){b.dead=1;pop();rg.push({x:b.x,y:b.y,r:b.r,l:1});
  for(let i=0;i<10;i++){const a=i*.628;pt.push({x:b.x+Math.cos(a)*b.r*.8,y:b.y+Math.sin(a)*b.r*.8,vx:Math.cos(a)*2.5,vy:Math.sin(a)*2.5+.5,l:1})}}});
 cv2.onpointerdown=e=>kill(...pos(e));cv2.onpointermove=e=>{if(e.buttons)kill(...pos(e))};
 (function f(){if(B.length<22&&Math.random()<.04)B.push({x:Math.random()*Wd,y:Hd+80,r:26+Math.random()*44,v:.35+Math.random()*.6,p:Math.random()*6,k:Math.random()*3|0});
  if(BGI.complete&&BGI.naturalWidth)c1.drawImage(BGI,0,0,Wd,Hd);else{c1.fillStyle='#2f5a35';c1.fillRect(0,0,Wd,Hd)}
  B.forEach(b=>{b.y-=b.v;b.x+=Math.sin(b.y/50+b.p)*.4;c1.drawImage(BS,b.k*256,0,256,256,b.x-b.r,b.y-b.r,b.r*2,b.r*2)});
  for(let i=B.length-1;i>=0;i--)if(B[i].dead||B[i].y<-100)B.splice(i,1);
  rg.forEach(g=>{g.l-=.08;c1.strokeStyle=`rgba(255,255,255,${Math.max(0,g.l)*.8})`;c1.lineWidth=2;c1.beginPath();c1.arc(g.x,g.y,g.r*(1+(1-g.l)*.6),0,7);c1.stroke()});while(rg.length&&rg[0].l<=0)rg.shift();
  pt.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.l-=.06;c1.fillStyle=`rgba(255,255,255,${Math.max(0,p.l)})`;c1.fillRect(p.x,p.y,2,2)});while(pt.length&&pt[0].l<=0)pt.shift();
  rraf=requestAnimationFrame(f)})()}

function grain(c,col){c.strokeStyle=col;c.lineWidth=1;for(let y=0;y<Hd;y+=5){c.beginPath();for(let x=0;x<=Wd;x+=20)c.lineTo(x,y+Math.sin(x/70+y/9)*3);c.stroke()}}
const SHP={Leaf:c=>{c.moveTo(340,70);c.bezierCurveTo(520,120,520,320,340,380);c.bezierCurveTo(160,320,160,120,340,70)},
 Moon:c=>{c.moveTo(390,60);c.bezierCurveTo(190,70,190,370,390,380);c.bezierCurveTo(290,300,290,140,390,60)},
 Star:c=>{for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?65:160;c.lineTo(340+r*Math.cos(a),225+r*Math.sin(a))}c.closePath()},
 Heart:c=>{c.moveTo(340,380);c.bezierCurveTo(100,240,190,60,340,160);c.bezierCurveTo(490,60,580,240,340,380)},
 Flower:c=>{for(let k=0;k<8;k++){const a=k*Math.PI/4;c.moveTo(340,220);c.ellipse(340+Math.cos(a)*75,220+Math.sin(a)*75,70,26,a,0,7)}c.moveTo(380,220);c.arc(340,220,40,0,7)},
 Fish:c=>{c.ellipse(310,220,140,75,0,0,7);c.moveTo(440,220);c.lineTo(560,140);c.lineTo(560,300);c.closePath()},
 Tree:c=>{c.rect(320,290,40,100);c.moveTo(410,170);c.arc(340,170,70,0,7);c.moveTo(345,240);c.arc(280,240,65,0,7);c.moveTo(465,240);c.arc(400,240,65,0,7)}};
let shape='Leaf';
function carve(name){if(typeof name==='string')shape=name;$('#tools').innerHTML='';$('#rmsg').textContent='Scrape the dark wood away to reveal the '+shape.toLowerCase()+' underneath.';
 c1.fillStyle='#d9bf94';c1.fillRect(0,0,Wd,Hd);grain(c1,'#c2a577');c1.beginPath();SHP[shape](c1);c1.fillStyle='#c4965a';c1.fill();c1.strokeStyle='#7a5530';c1.lineWidth=3;c1.setLineDash([8,6]);c1.stroke();c1.setLineDash([]);
 c2.globalCompositeOperation='source-over';c2.fillStyle='#4a3220';c2.fillRect(0,0,Wd,Hd);grain(c2,'#3b281a');
 Object.keys(SHP).forEach(n=>tool(n,()=>carve(n)));tool('Start over',()=>carve());
 let last;const dig=(a,b)=>{c2.globalCompositeOperation='destination-out';c2.lineWidth=26;c2.lineCap='round';c2.beginPath();c2.moveTo(...a);c2.lineTo(...b);c2.stroke();c2.globalCompositeOperation='source-over';const v=Math.hypot(b[0]-a[0],b[1]-a[1]);if(v>3)scrape(v)};
 cv2.onpointerdown=e=>{last=pos(e);cv2.setPointerCapture(e.pointerId);dig(last,last)};cv2.onpointermove=e=>{if(!last)return;const p=pos(e);dig(last,p);last=p};cv2.onpointerup=()=>last=0}

let bgc='#ffffff',fillMode=false;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function fill(x,y){x|=0;y|=0;const t=document.createElement('canvas');t.width=Wd;t.height=Hd;const tc=t.getContext('2d');tc.drawImage(cv,0,0);tc.drawImage(cv2,0,0); /* outlines on the top layer act as walls */
 const s=tc.getImageData(0,0,Wd,Hd).data,o=c1.getImageData(0,0,Wd,Hd),d=o.data,[r,g,b]=hex(brush),i0=(y*Wd+x)*4,sr=s[i0],sg=s[i0+1],sb=s[i0+2],seen=new Uint8Array(Wd*Hd),st=[x+y*Wd];
 while(st.length){const p=st.pop();if(seen[p])continue;seen[p]=1;const i=p*4;if(Math.abs(s[i]-sr)+Math.abs(s[i+1]-sg)+Math.abs(s[i+2]-sb)>60)continue;d[i]=r;d[i+1]=g;d[i+2]=b;d[i+3]=255;
  const px=p%Wd;if(px>0)st.push(p-1);if(px<Wd-1)st.push(p+1);if(p>=Wd)st.push(p-Wd);if(p<Wd*(Hd-1))st.push(p+Wd)}
 c1.putImageData(o,0,0)}
function draw(keep){const COLS=['#111111','#ffffff','#c8b27d','#78a9a3','#9a8fc4','#6f93bd','#bd7a72','#d98b3a','#8fbf7f','#e58fb0'];
 $('#rmsg').textContent='Pick Pen or Fill, then a colour. Fill colours a closed area, so try it on the mandala.';
 if(!keep){c1.fillStyle=bgc;c1.fillRect(0,0,Wd,Hd);c2.clearRect(0,0,Wd,Hd)}
 $('#tools').innerHTML=COLS.map(c=>`<button class="sw" data-c="${c}" style="background:${c}" aria-label="Colour ${c}"></button>`).join('')+'<input type="range" id="sz" min="2" max="30" value="'+size+'" aria-label="Brush size">';
 $('#tools').onclick=e=>{if(e.target.dataset.c)brush=e.target.dataset.c};$('#sz').oninput=e=>size=+e.target.value;
 tool('Pen',()=>fillMode=false);tool('Fill',()=>fillMode=true);tool('Eraser',()=>{fillMode=false;brush=bgc});
 tool('Whiteboard',()=>{bgc='#ffffff';brush='#111111';draw()});tool('Dark board',()=>{bgc='#0b1016';brush='#111111';draw()});
 tool('Mandala',()=>{c2.strokeStyle=bgc==='#ffffff'?'#444':'#8794a1';c2.lineWidth=2;[40,90,140,190].forEach(r=>{c2.beginPath();c2.arc(340,220,r,0,7);c2.stroke();for(let k=0;k<12;k++){const a=k*Math.PI/6;c2.beginPath();c2.arc(340+Math.cos(a)*r*.75,220+Math.sin(a)*r*.75,r*.25,0,7);c2.stroke()}})});
 tool('Clear',()=>draw());tool('Save image',()=>{const t=document.createElement('canvas');t.width=Wd;t.height=Hd;const x=t.getContext('2d');x.drawImage(cv,0,0);x.drawImage(cv2,0,0);const u=t.toDataURL('image/png');if(window.HushApp&&HushApp.saveImage)HushApp.saveImage(u);else{const a=document.createElement('a');a.href=u;a.download='hush-drawing.png';a.click()}});
 let last;const stroke=(a,b)=>{c1.strokeStyle=brush;c1.lineWidth=size;c1.lineCap='round';c1.beginPath();c1.moveTo(...a);c1.lineTo(...b);c1.stroke()};
 cv2.onpointerdown=e=>{const p=pos(e);if(fillMode){fill(p[0],p[1]);return}last=p;cv2.setPointerCapture(e.pointerId);stroke(p,p)};cv2.onpointermove=e=>{if(!last)return;const p=pos(e);stroke(last,p);last=p};cv2.onpointerup=()=>last=0}

/* Nature: the seven videos in video/ play in a fresh random order every time you open this section, and the next one starts when one ends */
const NV=[1,2,3,4,5,6,7].map(n=>'video/nature-'+n+'.mp4');let nq=[],nerr=0;
function nextNature(){if(!nq.length){nq=NV.slice();for(let i=nq.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[nq[i],nq[j]]=[nq[j],nq[i]]}if(nq[0]===vid.getAttribute('src'))nq.push(nq.shift())}vid.src=nq.shift();vid.play().catch(()=>{})}
function nature(){nq=[];nerr=0;$('#rmsg').textContent='';vid.onended=nextNature;vid.onplaying=()=>{nerr=0};
 vid.onerror=()=>{if(++nerr<NV.length)setTimeout(()=>{if(mode==='nat')nextNature()},300);else $('#rmsg').textContent='The videos could not be loaded. Check that video/nature-1.mp4 to nature-7.mp4 are in the web folder.'};nextNature()}
