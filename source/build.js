const f=require('fs'),c=require('crypto'),d='node_modules/leaflet/dist/';
const P={};for(const r of f.readFileSync('photos.txt','utf8').trim().split('\n')){const [s,n,a,l]=r.split('|'),h=c.createHash('md5').update(n).digest('hex'),e=encodeURIComponent(n);
P[s]={u:`https://thumb.wikimedia.org/wikipedia/commons/thumb/${h[0]}/${h.slice(0,2)}/${e}/330px-${e}`,p:'https://commons.wikimedia.org/wiki/File:'+e,a,l}}
let css=f.readFileSync(d+'leaflet.css','utf8').replace(/url\(images\/([\w-]+\.png)\)/g,(_,n)=>'url(data:image/png;base64,'+f.readFileSync(d+'images/'+n).toString('base64')+')');
const app=f.readFileSync('app.js','utf8').replace('/*PHOTOS*/{}',()=>JSON.stringify(P)).replace('/*FICHES*/{}',()=>JSON.stringify(JSON.parse(f.readFileSync('fiches.json','utf8')))).replace('/*REGLES*/{}',()=>JSON.stringify(JSON.parse(f.readFileSync('regles.json','utf8'))));
f.writeFileSync('../index.html',f.readFileSync('src.html','utf8').replace('/*LEAFLET_CSS*/',()=>css).replace('/*LEAFLET_JS*/',()=>f.readFileSync(d+'leaflet.js','utf8').replace(/\/\/# source.*/,'')).replace('/*APP_JS*/',()=>app));
