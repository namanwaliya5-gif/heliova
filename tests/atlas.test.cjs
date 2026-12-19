const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const A=require('../atlas.js');
global.Atlas=A;
const cosmic=require('../cosmos.js');
const gfx=require('../worlds.js');
test('10 worlds, 8 planetary orbits and local maps',()=>{
 assert.equal(A.bodies.length,10);
 assert.equal(new Set(A.planets).size,8);
 for(const map of [...gfx.extras,...A.bodies.map(b=>b.map),'stars_milky_way.jpg']){
  assert.ok(fs.statSync(path.resolve(__dirname,'../maps/',map)).size>1024);
 }
});
test('Kepler solver residual stays below 1e-10 radians',()=>{
 for(const [e] of A.elements)for(let m=-7;m<7;m+=.1){
   const E=A.solve(m,e);
   assert.ok(Math.abs(E-e*Math.sin(E)-m)<1e-10);
 }
});
test('each planet returns to its start after a sidereal period',()=>{
 A.planets.forEach((id,i)=>{
  const first=A.orbit(i,28),last=A.orbit(i,28+A.bodies[id].period);
  assert.ok(first.every((v,k)=>Math.abs(last[k]-v)<1e-10));
 });
});
test('camera preserves 3D lengths',()=>{
 for(let t=-2;t<2;t+=.1)assert.ok(Math.abs(Math.hypot(...A.project([3,4,0],t,t/2))-5)<1e-10);
});
test('stellar disks are deterministic and have depth',()=>{
 for(let i=0;i<4;i++){
   const a=cosmic.field(i,150);
   assert.deepEqual(a,cosmic.field(i,150));assert.ok(a.every(Number.isFinite));
   assert.ok(a.some((n,j)=>j%7===2&&n>.01));
 }
});
