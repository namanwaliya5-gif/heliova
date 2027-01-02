/* Heliova · Mean physical quantities and J2000 orbital elements.
   Distances in AU, inclinations/longitudes in degrees, periods in Earth days. */
const Atlas = (() => {
  const tau = 2*Math.PI, rad = Math.PI/180;
  const bodies = [
    ['Sun','Yellow dwarf','sun',695700,0,0,'Light leaving the Sun takes about eight minutes to reach Earth. The bright surface you see is the photosphere.'],
    ['Mercury','Rocky planet','mercury',2439.4,87.969,.38709927,'Mercury turns three times on its axis for every two trips around the Sun. A solar day lasts two Mercury years.'],
    ['Venus','Rocky planet','venus_surface',6051.8,224.701,.72333566,'Venus turns backwards, taking longer to spin once than to orbit the Sun. The pale clouds hide a rocky surface mapped by radar.'],
    ['Earth','Rocky planet','earth_daymap',6371,365.256,1,'Oceans cover about 71% of Earth’s surface. Along the night side, clusters of city lights trace coastlines and river valleys.'],
    ['Moon','Natural satellite','moon',1737.4,27.322,0,'The Moon spins once per orbit around Earth. That keeps nearly the same hemisphere facing us. The dark plains are ancient lava flows.'],
    ['Mars','Rocky planet','mars',3389.5,686.98,1.52371034,'Iron oxides give Mars its rusty color. Look for the dark scar of Valles Marineris stretching across the equator.'],
    ['Jupiter','Gas giant','jupiter',69911,4332.59,5.202887,'Jupiter spins in under ten hours. Opposing jet streams draw its clouds into bands, with the Great Red Spot swirling between them.'],
    ['Saturn','Gas giant','saturn',58232,10759.22,9.53667594,'Zoom in to fly into the rings. Ice and rock fragments drift past one another. Their sizes are exaggerated so you can follow individual pieces.'],
    ['Uranus','Ice giant','uranus',25362,30688.5,19.18916,'Uranus rolls around the Sun on its side. Near each pole, a summer of almost continuous sunlight lasts about 21 Earth years.'],
    ['Neptune','Ice giant','neptune',24622,60182,30.06992,'Even in faint sunlight, winds sweep across Neptune faster than the speed of sound on Earth. One orbit takes nearly 165 years.']
  ].map(([name,type,map,radius,period,au,story],id)=>({id,name,type,map:map+'.jpg',radius,period,au,story}));
  const planets=[1,2,3,5,6,7,8,9];
  // eccentricity, inclination, mean longitude, longitude of perihelion, ascending node.
  const elements=[
    [.20563593,7.00498,252.25032,77.4578,48.33077],
    [.00677672,3.39468,181.97910,131.60247,76.67984],
    [.01671123,-.000015,100.46457,102.93768,0],
    [.09339410,1.84969,-4.55343,-23.94363,49.55954],
    [.04838624,1.30440,34.39644,14.72848,100.47391],
    [.05386179,2.48599,49.95424,92.59888,113.66242],
    [.04725744,.77264,313.23810,170.95428,74.01693],
    [.00859048,1.77004,-55.12003,44.96476,131.78423]
  ];
  function solve(M,e){
    let E=M;
    for(let k=0;k<6;k++) E-=(E-e*Math.sin(E)-M)/(1-e*Math.cos(E));
    return E;
  }
  function orbit(i,days,angle,physical=false){
    const [e,I,L,p,n]=elements[i],inc=I*rad,node=n*rad,w=(p-n)*rad;
    const E=angle??solve((L-p)*rad+tau*((days/bodies[planets[i]].period)%1),e);
    const r=physical?bodies[planets[i]].au/bodies[9].au:[.165,.249,.333,.422,.579,.721,.857,1][i];
    const x=r*(Math.cos(E)-e),y=r*Math.sqrt(1-e*e)*Math.sin(E);
    const a=x*Math.cos(w)-y*Math.sin(w),b=x*Math.sin(w)+y*Math.cos(w);
    return [a*Math.cos(node)-b*Math.cos(inc)*Math.sin(node),
      a*Math.sin(node)+b*Math.cos(inc)*Math.cos(node),b*Math.sin(inc)];
  }
  function random(seed) {
    return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  }
  function project([x,y,z],turn,tilt) {
    const s=Math.sin(turn),c=Math.cos(turn),v=x*s+y*c;
    return [x*c-y*s,v*Math.sin(tilt)-z*Math.cos(tilt),v*Math.cos(tilt)+z*Math.sin(tilt)];
  }
  // J2000 right ascension and declination in degrees. Distances are rounded
  // estimates. The middle star uses the 2025 Orion OB1b group estimate.
  const orion=[
    {id:30,name:'Alnitak',ra:85.1896,dec:-1.9426,ly:1260,aliases:['ζ Ori','Zeta Orionis','अलनिताक','अलनिटक','अलनेटिक'],kind:'Triple system'},
    {id:31,name:'Alnilam',ra:84.0533,dec:-1.2019,ly:1250,aliases:['ε Ori','Epsilon Orionis','अलनिलम','अलनीलम','अलैनेम','अलनिलाम'],kind:'Blue supergiant'},
    {id:32,name:'Mintaka',ra:83.0017,dec:-.2992,ly:1200,aliases:['δ Ori','Delta Orionis','मिंटाका','मिन्टाका','मिनटैका','मिन्टैका'],kind:'Multiple system'}
  ];
  // Selected satellites. Periods in Earth days, orbital semimajor axes in km
  // (JPL planetary satellite tables). The last columns are for display only.
  const moons=[
    [4,3,'Moon',27.322,384400,6.7,.2725,'चंद्रमा'],
    [16,6,'Io',1.76914,421800,5.4,.16,'आयो'],
    [17,6,'Europa',3.55118,671100,7.4,.14,'यूरोपा'],
    [18,6,'Ganymede',7.155,1070400,10,.23,'गैनिमीड'],
    [19,6,'Callisto',16.69,1882700,13.5,.21,'कैलिस्टो'],
    [33,5,'Phobos',.3187,9375,1.66,.088,'फोबोस'],
    [34,5,'Deimos',1.2625,23457,2.98,.066,'डीमोस'],
    [35,7,'Mimas',.9424,186000,6.12,.14,'माइमस'],
    [36,7,'Enceladus',1.37,238400,7.56,.17,'एन्सेलाडस'],
    [37,7,'Tethys',1.888,295000,9.1,.21,'टेथिस'],
    [38,7,'Dione',2.737,377700,10.8,.22,'डायोनी'],
    [39,7,'Rhea',4.518,527200,12.7,.25,'रिया'],
    [40,7,'Titan',15.945,1221900,15.1,.46,'टाइटन'],
    [41,7,'Iapetus',79.33,3561700,18.1,.25,'आइएपिटस'],
    [42,8,'Miranda',1.4135,129846,3.6,.13,'मिरांडा'],
    [43,8,'Ariel',2.5204,190929,5.1,.21,'एरियल'],
    [44,8,'Umbriel',4.1442,265986,6.8,.21,'अम्ब्रियल'],
    [45,8,'Titania',8.7059,436298,8.9,.26,'टाइटेनिया'],
    [46,8,'Oberon',13.463,583511,11.5,.25,'ओबेरॉन'],
    [47,9,'Proteus',1.1229,117700,3.54,.14,'प्रोटियस'],
    [48,9,'Triton',5.8792,354800,7.35,.34,'ट्राइटन']
  ].map(([id,parent,name,period,km,orbit,size,hindi])=>({id,parent,name,period,km,orbit,size,hindi}));
  const tilt=[0,.0006,-.046,.409,.117,.44,-.054,.466,1.706,.494];
  return {orion,moons,tilt,bodies,planets,orbit,solve,elements,random,project,tau};
})();
if(typeof module!=='undefined') module.exports=Atlas;
