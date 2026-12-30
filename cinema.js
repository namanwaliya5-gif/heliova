// Camera timing is independent of the frame rate. These poses are artistic
// compositions, with no distance units shared across the individual scenes.
const Cinema=(()=>{
 const clamp=x=>Math.min(1,Math.max(0,x));
 const ease=t=>t*t*(3-2*t);
 function duration(mode,id){
   if(mode===0)return id===7?11:id===6?5.4:3.8;
   if(mode===3&&id===1)return 10;
   if(mode===3&&id===13)return 9;
   if(mode===2||mode===3&&id===10)return 8;
   return mode===1||mode===4?5.8:4.8;
 }
 function camera(mode,id,seconds){
   const u=ease(clamp(seconds/duration(mode,id))),wave=Math.sin(u*Math.PI);
   const disc=mode===2||mode===3&&id<4;
   const hole=mode===3&&id===10;
   if(mode===3&&id===13)return {scale:1.82-.98*u,x:.13*(2*u-1),y:wave*.09,pitch:.33*wave,yaw:1.23*u};
   if(mode===3&&id===1)return {scale:1+.52*wave,x:.09*wave,y:.038*wave,pitch:.073*wave,yaw:.32*u};
   const sweep=hole?.32:disc?.12:mode===0?.055:0;
   const magnification=hole?1.38-.61*u:disc?1.17-.36*u:mode===4?1:
     mode===1?1.08-.20*u:mode===0?(id===6?1.06:1.11)-.2*u:1.04-.18*u;
   return {scale:magnification,x:sweep*(2*u-1),y:wave*sweep*.3,
     pitch:hole?.47*wave:disc?-.22*wave:mode===0&&id===7?.16*wave:0,
     yaw:hole?u*.89:disc?.32*u:.1*u};
 }
 // A fixed star volume in front of the distant sky. A short segment of
 // the same ray at an earlier camera depth gives each star a motion trail.
 function starfield(rnd){
   const points=Array.from({length:780},()=>[rnd()-.5,rnd()-.5,rnd(),rnd()]);
   return (g,w,h,path,velocity,mobile)=>{
     const size=Math.max(w,h),speed=Math.min(1,Math.abs(velocity)*.55);
     g.save();g.globalCompositeOperation='lighter';
     g.lineCap='round';g.strokeStyle='#bcdcff';
     const limit=mobile?300:points.length;
     for(let i=0;i<limit;i++){
       const [x,y,z,b]=points[i],q=(z+path)%1;
       const d=.2+q*1.4,f=size/d,px=w*.5+x*f,py=h*.5+y*f;
       if(px<0||py<0||px>w||py>h)continue;
       const tail=Math.min(.115,(.0009+.036*speed)/d);
       g.globalAlpha=Math.min(1,q*8,(1-q)*7)*(.2+.8*b*b)*(.48+.32*speed);
       g.lineWidth=Math.min(1.65,(.42+b*.62)/d);
       g.beginPath();g.moveTo(px,py);g.lineTo(px+x*f*tail,py+y*f*tail);g.stroke();
     }
     g.restore();
   };
 }
 return {duration,camera,starfield};
})();
if(typeof module!=='undefined')module.exports=Cinema;
