// Sun-centred equatorial Cartesian positions in parsecs. Project a small local
// volume in perspective, with a movable orbit centre and finite near plane.
const Stellar=(()=>{
 const hygCount=Neighbors.length;
 const rows=Neighbors.concat(typeof Gaia==='undefined'?[]:Gaia.rows);
 const gaiaIds=new Map(rows.slice(hygCount).map((r,i)=>[r[7],hygCount+i]));
 const colors=['164,195,255','201,222,255','244,247,255','255,236,203','255,207,155','255,163,111'];
 const picks=['Sol','Proxima Centauri','Sirius','Procyon','Altair','Vega','Fomalhaut','Arcturus','Pollux','Capella'];
 const featured=picks.map(name=>rows.findIndex(s=>s[0]===name));
 const xyz=rows.map(s=>s.slice(1,4));
 const tone=rows.map(s=>{
   const v=s[5]??.42;
   return colors[v<-.05?0:v<.25?1:v<.55?2:v<.9?3:v<1.33?4:5];
 });
 const samples=new Map();
 function glyph(rgb){
   if(!samples.has(rgb)){
     const img=document.createElement('canvas');img.width=img.height=96;
     const ctx=img.getContext('2d');
     const grad=ctx.createRadialGradient(48,48,0,48,48,48);
     for(const [r,alpha] of [[0,1],[.065,1],[.106,.93],[.165,.48],[.255,.21],[.53,.057],[1,0]])
       grad.addColorStop(r,'rgba('+rgb+','+alpha+')');
     ctx.fillStyle=grad;ctx.fillRect(0,0,96,96);
     ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(48,48,3.3,0,Atlas.tau);ctx.fill();
     samples.set(rgb,img);
   }
   return samples.get(rgb);
 }
 function magnitude(absolute,pc){return absolute+5*Math.log10(Math.max(.001,pc))-5}
 function distance(id){return Math.hypot(...xyz[id])*3.26156}
 function draw(ctx,cx,cy,r,focus,id,turn,tilt,zoom,gaia=false,quality=1,clean=false){
   const a=Math.cos(turn),b=Math.sin(turn),s=Math.sin(tilt),c=Math.cos(tilt);
   const depth=(gaia?42:12)/zoom,focal=2.35*r;
   const hits=[],labels=[];
   ctx.save();ctx.globalCompositeOperation='lighter';
   const W=cx*1.1,H=cy*1.5;
   const first=gaia?hygCount:0,last=gaia?rows.length:hygCount;
   const stride=gaia&&quality<.8?2:1;
   for(let k=gaia?-1:0;k<last-first;k++){
     const i=k===-1?0:first+k;
     if(i!==id&&k>=0&&k%stride)continue;
     const pt=xyz[i],x=pt[0]-focus[0],y=pt[1]-focus[1],z=pt[2]-focus[2];
     const u=x*a-y*b,v=x*b+y*a,w=v*s-z*c,d=depth-v*c-z*s;
     if(d<=.02)continue;
     const X=focal*u/d,Y=focal*w/d;
     if(Math.abs(X)>W||Math.abs(Y)>H)continue;
     const px=cx+X,py=cy+Y;
     const mag=magnitude(rows[i][4],Math.sqrt(u*u+w*w+d*d));
     // Compress the range of visual magnitudes so faint neighbours remain selectable.
     const brightness=Math.min(1,Math.max(.045,(16-mag)/15));
     const selected=i===id,hot=featured.includes(i);
     const size=selected?22+Math.sqrt(zoom)*8:(gaia?1.1:1.65)+brightness**3*(gaia?10:15)+Math.min(5,6/d);
     ctx.globalAlpha=selected?1:hot?.92:Math.min(1,.20+brightness*1.15);
     const span=hot?Math.max(9,size):size;
     ctx.drawImage(glyph(tone[i]),px-span,py-span,span*2,span*2);
     hits.push([px,py,hot?13:7,i]);
     if(selected||hot)labels.push({i,px,py,selected});
   }
   ctx.globalAlpha=1;
   const selected=labels.find(p=>p.selected);
   if(selected&&!clean&&zoom<=12){
     const {px,py}=selected;
     ctx.strokeStyle='#ebcc948e';ctx.lineWidth=1;
     for(let k=0;k<4;k++){
       const t=k*Math.PI/2;
       ctx.beginPath();ctx.arc(px,py,19,t-.24,t+.24);ctx.stroke();
     }
   }
   ctx.restore();
   return {hits,labels};
 }
 return {featured,xyz,tone,glyph,distance,magnitude,draw,rows,hygCount,gaiaIds};
})();
if(typeof module!=='undefined')module.exports=Stellar;
