const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const A = global.Atlas = require('../atlas');
global.Cosmos = require('../cosmos');
const F = require('../flight');
const B = require('../beyond');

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
    'Wormhole','Multiverse']);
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
