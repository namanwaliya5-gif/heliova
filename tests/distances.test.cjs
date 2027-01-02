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
test('spoken numbers and light-year questions work without changing star names',()=>{
 for(const q of ['एक प्रकाश वर्ष में कितने किलोमीटर होते हैं?', 'one light year kya hota hai','What is a light-year?'])near(D.parse(q),D.LY);
 for(const q of ['दस प्रकाश वर्ष','ten light-years','What is there at ten light years?', 'das light year'])near(D.parse(q),10*D.LY);
 for(const q of ['पच्चीस लाख प्रकाश वर्ष','पच्चीस लाख प्रकाश वर्ष दूर क्या है?', 'ढाई million light years','twenty-five lakh ly'])near(D.parse(q),2.5e6*D.LY);
 assert.equal(D.parse('Ross 154'),null);
 assert.equal(D.lookup('Ross 154',rows)[0].name,'Ross 154');
 assert.equal(D.lookup('How far is the Moon from Earth?',rows)[0].km,384400);
});
test('distance searches link to the closest catalogue objects within five percent',()=>{
 const find=q=>D.byDistance(D.lookup(q,rows)[0].km,rows);
 assert.deepEqual(find('पच्चीस लाख प्रकाश वर्ष').map(r=>r.route),['explore-andromeda']);
 assert.deepEqual(find('1 ly'),[]);
 const matches=find('दस प्रकाश वर्ष');
 assert.equal(matches.length,3);
 assert.deepEqual(matches.slice(0,2).map(r=>r.name),['Ross 154','Ross 248']);
 for(const r of matches)assert.ok(r.route&&Math.abs(r.km/(10*D.LY)-1)<=.05);
 assert.deepEqual(D.byDistance(100,[94,105,102,106,95].map(km=>({km}))).map(r=>r.km),[102,105,95]);
 assert.deepEqual(D.byDistance(NaN,rows),[]);
 assert.equal(D.context(D.LY),'1 light-year');
 assert.equal(D.readable(D.LY),'9,460,730,472,580.8');
});
test('JPL orbit estimates use a common epoch and exclude unsupported objects and dates',()=>{
 const p=D.positions(A,new Date('2000-01-01T12:00:00Z'));
 for(const [id,x,y] of [[3,-.17717,.96721],[5,1.39067,-.01339]]){
   assert.ok(Math.abs(p[id][0]-x)<.00001&&Math.abs(p[id][1]-y)<.00001);
 }
 for(const i of A.planets)for(const j of A.planets){
   const d=D.separation(p,i,j);
   assert.equal(d,D.separation(p,j,i));
   assert.ok(i===j?d===0:d>0);
 }
 for(const year of [1799,2051])assert.equal(D.positions(A,new Date(Date.UTC(year,0,1))),null);
 assert.equal(D.separation(null,3,5),null);
 assert.equal(D.separation(p,3,4),null);
});
test('Earth estimates are dated and leave the solar orbit distance intact',()=>{
 const date=new Date('2027-01-01T00:00:00Z');
 const sample=D.catalogue(A,[],date),km=D.separation(D.positions(A,date),3,5);
 for(const q of ['पृथ्वी से मंगल कितनी दूर है?', 'मंगल पृथ्वी से कितनी दूर है?', 'How far is Mars from Earth?', 'Earth to Mars']){
   const hit=D.lookup(q,sample)[0];
   near(hit.km,km);assert.match(hit.origin,/2027-01-01 UTC/);assert.equal(hit.route,'explore-mars');
 }
 for(const q of ['Mars','सूर्य से मंगल कितनी दूर है?', 'How far is Mars from the Sun?'])near(D.lookup(q,sample)[0].km,A.bodies[5].au*D.AU);
 assert.notEqual(D.lookup('Mars from Earth',D.catalogue(A,[],new Date('2027-06-01')))[0].km,km);
 assert.deepEqual(D.lookup('Mars from Earth',D.catalogue(A,[],new Date('2100-01-01'))),[]);
});
test('Orion, moons and nebula aliases lead to the named 3D destinations',()=>{
 const N=require('../navigator');
 for(const q of ['Orion’s Belt','ओरायन बेल्ट','Orion Belt']){
   assert.deepEqual(D.lookup(q,rows).map(r=>r.id),[30,31,32]);
 }
 for(const [q,id] of [['ζ Ori',30],['अलनीलम',31],['मिनटैका',32],['IC 1805',49],['NGC7000',50],['M51',51]]){
   const row=D.lookup(q,rows)[0];
   assert.equal(row.route,N.slugs[id]);
 }
 for(const m of A.moons){
   const row=D.lookup(m.hindi,rows)[0];
   assert.equal(row.route,N.slugs[m.id]);assert.equal(row.km,m.km);
   assert.match(row.origin,new RegExp(A.bodies[m.parent].name));
 }
});
