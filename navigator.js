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
  const slugs=names.map(n=>'explore-'+n.toLowerCase().replace(/[ /]/g,'-'));
  const galaxies=[
    {p:[-63000,-400,-36000],r:133000,tilt:.03,kind:0},
    {p:[565000,88000,-610000],r:112000,tilt:.74,kind:1},
    {p:[725000,-56000,-459000],r:58400,tilt:-.38,kind:2}
  ];
  function solar([x,y,z]){return [168*x,168*z,-168*y]}
  function star(row){return [650*row[1],650*row[3],-650*row[2]]}
  function locations(atlas,days,neighbors=typeof Neighbors==="undefined"?null:Neighbors){
    const p=[zero];
    atlas.planets.forEach((id,i)=>p[id]=solar(atlas.orbit(i,days)));
    const m=-.82+(days-6408)*Math.PI*2/27.322;
    p[4]=add(p[3],[6.7*Math.cos(m),-.79*Math.sin(m),-6.7*Math.sin(m)]);
    p.push(zero,zero,...galaxies.map(g=>g.p),[280000,82000,-400000]);
    const t=days-6408;
    [1.77,3.55,7.15,16.69].forEach((period,j)=>{
      const a=j*2.1+t*6.283185/period,r=4.2+j*1.95;
      p.push(add(p[6],[r*Math.cos(a),.09*r*Math.sin(a),-r*Math.sin(a)]));
    });
    // Illustrated flyby, not a reconstruction of the comet's ephemeris.
    const u=t*.022;
    p.push([0,0,84],[51-.7*u*u,10+.5*u,3*u],[2350,610,-1730],
      [-1230,-260,760],[950,315,1110],[-1800000,430000,-3100000],
      [1230000,-880000,-3780000],[-307,-748.28,234.975],[0,0,0]);
    if(neighbors){
      [1,9].forEach((idx,i)=>p[27+i]=star(neighbors[idx]));
    }
    return p;
  }
  function pose(id,p,aspect){
    const widen=Math.max(1,1/aspect);
    const d=id<10?radii[id]*(id===7?5.45:3.12):[395,38900,301000,265000,157000,850000,1.7,1.6,2.1,1.95,14,17,594,49,59,119000,136000,15,24][id-10];
    let back=id<10&&id!==0?unit(mul(p[id],-1)):[.3,.56,1];
    if(id===20)back=[-.94,.12,.32];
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
    gap=Math.min(gap,distance(eye,p[22])+48,distance(eye,p[25])+8500,distance(eye,p[26])+8500);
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
    slugs,galaxies,solar,star,locations,pose,move,speed,region,regions};
})();
if(typeof module!=='undefined')module.exports=Navigator3D;
