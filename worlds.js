// Analytic ray/sphere intersection in the orthographic limit. A quad bounds the halo.
const GPU = (() => {
const vertex = `#version 300 es
precision highp float;
uniform vec2 center,scale;
uniform float extent;
out vec2 pos;
void main(){
  vec2 v=vec2((gl_VertexID==1||gl_VertexID==3)?1.:-1.,gl_VertexID>=2?1.:-1.);
  pos=extent*v;
  gl_Position=vec4(center+pos*scale,0.,1.);
}`;
const fragment = `#version 300 es
precision highp float;
in vec2 pos;
out vec4 frag;
uniform sampler2D surfaceMap, clouds, lights, oceans, relief, rings;
uniform vec3 lightDir,starTint;
uniform float yaw,pitch,roll,drift,pixel,ringOpacity;
uniform int body;
uniform bool clearSky;
const float pi=3.14159265;
mat2 spin(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec2 uvFor(vec3 p){
  p.yz=spin(-pitch)*p.yz;
  return vec2(.5+(atan(p.x,p.z)+yaw)/(2.*pi),.5-asin(clamp(p.y,-1.,1.))/pi);
}
vec4 ringSample(float d){
  if(d<1.1||d>2.325)return vec4(0.);
  vec4 v=texture(rings,vec2((d-1.1)/1.225,.5));
  return vec4(v.rgb*1.44,v.a);
}
void main(){
  vec2 p=spin(-roll)*pos;
  vec3 sun=normalize(lightDir);sun.xy=spin(-roll)*sun.xy;
  float d=length(p),z=sqrt(max(0.,1.-d*d)),aa=max(pixel,.0005);
  bool isEarth=body==3;
  vec3 n=vec3(p,z);
  float lit=dot(n,sun);
  float litEdge=smoothstep(-.4,.72,lit);
  float edge=max(d-1.,0.);
  vec3 air=isEarth?vec3(.14,.56,1.):(body==5?vec3(1.,.44,.24):vec3(.39,.65,1.));
  float halo=(.055*exp(-edge*11.)+.3*exp(-edge*55.)+.61*exp(-edge*175.))*(.09+litEdge);
  if(!isEarth)halo*=body==4||body==1?.02:.26;
  if(body==0){
    air=clearSky?starTint:vec3(1.,.68,.32);
    float a=atan(p.y,p.x);
    float rays=.64+.16*sin(17.*a+1.6*sin(5.*a))+.13*sin(41.*a+drift*14.)+.07*sin(129.*a);
    halo=exp(-edge*10.)*.53+exp(-edge*2.7)*.39*rays+.36*exp(-edge*65.);
  }
  vec4 result=vec4(air,clamp(halo,0.,1.));
  vec3 axis=vec3(0.,cos(pitch),sin(pitch));
  if(d<1.+aa){
    vec2 uv=uvFor(n);
    vec3 tex=texture(surfaceMap,uv).rgb;
    float diff=pow(max(lit,0.),.78);
    vec3 col=tex*(.024+1.19*diff);
    // Subtle backlit limbs preserve crescents without lighting the far side.
    float rim=pow(1.-z,4.)*smoothstep(-.35,.45,lit);
    // Broad scattering in giant-planet cloud decks, with a dark night side.
    if(body>=6){
      // Warm forward scattering at the sunward limb of each cloud deck.
      float scatter=pow(1.-z,2.)*smoothstep(-.18,.61,lit);
      vec3 haze=body<=7?vec3(1.,.78,.55):vec3(.36,.74,1.);
      col+=haze*.125*scatter;
      col+=tex*.07*smoothstep(-.15,.26,lit)*(1.-smoothstep(.12,.59,lit));
      col*=1.+.055*diff;
    }
    if(body>1 && body!=4 && !isEarth)col+=tex*rim*.15;
    if(body==0){
      float f=texture(surfaceMap,uv*vec2(3.,2.)+drift).r;
      float detail=dot(tex,vec3(.23,.63,.14));
      col=mix(vec3(1.,.46,.115),vec3(1.26,1.09,.83),detail)+.12*f;
      if(clearSky)col=starTint*(.63+.57*detail+.12*f)+.14*detail;
      col*=.68+.43*sqrt(z);
    }else if(isEarth){
      vec2 cuv=uv+vec2(drift,0.);
      float cloud=clearSky?0.:smoothstep(.035,.94,texture(clouds,cuv).r);
      float shadow=clearSky?0.:texture(clouds,cuv+vec2(-.0018,-.0008)).r;
      float water=texture(oceans,uv).r;
      vec2 bump=(texture(relief,uv).rg-.5);
      float daylight=smoothstep(-.135,.25,lit);
      float landLight=pow(max(0.,lit+.048+dot(bump,vec2(-.58,.36))),.64);
      vec3 day=tex*vec3(1.08,1.1,1.14)*(.14+landLight*1.06);
      day+=vec3(.006,.041,.105)*water*diff;
      vec3 halfway=sun+vec3(0,0,1);
      float spec=max(0.,dot(n,halfway)/max(length(halfway),.001));
      day+=vec3(1.,.9,.72)*water*(.35*pow(spec,91.)+.105*pow(spec,13.));
      day*=1.-.32*shadow;
      vec3 city=texture(lights,uv).rgb;
      vec3 night=tex*vec3(.018,.039,.088)+city*vec3(1.45,1.10,.81)*(1.-cloud*.63);
      col=mix(night,day,daylight);
      vec3 vapor=mix(vec3(.032,.055,.095),vec3(1.,.99,.98)*(.15+.92*pow(max(.0,lit+.085),.52)),daylight);
      col=mix(col,vapor,min(1.,cloud*1.1));
      col+=vec3(.14,.048,.014)*exp(-abs(lit)*16.)*(.3+cloud);
      col+=vec3(.055,.22,.45)*pow(1.-z,2.)*(.05+1.65*litEdge);
      col+=vec3(.28,.67,1.)*pow(1.-z,6.)*(.07+1.16*litEdge);
      col+=vec3(.008,.029,.055)*daylight;
    }else{
      if(body==7){
        float incidence=dot(sun,axis);
        float h=abs(incidence)>.0001?-dot(n,axis)/incidence:-1.;
        if(h>0.)col*=1.-.67*ringSample(length(n+h*sun)).a;
      }
      col+=air*pow(1.-z,3.)*litEdge*(body==1||body==4?.035:.15);
    }
    float inside=1.-smoothstep(1.-aa,1.+aa,d);
    result=mix(result,vec4(col,1.),inside);
  }
  if(body==7&&abs(axis.z)>.003){
    float rz=-p.y*axis.y/axis.z;
    vec3 q=vec3(p,rz);
    vec4 ring=ringSample(length(q));ring.a*=ringOpacity;
    if((d>=1.||rz>z)&&ring.a>.001){
      float t=max(0.,-dot(q,sun));
      float shade=.23+.77*smoothstep(.94,1.025,length(q+t*sun));
      vec3 col=ring.rgb*shade;
      float a=ring.a+result.a*(1.-ring.a);
      result=vec4((col*ring.a+result.rgb*result.a*(1.-ring.a))/max(.001,a),a);
    }
  }
  frag=result;
}`;
const extras=['earth_clouds.jpg','earth_nightmap.jpg','earth_specular_map.jpg','earth_normal_map.jpg','saturn_ring_alpha.png'];
const maps=['surfaceMap','clouds','lights','oceans','relief','rings'];
function useProgram(gl,vs,fs){
  const program=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
    const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program,s);gl.deleteShader(s);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);return program;
}
function renderer(canvas,images,bodies){
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:true,preserveDrawingBuffer:true});
  if(!gl) return null;
  const prog=useProgram(gl,vertex,fragment),uniforms={};
  const loc=n=>uniforms[n]??(uniforms[n]=gl.getUniformLocation(prog,n));
  const textures={};
  for(const [name,image] of Object.entries(images)){
    if(name==='stars_milky_way.jpg')continue;
    const t=textures[name]=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,t);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  maps.forEach((name,i)=>{
    gl.uniform1i(loc(name),i);
    if(i){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,textures[extras[i-1]]);}
  });
  gl.activeTexture(gl.TEXTURE0);
  return {
    clear(){gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT);},
    draw(id,x,y,r,yaw,pitch,roll,drift,light,clear=false,tint=null,opacity=1){
      gl.bindTexture(gl.TEXTURE_2D,textures[bodies[id].map]);
      gl.uniform2f(loc('center'),2*x/canvas.width-1,1-2*y/canvas.height);
      gl.uniform2f(loc('scale'),2*r/canvas.width,2*r/canvas.height);
      gl.uniform3fv(loc('lightDir'),light);
      gl.uniform1i(loc('body'),id);gl.uniform1i(loc('clearSky'),+(id===0?!!tint:clear));
      if(id===7)gl.uniform1f(loc('ringOpacity'),opacity);
      if(tint)gl.uniform3fv(loc('starTint'),tint);
      for(const [k,v] of Object.entries({pixel:.68/r,extent:id===0?3.8:id===7?2.4:1.42,yaw,pitch,roll,drift}))gl.uniform1f(loc(k),v);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    }
  };
}
return {renderer,extras,vertex,fragment};
})();
if(typeof module!=='undefined')module.exports=GPU;
