'use strict';
(async function init(){
 if(typeof Explore!=='undefined'&&Explore.active())return Explore.start();
 const $=id=>document.getElementById(id);
 const {bodies,planets,project}=Atlas;
 const catalogue=Cosmos.catalogue.concat(Beyond.catalogue);
 const nameKey=i=>catalogue[i][0].toLowerCase().replaceAll(' ','-');
 const sky=$('sky'),space=$('space'),canvas=$('planet'),layer=$('orbits'),paper=layer.getContext('2d');
 const labels=$('labels'),images={},pins=[];
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const stellarRows=Stellar.rows;
 const mobile=matchMedia("(pointer:coarse)").matches;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let mode=0,target=3,galaxy=1,turn=0,tilt=.25,zoom=1,logZoom=0,goal=0,time=0,days=6408,speed=1,skyMode=-1;
 let play=!reduced,showClouds=true,showPaths=true,showNames=true,dirty=true,soft=false,renderer;
 let width,height,dpr,portrait,cx,cy,radius,ease=1,prev=0,toastTimer;
 let cinema=false,paused=false,viewTurn,viewTilt,path=0;
 let centreX,centreY,baseRadius;
 const driftStars=Cinema.starfield(Atlas.random(936));
 let journey=null,zoomVelocity=0,pendingZoom=0;
 let travel=null,tour=false,dwell=0,depth=0,span=1;
 const grains=$('grains'),ice=grains.getContext('2d');
 let renderRings;
 const lensCanvas=$('lens'),lensCtx=lensCanvas.getContext('2d');
 const focus=[0,0,0];
 let star=0,flying=false,clean=false,gaia=false,physical=false;
 let velocityX=0,velocityY=0,lastMove=0,quality=mobile?.70:1;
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
 if(typeof Remnants!=='undefined')Remnants.sky(images[stars]);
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
 // Load the disc maps independently. A slow or missing plate leaves a 3D
 // point field visible and never prevents Earth or the system from starting.
 async function loadGalaxies(){
   for(const i of (mode===3&&galaxy<4?[galaxy,...[0,1,2,3].filter(k=>k!==galaxy)]:[0,1,2,3])){
     try{
       await load(Cosmos.file(i));
       Cosmos.install(i,images[Cosmos.file(i)]);dirty=true;
     }catch(err){console.warn('Using stellar field for '+catalogue[i][0],err)}
   }
 }
 async function loadNebula(){
   try{
     await load('nursery.webp');Beyond.install(images['nursery.webp']);
     dirty=true;
   }catch{console.warn('Using the stellar field without the cloud layers.')}
 }
 const galacticSky=()=>mode===2||mode===3;
 function paintSky(){
   const g=sky.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
   skyMode=galacticSky();
   Cosmos.sky(g,width,height,images[stars],skyMode);
 }
 function resize(){
   width=space.clientWidth;height=space.clientHeight;
   portrait=matchMedia('(max-width:760px) and (orientation:portrait),(max-aspect-ratio:4/5)').matches;
   if(!width||!height)return;
   dpr=Math.min(devicePixelRatio||1,soft?1.15:mobile?1.5:2,Math.sqrt((mobile?1800000:3600000)/(width*height)));
   for(const c of [sky,layer,display]){c.width=Math.round(width*dpr);c.height=Math.round(height*dpr)}
   paper.setTransform(dpr,0,0,dpr,0,0);paintSky();dirty=true;
 }
 function layout(){
   const available=portrait&&!clean?Math.max(120,height-document.querySelector('.readout').offsetHeight-84-72):height;
   const r=portrait?Math.min(available*.445,width*.374):Math.min(width*.216,height*.318);
   cx=width*(portrait?.5:mode===1?.606:.635);
   cy=portrait?65+available*.48:height*(height<550?.44:.46);
   if(clean){cx=width/2;cy=height/2}
   // Allow the outer orbits to fit even on a tall phone.
   const base=clean?(mode===1?Math.min(width*(portrait?.38:.30),height*.345):Math.min(width*(mode===0?.35:.34),height*.408)):r;
   centreX=cx;centreY=cy;baseRadius=base;
   viewTurn=turn;viewTilt=tilt;
   let scale=1;
   if(cinema&&!reduced&&!endless()){
     const move=Cinema.camera(mode,sceneId(),dwell);
     cx+=base*move.x;cy+=base*move.y;
     viewTurn+=move.yaw;viewTilt+=move.pitch;scale=move.scale;
   }
   radius=scale*base*(mode===4?1:zoom)*(.79+.21*ease*ease*(3-2*ease));
   if(travel){
     const p=Flight.pose(travel.t);
     if(mode===2&&travel.id===10){
       radius*=1+2.3*(1-p.q);
     }else if(mode===3&&galaxy===1&&travel.mode===2){
       radius*=.045+.955*p.q;
       cx+=base*1.33*(1-p.q);cy-=p.arc*base;
     }else if(mode===0){
       cx+=p.newX*base;cy-=p.arc*base;
       radius*=Math.max(.001,p.arrive);
     }else if(mode===4)zoom*=1+9*(1-p.q);
     else if(mode!==1)radius*=1+(1-p.q)*1.05;
   }
 }
 // A short, non-interactive caption leaves the sky empty after arrival.
 let captionTimer,firstView=true;
 function orient(title){
   const cue=$('orient');
   clearTimeout(captionTimer);
   $('where').textContent=title;
   $('gesture').textContent=firstView?(mobile?'Pinch to travel · Drag to turn':'Scroll to travel · Drag to turn'):'';
   cue.hidden=false;
   captionTimer=setTimeout(()=>{cue.hidden=true},firstView?3700:1650);
   firstView=false;
 }
 function info(){
   const b=bodies[target],g=catalogue[mode===2?0:galaxy];
   let title,eyebrow,story,stats;
   if(mode===0){
     title=b.name;eyebrow=(planets.includes(target)?'0'+(planets.indexOf(target)+1)+' / 08  ·  ':'')+b.type;story=b.story;
     stats=[['Mean radius',b.radius.toLocaleString('en-US')+' km']];
     if(target===0)stats.push(['Surface temperature','≈ 5,500 °C'],['Light to Earth','8 min 19 s']);
     else stats.push([target===4?'From Earth':'From the Sun',target===4?'384,400 km':(b.au.toFixed(3).replace(/0+$/,'').replace(/\.$/,''))+' AU'],['Orbital period',b.period<1000?b.period.toFixed(2)+' days':(b.period/365.25).toFixed(2)+' years']);

   }else if(mode===1){
     title='Solar System';eyebrow='Orbit model';story='Follow all eight planets around the Sun. Select a planet to examine its surface or drag to change your viewing angle.';
     stats=[['Time scale','2 days / sec at 1×'],['Orbit spacing',physical?'Proportional AU':'Compressed'],['Planet sizes','Enlarged']];
   }else if(mode===4){
     const source=stellarRows[star];
     title=source[0];eyebrow=gaia?'Nearby stars · Gaia DR3':'Nearby stars · HYG';
     story=star?'Fly to a star by tapping its light. Drag to orbit your selection and watch closer stars move across the background.':'Our Sun sits at the centre of this local map. Choose a nearby star to move the camera there, then drag to orbit it.';
     stats=[['From the Sun',Stellar.distance(star).toFixed(2)+' ly'],[gaia?'Source':'Spectrum',gaia?(star?'Gaia DR3':'Sun'):source[6]||'Unknown'],['Catalogue',(gaia?stellarRows.length-Stellar.hygCount:Stellar.hygCount).toLocaleString('en-US')+' stars']];

   }else{
     title=g[0];eyebrow=g[1];story=g[2];
     stats=[['Type',g[4]],[mode===2?'Our location':'From Earth',mode===2?'Orion Spur':g[3]],[g[0]==='Whirlpool'?'Constellation':'Group',g[5]]];
   }
   if(mode===3&&galaxy>=4){
     stats=[['Contents',g[3]],[galaxy===8?'Diameter':'Feature',g[4]],['View',g[5]]];
   }
   $('speculation').hidden=!(mode===3&&[9,12,14].includes(galaxy));
   $('speculation').textContent=galaxy===14?'Endless simulation':'Speculative · Fiction';
   $('eyebrow').textContent=eyebrow;$('title').textContent=title;$('title').className=title.length>=12?'long compact':title.length>=8?'long':'';
   $('story').textContent=story;
   $('facts').replaceChildren(...stats.map(([k,v])=>{
     const row=document.createElement('div'),key=document.createElement('dt'),val=document.createElement('dd');
     key.textContent=k;val.textContent=v;row.append(key,val);return row;
   }));
   $('jump').hidden=!endless();
   if(endless())$('jump').querySelector('span').textContent=cruiseLabel();
   if(clean&&!cinema&&!journey&&!travel)orient(title);
   $('options').hidden=(mode===0&&target!==3)||(mode===3&&galaxy>=4);
   $('options').textContent=['Clouds','Orbit lines','Labels','Labels','Labels'][mode];
   press($('options'),[showClouds,showPaths,showNames,showNames,showNames][mode]);
   $('scale').hidden=mode!==1&&mode!==4;
   $('scale').textContent=mode===1?(physical?'AU spacing':'Compact'):(gaia?'Gaia DR3':'HYG');
   press($('scale'),mode===1?physical:gaia);
   $('scale').title=mode===1?'Toggle proportional AU spacing':'Switch between Gaia DR3 and HYG catalogues';
   $('angle').hidden=mode===0||mode===4||(mode===3&&galaxy>=4);
   $('angle').textContent=mode===1?'Overhead':'Edge-on';
   press($('angle'),mode===1?tilt===Math.PI/2:tilt===0);
 }
 const currentGalaxy=()=>mode===2?0:galaxy;
 const sceneId=()=>mode===0?target:mode===1||mode===4?0:currentGalaxy();
 const endless=()=>mode===3&&galaxy===14;
 const cruiseLabel=()=>tour?'Stop flight':'Fly forever';
 const stopIndex=()=>Flight.order.findIndex(([m,id])=>m===mode&&id===sceneId());
 function setTour(on){
   tour=on;dwell=0;
   const bt=$('tour');
   bt.textContent=on?'Stop':'Tour';
   bt.title=on?'Stop tour':'Start a guided tour from Earth';
   bt.setAttribute('aria-label',bt.title);
   if(endless())$('jump').querySelector('span').textContent=cruiseLabel();
   motion();
   press(bt,on);dirty=true;
 }
 function reset(){
   journey=null;zoomVelocity=pendingZoom=0;
   travel=null;setTour(false);zoom=1;logZoom=goal=depth=0;span=1;
   velocityX=velocityY=0;turn=mode===0?longitude[target]:mode===1?5.6:mode===4?-.41:0;
   tilt=mode===4?.42:mode>=2?catalogue[currentGalaxy()][7]:mode===1?.59:target===7?.38:.25;
   press($('angle'),false);
   dirty=true;
 }
 const destination=()=>mode===0?bodies[target].name.toLowerCase():mode===1?'solar-system':mode===4?(gaia?'gaia'+(star?'-'+stellarRows[star][7]:''):'stars'+(star?'-'+star:'')):mode===2?'milky-way':nameKey(galaxy);
 function saveRoute(key){
   if(location.hash!=='#'+key&&location.protocol!=='file:'){
     try{history.replaceState(null,'','#'+key)}catch{/* A sandboxed embed can disable navigation. */}
   }
 }
 function visit(view,i,catalog){
   journey=null;zoomVelocity=pendingZoom=0;
   travel=null;setTour(false);
   const nextGaia=view===4&&(catalog??(i===undefined?gaia:i>=Stellar.hygCount));
   const transfer=view===4&&mode===4&&gaia===nextGaia;
   if(view===4)gaia=nextGaia;
   velocityX=velocityY=0;
   mode=view;
   if(mode===4){
     star=i??0;
     flying=transfer&&!reduced;
     if(!flying)focus.splice(0,3,...Stellar.xyz[star]);
   }else flying=false;
   if(view===0)target=i??target;
   if(view===3)galaxy=i||1;
   if(transfer){logZoom=Math.min(logZoom,Math.log(15));goal=star?Math.log(2.3):0;dirty=true}else reset();
   ease=reduced||transfer?1:0;
   saveRoute(cinema?'cinema':destination());
   if(skyMode!==galacticSky())paintSky();
   pins.length=0;labels.replaceChildren();info();
   if(!reduced&&!cinema&&!clean&&document.querySelector('.readout'))document.querySelector('.readout').animate([{opacity:0},{opacity:1}],{duration:380});
 }
 // Keep both bodies in 3D during fly-bys. The previous scene shares the
 // same viewport and is discarded once the next camera settles.
 function advance(next=Flight.next(mode,sceneId())){
   if(!next)return;
   const continuous=tour;
   const old={mode,id:sceneId(),turn:viewTurn??turn,tilt:viewTilt??tilt,r:radius||1,x:cx,y:cy,
     w:width,h:height,
     focus:focus.slice(),star,gaia,zoom,t:0};
   if(!reduced&&(galacticSky()!==[2,3].includes(next[0]))){
     old.sky=document.createElement('canvas');
     old.sky.width=sky.width;old.sky.height=sky.height;
     old.sky.getContext('2d').drawImage(sky,0,0);
   }
   visit(next[0],next[1],next[0]===4?gaia:undefined);
   setTour(continuous);
   if(!reduced){$('orient').hidden=true;travel=old;ease=1;if(cinema)film.classList.add('dim');}
   else if(endless()){if(cinema)pauseFilm(true);else setTour(false)}
   else if(cinema)sceneLabel();
 }
 // Manual flight follows a reversible path starting at the selected body.
 // Scroll controls progress, including midway between two scenes. A narrow
 // zone around each stop lets the visitor settle there without pixel hunting.
 function scrub(dt){
   const j=journey;
   const last=j.route.length-1;
   const here=i=>mode===j.route[i][0]&&sceneId()===j.route[i][1];
   Flight.follow(j,dt);
   const {index,t}=Flight.segment(Math.max(0,j.at),last);
   function settle(i){
     const [m,id]=j.route[i],saved=j.views.get(i);
     visit(m,m===4?saved?.star??0:id,m===4?gaia:undefined);
     if(saved){turn=saved.turn;tilt=saved.tilt}
     zoom=span=ease=1;goal=logZoom=depth=0;
     layout();
   }
   if(j.at<=0){
     if(travel||!here(0))settle(0);
     // Keep the close-up visible while the pullback passes through 1×.
     logZoom=goal=-j.at*Flight.stride;
     if(j.to<=0){goal=-j.to*Flight.stride;journey=null}
     dirty=true;
     return;
   }else if(index===last){
     if(!here(last))settle(last);
     travel=null;goal=logZoom=-Math.max(0,j.at-last)*Flight.stride;
   }else if(t===0){
     if(travel||!here(index))settle(index);
     j.views.set(index,{turn,tilt,star});
   }else{
     if(!travel||j.pair!==index){
       if(travel||!here(index))settle(index);
       zoom=span=ease=1;goal=logZoom=depth=0;layout();
       j.views.set(index,{turn,tilt,star});
       advance(j.route[index+1]);
       const saved=j.views.get(index+1);
       if(saved){turn=saved.turn;tilt=saved.tilt}
       j.pair=index;
     }
     travel.t=t;
     $('orient').hidden=true;
   }
   if(clean&&!travel&&j.caption!==index){
     j.caption=index;
     orient($('title').textContent);
   }
   journey=j;
   dirty=true;
 }
 function departing(){
   const from=travel,p=Flight.pose(from.t);
   if(mode===1&&from.mode===0&&from.id!==4)return; // Rendered by system() on its orbit.
   const original=from.r*Math.min(width/from.w,height/from.h);
   const pair=from.mode===2&&mode===3&&galaxy===1;
   const anchored=from.mode===1||from.mode===4||mode===2||mode===1;
   const separation=pair?baseRadius:0;
   const r=pair?(original+(separation-original)*p.q)/(1+3.75*p.q):original*p.depart;
   if(r<.8)return;
   const x=pair?from.x*width/from.w*(1-p.q)+(centreX-separation*.78)*p.q:anchored?from.x*width/from.w*(1-p.q)+cx*p.q:from.x*width/from.w+original*p.oldX;
   const y=pair?from.y*height/from.h*(1-p.q)+(centreY+separation*.83)*p.q:anchored?from.y*height/from.h*(1-p.q)+cy*p.q:from.y*height/from.h+original*p.arc;
   if(from.mode===0){
     const id=from.id;
     globe(id,x*dpr,y*dpr,r*worldSize(id)*dpr,from.turn+.15*p.q,from.tilt,
       id===3?[-.86,.34,.35]:[-.83,.34,.52],!showClouds);
     if(id===3)globe(4,(x+1.09*r)*dpr,(y-.81*r)*dpr,.108*r*dpr,.2,.04,[-.86,.34,.35]);
   }else if(from.mode===1){
     const pts=Solar.scene(paper,x,y,r*(portrait?1.09:1.36),from.turn,from.tilt,days,false,physical);
     for(const pt of pts.sort((a,b)=>a.z-b.z)){
       const id=pt.id;
       globe(id,pt.x*dpr,pt.y*dpr,pt.ri*(1-p.q)*dpr,longitude[id],id===7?.38:.2,pt.light);
     }
   }else if(from.mode===4){
     Stellar.draw(paper,x,y,r,from.focus,from.star,from.turn,from.tilt,from.zoom,from.gaia,quality,clean);
   }else{
     const k=from.id;
     if(k>=4)Beyond.draw(paper,k,x,y,r*(portrait?.98:1.09),from.turn,from.tilt,quality);
     else if(pair){
       const yaw=from.turn+Math.atan2(Math.sin(viewTurn+.12-from.turn),Math.cos(viewTurn+.12-from.turn))*p.q;
       Cosmos.disk(paper,0,x,y,r*(portrait?1.13:1.31),yaw,from.tilt+(.83-from.tilt)*p.q,-.28,quality);
     }else Cosmos.disk(paper,k,x,y,r*(portrait?1.13:1.31),from.turn,from.tilt,k===1?-.44:k===3?.25:-.28,quality);
   }
 }
 function marker(index,name,x,y,beacon=false){
   let el=pins[index];
   if(travel||clean)return;
   if(!el){
     el=document.createElement('span');el.className='marker'+(beacon?' beacon':'');
     el.textContent=name;pins[index]=el;labels.append(el);
   }
   el.hidden=x<0||x>width||y<0||y>height;
   el.style.left=x+'px';el.style.top=y+'px';
 }
 let hits=[];
 const worldSize=id=>id===7?.59:id===6?1.09:id===0?.86:1;
 function world(){
   const r=radius*worldSize(target);
   const light=target===3?[-.86,.34,.35]:[-.83,.34,.52];
   if(target===7){
     const dive=cinema&&!reduced?Math.sin(Math.PI*Math.min(1,dwell/Cinema.duration(0,7)))**4:0;
     const magnify=zoom*17**dive,size=r*17**dive*dpr;
     const ring=Rings.approach(magnify,viewTilt,roll[7]);
     const x=cx*dpr+size*ring.x,y=cy*dpr+size*ring.y;
     renderer.draw(7,x,y,size,viewTurn,viewTilt,roll[7],0,light,false,null,1-ring.resolved);
     if(ring.resolved>0){
       if(grains.width!==display.width||grains.height!==display.height){
         grains.width=display.width;grains.height=display.height;
       }
       grains.hidden=false;ice.clearRect(0,0,grains.width,grains.height);
       renderRings??=Rings.create(images['saturn_ring_alpha.png'],mobile);
       renderRings(ice,grains.width,grains.height,x,y,size,viewTilt,roll[7],time,ring.resolved);
     }
   }else globe(target,cx*dpr,cy*dpr,r*dpr,viewTurn,viewTilt,light,!showClouds);
   if(target===3&&zoom<5){
     const mx=cx+r*1.09,my=cy-r*.81,mr=r*.108;
     globe(4,mx*dpr,my*dpr,mr*dpr,.2,.04,light);
     hits.push([mx,my,Math.max(20,mr),4]);
     marker(0,'Moon',Math.min(mx,width-33),my+mr+3);
   }
 }
 function system(){
   const r=radius*(portrait?1.09:1.36);
   const from=travel?.mode===0&&travel.id!==4?{
     id:travel.id,q:Flight.pose(travel.t).q,
     x:travel.x*width/travel.w,y:travel.y*height/travel.h,
     r:travel.r*worldSize(travel.id)*Math.min(width/travel.w,height/travel.h)
   }:null;
   const positions=Solar.scene(paper,cx,cy,r,viewTurn,viewTilt,days,showPaths&&!clean,physical,from);
   const boxes=[];
   for(const {x,y,id,ri} of positions){
     const w=bodies[id].name.length*(portrait?5.5:6.7)+16;
     let py=y+ri+4;
     const blocked=h=>boxes.some(b=>Math.abs(x-b[0])<(w+b[2])/2&&Math.abs(h-b[1])<20)
       ||positions.some(p=>p.id!==id&&Math.abs(x-p.x)<w/2+p.ri&&Math.abs(h+8-p.y)<p.ri+10);
     if(blocked(py))py=y-ri-23;
     for(let k=0;k<5&&blocked(py);k++)py+=py<y?-19:19;
     boxes.push([x,py,w]);if(!clean)marker(id,bodies[id].name,x,py);
   }
   positions.sort((a,b)=>a.z-b.z).forEach(({id,x,y,ri,light})=>{
     const spin=[.011,.015,-.006,.065,0,.061,.15,.135,-.082,.088][id];
     if(ri<.2)return;
     let yaw=longitude[id]+time*spin,pitch=id===7?.38:.2;
     if(from?.id===id){
       const q=from.q,initial=id===3?[-.86,.34,.35]:[-.83,.34,.52];
       yaw=travel.turn+q*Math.atan2(Math.sin(yaw-travel.turn),Math.cos(yaw-travel.turn));
       pitch=travel.tilt+(pitch-travel.tilt)*q;
       light=initial.map((v,k)=>v*(1-q)+light[k]*q);
       if(id===3&&ri*(1-q)>3){
         globe(4,(x+1.09*ri)*dpr,(y-.81*ri)*dpr,.108*ri*(1-q)*dpr,.2,.04,light);
       }
     }
     globe(id,x*dpr,y*dpr,ri*dpr,yaw,pitch,light,id===3&&!showClouds);
     hits.push([x,y,Math.max(13,ri),id]);
   });
 }
 function starMap(dt){
   const target=Stellar.xyz[star],blend=reduced?1:1-Math.exp(-5.4*dt);
   for(let j=0;j<3;j++)focus[j]+=(target[j]-focus[j])*blend;
   flying=target.some((v,j)=>Math.abs(v-focus[j])>.0001);
   const bottom=portrait?document.querySelector('.readout').offsetTop-24:height-165;
   const view=Stellar.draw(paper,cx,cy,radius,focus,star,viewTurn,viewTilt,zoom,gaia,quality,clean);
   const selected=view.labels.find(p=>p.selected);
   if(selected&&zoom>12&&!travel){
     const r=radius*.012*(zoom-12);
     const tint=Stellar.tone[star].split(',').map(n=>Number(n)/255);
     renderer.draw(0,selected.px*dpr,selected.py*dpr,r*dpr,viewTurn,viewTilt,0,(time*.001)%1,[0,0,1],false,tint);
   }
   hits=view.hits;
   if(!showNames||clean)return;
   for(const el of pins)if(el)el.hidden=true;
   const boxes=[];
   for(const {i,px,py,selected} of view.labels.sort((a,b)=>Number(b.selected)-Number(a.selected))){
     const label=stellarRows[i][0],w=label.length*6.5+22;
     const y=py+(selected?Math.max(23,12+radius*.012*(zoom-12)):9);
     if(px<w/2||px>width-w/2||(!portrait&&px<width*.325)||y<(portrait?99:65)||y>bottom)continue;
     if(boxes.some(([x1,y1,w1])=>Math.abs(px-x1)<(w+w1)*.5&&Math.abs(y-y1)<24))continue;
     boxes.push([px,y,w]);
     marker(Stellar.featured.indexOf(i)+1,label,px,y,selected);
   }
 }
 function galaxies(){
   const id=currentGalaxy(),g=catalogue[id],r=radius*(portrait?1.13:1.31);
   const a=id===1?-.44:id===3?.25:-.28;
   if(id>=4){
     Beyond.draw(paper,id,cx,cy,radius*(portrait?.98:1.09),viewTurn,viewTilt,quality,depth);
     return;
   }
   Cosmos.disk(paper,id,cx,cy,r,viewTurn,viewTilt,a,quality);
   if(id===1&&!travel){
     Cosmos.disk(paper,0,cx-radius*.78,cy+radius*.83,r/4.75,viewTurn+.12,.83,-.28,.60);
     if(showNames&&!clean)marker(1,'Milky Way',cx-radius*.78,cy+radius*.83+24);
   }
   function position(xx,yy){
     const [px,py]=project([xx,yy,0],viewTurn,viewTilt);
     return [cx+r*(px*Math.cos(a)-py*Math.sin(a)),cy+r*(py*Math.cos(a)+px*Math.sin(a))];
   }
   if(id===1||id===3){
     const [x,y]=position(id===1?-.84:.83,id===1?.69:-.4);
     Cosmos.glow(paper,x,y,r*.12,'255,215,173',.68);
     Cosmos.glow(paper,x,y,r*.035,'255,231,189',.9);
   }
   if(showNames&&!clean){
     const [x,y]=!id?position(.38,.32):[cx,cy+Math.min(.19*r,77)];
     marker(0,id?g[1]+' · Core':'Solar System',x,y+12,true);
   }
 }
 function frame(now){
   requestAnimationFrame(frame);
   const gap=now-prev;
   if(document.hidden){prev=now;return;}
   const modal=!!document.querySelector('dialog[open]');
   if(pendingZoom){
     const delta=pendingZoom;pendingZoom=0;
     if(!modal&&Math.abs(delta)>1e-10)changeZoom(Math.exp(clamp(delta,-100,100)));
   }
   const zooming=journey?journey.at!==journey.to:!tour&&goal!==logZoom;
   if(!dirty&&!zooming&&gap<(soft&&mode<2?48:mode>=2||mobile?29:16))return;
   const dt=Math.min(.1,gap/1000);prev=now;
   const held=cinema&&paused;
   if(held&&!dirty&&!flying&&goal===logZoom)return;
   if(tour&&!held&&!modal&&!pointers.size&&!travel){
     dwell+=dt;
     if(endless()){
       // Maintain a steady drift through new sectors without restarting the tour.
       goal-=dt*.23*Math.sqrt(speed);
     }
     else if(dwell>=(cinema?Cinema.duration(mode,sceneId()):mode===2?5:mode===0?2.5:3.3))advance();
   }
   if(journey&&!modal&&(dirty||journey.at!==journey.to))scrub(dt);
   if(travel&&!journey&&!modal&&!held){
     travel.t+=dt/(cinema?2.85:tour?2.3:1.32);
     if(travel.t>=1){travel=null;dirty=true;if(cinema)sceneLabel();else if(clean)orient($('title').textContent)}
   }
   if(!journey&&!travel&&!tour&&goal<=-Flight.threshold&&!endless()&&!modal){
     advance(Flight.zoomRoute(mode,sceneId())[1]);
   }
   if(!dirty&&!tour&&!travel&&!flying&&(!play||modal||pointers.size>0||endless())&&goal===logZoom&&ease===1&&Math.abs(velocityX)+Math.abs(velocityY)<.001)return;
   if(play&&!held&&!modal&&!pointers.size){
     time+=dt*speed;
     if(mode===0)turn+=(target===2||target===8?-1:1)*dt*.021*speed;
     else if(mode===1){if(!travel)days+=dt*speed*2}
     else if(!endless())turn+=(mode===4?.037:.018)*dt*speed;
   }
   if(!pointers.size&&!reduced&&!modal&&!held){
     turn+=velocityX*dt;tilt=clamp(tilt+velocityY*dt,-1.53,1.53);
     const damping=Math.exp(-8*dt);velocityX*=damping;velocityY*=damping;
   }
   if(reduced||goal===logZoom){logZoom=goal;zoomVelocity=0}
   else{
     const [left,speed]=Flight.damp(goal-logZoom,zoomVelocity,Math.min(dt,1/30));
     logZoom=goal-left;zoomVelocity=speed;
   }
   const optics=Flight.lens(logZoom,mode,galaxy);
   zoom=optics.optical;span=optics.span;depth=optics.depth;
   ease=Math.min(1,ease+dt*2.3);
   grains.hidden=true;layout();hits=[];renderer.clear();paper.clearRect(0,0,width,height);
   if(mode===0)world();else if(mode===1)system();else if(mode===4)starMap(dt);else galaxies();
   if(travel){
     if(mode!==0){
       paper.save();paper.globalCompositeOperation='destination-in';
       paper.fillStyle='rgba(0,0,0,'+Flight.pose(travel.t).fade+')';
       paper.fillRect(0,0,width,height);paper.restore();
     }
     departing();
   }
   const velocity=travel?Math.sin(Math.PI*travel.t)*1.8:Math.min(1,Math.abs(goal-logZoom)*3);
   if(travel?.sky){
     paper.save();paper.globalCompositeOperation='destination-over';
     paper.globalAlpha=1-Flight.pose(travel.t).q;
     paper.drawImage(travel.sky,0,0,width,height);paper.restore();
   }
   if((cinema||journey)&&!reduced&&!endless()){
     if(journey)path=journey.at*.53;
     else if(!held&&!modal)path+=dt*(.027+.28*velocity);
     driftStars(paper,width,height,path,velocity,mobile);
   }
   if(music&&!held){
     const level=.56+.16*velocity;
     score.volume+= (level-score.volume)*(1-Math.exp(-4*dt));
   }
   labels.hidden=!!travel||span<1;
   lensCanvas.hidden=span>=1;
   if(span<1){
     const w=display.width,h=display.height;
     if(lensCanvas.width!==w||lensCanvas.height!==h){lensCanvas.width=w;lensCanvas.height=h}
     // Use a fixed-size output. Below a single source pixel no more spatial
     // detail is available, but the log camera still tracks every input.
     const sw=Math.max(w*span,1),sh=Math.max(h*span,1);
     const sx=cx*dpr*(1-sw/w),sy=cy*dpr*(1-sh/h);
     const crop=img=>lensCtx.drawImage(img,sx,sy,sw,sh,0,0,w,h);
     lensCtx.globalCompositeOperation='source-over';crop(sky);
     lensCtx.globalCompositeOperation=mode===3&&galaxy>=10&&galaxy<=12?'source-over':'screen';crop(layer);
     lensCtx.globalCompositeOperation='source-over';crop(display);if(!grains.hidden)crop(grains);
   }
   layer.style.mixBlendMode=travel?.sky||mode===3&&galaxy>=10&&galaxy<=12?'normal':'screen';
   const readout=journey&&travel?Math.round(100*travel.t)+'%':mode===3&&galaxy===14?'∞ '+Math.floor(depth):depth>0?'Layer '+(1+Math.floor(depth)):Flight.label(logZoom);
   if($('magnification').textContent!==readout)$('magnification').textContent=readout;
   dirty=false;
 }
 // A two-finger gesture emits separate pointer moves. Apply their net
 // log distance once per frame, including any intervening trackpad events.
 function queueZoom(delta){
   if(!Number.isFinite(delta)||!delta)return;
   pendingZoom+=delta;dirty=true;
 }
 function changeZoom(factor){
   if(cinema){
     if(travel)return;
     if(!paused)pauseFilm(true);
   }else if(tour)setTour(false);
   if(!Number.isFinite(factor)||factor<=0||factor===1)return;
   const out=-Math.log(factor);
   // Brake at the displayed scale, without making a reverse gesture
   // unwind any zoom that has yet to appear.
   if(!journey&&out*(goal-logZoom)>0){goal=logZoom;zoomVelocity=0}
   if(!cinema&&!reduced&&!journey&&!travel&&!endless()&&out>goal){
     const route=Flight.zoomRoute(mode,sceneId());
     if(route.length<2)return;
     journey={route,at:-logZoom/Flight.stride,to:-goal/Flight.stride,pair:-1,views:new Map([[0,{turn,tilt,star}]])};
     zoomVelocity=0;
   }
   if(journey){
     Flight.steer(journey,out);
     dirty=true;return;
   }
   goal=Flight.shift(goal,factor);
   if(!endless()){
     goal=Math.max(-Flight.threshold,goal);
     if(cinema&&goal<=-Flight.threshold){pauseFilm(false);advance();return}
   }
   dirty=true;
 }
 const pointers=new Map();let distance=0,start;
 const gap=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)};
 space.onpointerdown=e=>{
   if(e.target.closest('button')||e.button>0)return;
   velocityX=velocityY=0;lastMove=performance.now();
   if(cinema){reveal();if(travel)return}
   else if(tour)setTour(false);
   space.setPointerCapture(e.pointerId);
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   start=pointers.size===1?[e.clientX,e.clientY]:null;
   if(pointers.size===2){distance=gap();start=null;}
 };
 space.onpointermove=e=>{
   const p=pointers.get(e.pointerId);if(!p)return;
   const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
   if(cinema&&!paused){
     if(start&&Math.hypot(p.x-start[0],p.y-start[1])<4)return;
     pauseFilm(true);
   }
   if(pointers.size>=2){const d=gap();if(distance>5&&d>5)queueZoom(Math.log(d/distance));distance=d;velocityX=velocityY=0}
   else{
     press($('angle'),false);
     const tx=dx*(mode===0?-1:1)*.006,ty=dy*.005;
     turn+=tx;tilt=clamp(tilt+ty,-1.53,1.53);
     const now=performance.now(),seconds=clamp((now-lastMove)/1000,.012,.1);lastMove=now;
     if(!reduced){velocityX=clamp(tx/seconds,-2.5,2.5);velocityY=clamp(ty/seconds,-2,2);}
     if(start&&Math.hypot(p.x-start[0],p.y-start[1])>5)start=null;
   }
   dirty=true;
 };
 space.onpointerup=e=>{
   if(!pointers.delete(e.pointerId))return;
   if(performance.now()-lastMove>100||start)velocityX=velocityY=0;
   if(start&&!travel&&!cinema){
     const hit=hits.slice().reverse().find(([x,y,r])=>Math.hypot(cx+(e.clientX-cx)*span-x,cy+(e.clientY-cy)*span-y)<r);
     if(mode===4){
       let closest=Infinity,choice;
       for(const [x,y,r,i] of hits){
         const dist=Math.hypot(x-cx-(e.clientX-cx)*span,y-cy-(e.clientY-cy)*span);
         // Prefer a bright featured star over an unresolved, very close companion.
         const rank=dist+(r===13?0:2);
         if(dist<r&&rank<closest){closest=rank;choice=i}
       }
       if(choice!==undefined)visit(4,choice,gaia);
     }else if(hit&&mode===1&&!reduced){
       // Run the reversible pullback backwards from the tapped planet's
       // current position. Restore the observer's view on the return trip.
       const route=Flight.zoomRoute(0,hit[3]);
       journey={route,at:1,to:0,pair:-1,views:new Map([[1,{turn,tilt,star}]])};
       dirty=true;
     }else if(hit)visit(0,hit[3]);
   }
   start=null;
 };
 space.onlostpointercapture=space.onpointercancel=e=>{if(pointers.delete(e.pointerId)){start=null;velocityX=velocityY=0}};
 space.addEventListener('wheel',e=>{e.preventDefault();const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?height:1);queueZoom(-clamp(delta,-180,180)*.0018)},{passive:false});
 $('zoomIn').onclick=()=>changeZoom(1.31);$('zoomOut').onclick=()=>changeZoom(1/1.31);
 $('recenter').onclick=reset;$('home').onclick=()=>visit(0,3);
 function toggleCruise(){
   journey=null;travel=null;
   if(!tour){play=true;startScore()}
   else{goal=logZoom;music=false;syncMusic()}
   setTour(!tour);
 }
 $('jump').onclick=()=>{if(endless())toggleCruise()};
 $('tour').onclick=()=>{
   if(tour){
     if(endless())toggleCruise();
     else{setTour(false);music=false;syncMusic()}
     return;
   }
   visit(0,3);setTour(true);
   startScore();
 };
 $('angle').onclick=()=>{
   const on=$('angle').getAttribute('aria-pressed')!=='true';
   velocityX=velocityY=0;
   tilt=mode===1?(on?Math.PI/2:.59):(on?0:catalogue[currentGalaxy()][7]);
   press($('angle'),on);dirty=true;
 };
 $('clean').onclick=()=>setClean(!clean);
 $('scale').onclick=()=>{
   if(mode===1){physical=!physical;info();dirty=true;}
   else if(mode===4&&Stellar.gaiaIds.size)visit(4,0,!gaia);
 };
 $('options').onclick=()=>{
   if(!mode)showClouds=!showClouds;else if(mode===1)showPaths=!showPaths;else showNames=!showNames;
   labels.replaceChildren();pins.length=0;info();dirty=true;
 };
 function motion(){
   const active=endless()?tour:play;
   $('motion').querySelector('use').setAttribute('href',active?'#pause':'#play');
   $('motion').title=active?'Pause motion':'Play motion';$('motion').setAttribute('aria-label',$('motion').title);
 }
 $('motion').onclick=()=>{
   if(endless()){toggleCruise();return}
   setTour(false);play=!play;motion();dirty=true;
 };
 $('speed').onclick=()=>{speed=({1:4,4:16,16:.25,.25:1})[speed];$('speed').textContent=speed+'×';dirty=true};
 $('flyLink').onclick=()=>$('manual').close();
 $('guide').onclick=()=>$('manual').showModal();$('close').onclick=()=>$('manual').close();
 // One player for both views. Only a user gesture starts audio or fullscreen.
 const score=$('score'),film=$('film'),track=$('track');
 const soundtrack=score.getAttribute('src');
 let localURL='';
 function startScore(){
   if(!muted&&score.src){music=true;syncMusic()}
 }
 function chooseTrack(){track.value='';track.click()}
 $('choose').onclick=chooseTrack;
 $('original').onclick=()=>{
   if(localURL)URL.revokeObjectURL(localURL);
   localURL='';score.src=soundtrack;
   muted=false;startScore();$('manual').close();
   note('Beyond the Stars');
 };
 track.onchange=()=>{
   const file=track.files?.[0];
   if(!file)return;
   if(localURL)URL.revokeObjectURL(localURL);
   localURL=URL.createObjectURL(file);
   score.src=localURL;
   if($('manual').open)$('manual').close();
   muted=false;music=true;
   if(cinema&&paused)pauseFilm(false);
   else syncMusic();
   note(file.name.replace(/\.[^.]+$/,''));
 };
 score.onerror=()=>{
   music=false;score.removeAttribute('src');syncMusic();
   note('Unable to play this file. Choose an MP3 or WAV with L.');
 };
 let music=false,muted=false,priorMusic=false,startedFull=false;
 let hideControls,hideCaption,restorePlay,restoreClean,requestId=0;
 function syncMusic(){
   $('original').hidden=!!score.src&&!localURL;
   for(const b of [$('audio'),$('filmSound')]){
     press(b,music);
     const name=localURL?'music':'Beyond the Stars';
     b.title=!score.src?'Choose music (M)':(music?'Mute ':'Play ')+name+' (M)';
     b.setAttribute('aria-label',b.title);
   }
   const id=++requestId;
   if(!music||document.hidden||(cinema&&paused)){score.pause();return}
   if(!score.paused)return;
   score.play().catch(()=>{
     if(id!==requestId)return;
     music=false;syncMusic();note('Press M or the music button to start sound.');
   });
 }
 function toggleMusic(){
   if(!score.src){chooseTrack();return}
   music=!music;muted=!music;
   if(cinema&&paused&&music)pauseFilm(false);
   else syncMusic();
   reveal();
 }
 $('audio').onclick=$('filmSound').onclick=toggleMusic;
 score.volume=.56;syncMusic();
 document.addEventListener('visibilitychange',syncMusic);
 function reveal(){
   if(!cinema)return;
   clearTimeout(hideControls);
   film.classList.remove('idle');
   if(!paused)hideControls=setTimeout(()=>film.classList.add('idle'),2600);
 }
 function sceneLabel(){
   if(!cinema)return;
   const n=stopIndex();
   $('chapter').textContent='Heliova  /  '+String(n+1).padStart(2,'0')+' — '+Flight.order.length;
   $('sceneName').textContent=mode===4?'Nearby Stars':$('title').textContent;
   $('filmPrev').disabled=n===0;$('filmNext').disabled=n===Flight.order.length-1;
   clearTimeout(hideCaption);
   film.classList.remove('dim');
   if(!paused)hideCaption=setTimeout(()=>film.classList.add('dim'),2800);
 }
 function pauseFilm(stop){
   paused=stop;dirty=true;
   if(stop&&endless())goal=logZoom;
   $('filmPlay').querySelector('use').setAttribute('href',stop?'#play':'#pause');
   $('filmPlay').title=stop?'Resume (Space)':'Pause (Space)';
   $('filmPlay').setAttribute('aria-label',stop?'Resume':'Pause');
   reveal();sceneLabel();syncMusic();
 }
 function setClean(value){
   clean=value;document.body.classList.toggle('clean',clean);
   $('clean').setAttribute('aria-expanded',String(!clean));
   $('orient').hidden=true;
   $('clean').title=clean?'Show controls (H)':'Hide controls (H)';
   $('clean').setAttribute('aria-label',$('clean').title);dirty=true;
 }
 async function fullscreen(){
   try{
     if(document.fullscreenElement)await document.exitFullscreen();
     else await document.documentElement.requestFullscreen();
   }catch{note('Fullscreen unavailable. You can keep watching in this window.')}
 }
 function screenState(){
   const full=!!document.fullscreenElement;
   for(const el of [$('fullscreen'),$('filmFull')]){
     el.hidden=!document.fullscreenEnabled;
     el.title=full?'Exit fullscreen':'Fullscreen';el.setAttribute('aria-label',el.title);
   }
   if(cinema&&startedFull&&!full)leaveCinema();
   startedFull=cinema&&full;
 }
 function startCinema(gesture,flyThrough=false){
   if(cinema)return;
   restorePlay=play;restoreClean=clean;priorMusic=music;
   cinema=true;film.hidden=false;document.body.classList.add('cinema');
   startedFull=!!document.fullscreenElement;
   setClean(true);play=!reduced;path=0;
   if(flyThrough){
     visit(3,14);
     ease=1;
     saveRoute('flythrough');
   }else visit(0,3);
   setTour(true);
   if(gesture&&score.src&&!muted)music=true;
   pauseFilm(reduced);
   if(!gesture&&score.src&&!music)note('Press M or tap the sound button for music');
   if(gesture&&!startedFull&&document.fullscreenEnabled)fullscreen();
 }
 function leaveCinema(){
   if(!cinema)return;
   cinema=false;paused=false;film.hidden=true;document.body.classList.remove('cinema');
   clearTimeout(hideControls);clearTimeout(hideCaption);
   setClean(restoreClean);setTour(false);travel=null;play=restorePlay;motion();
   music=priorMusic&&!muted;syncMusic();
   if(startedFull&&document.fullscreenElement)fullscreen();
   startedFull=false;
   if(location.hash==='#cinema'||location.hash==='#flythrough')saveRoute(destination());
   $(clean?'clean':'cinema').focus({preventScroll:true});
 }
 function stepFilm(delta){
   const stop=Flight.order[stopIndex()+delta];
   if(!stop)return;
   if(delta===1&&!paused&&!travel)advance();
   else{visit(...stop);setTour(true);ease=1;sceneLabel()}
   reveal();
 }
 $('cinema').onclick=()=>startCinema(true);
 $('filmExit').onclick=leaveCinema;
 $('filmPlay').onclick=()=>pauseFilm(!paused);
 $('filmPrev').onclick=()=>stepFilm(-1);
 $('filmNext').onclick=()=>stepFilm(1);
 $('fullscreen').onclick=$('filmFull').onclick=fullscreen;
 document.addEventListener('fullscreenchange',screenState);screenState();
 addEventListener('pointermove',reveal);
 film.addEventListener('focusin',reveal);
 film.addEventListener('click',e=>{
   if(e.detail>0)e.target.closest('button')?.blur();
   reveal();
 });
 $('photo').onclick=()=>{
   const c=document.createElement('canvas');c.width=sky.width;c.height=sky.height;
   const g=c.getContext('2d');
   if(!lensCanvas.hidden)g.drawImage(lensCanvas,0,0);
   else{
     g.drawImage(sky,0,0);
     g.globalCompositeOperation=mode===3&&galaxy>=10&&galaxy<=12?'source-over':'screen';g.drawImage(layer,0,0);
     g.globalCompositeOperation='source-over';g.drawImage(display,0,0);if(!grains.hidden)g.drawImage(grains,0,0);
   }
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
   if(k==='c'){if(!e.repeat)cinema?leaveCinema():startCinema(true)}
   else if(k==='l'){if(!e.repeat)chooseTrack()}
   else if(k==='m'){if(!e.repeat)toggleMusic()}
   else if(k==='f'){if(!e.repeat&&document.fullscreenEnabled)fullscreen()}
   else if(cinema){
     if(k==='escape'||k==='h')leaveCinema();
     else if(k===' '){if(!e.repeat)pauseFilm(!paused)}
     else if(k==='arrowright'||k==='arrowleft')stepFilm(k==='arrowright'?1:-1);
     else if(k==='='||k==='+')changeZoom(1.2);
     else if(k==='-')changeZoom(1/1.2);
     else if(k==='r'){pendingZoom=zoomVelocity=goal=logZoom=0;dirty=true}
     else return;
   }
   else if(k==='h'||(!clean&&k==='escape'))$('clean').click();else if(k===' ')$('motion').click();else if(k==='r')reset();
   else if(k==='='||k==='+')changeZoom(1.2);else if(k==='-')changeZoom(1/1.2);
   else if(k==='4')visit(3,14);
   else if(/^[1235]$/.test(k))visit(Number(k)-1);
   else if(k==='arrowleft'||k==='arrowright'){
      const d=k==='arrowright'?1:-1;
      if(mode===4){
        if(gaia){const n=stellarRows.length-Stellar.hygCount;visit(4,Stellar.hygCount+((Math.max(0,star-Stellar.hygCount)+d+n)%n),true)}
        else{const list=Stellar.featured;visit(4,list[(Math.max(0,list.indexOf(star))+d+list.length)%list.length]);}
      }else if(mode<2)visit(0,(target+d+10)%10);else{const i=(currentGalaxy()+d+catalogue.length)%catalogue.length;visit(i?3:2,i)}
   }else return;
   e.preventDefault();
 });
 addEventListener('resize',resize);
 display.addEventListener('webglcontextlost',e=>{e.preventDefault();note('Graphics interrupted. Refresh to restart the atlas.')});
 setupGuide(visit,()=>mode===4?10+catalogue.length+star:mode>=2?10+currentGalaxy():target,catalogue);
 function route(){
   if(typeof Explore!=='undefined'&&Explore.active()){location.reload();return}
   const slug=location.hash.slice(1).toLowerCase();
   const world=bodies.findIndex(b=>b.name.toLowerCase()===slug);
   const id=catalogue.findIndex((g,i)=>nameKey(i)===slug);
   const local=/^stars(?:-(\d+))?$/.exec(slug);
   const gdr=/^gaia(?:-(\d+))?$/.exec(slug);
   if(slug==='cinema'||slug==='flythrough'){
     if(cinema)leaveCinema();
     startCinema(false,slug==='flythrough');
     return;
   }
   if(cinema)leaveCinema();
   if(slug==='tour'){visit(0,3);setTour(true)}
   else if(slug==='infinite'||slug==='deep-space')visit(3,14);
   else if(slug==='solar-system')visit(1);
   else if(local)visit(4,Neighbors[+local[1]]?+local[1]:0,false);
   else if(gdr&&Stellar.gaiaIds.size)visit(4,Stellar.gaiaIds.get(gdr[1])??0,true);
   else if(slug==='milky-way')visit(2);
   else if(id>0)visit(3,id);
   else visit(0,world<0?3:world);
 }
 window.addEventListener('hashchange',route);
 $('loading').hidden=true;setClean(true);motion();resize();route();requestAnimationFrame(frame);loadNebula();loadGalaxies();
})().catch(error=>{
 console.error(error);
 (document.getElementById('load3')||document.getElementById('loading')).textContent=location.protocol==='file:'?'Open the offline edition or serve the source over localhost.':'Could not load the atlas. Check your connection and refresh.';
});

function setupGuide(visit,current,catalogue){
 const dialog=document.createElement('dialog');
 dialog.id='explorer';
 dialog.setAttribute('aria-labelledby','panelTitle');
 dialog.innerHTML=`<button id="dismiss" aria-label="Close panel">×</button>
 <small>HELIOVA &nbsp; / &nbsp; FIELD GUIDE</small><h2 id="panelTitle"></h2>
 <section id="answers" aria-live="polite"></section>
 <form id="askForm"><input aria-label="Ask about a world, star or galaxy" maxlength="120" placeholder="Try “Mars” or “M31”" required><button>Ask</button></form>`;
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
   go:()=>visit(0,b.id)})).concat(catalogue.map(([name,alias,story,distance,type],i)=>({
    name,alias:i>=4?null:i?alias.replace('Messier ','M'):'our galaxy',
    text:i>=4?story:story+' '+type+(i?' · '+distance:' · Local Group')+'.',go:()=>visit(i?3:2,i)
   })));
 const normalize=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 Stellar.rows.forEach(([name],i)=>entries.push({name,star:true,search:normalize(name),
   text:(i>=Stellar.hygCount?'Gaia DR3':'HYG')+' star catalogue · '+Stellar.distance(i).toFixed(2)+' light-years from the Sun.',go:()=>visit(4,i)}));
 const extras=[{name:'Orion’s Belt',id:29,alias:'orion belt',text:'Alnitak, Alnilam and Mintaka form the belt of Orion.'},
   {name:'Heart Nebula',id:49,alias:'IC 1805',text:'Ionized gas surrounds the young star cluster Melotte 15.'},
   {name:'North America Nebula',id:50,alias:'NGC 7000',text:'Dark dust shapes the edge of this glowing cloud in Cygnus.'},
   {name:'Meteor shower',id:52,alias:'meteors',text:'A simulated view above the atmosphere of Earth.'},
   {name:'Saturn’s rings',id:53,alias:'ring flight',text:'Fly just above the ice particles in the ring plane.'},
   ...Atlas.orion.map(s=>({...s,text:s.kind+' · about '+s.ly.toLocaleString('en-US')+' light-years away.'})),
   ...Atlas.moons.filter(m=>m.id!==4).map(m=>({...m,text:Atlas.bodies[m.parent].name+' moon · '+m.period+' days per orbit.'}))];
 for(const x of extras)entries.push({name:x.name,alias:x.alias,text:x.text,go:()=>{location.hash=Navigator3D.slugs[x.id]}});
 function respond(q){
   const words=' '+q.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ';
   const found=entries.filter(e=>e.star?words.trim()===e.search:[e.name,e.alias].some(n=>n&&words.includes(' '+normalize(n)+' ')));
   if(/\b(biggest|largest|sabse bada) planet\b/.test(words))found.push(entries[6]);
   if(/\bred planet\b/.test(words))found.push(entries[5]);
   if(/\b(closest|nearest) (planet )?to (the )?sun\b/.test(words))found.splice(0,found.length,entries[1]);
   if(/\b(this|here|current)\b/.test(words)&&!found.length)found.push(entries[current()]);
   if(!found.length){
     line('Choose a destination or ask by name. This guide uses local atlas facts.');
     entries.slice(0,10+catalogue.length).concat(Stellar.featured.map(i=>entries[10+catalogue.length+i])).forEach(e=>button(e.name,()=>respond(e.name)));return;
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
   ['Earth and Mars','Orion’s Belt','Sirius','M31','Black Hole','Cosmic Web','Featured destinations'].forEach(q=>button(q,()=>respond(q)));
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
