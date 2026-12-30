// Educational scenes beyond the four named galaxies. Positions and colours are
// illustrative. No generated object is inserted into the HYG or Gaia catalogues.
const Beyond=(()=>{
 const {tau,random}=Atlas;
 const catalogue=[
  ['Local Group','Galaxy group','The Milky Way, Andromeda and Triangulum share a neighbourhood with many smaller galaxies. Turn the group to see them in depth.','Galaxies','Three main discs','Illustrative',0,.4],
  ['Galaxy Cluster','Bound by gravity','Hundreds or thousands of galaxies can orbit a shared centre of mass. The light between them hints at hot gas in the cluster.','Galaxies','Cluster core','Illustrative',0,.36],
  ['Supercluster','Large-scale structure','Groups and clusters gather along vast filaments. The whole supercluster need not be bound together by gravity.','Groups and clusters','Filaments','Illustrative',0,.55],
  ['Cosmic Web','Large-scale structure','Dense knots of galaxies trace a web around vast, emptier regions called voids. Rotate the model to see filaments cross at different depths.','Galaxy clusters','Voids and knots','Illustrative',0,.56],
  ['Observable Universe','Our cosmic horizon','This sphere represents the region whose light could reach us. The horizon is not a wall. The size of the entire universe is unknown.','Cosmic web','~92 billion ly','Illustrative',0,.32],
  ['Multiverse','Speculative · Fiction','Imagine other universes beyond our horizon. Keep zooming out to reveal new layers. These bubbles are invented, with no measured positions or physical scale.','Imagined universes','Procedural','Speculative',0,.32],
  ['Black Hole','Compact object','Light from the far side of a hot disc bends around the shadow. Drag to tilt the scene. The ripples of particles illustrate curvature.','Hot gas','Lensed light','Illustrative',0,.22],
  ['Neutron Star','Stellar remnant','A pulsar is a rapidly rotating neutron star. Beams sweep past like a lighthouse as its magnetic axis turns. The rotation here is slowed down.','Dense matter','Magnetic poles','Illustrative',0,.34],
  ['Wormhole','Speculative · Fiction','A hypothetical shortcut through spacetime. No wormhole has been observed. This imagined passage leads into the fictional multiverse.','Imagined geometry','Hypothetical','Speculative',0,.41],
  ['Nebula','Stellar nursery · Model','Hot young stars illuminate the gas. Tilt the view to see dark dust pass in front of the glowing ridges.','Gas and dust','Star formation','Illustrative',0,.22],
  ['Infinite Deep Space','Endless simulation','Follow glowing filaments through clusters of spiral and elliptical galaxies. Scroll or pinch to retrace your path. This simulated flight has no last stop.','Stars and galaxies','Cosmic filaments','Simulation',0,.28]
 ];
 const fields=new Map(),sprites=new Map();
 function sprite(color){
   if(sprites.has(color))return sprites.get(color);
   const c=document.createElement('canvas');c.width=c.height=48;
   const ctx=c.getContext('2d'),g=ctx.createRadialGradient(24,24,0,24,24,24);
   for(const [k,a] of [[0,1],[.055,.94],[.16,.5],[.38,.16],[.72,.032],[1,0]])
     g.addColorStop(k,'rgba('+color+','+a+')');
   ctx.fillStyle=g;ctx.fillRect(0,0,48,48);sprites.set(color,c);return c;
 }
 const ice='137,199,255',cream='255,208,157',violet='165,145,255',aqua='80,226,241';
 function field(id){
   if(fields.has(id))return fields.get(id);
   const rnd=random(971*id),pts=[],normal=()=>rnd()+rnd()+rnd()+rnd()-2;
   function dust(x,y,z,r,count,type){
     for(let i=0;i<count;i++){
       const f=r*(.1+rnd()**1.4);
       pts.push([x+normal()*f,y+normal()*f,z+normal()*f,.2+.8*rnd()**3,rnd()<.29?cream:type,rnd()*tau]);
     }
   }
   if(id===4){
     for(const v of [[-.44,.19,.04],[.47,-.14,.34],[.21,-.47,-.21]])dust(...v,.31,30,ice);
   }else if(id===5){
     dust(0,0,0,1.05,1120,cream);dust(.51,-.26,.15,.55,320,ice);
     dust(-.45,.38,-.23,.55,200,ice);
   }else{
     // Connect nearby knots with curved, scattering filaments in 3D.
     const nodes=[[0,0,0]],n=id===6?22:id===7?88:176;
     while(nodes.length<n){
       const p=[rnd()*2-1,(rnd()*2-1)*(id===6?.58:1),rnd()*2-1];
       if(Math.hypot(...p)<.96)nodes.push(p);
     }
     const seen=new Set();
     nodes.forEach(([x,y,z],i)=>{
       dust(x,y,z,id===6?.19:.082,id===6?110:38,i%4?ice:violet);
       const near=nodes.map(([a,b,c],j)=>[Math.hypot(x-a,y-b,z-c),j]).sort((a,b)=>a[0]-b[0]);
       for(const [d,j] of near.slice(1,5)){
         const key=Math.min(i,j)*n+Math.max(i,j);
         if(seen.has(key))continue;
         seen.add(key);
         const [a,b,c]=nodes[j],bend=[normal(),normal(),normal()].map(v=>v*d*.18);
         for(let m=0;m<Math.ceil(156*d);m++){
           const t=rnd(),k=Math.sin(Math.PI*t),f=(.005+rnd()**3*.061)*(.5+k);
           pts.push([x+(a-x)*t+k*bend[0]+normal()*f,y+(b-y)*t+k*bend[1]+normal()*f,
             z+(c-z)*t+k*bend[2]+normal()*f,.15+.65*rnd()**3,rnd()<.14?cream:i%4?ice:violet,0]);
         }
       }
     });
   }
   fields.set(id,pts);
   return pts;
 }
 function space(ctx,id,r,yaw,pitch,quality){
   const a=Math.cos(yaw),b=Math.sin(yaw),s=Math.sin(pitch),c=Math.cos(pitch);
   function project(x,y,z){
     const u=x*a-y*b,v=x*b+y*a;
     const scale=1/(1-(v*c+z*s)*.19);
     return [u*scale*r,(v*s-z*c)*scale*r,scale];
   }
   const points=field(id);
   if(id===5){
     Cosmos.mist(ctx,0,0,r,r*.73,'102,110,210',.25);
     Cosmos.mist(ctx,.2*r,-.1*r,.62*r,.4*r,'244,141,108',.17);
   }
   if(id===8){shell(ctx,r,ice,.72);ctx.save();ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.clip()}
   const step=quality<.3?13:quality<.9&&id>=6?2:1;
   for(let i=0;i<points.length;i+=step){
     const [x,y,z,l,color,ang]=points[i], [X,Y,k]=project(x,y,z);
     const broad=id<6, size=(broad?.012+.058*l**3:id===6?.024:.014)*r*k*k;
     const w=Math.max(1,size*(broad?1:.45+l));
     if(ctx.canvas&&(Math.abs(X)>ctx.canvas.width+w||Math.abs(Y)>ctx.canvas.height+w))continue;
     ctx.globalAlpha=Math.min(1,(broad?.59:.37)*(.35+l)*k*(step===2?1.42:1));
     if(broad&&l>.6){
       ctx.save();ctx.translate(X,Y);ctx.rotate(ang+yaw*.16);
       ctx.drawImage(sprite(color),-w,-w*.37,w*2,w*.74);
       ctx.drawImage(sprite(cream),-w*.38,-w*.29,.76*w,.58*w);ctx.restore();
     }else ctx.drawImage(sprite(color),X-w,Y-w,2*w,2*w);
   }
   ctx.globalAlpha=1;
   if(id===8)ctx.restore();
   if(id===4){
     const discs=[[-.44,.19,.04,.38],[.47,-.14,.34,.35],[.21,-.47,-.21,.22]];
     discs.map(([x,y,z,rad],i)=>[...project(x,y,z),rad,i]).sort((a,b)=>a[2]-b[2])
       .forEach(([x,y,k,rad,i])=>Cosmos.disk(ctx,i,x,y,r*rad*k,yaw+.6*i,pitch+.35*i,i===1?-.46:.33,.23));
   }
 }
 function shell(ctx,r,color,opacity){
   const g=ctx.createRadialGradient(0,0,0,0,0,1.08*r);
   for(const [t,a] of [[0,.14],[.52,.045],[.8,.13],[.904,.28],[.924,.75],[.929,.24],[1,0]])
     g.addColorStop(t,'rgba('+color+','+a*opacity+')');
   ctx.fillStyle=g;ctx.fillRect(-r*1.08,-r*1.08,r*2.16,r*2.16);
 }
 function bubble(ctx,x,y,r,color,seed){
   ctx.save();ctx.translate(x,y);shell(ctx,r,color,.95);
   const rand=random(seed);
   ctx.rotate(rand()*tau);
   Cosmos.mist(ctx,0,0,r*.92,r*.22,color,.55);
   if(r>7){
     for(let j=0;j<Math.min(170,Math.ceil(r*1.35));j++){
       const a=tau*rand(),d=r*rand()**.75,w=r*(.02+rand()**3*.11);
       ctx.drawImage(sprite(j%8?color:cream),Math.cos(a)*d-w,Math.sin(a)*d*(.2+rand()*.65)-w,2*w,2*w);
     }
   }
   ctx.restore();
 }
 function bubbles(ctx,r,yaw,pitch,depth){
   // Only four adjacent octaves are in memory, even after thousands of steps.
   const level=Math.floor(depth);
   for(let n=level-2;n<=level+1;n++){
     const size=r*4**(n-depth),rng=random((n*1583+37)>>>0);
     const alpha=Math.min(1,Math.max(0,3+n-depth),Math.max(0,1+depth-n));
     ctx.globalAlpha=alpha;
     for(let j=0;j<19;j++){
       const a=tau*j/19+rng()*.28+yaw*.3,dist=size*(.47+1.5*rng());
       const x=dist*Math.cos(a),y=dist*Math.sin(a)*(.6+.24*Math.sin(pitch))+size*(rng()-.5)*.38;
       const radius=size*(.035+.15*rng()**2);
       bubble(ctx,x,y,radius,[ice,cream,violet,aqua][j%4],Math.floor(rng()*65535));
     }
   }
   ctx.globalAlpha=1;
   const core=r*.32*4**(-depth);
   if(core>1)bubble(ctx,0,0,core,ice,121);
 }
 // Six ripples of orbiting test particles on an illustrative curved sheet.
 // Perspective, inclination and a travelling wave give the near and far
 // arcs independent movement. The dark shadow occludes the far sheet.
 const debris=(()=>{
   const rand=random(173),body=[];
   for(let i=0;i<5100;i++){
     const ring=i%6;
     const a=tau*rand(),spread=(rand()+rand()+rand()-1.5);
     body.push([a,.54+.231*ring+spread*(.025+.012*ring),rand(),ring,rand()-.5]);
   }
   return body;
 })();
 function ripples(ctx,r,yaw,pitch,quality){
   if(quality<.3||r<36)return;
   const s=Math.sin(pitch+.15),c=Math.cos(pitch+.15);
   const n=quality<.9?1950:debris.length;
   for(let i=0;i<n;i++){
     const [theta,d,v,k,jitter]=debris[i];
     const a=theta+yaw*(1+4/d**1.5),x=d*Math.cos(a),y=d*Math.sin(a);
     const z=.16*Math.sin(a*2-2*d+yaw*2.4)*(d-.32)+.29/(.33+d*d)+jitter*.038;
     const depth=y*c+z*s,proj=3.85/(3.85-depth);
     const u=r*x*proj,w=r*(y*s-z*c)*proj;
     const hot=1-k/7,bright=v**4;
     const size=Math.max(.42,Math.min(3.1,r*.0028*proj*(.64+bright)));
     ctx.fillStyle=k<2?'#ffdfb0':k<4?'#f3e3d7':'#94beff';
     ctx.globalAlpha=Math.min(.94,(.24+.58*bright)*(.35+hot)*proj);
     ctx.fillRect(u,w,size,size);
     if(bright>.78){
       const t=size*4;
       ctx.drawImage(sprite(k<3?cream:ice),u-t,w-t,t*2,t*2);
     }
   }
   ctx.globalAlpha=1;
 }
 function blackHole(ctx,r,yaw,pitch,quality){
   const h=.035+.45*Math.abs(Math.sin(pitch)),shadow=r*.303;
   ctx.rotate(-.2+.12*Math.sin(yaw));
   Cosmos.mist(ctx,0,0,r*1.25,r*.42,'236,85,29',.38);
   ripples(ctx,r,yaw,pitch,quality);
   const rng=random(71),count=quality<.3?46:quality<.9?124:215;
   // Two bent images of the far disc, a shadow and a foreground arc.
   // This is an illustration of lensing, not a geodesic integration.
   for(const back of [true,false]){
     if(!back){
       ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
       ctx.fillStyle='#010105';ctx.beginPath();ctx.arc(0,0,shadow,0,tau);ctx.fill();
       ctx.lineWidth=Math.max(.7,r*.005);ctx.strokeStyle='#ffcc85';ctx.stroke();
       ctx.globalCompositeOperation='lighter';
     }
     for(let i=0;i<count;i++){
       const v=(i+rng())/count,d=(.32+.83*v)*r,hot=(1-v)**2,phase=12*rng()+yaw*8/(.3+v);
       const tint=v<.15?'#fff0bf':v<.48?'#ffab5a':'#f35629';
       ctx.lineWidth=Math.max(.4,r*(.003+(.4+rng())/count));
       ctx.globalAlpha=(.08+.32*rng())*(.06+hot)*Math.min(1,220/count);
       ctx.strokeStyle=tint;
       for(let k=0;k<(back?2:1);k++){
         ctx.beginPath();
         for(let j=0;j<=52;j++){
           const a=Math.PI*j/52,X=Math.cos(a)*d,V=Math.max(0,Math.sin(a));
           const arc=shadow*(.98+v*.55)*Math.exp(-.66*(X/shadow)**2);
           const Y=back?(k===0?-1:1)*(V*d*h*(k===0?1:.44)+arc*V**.37):V*d*h;
           const y=Y+r*.006*Math.sin(a*5+phase);
           if(!j)ctx.moveTo(X,y);else ctx.lineTo(X,y);
         }
         ctx.stroke();
       }
     }
   }
   ctx.globalAlpha=1;
   Cosmos.mist(ctx,-.38*r,.035*r,.55*r,.105*r,'255,165,74',.7);
 }
 function pulsar(ctx,r,yaw,pitch){
   const phase=yaw*18,tilt=.44+Math.sin(phase)*.37,spread=.68+.25*Math.cos(phase+pitch);
   ctx.rotate(tilt);
   Cosmos.glow(ctx,0,0,r*.86,ice,.55);
   for(const sign of [-1,1]){
     ctx.save();ctx.scale(1,sign);
     for(let i=0;i<13;i++){
       const a=i/12,xx=r*(.24+.62*a),yy=r*(.12+.67*a);
       ctx.strokeStyle='rgba(86,183,255,'+(.22-.16*a)+')';
       ctx.lineWidth=Math.max(.6,r*.003);
       for(const x of [-xx,xx]){
         ctx.beginPath();ctx.moveTo(0,.105*r);ctx.bezierCurveTo(.21*x,yy,1.16*x,yy*.52,x,0);ctx.stroke();
       }
     }
     const length=r*spread*1.37;
     const beam=ctx.createLinearGradient(0,0,0,length);
     beam.addColorStop(0,'#dcffff');beam.addColorStop(.26,'#3aaaff8e');beam.addColorStop(1,'#3467ff00');
     ctx.fillStyle=beam;
     for(const w of [.015,.043,.124]){
       ctx.beginPath();ctx.moveTo(-.018*r,0);ctx.lineTo(-w*r,length);ctx.lineTo(w*r,length);
       ctx.lineTo(.018*r,0);ctx.fill();
     }
     ctx.restore();
   }
   Cosmos.glow(ctx,0,0,r*.35,'155,214,255',1);
   const surface=ctx.createRadialGradient(-.06*r,-.05*r,0,0,0,.14*r);
   surface.addColorStop(0,'white');surface.addColorStop(.7,'#c8ecff');surface.addColorStop(1,'#338fff');
   ctx.fillStyle=surface;ctx.beginPath();ctx.arc(0,0,.14*r,0,tau);ctx.fill();
 }
 function tunnel(ctx,r,yaw,pitch,quality){
   ctx.rotate(yaw);const rnd=random(42);
   const n=quality<.3?320:quality<.9?1850:3600;
   for(let i=0;i<n;i++){
     const u=(rnd()+yaw*.26%1+1)%1,d=.12+.94*u**2,a=rnd()*tau+3*Math.log(d);
     const x=r*(Math.cos(a)*d+.15*Math.cos(pitch*2)*(1-d)),y=r*d*Math.sin(a);
     const w=r*(.002+.018*rnd()**4)*(.4+d);
     ctx.drawImage(sprite(i%3?ice:violet),x-w,y-w,2*w,2*w);
   }
   for(let i=0;i<60;i++){
     const v=(i/60+yaw*.13%1+1)%1,d=.12+v*v*.87;
     ctx.strokeStyle='rgba(132,176,255,'+(.23*(1-v))+')';ctx.lineWidth=r*.004;
     ctx.beginPath();ctx.arc(r*.15*Math.cos(pitch*2)*(1-d),0,r*d,0,tau);ctx.stroke();
   }
   Cosmos.glow(ctx,r*.13*Math.cos(pitch*2),0,.3*r,violet,.66);
 }
 // Generated gas and absorbing dust are sampled on four independent planes.
 // The star volume between them uses perspective and moves with the camera.
 let gas;
 function install(image){gas=image}
 const sparks=(()=>{
   const rng=random(304);
   return Array.from({length:2250},()=>{
     const a=rng()*tau,r=1.38*rng()**.7;
     return [Math.cos(a)*r,Math.sin(a)*r,rng()-.5,rng()**12,rng()<.27?cream:ice];
   }).sort((a,b)=>a[2]-b[2]);
 })();
 function nursery(ctx,r,yaw,pitch,quality){
   const dx=Math.sin(yaw)*.34,dy=Math.sin(pitch-.22)*.36;
   const dolly=Math.max(-.3,Math.min(.9,Math.log(Math.max(.01,r/300))*.38));
   const n=quality<.3?160:sparks.length,step=quality<.9?2:1;
   let j=0;
   ctx.rotate(-.21+.13*Math.sin(yaw));
   for(let k=0;k<=4;k++){
     const z=k*.24-.4;
     ctx.globalCompositeOperation='lighter';
     for(;j<n&&sparks[j][2]<z;j+=step){
       const [x,y,d,b,col]=sparks[j],p=1/(1-d*(.36+dolly));
       const X=(x+d*dx)*r*p,Y=(y+d*dy)*r*p;
       const size=Math.min(60,(.85+b*5)*Math.max(.72,r/300)**.58*p);
       ctx.globalAlpha=Math.min(1,(.41+.59*b)*p);
       ctx.drawImage(sprite(col),X-size,Y-size,2*size,2*size);
       if(b>.93&&quality>.3){
         ctx.fillStyle='#fff6df';ctx.fillRect(X-size*.07,Y-size*.07,size*.14,size*.14);
         ctx.globalAlpha=.46;
         ctx.drawImage(sprite(col),X-2*size,Y-size*.09,size*4,.18*size);
         ctx.drawImage(sprite(col),X-size*.09,Y-size*2,size*.18,4*size);
       }
     }
     ctx.globalAlpha=1;
     if(k===4)break;
     const scale=r/(1-z*(.36+dolly)),w=scale*1.38;
     ctx.save();ctx.translate(dx*scale*z,dy*scale*z);
     if(gas){
       const m=gas.width/2;
       if(k===3)ctx.globalCompositeOperation='source-over';
       ctx.drawImage(gas,k%2*m,Math.floor(k/2)*m,m,m,-w,-w,w*2,w*2);
     }else Cosmos.mist(ctx,0,0,w,.5*w,k%2?cream:ice,.29);
     ctx.restore();
   }
 }
 // A constant number of neighbouring volumes is visible. Each signed cell
 // has a repeatable seed, so backing up retraces the same group of galaxies.
 const cells=new Map();
 const starlight=['255,139,98','255,189,130','255,229,192','253,248,239','211,228,255','146,190,255'];
 function sector(index){
   if(cells.has(index))return cells.get(index);
   // Mix both halves of the sector number, including the sign of distant cells.
   const high=Math.floor(index/4294967296);
   const rng=random((Math.imul(index,2654435761)^Math.imul(high,1597334677))+75391);
   const objects=[];
   const x=1.4*rng()-.7,y=rng()-.5,angle=tau*rng();
   for(let i=0;i<650;i++){
     const arc=tau*rng(),d=2.8*rng()**.61;
     const cluster=i%7===0,spread=.04+.48*rng()**2;
     const u=cluster?x+spread*Math.cos(arc):d*Math.cos(arc);
     const v=cluster?y+spread*Math.sin(arc):d*Math.sin(arc);
     const z=cluster?.44+.52*rng():rng();
     const lum=.09+.91*rng()**5;
     const kind=i%11===0?'spiral':i%3===0?'ellipse':'star';
     const colour=kind==='star'?starlight[Math.floor(rng()*starlight.length)]:
       (rng()<.46?cream:rng()<.44?ice:rng()<.65?'246,148,113':'206,161,255');
     objects.push([u,v,z,lum,tau*rng(),rng(),Math.floor(4*rng()),kind,colour]);
   }
   objects.cloud={x,y,angle,size:.7+rng()*.75};
   if(cells.size>=9)cells.delete(cells.keys().next().value);
   cells.set(index,objects);return objects;
 }
 // Near stars have a compact white core and a soft, coloured diffraction pattern.
 function beacon(ctx,x,y,s,colour,alpha){
   ctx.save();ctx.translate(x,y);
   ctx.globalAlpha=alpha*.26;
   ctx.drawImage(sprite(colour),-s*3,-s*3,6*s,6*s);
   for(let j=0;j<3;j++){
     ctx.rotate(tau/6);
     ctx.globalAlpha=alpha*.56;
     ctx.drawImage(sprite(colour),-s*2.35,-.10*s,4.7*s,.2*s);
   }
   ctx.globalAlpha=alpha;
   ctx.drawImage(sprite('255,253,242'),-s*.45,-s*.45,s*.9,s*.9);
   ctx.restore();
 }
 // Narrow and diffuse streams join the same 3D knots at neighbouring cell
 // boundaries. A sparse population between them leaves dark voids in the web.
 const streams=new WeakMap();
 function filament(index,batch){
   if(streams.has(batch))return streams.get(batch);
   const rng=random(Math.imul(index,16777619)^Math.imul(Math.floor(index/4294967296),201049)^991);
   const noise=()=>rng()+rng()+rng()-1.5;
   const knots=cell=>{
     const next=random(Math.imul(cell,2246822519)^Math.imul(Math.floor(cell/4294967296),4431)^14619);
     const a=next()*tau;
     return Array.from({length:5},(_,i)=>{
       const angle=a+i*tau/5,rad=.55+1.76*next();
       return [rad*Math.cos(angle),rad*Math.sin(angle)];
     });
   };
   const start=knots(index),end=knots(index+1);
   const arcs=start.map(([x,y],i)=>{
     const [X,Y]=end[i];
     return [x,y,X-x,Y-y,noise()*.62,noise()*.66,.07+rng()*.25,rng()];
   });
   const points=new Float32Array(12500*5);
   for(let i=0;i<points.length;i+=5){
     const [x,y,dx,dy,bx,by,width,hue]=arcs[Math.floor(5*rng())];
     const z=rng(),bend=4*z*(1-z);
     const spread=width*(.32+2.2*rng()**3)*(.64+.64*bend);
     const jitter=spread*(i%3===0?2.15:1);
     points[i]=x+dx*z+bx*bend+noise()*jitter;
     points[i+1]=y+dy*z+by*bend+noise()*jitter;
     points[i+2]=z;
     points[i+3]=.13+.87*rng()**4;
     points[i+4]=.6*hue+.4*rng();
   }
   streams.set(batch,points);
   return points;
 }
 // Bin the distant population in a single bounded image buffer. Every point
 // still has its own perspective and velocity as the camera crosses a strand.
 let buffer;
 function backgroundWeb(ctx,r,side,rise,base,fraction,quality){
   if(quality<.3||!Number.isFinite(ctx.canvas?.width))return;
   const {width,height}=ctx.canvas;
   const scale=Math.min(1,(quality<.9?840:1500)/Math.max(width,height));
   const W=Math.round(width*scale),H=Math.round(height*scale);
   if(!W||!H)return;
   if(!buffer||buffer.W!==W||buffer.H!==H){
     const canvas=document.createElement('canvas');
     canvas.width=W;canvas.height=H;
     const pen=canvas.getContext('2d');
     buffer={W,H,canvas,pen,pixels:pen.createImageData(W,H)};
   }
   const {canvas,pen,pixels}=buffer,data=pixels.data;
   data.fill(0);
   const m=ctx.getTransform(),ax=m.a*scale,ay=m.b*scale,bx=m.c*scale,by=m.d*scale;
   const ox=m.e*scale,oy=m.f*scale;
   function light(i,value,b){
     data[i]+=value*(1.11-b*.28);
     data[i+1]+=value*(.79+b*.12);
     data[i+2]+=value*(.57+b*.52);
     data[i+3]=255;
   }
   for(let k=5;k>=0;k--){
     const pts=filament(base+k,sector(base+k));
     const end=quality<.9?22500:pts.length;
     for(let i=0;i<end;i+=5){
       const z=k+pts[i+2]-fraction;
       if(z<=.18||z>=5)continue;
       const p=r*1.68/z,u=(pts[i]-side)*p,v=(pts[i+1]-rise)*p;
       const x=ox+ax*u+bx*v,y=oy+ay*u+by*v;
       if(x<0||x>=W-1||y<0||y>=H-1)continue;
       const a=x|0,b=y|0,t=x-a,s=y-b,id=4*(a+b*W),hue=pts[i+4];
       const power=pts[i+3]*Math.min(1,(z-.18)*2,(5-z)*.92)*Math.min(330,460/z);
       light(id,power*(1-t)*(1-s),hue);
       light(id+4,power*t*(1-s),hue);
       light(id+4*W,power*(1-t)*s,hue);
       light(id+4*W+4,power*t*s,hue);
     }
   }
   pen.putImageData(pixels,0,0);
   ctx.save();ctx.resetTransform();ctx.drawImage(canvas,0,0,width,height);ctx.restore();
 }
 function infinity(ctx,r,yaw,pitch,quality,depth){
   const base=Math.floor(depth),fraction=depth-base;
   const n=quality<.3?70:quality<.9?350:650;
   const side=.34*Math.sin(yaw),rise=.39*Math.sin(pitch-.28);
   ctx.rotate(yaw*.22);
   backgroundWeb(ctx,r,side,rise,base,fraction,quality);
   for(let k=5;k>=0;k--){
     const batch=sector(base+k);
     const cloudZ=k+.64-fraction;
     if(gas&&quality>.3&&(base+k)%3===0&&cloudZ>.55&&cloudZ<4.8){
       const {x,y,angle,size}=batch.cloud,scale=r*1.68/cloudZ,w=scale*size;
       const fade=Math.min(1,cloudZ-.55,4.8-cloudZ);
       ctx.save();ctx.translate((x-side)*scale,(y-rise)*scale);ctx.rotate(angle);
       const m=gas.width/2;
       ctx.globalAlpha=.32*fade;
       ctx.drawImage(gas,0,0,m,m,-w,-w,w*2,w*2);
       ctx.globalAlpha=.22*fade;
       ctx.drawImage(gas,m,0,m,m,-w*1.07,-w*1.07,w*2.14,w*2.14);
       ctx.restore();
     }
     for(let i=0;i<n;i++){
       const [u,v,w,lum,a,tilt,id,kind,colour]=batch[i],z=k+w-fraction;
       if(z<=.11||z>=5)continue;
       const p=r*1.68/z,x=(u-side)*p,y=(v-rise)*p;
       if(Math.abs(x)>r*3.4||Math.abs(y)>r*3.2)continue;
       const alpha=Math.min(1,(z-.11)*3,(5-z)*1.4);
       ctx.globalAlpha=alpha*(.34+.66*lum);
       if(kind==='star'){
         const s=Math.min(27,Math.max(1.1,p*(.0025+.016*lum)));
         ctx.drawImage(sprite(colour),x-s,y-s,2*s,2*s);
         if(lum>.75&&s>4&&quality>.3)beacon(ctx,x,y,s,colour,alpha*(lum-.75)*4*Math.min(1,(s-4)/5));
         continue;
       }
       const size=p*(.016+.123*lum);
       const detail=quality<.3||kind!=='spiral'?0:
         Math.min(1,Math.max(0,(size-(quality<.9?52:34))/37));
       if(detail<1){
         const h=size*(.14+.56*tilt);
         ctx.save();ctx.translate(x,y);ctx.rotate(a);
         ctx.globalAlpha=alpha*(1-detail)*(.35+.43*lum);
         ctx.drawImage(sprite(colour),-size,-h,2*size,2*h);
         ctx.drawImage(sprite(cream),-size*.29,-h*.4,size*.58,h*.8);
         ctx.restore();
       }
       if(detail>0)Cosmos.disk(ctx,id,x,y,size,a+yaw,.12+tilt,a,.22,detail*alpha);
     }
   }
 }
 function draw(ctx,id,x,y,r,yaw,pitch,quality=1,depth=0){
   ctx.save();ctx.translate(x,y);ctx.globalCompositeOperation='lighter';
   if(id<=8)space(ctx,id,r,yaw,pitch,quality);
   else if(id===9)bubbles(ctx,r,yaw,pitch,depth);
   else if(id===10)blackHole(ctx,r,yaw,pitch,quality);
   else if(id===11)pulsar(ctx,r,yaw,pitch);
   else if(id===12)tunnel(ctx,r,yaw,pitch,quality);
   else if(id===13)nursery(ctx,r,yaw,pitch,quality);
   else infinity(ctx,r,yaw,pitch,quality,depth);
   ctx.restore();
 }
 return {catalogue,draw,field,install,sector};
})();
if(typeof module!=='undefined')module.exports=Beyond;
