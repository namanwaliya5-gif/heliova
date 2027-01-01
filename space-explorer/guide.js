// Search the same static links that remain available without JavaScript.
(()=>{
  const byId=id=>document.getElementById(id);
  const directory=byId('directory'),query=byId('query');
  const groups=[...directory.querySelectorAll('section')];
  const links=[...directory.querySelectorAll('.catalog a')];
  const normalize=text=>text.toLowerCase().replace(/[^a-z0-9]/g,'');
  function filter(){
    const q=normalize(query.value);
    let count=0;
    for(const link of links){
      link.hidden=!normalize(link.textContent).includes(q);
      if(!link.hidden)count++;
    }
    for(const section of groups)section.hidden=!section.querySelector('a:not([hidden])');
    byId('count').textContent=count?count+' of '+links.length:'No matching destination. Try another name.';
  }
  query.addEventListener('input',filter);
  document.querySelector('.search').hidden=false;
  filter();
  const openList=()=>{directory.open=true};
  document.querySelector('.browse').addEventListener('click',()=>{
    openList();query.focus({preventScroll:true});
  });
  if(location.hash==='#directory')openList();
  window.addEventListener('hashchange',()=>{if(location.hash==='#directory')openList()});
})();

// Reuse the explorer's mapped planets and lighting. Only draw when the visitor
// interacts or the canvas changes size, without running a second simulation.
(async()=>{
  const figure=document.getElementById('preview'),world=document.getElementById('world');
  const caption=figure.querySelector('figcaption'),still=figure.querySelector('.still');
  const maps={},pending=new Map();
  function texture(file){
    if(!pending.has(file)){
      const img=new Image();
      pending.set(file,new Promise((resolve,reject)=>{
        img.onload=()=>{maps[file]=img;resolve()};
        img.onerror=()=>{pending.delete(file);reject(new Error(file))};
        img.src='../maps/'+file;
      }));
    }
    return pending.get(file);
  }
  const ids=[3,7,6,5],spins=[.69,.36,1.3,2.5];
  await Promise.all(['earth_daymap.jpg','earth_nightmap.jpg','earth_clouds.jpg','earth_specular_map.jpg','saturn_ring_alpha.png'].map(texture));
  const render=SpaceView.create(figure.querySelector('canvas'),maps);
  const canvas=figure.querySelector('canvas');
  let index=0,selected=0,lastX=null,queued=false;
  function draw(){
    queued=false;
    const id=ids[index],height=canvas.height;
    const axes=Navigator3D.frame(id===7?[0,.38,1]:[0,0,1]);
    const range=id===7?4.85:2.48;
    render([{id,map:id,center:Navigator3D.mul(axes[2],-range),x:canvas.width/2,y:height/2,
      size:height/range,full:true,tilt:[.36,.44,-.09,.32][index],spin:spins[index],
      tint:[1,1,1],light:[-.8,.48,.35]}],axes,height,0);
  }
  function paint(){if(!queued){queued=true;requestAnimationFrame(draw)}}
  function resize(){
    const width=Math.min(1280,Math.round(canvas.clientWidth*Math.min(2,window.devicePixelRatio||1)));
    if(!width)return;
    canvas.width=width;canvas.height=Math.round(width*canvas.clientHeight/canvas.clientWidth);draw();
  }
  function describe(){
    const name=Atlas.bodies[ids[index]].name;
    world.textContent=name;world.href='../#explore-'+name.toLowerCase();
    canvas.setAttribute('aria-label','3D preview of '+name+'. Drag horizontally or use the left and right arrow keys to rotate.');
  }
  async function visit(offset){
    selected=(selected+offset+ids.length)%ids.length;
    const goal=selected;
    figure.setAttribute('aria-busy','true');
    try{
      await texture(Atlas.bodies[ids[goal]].map);
      if(goal!==selected)return;
      index=goal;describe();paint();
    }catch{
      if(goal===selected){selected=index;world.textContent='Retry with arrows'}
    }finally{
      if(index===selected)figure.removeAttribute('aria-busy');
    }
  }
  document.getElementById('previous').onclick=()=>visit(-1);
  document.getElementById('nextWorld').onclick=()=>visit(1);
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);lastX=e.clientX;
  };
  canvas.onpointermove=e=>{
    if(lastX===null||!canvas.hasPointerCapture(e.pointerId))return;
    spins[index]-=(e.clientX-lastX)*3.5/canvas.clientWidth;lastX=e.clientX;paint();
  };
  canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=()=>{lastX=null};
  canvas.onkeydown=e=>{
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
    e.preventDefault();spins[index]+=e.key==='ArrowLeft'?.18:-.18;paint();
  };
  canvas.oncontextlost=canvas.onwebglcontextlost=()=>{canvas.hidden=caption.hidden=true;still.hidden=false};
  canvas.tabIndex=0;canvas.hidden=false;resize();describe();still.hidden=true;caption.hidden=false;
  window.addEventListener('resize',resize);
})().catch(()=>{document.getElementById('globe').hidden=true});
