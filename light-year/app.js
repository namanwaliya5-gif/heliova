(()=>{
 const D=Distances,rows=D.catalogue(Atlas,Neighbors);
 const $=id=>document.getElementById(id);
 const input=$('find'),range=$('range'),matches=$('matches'),feedback=$('feedback');
 const stops=[...document.querySelectorAll('#stops button')];
 const show=(id,msg)=>$(id).textContent=msg;
 function showDestinations(row){
   const related=$('related'),change=$('changeOrigin');
   const items=row.route?[]:D.byDistance(row.km,rows);
   related.hidden=!items.length;
   related.replaceChildren();
   if(items.length){
     const heading=document.createElement('p');
     heading.textContent='Within 5% of this distance';
     related.append(heading);
     for(const item of items){
       const link=document.createElement('a'),detail=document.createElement('small');
       link.href='../#'+item.route;
       link.textContent=item.name+' · '+D.context(item.km)+' ↗';
       detail.textContent=item.origin+' · Open in 3D';
       link.append(detail);
       related.append(link);
     }
   }
   change.hidden=!row.earthKm;
   change.onclick=null;
   if(row.earthKm){
     change.textContent=row.geocentric?'Show orbit size from the Sun':'Estimate distance from Earth';
     change.onclick=()=>select(row.geocentric?rows.find(r=>r.id===row.id):D.earthView(row));
   }
 }
 function render(row,updateSlider=true){
   const {km,name,origin,route}=row,ly=km/D.LY;
   const digits=route?(origin.startsWith('Approximate')?2:4):7;
   const years=D.decimal(ly,digits)+(Math.abs(ly-1)<1e-10?' light-year':' light-years');
   const label=ly<.01?D.lightTime(km)+' of light travel':years;
   show('measurement',route?name:label);
   show('origin',origin);
   show('years',route||ly<.01?years:'');
   show('km',D.readable(route?Number(km.toPrecision(digits)):km));
   show('mi',D.decimal(km/1.609344,digits));
   show('duration',D.lightTime(km));
   show('pc',D.decimal(km/D.PC,digits));
   show('au',D.decimal(km/D.AU,digits));
   $('visit').hidden=!route;
   if(route)$('visit').href='../#'+route;
   showDestinations(row);
   if(updateSlider)range.value=D.toStep(km);
   range.setAttribute('aria-valuetext',label);
   range.style.setProperty('--progress',Number(range.value)/10+'%');
   for(const el of stops)el.setAttribute('aria-pressed',String(el.textContent===name||!route&&D.parse(el.textContent)===km));
   document.body.dataset.field=ly>=1e5?'outer':ly>=100?'galaxy':ly<.001?'solar':'stars';
   if(km<D.C||ly>3e6)feedback.textContent='Beyond the slider range. The numbers below reflect your entry.';
 }
 function clear(){matches.replaceChildren();matches.hidden=true;feedback.textContent=''}
 function select(row){
   input.value=row.name+(row.geocentric?' from Earth':'');clear();render(row);
 }
 function lookup(){
   clear();
   const q=input.value.trim();
   const hits=D.lookup(q||'1 ly',rows);
   if(!hits.length){feedback.textContent='No match. Try Sirius, 10 ly or 1 AU. The last result is still shown.';return}
   render(hits[0]);
   if(hits.length===1)return;
   matches.hidden=false;
   if(hits.some(r=>r.id>=30&&r.id<=32)){
     const link=document.createElement('a');link.href='../#explore-orions-belt';
     link.textContent='View Orion’s Belt in 3D ↗';matches.append(link);
   }
   for(const item of hits){
     const b=document.createElement('button');
     b.textContent=item.name;b.onclick=()=>select(item);matches.append(b);
   }
 }
 for(const b of stops)b.onclick=()=>{input.value=b.textContent;lookup()};
 input.oninput=lookup;
 input.onkeydown=e=>{
   if(e.key==='Enter'&&matches.firstChild)matches.firstChild.click();
   if(e.key==='Escape')clear();
 };
 $('reset').onclick=()=>{input.value='';lookup();input.focus()};
 range.oninput=()=>{
   input.value='';clear();render({km:D.fromStep(+range.value),origin:'Distance on the scale'},false);
 };
 const initial=new URLSearchParams(location.search).get('q');
 if(initial)input.value=initial.slice(0,100);
 document.querySelector('.scale').hidden=false;lookup();
})();
