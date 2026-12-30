const f=require('fs'),c=require('crypto'),d='node_modules/leaflet/dist/';
const P={};for(const r of f.readFileSync('photos.txt','utf8').trim().split('\n')){const [s,n,a,l]=r.split('|'),h=c.createHash('md5').update(n).digest('hex'),e=encodeURIComponent(n);
P[s]={u:`https://thumb.wikimedia.org/wikipedia/commons/thumb/${h[0]}/${h.slice(0,2)}/${e}/330px-${e}`,p:'https://commons.wikimedia.org/wiki/File:'+e,a,l}}
let css=f.readFileSync(d+'leaflet.css','utf8').replace(/url\(images\/([\w-]+\.png)\)/g,(_,n)=>'url(data:image/png;base64,'+f.readFileSync(d+'images/'+n).toString('base64')+')');
const app=f.readFileSync('app.js','utf8').replace('/*PHOTOS*/{}',()=>JSON.stringify(P));
f.writeFileSync('../index.html',f.readFileSync('src.html','utf8').replace('/*LEAFLET_CSS*/',()=>css).replace('/*LEAFLET_JS*/',()=>f.readFileSync(d+'leaflet.js','utf8').replace(/\/\/# source.*/,'')).replace('/*APP_JS*/',()=>app));
f.writeFileSync('photos.html','<!DOCTYPE html><meta charset=utf-8><title>Planche photos</title><style>body{font:12px sans-serif;margin:4px;display:grid;grid-template-columns:repeat(10,1fr);gap:4px}img{width:100%;aspect-ratio:1;object-fit:cover;display:block}</style>'+Object.entries(P).map(([s,p])=>`<div><img src="${p.u}">${s}</div>`).join(''));
