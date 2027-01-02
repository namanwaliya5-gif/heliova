// Run with Node.js. Generates a standalone document that opens over file://.
const fs=require('node:fs');
const path=require('node:path');
const base=__dirname;
const read=name=>fs.readFileSync(path.join(base,name),'utf8');
const maps={};
for(const file of fs.readdirSync(path.join(base,'maps'))){
 if(!/\.(jpg|png|webp)$/.test(file)) continue;
 const type=file.endsWith('jpg')?'jpeg':file.split('.').pop();
 maps[file]='data:image/'+type+';base64,'+fs.readFileSync(path.join(base,'maps',file)).toString('base64');
}
for(const file of fs.readdirSync(path.join(base,'observations'))){
 if(file.endsWith('.jpg'))maps['observations/'+file]='data:image/jpeg;base64,'+fs.readFileSync(path.join(base,'observations',file)).toString('base64');
}
let html=read('index.html').replace(/<link rel="stylesheet" href="style\.css\?v=\d+">/,()=>'<style>'+read('style.css')+'</style>')
 .replace(/<script src="([a-z]+\.js)\?v=\d+"><\/script>/g,(_,file)=>'<script>\n'+read(file)+'\n</script>')
 .replace('src="audio/beyond-the-stars.mp3"',()=> 'src="data:audio/mpeg;base64,'+
    fs.readFileSync(path.join(base,'audio/beyond-the-stars.mp3')).toString('base64')+'"')
 .replace('</head>',()=>'<script>window.HELIOVA_MAPS='+JSON.stringify(maps)+'</script></head>');
fs.writeFileSync(path.join(process.cwd(),'Heliova.html'),html);
console.log('Created Heliova.html');
