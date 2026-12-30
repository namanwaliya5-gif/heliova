const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
const os=require('node:os');
const root=path.join(__dirname,'..');
const A=global.Atlas=require('../atlas');
const catalog=global.Neighbors=require('../neighbors');
const Stellar=require('../stars');
const C=global.Cosmos=require('../cosmos');
const S=require('../solar');
test('HYG positions, distance, photometry and quick destinations',()=>{
 assert.equal(catalog.length,3934);
 assert.ok(Stellar.featured.every(i=>i>=0));
 assert.ok(catalog.every((s,i)=>s[0]&&s.slice(1,5).every(Number.isFinite)&&Stellar.distance(i)<98));
 assert.equal(Stellar.distance(0),0);
 assert.equal(Stellar.distance(1).toFixed(2),'4.23');
 assert.equal(Stellar.distance(catalog.findIndex(s=>s[0]==='Sirius')).toFixed(2),'8.60');
 assert.ok(Math.abs(Stellar.magnitude(1.2,10)-1.2)<1e-8);
 assert.ok(Math.abs(Stellar.magnitude(1.2,100)-6.2)<1e-8);
});
test('stellar perspective keeps the destination centred and changes relative positions',()=>{
 const old=global.document;
 const ctx={createRadialGradient:()=>({addColorStop(){}}),fillRect(){},arc(){},fill(){},beginPath(){},stroke(){},save(){},restore(){},drawImage(){}};
 try{
   global.document={createElement:()=>({getContext:()=>ctx})};
   const render=(id,t)=>Stellar.draw(ctx,500,300,230,Stellar.xyz[id],id,t,.42,1);
   for(const i of Stellar.featured){
     const pts=render(i,0).hits;
     assert.ok(pts.length>20);
     assert.deepEqual(pts.find(h=>h[3]===i).slice(0,2),[500,300]);
   }
   assert.notDeepEqual(render(0,0).hits.find(h=>h[3]===1),render(0,1).hits.find(h=>h[3]===1));
 }finally{global.document=old}
});
test('sunward lighting changes phase across the camera plane',()=>{
 const camera=S.camera(500,300,220,.2,.38);
 const front=camera([0,.8,0]),back=camera([0,-.8,0]);
 assert.ok(front.perspective>back.perspective);
 assert.ok(front.light[2]<0&&back.light[2]>0);
 for(let i=0;i<8;i++){
   const point=A.orbit(i,6408),p=camera(point);
   assert.ok(Math.abs(Math.hypot(...p.light)-Math.hypot(...point))<1e-8);
   assert.ok((p.x-500)*p.light[0]<=0&&(p.y-300)*p.light[1]>=0);
 }
});
test('a standalone build contains the current stylesheet, scripts and both disc layers',()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'heliova-'));
 try{
   execFileSync(process.execPath,[path.join(root,'offline.cjs')],{cwd:tmp});
   const doc=fs.readFileSync(path.join(tmp,'Heliova.html'),'utf8');
   assert.doesNotMatch(doc,/<script src=|<link rel="stylesheet"/);
   assert.match(doc,/const Neighbors=/);
   assert.match(doc,/body\.clean/);
   const embedded=doc.match(/<audio id="score"[^>]+src="data:audio\/mpeg;base64,([^"]+)"/);
   assert.ok(embedded);
   assert.deepEqual(Buffer.from(embedded[1],'base64'),fs.readFileSync(path.join(root,'audio/beyond-the-stars.mp3')));
   for(let i=0;i<4;i++)assert.ok(doc.includes('"'+C.file(i)+'":"data:image/jpeg;base64,'));
 }finally{fs.rmSync(tmp,{recursive:true})}
});
