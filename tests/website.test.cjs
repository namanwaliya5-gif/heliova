const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const N=require('../navigator');
const root=path.resolve(__dirname,'..');
const guide=path.join(root,'space-explorer');
const html=fs.readFileSync(path.join(guide,'index.html'),'utf8');
const atlas=fs.readFileSync(path.join(root,'index.html'),'utf8');
const url='https://namanwaliya5-gif.github.io/heliova/';
test('the static directory exposes every 3D destination exactly once',()=>{
  const directory=html.split('<div class="catalog">')[1].split('</details>')[0];
  const entries=[...directory.matchAll(/<a href="\.\.\/#([^"]+)">([^<]+)<\/a>/g)];
  assert.equal(entries.length,N.names.length);
  assert.deepEqual(entries.map(m=>m[1]).sort(),[...N.slugs].sort());
  for(const [,slug,name] of entries)assert.equal(name,N.names[N.slugs.indexOf(slug)]);
  for(const [,route] of html.matchAll(/href="\.\.\/#([^"]+)"/g)){
    assert.ok(N.slugs.includes(route.replace(/^fly-/,'explore-'))||['cinema','gaia','stars'].includes(route),route);
  }
});
test('project page, 3D app, structured data and sitemap agree on the public URLs',()=>{
  const guideUrl=url+'space-explorer/';
  assert.ok(atlas.includes('href="'+guideUrl+'"'));
  const schema=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1]);
  assert.equal(schema.url,guideUrl);
  assert.equal(schema.mainEntity.url,url);
  const xml=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
  for(const [page,href] of [[html,guideUrl],[atlas,url]]){
    assert.ok(page.includes('<link rel="canonical" href="'+href+'">'));
    assert.ok(page.includes('property="og:url" content="'+href+'"'));
    assert.ok(xml.includes('<loc>'+href+'</loc>'));
    assert.doesNotMatch(page,/noindex/i);
  }
});
test('the public guide uses local assets and working internal links',()=>{
  for(const [,rel] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
    if(rel.startsWith('https:'))continue;
    if(rel.startsWith('#'))assert.ok(html.includes('id="'+rel.slice(1)+'"'),rel);
    else assert.ok(fs.existsSync(path.resolve(guide,rel.split(/[?#]/)[0])),rel);
  }
});
test('both learning pages are discoverable, self-canonical and load local resources',()=>{
 const map=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
 for(const name of ['solar-system','light-year']){
   const base=path.join(root,name),uri=url+name+'/';
   const page=fs.readFileSync(path.join(base,'index.html'),'utf8');
   assert.ok(html.includes('href="../'+name+'/"'));
   assert.ok(map.includes('<loc>'+uri+'</loc>'));
   assert.ok(page.includes('<link rel="canonical" href="'+uri+'">'));
   const schema=JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1]);
   assert.equal(schema.url,uri);
   for(const [,src] of page.matchAll(/(?:src|href)="(\.\.\/[^"]+|app\.js[^"]*)"/g)){
     assert.ok(fs.existsSync(path.resolve(base,src.split(/[?#]/)[0])),src);
   }
 }
});
