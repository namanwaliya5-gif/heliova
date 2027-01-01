// Depth comes from each luminous sample's position, including the cloudy
// structure in a spiral arm. No image of a galaxy is scaled on the screen.
function starlight(canvas,small){
 const ctx=canvas.getContext('2d',{alpha:false});
 const {distance,clamp,norm,star,solar,galaxies,regions}=Navigator3D;
 const {random,tau}=Atlas;
 const rnd=random(20261218),bell=()=>rnd()+rnd()+rnd()-1.5;
 const colors=['#abcaff','#ffe5bd','#eff6ff','#649bfa','#ff904e','#b795ff','#58e0ee','#f57992','#ffe0a0'];
 const sprites=colors.map(color=>{
   const c=document.createElement('canvas');c.width=c.height=96;
   const g=c.getContext('2d'),rad=g.createRadialGradient(48,48,0,48,48,48);
   for(const [t,opacity] of [[0,'ff'],[.11,'cb'],[.27,'65'],[.56,'18'],[1,'00']])rad.addColorStop(t,color+opacity);
   g.fillStyle=rad;g.fillRect(0,0,96,96);return c;
 });
 const sky=Array.from({length:small?5200:9300},()=>{
   const x=2*rnd()-1,t=tau*rnd(),r=Math.sqrt(1-x*x);
   return [r*Math.cos(t),x,r*Math.sin(t),rnd()**6,rnd()<.22?1:0];
 });
 const disks=Array.from({length:4},(_,k)=>Cosmos.field(k,small?16600:32500));
 const catalog=Neighbors.slice(1).map(a=>[...star(a),clamp((16-a[4])*.075,.16,1.45),a[5]>.86?1:0]);
 const tracks=Atlas.planets.map((_,j)=>Array.from({length:241},(_,i)=>solar(Atlas.orbit(j,0,i*tau/240))));
 const seeds=Array.from({length:8500},()=>[rnd(),rnd(),bell(),bell(),bell(),rnd()]);
 const belt=seeds.slice(0,3200).map(([q,u,x,y,z,s])=>[q*tau,84+x*5,y*3,.015+.18*s**9,.0025*(.87+u*.26)]);
 let key,far=[],fieldColor;
 function draw(eye,axes,F,P,days,time,paths){
   const w=canvas.width,h=canvas.height,W=w/2,H=h/2,[r,u,b]=axes;
   const pixels=Math.max(.84,h/900),dist=norm(eye),sat=x=>clamp(x,0,1);
   ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
   ctx.fillStyle='#02040a';ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='lighter';
   draw.targets=[];
   let X,Y,Z;
   function at(x,y,z,pad=0){
     Z=-(x*b[0]+y*b[1]+z*b[2]);if(Z<.0001)return false;
     const s=F/Z;
     X=W+s*(x*r[0]+y*r[1]+z*r[2]);
     if(X < -pad||X>w+pad)return false;
     Y=H-s*(x*u[0]+y*u[1]+z*u[2]);
     return Y>=-pad&&Y<h+pad;
   }
   function point(x,y,z,pad=0){return at(x-eye[0],y-eye[1],z-eye[2],pad)}
   function mist(i,radius,a){
     if(a<.003||radius<.2)return;
     const d=Math.min(radius,1.5*h);
     ctx.globalAlpha=Math.min(a,1);ctx.drawImage(sprites[i],X-d,Y-d,d*2,d*2);
   }
   function dot(i,size,alpha){
     if(alpha<.006)return;
     if(i!==fieldColor){ctx.fillStyle=colors[i];fieldColor=i}
     ctx.globalAlpha=Math.min(1,alpha);
     ctx.fillRect(X-size*.5,Y-size*.5,size,size);
   }
   fieldColor=-1;
   for(const s of sky)if(at(s[0],s[1],s[2])){
     dot(s[4],pixels*(.78+s[3]*.96),.18+s[3]*.56);
     if(s[3]>.83)mist(s[4],7*pixels,.38);
   }
   if(dist<105000)for(const s of catalog)if(point(s[0],s[1],s[2])){
     const k=s[3]*sat((105000-dist)/63000),size=pixels*(.72+k+Math.min(4,500/Z));
     dot(s[4],Math.min(1.9*pixels,size),k*.76);
     if(k>.62||Z<1200)mist(s[4],size*4.3,k*.44);
   }
   // Resolve the apparent inclination and position angle from the observer
   // and the object's world-space north. A camera roll rotates the entire field.
   function angles(g,D){
     const q=g.p,c=Math.cos(g.tilt||0),s=Math.sin(g.tilt||0);
     const x=(eye[0]-q[0])/D,y=(eye[1]-q[1])/D,z=(eye[2]-q[2])/D;
     const pitch=Math.asin(clamp(c*y+s*z,-1,1));
     const yaw=Math.atan2(x,c*z-s*y);
     const roll=Math.atan2(c*r[1]+s*r[2],c*u[1]+s*u[2]);
     return [yaw,pitch,roll];
   }
   function galaxy(g,main){
     const [a,d,e]=g.p,R=g.r,D=Math.max(.001,distance(g.p,eye));
     // Adapt the exposure to the foreground, retaining distant structure.
     const focused=draw.focus===g.p||draw.focus?.every((v,i)=>v===g.p[i]);
     const exposure=focused?1:dimSky+(1-dimSky)*sat((R/D-.08)*3.5)*(1-sat(draw.coverage*4));
     const opacity=exposure*(main?1:sat((5900000-D)/1400000));
     if(!opacity)return;
     const scale=F*R/D,c=Math.cos(g.tilt),s=Math.sin(g.tilt);
     const center=point(a,d,e,scale*1.74);
     if(D>R*1.65&&!center)return;
     let plate=0;
     if(center&&D>R*.62&&Z>R*.25){
       const k=F*R/Z,opacity3=opacity*sat((D/R-.62)*1.4);
       if(X>=0&&X<w&&Y>=0&&Y<h&&opacity3>.046&&k>1.3){
         draw.targets.push({x:X,y:Y,size:k,g});
       }
       const [yaw,pitch,roll]=angles(g,D);
       // Keep remote fields faint when the viewer is near a foreground object.
       if(opacity<.15||k<6){
         ctx.save();ctx.translate(X,Y);ctx.rotate(roll);
         ctx.globalAlpha=opacity3*.92;
         const dim=Math.min(k,13),thin=dim*(.25+.67*Math.abs(Math.sin(pitch)));
         ctx.drawImage(sprites[g.tone??0],-dim,-thin,dim*2,2*thin);
         ctx.restore();return;
       }
       if(k>11&&Cosmos.ready(g.kind)&&Z>R*.55){
         plate=sat((k-11)/22)*opacity3;
         ctx.save();ctx.globalAlpha=1;
         Cosmos.disk(ctx,g.kind,X,Y,k,yaw+(g.spin||0),pitch,roll,.24,.87*plate,g);
         ctx.restore();fieldColor=-1;
       }
       if(plate<opacity3){
         const alpha=(opacity3-plate)*(.55+.43*sat(k/12));
         ctx.save();ctx.translate(X,Y);ctx.rotate(roll);
         ctx.globalAlpha=alpha;ctx.drawImage(sprites[g.tone??1],-k,-k*.57,k*2,k*1.14);
         ctx.globalAlpha=alpha*.69;ctx.drawImage(sprites[2],-.38*k,-.29*k,k*.76,k*.58);
         ctx.restore();
       }
     }
     const data=disks[g.kind];
     const along=sat((D/R-.55)*1.35),dim=(.085+.54*along)*opacity;
     const maxMist=small?49:68;
     if(scale<14)return;
     const n=Math.min(data.length/7,Math.ceil(scale*scale*.13+14));
     const spin=g.spin||0,A=Math.cos(spin),B=Math.sin(spin);
     const spread=Math.max(.72,scale/(small?360:430));
     for(let j=0;j<n;j++){
       const i=j*7,x=(A*data[i]-B*data[i+1])*R,y=data[i+2]*R,z=(B*data[i]+A*data[i+1])*R;
       if(!point(a+x,d+c*y-s*z,e+s*y+c*z,4))continue;
       const lum=data[i+6],warm=data[i+3]>.85,ratio=F*R/Z;
       const size=clamp(ratio*.0017,.68*pixels,1.65*pixels);
       const fade=1/(1+Math.max(0,ratio*.0015-1));
       const light=dim*lum*Math.min(1.25,.69*spread)*Math.min(1,scale/75)*fade*(warm?.39:1);
       if(j%7===0)mist(warm?1:3,clamp(ratio*.061,1,maxMist),light*(warm?.026:.118)*(1-.78*plate));
       if(lum>.83)mist(warm?8:0,size*4,.52*light);
       dot(warm?1:0,size,light*(1-.52*plate));
     }
     // Stable, nested star populations. Move into any galactic disk and
     // smaller regions resolve, fixed in space even while rolling the camera.
     if(D<R*1.4){
       for(const step of [R*.075,R*.0075,R*.00075]){
         const ix=Math.floor((eye[0]-a)/step),iy=Math.floor((eye[1]-d)/step),iz=Math.floor((eye[2]-e)/step);
         for(let l=-2;l<=2;l++)for(let m=-2;m<=2;m++)for(let n=-2;n<=2;n++){
           const xx=ix+l,yy=iy+m,zz=iz+n;
           const local=random(Math.imul(xx,312389)^Math.imul(yy,82091)^Math.imul(zz,987731)^Math.floor(step));
           const y=((yy+.5)*c+(zz+.5)*s)*step/R;
           if(Math.abs(y)>.22)continue;
           for(let j=0;j<(small?10:18);j++){
             const x=(xx+local())*step,v=(yy+local())*step,z=(zz+local())*step,t=local();
             if(!point(a+x,d+v,e+z))continue;
             const f=sat(2.1-Z/step)*sat((1.14-D/R)*6)*sat(1-Math.abs(y)*4.7);
             const size=clamp(step/Z*.78,.75,4)*pixels;
             dot(t>.78?1:0,size,f*(.2+t*.65));
             if(t>.83)mist(0,6*size,f*.41);
           }
         }
       }
     }
   }

   const dimSky=.078+.86*sat((dist-11000)/470000)*(1-.77*sat((draw.coverage-.08)*4));
   const next=eye.map(x=>Math.floor(x/590000)).join(',');
   if(next!==key){key=next;far=regions(eye,random)}
   for(const g of far)galaxy(g,false);
   for(const g of galaxies)if(draw.focus!==g.p)galaxy(g,true);
   for(const g of galaxies)if(draw.focus===g.p)galaxy(g,true);
   // The two early galaxies are compact, irregular knots, not spirals.
   for(const id of [25,26]){
     const [a,d,e]=P[id],D=distance(eye,P[id]),R=id===25?29500:38400;
     if(D>540000||D>R*2&&!point(a,d,e,F*R*2/D))continue;
     for(let j=0;j<5200;j++){
       const [q,k,x,y,z,t]=seeds[j],size=(.085+.47*q*q)*R;
       const side=id===25?(j%2?1:-1):0;
       if(!point(a+x*size+side*R*.49,d+y*size+side*R*.18,e+z*size+side*R*.29,30))continue;
       const rad=F*R/Z,col=id===25?(t>.5?3:0):(t>.3?4:8);
       if(j%4===0)mist(col,Math.min(rad*.14,64),.032);
       dot(col,clamp(rad*.003,.54,2.4),.14+t*.58);
       if(t>.96)mist(2,rad*.042,.62);
     }
   }
   if(dist<12000){
     for(const id of [22,23,24]){
       const pos=P[id],D=Math.max(.001,distance(eye,pos)),R=[250,3.5,9][id-22];
       const span=F*R/D,reach=id===22?1.7:id===23?8:6;
       if(!point(...pos,span*reach))continue;
       if(span<2.8){mist(id===24?8:0,span*3,.6);continue}
       const [yaw,pitch,roll]=angles({p:pos},D);
       ctx.save();ctx.translate(X,Y);ctx.rotate(roll);ctx.globalAlpha=1;
       const quality=draw.moving?.47:small?.87:1;
       if(id===22){
         Beyond.nursery(ctx,Math.min(4*h,span),yaw,pitch,quality);
       }else if(id===23){
         Remnants.pulsar(ctx,Math.min(2*h,span),yaw,pitch,time,quality);
       }else{
         Remnants.blackHole(ctx,Math.min(2*h,span),yaw,pitch,time,quality);
       }
       ctx.restore();fieldColor=-1;
     }
   }
   if(dist<2800){
     if(paths&&dist<1400){
       ctx.globalAlpha=.3*sat((1400-dist)/700);ctx.lineWidth=.87*pixels;
       tracks.forEach((track,i)=>{
         ctx.strokeStyle=i===2?'#61c5ff':'#879fbc';ctx.beginPath();
         let contiguous=false;
         for(const v of track){
           if(!point(v[0],v[1],v[2],w)){contiguous=false;continue}
           if(contiguous)ctx.lineTo(X,Y);else ctx.moveTo(X,Y);
           contiguous=true;
         }
         ctx.stroke();
       });
     }
     for(const [a,radius,y,size,rate] of belt){
       const ang=a+(days-6408)*rate;
       if(!point(radius*Math.sin(ang),y,radius*Math.cos(ang)))continue;
       const width=clamp(size*F/Z,.55,38);
       if(width<2.5)dot(1,width,.32);
       else{
         ctx.globalAlpha=.94;ctx.fillStyle='#776d65';fieldColor=-1;
         ctx.beginPath();
         for(let i=0;i<8;i++){
           const r=width*(.59+.15*Math.sin(i*19+radius*98));
           ctx.lineTo(X+Math.cos(i*tau/8)*r,Y+.83*Math.sin(i*tau/8)*r);
         }
         ctx.fill();dot(1,width*.41,.35);
       }
     }
     const com=P[21],length=norm(com);
     for(let j=0;j<1800;j++){
       const [q,k,x,y,z,t]=seeds[j],r=12*q*q,spread=.13+r*(k<.5?.055:.16);
       if(!point(com[0]+r*com[0]/length+x*spread,com[1]+r*com[1]/length+y*spread,com[2]+r*com[2]/length+z*spread+(k<.5?0:r*r*.023)))continue;
       mist(k<.5?6:1,clamp(F/Z*.5,.38,94),.13*(1-q));
     }
   }
   ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 }
 draw.coverage=0;return draw;
}
if(typeof module!=='undefined')module.exports=starlight;
