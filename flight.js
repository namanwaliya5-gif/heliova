// Each stop is a camera composition. The fly-bys are not an ephemeris.
const Flight=(()=>{
  const order=[[0,3],[0,1],[0,2],[0,5],[0,6],[0,7],[0,8],[0,9],[1,0],
    [4,0],[3,13],[3,11],[3,10],[2,0],[3,1],[3,2],[3,3],[3,4],[3,5],[3,6],
    [3,7],[3,8],[3,12],[3,9],[3,14]];
  // A wheel gesture pulls away from the selected planet. The other seven
  // close-ups and the fictional detour belong to the guided tour.
  function zoomRoute(mode,id){
    const outer=order.slice(order.findIndex(([m])=>m===1));
    const route=outer.filter(([m,n])=>m!==3||(n!==9&&n!==12));
    if(mode===0)return [[0,id],...route];
    if(mode===3&&(id===12||id===9))return order.slice(order.findIndex(([m,n])=>m===3&&n===id));
    const i=route.findIndex(([m,n])=>m===mode&&n===id);
    return i<0?[]:route.slice(i);
  }
  function next(mode,id){
    if(mode===0&&(id===0||id===4))return order[0];
    const i=order.findIndex(([m,n])=>m===mode&&(mode===1||mode===4||id===n));
    return i<0?null:order[i+1]||null;
  }
  const ease=t=>t*t*(3-2*t);
  const stride=1.45;
  function follow(at,to,dt){
    const diff=to-at;
    if(Math.abs(diff)<.00015)return to;
    const step=Math.min(Math.abs(diff)*(1-Math.exp(-8*dt)),dt*.82);
    return at+Math.sign(diff)*step;
  }
  function segment(at,last=order.length-1){
    if(at>=last)return {index:last,t:0};
    const i=Math.floor(at),phase=at-i;
    if(phase>=.88)return {index:i+1,t:0};
    return {index:i,t:Math.max(0,(phase-.12)/.76)};
  }
  const threshold=Math.log(1.7);
  // Log space keeps even repeated zooms reversible, without huge coordinates.
  function shift(value,factor){
    return factor>0&&Number.isFinite(factor)?value+Math.log(factor):value;
  }
  function lens(log,mode,galaxy){
    if(mode===3&&galaxy===14)return {optical:1,span:1,depth:-log/Math.log(2)};
    const endless=mode===3&&galaxy===9;
    // Once a texel covers several pixels, magnify a viewport crop instead of
    // feeding enormous transforms to Canvas/WebGL or crossing the near plane.
    const optics=Math.log([32,96,16,16,256][mode]);
    const optical=Math.exp(Math.min(optics,endless?Math.max(0,log):log));
    return {optical,span:Math.exp(Math.min(0,optics-log)),
      depth:endless?Math.max(0,-log/Math.log(4)):0};
  }
  function label(log){
    if(Math.abs(log)<.001)return '1×';
    const power=log/Math.LN10;
    if(power>=4)return (10**(power-Math.floor(power))).toFixed(1)+'e'+Math.floor(power)+'×';
    return Number(Math.exp(log).toFixed(log<2?2:1))+'×';
  }
  // A receding world follows a shallow arc as the next one moves into focus.
  function pose(t){
    const q=ease(Math.min(1,Math.max(0,t)));
    return {depart:(1-q)/(1+2*q),arrive:q/(1+.5*(1-q)),
      oldX:-1.6*q,newX:1.48*(1-q),arc:Math.sin(q*Math.PI)*.24,
      fade:ease(Math.min(1,q*1.4)),q};
  }
  return {next,order,zoomRoute,stride,follow,segment,threshold,shift,lens,label,pose};
})();
if(typeof module!=='undefined')module.exports=Flight;
