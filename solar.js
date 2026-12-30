// A shared perspective transform keeps trails, bodies, labels and hit areas aligned.
const Solar=(()=>{
 const {planets,random,orbit,project,tau}=Atlas;
 const sizes=[.088,.014,.021,.023,0,.018,.059,.047,.032,.031];
 const tracks=[false,true].map(physical=>planets.map((_,i)=>Array.from({length:192},(_,k)=>orbit(i,0,k*tau/192,physical))));
 const rng=random(1729);
 const belt=Array.from({length:1780},()=>{
   const d=.475+(rng()+rng())*.031;
   return [rng()*tau,d,(rng()+rng()-1)*.039,.3+rng()**3*1.2,tau/(1550*(d/.51)**1.5)];
 });
 function camera(cx,cy,r,turn,tilt){
   const a=-.205,c=Math.cos(a),s=Math.sin(a);
   return point=>{
     const [X,Y,z]=project(point,turn,tilt);
     const perspective=3.95/(3.95-z);
     const x=X*c-Y*s,y=X*s+Y*c;
     return {x:cx+x*r*perspective,y:cy+y*r*perspective,z,perspective,light:[-x,y,-z]};
   };
 }
 function markerRadius(id,r,perspective,physical){
   const natural=sizes[id]*r*perspective;
   return physical?Math.max(id?2.5:6,Math.min(id?14:22,natural*.36)):Math.max(id?3.4:11,natural);
 }
 // Place the *same* orbiting body at the centre of its close-up. The camera
 // first tracks the planet and then hands the view over to the Sun.
 function pullback(cx,cy,r,turn,tilt,days,physical,from){
   const {id,q}=from, index=planets.indexOf(id);
   const scale=8**(1-q);
   const lock=1-q*q*(3-2*q);
   const p=index<0?{x:0,y:0,perspective:1}:camera(0,0,r,turn,tilt)(orbit(index,days,undefined,physical));
   const end=markerRadius(id,r,p.perspective,physical);
   return {cx:cx+(from.x-cx-p.x*scale)*lock,cy:cy+(from.y-cy-p.y*scale)*lock,
     radius:r*scale,focusRadius:end*(from.r/end)**(1-q)};
 }
 function scene(ctx,cx,cy,r,turn,tilt,days,paths,physical=false,from=null){
   let approach;
   if(from){
     approach=pullback(cx,cy,r,turn,tilt,days,physical,from);
     cx=approach.cx;cy=approach.cy;r=approach.radius;
   }
   const map=camera(cx,cy,r,turn,tilt);
   ctx.save();
   ctx.globalCompositeOperation='lighter';
   ctx.save();ctx.translate(cx,cy);ctx.rotate(-.205);
   Cosmos.mist(ctx,0,0,r*1.15,r*(.078+Math.abs(Math.sin(tilt))*.30),'179,139,95',.105);
   ctx.restore();
   if(paths){
     ctx.lineWidth=.82;
     for(const track of tracks[+physical]){
       const gradient=ctx.createLinearGradient(cx,cy-r*.55,cx,cy+r*.55);
       gradient.addColorStop(0,'rgba(155,190,229,.12)');
       gradient.addColorStop(1,'rgba(190,213,237,.40)');
       ctx.strokeStyle=gradient;ctx.beginPath();
       for(const p of track){const {x,y}=map(p);ctx.lineTo(x,y)}
       ctx.closePath();ctx.stroke();
     }
   }
   ctx.fillStyle='#efdfc8';
   for(const [a,d,z,s,rate] of belt){
     const t=a+days*rate;
     const {x,y,perspective}=map([Math.cos(t)*d*(physical?.18:1),Math.sin(t)*d*(physical?.18:1),z*(physical?.18:1)]);
     ctx.globalAlpha=.075+.19*s;
     const size=s*perspective*Math.min(1.55,Math.max(.77,r/390));
     ctx.fillRect(x,y,size,size);
   }
   ctx.globalAlpha=1;
   Cosmos.glow(ctx,cx,cy,r*.55,'255,151,63',.16);
   Cosmos.glow(ctx,cx,cy,r*.23,'255,204,127',.34);
   ctx.restore();
   return [0,...planets].map((id,i)=>{
     const p=id?map(orbit(i-1,days,undefined,physical)):{x:cx,y:cy,z:0,perspective:1,light:[0,0,1]};
     const ri=from?.id===id?approach.focusRadius:
       markerRadius(id,r,p.perspective,physical)*(from?Math.min(1,from.q*1.68):1);
     return {...p,id,ri};
   });
 }
 return {camera,scene,pullback};
})();
if(typeof module!=='undefined')module.exports=Solar;
