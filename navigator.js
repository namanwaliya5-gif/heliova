// Heliova • continuous world coordinates. Double precision on the CPU.
// Basis vectors are the camera's right, up and back, in world space.
const Navigator3D=(()=>{
  const add=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s];
  const mul=(a,k)=>a.map(x=>x*k);
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
  const norm=a=>Math.hypot(...a);
  const unit=a=>mul(a,1/(norm(a)||1));
  const delta=(p,q)=>add(p,q,-1);
  const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
  const distance=(p,q)=>norm(delta(p,q));
  const zero=[0,0,0];
  function frame(back,up=[0,1,0]){
    const b=unit(back);
    // On returning to orbit after a roll, up may be parallel to the radius.
    const reference=Math.abs(dot(b,up))>.9999999?(Math.abs(b[0])<.9?[1,0,0]:[0,1,0]):up;
    const r=unit(cross(reference,b));
    return [r,cross(b,r),b];
  }
  // Intrinsic rotations. Rebuild an orthonormal frame, never clamp latitude.
  function rotate([r,u,b],yaw,pitch,roll=0){
    function pair(a,b,t){
      const s=Math.sin(t),c=Math.cos(t);
      return [add(mul(a,c),b,s),add(mul(b,c),a,-s)];
    }
    [b,r]=pair(b,r,yaw);
    [b,u]=pair(b,u,pitch);
    [r,u]=pair(r,u,roll);
    b=unit(b);r=unit(cross(u,b));
    return [r,cross(b,r),b];
  }
  function local(axes,v){return axes.map(a=>dot(v,a))}
  function project(eye,axes,p,focal){
    const [x,y,z]=local(axes,delta(p,eye));
    return z<0?[x*focal/-z,-y*focal/-z,-z]:null;
  }
  const radii=[4.3,.43,.84,1,.2725,.57,2.55,2.06,1.51,1.4,0,0,0,0,0,0,
    .36,.32,.46,.42,0,.21,0,3.5,9,0,0,3.1,5];
  const names=['Sun','Mercury','Venus','Earth','Moon','Mars','Jupiter','Saturn','Uranus','Neptune',
    'Solar System','Nearby stars','Milky Way','Andromeda','Triangulum','Deep space',
    'Io','Europa','Ganymede','Callisto','Asteroid belt','3I/ATLAS','Nebula','Pulsar','Black hole',
    'Hebe','MoM-z14','Proxima Centauri','Sirius'];
  const data=typeof Atlas==='undefined'?require('./atlas'):Atlas;
  const satellites=new Map(data.moons.map(m=>[m.id,m]));
  names[29]='Orion’s Belt';radii[29]=0;
  for(const s of data.orion){names[s.id]=s.name;radii[s.id]=[15,21,13][s.id-30]}
  for(const m of data.moons){names[m.id]=m.name;radii[m.id]=m.size}
  names.push('Heart Nebula','North America Nebula','Whirlpool Galaxy','Meteor shower','Saturn’s rings');
  radii.push(0,0,0,0,0);
  const slugs=names.map(n=>'explore-'+n.toLowerCase().replace(/’/g,'').replace(/[ /]/g,'-'));
  // A single scale throughout the Belt preserves the celestial directions
  // and the relative depth of all three systems. Close-ups show primaries.
  const beltPositions=data.orion.map(({ra,dec,ly})=>{
    const a=ra*Math.PI/180,d=dec*Math.PI/180;
    return mul([Math.cos(a)*Math.cos(d),Math.sin(d),-Math.sin(a)*Math.cos(d)],ly*50);
  });
  const beltCentre=mul(unit(beltPositions[1]),62000);
  function path(m,angle){
    const tilt=data.tilt[m.parent]+(m.id===48?-.396:m.id===4?.09:m.id===41?.13:0);
    const x=m.orbit*Math.cos(angle),z=-m.orbit*Math.sin(angle);
    return [x*Math.cos(tilt),x*Math.sin(tilt),z];
  }
  function satelliteOffset(m,days){
    const angle=m.id*2.39996+(m.id===16?-1.88:0)+(days-6408)*Math.PI*2/m.period*(m.id===48?-1:1);
    return path(m,angle);
  }
  // Transform each potential eclipse caster into the recipient's units.
  // Use the physical radius ratio for a transit shadow even when
  // the small visible moon has been enlarged for selection.
  const moonRadii=[1737.4,1821.5,1560.8,2631.2,2410.3,11.1,6.2,198.2,252.1,531.1,561.4,763.8,2574.7,734.5,235.8,578.9,584.7,788.9,761.4,210,1353.4];
  const radiusKm=new Map(data.moons.map((moon,i)=>[moon.id,moonRadii[i]]));
  function blockers(id,p){
    const moon=satellites.get(id);
    const others=moon?[moon.parent]:data.moons.filter(m=>m.parent===id).map(m=>m.id);
    if(!others.length)return null;
    const coords=new Float32Array(28);
    others.forEach((j,i)=>coords.set([...mul(delta(p[j],p[id]),1/radii[id]),moon?radii[j]/radii[id]:radiusKm.get(j)/data.bodies[id].radius],4*i));
    return coords;
  }
  function familyPose(parent,p,aspect){
    const extent=Math.max(...data.moons.filter(m=>m.parent===parent).map(m=>m.orbit+m.size));
    const tilt=data.tilt[parent],n=[-Math.sin(tilt),Math.cos(tilt),0];
    const sun=unit(mul(p[parent],-1));
    const side=dot(sun,n)<0?-1:1;
    const planar=unit(add(sun,n,-dot(sun,n)));
    const back=add(mul(planar,.74),n,side*.68);
    return {axes:frame(back,mul(n,side)),range:extent*2.96*Math.max(1,1/aspect)};
  }
  const galaxies=[
    {p:[-63000,-400,-36000],r:133000,tilt:.03,kind:0},
    {p:[565000,88000,-610000],r:112000,tilt:.74,kind:1},
    {p:[725000,-56000,-459000],r:58400,tilt:-.38,kind:2},
    {p:[-2480000,1370000,-1910000],r:73200,tilt:1.24,kind:3,id:51}
  ];
  function solar([x,y,z]){return [168*x,168*z,-168*y]}
  function star(row){return [650*row[1],650*row[3],-650*row[2]]}
  function locations(atlas,days,neighbors=typeof Neighbors==="undefined"?null:Neighbors){
    const p=[zero];
    atlas.planets.forEach((id,i)=>p[id]=solar(atlas.orbit(i,days)));
    p[4]=zero;
    p.push(zero,zero,...galaxies.slice(0,3).map(g=>g.p),[280000,82000,-400000]);
    const t=days-6408;
    p.length=20;
    // Illustrated flyby, not a reconstruction of the comet's ephemeris.
    const u=t*.022;
    p.push([0,0,84],[51-.7*u*u,10+.5*u,3*u],[2350,610,-1730],
      [-1230,-260,760],[950,315,1110],[-1800000,430000,-3100000],
      [1230000,-880000,-3780000],[-307,-748.28,234.975],[0,0,0]);
    if(neighbors){
      [1,9].forEach((idx,i)=>p[27+i]=star(neighbors[idx]));
    }
    p.push(beltCentre,...beltPositions);
    for(const m of data.moons)p[m.id]=add(p[m.parent],satelliteOffset(m,days));
    // These are illustrative waypoints, independent of catalogue distances.
    p.push([-14600,1980,-5150],[11400,800,6100],galaxies[3].p,
      add(p[3],[0,1.31,0]),add(p[7],[0,0,-3.6]));
    return p;
  }
  function pose(id,p,aspect){
    const widen=Math.max(1,1/aspect);
    if(id===49||id===50)return {axes:frame([.05,.08,1]),range:810*Math.max(1,widen*.74)};
    if(id===51)return {axes:rotate(frame([.1,.13,1]),0,0,-.24),range:217000*widen};
    if(id===52)return {axes:frame([-1,.07,-.17]),range:2.04};
    if(id===53){
      const n=[-Math.sin(data.tilt[7]),Math.cos(data.tilt[7]),0];
      return {axes:frame(add([-.39,-.195,-1],n,.15),n),range:.54};
    }
    if(id===29)return {axes:frame(mul(p[29],-1)),range:6500*widen};
    if(id>=30&&id<=32)return {axes:frame(mul(p[id],-1)),range:4.4*radii[id]*widen};
    if(satellites.has(id)){
      const m=satellites.get(id),sun=unit(mul(p[id],-1));
      // Look from the sunward side, clear of the parent planet.
      const outward=unit(delta(p[id],p[m.parent]));
      const back=add(sun,Math.abs(dot(sun,outward))>.84?unit(cross(outward,[0,1,0])):outward,.63);
      return {axes:frame(back),range:3.8*radii[id]*widen};
    }
    const d=id<10?radii[id]*(id===7?5.65:id===8?4.65:3.28):[395,38900,301000,265000,157000,850000,1.7,1.6,2.1,1.95,14,17,594,49,59,119000,136000,15,24][id-10];
    let back=id<10&&id!==0?unit(mul(p[id],-1)):[.3,.56,1];
    if(id===6||id===7||id===8||id===9){
      const light=unit(mul(p[id],-1)),tangent=unit(cross([0,1,0],light));
      back=add(add(light,tangent,id===7?.55:.45),[0,1,0],id===7?.04:id===8?.3:.105);
    }else if(id===20)back=[-.94,.12,.32];
    else if(id===21)back=[-.36,.32,1];
    else if(id===23)back=[.18,.36,1];
    else if(id===24)back=[-.92,.126,.38];
    else if(id>=16&&id<=19)back=[.85,.35,-.5];
    else if(id>0&&id<10){
      const [x,,z]=back;
      back=[x*.57+z*.82,id===7?.34:.24,z*.57-x*.82];
    }else if(id===12)back=[.18,.7,1];
    else if(id===13)back=[.12,-.54,1];
    else if(id===14)back=[.1,-.75,-.82];
    else if(id===15)back=[-.12,.2,1];
    const roll=({12:.24,13:.42,14:-.23,23:-.5,24:.115})[id]||0;
    return {axes:rotate(frame(back),0,0,roll),range:d*widen};
  }
  // Sweep each segment, sliding along the atmosphere instead of tunnelling through.
  function move(eye,shift,p){
    let end=add(eye,shift);
    for(let i=0;i<radii.length;i++){
      if(!radii[i])continue;
      const r=radii[i]*1.065,offset=delta(eye,p[i]),v=delta(end,eye);
      const t=clamp(-dot(offset,v)/(dot(v,v)||1),0,1);
      const near=add(offset,v,t);
      if(dot(near,near)>=r*r)continue;
      if(norm(offset)<r){
        const out=delta(end,p[i]);
        if(norm(out)<r)end=add(p[i],norm(out)?unit(out):[0,0,1],r);
        continue;
      }
      const time=t-Math.sqrt(Math.max(0,r*r-dot(near,near))/dot(v,v));
      const normal=unit(add(offset,v,time));
      end=add(end,normal,Math.max(0,r-dot(delta(end,p[i]),normal)));
    }
    return end;
  }
  function speed(eye,p){
    let gap=Infinity;
    for(let i=0;i<radii.length;i++)if(radii[i])gap=Math.min(gap,distance(eye,p[i])-.72*radii[i]);
    gap=Math.min(gap,distance(eye,p[22])+48,distance(eye,p[49])+104,distance(eye,p[50])+104,distance(eye,p[25])+8500,distance(eye,p[26])+8500);
    for(const g of galaxies)gap=Math.min(gap,distance(eye,g.p)+g.r*.18);
    return clamp(gap*1.15,.22,1700000);
  }
  // Deterministic intergalactic regions continue in all three dimensions.
  const side=590000;
  function region(x,y,z,random){
    const rnd=random(Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791));
    const pos=[x,y,z].map(n=>(n+.12+.76*rnd())*side);
    if(norm(pos)<490000||galaxies.some(g=>distance(g.p,pos)<220000))return null;
    return {p:pos,r:13500+49500*rnd(),tilt:rnd()*Math.PI,kind:Math.floor(rnd()*4),
      spin:rnd()*6.28,stretch:.74+.47*rnd(),tone:[0,1,8,2,4][Math.floor(rnd()*5)],cell:[x,y,z]};
  }
  function regions(eye,random){
    const cell=eye.map(x=>Math.floor(x/side)),out=[];
    for(let a=-10;a<=10;a++)for(let b=-10;b<=10;b++)for(let c=-10;c<=10;c++){
      if(a*a+b*b+c*c>124)continue;
      const g=region(cell[0]+a,cell[1]+b,cell[2]+c,random);
      if(g)out.push(g);
    }
    return out;
  }
  return {add,mul,dot,cross,norm,unit,delta,distance,clamp,frame,rotate,local,project,radii,names,
    satellites,blockers,familyPose,path,satelliteOffset,slugs,galaxies,solar,star,locations,pose,move,speed,region,regions};
})();
if(typeof module!=='undefined')module.exports=Navigator3D;
