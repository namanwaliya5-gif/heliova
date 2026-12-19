'use strict';
(async function init(){
 const $=id=>document.getElementById(id);
 const {bodies,planets,random,project,orbit,tau}=Atlas;
 const {catalogue}=Cosmos;
 const sky=$('sky'),space=$('space'),canvas=$('planet'),layer=$('orbits'),paper=layer.getContext('2d');
 const rail=$('rail'),labels=$('labels'),images={},thumbs=[],pins=[];
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let mode=0,target=3,galaxy=1,turn=0,tilt=.25,zoom=1,goal=1,time=0,days=0,speed=1,skyMode=-1;
 let play=!reduced,showClouds=true,showPaths=true,showNames=true,dirty=true,soft=false,renderer;
 let width,height,dpr,portrait,cx,cy,radius,ease=1,prev=0,toastTimer,pending=0;
 const stars='stars_milky_way.jpg',keys=[...bodies.map(b=>b.map),...GPU.extras,stars];
 function note(t){$('toast').textContent=t;$('toast').className='visible';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').className='',2300)}
 function press(el,v){el.setAttribute('aria-pressed',String(v))}
 function load(k){
  return new Promise((resolve,reject)=>{
    const a=images[k]=new Image();a.onload=resolve;a.onerror=()=>reject(Error('Cannot load '+k));
    a.src=window.HELIOVA_MAPS?.[k]||'maps/'+k;
  });
 }
 await Promise.all(keys.map(load));
 try{renderer=GPU.renderer(canvas,images,bodies)}catch(err){console.warn(err)}
 if(!renderer){
   const replacement=canvas.cloneNode();canvas.replaceWith(replacement);
   renderer=softwareWorlds(replacement,images,bodies);soft=true;
 }
 const display=$('planet');
 const longitude=[0,.6,1,.86,.02,-1,-.38,.37,.7,.15];
 const roll=[0,.04,-.07,.17,.1,.15,-.045,.32,1.35,-.16];
 function globe(id,x,y,r,yaw,pitch,light,hide=false){
   renderer.draw(id,x,y,r,yaw,pitch,roll[id],(time*.00095)%1,light,hide);
 }
 function makeThumb(i){
   const t=document.createElement('canvas');t.width=t.height=108;
   renderer.clear();
   globe(i,54,54,i===7?23:i===0?38:42,longitude[i],i===7?.38:.18,[-.6,.32,.79]);
   t.getContext('2d').drawImage(display,0,0);thumbs.push(t);
 }
 display.width=display.height=108;
 bodies.forEach(b=>makeThumb(b.id));renderer.clear();
 catalogue.forEach((g,i)=>{
    const t=document.createElement('canvas');t.width=t.height=108;
    Cosmos.disk(t.getContext('2d'),i,54,54,53,0,g[7],-.45,.25);thumbs.push(t);
 });
 function paintSky(){
   const g=sky.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
   Cosmos.sky(g,width,height,images[stars],mode>=2);skyMode=mode;
 }
 function resize(){
   width=space.clientWidth;height=space.clientHeight;
   portrait=matchMedia('(max-width:760px) and (orientation:portrait),(max-aspect-ratio:4/5)').matches;
   dpr=Math.min(devicePixelRatio||1,soft?1.3:2,Math.sqrt(3600000/(width*height)));
   for(const c of [sky,layer,display]){c.width=Math.round(width*dpr);c.height=Math.round(height*dpr)}
   paper.setTransform(dpr,0,0,dpr,0,0);paintSky();dirty=true;
 }
 function layout(){
   const available=portrait?Math.max(120,height-document.querySelector('.readout').offsetHeight-148-(height<741?94:108)):height;
   const r=portrait?Math.min(available*.445,width*.374):Math.min(width*.216,height*.318);
   cx=width*(portrait?.5:mode===1?.606:.635);
   cy=portrait?(height<741?96:108)+available*.48:height*(height<550?.44:.46);
   radius=r*zoom*(.73+ease*.27);
 }
 function info(){
   const b=bodies[target],g=catalogue[mode===2?0:galaxy];
   let title,eyebrow,story,stats,jump;
   if(mode===0){
     title=b.name;eyebrow=(planets.includes(target)?'0'+(planets.indexOf(target)+1)+' / 08  ·  ':'')+b.type;story=b.story;
     stats=[['Mean radius',b.radius.toLocaleString('en-US')+' km']];
     if(target===0)stats.push(['Surface temperature','≈ 5,500 °C'],['Light to Earth','8 min 19 s']);
     else stats.push([target===4?'From Earth':'From the Sun',target===4?'384,400 km':(b.au.toFixed(3).replace(/0+$/,'').replace(/\.$/,''))+' AU'],['Orbital period',b.period<1000?b.period.toFixed(2)+' days':(b.period/365.25).toFixed(2)+' years']);
     jump='View orbits';
   }else if(mode===1){
     title='Solar System';eyebrow='Orbit model';story='Follow all eight planets around the Sun. Select a planet to examine its surface or drag to change your viewing angle.';
     stats=[['Time scale','2 days / sec at 1×'],['Orbit spacing','Compressed'],['Planet sizes','Enlarged']];jump='Find our galaxy';
   }else{
     title=g[0];eyebrow=g[1];story=g[2];jump=mode===2?'Visit Andromeda':'Back to Earth';
     stats=[['Type',g[4]],[mode===2?'Our location':'From Earth',mode===2?'Orion Spur':g[3]],[g[0]==='Whirlpool'?'Constellation':'Group',g[5]]];
   }
   $('eyebrow').textContent=eyebrow;$('title').textContent=title;$('title').className=title.length>=8?'long':'';
   $('story').textContent=story;$('facts').innerHTML=stats.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('');
   $('jump').querySelector('span').textContent=jump;
   $('options').hidden=mode===0&&target!==3;
   $('options').textContent=['Clouds','Orbit lines','Labels','Labels'][mode];
   press($('options'),[showClouds,showPaths,showNames,showNames][mode]);
   document.querySelectorAll('[data-mode]').forEach(el=>press(el,Number(el.dataset.mode)===mode));
 }
 function drawRail(){
   rail.classList.toggle('worlds',mode<2);
   rail.replaceChildren();
   const list=mode<2?bodies.map(b=>b.name):catalogue.map(g=>g[0]);
   list.forEach((name,i)=>{
     const bt=document.createElement('button');bt.append(thumbs[i+(mode>=2?10:0)],document.createTextNode(name));
     bt.setAttribute('aria-label',name);
     const on=mode===0?target===i:mode===1?false:(mode===2?0:galaxy)===i;
     press(bt,on);
     bt.onclick=()=>mode<2?visit(0,i):visit(i?3:2,i);rail.append(bt);
     if(on)requestAnimationFrame(()=>{if(bt.isConnected)rail.scrollLeft=bt.offsetLeft-(rail.clientWidth-bt.offsetWidth)/2});
   });
 }
 const currentGalaxy=()=>mode===2?0:galaxy;
 function reset(){
   zoom=goal=1;turn=mode===0?longitude[target]:mode===1?-.41:0;
   tilt=mode>=2?catalogue[currentGalaxy()][7]:mode===1?.78:target===7?.38:.25;
   dirty=true;
 }
 function visit(view,i){
   mode=view;
   if(view===0)target=i??target;
   if(view===3)galaxy=i||1;
   reset();ease=reduced?1:0;
   if(skyMode!==mode)paintSky();
   pins.length=0;labels.replaceChildren();info();drawRail();
   if(!reduced&&document.querySelector('.readout'))document.querySelector('.readout').animate([{opacity:0},{opacity:1}],{duration:380});
 }
 function marker(index,name,x,y,action,beacon=false){
   let el=pins[index];
   if(!el){
     el=document.createElement('button');el.className='marker'+(beacon?' beacon':'');
     el.textContent=name;el.onclick=action;pins[index]=el;labels.append(el);
   }
   el.hidden=x<0||x>width||y<0||y>height;
   el.style.left=x+'px';el.style.top=y+'px';
 }
 let hits=[];
 const asteroids=(()=>{const rng=random(44);return Array.from({length:1050},()=>{
   const a=rng()*tau,d=.487+rng()*.05,s=rng()*.8+.2;
   return [Math.cos(a)*d,Math.sin(a)*d,(rng()-.5)*.025,a,d,s];
 })})();
 function world(){
   const r=radius*(target===7?.52:target===0?.86:1);
   const light=target===3?[-.86,.34,.35]:[-.83,.34,.52];
   globe(target,cx*dpr,cy*dpr,r*dpr,turn,tilt,light,!showClouds);
   if(target===3){
     const mx=cx+r*1.09,my=cy-r*.81,mr=r*.108;
     globe(4,mx*dpr,my*dpr,mr*dpr,.2,.04,light);
     hits.push([mx,my,Math.max(20,mr),4]);
     marker(0,'Moon',mx,my+mr+3,()=>visit(0,4));
   }
 }
 function system(){
   const r=radius*(portrait?1.04:1.32),slant=tilt;
   const map=v=>{const [x,y,z]=project(v,turn,slant);return [cx+x*r,cy+y*r,z]};
   paper.lineWidth=.8;
   if(showPaths){
     paper.strokeStyle='rgba(164,190,225,.34)';
     for(let i=0;i<8;i++){
       paper.beginPath();
       for(let t=0;t<=180;t++){
         const [x,y]=map(orbit(i,0,t*tau/180));if(!t)paper.moveTo(x,y);else paper.lineTo(x,y);
       }
       paper.closePath();paper.stroke();
     }
   }
   paper.fillStyle='#ffe1bd45';for(const p of asteroids){const [x,y,z,a,d,s]=p;const an=a+time*.01*s;const [mx,my]=map([Math.cos(an)*d,Math.sin(an)*d,z]);paper.fillRect(mx,my,1.1*s,1.1*s)}
   const size=[.071,.014,.020,.021,0,.017,.047,.038,.029,.028];
   const positions=[0,...planets].map((id,i)=>{
     const [x,y,z]=i?map(orbit(i-1,days)):[cx,cy,0];
     return {id,x,y,z,ri:Math.max(id?3:10,size[id]*r)};
   });
   const boxes=[];
   for(const {x,y,id,ri} of positions){
     const w=bodies[id].name.length*6+10;
     let py=y+ri+3;
     for(let k=0;k<4&&boxes.some(b=>Math.abs(x-b[0])<(w+b[2])/2&&Math.abs(py-b[1])<19);k++)py+=19;
     boxes.push([x,py,w]);marker(id,bodies[id].name,x,py,()=>visit(0,id));
   }
   positions.sort((a,b)=>a.z-b.z).forEach(({id,x,y,z,ri})=>{
     globe(id,x*dpr,y*dpr,ri*dpr,longitude[id]+time*.022,id===7?.38:.2,[(cx-x)/r,(y-cy)/r,.48-z*.45]);
     hits.push([x,y,Math.max(13,ri),id]);
   });
 }
 function galaxies(){
   const id=currentGalaxy(),g=catalogue[id],r=radius*(portrait?1.02:1.27);
   const a=id===1?-.44:id===3?.25:-.28;
   Cosmos.disk(paper,id,cx,cy,r,turn,tilt,a,portrait?.87:.96);
   function position(xx,yy){
     const [px,py]=project([xx,yy,0],turn,tilt);
     return [cx+r*(px*Math.cos(a)-py*Math.sin(a)),cy+r*(py*Math.cos(a)+px*Math.sin(a))];
   }
   if(id===1||id===3){
     const [x,y]=position(id===1?-.84:.83,id===1?.69:-.4);
     Cosmos.glow(paper,x,y,r*.12,'255,215,173',.68);
     Cosmos.glow(paper,x,y,r*.035,'255,231,189',.9);
   }
   if(showNames){
     const [x,y]=!id?position(.38,.32):[cx,cy];
     marker(0,id?g[1]+' · Core':'Solar System',x,y+12,()=>{if(!id)visit(1);else{goal=zoom>1.45?1:1.9;dirty=true}},true);
   }
 }
 function frame(now){
   requestAnimationFrame(frame);
   const gap=now-prev;
   if(gap<((mode>=2||soft)?52:23)&&!dirty)return;
   const dt=Math.min(.1,gap/1000);prev=now;
   if(!dirty&&(!play||$('manual').open||pointers.size>0)&&Math.abs(goal-zoom)<.0001&&ease===1)return;
   if(play&&!$('manual').open&&!pointers.size){
     time+=dt*speed;
     if(mode===0)turn+=(target===2||target===8?-1:1)*dt*.021*speed;
     else if(mode===1)days+=dt*speed*2;
     else turn+=.018*dt*speed;
   }
   const f=reduced?1:1-Math.exp(-11*dt);zoom+=(goal-zoom)*f;
   ease=Math.min(1,ease+dt*2.3);
   layout();hits=[];renderer.clear();paper.clearRect(0,0,width,height);
   if(mode===0)world();else if(mode===1)system();else galaxies();
   dirty=false;
 }
 function changeZoom(factor,step=false){
   if(step&&factor<1&&goal<=.57&&mode<3){
     if(performance.now()>pending){visit(mode+1);pending=performance.now()+550}
     return;
   }
   goal=clamp(goal*factor,.56,mode<2?3.8:2.65);dirty=true;
 }
 const pointers=new Map();let distance=0,start;
 const gap=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)};
 space.onpointerdown=e=>{
   if(e.target.closest('button'))return;
   space.setPointerCapture(e.pointerId);
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   start=pointers.size===1?[e.clientX,e.clientY]:null;
   if(pointers.size===2)distance=gap();
 };
 space.onpointermove=e=>{
   const p=pointers.get(e.pointerId);if(!p)return;
   const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
   if(pointers.size===2){const d=gap();if(distance>0)changeZoom(d/distance);distance=d}
   else{
     turn+=dx*(mode===0?-1:1)*.006;
     tilt=clamp(tilt+dy*.005,-1.53,1.53);
     if(start&&Math.hypot(p.x-start[0],p.y-start[1])>5)start=null;
   }
   dirty=true;
 };
 space.onpointerup=e=>{
   if(!pointers.delete(e.pointerId))return;
   if(start){
     const hit=hits.slice().reverse().find(([x,y,r])=>Math.hypot(e.clientX-x,e.clientY-y)<r);
     if(hit)visit(0,hit[3]);
   }
   start=null;
 };
 space.onlostpointercapture=space.onpointercancel=e=>{pointers.delete(e.pointerId);start=null};
 space.addEventListener('wheel',e=>{e.preventDefault();if(performance.now()>pending)changeZoom(Math.exp(-clamp(e.deltaY,-180,180)*.0018),true)},{passive:false});
 $('zoomIn').onclick=()=>changeZoom(1.31,true);$('zoomOut').onclick=()=>changeZoom(1/1.31,true);
 $('recenter').onclick=reset;$('home').onclick=()=>visit(0,3);
 $('jump').onclick=()=>mode===3?visit(0,3):visit(mode+1);
 document.querySelectorAll('[data-mode]').forEach(bt=>bt.onclick=()=>visit(+bt.dataset.mode));
 $('options').onclick=()=>{
   if(!mode)showClouds=!showClouds;else if(mode===1)showPaths=!showPaths;else showNames=!showNames;
   labels.replaceChildren();pins.length=0;info();dirty=true;
 };
 function motion(){
   $('motion').querySelector('use').setAttribute('href',play?'#pause':'#play');
   $('motion').title=play?'Pause motion':'Play motion';$('motion').setAttribute('aria-label',$('motion').title);
 }
 $('motion').onclick=()=>{play=!play;motion();dirty=true};
 $('speed').onclick=()=>{speed=({1:4,4:16,16:.25,.25:1})[speed];$('speed').textContent=speed+'×';dirty=true};
 $('guide').onclick=()=>$('manual').showModal();$('close').onclick=()=>$('manual').close();
 $('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{note('Fullscreen is unavailable in this browser.')}};
 if(!document.fullscreenEnabled)$('fullscreen').hidden=true;
 let ac,gain;
 $('audio').onclick=async()=>{
   try{
     if(!ac){
       ac=new AudioContext();gain=ac.createGain();gain.gain.value=0;gain.connect(ac.destination);
       for(const hz of [82.41,123.47,164.86,246.94,329.63]){
         const wave=ac.createOscillator(),v=ac.createGain(),pulse=ac.createOscillator(),depth=ac.createGain();
         wave.frequency.value=hz;v.gain.value=.09;depth.gain.value=.07;pulse.frequency.value=hz/3600;
         pulse.connect(depth).connect(v.gain);wave.connect(v).connect(gain);pulse.start();wave.start();
       }
     }
     await ac.resume();
     const active=$('audio').getAttribute('aria-pressed')!=='true';press($('audio'),active);
     gain.gain.setTargetAtTime(active?.19:0,ac.currentTime,.18);
   }catch{note('Audio is unavailable in this browser.')}
 };
 $('photo').onclick=()=>{
   const c=document.createElement('canvas');c.width=sky.width;c.height=sky.height;
   const g=c.getContext('2d');for(const source of [sky,layer,display])g.drawImage(source,0,0);
   c.toBlob(blob=>{
     if(!blob)return note('Unable to capture this view.');
     const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Heliova-'+$('title').textContent+'.png';
     a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);note('Image prepared');
   });
 };
 addEventListener('keydown',e=>{
   if(document.querySelector('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey)return;
   if(e.key===' '&&e.target.closest('button'))return;
   const k=e.key.toLowerCase();
   if(k===' ')$('motion').click();else if(k==='r')reset();
   else if(k==='='||k==='+')changeZoom(1.2,true);else if(k==='-')changeZoom(.83,true);
   else if(/^[1234]$/.test(k))visit(Number(k)-1);
   else if(k==='arrowleft'||k==='arrowright'){
      const d=k==='arrowright'?1:-1;
      if(mode<2)visit(0,(target+d+10)%10);else{const i=(currentGalaxy()+d+4)%4;visit(i?3:2,i)}
   }else return;
   e.preventDefault();
 });
 addEventListener('resize',resize);
 display.addEventListener('webglcontextlost',e=>{e.preventDefault();note('Graphics interrupted. Refresh to restart the atlas.')});
 setupGuide(visit,()=>mode>=2?10+currentGalaxy():target);
 $('loading').hidden=true;motion();resize();visit(0,3);requestAnimationFrame(frame);
})().catch(error=>{
 console.error(error);
 document.getElementById('loading').textContent=location.protocol==='file:'?'Open the offline edition or serve the source over localhost.':'Could not load the atlas. Check your connection and refresh.';
});

function setupGuide(visit,current){
 const dialog=document.createElement('dialog');
 dialog.id='explorer';
 dialog.setAttribute('aria-labelledby','panelTitle');
 dialog.innerHTML=`<button id="dismiss" aria-label="Close panel">×</button>
 <small>HELIOVA &nbsp; / &nbsp; FIELD GUIDE</small><h2 id="panelTitle"></h2>
 <section id="answers" aria-live="polite"></section>
 <form id="askForm"><input aria-label="Ask about a world or galaxy" maxlength="120" placeholder="Try “Mars” or “M31”" required><button>Ask</button></form>`;
 document.body.append(dialog);
 const $=id=>document.getElementById(id), out=$('answers'), form=$('askForm'), input=form.querySelector('input');
 const ask=document.createElement('button');
 ask.id='ask';ask.textContent='Ask';ask.title='Ask the atlas';
 $('quiz').before(ask);
 $('dismiss').onclick=()=>dialog.close();
 function open(title,chat){
   $('panelTitle').textContent=title;out.replaceChildren();form.hidden=!chat;
   dialog.showModal();
 }
 function line(str,tag='p'){
   const e=document.createElement(tag);e.textContent=str;out.append(e);return e;
 }
 function button(label,action){
   const b=line(label,'button');b.onclick=action;return b;
 }
 const entries=Atlas.bodies.map(b=>({name:b.name,id:b.id,
   text:b.story+' Radius: '+b.radius.toLocaleString('en-US')+' km.'+(b.period?' Orbit: '+b.period+' Earth days.':''),
   go:()=>visit(0,b.id)})).concat(Cosmos.catalogue.map(([name,alias,story,distance,type],i)=>({
    name,alias:i?alias.replace('Messier ','M'):'our galaxy',
    text:story+' '+type+(i?' · '+distance:' · Local Group')+'.',go:()=>visit(i?3:2,i)
   })));
 function respond(q){
   const words=' '+q.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ';
   const found=entries.filter(e=>[e.name,e.alias].some(n=>n&&words.includes(' '+n.toLowerCase()+' ')));
   if(/\b(biggest|largest|sabse bada) planet\b/.test(words))found.push(entries[6]);
   if(/\bred planet\b/.test(words))found.push(entries[5]);
   if(/\b(closest|nearest) (planet )?to (the )?sun\b/.test(words))found.splice(0,found.length,entries[1]);
   if(/\b(this|here|current)\b/.test(words)&&!found.length)found.push(entries[current()]);
   if(!found.length){
     line('Choose a destination or ask by name. This guide uses local atlas facts.');
     entries.forEach(e=>button(e.name,()=>respond(e.name)));return;
   }
   for(const e of new Set(found)){
     line(e.name,'h3');line(e.text);
     button('Explore '+e.name+' →',()=>{dialog.close();e.go()});
   }
   out.scrollTop=out.scrollHeight;
 }
 ask.onclick=()=>{
   open('Ask the atlas',true);input.value='';
   line('Local guide · Search by name or compare two worlds for their size and orbit.');
   ['Earth and Mars','Saturn','M31','All destinations'].forEach(q=>button(q,()=>respond(q)));
 };
 form.onsubmit=e=>{
   e.preventDefault();const q=input.value.trim();if(!q)return;
   line(q,'strong');input.value='';respond(q);
 };
 const deck=[
   ['Which planet is closest to the Sun?','Mercury','Venus','Mars'],
   ['Which galaxy contains the Sun?','Milky Way','Andromeda','Triangulum'],
   ['Which planet has the largest radius?','Jupiter','Saturn','Earth'],
   ['Which galaxy is M31?','Andromeda','Whirlpool','Milky Way'],
   ['Which world is Earth’s natural satellite?','Moon','Mercury','Venus'],
   ['Which planet has a year of about 165 Earth years?','Neptune','Uranus','Saturn'],
   ['Which planet is known as the Red Planet?','Mars','Jupiter','Venus']
 ];
 function shuffle(a){
   for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
   return a;
 }
 $('quiz').onclick=()=>{
   open('Space quiz',false);
   let score=0,index=0;
   const round=shuffle(deck.slice()).slice(0,5);
   function next(){
     out.replaceChildren();
     if(index===round.length){
       line('Score: '+score+' / 5','h3');button('Play again',()=>{dialog.close();$('quiz').click()}).focus();return;
     }
     const [q,...choices]=round[index++];
     const answer=choices[0];
     line('Question '+index+' / 5 · Score '+score);line(q,'h3');
     shuffle(choices).forEach(choice=>button(choice,()=>{
       out.querySelectorAll('button').forEach(b=>{b.disabled=true;if(b.textContent===answer)b.className='right'});
       const ok=choice===answer;if(ok)score++;
       line(ok?'Correct!':'Answer: '+answer);
       line(entries.find(e=>e.name===answer).text);
       button(index===5?'See score':'Next question →',next).focus();
     }));
     out.querySelector('button').focus();
   }
   next();
 };
 const tick=()=>{$('clock').textContent=new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})};
 tick();setInterval(tick,1000);
}
