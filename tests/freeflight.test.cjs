const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const N=require('../navigator');
const Atlas=require('../atlas');
const source=fs.readFileSync(path.join(__dirname,'..','explore.js'),'utf8');

// Run the production controls against a deterministic frame clock. Capture the
// camera sent to the renderer so these checks need neither WebGL nor a browser.
async function start(hash='',mobile=false,reduced=true){
  const events={},nodes={},location={protocol:'https:',hash},noop=()=>{};
  let frame,eye,axes,days,objects,now=0;
  const listen=(name,fn)=>{events[name]=fn};
  function element(){
    const classes=new Set();
    return {clientWidth:mobile?390:1366,clientHeight:mobile?844:768,style:{},
      firstElementChild:{style:{}},addEventListener:listen,append:noop,replaceChildren:noop,
      classList:{toggle:(k,on=!classes.has(k))=>on?classes.add(k):classes.delete(k),remove:k=>classes.delete(k)},
      setAttribute(k,v){this[k]=v},click(){this.onclick()},closest:()=>null,
      setPointerCapture:noop,hasPointerCapture:()=>true,querySelector:element,querySelectorAll:()=>[],
      getBoundingClientRect:()=>({left:0,top:0,width:100,height:100})};
  }
  for(const [,id] of source.matchAll(/ id="([^"]+)"/g))nodes[id]=element();
  const doc={body:element(),createElement:element,addEventListener:listen,getElementById:id=>nodes[id],
    querySelector:q=>q==='dialog[open]'?null:element()};
  const context=vm.createContext({
    Navigator3D:N,Atlas,Distances:require('../distances'),Neighbors:require('../neighbors'),document:doc,location,history:{replaceState(_a,_b,url){location.hash=url}},
    window:{},addEventListener:listen,requestAnimationFrame:fn=>{frame=fn},
    Image:class{set src(v){this.onload()}},setTimeout:noop,clearTimeout:noop,devicePixelRatio:1,
    matchMedia:q=>({matches:q.includes('reduced-motion')?reduced:mobile}),
    SpaceView:{create:()=>list=>{objects=list}},
    starlight:()=>(e,a,f,p,d)=>{eye=e;axes=a;days=d}
  });
  const explore=vm.runInContext(source+'\nExplore',context);
  if(!explore.active())return null;
  await explore.start();
  function step(count=1){while(count--)frame(now+=32);return {eye,axes,days,objects}}
  const key=k=>events.keydown({key:k,preventDefault:noop,target:doc.body});
  step();
  return {nodes,step,events,location,key};
}
test('all destinations can start in free flight and share the correct orbit link',async()=>{
  for(const slug of N.slugs){
    const url='#'+slug.replace(/^explore-/,'fly-');
    const {nodes,location,step,key}=await start(url);
    assert.equal(nodes.flyMode['aria-pressed'],'true');
    assert.equal(location.hash,url);
    const {eye,objects}=step();
    assert.ok(eye.every(Number.isFinite));
    for(const o of objects)assert.ok(Number.isInteger(o.map)&&Atlas.bodies[o.map]);
    key('v');assert.equal(location.hash,'#'+slug);
  }
  for(const slug of ['#cinema','#flythrough','#earth','#stars-1','#tour'])assert.equal(await start(slug),null);
});
test('WASD detaches from Earth, blur stops travel and reset returns to the same orbit',async()=>{
  const {step,events,key,location}=await start();
  const initial=step().eye;
  key('d');const moved=step(8).eye;
  assert.ok(N.distance(initial,moved)>.1);
  assert.equal(location.hash,'#fly-earth');
  events.blur();assert.deepEqual(step(10).eye,moved);
  key('r');assert.deepEqual(step().eye,initial);
  assert.equal(location.hash,'#explore-earth');
});
test('mobile stick and look operate together, cancelled inputs stop and pinch changes range',async()=>{
  const {nodes,step}=await start('#fly-earth',true);
  const point=(pointerId,clientX,clientY)=>({pointerId,clientX,clientY,button:0});
  const initial=step(),v=nodes.viewport;
  nodes.stick.onpointerdown(point(1,50,88));v.onpointerdown(point(2,240,315));
  v.onpointermove(point(2,288,341));nodes.ascent.onpointerdown(point(3,345,650));
  const moved=step(6);
  assert.ok(N.distance(moved.eye,initial.eye)>.2);assert.notDeepEqual(moved.axes,initial.axes);
  nodes.stick.onpointercancel();nodes.ascent.onpointercancel();v.onpointercancel(point(2,288,341));
  assert.deepEqual(step(5).eye,moved.eye);
  nodes.backHome.click();step();
  v.onpointerdown(point(4,120,430));v.onpointerdown(point(5,270,430));v.onpointermove(point(5,198,430));
  assert.ok(step().objects.find(o=>o.id===3).size<initial.objects.find(o=>o.id===3).size);
});
test('planetary time continues outside the solar system and respects pause',async()=>{
  const {step,nodes}=await start('#explore-milky-way',false,false);
  const initial=step().days;
  step(20);nodes.timer.click();nodes.launch.click();
  const t=step().days;
  assert.ok(t>initial+1);assert.equal(step(9).days,t);
});
test('returning from a roll with a radial up vector keeps a valid camera basis',()=>{
  for(const a of [[1,0,0],[0,1,0],[0,0,1]]){
    const [r,u,b]=N.frame(a,a);
    assert.equal(N.dot(N.cross(r,u),b),1);
  }
});
test('orbit labels show real light travel distances and link to the selected object',async()=>{
  const {nodes,key}=await start('#explore-andromeda');
  assert.match(nodes.distanceLink.textContent,/2,500,000 ly/);
  assert.ok(nodes.distanceLink.href.endsWith('/light-year/?q=Andromeda'));
  key('r');assert.equal(nodes.distanceLink.hidden,false);
  const moon=await start('#explore-moon',true);assert.match(moon.nodes.distanceLink.textContent,/1.28/);
  const generic=await start('#explore-pulsar');assert.equal(generic.nodes.distanceLink.hidden,true);
});
