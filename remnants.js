// Shared by Orbit, Free Flight, and the classic tour. Distances in the black
// hole image are in units of the critical impact parameter, not flight units.
const Remnants=(()=>{
 const PI=Math.PI,clamp=x=>Math.max(0,Math.min(1,x));
 const rng=Atlas.random(8319),grain=Float32Array.from({length:65536},rng);
 function noise(x,y){
   let i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;
   u*=u*(3-2*u);v*=v*(3-2*v);
   const a=i&255,b=(i+1)&255,c=(j&255)<<8,d=((j+1)&255)<<8;
   return (grain[c+a]*(1-u)+grain[c+b]*u)*(1-v)+(grain[d+a]*(1-u)+grain[d+b]*u)*v;
 }
 const buffers={};
 function buffer(key,w,h){
   let entry=buffers[key];
   if(!entry){
     const cv=document.createElement('canvas'),g=cv.getContext('2d');
     entry=buffers[key]={cv,g};
   }
   if(entry.cv.width!==w||entry.cv.height!==h||!entry.px){
     entry.cv.width=w;entry.cv.height=h;
     entry.px=entry.g.createImageData(w,h);
   }
   return entry;
 }
 // Schwarzschild null orbit in the plane of each ray. u = Schwarzschild
 // radius / radius. Tabulate u(phi) once, stopping at capture or escape.
 const N=2560,M=384,B=6,critical=Math.sqrt(27)/2;
 let orbits;
 function integrate(){
   orbits=new Float32Array((N+1)*M);
   const h=PI/128;
   for(let i=1;i<=N;i++){
     let u=0,v=N/(i*B*critical);
     for(let j=1;j<M;j++){
       v+=h*.5*u*(1.5*u-1);
       u+=h*v;
       if(u<=0||u>=1)break;
       v+=h*.5*u*(1.5*u-1);
       orbits[i*M+j]=u;
     }
   }
 }
 function orbit(b,phi){
   if(!orbits)integrate();
   const n=b*N/B,m=phi*128/PI;
   if(n<1||n>=N||m<0||m>=M-1)return 0;
   const i=n|0,j=m|0,p=i*M+j,s=n-i,t=m-j;
   return (orbits[p]*(1-t)+orbits[p+1]*t)*(1-s)+(orbits[p+M]*(1-t)+orbits[p+M+1]*t)*s;
 }
 // Intersect the equator on successive half-turns. A thin, turbulent
 // emitting disc is a model choice. Its colour scale is illustrative.
 function blackHole(ctx,r,yaw,pitch,time,quality){
   const side=2*Math.ceil(Math.min(quality<.6?166:quality<.95?283:620,Math.max(28,r*5.9)));
   const s=Math.max(.026,Math.abs(Math.sin(pitch))),c=Math.sqrt(1-s*s);
   const half=Math.ceil(side*Math.min(.5,.178+.4*s)),width=side/11.8;
   const {cv,g,px}=buffer('hole',side,2*half);
   if(!px){Cosmos.glow(ctx,0,0,r,'246,181,96',.6);return}
   // Reuse an exposure between animation ticks. Dragging uses a smaller
   // buffer and the full image is restored on release.
   const stamp=[side,half,Math.round(yaw*50),Math.round(pitch*180),Math.floor(time*3)].join('/');
   if(buffers.hole.stamp!==stamp){
   buffers.hole.stamp=stamp;
   const data=px.data;data.fill(0);
   const turn=yaw+time*.085;
   for(let y=0,k=0;y<2*half;y++){
     const Y=(half-y-.5)/width;
     for(let x=0;x<side;x++,k+=4){
       const X=(x+.5-side*.5)/width,b=Math.sqrt(X*X+Y*Y);
       if(b>5.88)continue;
       const phi=Math.atan2(s*b,-Y*c);
       const theta=Math.atan2(-Y,X*s);
       let light=0,blue=0;
       for(let j=0;j<3;j++){
         const u=orbit(b,phi+j*PI);
         if(!u||b<1&&j>0)break;
         const d=1/(critical*u);
         if(b<.98&&(Y>0||phi>.5*PI||b<1.1*s))break;
         if(d<1.16||d>5.75)continue;
         const hot=1.16/d,v=theta+turn+(j?j*PI:0)-time*.52*hot**1.5;
         const a=Math.sin(v),q=Math.cos(v),offset=d+.05*noise(9*d+a,3*q+4*d);
         const t=noise(offset*19+q*1.3,a*2.7+offset*7);
         const filaments=.36+.68*t*t+.66*noise(offset*78+a*4,q*6)+.55*noise(d*191+4*q,a*8+3*t);
         const approaching=-X*c/Math.max(d,1)*(pitch<0?-1:1);
         const boost=Math.sqrt(1-1.5*u)/Math.max(.4,1-.33*approaching*Math.sqrt(hot));
         const intensity=filaments*hot**1.85*clamp((d-1.16)*6)*clamp((5.75-d)*.55)*boost**2.7;
         light+=intensity*(j===0?2.4:j===1?1.64:1.15);
         blue+=intensity*(.3+boost*.65);
         if(j===0)break;
       }
       const rim=Math.abs(b-1),edge=Math.abs(Y)/(.095+.032*b+s*b*.44);
       const haze=.24*Math.exp(-rim*5)+.48*Math.exp(-rim*width*.82)+.34*Math.exp(-edge*edge*.6-b*.48);
       const glow=haze*clamp((5.85-b)*.68)*(b<1?.11:1);
       const heat=light+.61*blue;
       const a=b<1?1:clamp(light*4+glow*1.2);
       if(a<=.001)continue;
       data[k]=(1-Math.exp(-3.1*heat-1.72*glow))*255/a;
       data[k+1]=(1-Math.exp(-1.28*heat**1.12-.81*glow))*252/a;
       data[k+2]=(1-Math.exp(-.56*heat**1.33-.38*glow))*248/a;
       data[k+3]=255*a;
     }
   }
   g.putImageData(px,0,0);
   }
   ctx.save();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
   const unit=r/width;
   ctx.scale(1,pitch<0?-1:1);
   ctx.drawImage(cv,-r*5.9,-half*unit,11.8*r,2*half*unit);
   ctx.globalCompositeOperation='lighter';
   Cosmos.mist(ctx,-r*.75,0,r*5.3,r*(.59+1.4*s),'250,143,61',.095);
   ctx.restore();
 }
 // Emissive wind and two polar outflows in star-centred coordinates.
 // Radii are compressed so the star, shocks and jets can be seen together.
 let flow;
 function makeWind(){
   const rnd=Atlas.random(1481),normal=()=>rnd()+rnd()+rnd()-1.5;
   const pts=[];
   for(let i=0;i<3700;i++){
     const a=rnd()*2*PI,t=i%3,q=rnd(),f=.18*Math.sin(3*a+2*t)+.15*Math.cos(7*a+t);
     const R=2.4+.94*t+f+normal()*(.24+.87*q*q);
     const y=.25*Math.sin(2*a)+normal()*(.115+.43*q*q);
     pts.push([Math.cos(a)*R,y,Math.sin(a)*R,.25+q*.78,.056*(1-t*.21)*(.69+.54*Math.cos(3*a+t)),t]);
   }
   for(let j=0;j<2400;j++){
     const d=rnd(),l=.94+6.35*d,side=j%2?1:-1;
     const t=.5*d*Math.sin(l*1.62+side),w=.04+d*(.26+.74*rnd()**3);
     pts.push([side*t+w*normal(),l*side,.44*d*Math.cos(l*1.7)+w*normal(),.14+.41*rnd()+d*.47,.09*(1-d)**1.45,3]);
   }
   return pts;
 }
 function pulsar(ctx,r,yaw,pitch,time,quality){
   if(!flow)flow=makeWind();
   const a=Math.sin(yaw),b=Math.cos(yaw),s=Math.sin(pitch),c=Math.cos(pitch);
   ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1;
   Cosmos.glow(ctx,0,0,r*6.7,'50,104,167',.37);
   const kinds=['153,197,250','110,136,230','213,142,108','158,223,255'];
   const sprites=kinds.map((color,i)=>{
     if(!buffers['w'+i]){
       const cv=document.createElement('canvas');cv.width=cv.height=48;
       Cosmos.glow(cv.getContext('2d'),24,24,24,color,.17);buffers['w'+i]=cv;
     }
     return buffers['w'+i];
   });
   function wind(front){
     const step=quality<.6?7:quality<.9?5:2;
     for(let i=0;i<flow.length;i+=step){
       const [x,y,z,w,bright,k]=flow[step===2?i+(i/2%2):i],d=x*a+z*b,depth=d*c+y*s;
       if((depth>0)!==front)continue;
       const scale=r/(1-.052*depth),X=(x*b-z*a)*scale,Y=(d*s-y*c)*scale;
       const size=scale*w*.84;
       ctx.globalAlpha=clamp(bright*step*(k===3?.91:.55+.27*depth/4)*(.85+.15*Math.cos(time*1.7-y*3+x)));
       ctx.drawImage(sprites[k],X-size,Y-size,size*2,size*2);
     }
     ctx.globalAlpha=1;
   }
   wind(false);
   Cosmos.glow(ctx,0,0,r*2.8,'92,163,248',.53);
   const n=Math.ceil(Math.min(quality<.9?196:392,Math.max(20,2.3*r)));
   const {cv,g,px}=buffer('surface',n,n);
   if(px){
     const data=px.data,spin=yaw+time*.81,sa=Math.sin(spin),ca=Math.cos(spin);
     for(let j=0,k=0;j<n;j++){
       const v=1-2*(j+.5)/n;
       for(let i=0;i<n;i++,k+=4){
         const x=2*(i+.5)/n-1,z2=1-x*x-v*v;
         if(z2<0){data[k+3]=0;continue}
         const z=Math.sqrt(z2),y=c*v+s*z,d=c*z-s*v;
         const X=x*ca+d*sa,Z=d*ca-x*sa;
         const u=X+.49*Z,l=y-.39*Z;
         const f=.45*noise(u*4,l*4)+.24*noise(u*12,l*11)+.18*noise(37*u,36*l)+.13*noise(97*u,l*97);
         const hot=Math.exp(-14*(1-(.31*X+.66*y+.684*Z)))+.81*Math.exp(-25*(1-(-.72*X-.46*y-.52*Z)));
         const val=(.13+f*.83+.15*z)*(.57+.47*Math.sqrt(z)),edge=Math.exp(-z*6);
         data[k]=val*192+hot*315+edge*77;
         data[k+1]=val*302+hot*140+edge*133;
         data[k+2]=val*411+hot*46+edge*206;
         data[k+3]=255*clamp(z2*n*.32);
       }
     }
     g.putImageData(px,0,0);
     ctx.globalCompositeOperation='source-over';ctx.drawImage(cv,-r,-r,r*2,r*2);
     ctx.globalCompositeOperation='lighter';
   }
   wind(true);
   ctx.restore();
 }
 // The other sky is sampled in spherical coordinates. The bend grows
 // towards the throat. This is a speculative lens, not an observation.
 let pano;
 function sky(image){
   const w=1536,h=768,cv=document.createElement('canvas');cv.width=w;cv.height=h;
   const g=cv.getContext('2d');g.drawImage(image,0,0,w,h);
   pano=g.getImageData(0,0,w,h).data;
 }
 function wormhole(ctx,r,yaw,pitch,time,quality){
   const size=2*Math.ceil(Math.max(15,Math.min(r*1.41,quality<.9?206:352)));
   const {cv,g,px}=buffer('gate',size,size);
   if(!px){Cosmos.glow(ctx,0,0,r,'144,184,255',.39);return}
   const data=px.data,a=Math.sin(pitch),b=Math.cos(pitch),turn=(yaw+time*.044)/(2*PI);
   for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i+=4){
     const u=(x+.5-size/2)*2.86/size,v=(y+.5-size/2)*2.86/size,d=Math.sqrt(u*u+v*v);
     if(d>=1.425){data[i+3]=0;continue}
     const h=Math.abs(1-d),angle=d<1?d*.78-.53*Math.log(h+.0001):.48*Math.log(h+.0001)+.41;
     const s=Math.sin(angle)/Math.max(.0001,d),c=Math.cos(angle);
     const lon=.5+turn+Math.atan2(u*s,c*b-v*s*a)/(2*PI);
     const lat=.5+Math.asin(Math.max(-1,Math.min(1,c*a+v*s*b)))/PI;
     const k=((Math.min(767,lat*768|0)*1536)+((lon-Math.floor(lon))*1536|0))*4;
     const glow=.68*Math.exp(-h*360)+.51*Math.exp(-h*34)+.14*Math.exp(-h*7);
     const exposure=d<1?3.7:2.25;
     const core=pano?pano[k+1]:noise(lon*390,lat*290)*36;
     data[i]=(pano?pano[k]:core)*exposure+127*glow;
     data[i+1]=core*exposure+172*glow;
     data[i+2]=(pano?pano[k+2]:core)*exposure+236*glow;
     data[i+3]=255*clamp((1.425-d)*3.6);
   }
   g.putImageData(px,0,0);ctx.save();ctx.globalCompositeOperation='source-over';
   ctx.globalAlpha=1;ctx.drawImage(cv,-1.43*r,-1.43*r,r*2.86,r*2.86);ctx.restore();
 }
 return {blackHole,pulsar,wormhole,sky,orbit};
})();
if(typeof module!=='undefined')module.exports=Remnants;
