// Bake four optical depth slices of an imaginary stellar nursery. Requires
// ImageMagick. No telescope images or catalogue coordinates enter this model.
const {execFileSync}=require('node:child_process');
const {random}=require('../atlas');
const rng=random(33841),n=896;
const grid=Float32Array.from({length:65536},()=>rng()*2-1);
const mix=(a,b,t)=>a+(b-a)*t,clamp=a=>Math.max(0,Math.min(1,a));
const smooth=t=>t*t*(3-2*t),gauss=x=>Math.exp(-x*x);
function noise(x,y){
 const i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j);
 const a=(j&255)<<8,b=((j+1)&255)<<8,k=i&255,l=(i+1)&255;
 return mix(mix(grid[a+k],grid[a+l],u),mix(grid[b+k],grid[b+l],u),v);
}
function fbm(x,y,count=8){
 let s=0,a=.6;
 for(let i=0;i<count;i++){
   s+=a*noise(x,y);[x,y]=[1.72*x+1.06*y+17.2,1.72*y-1.06*x+41.7];a*=.58;
 }
 return s;
}
const pixels=new Uint8ClampedArray(n*n*16);
function write(k,x,y,r,g,b,a){
 const i=4*((y+(k>>1)*n)*2*n+x+(k&1)*n);
 pixels[i]=r;pixels[i+1]=g;pixels[i+2]=b;pixels[i+3]=clamp(a)*255;
}
for(let j=0;j<n;j++)for(let i=0;i<n;i++){
 const x=i*2/n-1,y=j*2/n-1;
 const mask=smooth(clamp((.99-Math.hypot(x,y))/.32));
 if(!mask)continue;
 const u=x+.21*fbm(x*3+88,3*y,6),v=y+.22*fbm(4*x,y*4+77,6);
 const f=fbm(5*u,5*v),g=fbm(10*u+63,8*v),t=fbm(16*u,16*v+113);
 const heat=gauss(Math.hypot(x-.04,y+.06)*1.86);
 const rad=Math.hypot(u*.85,v*1.14)+.145*f+.048*g;
 const cloud=clamp(.5+.52*f+.26*g+.13*t);
 const light=heat*(.21+1.24*cloud)+.28*gauss((rad-.48)*8);
 write(0,i,j,21+47*light,46+101*light,108+98*light,mask*light);
 const wall=rad-.45+.061*g,front=gauss(wall*23),veil=gauss(wall*6);
 const L=(.32+.58*cloud+.25*t+.16*g);
 const warm=clamp(.45+u-.8*v+.35*f);
 write(1,i,j,56+175*warm+front*52,83+78*warm+front*78,180-80*warm+front*36,mask*L*(veil+.65*front));
 const crest=v+.31*u-.34-.105*g+.044*t;
 const rim=gauss(crest*24),density=clamp(.5+.47*g+.32*t);
 const gold=.28+density+.4*heat;
 write(2,i,j,161*gold+116*rim,76*gold+102*rim,53*gold+65*rim,
   mask*(gauss((crest-.06)*5)*(.58+density*.67)+.26*rim));
 // A turbulent foreground wall and narrow, backlit spires.
 const P=u-.17*v+.032*t;
 const cliffs=crest-.07-.033*f+.30*gauss((P+.22)*13)+.16*gauss((P+.36)*24)+.19*gauss((P-.23)*17);
 const edge=gauss(cliffs*56),glow=gauss(cliffs*16);
 const a=clamp(.41+cliffs*13+.18*t)+.39*glow;
 const d=clamp(.18+.3*t+.23*g+.12*f);
 write(3,i,j,11+121*d+107*glow+118*edge,9+52*d+42*glow+110*edge,18+25*d+11*glow+62*edge,mask*a);
}
execFileSync('convert',['-size',2*n+'x'+2*n,'-depth','8','rgba:-','-quality','88','maps/nursery.webp'],{input:pixels});
