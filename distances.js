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
  // A small vocabulary for common spoken distances. Only replace a number
  // at the start, leaving catalogue identifiers such as Ross 154 intact.
  const words=new Map();
  const list=(start,text)=>text.split(' ').forEach((word,i)=>words.set(word,start+i));
  list(1,'एक दो तीन चार पाँच छह सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस बीस');
  list(21,'इक्कीस बाईस तेईस चौबीस पच्चीस छब्बीस सत्ताईस अट्ठाईस उनतीस तीस इकतीस बत्तीस तैंतीस चौंतीस पैंतीस छत्तीस सैंतीस अड़तीस उनतालीस चालीस');
  list(41,'इकतालीस बयालीस तैंतालीस चवालीस पैंतालीस छियालीस सैंतालीस अड़तालीस उनचास पचास इक्यावन बावन तिरपन चौवन पचपन छप्पन सत्तावन अट्ठावन उनसठ साठ');
  list(61,'इकसठ बासठ तिरसठ चौंसठ पैंसठ छियासठ सड़सठ अड़सठ उनहत्तर सत्तर इकहत्तर बहत्तर तिहत्तर चौहत्तर पचहत्तर छिहत्तर सतहत्तर अठहत्तर उन्नासी अस्सी');
  list(81,'इक्यासी बयासी तिरासी चौरासी पचासी छियासी सत्तासी अट्ठासी नवासी नब्बे इक्यानवे बानवे तिरानवे चौरानवे पचानवे छियानवे सत्तानवे अट्ठानवे निन्यानवे सौ');
  list(1,'one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen');
  list(1,'ek do teen chaar paanch chhe saat aath nau das');
  for(const [i,word] of 'twenty thirty forty fifty sixty seventy eighty ninety'.split(' ').entries()){
    words.set(word,(i+2)*10);
    'one two three four five six seven eight nine'.split(' ').forEach((part,j)=>words.set(word+' '+part,(i+2)*10+j+1));
  }
  for(const [word,n] of Object.entries({पांच:5,छः:6,छे:6,पन्द्रह:15,पच्चिस:25,pachis:25,pachees:25,pachchees:25,बीस:20,bees:20,ढाई:2.5,डेढ़:1.5,आधा:.5,half:.5}))words.set(word,n);
  function distancePhrase(raw){
    let s=clean(raw).replace(/[?？।!]+$/,'').trim().replace(/\s+/g,' ')
      .replace(/^(?:what is there at|what is|how far is|how much is|convert|(?:which )?(?:stars?|galaxies|objects) (?:are )?(?:at|near|around)) /,'')
      .replace(/^(?:how many (?:kilometres|kilometers|km|miles) (?:are there |are )?in )/,'')
      .replace(/ (?:away|की दूरी पर|दूर)(?: (?:क्या है|कौन सा तारा है|कौन सी गैलेक्सी है))?$/,'')
      .replace(/ (?:in|to|=) (?:km|kilomet(?:er|re)s?|miles?|au|ly|light[ -]?years?)$/,'')
      .replace(/ (?:में |मे |के बराबर )?(?:कितने|कितना|कितनी|क्या)(?: (?:किमी|किलोमीटर|दूरी|km))?(?: (?:होते|होता|होती))?(?: (?:है|हैं))?$/,'')
      .replace(/ (?:mein |me |mai )?(?:kitne|kitna|kitni|kya)(?: (?:km|kilometers?|kilometres?|dur|door))?(?: (?:hota|hoti|hote))?(?: (?:hai|hain|h))?$/,'')
      .replace(/(\d|[a-z])-(?=[a-z])/g,'$1 ').replace(/^(?:a|an) /,'one ');
    const [a,b]=s.split(' ');
    const prefix=words.has(a+' '+b)?a+' '+b:a;
    if(words.has(prefix))s=words.get(prefix)+s.slice(prefix.length);
    return s.replace(/^(?:light[ -]?years?|ly|प्रकाश[ -]?वर्ष|लाइट[ -]?(?:ईयर|इयर|इयर्स|ईयर्स))$/,'1 ly');
  }
  function objectPhrase(raw){
    return clean(raw).replace(/[?？।!]+$/,'').trim().replace(/\s+/g,' ')
      .replace(/^(?:how far (?:away )?is|distance (?:from the sun )?to|distance of|tell me about|कितनी दूर है) /,'')
      .replace(/ (?:distance|की दूरी|कितनी दूर है|कितना दूर है|कितने प्रकाश वर्ष दूर है|kitn[ai] (?:door|dur) hai|kitne light years? (?:dur|door) hai)(?: in (?:ly|light[ -]?years?|km))?$/,'')
      .replace(/ (?:in (?:light[ -]?years?|ly|km)|कितने लाइट ईयर दूर है)$/,'');
  }
  function parse(raw){
    const s=distancePhrase(raw);
    const m=s.match(/^((?:\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d\d)+,\d{3}|\d+)(?:\.\d*)?|\.\d+)\s*(hundred|thousand|million|billion|lakh|crore|सौ|हजार|हज़ार|लाख|करोड़|करोड)?\s*([a-z -]+|[\u0900-\u097f -]+)?$/);
    if(!m)return null;
    const unit=key(m[3]||'ly');
    const aliases={ly:'ly',lys:'ly',lightyear:'ly',lightyears:'ly',lightyr:'ly',lightyrs:'ly',प्रकाशवर्ष:'ly',लाइटईयर:'ly',लाइटईयर्स:'ly',लाइटइयर:'ly',लाइटइयर्स:'ly',प्रकाशसाल:'ly',
      km:'km',kilometers:'km',kilometres:'km',kilometer:'km',kilometre:'km',किमी:'km',किलोमीटर:'km',
      mi:'mi',miles:'mi',mile:'mi',pc:'pc',parsec:'pc',parsecs:'pc',au:'au',astronomicalunit:'au',astronomicalunits:'au',
      ls:'ls',lightsecond:'ls',lightseconds:'ls',lightminute:'lmin',lightminutes:'lmin',lighthour:'lh',lighthours:'lh',lightday:'ld',lightdays:'ld'};
    if(!Object.hasOwn(aliases,unit))return null;
    const factor={hundred:100,सौ:100,हजार:1e3,हज़ार:1e3,करोड:1e7,thousand:1e3,million:1e6,billion:1e9,lakh:1e5,crore:1e7,लाख:1e5,करोड़:1e7}[m[2]]||1;
    const km=Number(m[1].replaceAll(',',''))*factor*scales[aliases[unit]];
    return Number.isFinite(km)&&km>0&&km<=1e12*LY?km:null;
  }
  // Changes per Julian century for semimajor axis, eccentricity, inclination,
  // mean longitude, longitude of perihelion and ascending node. NASA JPL,
  // https://ssd.jpl.nasa.gov/planets/approx_pos.html (Table 1, 1800–2050).
  const rates=[
    [.00000037,.00001906,-.00594749,149472.67411175,.16047689,-.12534081],
    [.00000390,-.00004107,-.00078890,58517.81538729,.00268329,-.27769418],
    [.00000562,-.00004392,-.01294668,35999.37244981,.32327364,0],
    [.00001847,.00007882,-.00813131,19140.30268499,.44441088,-.29257343],
    [-.00011607,-.00013253,-.00183714,3034.74612775,.21252668,.20469106],
    [-.00125060,-.00050991,.00193609,1222.49362201,-.41897216,-.28867794],
    [-.00196176,-.00004397,-.00242939,428.48202785,.40805281,.04240589],
    [.00026291,.00005105,.00035372,218.45945325,-.32241464,-.00508664]
  ];
  // Use a common epoch for the two bodies. Earth is represented by the
  // Earth–Moon barycentre. UTC substitutes for TDB at this display precision.
  function positions(atlas,when){
    const year=when.getUTCFullYear();
    if(!(year>=1800&&year<=2050))return null;
    const T=(when.getTime()-Date.UTC(2000,0,1,12))/(36525*86400000),r=Math.PI/180;
    const p=[[0,0,0]];
    atlas.planets.forEach((id,i)=>{
      const base=[id===3?1.00000261:atlas.bodies[id].au,...atlas.elements[i]];
      const [a,e,I,L,peri,node]=base.map((v,j)=>v+T*rates[i][j]);
      const inc=I*r,w=(peri-node)*r,n=node*r;
      const E=atlas.solve((L-peri)%360*r,e);
      const x=a*(Math.cos(E)-e),y=a*Math.sqrt(1-e*e)*Math.sin(E);
      const X=x*Math.cos(w)-y*Math.sin(w),Y=x*Math.sin(w)+y*Math.cos(w);
      p[id]=[X*Math.cos(n)-Y*Math.cos(inc)*Math.sin(n),X*Math.sin(n)+Y*Math.cos(inc)*Math.cos(n),Y*Math.sin(inc)];
    });
    return p;
  }
  function separation(p,left,right){
    if(!p?.[left]||!p?.[right])return null;
    return AU*Math.hypot(...p[left].map((v,i)=>v-p[right][i]));
  }
  function earthView(row){
    if(!row?.earthKm)return null;
    return {...row,km:row.earthKm,origin:'From Earth · estimate for '+row.date,geocentric:true};
  }
  function catalogue(atlas,stars,when=new Date()){
    const p=positions(atlas,when);
    const rows=[];
    function put(name,km,origin,route,aliases=[],id=null){
      rows.push({name,km,origin,route,id,keys:[name,...aliases].map(key)});
    }
    put('Moon',384400,'Mean distance from Earth','explore-moon',['luna','चाँद','चंद्रमा','चांद','chand','chaand'],4);
    put('Sun',AU,'From Earth at 1 AU','explore-sun',['sol','सूरज','सूर्य','suraj','sooraj'],0);
    for(const id of atlas.planets){
      const b=atlas.bodies[id];
      put(b.name,b.au*AU,'From the Sun · orbital semimajor axis','explore-'+b.name.toLowerCase(),[[null,'बुध','शुक्र','पृथ्वी',null,'मंगल','बृहस्पति','शनि','अरुण','वरुण'][id]],id);
    }
    put('Milky Way centre',26000*LY,'Approximate distance from Earth','explore-milky-way',['milky way','milky way center','galactic centre','आकाशगंगा','मिल्की वे','मिल्की वे का केंद्र','milky way core','milky way galaxy'],12);
    put('Andromeda',2500000*LY,'Approximate distance from Earth','explore-andromeda',['m31','andromeda galaxy','messier 31','एंड्रोमेडा','एंड्रोमेडा गैलेक्सी','एण्ड्रोमेडा','एंड्रोमेडा आकाशगंगा','andromeda galaxy m31'],13);
    put('Triangulum',3000000*LY,'Approximate distance from Earth','explore-triangulum',['m33','triangulum galaxy','messier 33'],14);
    put('Heart Nebula',7500*LY,'Approximate distance from Earth','explore-heart-nebula',['IC 1805','heart','हार्ट नेबुला'],49);
    put('North America Nebula',1800*LY,'From Earth · Hubble catalogue estimate','explore-north-america-nebula',['NGC 7000','Caldwell 20','नॉर्थ अमेरिका नेबुला'],50);
    put('Whirlpool Galaxy',31e6*LY,'From Earth · Hubble catalogue estimate','explore-whirlpool-galaxy',['M51','Messier 51','Whirlpool','वर्लपूल गैलेक्सी'],51);
    if(p)for(const row of rows){
      if(row.id!==3&&atlas.planets.includes(row.id)){
        row.earthKm=separation(p,3,row.id);
        row.date=when.toISOString().slice(0,10)+' UTC';
      }
    }
    for(const s of atlas.orion){
      const note=s.id===31?' · Orion OB1b group estimate':' · estimated distance';
      put(s.name,s.ly*LY,'From Earth'+note,'explore-'+s.name.toLowerCase(),
        [...s.aliases,'Orion’s Belt','Orion Belt','ओरायन बेल्ट','ओरियन बेल्ट','ओरायन की बेल्ट'],s.id);
    }
    for(const m of atlas.moons){
      if(m.id===4)continue;
      const host=atlas.bodies[m.parent].name;
      put(m.name,m.km,'From '+host+' · orbital semimajor axis','explore-'+m.name.toLowerCase(),
        [m.hindi,host+' moons',host+' '+m.name],m.id);
    }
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
    let text=objectPhrase(raw);
    text=text.replace(/^earth to /,'from earth ').replace(/^distance from earth to /,'from earth ');
    const fromEarth=/(?:^| )(?:from earth|from the earth|पृथ्वी से|धरती से|earth se)(?: |$)/.test(text);
    if(fromEarth)text=text.replace(/(?:^| )(?:from earth|from the earth|पृथ्वी से|धरती से|earth se)(?: |$)/,' ').trim();
    const sun=/(?:^| )(?:from (?:the )?sun|सूर्य से|सूरज से|sun se)(?: |$)/;
    const fromSun=sun.test(text);
    if(fromSun)text=text.replace(sun,' ').trim();
    if(fromSun&&fromEarth)return [];
    const q=key(text.replace(/^the /,''));
    if(!q||/^[+-]?[.0-9०-९]/.test(raw.trim()))return [];
    const hits=[[],[],[]];
    for(const row of rows){
      const rank=row.keys.includes(q)?0:row.keys.some(k=>k.startsWith(q))?1:
        q.length>=2&&row.keys.some(k=>k.includes(q))?2:-1;
      if(rank<0)continue;
      if(fromSun&&!row.origin.includes('Sun'))continue;
      if(fromEarth&&row.origin.includes('orbital semimajor')&&!row.origin.includes('Sun'))continue;
      const hit=fromEarth&&row.origin.includes('semimajor')?earthView(row):row;
      if(hit)hits[rank].push(hit);
    }
    return (hits[0].length?hits[0]:hits[1].concat(hits[2])).slice(0,limit);
  }
  // Only surface objects close to the requested value. Distances use the
  // named reference body on each row, not the 3D display's compressed gaps.
  function byDistance(km,rows,limit=3){
    if(!(km>0&&Number.isFinite(km)))return [];
    const matches=[];
    for(const row of rows){
      const delta=Math.abs(row.km-km)/km;
      if(delta<=.05)matches.push({row,delta});
    }
    matches.sort((a,b)=>a.delta-b.delta);
    return matches.slice(0,limit).map(m=>m.row);
  }
  function readable(km){
    if(km>=1e21)return decimal(km,6);
    if(km>=1e18)return decimal(km/1e18,4)+' quintillion';
    if(km>=1e15)return decimal(km/1e15,4)+' quadrillion';
    return decimal(km,15);
  }
  function context(km){
    const ly=km/LY;
    if(ly>=1)return decimal(ly,4)+(Math.abs(ly-1)<1e-10?' light-year':' light-years');
    if(ly>=.01)return decimal(ly,4)+' light-years';
    return lightTime(km)+' by light';
  }
  const low=Math.log(C),high=Math.log(3e6*LY);
  const toStep=km=>Math.max(0,Math.min(1000,1000*(Math.log(km)-low)/(high-low)));
  const fromStep=step=>step<=0?C:step>=1000?3e6*LY:Math.exp(low+(high-low)*step/1000);
  return {positions,separation,earthView,C,YEAR,LY,AU,PC,decimal,lightTime,parse,key,catalogue,lookup,byDistance,readable,context,toStep,fromStep};
})();
if(typeof module!=='undefined')module.exports=Distances;
