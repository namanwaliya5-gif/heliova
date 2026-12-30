// Resolved particles use the same inclination, roll and radial opacity
// profile as the distant rings. Fragment sizes and elapsed time are enlarged.
const Rings=(()=>{
 const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
 const speed=d=>.053/d**1.5;
 function project(d,a,h,pitch,roll){
   const x=d*Math.cos(a),v=d*Math.sin(a),s=Math.sin(pitch),c=Math.cos(pitch);
   const y=h*c-v*s,z=v*c+h*s,cr=Math.cos(roll),sr=Math.sin(roll);
   return [x*cr-y*sr,-x*sr-y*cr,z];
 }
 function approach(zoom,pitch,roll){
   const [x,y]=project(1.75,2.56,0,pitch,roll);
   const t=smooth((zoom-1.25)/2.65);
   return {x:-x*t,y:-y*t,resolved:smooth((zoom-1.75)/5.25)};
 }
 function fragment(i){
   const rnd=Atlas.random(9981+i),c=document.createElement('canvas');c.width=c.height=72;
   const g=c.getContext('2d'),rock=i%4===0;
   const points=Array.from({length:11},(_,k)=>{
     const a=(k+.2*rnd())*Atlas.tau/11,r=23+11*rnd();
     return [36+r*Math.cos(a),36+r*Math.sin(a)*(.6+.38*rnd())];
   });
   const mid=[29+rnd()*6,26+rnd()*7];
   for(let k=0;k<points.length;k++){
     const a=points[k],b=points[(k+1)%points.length];
     const shade=.18+.75*Math.max(0,(55-.77*a[0]-.68*a[1])/30)+.18*rnd();
     const col=(rock?[168,145,124]:[202,222,234]).map(v=>Math.round(v*shade));
     g.fillStyle=g.strokeStyle='rgb('+col.join(',')+')';
     g.beginPath();g.moveTo(...mid);g.lineTo(...a);g.lineTo(...b);g.closePath();g.fill();g.stroke();
   }
   g.globalCompositeOperation='source-atop';
   for(let j=0;j<180;j++){
     g.fillStyle=j%3?'#0b0e192e':'#ffffff26';
     g.beginPath();g.arc(rnd()*72,rnd()*72,rnd()*2.8,0,Atlas.tau);g.fill();
   }
   return c;
 }
 function create(map,mobile){
   const c=document.createElement('canvas');c.width=1024;c.height=1;
   const g=c.getContext('2d');g.drawImage(map,0,0,1024,1);
   const opacity=g.getImageData(0,0,1024,1).data;
   const rnd=Atlas.random(71),chips=Array.from({length:20},(_,i)=>fragment(i));
   const data=[];
   for(let i=0;i<(mobile?56000:104000);i++){
     const u=rnd(),d=1.1+1.225*u;
     if(rnd()*255>opacity[4*Math.floor(1024*u)+3])continue;
     const size=.00054+.0032*rnd()**3+.009*rnd()**30;
     data.push([d,rnd()*Atlas.tau,(rnd()+rnd()-1)*(.016+size*1.5),speed(d),size,Math.floor(20*rnd())]);
   }
   return (ctx,w,h,cx,cy,r,pitch,roll,time,fraction)=>{
     if(fraction<=0)return;
     const s=Math.sin(pitch),co=Math.cos(pitch),cr=Math.cos(roll),sr=Math.sin(roll);
     ctx.save();
     const count=Math.min(data.length,Math.ceil(data.length*(.09+fraction)));
     for(let i=0;i<count;i++){
       const [d,a,dy,rate,size,index]=data[i],theta=a+time*rate;
       const x=d*Math.cos(theta),v=d*Math.sin(theta),y=dy*co-v*s,z=v*co+dy*s;
       const u=x*cr-y*sr,b=x*sr+y*cr,X=cx+r*u,Y=cy-r*b;
       const diam=Math.max(.78,r*size*(1+.16*z));
       if(X<-diam||Y<-diam||X>w+diam||Y>h+diam)continue;
       if(u*u+b*b<1&&z<0)continue;
       const shadow=Math.max(0,.83*u-.34*b-.52*z);
       const shade=.16+.84*smooth((d*d-shadow*shadow-.88)/.25);
       ctx.globalAlpha=fraction*shade;
       if(diam<2.25){
         ctx.fillStyle=index%4?'#d9d7ce':'#796753';ctx.fillRect(X,Y,diam,diam);
       }else ctx.drawImage(chips[index],X-diam/2,Y-diam/2,diam,diam);
     }
     ctx.restore();
   };
 }
 return {create,speed,approach,project};
})();
if(typeof module!=='undefined')module.exports=Rings;
