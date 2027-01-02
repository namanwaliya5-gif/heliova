const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const C=require('../cinema'),F=require('../flight'),A=global.Atlas=require('../atlas');

test('Cinema camera stays finite and eases to rest across the whole flight',()=>{
 for(const [mode,id] of F.order){
   const duration=C.duration(mode,id);
   let prev=C.camera(mode,id,0);
   assert.deepEqual(C.camera(mode,id,-1),prev);
   for(let k=1;k<=240;k++){
     const p=C.camera(mode,id,duration*k/240);
     for(const key in p)assert.ok(Math.abs(p[key]-prev[key])<.011);
     assert.ok(p.scale>.7&&p.scale<1.85);
     prev=p;
   }
   assert.deepEqual(C.camera(mode,id,duration+10),prev);
 }
 assert.ok(C.duration(0,6)>C.duration(0,1));
 assert.ok(C.duration(0,7)>C.duration(0,2));
});
test('foreground particles remain bounded on a narrow screen at high speed',()=>{
 const field=C.starfield(A.random(936));
 for(const mobile of [true,false]){
   let count=0;
   const g={save(){},restore(){},beginPath(){},stroke(){count++},
     moveTo(x,y){assert.ok(x>=0&&x<=390&&y>=0&&y<=844)},
     lineTo(x,y){assert.ok(Number.isFinite(x+y))}};
   field(g,390,844,10987.42,2,mobile);
   assert.ok(count>5&&count<=(mobile?300:780));
 }
});

// Execute the actual input handlers and frame loop with a controlled clock.
// Unit tests for the separate renderers cover geometry and catalogue data.
async function runAtlas(hash='',reduced=false,solarScene=()=>[]){
 const handlers={},frames=[],elements={},html=read('index.html');
 let earthRadius,paints=0;
 const location={protocol:'https:',hash};
 const listen=(name,fn)=>{handlers[name]=fn};
 const noop=()=>{};
 const pen=new Proxy({},{get:(o,k)=>o[k]??noop});
 function element(){
   const classes=new Set();
   classes.toggle=(k,on)=>on?classes.add(k):classes.delete(k);
   classes.remove=k=>classes.delete(k);
   return {style:{},classList:classes,addEventListener:noop,clientWidth:1366,clientHeight:768,
     setPointerCapture:noop,getContext:()=>pen,append:noop,replaceChildren:noop,animate:noop,before:noop,focus:noop,
     setAttribute(k,v){this[k]=v},getAttribute(k){return this[k]},querySelector:element,
     paused:true,async play(){this.paused=false},pause(){this.paused=true},
     click(){this.onclick()},closest:()=>null};
 }
 for(const [,id] of (html+read('app.js')).matchAll(/ id="([^"]+)"/g))elements[id]=element();
 elements.space.addEventListener=listen;
 elements.score.src=html.match(/<audio id="score"[^>]* src="([^"]+)"/)[1];
 elements.manual.close=()=>{elements.manual.open=false};
 const urls=[];
 elements.track.click=()=>{elements.track.called=true};
 const doc={body:element(),getElementById:id=>elements[id],querySelector:q=>q==='dialog[open]'?null:element(),
   querySelectorAll:()=>[],createElement:element,createTextNode:element,addEventListener:listen,fullscreenEnabled:true,
   async exitFullscreen(){doc.fullscreenElement=null;handlers.fullscreenchange()},
   documentElement:{async requestFullscreen(){doc.fullscreenElement=this;handlers.fullscreenchange()}}};
 const ctx=vm.createContext({
   console,performance,document:doc,location,URL:{createObjectURL:file=>{urls.push(file);return 'blob:track'},revokeObjectURL:noop},history:{replaceState(_a,_b,url){location.hash=url}},
   Image:class{set src(_v){this.onload()}},matchMedia:q=>({matches:reduced&&q.includes('reduced-motion')}),
   requestAnimationFrame:fn=>frames.push(fn),devicePixelRatio:1,setTimeout:noop,clearTimeout:noop,
   addEventListener:listen,setInterval:noop,Atlas:A,Neighbors:[["Sol"]],Flight:F,Cinema:C,Rings:{approach:require('../rings').approach,create:()=>noop},
   GPU:{extras:[],renderer:()=>({clear(){paints++},draw(id,x,y,r){if(id===3)earthRadius=r}})},Solar:{scene:solarScene},
   Cosmos:{catalogue:require('../cosmos').catalogue,sky:noop,glow:noop,disk:noop,file:i=>i,install:noop},
   Beyond:{catalogue:require('../beyond').catalogue,draw:noop,install:noop},
   Stellar:{rows:[['Sol',0,0,0,1,1,'G']],xyz:[[0,0,0]],featured:[0],tone:['255,255,255'],glyph:element,
     hygCount:1,distance:()=>0,gaiaIds:new Map(),draw:()=>({labels:[],hits:[]})}
 });
 ctx.window=ctx;
 await vm.runInContext(read('app.js'),ctx);
 let time=0;
 const frame=(n=1,ms=100)=>{while(n--)for(const fn of frames.splice(0))fn(time+=ms)};
 const wheel=(deltaY,deltaMode=0)=>handlers.wheel({deltaY,deltaMode,preventDefault:noop});
 const key=key=>handlers.keydown({key,target:doc.body,preventDefault:noop});
 frame();
 assert.equal(elements.loading.hidden,true);
 return {e:elements,frame,key,doc,location,wheel,radius:()=>earthRadius,paints:()=>paints};
}

test('classic zoom eases in at each refresh rate and keeps painting between wheel samples',async()=>{
 for(const hz of [30,60,120,144]){
   const {wheel,frame,radius,paints}=await runAtlas('#earth');
   frame(8);
   const base=radius(),before=paints(),tick=()=>frame(1,1000/hz);
   wheel(-100);tick();const first=radius();tick();const second=radius();
   assert.equal(paints(),before+2);
   assert.ok(first>base&&second-first>first-base);
   frame(hz,1000/hz);
   assert.ok(Math.abs(radius()/base-Math.exp(.18))<1e-8);
   if(hz>=60)assert.ok((first-base)/(radius()-base)<.1);
 }
});

test('a short wheel reversal immediately brakes a close-up and reset clears any motion',async()=>{
 const {wheel,frame,radius,key}=await runAtlas('#earth');
 frame(8);const base=radius();
 wheel(-100);frame(1,80);const enlarged=radius();
 assert.ok(enlarged>base&&enlarged<base*1.05);
 wheel(5);frame(1,16);
 assert.ok(radius()<enlarged&&radius()>base);
 key('r');frame(30,16);assert.equal(radius(),base);
});

test('a pinch through 1× keeps the existing magnification until the pullback reaches orbit',async()=>{
 let q;
 const {e,frame,radius,wheel,location}=await runAtlas('#earth',false,(...args)=>{
   q=args.at(-1)?.q;return [];
 });
 frame(8);const base=radius();
 wheel(-100);frame(60,16);const enlarged=radius();
 const point=(pointerId,clientX)=>({pointerId,clientX,clientY:200,target:e.space,button:0});
 e.space.onpointerdown(point(1,20));e.space.onpointerdown(point(2,320));
 e.space.onpointermove(point(2,220));
 frame(1,16);
 assert.ok(radius()<enlarged&&radius()>base);
 assert.equal(location.hash,'#earth');
 frame(90,16);
 assert.ok(q>0&&q<1);
 assert.equal(location.hash,'#solar-system');
});

test('one wheel notch pulls away from Earth even when motion is paused',async()=>{
 let q;
 const {key,wheel,frame}=await runAtlas('#earth',false,(...args)=>{q=args.at(-1)?.q;return []});
 frame(8);key(' ');wheel(6,1);frame(60,16);
 assert.ok(q>.02&&q<.1);
 const before=q;
 wheel(-1);frame(1,16);
 assert.ok(q<before);
});

test('two fingers moving together cause no zoom and reset discards queued input',async()=>{
 const {e,frame,key,radius,wheel,location}=await runAtlas('#earth');
 frame(8);const base=radius();
 const point=(pointerId,clientX)=>({pointerId,clientX,clientY:200,target:e.space,button:0});
 e.space.onpointerdown(point(1,100));e.space.onpointerdown(point(2,300));
 e.space.onpointermove(point(1,120));e.space.onpointermove(point(2,320));
 frame(50,16);
 assert.equal(location.hash,'#earth');assert.equal(radius(),base);
 wheel(-80);key('r');frame(50,16);
 assert.equal(radius(),base);
});

test('reduced motion in the classic atlas applies one wheel event without easing',async()=>{
 const {frame,wheel,radius}=await runAtlas('#earth',true);
 const base=radius();
 wheel(-6,1);frame(1,16);
 const end=radius();
 assert.ok(Math.abs(end/base-Math.exp(96*.0018))<1e-8);
 frame(20,16);assert.equal(radius(),end);
});

test('Cinema toggles music and fullscreen, freezes midway, reaches all stops and restores the atlas',async()=>{
 const {e,frame,key,doc,location}=await runAtlas();
 assert.ok(e.score.paused);
 key('l');assert.equal(e.track.called,true);
 e.track.files=[{name:'Local Track.mp3'}];e.track.onchange();
 assert.equal(e.score.src,'blob:track');
 e.cinema.click();frame(44);
 assert.equal(location.hash,'#cinema');
 assert.ok(doc.fullscreenElement);assert.ok(!e.score.paused);
 assert.equal(e.title.textContent,'Mercury');
 key(' ');frame(130);assert.equal(e.title.textContent,'Mercury');assert.ok(e.score.paused);
 key(' ');assert.ok(!e.score.paused);
 key('m');assert.ok(e.score.paused);
 const visited=new Set(['Earth']);
 for(let i=0;i<2400;i++){frame();visited.add(e.sceneName.textContent)}
 assert.equal(visited.size,25);
 assert.ok(visited.has('Saturn')&&visited.has('Black Hole')&&visited.has('Milky Way'));
 assert.equal(e.sceneName.textContent,'Infinite Deep Space');assert.equal(e.speculation.hidden,false);
 assert.match(e.magnification.textContent,/^∞ [1-9]/);
 await doc.exitFullscreen();assert.equal(e.film.hidden,true);
 assert.equal(location.hash,'#infinite-deep-space');assert.ok(e.score.paused);
});
test('shared Cinema links never request fullscreen or play sound without an input',async()=>{
 const {e,frame,key,location,doc}=await runAtlas('#cinema',true);
 frame(160);assert.equal(e.title.textContent,'Earth');
 assert.ok(!doc.fullscreenElement&&e.score.paused);
 e.filmNext.click();frame();assert.equal(e.title.textContent,'Mercury');
 e.filmPrev.click();frame();assert.equal(e.title.textContent,'Earth');
 key('Escape');assert.equal(location.hash,'#earth');assert.equal(e.film.hidden,true);
});

test('manual zoom can stop and reverse between the Milky Way and Andromeda',async()=>{
 const {e,frame,location}=await runAtlas('#milky-way');
 frame(10);
 for(let k=0;k<3;k++)e.zoomOut.click();
 frame(28);
 const middle=e.magnification.textContent;
 assert.match(middle,/^\d+%$/);
 frame(45);assert.equal(e.magnification.textContent,middle);
 for(let k=0;k<3;k++)e.zoomIn.click();
 frame(28);assert.equal(location.hash,'#milky-way');assert.equal(e.magnification.textContent,'1×');
});
test('the infinite field stays reversible and can cross zero without changing view',async()=>{
 const {e,frame,location}=await runAtlas('#infinite');
 for(let i=0;i<32;i++)e.zoomOut.click();frame(24);
 assert.equal(location.hash,'#infinite-deep-space');assert.match(e.magnification.textContent,/^∞ 12/);
 for(let i=0;i<32;i++)e.zoomIn.click();frame(24);
 assert.equal(e.magnification.textContent,'∞ 0');
});
test('Saturn keeps a thin distant ring, then resolves into orbiting particles',()=>{
 const R=require('../rings');
 assert.equal(R.approach(1,.38,.32).resolved,0);
 assert.equal(R.approach(8,.38,.32).resolved,1);
 assert.ok(R.speed(1.35)>R.speed(2.2));
 for(let i=0;i<40;i++){
   const pt=R.project(1.75,i,.001,.4,.32);
   assert.ok(Math.abs(Math.hypot(...pt)-Math.hypot(1.75,.001))<1e-9);
 }
});

test('zooming out of Stars follows the same route as Cinema',async()=>{
 const {e,frame,location}=await runAtlas('#stars');
 for(const id of ['nebula','neutron-star','black-hole']){
   for(let i=0;i<5;i++)e.zoomOut.click();
   frame(38);assert.equal(location.hash,'#'+id);
 }
});

test('M31 has a repeatable field of violet lights at different projected depths',()=>{
 const cosmos=require('../cosmos');
 function render(id,yaw){
   const pts=[];
   const ctx={save(){},restore(){},translate(){},scale(){},rotate(){},
     createRadialGradient(){return {addColorStop(){}}},
     fillRect(x,y,w,h){if(this.fillStyle==='#cab3ff')pts.push([x,y,w,h])}};
   cosmos.disk(ctx,id,0,0,300,yaw,.3,-.44);
   return pts;
 }
 const before=render(1,0),after=render(1,.4);
 assert.ok(before.length>100&&before.some(p=>p[0]<0)&&before.some(p=>p[0]>0));
 assert.deepEqual(before,render(1,0));
 assert.notEqual(after[0][0]-before[0][0],after[1][0]-before[1][0]);
 assert.equal(render(0,0).length,0);
});

test('fast scrolling through the star field cannot skip the nebula or remnants',async()=>{
 const {e,frame,location}=await runAtlas('#solar-system');
 const stops=new Set([location.hash]);
 for(let i=0;i<34;i++){
   e.zoomOut.click();frame(3);stops.add(location.hash);
 }
 frame(42);
 assert.deepEqual([...stops].slice(0,7),['#solar-system','#stars','#nebula','#neutron-star','#black-hole','#milky-way','#andromeda']);
 for(let i=0;i<36;i++){e.zoomIn.click();frame(3)}
 frame(40);assert.equal(location.hash,'#solar-system');
});

test('zooming from any planet keeps the system next and reverses to that planet',async()=>{
 for(const id of A.planets){
   const slug='#'+A.bodies[id].name.toLowerCase();
   const {e,frame,location}=await runAtlas(slug);
   for(let j=0;j<3;j++)e.zoomOut.click();
   frame(27);
   assert.equal(location.hash,'#solar-system');
   assert.match(e.magnification.textContent,/^\d+%$/);
   for(let j=0;j<2;j++)e.zoomOut.click();
   frame(27);assert.equal(e.magnification.textContent,'1×');
   for(let j=0;j<5;j++)e.zoomIn.click();
   frame(40);assert.equal(location.hash,slug);
   assert.equal(e.magnification.textContent,'1×');
 }
});

test('endless cruise pauses, resumes and lets manual zoom take control',async()=>{
 const {e,frame,location}=await runAtlas('#infinite-deep-space');
 e.jump.click();frame(140);
 const first=e.magnification.textContent;
 assert.match(first,/^∞ [1-9]/);
 e.jump.click();frame(80);assert.equal(first,e.magnification.textContent);
 e.jump.click();frame(90);assert.notEqual(first,e.magnification.textContent);
 e.zoomIn.click();frame(25);
 const second=e.magnification.textContent;
 frame(130);
 assert.equal(e.magnification.textContent,second);
 assert.equal(location.hash,'#infinite-deep-space');
});

test('a single bundled soundtrack starts on input, follows Cinema and can be restored',async()=>{
 const {e,frame,key}=await runAtlas();
 assert.ok(e.score.paused);
 const track=e.score.src;
 assert.equal(track,'audio/beyond-the-stars.mp3');
 assert.ok(read('index.html').includes('preload="none" loop'));
 assert.ok(fs.statSync(path.join(root,track)).size>100000);
 e.cinema.click();assert.ok(!e.score.paused);
 e.score.currentTime=13;frame(170);
 assert.equal(e.score.src,track);assert.equal(e.score.currentTime,13);
 key(' ');assert.ok(e.score.paused);key(' ');assert.ok(!e.score.paused);
 key('m');assert.ok(e.score.paused);
 key('Escape');e.cinema.click();assert.ok(e.score.paused);
 key('Escape');e.track.files=[{name:'My video.mp4'}];e.track.onchange();
 assert.equal(e.score.src,'blob:track');assert.equal(e.original.hidden,false);
 e.original.click();assert.equal(e.score.src,track);assert.equal(e.original.hidden,true);
});

test('zoom from Earth reaches the endless field with no fictional cutaway, then back',async()=>{
 const {e,frame,location}=await runAtlas('#earth');
 const seen=new Set();
 for(let i=0;i<105;i++){e.zoomOut.click();frame(7);seen.add(location.hash)}
 frame(50);
 assert.deepEqual([...seen].slice(0,3),['#solar-system','#stars','#nebula']);
 assert.ok(seen.has('#milky-way')&&seen.has('#andromeda')&&seen.has('#observable-universe'));
 assert.ok(!seen.has('#wormhole')&&!seen.has('#multiverse'));
 assert.equal(location.hash,'#infinite-deep-space');
 assert.match(e.magnification.textContent,/^∞ [1-9]/);
 for(let i=0;i<105;i++){e.zoomIn.click();frame(7)}
 frame(50);assert.equal(location.hash,'#earth');
});

test('galaxy flight starts directly in silent Cinema, pauses and exits to the same view',async()=>{
 const {e,frame,key,doc,location}=await runAtlas('#flythrough');
 assert.equal(location.hash,'#flythrough');
 assert.equal(e.sceneName.textContent,'Infinite Deep Space');
 assert.equal(e.speculation.hidden,false);
 assert.ok(e.score.paused&&!doc.fullscreenElement);
 frame(70);
 const at=e.magnification.textContent;
 assert.match(at,/^∞ [1-9]/);
 key(' ');frame(70);assert.equal(e.magnification.textContent,at);
 key(' ');frame(70);assert.notEqual(e.magnification.textContent,at);
 key('Escape');assert.equal(location.hash,'#infinite-deep-space');
 assert.ok(e.film.hidden&&e.score.paused);
});

test('the galaxy film respects reduced motion until play is selected',async()=>{
 const {e,frame,location}=await runAtlas('#flythrough',true);
 frame(100);assert.equal(e.magnification.textContent,'∞ 0');
 assert.equal(location.hash,'#flythrough');
 e.filmPlay.click();frame(90);assert.match(e.magnification.textContent,/^∞ [1-9]/);
 assert.ok(e.score.paused);
});

test('Earth opens without destination buttons and the eye reveals the controls',async()=>{
 const {e,doc,key,location}=await runAtlas('#earth');
 assert.doesNotMatch(read('index.html'),/id="(?:rail|views)"|data-mode=/);
 assert.ok(doc.body.classList.has('clean'));
 assert.ok(e.jump.hidden);
 assert.equal(e.where.textContent,'Earth');
 e.clean.click();
 assert.equal(e.clean['aria-expanded'],'true');
 assert.ok(!doc.body.classList.has('clean'));
 key('Escape');
 assert.ok(doc.body.classList.has('clean'));
 assert.equal(location.hash,'#earth');
});

test('tapping a planet in the orbital view moves through intermediate frames before arrival',async()=>{
 const scene=()=>[{id:5,x:815,y:420,ri:8,z:0,light:[0,0,1]}];
 const {e,frame,location}=await runAtlas('#solar-system',false,scene);
 frame(6);
 const touch={clientX:815,clientY:420,target:e.space,button:0,pointerId:1};
 e.space.onpointerdown(touch);
 e.space.onpointerup(touch);
 assert.equal(location.hash,'#solar-system');
 frame(5);
 assert.match(e.magnification.textContent,/^\d+%$/);
 frame(30);assert.equal(location.hash,'#mars');
 for(let n=0;n<5;n++)e.zoomOut.click();
 frame(30);assert.equal(location.hash,'#solar-system');
});

test('pinching from Earth travels into solar orbit without using destination buttons',async()=>{
 const {e,frame,location}=await runAtlas('#earth');
 const touch=(pointerId,clientX)=>({pointerId,clientX,clientY:300,target:e.space,button:0});
 e.space.onpointerdown(touch(1,100));e.space.onpointerdown(touch(2,600));
 e.space.onpointermove(touch(2,220));
 e.space.onpointerup(touch(2,220));e.space.onpointerup(touch(1,100));
 frame(32);
 assert.equal(location.hash,'#solar-system');
 assert.equal(e.magnification.textContent,'1×');
});
