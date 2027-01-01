// Astronomical distances are independent of the compressed flight coordinates.
const Distances=(()=>{
  const C=299792.458, YEAR=365.25*86400, LY=9460730472580.8, AU=149597870.7, PC=AU*648000/Math.PI;
  const scales={ly:LY,km:1,au:AU,pc:PC,mi:1.609344,ls:C,lmin:60*C,lh:3600*C,ld:86400*C};
  const decimal=(x,digits=5)=>x!==0&&(Math.abs(x)<.0001||Math.abs(x)>=1e18)
    ?x.toExponential(digits-1).replace(/\.?0+e/,'e')
    :x.toLocaleString('en-US',{maximumSignificantDigits:digits});
  function lightTime(km){
    const t=km/C;
    if(t>=YEAR*.999999999)return decimal(t/YEAR,4)+(Math.abs(t-YEAR)<.0001?' year':' years');
    if(t>=86400)return decimal(t/86400,4)+(t===86400?' day':' days');
    if(t>=3600)return decimal(t/3600,4)+(t===3600?' hour':' hours');
    if(t>=60){const s=Math.round(t);return Math.floor(s/60)+' min '+s%60+' sec'}
    return decimal(t,4)+' sec';
  }
  function clean(raw){
    return raw.toLowerCase().trim().replace(/[०-९]/g,x=>String(x.charCodeAt(0)-0x966)).replace(/[’']/g,'');
  }
  const key=text=>clean(text).replace(/[\s_./-]+/g,'');
  function parse(raw){
    let s=clean(raw).replace(/^(?:what is|how far is|how much is|convert)\s+/,'')
      .replace(/^(?:one|एक)\s+/,'1 ').replace(/\s+(?:in|to|=)\s+(?:km|kilomet(?:er|re)s?|miles?|au|ly|light[ -]?years?)\??$/,'')
      .replace(/^(?:light[ -]?years?|ly|प्रकाश[ -]?वर्ष|लाइट[ -]?ईयर)\??$/,'1 ly');
    const m=s.match(/^((?:\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d\d)+,\d{3}|\d+)(?:\.\d*)?|\.\d+)\s*(thousand|million|billion|lakh|crore|लाख|करोड़)?\s*([a-z -]+|[\u0900-\u097f -]+)?$/);
    if(!m)return null;
    const unit=key(m[3]||'ly');
    const aliases={ly:'ly',lys:'ly',lightyear:'ly',lightyears:'ly',lightyr:'ly',lightyrs:'ly',प्रकाशवर्ष:'ly',लाइटईयर:'ly',लाइटईयर्स:'ly',
      km:'km',kilometers:'km',kilometres:'km',kilometer:'km',kilometre:'km',किमी:'km',किलोमीटर:'km',
      mi:'mi',miles:'mi',mile:'mi',pc:'pc',parsec:'pc',parsecs:'pc',au:'au',astronomicalunit:'au',astronomicalunits:'au',
      ls:'ls',lightsecond:'ls',lightseconds:'ls',lightminute:'lmin',lightminutes:'lmin',lighthour:'lh',lighthours:'lh',lightday:'ld',lightdays:'ld'};
    if(!Object.hasOwn(aliases,unit))return null;
    const factor={thousand:1e3,million:1e6,billion:1e9,lakh:1e5,crore:1e7,लाख:1e5,करोड़:1e7}[m[2]]||1;
    const km=Number(m[1].replaceAll(',',''))*factor*scales[aliases[unit]];
    return Number.isFinite(km)&&km>0&&km<=1e12*LY?km:null;
  }
  function catalogue(atlas,stars){
    const rows=[];
    function put(name,km,origin,route,aliases=[],id=null){
      rows.push({name,km,origin,route,id,keys:[name,...aliases].map(key)});
    }
    put('Moon',384400,'Mean distance from Earth','explore-moon',['luna','चाँद','चंद्रमा','चांद'],4);
    put('Sun',AU,'From Earth at 1 AU','explore-sun',['sol','सूरज','सूर्य'],0);
    for(const id of atlas.planets){
      const b=atlas.bodies[id];
      put(b.name,b.au*AU,'From the Sun · orbital semimajor axis','explore-'+b.name.toLowerCase(),[[null,'बुध','शुक्र','पृथ्वी',null,'मंगल','बृहस्पति','शनि','अरुण','वरुण'][id]],id);
    }
    put('Milky Way centre',26000*LY,'Approximate distance from Earth','explore-milky-way',['milky way','milky way center','galactic centre','आकाशगंगा','milky way galaxy'],12);
    put('Andromeda',2500000*LY,'Approximate distance from Earth','explore-andromeda',['m31','andromeda galaxy','messier 31','एंड्रोमेडा'],13);
    put('Triangulum',3000000*LY,'Approximate distance from Earth','explore-triangulum',['m33','triangulum galaxy','messier 33'],14);
    stars.forEach(([name,x,y,z],i)=>{
      if(!i)return;
      const dest=i===1?'explore-proxima-centauri':i===9?'explore-sirius':'stars-'+i;
      put(name,PC*Math.hypot(x,y,z),'From the Sun · HYG v4.1 estimate',dest,i===1?['proxima','प्रॉक्सिमा सेंटॉरी']:i===9?['सिरियस']:[],i===1?27:i===9?28:null);
    });
    return rows;
  }
  function lookup(raw,rows,limit=6){
    const km=parse(raw);
    if(km)return [{name:'Distance',km,origin:'Light travel in a vacuum',route:null}];
    const q=key(raw);
    if(!q||/^[+-]?[.0-9०-९]/.test(raw.trim()))return [];
    const hits=[[],[],[]];
    for(const row of rows){
      if(row.keys.includes(q))hits[0].push(row);
      else if(row.keys.some(k=>k.startsWith(q)))hits[1].push(row);
      else if(q.length>=2&&row.keys.some(k=>k.includes(q)))hits[2].push(row);
    }
    return (hits[0].length?hits[0]:hits[1].concat(hits[2])).slice(0,limit);
  }
  const low=Math.log(C),high=Math.log(3e6*LY);
  const toStep=km=>Math.max(0,Math.min(1000,1000*(Math.log(km)-low)/(high-low)));
  const fromStep=step=>step<=0?C:step>=1000?3e6*LY:Math.exp(low+(high-low)*step/1000);
  return {C,YEAR,LY,AU,PC,decimal,lightTime,parse,key,catalogue,lookup,toStep,fromStep};
})();
if(typeof module!=='undefined')module.exports=Distances;
