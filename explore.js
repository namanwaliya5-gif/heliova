// Free exploration is the landing view. Classic atlas routes remain bookmarkable.
const Explore=(()=>{
 const N=Navigator3D;
 const {names,slugs,pose,locations,add,delta,unit,local,mul,norm,clamp,distance,radii}=N;
 const research={
   21:['Webb detected methane gas in this interstellar visitor. Its flight here is illustrative.','https://science.nasa.gov/blogs/3iatlas/2026/06/01/nasas-webb-detects-methane-on-interstellar-comet-3i-atlas/'],
   25:['Webb found evidence for very early stars in two clusters, seen about 440 million years after the Big Bang.','https://science.nasa.gov/missions/webb/evidence-stacks-up-nasas-webb-details-some-of-first-stars-to-form/'],
   26:['Webb confirmed a redshift of 14.44. We see this galaxy as it was about 280 million years after the Big Bang.','https://science.nasa.gov/missions/webb/nasa-webb-pushes-boundaries-of-observable-universe-closer-to-big-bang/']
 };
 const groups=[
   ['Solar System',[10,0,1,2,3,4,5,20,6,16,17,18,19,7,8,9]],
   ['Stars & nebulae',[11,27,28,22,23,24]],
   ['Galaxies',[12,13,14,15]],
   ['Webb discoveries · 2026',[21,25,26]]
 ];
 const active=()=>!location.hash||/^#(?:explore|fly)(?:-|$)/.test(location.hash);
 const $=id=>document.getElementById(id);
 const icon=k=>'<svg aria-hidden="true"><use href="#'+k+'"/></svg>';
 const svg=path=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>';
 async function start(){
   const distances=new Map(Distances.catalogue(Atlas,Neighbors.slice(0,10)).filter(row=>row.id!==null).map(row=>[row.id,row]));
   const small=matchMedia('(pointer:coarse), (max-width:760px)').matches;
   const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
   const root=document.createElement('main');root.id='universe';
   root.innerHTML=`
    <div id="viewport"><canvas id="cosmic" aria-hidden="true"></canvas>
    <canvas id="spheres" aria-label="3D universe. Drag to orbit, scroll to fly, press V for free flight."></canvas>
    <div id="tags"></div><div id="aim"></div></div>
    <div class="topbar">
      <button id="launch" title="Return to Earth">${icon('orbit')}<b>HELIOVA</b></button>
      <button id="places" aria-label="Destinations" aria-haspopup="dialog"><span id="place"></span>${svg('M6 9l6 6 6-6')}</button>
      <div class="capsule"><button id="timer" title="Pause simulation"></button><button id="rate" title="Simulation speed">1×</button>
      <button id="pilotHelp" aria-label="Flight guide">${icon('about')}</button><button id="expandView" aria-label="Fullscreen">${icon('expand')}</button></div>
    </div>
    <div class="bottom">
     <div id="statusFlight"><div id="zone"></div><span id="travelled"></span></div>
     <div class="modes capsule"><button id="orbitMode">${icon('rotate')} Orbit</button>
      <button id="flyMode">${svg('M12 2L3 21l9-5 9 5Z')} Free flight</button></div>
     <div class="capsule" id="views3"><button id="lines" aria-label="Toggle orbit lines and labels" title="Orbits & labels (L)">${icon('orbit')}</button><button id="backHome" aria-label="Reset view" title="Reset view (R)">${icon('reset')}</button>
     <button id="hideView" title="Hide controls (H)" aria-label="Hide controls">${svg('M2 12Q12 -1 22 12Q12 25 2 12Z M15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0')}</button></div>
    </div>
    <button id="cruise" aria-pressed="false" title="Cruise forward or stop (T)">Fly past</button>
    <div id="hint3"></div><button id="revealView" aria-label="Show controls">${icon('plus')}</button>
    <div id="discover" hidden></div>
    <a id="distanceLink" href="https://namanwaliya5-gif.github.io/heliova/light-year/" hidden></a>
    <div id="stick" aria-label="Move in any direction"><i></i></div>
    <div id="lift"><button id="ascent" aria-label="Fly up">↑</button><button id="boost" aria-pressed="false">Fast</button><button id="descent" aria-label="Fly down">↓</button></div>
    <div id="load3" role="status">Preparing the sky…</div>
    <dialog id="targets"><button class="dismiss" aria-label="Close">${icon('cross')}</button>
      <div class="kicker">HELIOVA &nbsp; / &nbsp; NAVIGATION</div><h2>Destinations</h2>
      ${groups.map(([title,ids])=>'<h3>'+title+'</h3><div class="choices">'+ids.map(id=>'<button data-to="'+id+'">'+(id===23?'Neutron star · Pulsar':names[id])+'</button>').join('')+'</div>').join('')}
      <a class="toAtlas" href="#observable-universe">Observable universe · cosmic web →</a>
      <a class="toAtlas" href="#wormhole">Wormhole · hypothetical model →</a>
      <a class="toAtlas" href="https://namanwaliya5-gif.github.io/heliova/light-year/">Search stars and convert light-years →</a>
      <a class="toAtlas" href="#earth">Classic atlas · Cinema, tour & more →</a>
    </dialog>
    <dialog id="instructions"><button class="dismiss" aria-label="Close">${icon('cross')}</button>
     <div class="kicker">HELIOVA &nbsp; / &nbsp; 3D</div><h2>Fly anywhere</h2>
     <p><b>Orbit</b> · Drag across a pole or around a world. Scroll or pinch to approach and pull away. Select the name above to jump to another destination.</p>
     <p><b>Free flight</b> · Choose Fly past to cruise past a world. Drag to steer and press Stop to coast to a halt. Fly manually with the left stick and change altitude with ↑ and ↓ on the right. Pinch to move. Tap a bright galaxy to approach it. Distant galaxies are simulated and keep the same coordinates when you return.</p>
     <p><b>Keyboard</b> · W/S forward and back, A/D sideways, Q/E down and up. Arrows turn, Z/X roll, Shift boosts. V switches camera modes, R returns to your destination. Space pauses time. H hides controls.</p>
     <p><b>Simulation</b> · The clock runs at two model days per second at 1×. It changes planetary orbits. Spin, comet motion, moon positions and distant scenes are illustrative. Select the time multiplier to speed up or reverse.</p>
     <p>Sizes and gaps are compressed for travel. HYG supplies 3,934 nearby catalogue entries including the Sun. Other stars and galaxies are generated. Webb destinations are artist’s models, with links to the science. Extra moons use tinted, illustrative surfaces.</p>
     <a class="toAtlas" href="https://namanwaliya5-gif.github.io/heliova/space-explorer/">Heliova website · Search all 29 destinations →</a>
     <a class="toAtlas" href="#earth">Classic atlas, credits & Cinema →</a>
    </dialog>`;
   document.body.replaceChildren(document.querySelector('.symbols'),root);
   document.body.className='exploring';

   const surface=$('viewport'),touches=new Map(),held=new Set(),stick=$('stick');
   const imgs={},maps=[...Atlas.bodies.map(b=>b.map),'earth_clouds.jpg','earth_normal_map.jpg','earth_nightmap.jpg','saturn_ring_alpha.png','earth_specular_map.jpg'];
   await Promise.all(maps.map(k=>new Promise(resolve=>{
     const img=imgs[k]=new Image();img.onload=resolve;
     img.onerror=()=>{
       const c=document.createElement('canvas');c.width=2048;c.height=1024;
       const g=c.getContext('2d');g.fillStyle=k.includes('night')||k.includes('cloud')?'black':'#7189a0';
       if(!k.includes('ring'))g.fillRect(0,0,2048,1024);
       imgs[k]=c;resolve();
     };
     img.src=window.HELIOVA_MAPS?.[k]||'maps/'+k;
   })));
   const worlds=SpaceView.create($('spheres'),imgs),sky=starlight($('cosmic'),small);
   let days=6408,time=0,p=locations(Atlas,days),eye,axes,range,desired,anchor=3,flight=false,paths=false;
   let w,h,ratio,focal,previous=0,dirty=true,paused=reduced,rate=1,boost=false,stickX=0,stickY=0;
   let region=null,cruise=false,travel=0,startPoint=null,hit=[],hintTimer,lastSky='',nextPaint=0,wheel=0;
   // Load the deep-sky layers separately so Earth can appear immediately.
   if(typeof Cosmos!=='undefined')for(const k of ['disc-0.jpg','disc-1.jpg','disc-2.jpg','disc-3.jpg','nursery.webp','stars_milky_way.jpg']){
     const img=new Image();
     img.onload=()=>{
       if(k.startsWith('disc'))Cosmos.install(+k[5],img);
       else if(k==='nursery.webp')Beyond.install(img);
       else Remnants.sky(img);
       dirty=true;lastSky='';
     };
     img.src=window.HELIOVA_MAPS?.[k]||'maps/'+k;
   }
   const tags=names.map(name=>{
     const tag=document.createElement('span');tag.textContent=name;tag.hidden=true;$('tags').append(tag);return tag;
   });
   const pressed=(key,state)=>$(key).setAttribute('aria-pressed',String(state));
   function tip(text){
     clearTimeout(hintTimer);$('hint3').textContent=text;$('hint3').hidden=false;
     hintTimer=setTimeout(()=>$('hint3').hidden=true,5600);
   }
   function resize(){
     const width=surface.clientWidth,height=surface.clientHeight;if(!width||!height)return;
     ratio=Math.min(devicePixelRatio||1,small?1.6:2,Math.sqrt((small?1250000:2400000)/(width*height)));
     w=Math.round(width*ratio);h=Math.round(height*ratio);focal=h*1.016;
     for(const cv of [$('spheres'),$('cosmic')]){cv.width=w;cv.height=h}
     dirty=true;lastSky='';
   }
   const target=()=>region?.p||p[anchor];
   function reset(id,free=false){
     region=null;
     p=locations(Atlas,days);anchor=id;travel=0;
     const view=pose(id,p,w/h);
     axes=view.axes;range=desired=view.range;eye=add(target(),axes[2],range);wheel=0;
     paths=id===10||id===11||id>=16&&id<=20;
     pressed('lines',paths);$('place').textContent=names[id];
     const point=distances.get(id),badge=$('distanceLink');
     badge.hidden=!point;
     if(point){
       const source=id===12?'To galactic centre':id<10&&id!==4&&id!==0?'From Sun · orbit size':id===27||id===28?'From Sun':'From Earth';
       const value=point.km<Distances.LY?Distances.lightTime(point.km)+' by light':Distances.decimal(point.km/Distances.LY,3)+' ly';
       badge.textContent=source+' · ≈ '+value+' ↗';
       badge.href='https://namanwaliya5-gif.github.io/heliova/light-year/?q='+encodeURIComponent(point.name);
     }
     const info=research[id];$('discover').hidden=!info;
     if(info)$('discover').innerHTML='<b>WEBB · 2026 &nbsp; / &nbsp; ARTIST’S MODEL</b><div>'+info[0]+'</div><a target="_blank" rel="noopener" href="'+info[1]+'">NASA report ↗</a>';
     stop();flight=false;setMode(free);
   }
   function focusGalaxy(g,free=false,approach=false){
     const index=N.galaxies.indexOf(g);
     const start=eye,up=axes?.[1];
     reset(index<0?15:index+12);
     if(index<0){
       region=g;
       $('place').textContent='Simulated · '+g.cell.join(' / ');
       axes=N.frame([.18,.54,1]);
       desired=range=g.r*2.65*Math.max(1,h/w);
     }
     if(approach){
       axes=N.frame(delta(start,g.p),up);
       range=distance(start,g.p);
       desired=Math.min(range*.64,g.r*2.56*Math.max(1,h/w));
     }
     eye=add(g.p,axes[2],range);setMode(free);
     tip('Drag to orbit · Pinch or scroll to enter this galaxy');
   }
   function navigate(){
     const hash=location.hash.slice(1);
     const field=/^(explore|fly)-field-(-?\d{1,8})_(-?\d{1,8})_(-?\d{1,8})$/.exec(hash);
     if(field){
       const g=N.region(+field[2],+field[3],+field[4],Atlas.random);
       if(g)return focusGalaxy(g,field[1]==='fly');
     }
     const id=slugs.indexOf(hash.replace(/^fly-/,'explore-'));
     reset(id<0?3:id,!hash||/^fly(?:-|$)/.test(hash));
   }
   function coast(on){
     cruise=on;dirty=true;
     pressed('cruise',on);$('cruise').textContent=on?'Stop':'Fly past';
   }
   $('cruise').onclick=()=>{
     if(cruise){coast(false);return}
     if(!flight)setMode(true);
     const toward=delta(target(),eye),dist=norm(toward);
     // An aimed launch misses the limb by a small margin. Steering is
     // unrestricted immediately afterwards, with no tracking of the target.
     if(dist&&radii[anchor]&&N.dot(unit(toward),axes[2])<-.999){
       const miss=radii[anchor]*(anchor===7?2.62:1.44);
       axes=N.rotate(axes,Math.asin(Math.min(.94,miss/dist)),0);
     }
     wheel=0;coast(true);tip('Drag to steer · Stop or press T to brake');
   };
   function setMode(free){
     if(!free&&flight){
       range=desired=distance(eye,target());
       if(range<.00001){range=desired=pose(anchor,p,w/h).range}
       else axes=N.frame(delta(eye,target()),axes[1]);
     }
     if(!free)stop();
     wheel=0;flight=free;root.classList.toggle('flying',free);dirty=true;
     const slug=region?'explore-field-'+region.cell.join('_'):slugs[anchor];
     const route='#'+(free?slug.replace(/^explore-/,'fly-'):slug);
     if(location.protocol!=='file:'&&location.hash!==route)try{history.replaceState(null,'',route)}catch{}
     pressed('orbitMode',!free);pressed('flyMode',free);
     if(!free&&anchor===15){tip('Tap a galaxy to approach · Drag to orbit · Scroll or pinch to enter');return}
     tip(free?(small?'Fly past to launch · Drag to steer · Left stick to move':'Fly past to launch · Drag to steer · WASD to move · Q/E for height'):
       (small?'Drag to orbit · Pinch to travel':'Drag to orbit · Scroll to travel · Click a world to visit'));
   }
   function clock(){
     $('timer').innerHTML=icon(paused?'play':'pause');
     $('timer').title=paused?'Start simulation':'Pause simulation';
     $('timer').setAttribute('aria-label',$('timer').title);$('rate').textContent=rate+'×';dirty=true;
   }
   function zoom(amount){
     if(!Number.isFinite(amount))return;
     if(flight){coast(false);wheel=clamp(wheel+amount,-3,3)}
     else desired=clamp(desired*Math.exp(-amount),radii[anchor]*1.066||.002,1e12);
     dirty=true;
   }
   function rotate(dx,dy,roll=0){
     const factor=(flight?1:-1)*Math.PI/Math.max(240,Math.min(w,h)/ratio*.85);
     axes=N.rotate(axes,dx*factor,-dy*factor,roll);dirty=true;
   }
   function pair(){
     const [a,b]=touches.values();
     return Math.hypot(a.x-b.x,a.y-b.y);
   }
   surface.onpointerdown=e=>{
     if(e.button>0)return;
     surface.setPointerCapture(e.pointerId);
     touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
     if(touches.size>1)for(const pointer of touches.values())pointer.pinched=true;
     startPoint=touches.size===1?[e.clientX,e.clientY]:null;
   };
   surface.onpointermove=e=>{
     const t=touches.get(e.pointerId);if(!t)return;
     if(touches.size>2||touches.size===1&&t.pinched)return;
     const dx=e.clientX-t.x,dy=e.clientY-t.y;
     if(touches.size===2){
       const d=pair();t.x=e.clientX;t.y=e.clientY;
       const l=pair();if(l>5&&d>5)zoom(Math.log(l/d)*1.45);
     }else{
       t.x=e.clientX;t.y=e.clientY;
       if(startPoint&&Math.hypot(t.x-startPoint[0],t.y-startPoint[1])>4)startPoint=null;
       if(!startPoint)rotate(dx,dy);
     }
   };
   surface.onpointerup=e=>{
     if(!touches.delete(e.pointerId)||!startPoint)return;
     const selected=hit.find(b=>Math.hypot(e.clientX*ratio-b.x,e.clientY*ratio-b.y)<Math.max(16*ratio,b.size));
     if(selected&&(flight||selected.id!==anchor))reset(selected.id,flight);
     else if(!selected&&sky.targets){
       let nearest=null,score=Infinity;
       for(const t of sky.targets){
         const d=Math.hypot(e.clientX*ratio-t.x,e.clientY*ratio-t.y);
         if(d<Math.max(10*ratio,t.size*.65)&&d<score){
           nearest=t.g;score=d;
         }
       }
       if(nearest)focusGalaxy(nearest,false,true);
     }
     startPoint=null;
   };
   surface.onlostpointercapture=surface.onpointercancel=e=>{if(touches.delete(e.pointerId))startPoint=null};
   surface.addEventListener('wheel',e=>{
     e.preventDefault();zoom(-clamp(e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?500:1)*.00285,-.7,.7));
   },{passive:false});
   function steer(e){
     const box=stick.getBoundingClientRect();
     let x=e.clientX-box.left-box.width/2,y=e.clientY-box.top-box.height/2;
     const scale=Math.max(Math.hypot(x,y),box.width*.32);
     stickX=x/scale;stickY=y/scale;
     stick.firstElementChild.style.transform='translate('+stickX*box.width*.32+'px,'+stickY*box.height*.32+'px)';
   }
   function stopStick(){stickX=stickY=0;stick.firstElementChild.style.transform=''}
   stick.onpointerdown=e=>{coast(false);stick.setPointerCapture(e.pointerId);steer(e)};
   stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))steer(e)};
   stick.onlostpointercapture=stick.onpointerup=stick.onpointercancel=stopStick;
   for(const [id,key] of [['ascent','e'],['descent','q']]){
     const el=$(id);el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);held.add(key)};
     el.onlostpointercapture=el.onpointerup=el.onpointercancel=()=>held.delete(key);
   }
   function stop(){coast(false);held.clear();stopStick();touches.clear();wheel=0}
   addEventListener('blur',stop);
   document.addEventListener('visibilitychange',()=>{stop();previous=0;dirty=true});
   $('boost').onclick=()=>{boost=!boost;pressed('boost',boost)};
   $('launch').onclick=()=>reset(3);
   $('backHome').onclick=()=>region?focusGalaxy(region):reset(anchor);
   $('orbitMode').onclick=()=>setMode(false);$('flyMode').onclick=()=>setMode(true);
   $('timer').onclick=()=>{paused=!paused;clock()};
   $('rate').onclick=()=>{const rates=[1,5,20,-1,.1];rate=rates[(rates.indexOf(rate)+1)%rates.length];paused=false;clock();tip('Model time · '+rate*2+' days per second')};
   $('lines').onclick=()=>{paths=!paths;pressed('lines',paths);dirty=true};
   $('expandView').hidden=!document.fullscreenEnabled;
   $('expandView').onclick=async()=>{try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch{tip('Fullscreen unavailable')}};
   $('revealView').onclick=$('hideView').onclick=()=>{
     stop();root.classList.toggle('minimal');
   };
   const modal=()=>document.querySelector('dialog[open]');
   for(const [key,id] of [['places','targets'],['pilotHelp','instructions']]){
     const dlg=$(id);
     $(key).onclick=()=>{stop();dlg.showModal()};
     dlg.querySelector('.dismiss').onclick=()=>dlg.close();
     dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
     dlg.onclose=()=>{dirty=true};
   }
   for(const el of root.querySelectorAll('[data-to]'))el.onclick=()=>{$('targets').close();reset(+el.dataset.to,flight)};
   addEventListener('keydown',e=>{
     if(e.ctrlKey||e.metaKey||e.altKey||modal())return;
     const k=e.key.toLowerCase();
     if(k===' '&&e.target.closest('button')&&e.target.matches(':focus-visible'))return;
     const keys={t:'cruise',v:flight?'orbitMode':'flyMode',r:'backHome',' ':'timer',l:'lines',h:'hideView',f:'expandView',g:'places','?':'pilotHelp'};
     if(Object.hasOwn(keys,k)){if(!e.repeat)$(keys[k]).click()}
     else if(['=','+','-'].includes(k))zoom(k==='-'?-.29:.29);
     else if(['w','a','s','d','q','e','z','x','shift','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){
       if(!flight&&k.length===1&&'wasdqe'.includes(k))setMode(true);
       if(k==='s'||k==='w')coast(false);
       held.add(k);
     }else if(k==='escape'){coast(false);root.classList.remove('minimal')}
     else if(k==='c')location.hash='cinema';
     else return;
     e.preventDefault();
   });
   addEventListener('keyup',e=>held.delete(e.key.toLowerCase()));
   function motion(dt){
     const key=(a,b)=>Number(held.has(a))-Number(held.has(b));
     const yaw=key('arrowright','arrowleft'),pitch=key('arrowup','arrowdown'),roll=key('z','x');
     if(yaw||pitch||roll)axes=N.rotate(axes,-yaw*dt*1.53,-pitch*dt*1.53,roll*dt*1.53);
     const last=p;
     if(!paused){days+=dt*rate*2;time+=dt*rate;p=locations(Atlas,days)}
     if(!flight){
       const error=Math.log(desired/range);
       range=Math.abs(error)<.0001||reduced?desired:range*Math.exp(error*(1-Math.exp(-13*dt)));
       eye=add(target(),axes[2],range);
       eye=N.move(eye,[0,0,0],p);
     }else{
       // Travel with a nearby world's orbital velocity until clear of it.
       let best=1,follow=-1;
       for(let i=0;i<10;i++){
         const proximity=distance(eye,last[i])/(radii[i]*12);
         if(proximity<best){follow=i;best=proximity}
       }
       if(follow>=0)eye=add(eye,delta(p[follow],last[follow]),clamp((1-best)*1.6,0,1));
       const step=wheel*(1-Math.exp(-13*dt));wheel-=step;if(Math.abs(wheel)<.0002)wheel=0;
       const start=eye;
       const thrust=(held.has('shift')||boost?5:1)*dt;
       const shift=add(add(mul(axes[0],(key('d','a')+stickX)*thrust),axes[1],key('e','q')*thrust),axes[2],(key('s','w')+stickY-(cruise?.62:0))*thrust-step);
       const speed=region?Math.min(N.speed(eye,p),distance(eye,region.p)+region.r*.13):N.speed(eye,p);
       eye=N.move(eye,mul(shift,speed),p);
       travel+=distance(start,eye);
     }
   }
   const paint=[0,1,2,3,4,5,6,7,8,9,,,,,,,1,4,4,1,,4,,0,0,,,0,0];
   const hue={0:[1,.69,.37],16:[1.58,1.2,.58],17:[1.36,1.34,1.24],18:[1.05,1,.95],19:[.88,.82,.75],21:[.95,1,1.04],23:[.58,.84,1],27:[1,.41,.25],28:[.65,.84,1]};
   const tilt=[0,.04,-.07,.408,.1,.44,-.054,.47,1.35,.49];
   function render(now){
     const key=[...eye,...axes.flat(),paths,w,h].map(x=>typeof x==='number'?x.toPrecision(6):x).join(',');
     const dynamic=norm(eye)<5000;
     const focus=region||N.galaxies[anchor-12];
     sky.focus=focus?.p;
     sky.coverage=focus?focus.r/Math.max(1,distance(eye,focus.p)):0;
     const moving=!!(cruise||held.size||touches.size||wheel||stickX||stickY||(!flight&&range!==desired));
     if(lastSky!==key||sky.moving&&!moving||dynamic&&!paused&&now>=nextPaint){
       sky.moving=moving;
       sky(eye,axes,focal,p,days,time,paths);nextPaint=now+(anchor===24?260:anchor===23?94:70);lastSky=key;
     }
     const objects=[];
     for(let id=0;id<radii.length;id++){
       if(!radii[id])continue;
       const v=delta(p[id],eye),D=norm(v),r=radii[id],center=mul(v,1/r);
       const [a,b,c]=local(axes,v),full=D<r*(id===7?3:1.55);
       if(c>=0&&!full)continue;
       const size=focal*r/Math.max(-c,.00001),x=w/2+a*size/r,y=h/2-b*size/r;
       const limit=size*(id===7?3:paint[id]===0?5:1.8);
       if(!full&&(size<.48||x< -limit||x>w+limit||y< -limit||y>h+limit))continue;
       objects.push({id,center,size,x,y,full,behind:c>=0,D,light:id?unit(mul(p[id],-1)):[1,0,0],
         tilt:tilt[id]||0,spin:(id===3?2.04:.24)+time*(id===2?-.014:id===6?.1:.034)%Atlas.tau,
         map:paint[id],tint:hue[id]||[1,1,1]});
     }
     objects.sort((a,b)=>b.D-a.D);
     worlds(objects.filter(o=>o.id!==23&&o.id!==24),axes,focal,time*.001%1);
     hit=objects.reverse().filter(o=>!o.behind&&o.size>1.2);
     const visible=new Set(),spots=[];
     if(paths){
       for(const o of hit){
         const X=o.x/ratio,Y=(o.y+o.size)/ratio+11;
         if(X<36||X>w/ratio-36||Y<82||Y>h/ratio-98||spots.some(([x,y])=>Math.abs(X-x)<82&&Math.abs(Y-y)<21))continue;
         if(hit.some(other=>other.D<o.D&&Math.hypot(other.x-o.x,other.y-o.y)<other.size))continue;
         const t=tags[o.id];t.hidden=false;t.style.transform='translate(-50%,0) translate('+X+'px,'+Y+'px)';
         visible.add(o.id);spots.push([X,Y]);
       }
     }
     tags.forEach((el,i)=>{if(!el.hidden&&!visible.has(i))el.hidden=true});
     const d=norm(eye);
     const zone=d<450?'Solar System':d<20000?'Stellar neighbourhood':d<210000?'Milky Way':d<1200000?'Local Group':'Deep space';
     const label=region?'Simulated galaxy':flight?zone:anchor===23?'Neutron star · model':anchor===24?'Black hole · model':(research[anchor]?'Webb · 2026':names[anchor]);
     if($('zone').textContent!==label)$('zone').textContent=label;
     const text=flight?(cruise?'Cruising':boost||held.has('shift')?'Boost':'Free flight')+(travel?' · '+(travel<10?travel.toFixed(1):Math.round(travel).toLocaleString('en-US'))+' sim units':''):range>1000000?'Intergalactic view':range>40000?'Galactic view':range>650?'Stellar view':range>45?'System view':'Orbital view';
     if($('travelled').textContent!==text)$('travelled').textContent=text;
   }
   function frame(now){
     requestAnimationFrame(frame);
     const dt=previous?clamp((now-previous)*.001,0,.08):.016;previous=now;
     if(document.hidden||modal())return;
     if(!dirty&&!sky.moving&&!cruise&&!held.size&&!wheel&&!stickX&&!stickY&&(flight||range===desired)){
       if(paused)return;
       // Continue orbital time even when the distant field needs no repaint.
       if(norm(eye)>12000){days+=dt*rate*2;time+=dt*rate;return}
     }
     motion(dt);render(now);dirty=false;
   }
   addEventListener('hashchange',()=>{if(!active())location.reload();else navigate()});
   if(!active()){location.reload();return}
   addEventListener('resize',resize);resize();clock();navigate();
   $('load3').hidden=true;requestAnimationFrame(frame);
 }
 return {start,active};
})();
