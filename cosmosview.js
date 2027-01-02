// Perspective ray casting. A pixel is a ray in world space, even at the edge
// of the viewport. Saturn's equatorial plane and the sphere use the same ray.
const SpaceView=(()=>{
 const vs=`#version 300 es
 void main(){
   gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);
 }`;
 const fs=`#version 300 es
 precision highp float;
 uniform mat3 camera;
 uniform vec3 center,lightDir,tint;
 uniform vec2 halfSize;
 uniform float focal,spin,tilt,drift;
 uniform int id;
 uniform vec4 occluder[7];
 ${typeof SurfaceGLSL==='undefined'?require('./materials'):SurfaceGLSL}
 float shadow(vec3 surfacePoint, vec3 sun){
   float light=1.;
   for(int j=0;j<7;j++){
     vec4 body=occluder[j];
     if(body.w<=0.)break;
     vec3 d=body.xyz-surfacePoint;
     float t=dot(d,sun);
     if(t>0.)light*=.072+.928*smoothstep(.89,1.08,length(d-sun*t)/body.w);
   }
   return light;
 }
 uniform sampler2D ground,clouds,cities,rings,water,relief;
 out vec4 frag;
 const float PI=3.14159265;
 vec4 bands(float radius){
   if(radius<1.1||radius>2.325)return vec4(0.);
   return textureLod(rings,vec2((radius-1.1)/1.225,.5),0.)*vec4(1.48,1.48,1.48,1.);
 }
 void main(){
   vec3 v=normalize(camera*vec3(gl_FragCoord.xy-halfSize,-focal));
   vec3 axis=vec3(-sin(tilt),cos(tilt),0.);
   float kPolar=poleRatio(id);
   vec3 ray=stretchPole(v,axis,kPolar),origin=stretchPole(center,axis,kPolar);
   float speed=length(ray);
   ray/=speed;
   float t=dot(origin,ray);
   vec3 impact=ray*t-origin;
   float b=length(impact);
   vec3 east=vec3(axis.y,-axis.x,0.);
   vec3 sun=normalize(lightDir);
   float edge=max(0.,b-1.);
   bool star=id==0||id==27||id==28||(id>=30&&id<=32);
   vec3 air=id==3?vec3(.15,.53,1.):vec3(.34,.56,.88);
   float halo=(.42*exp(-edge*64.)+.09*exp(-edge*12.)+.44*exp(-edge*200.));
   halo*=.09+smoothstep(-.4,.65,dot(impact,sun));
   if(id!=3)halo*=id==2?.39:id==5?.149:id>=6&&id<=9?.055:id==40?.4:0.; 
   if(id==2||id==40)air=vec3(.97,.8,.56);
   if(id==5)air=vec3(.94,.57,.28);
   if(star){air=tint;halo=.75*exp(-edge*11.)+.4*exp(-edge*2.6)+.18*exp(-edge*.9);}
   if(id==24){air=vec3(1.,.62,.26);halo=exp(-edge*42.)+.36*exp(-edge*7.);}
   vec4 col=vec4(air,t>0.?min(1.,halo):0.);
   float hit=1e12;
   if(t>0.&&b<=1.){
     float z=sqrt(max(0.,1.-b*b));hit=(t-z)/speed;
     vec3 pos=flattenPole(impact-ray*z,axis,kPolar);
     vec3 n=normalize(stretchPole(impact-ray*z,axis,kPolar));
     vec2 uv=vec2(.5+(atan(dot(east,n),n.z)+spin)/(2.*PI),.5-asin(clamp(dot(axis,n),-1.,1.))/PI);
     float lod=max(0.,log2(max(1.,t)*370./focal));
     vec3 tex=textureLod(ground,uv,lod).rgb;
     float d=dot(n,sun),lit=pow(max(0.,d),.69),rim=pow(1.-z,3.);
     vec3 surface=vec3(0.);
     if(id==3){
       vec2 cuv=uv+vec2(drift,0.);
       float a=smoothstep(.04,.96,textureLod(clouds,cuv,lod).r);
       float occlusion=textureLod(clouds,cuv+vec2(-.0017,-.00085),lod).r;
       vec2 slope=textureLod(relief,uv,lod).rg-.5;
       float diffuse=pow(max(0.,d+dot(slope,vec2(-.57,.41))),.71);
       surface=tex*vec3(1.02,1.06,1.08)*(.047+1.08*diffuse)*(1.-.36*occlusion);
       surface=mix(surface,vec3(.27,.48,.705)*lit,.18*pow(1.-z,1.8));
       surface+=vec3(.004,.022,.062)*lit*textureLod(water,uv,lod).r;
       vec3 night=textureLod(cities,uv,lod).rgb*vec3(1.08,.84,.56)*(.95-.59*a)+tex*.012;
       float glint=textureLod(water,uv,lod).r*pow(max(0.,dot(reflect(-sun,n),-v)),58.);
       vec3 day=mix(surface+glint*vec3(.68,.63,.51),vec3(1.,.99,.97)*(.16+.93*lit),a);
       surface=mix(night,day,smoothstep(-.095,.1,d));
       surface+=vec3(.009,.026,.050)+vec3(.23,.06,.019)*exp(-abs(d)*21.);
       surface+=vec3(.14,.45,.94)*(.81*rim+.64*pow(1.-z,10.))*(.1+smoothstep(-.25,.54,d));
     }else if(star){
       surface=tint*(.47+tex.g*1.27)*(.78+.46*sqrt(z));
       if(id>=30)surface=tint*(.81+.5*tex.g)*(.62+.49*sqrt(z));

     }else surface=material(id,uv,tex,tint,d,z,drift);
     if(!star)surface*=shadow(pos,sun);
     if(id==7&&abs(dot(axis,sun))>.0001){
       float h=-dot(pos,axis)/dot(axis,sun);
       if(h>0.)surface*=1.-.68*bands(length(pos+h*sun)).a;
     }
     col=vec4(surface,1.);
   }
   if((id==7||id==8)&&abs(dot(v,axis))>.00001){
     float k=dot(center,axis)/dot(v,axis);
     if(k>0.&&k<hit){
       vec3 q=k*v-center;
       float radius=length(q);
       vec4 r=bands(radius);
       if(id==8){
         float width=max(.006,t/focal);
         float edge=min(abs(radius-2.01),min(abs(radius-1.78),abs(radius-1.65)));
         r=vec4(.47,.52,.57,.38*(1.-smoothstep(0.,width,edge))*min(1.,.011/width));
       }
       float shade=.23+.77*smoothstep(.94,1.04,length(q+sun*max(0.,-dot(q,sun))));
       float a=r.a+col.a*(1.-r.a);
       col=vec4((r.rgb*r.a*shade+col.rgb*col.a*(1.-r.a))/max(.0001,a),a);
     }
   }
   frag=col;
 }`;
 function hardware(canvas,images){
   const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false});
   if(!gl)return null;
   const program=gl.createProgram();
   for(const [type,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
     const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);
     if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
     gl.attachShader(program,sh);gl.deleteShader(sh);
   }
   gl.linkProgram(program);
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
   gl.useProgram(program);
   const vars={},textures={};
   const u=k=>vars[k]??(vars[k]=gl.getUniformLocation(program,k));
   function bind(k,slot){
     gl.activeTexture(gl.TEXTURE0+slot);
     if(textures[k]){gl.bindTexture(gl.TEXTURE_2D,textures[k]);return}
     gl.bindTexture(gl.TEXTURE_2D,textures[k]=gl.createTexture());
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,images[k]);
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
     gl.generateMipmap(gl.TEXTURE_2D);
   }
   ['ground','clouds','cities','rings','water','relief'].forEach((key,i)=>gl.uniform1i(u(key),i));
   ['earth_clouds.jpg','earth_nightmap.jpg','saturn_ring_alpha.png','earth_specular_map.jpg','earth_normal_map.jpg'].forEach((k,i)=>bind(k,i+1));
   gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
   const empty=new Float32Array(28);
   return function draw(list,axes,focal,drift){
     const w=canvas.width,h=canvas.height;
     gl.disable(gl.SCISSOR_TEST);gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT);
     gl.enable(gl.SCISSOR_TEST);
     gl.uniformMatrix3fv(u('camera'),false,axes.flat());
     gl.uniform2f(u('halfSize'),w/2,h/2);gl.uniform1f(u('focal'),focal);gl.uniform1f(u('drift'),drift);
     for(const b of list){
       const {id,x,y,size,center,light,tilt,spin,tint,map}=b;
       const pad=Math.ceil(size*(id===7?3.8:id===8?2.2:map===0?5.5:1.65)*(1+Math.hypot(x-w/2,y-h/2)/focal)+3);
       if(size>focal*.3||b.full)gl.scissor(0,0,w,h);
       else gl.scissor(Math.floor(x)-pad,Math.floor(h-y)-pad,2*pad+2,2*pad+2);
       bind(Atlas.bodies[map].map,0);
       gl.uniform4fv(u('occluder[0]'),b.occluders||empty);
       gl.uniform1i(u('id'),id);gl.uniform1f(u('spin'),spin);gl.uniform1f(u('tilt'),tilt);
       gl.uniform3fv(u('center'),center);gl.uniform3fv(u('lightDir'),light);gl.uniform3fv(u('tint'),tint);
       gl.drawArrays(gl.TRIANGLES,0,3);
     }
   };
 }
 function create(canvas,images){
   let draw;
   try{draw=hardware(canvas,images)}catch(e){console.warn('Switching to software spheres',e)}
   if(draw)return draw;
   const replacement=canvas.cloneNode();canvas.replaceWith(replacement);
   const soft=softwareWorlds(replacement,images,Atlas.bodies),g=replacement.getContext('2d');
   const {local,dot,unit,cross,clamp}=Navigator3D;
   return (list,axes,focal,drift)=>{
     soft.clear();
     for(const b of list){
       if(b.behind)continue;
       const {x,y,size,tilt,spin,map,id,center}=b;
       if(id===24){
         g.fillStyle='#010208';g.beginPath();g.arc(x,y,size,0,Math.PI*2);g.fill();
         g.strokeStyle='#ffbc79';g.lineWidth=Math.max(1,size*.02);g.stroke();continue;
       }
       const axis=[-Math.sin(tilt),Math.cos(tilt),0],a=local(axes,axis);
       const pitch=Math.asin(clamp(a[2],-1,1)),roll=Math.atan2(-a[0],a[1]);
       const normal=unit(center.map(v=>-v)),east=cross(axis,[0,0,1]);
       const yaw=spin+Math.atan2(dot(normal,east),normal[2]);
       soft.draw(map,x,y,Math.min(size,2*focal),yaw,pitch,roll,drift,local(axes,b.light),false,b.tint,1,b.id);
     }
   };
 }
 return {create,vs,fs};
})();
if(typeof module!=='undefined')module.exports=SpaceView;
