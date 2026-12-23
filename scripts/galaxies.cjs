// Optional art build. Run with Node and ImageMagick. Visitors only fetch the JPEGs.
// Upper square = starlight at the disc plane. Lower strip = dust opacity.
// Both layers use the same coordinates, including all fine-scale cloud structure.
const {random,tau}=require('../atlas');
const {execFileSync}=require('node:child_process');
const path=require('node:path');
const {sin,cos,exp,abs,max,min,sqrt,atan2,log}=Math;
const bell=x=>exp(-x*x);
const clip=x=>min(1,max(0,x));
const soft=x=>clip(x)**2*(3-2*clip(x));
function clouds(rand){
  const table=Float32Array.from({length:512*512},()=>rand()*2-1);
  return (x,y)=>{
    const i=Math.floor(x),j=Math.floor(y);
    const a=(j&511)<<9,b=(j+1&511)<<9,k=i&511,l=i+1&511;
    x=soft(x-i);y=soft(y-j);
    return (table[a+k]*(1-x)+table[a+l]*x)*(1-y)+(table[b+k]*(1-x)+table[b+l]*x)*y;
  };
}
function generate(id,size){
 const rand=random(87216+id),noise=clouds(rand),n=size*size;
 const out=Buffer.alloc(n*3*3/2),gas=new Float32Array(n),knots=new Float32Array(n);
 const arms=[4,2,3,2][id],pitch=[3.08,5,2.22,2.45][id];
 const warm=[1,1.18,.55,.85][id],blue=[1,.82,1.12,1.1][id];
 const curve=r=>pitch*log((r+.085)/.29);
 // Draw associations of young stars and a few H II regions near their birth clouds.
 for(let j=0;j<920;j++){
   const arm=j%arms;
   const u=rand(),r=.185+u*.72;
   const a=curve(r)+tau*arm/arms+(rand()+rand()-1)*.16/(r+.18);
   const ax=r*cos(a),ay=r*sin(a);
   for(let k=0;k<15;k++){
     const x=(.5+(ax+(rand()+rand()-1)*.055)/2.2)*size;
     const y=(.5+(ay+(rand()+rand()-1)*.055)/2.2)*size;
     const scale=.56+rand()**4*size*.0032;
     const mag=(.18+rand()**4*1.25)*soft((1-r)*5);
     const s=Math.ceil(2.5*scale);
     for(let py=Math.floor(y)-s;py<=y+s;py++)for(let px=Math.floor(x)-s;px<=x+s;px++){
       const d=((py-y)**2+(px-x)**2)/(scale*scale);
       knots[py*size+px]+=exp(-d)*mag;
     }
   }
 }
 for(let j=0;j<n;j++){
   const x=((j%size+.5)/size-.5)*2.2,y=((Math.floor(j/size)+.5)/size-.5)*2.2;
   const r=sqrt(x*x+y*y);
   if(r>1.09)continue;
   const a=atan2(y,x),w=curve(r),u=x*11,v=y*11;
   const bend=noise(u*.52,v*.52),fuzz=noise(u*1.5,v*1.5);
   const edge=soft((1.045-r+.054*bend+.025*fuzz)*4.4);
   const warp=.021*bend+.009*fuzz;
   const t=a-w+.32*bend+.095*fuzz+.085*sin(4*a+6*r);
   const offset=Math.abs(sin(.5*arms*t));
   const arm=bell(offset/(id===2?.51:.365));
   const side=bell(sin(arms*(t-.31+.28*noise(u,v))*.5)/.17);
   const oval=r+.045*x-.035*y+.018*sin(3*a+2*r)+warp;
   const rings=bell((oval-.57)/.068)+.48*bell((oval-.795)/.069);
   const lane=id===1?.74*rings+.39*arm:arm+.26*side;
   // Shear the turbulent field along the spiral to avoid evenly spaced spokes.
   const angle=.68*w,xx=cos(angle)*x+sin(angle)*y,yy=cos(angle)*y-sin(angle)*x;
   let f=15,amp=.59,sum=0;
   for(let k=0;k<7;k++){sum+=amp*noise(xx*f+6,yy*f+5);f*=2.13;amp*=.76}
   const tangle=noise(x*190+3*sum,y*190);
   const threads=bell((sin((t+.168+.14*sum)*arms*.5))/.184);
   const ringDust=bell((oval-.505-.022*sum)/.034)+.71*bell((oval-.725-.014*sum)/.029);
   const cloud=id===1?ringDust+.42*threads:threads;
   const start=soft((r-.083)*6.7);
   const dust=clip(edge*start*(.15+.21*lane+.68*cloud+.12*side)*exp(.98*sum+.33*tangle));
   gas[j]=dust;
   const radial=exp(-2.15*r);
   const light=exp(.96*sum+.32*fuzz+.27*tangle);
   const grain=exp((rand()+rand()+rand()-1.5)*.39);
   const bar=id===0?bell(x/.286)*bell((y+.025*sin(x*12))/.088):0;
   const aged=warm*(radial*(103+21*sum)+80*bar+54*bell(r/.21));
   const young=start*blue*(.15+1.45*lane+.22*side)*light*radial*156;
   const knot=knots[j]*(id===1?.61:1)*(.57+.68*radial);
   const pink=knot*max(0,noise(u*2,v*2)-.22)*2;
   const local=edge*grain,red=exp(-1.13*dust);
   const R=(aged+young*.55+41*knot+151*pink)*red;
   const G=(aged*(.77+.17*start)+young*.8+67*knot+19*pink)*red**1.4;
   const B=(aged*(.62+.33*start)+young*1.19+103*knot+65*pink)*red**1.82;
   out[3*j]=min(255,R*local);out[3*j+1]=min(255,G*local);out[3*j+2]=min(255,B*local);
 }
 for(let j=0;j<n/2;j++){
   const p=Math.floor(j/size)*size+j;
   out.fill(128*(gas[p]+gas[p+size]),3*(n+j),3*(n+j+1));
 }
 const dest=path.resolve(__dirname,'../maps/disc-'+id+'.jpg');
 execFileSync('convert',['-size',size+'x'+size*1.5,'-depth','8','rgb:-','-quality','90',dest],{input:out});
}
for(let i=0;i<4;i++)generate(i,i<2?1536:1024);
