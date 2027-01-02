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
 // Reproject the local equirectangular sky by direction only. Picking a
 // different range or translating the eye never rotates the Milky Way.
 // Only rebuild the low-frequency light layer on turns or resizes.
 function panorama(image){
   const source=document.createElement('canvas'),view=document.createElement('canvas');
   const width=source.width=image.width,height=source.height=image.height;
   const input=source.getContext('2d'),out=view.getContext('2d',{alpha:false});
   input.drawImage(image,0,0);
   const src=input.getImageData(0,0,width,height).data;
   const {unit,cross,dot}=Navigator3D;
   // This is an illustrative galactic plane in the compressed world.
   const pole=unit([-.09,.94,-.33]),east=unit(cross(pole,[.83,0,.52])),center=cross(east,pole);
   const rotate=v=>[dot(east,v),dot(pole,v),dot(center,v)];
   let last='',frame,preview=false;
   return function(axes,F,w,h,brightness,moving){
     if(brightness<=0)return;
     const cap=(small?124000:290000)*(moving?.46:1);
     const scale=Math.min(1,Math.sqrt(cap/(w*h)));
     const cols=Math.max(1,Math.round(w*scale)),rows=Math.max(1,Math.round(h*scale));
     const key=[w,h,F,...axes.flat()].join(',');
     // Keep the full projection on a straight zoom. Only a turn needs a
     // new preview, and settling after a turn upgrades it once.
     if(key!==last||preview&&!moving){
       last=key;preview=moving&&scale<1;
       if(!frame||view.width!==cols||view.height!==rows){
         view.width=cols;view.height=rows;frame=out.createImageData(cols,rows);
       }
       const dest=frame.data,[r,u,b]=axes.map(rotate),dx=w/(cols*F),dy=h/(rows*F);
       const ax=width/tau,ay=height*2/tau;
       let j=0;
       for(let y=0;y<rows;y++){
         const v=(rows*.5-y-.5)*dy,left=(.5-cols*.5)*dx;
         let X=v*u[0]-b[0]+left*r[0],Y=v*u[1]-b[1]+left*r[1],Z=v*u[2]-b[2]+left*r[2];
         for(let x=0;x<cols;x++,X+=r[0]*dx,Y+=r[1]*dx,Z+=r[2]*dx){
           const lat=Math.atan2(Y,Math.sqrt(X*X+Z*Z));
           const a=(width*1.5+ax*Math.atan2(X,Z))%width;
           const t=clamp(height*.5-ay*lat,0,height-1.001);
           const l=a|0,k=t|0,fx=a-l,fy=t-k;
           const i=4*(l+width*k),right=l===width-1?i+4-width*4:i+4,row=4*width;
           const sample=c=>(1-fy)*((1-fx)*src[i+c]+fx*src[right+c])+fy*((1-fx)*src[i+row+c]+fx*src[right+row+c]);
           const red=sample(0),green=sample(1),blue=sample(2);
           const lane=1/(1+46*lat*lat);
           const exposure=(.2+lane*2.75)/(1+green*.013);
           dest[j++]=(red*.62+green*.48+blue*.22)*exposure;
           dest[j++]=(green*.72+blue*.33)*exposure;
           dest[j++]=(blue*.72+green*.22)*exposure;
           dest[j++]=255;
         }
       }
       out.putImageData(frame,0,0);
     }
     ctx.globalAlpha=brightness;ctx.drawImage(view,0,0,w,h);ctx.globalAlpha=1;
   };
 }
 let backdrop;
 draw.panorama=image=>{backdrop=panorama(image)};
 // Branch a filament into smaller clumps at different depths. Positions
 // are illustrative and stay fixed when crossing the cloud in free flight.
 // Turbulent filaments break up the edges of the gas clumps. Generate a
 // small bank of sprites only when a nebula comes into view.
 const wisps=new Map();
 function wisp(i,variation){
   const key=i*8+variation;
   if(wisps.has(key))return wisps.get(key);
   const c=document.createElement('canvas');c.width=c.height=128;
   const g=c.getContext('2d'),data=g.createImageData(128,128),rng=random(7249+variation);
   const levels=[4,8,16,32,64,128].map(n=>[n,Float32Array.from({length:(n+1)**2},rng)]);
   const tint=colors[i].slice(1).match(/../g).map(x=>parseInt(x,16));
   for(let y=0;y<128;y++)for(let x=0;x<128;x++){
     const d=Math.hypot(x-64,y-64)/64;
     if(d>=1)continue;
     let f=0,weight=.45;
     for(const [n,v] of levels){
       const xx=x*n/128,yy=y*n/128,l=xx|0,t=yy|0,a=xx-l,b=yy-t;
       const j=t*(n+1)+l;
       const q=(1-b)*((1-a)*v[j]+a*v[j+1])+b*((1-a)*v[j+n+1]+a*v[j+n+2]);
       f+=weight*(1-2*Math.abs(q-.5));weight*=.7;
     }
     const offset=(y*128+x)*4;
     data.data.set(tint,offset);
     data.data[offset+3]=255*Math.min(1,(1-d)**2*Math.max(0,f-.35)**2*3.8);
   }
   g.putImageData(data,0,0);wisps.set(key,c);return c;
 }
 const nebulae=new Map();
 function cloud(id){
   if(nebulae.has(id))return nebulae.get(id);
   const rand=random(31809+id),noise=()=>rand()+rand()+rand()-1.5;
   const knots=[];
   function split(x,y,z,r,k,depth){
     knots.push([x,y,z,r,k,.64+rand()*.7]);
     if(!depth)return;
     for(let j=0;j<3;j++)split(x+noise()*r*.53,y+noise()*r*.56,z+noise()*r*.5,r*(.42+rand()*.21),k,depth-1);
   }
   function filament(nodes,width,types,count){
     for(let i=0;i<count;i++){
       const t=rand()*(nodes.length-1),a=nodes[t|0],b=nodes[(t|0)+1];
       const r=width*(.55+rand()*.74),p=a.map((x,j)=>x+(b[j]-x)*(t%1)+r*noise()*.23);
       split(...p,r,types[Math.floor(rand()*types.length)],small?2:3);
     }
   }
   if(id===49){
     // A young association surrounded by a broken shell of ionised gas.
     filament([[-298,94,6],[-222,195,-35],[-100,202,18],[-28,132,-26],[87,191,-44],[208,143,18],[264,22,42],[205,-89,14],[78,-165,-14],[-44,-248,27],[-122,-124,71],[-256,-44,37],[-298,94,6]],69,[7,4,4,8],231);
     filament([[-160,127,0],[-109,5,50],[7,-85,-34],[132,14,0],[78,73,32]],143,[0,3,5],60);
     filament([[-93,-79,60],[-8,-20,69],[27,34,86],[71,8,104]],28,[8,4,1],32);
   }else{
     // The bright Cygnus Wall borders an irregular dark lane.
     filament([[-221,-63,-42],[-205,76,-38],[-113,179,35],[35,205,14],[197,161,24],[291,74,-30]],186,[7,7,4,0],82);
     filament([[-196,103,-20],[-94,4,5],[-12,-136,20],[38,-194,30],[51,-75,23],[100,-16,-65],[182,0,-51],[224,-146,0]],63,[4,7,1],119);
     filament([[-132,14,26],[-10,-162,14],[14,-179,67],[59,-69,74],[132,-18,66]],22,[7,4,8],85);
   }
   nebulae.set(id,knots);return knots;
 }
 let key,far=[],fieldColor;
 function draw(eye,axes,F,P,days,time,paths){
   const w=canvas.width,h=canvas.height,W=w/2,H=h/2,[r,u,b]=axes;
   const pixels=Math.max(.84,h/900),dist=norm(eye),sat=x=>clamp(x,0,1);
   ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
   ctx.fillStyle='#02040a';ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='lighter';
   if(backdrop)backdrop(axes,F,w,h,sat((11500-dist)/5900)*(draw.system==null?.92:.64),draw.moving);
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
     if(!focused&&(dist<6000||draw.stellar)&&g!==galaxies[0])return;
     if((draw.anchor===49||draw.anchor===50)&&distance(eye,P[draw.anchor])<4200)return;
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
     if(g.id===51&&D<R*8){
       // The golden companion and tidal bridge are a separate 3D population.
       const fade=opacity*sat((8-D/R)/3);
       for(let j=0;j<seeds.length;j++){
         const [q,t,x,y,z,k]=seeds[j],bridge=j<2450;
         const width=bridge?.08:.066+.305*t*t;
         const Xg=(bridge?-.51-.32*q:-.83)+width*x;
         const Yg=(bridge?.04*q:-.045)+width*y*.66;
         const Zg=(bridge?.59-.34*q*q:.24)+width*z*1.29;
         if(!point(a+Xg*R,d+(c*Yg-s*Zg)*R,e+(s*Yg+c*Zg)*R,32))continue;
         const size=F*R/Z;
         if(j%18===0)mist(bridge?0:8,clamp(size*(bridge?.055:.115),1,120),fade*(bridge?.010:.013));
         if(j%4===0)dot(bridge?0:k>.16?8:2,clamp(.0026*size,.55,1.4),fade*(.04+.17*k**4));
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

   const dimSky=draw.anchor===51&&distance(eye,P[51])<370000?.054:draw.stellar?.016:.078+.86*sat((dist-11000)/470000)*(1-.77*sat((draw.coverage-.08)*4));
   // Near a planet the visibility rule above rejects the entire distant
   // field. Avoid rebuilding thousands of galaxies as we cross a cell edge.
   if(draw.focus||dist>=6000&&!draw.stellar){
     const next=eye.map(x=>Math.floor(x/590000)).join(',');
     if(next!==key){key=next;far=regions(eye,random)}
     for(const g of far)galaxy(g,false);
   }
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
   for(const id of [49,50]){
     const pos=P[id],D=distance(eye,pos);
     if(D>4100)continue;
     const fade=sat((4100-D)/1600),[x,y,z]=pos;
     for(const [dx,dy,dz,width,color,power] of cloud(id)){
       if(!point(x+dx,y+dy,z+dz,w*.62))continue;
       const size=F*width/Z;
       const alpha=fade*power*sat(Z/210)*(width>100?.007:width>35?.013:.021)*(id===50?.78:1);
       const radius=Math.min(size,h*.65);
       if(alpha>.003&&radius>1){
         ctx.globalAlpha=alpha;
         ctx.drawImage(wisp(color,dx>0?0:1),X-radius,Y-radius,2*radius,2*radius);
       }
     }
     for(let j=0;j<seeds.length;j++){
       const [q,u,a,b,c,t]=seeds[j],cluster=j<102&&id===49;
       const radius=cluster?34:897;
       if(!point(x+a*radius,y+b*radius*.76,z+c*radius*.72,8))continue;
       const k=cluster?t**2:t**16,lum=fade*(.16+.75*k)*sat(Z/85);
       const size=clamp((.68+1.5*k)*pixels*840/Z,.72,3.2*pixels);
       dot(u<.25?1:2,size,lum);
       if(k>.39)mist(q<.25?8:0,size*5,lum*.65);
     }
   }
   if(draw.anchor===52&&distance(eye,P[3])<12){
     // A common radiant on the celestial sphere, fixed in world space.
     // Project both ends so rotating the camera also rotates the trails.
     const [R,U,B]=Navigator3D.pose(52,P,1).axes;
     const {add,mul}=Navigator3D;
     const direction=(x,y)=>add(add(mul(B,-1),R,x),U,y);
     for(let i=0;i<68;i++){
       const [phase,q,sx,sy]=seeds[i];
       const age=((time*(.23+q*.18)+phase)%1+1)%1;
       if(age>.16)continue;
       const path=age/.16;
       const x=.36*sx,y=.07+.31*sy;
       const along=k=>direction(x+(x+.09)*k,y+(y-.24)*k);
       const f=path*.62,tail=along(f-.26),head=along(f);
       if(!at(...tail,w))continue;
       const x0=X,y0=Y;
       if(!at(...head,w))continue;
       const g=ctx.createLinearGradient(x0,y0,X,Y);
       g.addColorStop(0,'#90b4ff00');g.addColorStop(.84,'#b7d9ffd5');g.addColorStop(1,'#fff8e4');
       ctx.strokeStyle=g;ctx.lineWidth=pixels*(1.05+.95*q);
       ctx.globalAlpha=Math.sin(Math.PI*path)*.94;
       ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(X,Y);ctx.stroke();
       mist(2,pixels*9,ctx.globalAlpha*.8);
       dot(2,1.6*pixels,Math.sin(Math.PI*path));
     }
   }
   if(draw.system!=null){
     for(const m of Atlas.moons)if(m.parent===draw.system&&point(...P[m.id],12)){
       const screenRadius=m.size*F/Z;
       if(screenRadius<5*pixels)mist(1,6*pixels,.45);
     }
   }
   if(draw.system!=null&&paths){
     const host=P[draw.system];
     ctx.strokeStyle='#afccea';ctx.lineWidth=.83*pixels;ctx.globalAlpha=.24;
     for(const moon of Atlas.moons){
       if(moon.parent!==draw.system)continue;
       ctx.beginPath();let visible=false;
       for(let j=0;j<=144;j++){
         const pos=Navigator3D.add(host,Navigator3D.path(moon,tau*j/144));
         if(!point(...pos,w)){visible=false;continue}
         if(visible)ctx.lineTo(X,Y);else ctx.moveTo(X,Y);
         visible=true;
       }
       ctx.stroke();
     }
   }
   // A restrained, spatially distributed association around the Belt.
   // Dust and faint companions are illustrative. Only the three primary
   // positions are drawn from the named-star data.
   const beltDistance=distance(eye,P[29]);
   if(beltDistance<30000){
     const fade=sat((30000-beltDistance)/10000);
     for(let i=0;i<4100;i++){
       const [,q,dx,dy,dz,lum]=seeds[i];
       const [x,y,z]=P[i<1350?30:29];
       if(i<1350){
         const size=q*1600+80;
         if(!point(x+dx*size,y+(dy*.65-.5+dx*.45)*size,z+dz*size,60))continue;
         mist(i%5?7:1,clamp(115*F/Z,3,68),fade*.0045*sat(Z/1500));
       }else{
         if(!point(x+dx*14600,y+(dy+.25*dx)*8000,z+dz*4800))continue;
         const a=fade*(.09+lum**5*.65);
         dot(q>.8?1:2,pixels*(.65+lum**5),a);
         if(lum>.93)mist(q>.8?1:3,6*pixels,a*.56);
       }
     }
     for(const s of Atlas.orion){
       if(!point(...P[s.id],120))continue;
       const sz=F*Navigator3D.radii[s.id]/Z;
       const a=fade*sat(2-sz/20);
       mist(3,clamp(17*sz,24,135),a*.37);
       mist(0,clamp(7*sz,12,60),a*.73);
       mist(2,clamp(2*sz,6*pixels,24),a);
       dot(2,2.2*pixels,a);
     }
   }
   if(dist<12000){
     for(const id of [22,23,24]){
       const pos=P[id],D=Math.max(.001,distance(eye,pos)),R=[250,3.5,9][id-22];
       const span=F*R/D,reach=id===22?1.7:id===23?8:6;
       if(D>650&&dist<350&&draw.anchor!==id)continue;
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
     if(paths&&dist<1400&&draw.system==null){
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
