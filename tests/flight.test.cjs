const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const A = global.Atlas = require('../atlas');
global.Cosmos = require('../cosmos');
const F = require('../flight');
const B = require('../beyond');

test('a reverse scroll near a stop cannot snap the moving camera forward',()=>{
 const j={route:F.zoomRoute(0,3),at:.96,to:1.3,velocity:.75};
 F.steer(j,-.005);F.follow(j,1/60);
 assert.ok(j.at<.96);
});

test('tour visits every planet, stellar remnants and structures before speculation', () => {
  const names = Cosmos.catalogue.concat(B.catalogue).map(g => g[0]);
  const visited = [];
  for (let stop = [0,3]; stop; stop = F.next(...stop)) {
    const [mode,id] = stop;
    assert.ok(visited.length < 30, 'unexpected loop');
    const label = mode === 0 ? A.bodies[id].name : mode === 1 ? 'Solar System'
      : mode === 4 ? 'Stars' : names[id];
    assert.ok(label && !visited.includes(label));
    visited.push(label);
  }
  assert.deepEqual(visited, ['Earth','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune',
    'Solar System','Stars','Nebula','Neutron Star','Black Hole','Milky Way','Andromeda','Triangulum',
    'Whirlpool','Local Group','Galaxy Cluster','Supercluster','Cosmic Web','Observable Universe',
    'Wormhole','Multiverse','Infinite Deep Space']);
  assert.deepEqual(F.next(0,4), [0,3]);
  assert.equal(B.catalogue[5][5], 'Speculative');
  assert.equal(B.catalogue[8][5], 'Speculative');
});

test('high magnification is reversible in every mode without unbounded geometry', () => {
  for (const mode of [0,1,2,3,4]) {
    let log = 0;
    for(let i=0;i<5000;i++) {
      const prev = log;
      log = F.shift(log,1.31);
      assert.ok(log > prev);
      const lens = F.lens(log,mode,1);
      assert.ok(lens.optical >= 1 && Number.isFinite(lens.optical));
      assert.ok(Number.isFinite(lens.span) && lens.span >= 0);
    }
    assert.doesNotMatch(F.label(log),/Infinity|NaN/);
    for(let i=0;i<5000;i++)log = F.shift(log,1/1.31);
    assert.ok(Math.abs(log)<1e-9);
    for(const factor of [NaN,0,Infinity,-1])assert.equal(F.shift(0,factor),0);
    const lens=F.lens(Math.log(1024),mode,0);
    assert.ok(Math.abs(lens.optical/lens.span-1024)<1e-9);
  }
  assert.equal(F.lens(-10000,3,9).optical,1);
  assert.ok(F.lens(-10000,3,9).depth>7000);
});

test('fly-by keeps a visible body, with smooth continuous arrival and departure', () => {
  let prev = F.pose(0);
  assert.equal(prev.depart,1);
  for(let i=1;i<=100;i++){
    const p=F.pose(i/100);
    assert.ok(p.arrive>=prev.arrive && p.depart<=prev.depart);
    assert.ok(p.arrive+p.depart>.55 && p.arrive-prev.arrive<.03);
    prev=p;
  }
  assert.equal(prev.arrive,1);
  assert.equal(prev.depart,0);
});

test('all deep scenes render finite geometry, including remote multiverse layers', () => {
  const old=global.document;
  let draws=0,stack=0;
  const ctx=new Proxy({}, {get(_,key) {
    return (...args)=>{
      for(const x of args)if(typeof x==='number')assert.ok(Number.isFinite(x));
      if(key==='save')stack++;
      if(key==='restore')stack--;
      if(key==='drawImage'||key==='stroke'||key==='fillRect')draws++;
      if(key==='createRadialGradient'||key==='createLinearGradient')return {addColorStop(){}};
    };
  }});
  global.document={createElement(){return {getContext:()=>ctx}}};
  try{
    for(let i=4;i<=14;i++){
      const before=draws;
      B.draw(ctx,i,200,140,120,.5,.2,.7,0);
      assert.ok(draws>before);
      assert.equal(stack,0);
    }
    for (const depth of [5.99,6,1000,500000.5]){
      const before=draws;
      B.draw(ctx,9,200,140,120,.2,.3,.7,depth);
      assert.ok(draws-before>20 && draws-before<14000);
    }
  }finally{global.document=old}
});

test('new scripts are available in the offline packer and load before app startup', () => {
  const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
  for(const name of ['beyond','flight']){
    assert.match(html,new RegExp('<script src="'+name+'[.]js[?]v=[0-9]+"></script>'));
    assert.ok(html.indexOf(name+'.js') < html.indexOf('app.js'));
  }
});

test('the pullback keeps all planets and matches both ends without an Earth duplicate',()=>{
 const Solar=require('../solar');
 const pen=new Proxy({createRadialGradient:()=>({addColorStop(){}})},{get:(obj,k)=>obj[k]??(()=>{})});
 for(const physical of [false,true])for(const id of A.planets){
   const args=[pen,510,350,280,5.6,.59,6408,false,physical];
   const before={id,q:0,x:574,y:334,r:212};
   const normal=Solar.scene(...args);
   let prev;
   for(let k=0;k<=80;k++){
     const points=Solar.scene(...args,{...before,q:F.pose(k/80).q});
     assert.equal(points.length,9);assert.equal(new Set(points.map(p=>p.id)).size,9);
     const curr=points.find(p=>p.id===id);
     if(k===0)assert.ok(Math.hypot(curr.x-574,curr.y-334,curr.ri-212)<1e-8);
     if(prev)assert.ok(curr.ri<=prev.ri&&Math.hypot(curr.x-prev.x,curr.y-prev.y)<20);
     if(k===80)assert.deepEqual(points,normal);
     if(k>0)assert.ok(points.every(p=>p.ri>0));
     prev=curr;
   }
 }
});

test('distant sectors have stable locations, mixed stellar colours and distinct galaxies',()=>{
 const first=B.sector(-17);
 for(const i of [0,5,14,33,1e4,1e7,2**32,2**43,2**45,-1e9])B.sector(i);
 assert.deepEqual(B.sector(-17),first);
 assert.notDeepEqual(B.sector(9)[0],B.sector(2**32+9)[0]);
 assert.equal(new Set(first.map(p=>p[7])).size,3);
 assert.ok(new Set(first.filter(p=>p[7]==='star').map(p=>p[8])).size>=6);
});

test('the deep field fills the sky and retraces its filaments after cache eviction',()=>{
 const before=global.document;
 const W=320,H=180;
 let frame;
 const ctx=new Proxy({
   canvas:{width:W,height:H},
   getTransform:()=>({a:1,b:0,c:0,d:1,e:W/2,f:H/2}),
   createImageData:(w,h)=>({data:new Uint8ClampedArray(4*w*h)}),
   putImageData:img=>{frame=img.data.slice()},
   createRadialGradient:()=>({addColorStop(){}})
 },{get:(obj,k)=>obj[k]??(()=>{})});
 const field=depth=>{
   frame=null;
   B.draw(ctx,14,W/2,H/2,75,.2,.28,1,depth);
   assert.ok(frame&&frame.length===4*W*H);
   assert.ok(frame.filter((b,i)=>i%4===0&&b>15).length>1800);
   return frame;
 };
 try{
   global.document={createElement:()=>({getContext:()=>ctx})};
   const a=field(.84);
   assert.notDeepEqual(field(1.25),a);
   field(20000);
   assert.deepEqual(field(.84),a);
 }finally{global.document=before}
});
