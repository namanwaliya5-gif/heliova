const test=require('node:test');
const check=require('node:assert/strict');
const A=require('../atlas'),stars=require('../neighbors'),N=require('../navigator');
const p=N.locations(A,6408,stars);
const near=(a,b,eps=1e-8)=>check.ok(Math.abs(a-b)<eps,a+' vs '+b);
test('54 distinct destinations, including the Webb illustrations, fit desktop and portrait',()=>{
  check.equal(new Set(N.slugs).size,54);check.equal(p.length,N.names.length);
  for(const aspect of [.46,1.78])p.forEach((v,i)=>{
    const {axes,range}=N.pose(i,p,aspect),eye=N.add(v,axes[2],range);
    const [x,y,z]=N.project(eye,axes,v,1);
    near(x,0);near(y,0);near(z,range);
    check.ok(range>N.radii[i]&&v.every(Number.isFinite));
  });
  check.deepEqual(p[27],N.star(stars[1]));check.deepEqual(p[28],N.star(stars[9]));
});
test('unrestricted rotation crosses both poles and supports arbitrary roll',()=>{
  const start=N.frame([0,0,1]);
  let axes=start;
  for(let i=0;i<360;i++){
    axes=N.rotate(axes,0,Math.PI/180);
    if(i===179)near(axes[2][2],-1);
  }
  near(axes[2][2],1);near(N.rotate(start,0,0,Math.PI/2)[0][1],1);
  for(let i=0;i<5000;i++)axes=N.rotate(axes,.017,-.043,.09);
  axes.forEach((a,i)=>{near(N.norm(a),1);near(N.dot(a,axes[(i+1)%3]),0)});
  near(N.dot(N.cross(axes[0],axes[1]),axes[2]),1);
});
test('lateral movement gives parallax, rear objects disappear',()=>{
  const a=N.frame([0,0,1]),o=[1,0,0];
  const x=d=>N.project(o,a,[0,0,-d],100)[0];
  near(x(2)/x(20),10);check.equal(N.project(o,a,[0,0,3],1),null);
});
test('forward thrust cannot tunnel through a planet, or trap the pilot there',()=>{
  const start=N.add(p[3],[0,3,0]);
  const stop=N.move(start,[0,-6,0],p);
  near(N.distance(stop,p[3]),1.065);
  const after=N.move(stop,[.6,0,0],p);
  check.ok(N.distance(after,p[3])>1.065);
});
test('distant regions are stable across cell boundaries in all axes',()=>{
  const middle=N.regions([0,0,0],A.random);
  check.deepEqual(middle,N.regions([0,0,0],A.random));
  for(let j=0;j<3;j++)for(const sign of [-1,1]){
    const v=[0,0,0];v[j]=590000*sign;
    const moved=N.regions(v,A.random);
    const keys=new Set(moved.map(g=>g.p.join()));
    check.ok(middle.filter(g=>keys.has(g.p.join())).length>200);
    check.ok(moved.some(g=>g.p[j]*sign>1750000));
  }
});
test('time changes planetary and satellite positions, returning to the same epoch restores them',()=>{
  const next=N.locations(A,6409,stars);
  for(const i of [3,4,6,16,17,18,19,21])check.ok(N.distance(p[i],next[i])>.01);
  check.deepEqual(N.locations(A,6408,stars),p);
});
test('light paths capture inside the shadow and wind around the critical orbit',()=>{
 global.Atlas=A;
 const R=require('../remnants');
 check.equal(R.orbit(.7,3),0);
 near(R.orbit(1,6),2/3,.004);
 check.ok(R.orbit(1.01,5)>.5);
 check.equal(R.orbit(3,4),0);
});
test('galaxy identities and orientation persist after crossing a cell boundary',()=>{
 const field=N.regions([0,0,0],A.random);
 check.ok(field.length>1000);
 const ids=new Set();
 for(const g of field){
   check.deepEqual(N.region(...g.cell,A.random),g);
   ids.add(g.cell.join('_'));
 }
 check.equal(ids.size,field.length);
});
test('all 21 selected moons remain in frame around the correct host, including portrait',()=>{
  check.equal(A.moons.length,21);
  check.deepEqual([...new Set(A.moons.map(m=>m.parent))].sort(),[3,5,6,7,8,9]);
  for(const aspect of [390/844,1366/768])for(const m of A.moons){
    const {axes,range}=N.familyPose(m.parent,p,aspect);
    const eye=N.add(p[m.parent],axes[2],range);
    for(let step=0;step<72;step++){
      const offset=N.satelliteOffset(m,6408+step*m.period/72);
      near(N.norm(offset),m.orbit);
      const [x,y,z]=N.project(eye,axes,N.add(p[m.parent],offset),1.016);
      check.ok(Math.abs(x)+m.size/z<aspect*.5&&Math.abs(y)+m.size/z<.5,m.name);
    }
  }
});
test('transit shadows use physical radii even when moons are enlarged',()=>{
  const jovian=N.blockers(6,p);
  near(jovian[3],1821.5/69911,1e-7);
  check.ok(jovian[3]<N.radii[16]/N.radii[6]);
  for(const id of [3,5,6,7,8,9]){
    const blocks=N.blockers(id,p);
    check.equal(blocks.length,28);
    check.ok(blocks.every(Number.isFinite));
    check.equal(blocks.filter((x,i)=>i%4===3&&x>0).length,A.moons.filter(m=>m.parent===id).length);
  }
  check.equal(N.blockers(2,p),null);
});
test('Orion primaries share sky directions with the group while occupying different depths',()=>{
  for(const s of A.orion){
    near(N.norm(p[s.id])/50,s.ly);
    const [x,y,z]=N.unit(p[s.id]);
    near(Math.atan2(-z,x)*180/Math.PI,s.ra);near(Math.asin(y)*180/Math.PI,s.dec);
  }
  check.equal(new Set(A.orion.map(s=>s.ly)).size,3);
});
test('the Milky Way panorama depends on direction but stays fixed as the camera pulls back',()=>{
  const old={document:global.document,Atlas:global.Atlas,Neighbors:global.Neighbors,Cosmos:global.Cosmos,Navigator3D:global.Navigator3D};
  const frames=[],noop=()=>{};
  const ctx=new Proxy({
    createRadialGradient:()=>({addColorStop:noop}),
    createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
    getImageData:()=>({data:Uint8ClampedArray.from({length:128*64*4},(_,i)=>(i%47)+2)}),
    putImageData:frame=>frames.push(frame.data.slice())
  },{get:(obj,k)=>obj[k]??noop});
  const canvas=()=>({width:480,height:320,getContext:()=>ctx});
  let regions=0;
  try{
    const navigator={...N,regions(){regions++;return []}};
    Object.assign(global,{document:{createElement:canvas},Atlas:A,Navigator3D:navigator,Neighbors:stars});
    global.Cosmos=require('../cosmos');
    const draw=require('../starlight')(canvas(),true);
    draw.panorama({width:128,height:64});
    const axes=N.pose(3,p,1.5).axes;
    for(const range of [3.28,73,183]){
      draw.moving=range===73;
      draw(N.add(p[3],axes[2],range),axes,324,p,6408,0,false);
    }
    check.equal(regions,0);
    check.equal(frames.length,1);
    const turned=N.rotate(axes,.85,0);
    draw.moving=true;draw(p[3],turned,324,p,6408,0,false);
    check.ok(frames[1].length<frames[0].length);
    draw.moving=false;draw(p[3],turned,324,p,6408,0,false);
    check.equal(frames.length,3);check.equal(frames[0].length,frames[2].length);
    check.notDeepEqual(frames[0],frames[2]);
    draw([590000,10000,0],turned,324,p,6408,0,false);
    check.equal(regions,1);
  }finally{Object.assign(global,old)}
});
