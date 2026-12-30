const f=require('fs'),d='node_modules/leaflet/dist/';
let css=f.readFileSync(d+'leaflet.css','utf8').replace(/url\(images\/([\w-]+\.png)\)/g,(_,n)=>'url(data:image/png;base64,'+f.readFileSync(d+'images/'+n).toString('base64')+')');
let h=f.readFileSync('src.html','utf8').replace('/*LEAFLET_CSS*/',()=>css).replace('/*LEAFLET_JS*/',()=>f.readFileSync(d+'leaflet.js','utf8').replace(/\/\/# source.*/,'')).replace('/*APP_JS*/',()=>f.readFileSync('app.js','utf8'));
f.writeFileSync('chasse-et-peche-france.html',h);console.log(h.length);
