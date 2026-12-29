const test=require('node:test'),assert=require('node:assert/strict');
const A=global.Atlas=require('../atlas');
const H=global.Neighbors=require('../neighbors');
global.GaiaPacked=require('../gaiadata');
const Gaia=global.Gaia=require('../gaia');
const Stellar=require('../stars');

test('Gaia DR3 records preserve identifiers and finite coordinates',()=>{
 assert.equal(Gaia.rows.length,12000);
 assert.equal(new Set(Gaia.rows.map(r=>r[7])).size,12000);
 assert.ok(Gaia.rows.every(r=>/^\d{15,20}$/.test(r[7])&&r.slice(1,5).every(Number.isFinite)&&Math.hypot(...r.slice(1,4))<=100.01));
 assert.equal(Stellar.hygCount,3934);
 assert.equal(Stellar.rows[H.length][7],Gaia.rows[0][7]);
 assert.equal(Stellar.gaiaIds.get(Gaia.rows[0][7]),H.length);
 assert.throws(()=>Gaia.decode('AA=='),/Invalid Gaia/);
});
test('AU mode preserves relative semimajor axes and periods',()=>{
 A.planets.forEach((id,i)=>{
  const r1=A.orbit(i,0,0,true),r2=A.orbit(i,0,Math.PI,true);
  assert.ok(Math.abs((Math.hypot(...r1)+Math.hypot(...r2))/2-A.bodies[id].au/A.bodies[9].au)<1e-10);
  assert.ok(A.orbit(i,42,undefined,true).every((n,j)=>Math.abs(n-A.orbit(i,42+A.bodies[id].period,undefined,true)[j])<1e-10));
 });
});
test('Gaia projection keeps selected source centered at mobile quality',()=>{
 const ctx={createRadialGradient:()=>({addColorStop(){}}),fillRect(){},arc(){},fill(){},beginPath(){},stroke(){},save(){},restore(){},drawImage(){}};
 const old=global.document;global.document={createElement:()=>({getContext:()=>ctx})};
 try{
  const i=H.length+3,view=Stellar.draw(ctx,200,300,160,Stellar.xyz[i],i,0,.42,1,true,.7);
  assert.deepEqual(view.hits.find(h=>h[3]===i).slice(0,2),[200,300]);
  assert.ok(view.hits.every(h=>h[3]===0||h[3]>=H.length));
 }finally{global.document=old}
});
