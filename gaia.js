// Decode separate Gaia DR3 layer. HYG IDs and routes are never renumbered.
const Gaia=(()=>{
 function decode(encoded){
   const ascii=atob(encoded),bytes=Uint8Array.from(ascii,c=>c.charCodeAt(0));
   if(bytes.length%18)throw Error('Invalid Gaia catalogue length');
   const view=new DataView(bytes.buffer),rows=[];
   for(let p=0;p<bytes.length;p+=18){
     const id=view.getBigUint64(p,true).toString();
     const [x,y,z]=[8,10,12].map(k=>view.getInt16(p+k,true)/200);
     const mag=view.getInt16(p+14,true)/100,bp=view.getInt16(p+16,true)/100;
     // Approximate BP-RP to B-V solely for the shared display palette.
     rows.push(['Gaia DR3 '+id,x,y,z,mag,bp===99?null:(bp-.10)*.70,'Unknown',id]);
   }
   return rows;
 }
 const rows=typeof GaiaPacked==='string'?decode(GaiaPacked):[];
 return {decode,rows};
})();
if(typeof module!=='undefined')module.exports=Gaia;
