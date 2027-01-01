// A seeded 3D stellar disk. Depth, radial spread, arm pitch and core shape vary per galaxy.
const Cosmos=(()=>{
 const {random,tau}=Atlas;
 const catalogue=[
  ['Milky Way','Our galaxy','From inside its disk, our galaxy looks like a pale band across the sky. The Sun sits on a smaller branch called the Orion Spur.','Home','Barred spiral','Local Group',4,.83],
  ['Andromeda','Messier 31','The nearest large galaxy to the Milky Way. Its light has travelled for about 2.5 million years to reach us.','2.5 million ly','Spiral','Local Group',2,.30],
  ['Triangulum','Messier 33','A smaller neighbor of Andromeda, Triangulum has loosely wound arms lit by large regions of new stars.','3 million ly','Spiral','Local Group',3,.91],
  ['Whirlpool','Messier 51','Two sweeping arms curl around the center of this galaxy. A smaller companion pulls at the end of one arm.','31 million ly','Spiral','Canes Venatici',2,1.12]
 ];
 const plates=new Map();
 const clouds=new Map();
 const file=id=>'disc-'+id+'.jpg';
 // Split a precomputed radiance map and its co-registered dust strip once,
 // outside the animation loop. No downloads are needed while the disc turns.
 function install(id,image){
   const n=image.width;
   const dust=document.createElement('canvas');
   dust.width=dust.height=n/2;
   const dc=dust.getContext('2d');
   dc.drawImage(image,0,n,n,n/2,0,0,n/2,n/2);
   const map=dc.getImageData(0,0,n/2,n/2);
   for(let i=0;i<map.data.length;i+=4){
     const density=map.data[i];
     map.data[i]=19;map.data[i+1]=11;map.data[i+2]=9;map.data[i+3]=density;
   }
   dc.putImageData(map,0,0);
   // A smaller, softly sampled layer represents light above and below the plane.
   const diffuse=document.createElement('canvas');
   diffuse.width=diffuse.height=240;
   const g=diffuse.getContext('2d');
   g.imageSmoothingQuality='high';g.drawImage(image,0,0,n,n,0,0,240,240);
   plates.set(id,{image,dust,diffuse,n});
 }
 function field(id,count){
   const rnd=random(941+id),normal=()=>rnd()+rnd()+rnd()+rnd()-2;
   const arms=catalogue[id][6],pt=new Float32Array(count*7);
   const pitch=[3.08,5,2.22,2.45][id];
   for(let i=0;i<count;i++){
     const core=rnd()<[.17,.29,.085,.14][id],wide=rnd()<.25;
     const r=.09+.9*rnd()**.91;
     const theta=(wide?rnd():Math.floor(rnd()*arms)/arms)*tau+
         pitch*Math.log((r+.085)/.29)+normal()*(.24+.042/r);
     const size=core?.02+.26*rnd()**1.6:0;
     const x=core?normal()*size*(id===0?1.7:1):r*Math.cos(theta);
     const y=core?normal()*size:r*Math.sin(theta);
     const z=normal()*(core?size*.83:wide?.078:.014+.027*r);
     const l=(.18+.82*rnd()**6)*(core?.56:Math.min(1,(1-r)*3.8));
     const warm=core||wide&&rnd()<.55||rnd()<.15;
     pt.set([x,y,z,warm?1:.64,warm?.76:.81,warm?.54:1,l],7*i);
   }
   return pt;
 }
 function mist(ctx,x,y,rx,ry,color,opacity){
   ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);glow(ctx,0,0,1,color,opacity);ctx.restore();
 }
 // Cool foreground light in the M31 illustration. These points
 // stay in a fixed volume, separate from the measured nearby-star catalogues.
 const violet=(()=>{
   const rnd=random(312031),normal=()=>rnd()+rnd()+rnd()-1.5;
   const knots=Array.from({length:34},(_,i)=>{
     const a=tau*(i+.25*rnd())/34,d=.61+.34*rnd();
     return [d*Math.cos(a),d*Math.sin(a),normal()*.108,.025+.109*rnd()];
   });
   const points=Array.from({length:1260},(_,i)=>{
     const [x,y,z,w]=knots[i%knots.length],b=rnd()**6;
     if(i%4!==0)return [x+w*normal(),y+w*normal(),z+w*.52*normal(),b,false];
     return [3.2*rnd()-1.6,1.92*rnd()-.96,rnd(),b,true];
   });
   return function accents(g,r,u,v,s,k){
     const taper=Math.min(1,r/136);
     for(const [x,y,z,w] of knots){
       const d=x*v+y*u,X=x*u-y*v,Y=d*s-z*k;
       mist(g,X,Y,w*1.94,w*(.53+.8*Math.abs(s)),'98,143,199',(.023+.011*d)*taper);
     }
     for(const [x,y,z,b,foreground] of points){
       const d=x*v+y*u,depth=foreground?z:d*k+z*s;
       const q=1/(1-depth*(.12+.16*Math.min(1,r/1150)));
       const X=(foreground?x-.24*v*z:x*u-y*v)*q;
       const Y=(foreground?y+.32*(s-.296)*z:d*s-z*k)*q;
       const light=.51*taper*Math.min(1,Math.hypot(X,Y)*2.6)*(.36+.64*b)*(.82+.18*depth);
       const w=Math.min(2.7,.58+.0015*r)*(.64+b*(foreground?1.68:.88))*q/r;
       if(b>.54){
         glow(g,X,Y,7*w,foreground?'112,152,221':'121,155,220',.49*light);
         glow(g,X,Y,2.2*w,'169,196,244',.88*light);
       }
       g.globalAlpha=Math.min(1,light);
       g.fillStyle=b>.54?'#f5f3ff':foreground?'#cab3ff':'#96bee2';
       g.fillRect(X-w*.5,Y-w*.5,w,w);
       if(foreground&&b>.90){
         g.globalAlpha=light*.34;g.fillRect(X-w*3,Y-w*.13,w*6,w*.26);
         g.fillRect(X-w*.13,Y-w*3,w*.26,w*6);
       }
       g.globalAlpha=1;
     }
   };
 })();
 function disk(ctx,id,x,y,r,yaw,tilt,roll,quality=1,opacity=1,variant=null){
   const plate=plates.get(id),thumb=quality<.3;
   const variantHue=variant?.tone;
   const hue=variantHue===4?'255,170,104':variantHue===0?'186,214,255':'255,215,168';
   if(!clouds.has(id))clouds.set(id,field(id,9700));
   const stars=clouds.get(id);
   const u=Math.cos(yaw),v=Math.sin(yaw),s=Math.sin(tilt),k=Math.cos(tilt),h=Math.abs(s);
   const aspect=(variant?.stretch||1)*(s<0?-1:1)*Math.hypot(s,.008*k);
   const near=Math.exp(-h*3.8),bulge=[.255,.325,.132,.18][id];
   ctx.save();ctx.translate(x,y);ctx.rotate(roll);ctx.scale(r,r);
   ctx.globalCompositeOperation='lighter';
   ctx.globalAlpha=opacity;
   mist(ctx,0,0,1.09,Math.hypot(h,.154*k),'100,131,193',.19+.12*near);
   mist(ctx,0,0,.81,Math.hypot(h*.74,.092*k),'206,162,130',.095+.21*near);
   function layer(source,dy,alpha){
     ctx.save();ctx.translate(0,dy);ctx.scale(1,aspect);ctx.rotate(yaw);
     ctx.globalAlpha=opacity*Math.min(1,alpha);
     ctx.drawImage(source,0,0,source.width,source.width,-1.1,-1.1,2.2,2.2);
     ctx.restore();
   }
   // Use the small disc for distant spirals. Bring in the full-resolution
   // texture only as a galaxy approaches, blending across the boundary.
   if(plate){
     // Vary the inclination and stellar populations, keeping each cell fixed.
     const high=thumb?Math.min(1,Math.max(0,(r-74)/45)):1;
     if(high<1)layer(plate.diffuse,0,1-high);
     if(high>0)for(const distance of [-.052,-.024,0,.024,.052]){
       const outer=Math.abs(distance)>.03;
       layer(plate.diffuse,distance*k,high*(outer?.068:.135)*(1+near*.8));
     }
     if(high>0)layer(plate.image,0,.93*high);
     if(variant?.cell&&r>44){
       const scatter=random(Math.imul(variant.cell[0],92341)^Math.imul(variant.cell[1],41981)^Math.imul(variant.cell[2],234697));
       for(let j=0;j<54;j++){
         const t=scatter()*tau,dist=.26+.62*scatter(),z=(scatter()-.5)*.086;
         const angle=t+yaw,d=dist*Math.sin(angle);
         ctx.globalAlpha=opacity;
         mist(ctx,dist*Math.cos(angle),d*aspect+z*k,.028+.12*scatter(),.045+.04*scatter(),
           j%3?hue:'157,185,255',.025+.09*scatter());
       }
     }
   }
   // Project the full 3D population. These points cross the edge of the thin
   // disc at different heights, even if the observer is exactly in its plane.
   const n=thumb?Math.min(560,Math.ceil(3.6*r)):quality<.65?2200:quality<.9?4200:9700;
   const pixel=(thumb?.78:Math.min(1.4,.72+r*.00058))/r;
   function population(front){
     for(let i=0;i<7*n;i+=7){
       const Y=stars[i]*v+stars[i+1]*u;
       if((Y*k+stars[i+2]*s>0)!==front)continue;
       const distance=Y*k+stars[i+2]*s;
       // Foreground stars separate from the disc as the camera approaches.
       const perspective=1/(1-distance*(.12+.16*Math.min(1,r/1150)));
       const X=(stars[i]*u-stars[i+1]*v)*perspective,V=(Y*s-stars[i+2]*k)*perspective;
       const lum=stars[i+6],w=pixel*(.48+.85*lum)*perspective;
       ctx.fillStyle=stars[i+3]===1?'#ffe2bd':'#bddeff';
       ctx.globalAlpha=opacity*Math.min(.94,lum*perspective*(plate?.57:1)*(thumb?.7:1));
       ctx.fillRect(X-w*.5,V-w*.5,w,w);
       if(lum>.925&&!thumb){
         ctx.globalAlpha=.073;ctx.fillRect(X-1.5*w,V-1.5*w,w*3,w*3);
       }
     }
     ctx.globalAlpha=opacity;
   }
   population(false);
   const ratio=Math.hypot(h,.63*k);
   mist(ctx,0,0,bulge,bulge*ratio,'255,186,115',.31);
   mist(ctx,0,0,bulge*.61,bulge*.61*ratio,hue,.25);
   mist(ctx,0,0,bulge*.25,bulge*.25*ratio,'255,231,191',.49);
   // Only foreground absorption can eclipse the bulge. Flip the near side
   // when crossing the disc and blend to a narrow dust belt at grazing angles.
   if(plate&&(!thumb||r>100)){
     ctx.save();ctx.globalCompositeOperation='source-over';
     ctx.beginPath();ctx.rect(-1.12,s<0?-1.12:0,2.24,1.12);ctx.clip();
     layer(plate.dust,.005*k,.12+.77*near);
     ctx.restore();
   }
   if(h<.23){
     ctx.globalCompositeOperation='source-over';
     mist(ctx,0,.024*s,.97,.021+.24*h,'24,11,5',.97*(1-h/.23)**2);
     ctx.globalCompositeOperation='lighter';
   }
   mist(ctx,0,0,.032,.029,'255,246,223',.68*(1-.77*near));
   population(true);
   if(id===1&&!thumb)violet(ctx,r,u,v,s,k);
   ctx.restore();
 }
 function glow(c,x,y,r,rgb,opacity){
   const f=c.createRadialGradient(x,y,0,x,y,r);
   f.addColorStop(0,'rgba('+rgb+','+opacity+')');f.addColorStop(.3,'rgba('+rgb+','+opacity*.31+')');
   f.addColorStop(1,'rgba('+rgb+',0)');c.fillStyle=f;c.fillRect(x-r,y-r,r*2,r*2);
 }
 function sky(ctx,w,h,image,galactic){
   const rnd=random(501);
   ctx.fillStyle='#02040a';ctx.fillRect(0,0,w,h);
   ctx.save();ctx.globalCompositeOperation='lighter';
   if(!galactic){
    ctx.save();ctx.translate(w*.62,h*.43);ctx.rotate(-.44);
    const span=Math.max(w*.62*.905+h*.57*.427,2*(w*.62*.427+h*.57*.905))*2.04;
    ctx.globalAlpha=.92;ctx.drawImage(image,-span*.5,-span*.25,span,span*.5);ctx.restore();
    glow(ctx,w*.64,h*.4,w*.48,'22,37,62',.31);
   }
   for(let i=0;i<Math.floor(w*h/(galactic?480:995));i++){
    const x=rnd()*w,y=rnd()*h,u=rnd(),r=.22+.98*u**10;
    const color=rnd()<.22?'255,228,197':rnd()<.4?'168,206,255':'232,238,255';
    ctx.fillStyle='rgba('+color+','+(.12+u**4*.72)+')';
    ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
    if(u>.988)glow(ctx,x,y,r*6,color,.34);
   }
   ctx.restore();
 }
 return {catalogue,disk,field,sky,glow,install,file,mist,ready:id=>plates.has(id)};
})();
if(typeof module!=='undefined')module.exports=Cosmos;
