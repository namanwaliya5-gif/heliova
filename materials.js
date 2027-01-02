// Shared by the perspective and Classic Atlas renderers. The colour maps
// are display-referred. Keep cloud detail below white and fade the dark limb.
const SurfaceGLSL=`
float poleRatio(int i){
  return i==6?.935:i==7?.902:i==8?.977:i==9?.983:i==33?.79:i==34?.84:1.;
}
vec3 stretchPole(vec3 pos,vec3 pole,float k){
  return pos+pole*(dot(pos,pole)*(1./k-1.));
}
vec3 flattenPole(vec3 pos,vec3 pole,float k){
  return pos+pole*(dot(pos,pole)*(k-1.));
}
// Wrap the domain on a sphere to avoid a meridian seam in the polar haze.
float pattern(vec3 p){
  vec3 a=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  vec4 q=dot(a,vec3(1.,57.,113.))+vec4(0.,1.,57.,58.);
  vec4 x=mix(fract(sin(q)*43758.54),fract(sin(q+113.)*43758.54),f.z);
  return mix(mix(x.x,x.y,f.x),mix(x.z,x.w,f.x),f.y);
}
vec3 material(int i,vec2 uv,vec3 tex,vec3 tint,float mu,float z,float drift){
  float lat=1.5707963-uv.y*3.14159265;
  float a=uv.x*6.2831853;
  vec3 p=vec3(cos(a)*cos(lat),sin(lat),sin(a)*cos(lat));
  float fade=1.-smoothstep(.93,1.,abs(p.y));
  float rim=pow(1.-clamp(z,0.,1.),2.);
  float day=max(mu,0.),haze=smoothstep(-.11,.36,mu);
  float grey=dot(tex,vec3(.28,.61,.11));
  vec3 col=tex*tint,air=vec3(0.);
  if(i==1||i==4){
    col=(tex-.45)*1.13+.428;
    if(i==1)col*=vec3(1.,.97,.93);
  }else if(i==2){
    // Venus is optically thick. Use sheared cloud decks in visible light.
    p.y=p.y*2.8+.18*pattern(p*2.4)+.12*p.z;
    float sheet=pattern(p*3.8);
    float cloud=pattern(p*vec3(6.,19.,6.)+sheet*2.6);
    float veil=.88+.13*sheet+.066*cloud+(.05*pattern(p*68.)-.025);
    col=vec3(1.,.925,.785)*veil;
    air=vec3(.34,.25,.16);
  }else if(i==5){
    col=mix(tex,vec3(grey),.26)*vec3(1.04,1.14,1.09);
    air=vec3(.47,.25,.115);
  }else if(i==6){
    float red=smoothstep(.06,.225,tex.r-tex.b);
    col=mix(vec3(grey),tex,1.35)*vec3(1.035,.99,.922);
    col+=(grey-.61)*.19+red*vec3(.025,-.028,-.04);
    air=vec3(.17,.165,.15);
  }else if(i==7){
    col=(tex-.55)*1.09+.51;
    col*=vec3(1.,.982,.964);
    air=vec3(.21,.185,.14);
  }else if(i==8||i==9){
    float alt=sin(lat*78.+.6*sin(3.*a))*.17+sin(lat*26.)*.35;
    float flow=pattern(vec3(p.x*3.,p.y*62.,p.z*3.));
    if(i==8){
      float pole=smoothstep(.53,.95,p.y);
      col=mix(vec3(.52,.797,.84),vec3(.78,.884,.866),pole);
      col+=.14*(grey-.65)+.046*fade*(alt+flow-.5);
    }else{
      // Temper the deep blue of the enhanced Voyager map.
      col=mix(vec3(.49,.735,.825),tex,.31)+.37*(grey-.34);
      col+=.036*fade*(alt+flow-.5);
    }
    air=vec3(.12,.22,.26);
  }else if(i>=16&&i<=19||i>=33){
    // Relief from the atlas, with illustrative ice, sulphur and haze.
    float v=pattern(p*5.);
    float grain=pattern(p*24.+v);
    float rough=.52*grey+.22*v+.26*grain;
    col=tint*(.235+.8*rough);
    if(i==16){
      col=mix(vec3(.96,.845,.53),vec3(.55,.26,.105),smoothstep(.49,.77,rough));
      col*=.75+.41*grey-.48*smoothstep(.77,.88,grain);
    }else if(i==17||i==36){
      vec3 u=p+.014*vec3(v,grain,v*grain);
      float seam=min(abs(fract(6.*u.y+1.9*u.z+sin(4.*u.x))-.5),
                     abs(fract(3.*u.x+1.7*u.y+sin(3.*u.z))-.5));
      col=vec3(.8,.807,.79)*(.8+.4*rough);
      if(i==17)col=mix(col,vec3(.46,.27,.16),.55*(1.-smoothstep(.001,.025,seam))+.34*smoothstep(.58,.8,v));
      else col+=vec3(.09,.11,.14)-.12*(1.-smoothstep(.002,.019,seam));
    }else if(i==40){
      col=vec3(.88,.62,.31)*(.92+.09*v+.045*grain-.12*p.y);
      air=vec3(.55,.33,.105);
    }else if(i==41)col*=.35+.83*smoothstep(-.38,.15,p.x+.7*(v-.5));
    else if(i==48)col+=vec3(.15,.17,.18)*smoothstep(.45,.76,-p.y);
  }
  bool cloudy=i==2||(i>=6&&i<=9)||i==40;
  float b=cloudy?pow(day,.54)*(.79+.25*sqrt(max(0.,z))):pow(day,.58);
  if(!cloudy)b=mix(b,2.*day/(day+z+.14),.21);
  vec3 radiance=clamp(col,vec3(.012),vec3(.983))*(.012+1.02*b);
  return radiance+air*rim*haze*.61+air*.09*exp(-abs(mu)*16.);
}`;
if(typeof module!=='undefined')module.exports=SurfaceGLSL;
