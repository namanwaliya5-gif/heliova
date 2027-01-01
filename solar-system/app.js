(()=>{
 const $=id=>document.getElementById(id);
 const blocks=[...document.querySelectorAll('.planet')],maps={},textures=new Map();
 const controls=blocks.map(b=>b.querySelector('select'));
 let renderers,close=false,updateId=0,ready=false;
 function load(k){
   if(!textures.has(k)){
     textures.set(k,new Promise((resolve,reject)=>{
       const img=new Image();
       img.onload=()=>{maps[k]=img;resolve()};
       img.onerror=()=>{textures.delete(k);reject(new Error(k))};
       img.src='../maps/'+k;
     }));
   }
   return textures.get(k);
 }
 function draw(){
   if(!ready)return;
   const ids=controls.map(s=>+s.value);
   const biggest=Math.max(...ids.map(id=>Atlas.bodies[id].radius*(id===7?2.45:1)));
   blocks.forEach((block,i)=>{
     const id=ids[i],canvas=block.querySelector('canvas');
     const dpr=Math.min(devicePixelRatio||1,2);
     const w=canvas.width=Math.round(canvas.clientWidth*dpr),h=canvas.height=Math.round(canvas.clientHeight*dpr);
     if(!w||!h)return;
     const extent=close?(id===7?1/2.45:1):Atlas.bodies[id].radius/biggest;
     const size=.43*Math.min(w,h)*extent,axes=Navigator3D.frame(id===7?[0,.45,1]:[0,0,1]);
     // Project to the requested silhouette radius, including perspective.
     const focal=h*1.8,range=Math.hypot(1,focal/size);
     renderers[i]([{id,map:id,full:true,center:Navigator3D.mul(axes[2],-range),x:w/2,y:h/2,size,
       spin:id===3?.72:1.8,tilt:[0,.04,-.07,.36,0,.44,-.054,.38,1.35,.49][id],
       tint:[1,1,1],light:[-.58,.43,.78]}],axes,focal,0);
   });
 }
 async function update(){
   const token=++updateId;
   ready=false;
   const pair=controls.map(s=>Atlas.bodies[+s.value]);
   blocks.forEach((block,i)=>{
     const b=pair[i],a=block.querySelector('a');
     a.href='../#explore-'+b.name.toLowerCase();a.textContent='Explore '+b.name+' ↗';
     block.querySelector('strong').textContent=(b.radius*2).toLocaleString('en-US')+' km';
     block.querySelector('canvas').style.visibility='hidden';
   });
   const [big,small]=pair.slice().sort((a,b)=>b.radius-a.radius);
   const [slow,fast]=pair.slice().sort((a,b)=>b.period-a.period);
   const ratio=n=>Number(n.toFixed(2)).toLocaleString('en-US');
   $('comparison').textContent=big===small?'Both views show '+big.name+'.':big.name+' is '+ratio(big.radius/small.radius)+' times as wide as '+small.name+'.';
   $('metric').textContent=big===small?'Choose another planet to compare.':'A year on '+slow.name+' lasts '+ratio(slow.period/fast.period)+' '+fast.name+' years.';
   const now=new Date();
   const km=Distances.separation(Distances.positions(Atlas,now),pair[0].id,pair[1].id);
   $('gap').textContent=km?'Estimated separation on '+now.toISOString().slice(0,10)+' UTC · '+Distances.decimal(km,4)+' km · '+Distances.lightTime(km)+' by light':'';
   try{
     await Promise.all(['earth_nightmap.jpg','earth_normal_map.jpg','earth_clouds.jpg','earth_specular_map.jpg','saturn_ring_alpha.png',...pair.map(b=>b.map)].map(load));
     if(token!==updateId)return;
     if(!renderers)renderers=blocks.map(block=>SpaceView.create(block.querySelector('canvas'),maps));
     ready=true;draw();
     for(const b of blocks)b.querySelector('canvas').style.visibility='visible';
   }catch{if(token===updateId)$('metric').textContent+=' Planet image unavailable. The figures are still valid.'}
 }
 function zoom(on){
   close=on;$('same').setAttribute('aria-pressed',String(!on));$('closeUp').setAttribute('aria-pressed',String(on));draw();
 }
 $('same').onclick=()=>zoom(false);$('closeUp').onclick=()=>zoom(true);
 for(const c of controls)c.onchange=update;
 window.addEventListener('resize',draw);$('tools').hidden=false;update();
})();
