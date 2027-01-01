const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../atlas'),stars=require('../neighbors'),D=require('../distances');
const rows=D.catalogue(A,stars);
function near(a,b){assert.ok(Math.abs(a/b-1)<1e-10,a+' vs '+b)}
test('Julian year, AU and parsec use astronomical units independent of the camera',()=>{
 near(D.C*365.25*86400,D.LY);
 near(D.LY,9460730472580.8);
 near(D.PC/D.LY,3.261563777167);
 assert.equal(D.lightTime(D.AU),'8 min 19 sec');
 assert.equal(D.lightTime(D.LY),'1 year');
 assert.equal(D.lightTime(D.parse('10 light years')),'10 years');
});
test('English, Hindi, decimals and Indian digit grouping produce equivalent results',()=>{
 for(const q of ['1','1 ly','one light year','1 light-year in km','एक प्रकाश वर्ष','१ लाइट ईयर','9,460,730,472,580.8 km'])near(D.parse(q),D.LY);
 for(const q of ['25 लाख प्रकाश वर्ष','२,५००,००० ly','2.5 million light years','25,00,000 ly','25 lakh ly'])near(D.parse(q),2.5e6*D.LY);
 near(D.parse('1 light minute'),D.C*60);near(D.parse('.5 AU'),D.AU/2);near(D.parse('1 pc'),D.PC);
 for(const q of ['','-5','0','900 abc','-10 ly','foo bar','Infinity','1,2 ly','NaN','123.4.5 ly']){
   assert.equal(D.parse(q),null);
   assert.ok(D.lookup(q,rows).every(r=>r.route),'text matches must be named objects, never numeric conversions');
 }
 assert.equal(D.lookup('-10 ly',rows).length,0);
});
test('every HYG target has finite positive light travel time and a working route',()=>{
 assert.equal(rows.filter(r=>r.origin.includes('HYG')).length,stars.length-1);
 for(const r of rows){
   assert.ok(r.km>0&&Number.isFinite(r.km));
   assert.ok(require('../navigator').slugs.includes(r.route)||stars[Number(r.route.slice(6))][0]===r.name);
 }
 assert.equal(D.lookup('m31',rows)[0].km,2500000*D.LY);
 assert.equal(D.lookup('Milky Way',rows)[0].name,'Milky Way centre');
 assert.equal(D.lookup('सूर्य',rows)[0].km,D.AU);
 assert.equal(D.lookup('Sirius',rows)[0].route,'explore-sirius');
 assert.equal(D.lookup('vega',rows)[0].route,'stars-167');
 assert.equal(D.lookup('मंगल',rows)[0].km,1.52371034*D.AU);
});
test('the distance scale is monotonic, invertible and clamped at both ends',()=>{
 for(let i=0;i<=1000;i+=5){
   assert.ok(Math.abs(D.toStep(D.fromStep(i))-i)<1e-7);
   if(i)assert.ok(D.fromStep(i)>D.fromStep(i-1));
 }
 assert.equal(D.toStep(1),0);assert.equal(D.toStep(4e6*D.LY),1000);
});
