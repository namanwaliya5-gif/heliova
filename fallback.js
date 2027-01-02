// Canvas renderer for devices with WebGL disabled. Sample the maps on a sphere
// instead of flattening a texture over a rotating circle.
function softwareWorlds(canvas,images,bodies){
 const ctx=canvas.getContext('2d'),cache={},tile=document.createElement('canvas');
 const tileCtx=tile.getContext('2d');
 function map(name){
  if(cache[name])return cache[name];
  const img=images[name],w=Math.min(1536,img.width),h=w/2;
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d');g.drawImage(img,0,0,w,h);
  const data=g.getImageData(0,0,w,h).data;
  return cache[name]={w,h,data};
 }
 const ring=map('saturn_ring_alpha.png').data;
 function bands(x,y,r,pitch,roll,front,opacity){
   if(opacity<=0)return;
   ctx.save();ctx.globalAlpha=opacity;ctx.translate(x,y);ctx.rotate(-roll);
   const h=Math.sin(pitch);ctx.scale(1,Math.max(.01,Math.abs(h)));
   const start=(front===(h>=0))?0:Math.PI;
   for(let i=0;i<260;i++){
    const j=Math.floor(i/260*1536)*4;
    ctx.strokeStyle='rgba('+ring[j]*1.5+','+ring[j+1]*1.5+','+ring[j+2]*1.5+','+ring[j+3]/255+')';
    ctx.lineWidth=Math.max(1,r*.006);
    ctx.beginPath();ctx.arc(0,0,r*(1.10+i*.0047),start,start+Math.PI);ctx.stroke();
   }ctx.restore();
 }
 return {clear(){ctx.clearRect(0,0,canvas.width,canvas.height)},
 draw(id,x,y,r,yaw,pitch,roll,drift,L,clear=false,tint=null,opacity=1,body=id){
   const m=map(bodies[id].map),n=Math.min(548,Math.max(16,Math.round(2*r)));
   const tex=m.data,w=m.w,h=m.h,clouds=id===3?map('earth_clouds.jpg').data:null,city=id===3?map('earth_nightmap.jpg').data:null;
   const lens=Math.hypot(...L),cx=Math.cos(pitch),sx=Math.sin(pitch);
   const sc=Math.sin(roll),cc=Math.cos(roll),pi=Math.PI;
   if(id===7)bands(x,y,r,pitch,roll,false,opacity);
   if(id===0||id===3)Cosmos.glow(ctx,x,y,r*(id===0?2.8:1.3),tint?tint.map(c=>Math.round(255*c)).join(','):id===0?'255,148,45':'47,151,255',id===0?.94:.62);
   if(tile.width!==n||tile.height!==n)tile.width=tile.height=n;
   const pixels=tileCtx.createImageData(n,n),data=pixels.data;
   for(let j=0;j<n;j++){
    const Y=1-(j+.5)*2/n,half=Math.sqrt(1-Y*Y)*n/2;
    for(let i=Math.floor(n/2-half);i<n/2+half;i++){
      const X=(i+.5)*2/n-1,z2=1-X*X-Y*Y;if(z2<=0)continue;
      const xx=cc*X+sc*Y;
      const polar=body===6?.935:body===7?.902:body===8?.977:body===9?.983:1;
      const yy=(cc*Y-sc*X)/Math.hypot(polar*cx,sx);
      if(xx*xx+yy*yy>=1)continue;
      const z=Math.sqrt(Math.max(0,1-xx*xx-yy*yy));
      const lon=.5+(Math.atan2(xx,cx*z-sx*yy)+yaw)/(2*pi),u=lon-Math.floor(lon);
      const v=.5-Math.asin(Math.min(1,Math.max(-1,cx*yy+sx*z)))/pi;
      const row=Math.min(h-1,Math.floor(h*v))*w;
      const l=(row+Math.floor(u*w))*4,o=(j*n+i)*4;
      const b=(X*L[0]+Y*L[1]+z*L[2])/lens;
      const sun=Math.pow(Math.max(b,0),.62),f=.035+1.12*sun;
      if(id===3){
        const a=clear?0:Math.min(1,1.12*clouds[(row+Math.floor(((u+drift+1)%1)*w))*4]/255);
        const edge=(1-z)**3*(.12+sun*1.25),night=Math.min(1,Math.max(0,(.075-b)*5));
        for(let ch=0;ch<3;ch++)data[o+ch]=((1-a)*tex[l+ch]+a*245)*(f+.11*(1-night))+
         city[l+ch]*night*(1-a*.7)*(1.4-ch*.24)+edge*(65+ch*91)+ch*(3+sun*8);
      }else if(body===2||body===40){
        const cloud=.87+.11*tex[l+1]/255+.014*Math.sin(44*v+Math.sin(6.283*u));
        const rgb=body===2?[252,234,206]:[227,165,81];
        for(let ch=0;ch<3;ch++)data[o+ch]=cloud*rgb[ch]*(.018+sun);
      }else if(tint&&id===0){
        const value=(155+tex[l+1]*.61)*(.68+.43*Math.sqrt(z));
        for(let ch=0;ch<3;ch++)data[o+ch]=value*tint[ch];
      }else if(id===0){data[o]=255;data[o+1]=88+tex[l+1]*.84;data[o+2]=19+tex[l+2]*.71}
      else {
        const haze=id>=6?32*(1-z)**2*Math.max(0,Math.min(1,(b+.18)/.79)):0;
        data[o]=tex[l]*f+haze*(id<8?1:.36);
        data[o+1]=tex[l+1]*f+haze*.76;
        data[o+2]=tex[l+2]*f+haze*(id<8?.55:1);
        if(tint)for(let ch=0;ch<3;ch++)data[o+ch]*=tint[ch];
        if(id===9)for(let ch=0;ch<3;ch++)data[o+ch]=data[o+ch]*.45+[116,186,200][ch]*f*.55;
        if(id===8)for(let ch=0;ch<3;ch++)data[o+ch]+=f*(13*Math.max(0,1-3*v)+2*Math.sin(93*v));
        if(id===5)data[o+1]*=1.1;
      }
      data[o+3]=255;
    }
   }
   tileCtx.putImageData(pixels,0,0);ctx.drawImage(tile,x-r,y-r,2*r,2*r);
   if(id===3){
     const rim=ctx.createRadialGradient(x,y,r*.94,x,y,r*1.08);
     rim.addColorStop(0,'rgba(52,137,244,0)');
     rim.addColorStop(.405,'rgba(74,165,255,.13)');
     rim.addColorStop(.43,'rgba(102,196,255,.71)');
     rim.addColorStop(.50,'rgba(45,134,255,.23)');
     rim.addColorStop(1,'rgba(20,101,250,0)');
     ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=rim;
     ctx.beginPath();ctx.arc(x,y,r*1.09,0,Math.PI*2);ctx.fill();ctx.restore();
   }
   if(id===7)bands(x,y,r,pitch,roll,true,opacity);
 }};
}

if(typeof module!=='undefined')module.exports=softwareWorlds;
