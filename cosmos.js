// A seeded 3D stellar disk. Depth, radial spread, arm pitch and core shape vary per galaxy.
const Cosmos=(()=>{
 const {random,tau}=Atlas;
 const catalogue=[
  ['Milky Way','Our galaxy','From inside its disk, our galaxy looks like a pale band across the sky. The Sun sits on a smaller branch called the Orion Spur.','Home','Barred spiral','Local Group',4,.70],
  ['Andromeda','Messier 31','The nearest large galaxy to the Milky Way. Its light has travelled for about 2.5 million years to reach us.','2.5 million ly','Spiral','Local Group',2,.30],
  ['Triangulum','Messier 33','A smaller neighbor of Andromeda, Triangulum has loosely wound arms lit by large regions of new stars.','3 million ly','Spiral','Local Group',3,1.01],
  ['Whirlpool','Messier 51','Two sweeping arms curl around the center of this galaxy. A smaller companion pulls at the end of one arm.','31 million ly','Spiral','Canes Venatici',2,1.12]
 ];
 function field(id,count){
  const rnd=random(941+id),normal=()=>rnd()+rnd()+rnd()+rnd()-2;
  const arms=catalogue[id][6],pt=new Float32Array(count*7);
  for(let i=0;i<count;i++){
    const j=7*i,core=rnd()<(id===1?.28:.17),star=rnd(),arm=Math.floor(rnd()*arms);
    let r=rnd(),theta,x,y,z;
    if(core){
      const width=Math.pow(rnd(),1.65)*.26+.007;
      x=normal()*width*(id===0?1.63:1.0);y=normal()*width*.76;z=normal()*width*.61;
      r=Math.hypot(x,y);
    }else{
      r=.055+Math.pow(r,.85)*.98;
      theta=arm*tau/arms+Math.log(.8+r*4.7)*(id===3?3.32:id===1?4.91:3.62)+.055*Math.sin(r*23+arm);
      const spread=rnd()<.22?1.94:(id===2?.38:.21);
      theta+=normal()*(spread+.045/r)+.052*Math.sin(91*r+arm*2.);
      r+=normal()*.043;
      x=Math.cos(theta)*r;y=Math.sin(theta)*r;z=normal()*(.029+.054*Math.exp(-4*r))*(star<.14?2.35:1);
    }
    const fresher=!core&&r>.25,hotspot=fresher&&rnd()<.048;
    const hue=hotspot?[1,.25,.39]:fresher?(rnd()<.35?[.91,.83,1]:[.36,.61,1]):[1,.71,.46];
    const variation=.74+.17*Math.cos(x*59+y*24)+.11*Math.sin(y*113-x*85);
    const weight=variation*(core?.28:.18+Math.pow(1-Math.min(1,r),1.3))* (star>.991?12:star>.941?3:1);
    pt.set([x,y,z,hue[0]*weight,hue[1]*weight,hue[2]*weight,star>.96?1:0],j);
  }
  return pt;
 }
 const cache=new Map();
 function disk(ctx,id,x,y,r,yaw,tilt,roll,quality=1){
  const size=quality<.3?116:Math.max(300,Math.min(950,Math.round(r*2.36*quality)));
  const key=quality<.3?'thumb'+id:'main';
  const count=quality<.3?13500:174000;
  let a=cache.get(key);
  if(!a||a.id!==id){a={id,stars:field(id,count),tile:document.createElement('canvas')};cache.set(key,a)}
  if(a.tile.width!==size||!a.buf){
    a.tile.width=a.tile.height=size;a.context=a.tile.getContext('2d');
    a.buf=new Float32Array(size*size*3);a.out=a.context.createImageData(size,size);
  }
  const {buf,out,stars}=a;buf.fill(0);
  const v=Math.sin(yaw),u=Math.cos(yaw),h=Math.sin(tilt),k=Math.cos(tilt),s=Math.sin(roll),c=Math.cos(roll);
  const gain=size*size/count*49*Math.pow(Math.abs(h)+.07,.45);
  for(let i=0;i<stars.length;i+=7){
    const X=stars[i]*u-stars[i+1]*v,Y=stars[i]*v+stars[i+1]*u;
    const V=Y*h-stars[i+2]*k;
    const px=size*(.5+(X*c-V*s)*.417),py=size*(.5+(V*c+X*s)*.417);
    const ix=Math.floor(px),iy=Math.floor(py);
    if(ix<1||iy<1||ix>=size-2||iy>=size-2)continue;
    const index=(iy*size+ix)*3,dx=px-ix,dy=py-iy;
    for(let ch=0;ch<3;ch++){
      const b=index+ch,L=stars[i+3+ch]*gain;
      buf[b]+=L*(1-dx)*(1-dy);buf[b+3]+=L*dx*(1-dy);
      buf[b+size*3]+=L*(1-dx)*dy;buf[b+size*3+3]+=L*dx*dy;
    }
  }
  const pixels=out.data;
  for(let i=0,j=0;i<buf.length;i+=3,j+=4){
   pixels[j]=buf[i]*276/(220+buf[i]);pixels[j+1]=buf[i+1]*276/(220+buf[i+1]);
   pixels[j+2]=buf[i+2]*276/(220+buf[i+2]);const alpha=Math.max(pixels[j],pixels[j+1],pixels[j+2]);
   pixels[j+3]=alpha;
   if(alpha){const inv=255/alpha;pixels[j]*=inv;pixels[j+1]*=inv;pixels[j+2]*=inv;}
  }
  a.context.putImageData(out,0,0);
  ctx.save();ctx.globalCompositeOperation='lighter';
  const span=r*2.4;
  for(const [blur,opacity] of [[span*.022,.51],[span*.004,.65],[0,.88]]){
    ctx.filter=blur?'blur('+Math.round(blur)+'px)':'none';
    ctx.globalAlpha=opacity;ctx.drawImage(a.tile,x-span/2,y-span/2,span,span);
  }
  ctx.filter='none';ctx.globalAlpha=1;
  glow(ctx,x,y,r*.24,'255,191,127',.65);
  glow(ctx,x,y,r*.069,'255,231,179',.86);
  ctx.restore();
 }
 function glow(c,x,y,r,rgb,opacity){
   const f=c.createRadialGradient(x,y,0,x,y,r);
   f.addColorStop(0,'rgba('+rgb+','+opacity+')');f.addColorStop(.3,'rgba('+rgb+','+opacity*.31+')');
   f.addColorStop(1,'rgba('+rgb+',0)');c.fillStyle=f;c.fillRect(x-r,y-r,r*2,r*2);
 }
 function sky(ctx,w,h,image,galactic){
   const rnd=random(501);
   ctx.fillStyle='#03060d';ctx.fillRect(0,0,w,h);
   ctx.save();ctx.globalCompositeOperation='lighter';
   if(!galactic){
    ctx.save();ctx.translate(w*.62,h*.43);ctx.rotate(-.44);
    const span=Math.max(w*.62*.905+h*.57*.427,2*(w*.62*.427+h*.57*.905))*2.04;
    ctx.globalAlpha=.92;ctx.drawImage(image,-span*.5,-span*.25,span,span*.5);ctx.restore();
    glow(ctx,w*.64,h*.4,w*.48,'21,42,84',.59);
   }
   for(let i=0;i<Math.floor(w*h/(galactic?520:1850));i++){
    const x=rnd()*w,y=rnd()*h,u=rnd(),r=.22+.98*u**10;
    const color=rnd()<.22?'255,228,197':rnd()<.4?'168,206,255':'232,238,255';
    ctx.fillStyle='rgba('+color+','+(.12+u**4*.72)+')';
    ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
    if(u>.988)glow(ctx,x,y,r*6,color,.34);
   }
   ctx.restore();
 }
 return {catalogue,disk,field,sky,glow};
})();
if(typeof module!=='undefined')module.exports=Cosmos;
