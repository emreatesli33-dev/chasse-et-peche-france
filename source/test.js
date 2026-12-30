const {chromium}=require('playwright'),A=require('assert'),O='/tmp/';
const F=[['Sus scrofa Linnaeus, 1758',32],['Capreolus capreolus (Linnaeus, 1758)',5],['Alectoris rufa (Linnaeus, 1758)',555],['Columba palumbus Linnaeus, 1758',798],['Lepus europaeus Pallas, 1778',66],['Phasianus colchicus Linnaeus',4],['Sander lucioperca (Linnaeus, 1758)',17],['Silurus glanis Linnaeus, 1758',12],['Salmo trutta fario Linnaeus, 1758',2],['Lutra lutra (Linnaeus, 1758)',7]].map(([name,count])=>({name,count}));
const MET=()=>{const t0=Math.floor(Date.now()/36e5)*36e5,ts=[];for(let i=0;i<60;i++)ts.push(E(t0+i*36e5,1));for(let i=0;i<24;i++)ts.push(E(t0+(60+i*6)*36e5,6));return {properties:{timeseries:ts}}};
const E=(t,k)=>({time:new Date(t).toISOString(),data:{instant:{details:{air_temperature:11.6,wind_speed:12,wind_from_direction:314}},['next_'+k+'_hours']:{summary:{symbol_code:'lightrain'},details:{precipitation_amount:.5}}}});
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
for(const [s,n] of [[192,'192'],[512,'512']]){const q=await b.newPage({viewport:{width:s,height:s}});await q.goto('file://'+process.cwd()+'/icon.html');await q.evaluate(s=>{const v=document.querySelector('svg');v.setAttribute('width',s);v.setAttribute('height',s)},s);await q.screenshot({path:'../icone-'+n+'.png'});await q.close()}
const c=await b.newContext({viewport:{width:390,height:780},hasTouch:true,isMobile:true}),p=await c.newPage();let DEP=['11','Aude'],sea=false,nowx=false,down=false,errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/^https?:/,r=>{const u=new URL(r.request().url()),j=o=>r.fulfill({json:o,headers:{'access-control-allow-origin':'*'}});
if(u.host==='api.gbif.org'){if(down)return r.abort();if(u.pathname.includes('/dataset/'))return j({title:'Jeu test',doi:'10.1/x'});A.equal(u.searchParams.get('license'),'CC_BY_4_0');const f=u.searchParams.get('facet');return j({facets:[{counts:f==='year'?[{name:'2019',count:9},{name:'2021',count:2}]:f==='datasetKey'?[{name:'k',count:1}]:F}]})}
if(u.host==='geo.api.gouv.fr')return j(u.searchParams.has('nom')?[{nom:'Moussan',centre:{coordinates:[2.9583,43.2303]},departement:{nom:DEP[1],code:DEP[0]}}]:sea?[]:[{nom:'Moussan',departement:{nom:DEP[1],code:DEP[0]}}]);
if(u.host==='api.met.no'){if(nowx)return r.abort();A(/^-?\d+\.\d{1,4}$/.test(u.searchParams.get('lat')));return j(MET())}
return r.abort()});
const Y=()=>p.evaluate(()=>document.getElementById('sheet').getBoundingClientRect().top);
await p.goto('file://'+process.cwd()+'/../index.html');await p.waitForTimeout(500);await p.screenshot({path:O+'a.png'});
await p.fill('#q','mouss');await p.click('#hits button');await p.waitForSelector('.card');await p.waitForTimeout(900);await p.screenshot({path:O+'b.png'});
let t=await p.innerText('#out');A(t.includes('Sanglier')&&!t.includes('Sandre')&&!/loutre/i.test(t));A.match(await p.innerText('#sub'),/^6 gibiers/);
const half=await Y();
const drag=async dy=>{const g=await p.locator('#place').boundingBox();await p.mouse.move(100,g.y+10);await p.mouse.down();for(let i=1;i<=10;i++){await p.mouse.move(100,g.y+10+dy*i/10);await p.waitForTimeout(12)}await p.mouse.up();await p.waitForTimeout(600)};
await drag(-300);A(await Y()<half-150,'monte');await p.screenshot({path:O+'c.png'});
await p.evaluate(()=>{const l=document.getElementById('list');l.scrollTop=1e6});A(await p.locator('#info').isVisible());
await drag(600);A(await Y()>half+100,'descend');
await p.click('[data-m=fish]');await p.waitForTimeout(600);t=await p.innerText('#out');A(t.includes('Silure')&&!t.includes('Sanglier'));A(Math.abs(await Y()-half)<3,'revient au milieu');
await p.click('[data-m=hunt]');await p.click('.card:has-text("Sanglier")');await p.waitForSelector('text=Vu ici en 2021');A(/Le reconnaître[\s\S]*Ses traces/.test(await p.innerText('#body')));for(const [n,f] of Object.entries(JSON.parse(require('fs').readFileSync('fiches.json'))))A(f[1].length&&require('fs').readFileSync('app.js','utf8').includes("'"+n+"'"),n);await p.waitForTimeout(500);await p.screenshot({path:O+'d.png'});
await p.goBack();A(!(await p.locator('#dlg').evaluate(d=>d.open)),'retour ferme');
await p.locator('#info').click();await p.click('text=Qui a fourni');await p.waitForSelector('text=Jeu test');await p.click('#back');await p.waitForTimeout(200);A(!(await p.locator('#dlg').evaluate(d=>d.open)));
A(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
// dates et règles
const R=JSON.parse(require('fs').readFileSync('regles.json')),iso=/^20\d\d-\d\d-\d\d$/,src=x=>{A(x.sources.length&&x.sources.every(([t,u])=>t&&u.startsWith('https://')));A.match(x.verifie,iso)};
const body=await p.evaluate(()=>document.documentElement.innerHTML);A(!/Cerf (&amp;|&|et) Truite/.test(body));A.equal(await p.title(),'Chasse & Pêche près de chez toi');
const names=require('fs').readFileSync('app.js','utf8');for(const D of [R.chasse.national,...Object.values(R.chasse.dep),...Object.values(R.peche.dep)])for(const l of D.lignes)for(const n of (l.e||l[0]).split(', '))A(n==='*'||names.includes("'"+n+"'")||names.includes('"'+n+'"'),'nom inconnu : '+n);
for(const D of [R.chasse.national,...Object.values(R.chasse.dep)]){src(D);for(const [e,a,b] of D.lignes){A(e);A(!a||iso.test(a)&&a<=b,e+a+b);A.match(b,iso);A(b<=R.chasse.fin)}}
for(const D of Object.values(R.peche.dep)){src(D);for(const l of D.lignes)for(const c of [l.c1,l.c2])if(Array.isArray(c))for(const [a,b] of c)A(iso.test(a)&&iso.test(b)&&a<b&&a.startsWith(D.annee))}
const page=async(m,n)=>{await p.click('[data-m='+m+']');await p.click('#out .go:has-text("'+n+'")');await p.waitForTimeout(400);const t=await p.innerText('#body');await p.screenshot({path:O+m+DEP[0]+'.png'});await p.click('#back');await p.waitForTimeout(200);return t};
await p.click('#bar');await p.waitForTimeout(500);
t=await page('hunt','Dates de chasse');A(/Aude, saison 2026-2027/.test(t)&&/Source officielle/.test(t)&&/Vérifié le/.test(t)&&/Sanglier/.test(t)&&!/undefined|Invalid|NaN/.test(t));
t=await page('fish','Règles de pêche');A(/Brochet/.test(t)&&/1re catégorie/.test(t)&&!/undefined|Invalid|NaN/.test(t));
DEP=['99','Nulle-Part'];await p.reload();await p.waitForSelector('.card');await p.click('#bar');await p.waitForTimeout(500);
t=await page('hunt','Dates de chasse');A(/pas encore vérifié/.test(t)&&/Bécasse/.test(t)&&!/Sanglier/.test(t));t=await page('fish','Règles de pêche');A(/règles nationales/.test(t));
DEP=['971','Guadeloupe'];await p.reload();await p.waitForSelector('.card');await p.click('#bar');await p.waitForTimeout(500);for(const [m,n] of [['hunt','Dates de chasse'],['fish','Règles de pêche']]){t=await page(m,n);A(/outre-mer/.test(t)&&!/20 février|1re catégorie/.test(t))}
// date avancée : les vieilles dates ne doivent plus s'afficher
{const c2=await b.newContext({viewport:{width:390,height:780}}),q=await c2.newPage();await q.clock.setFixedTime(new Date('2027-08-01T10:00:00Z'));DEP=['11','Aude'];await q.route(/^https?:/,r=>{const u=new URL(r.request().url());return u.host==='api.gbif.org'?r.fulfill({json:{facets:[{counts:F}]},headers:{'access-control-allow-origin':'*'}}):u.host==='geo.api.gouv.fr'?r.fulfill({json:[{nom:'Moussan',departement:{nom:'Aude',code:'11'}}],headers:{'access-control-allow-origin':'*'}}):r.abort()});
await q.goto('file://'+process.cwd()+'/../index.html');await q.waitForTimeout(400);await q.mouse.click(120,200);await q.waitForSelector('.card');await q.click('#bar');await q.waitForTimeout(500);await q.click('#out .go:has-text("Dates de chasse")');const z=await q.innerText('#body');A(/ne sont plus à jour/.test(z)&&/dépassées/.test(z)&&!/Période ouverte|Ouvert en ce/.test(z));await c2.close()}
await p.click('[data-m=hunt]');await p.reload();await p.waitForSelector('.card');
// carte
const L1=()=>p.evaluate(()=>[...document.querySelectorAll('#map img')].map(i=>decodeURIComponent(i.src)).join());
await p.click('#view');await p.waitForTimeout(400);await p.screenshot({path:O+'e.png'});await p.click('.opt:has-text("Limites")');await p.waitForTimeout(600);A((await L1()).includes('PARCELLAIRE_EXPRESS&STYLE=PCI vecteur'));A.match(await p.innerText('#tip'),/droit de chasse/);await p.screenshot({path:O+'f.png'});
await p.click('#view');await p.click('.opt:has-text("Forêts")');await p.waitForTimeout(500);A((await L1()).includes('FORETS PUBLIQUES ONF'));await p.click('#tip button');A(!(await p.locator('#tip').isVisible()));A(!(await L1()).includes('PARCELLAIRE'));
await p.click('#view');await p.click('.opt:has-text("Photo")');await p.waitForTimeout(400);A((await L1()).includes('ORTHOPHOTOS')&&!(await L1()).includes('PLANIGN'));await p.click('#view');await p.click('.opt:has-text("Plan")');await p.waitForTimeout(300);
// météo
await p.click('#bar');await p.waitForTimeout(500);A.match(await p.innerText('#wx'),/12 °C, petite pluie[\s\S]*Vent fort, 45 km\/h, vient du nord-ouest/);await p.click('#wx');await p.waitForTimeout(500);t=await p.innerText('#body');for(const x of ['Lever du soleil',"Aujourd'hui",'Demain','Les jours suivants','MET Norway'])A(t.includes(x),x);await p.screenshot({path:O+'g.png'});
{const g=await p.evaluate(()=>[...sun('2026-12-21',48.8566,2.3522),...sun('2026-06-21',48.8566,2.3522)].map(Number));['2026-12-21T07:41Z','2026-12-21T15:56Z','2026-06-21T03:47Z','2026-06-21T19:58Z'].forEach((x,i)=>A(Math.abs(g[i]-Date.parse(x))<12e4,'soleil '+i))}
await p.click('#back');await p.waitForTimeout(200);
// mes coins
await p.click('#out >> text=Mes coins');await p.fill('#nm','Mon étang');await p.click("text=Garder l'endroit");A.match(await p.innerText('#body'),/enregistré/);await p.waitForTimeout(400);await p.screenshot({path:O+'h.png'});await p.click('#back');A.equal(await p.locator('.coin').count(),1);
await p.reload();await p.waitForSelector('.card');await p.click('#bar');await p.waitForTimeout(500);await p.click('#out >> text=Mes coins');await p.click('.two .go:has-text("Mon étang")');await p.waitForSelector('.card');await p.waitForTimeout(500);await p.click('#out >> text=Mes coins');await p.click('text=Effacer');await p.click('text=Vraiment');A.match(await p.innerText('#body'),/Aucun endroit/);await p.click('#back');A.equal(await p.locator('.coin').count(),0);
nowx=true;await p.reload();await p.waitForSelector('text=Météo indisponible');nowx=false;await p.click('#wx');await p.waitForSelector('text=12 °C');
await p.click('#bar');await p.waitForTimeout(500);if(await Y()<half-50){await p.click('#bar');await p.waitForTimeout(500)}
sea=true;await p.touchscreen.tap(120,200);await p.waitForSelector('text=En mer');
down=true;await p.touchscreen.tap(150,220);await p.waitForSelector('text=Pas de réponse');down=false;sea=false;await p.click('text=Réessayer');await p.waitForSelector('text=Sanglier');
// hors ligne : vrai serveur local, réseau coupé ensuite
{const h=require('http').createServer((q,r)=>{const f='..'+(q.url.split('?')[0]==='/'?'/index.html':q.url.split('?')[0]);try{const b=require('fs').readFileSync(f);r.setHeader('content-type',f.endsWith('js')?'text/javascript':f.endsWith('json')?'application/json':f.endsWith('png')?'image/png':'text/html');r.end(b)}catch{r.statusCode=404;r.end()}});
await new Promise(f=>h.listen(0,f));const c3=await b.newContext({viewport:{width:390,height:780}}),px=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==','base64');
await c3.route(u=>u.hostname!=='localhost',r=>{const u=new URL(r.request().url()),H={'access-control-allow-origin':'*'};if(u.host==='api.gbif.org')return r.fulfill({json:{facets:[{counts:F}]},headers:H});if(u.host==='geo.api.gouv.fr')return r.fulfill({json:[{nom:'Moussan',departement:{nom:'Aude',code:'11'}}],headers:H});if(u.host==='api.met.no')return r.fulfill({json:MET(),headers:H});if(u.host==='data.geopf.fr')return r.fulfill({body:px,contentType:'image/png',headers:H});return r.abort()});
const q=await c3.newPage(),U='http://localhost:'+h.address().port+'/';await q.goto(U);await q.evaluate(()=>navigator.serviceWorker.ready);await q.waitForFunction(()=>navigator.serviceWorker.controller);await q.waitForTimeout(300);
await q.mouse.click(120,200);await q.waitForSelector('.card');await q.waitForSelector('text=12 °C');await q.waitForTimeout(1500);
await c3.unroute(()=>true).catch(()=>{});await c3.unrouteAll();await c3.setOffline(true);await new Promise(f=>{h.close(f);h.closeAllConnections()});
await q.goto(U+'?v=9');await q.waitForSelector('.card');await q.waitForSelector('text=Pas de réseau');await q.waitForSelector('text=12 °C');A.match(await q.innerText('#place'),/Moussan/);
A(await q.evaluate(async()=>(await (await caches.open('images-1')).keys()).length>0),'tuiles gardées');await c3.close()}
// se localiser : accordé, refusé, GPS précis en échec puis position approchée
{const go=async(perm,init)=>{const c4=await b.newContext({viewport:{width:360,height:740},geolocation:{latitude:43.2303,longitude:2.9583},permissions:perm}),q=await c4.newPage();if(init)await q.addInitScript(init);
await q.route(/^https?:/,r=>{const u=new URL(r.request().url()),H={'access-control-allow-origin':'*'};return u.host==='api.gbif.org'?r.fulfill({json:{facets:[{counts:F}]},headers:H}):u.host==='geo.api.gouv.fr'?r.fulfill({json:[{nom:'Moussan',departement:{nom:'Aude',code:'11'}}],headers:H}):r.abort()});
await q.goto('file://'+process.cwd()+'/../index.html');await q.waitForTimeout(400);A.equal((await q.innerText('#loc')).trim(),'Se localiser');A(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));return [c4,q]};
let [x,q]=await go(['geolocation']);await q.screenshot({path:O+'l0.png'});await q.click('#loc');await q.waitForSelector('.card');A.match(await q.innerText('#place'),/Moussan/);const at=await q.evaluate(()=>JSON.parse(localStorage.getItem('cp-last')));A(Math.abs((at.lat??at[0])-43.2303)<.001);await q.waitForTimeout(900);await q.screenshot({path:O+'l1.png'});await x.close();
[x,q]=await go([],()=>{navigator.geolocation.getCurrentPosition=(a,n)=>n({code:1})});await q.click('#loc');await q.waitForSelector('text=Position bloquée');await q.waitForTimeout(500);await q.screenshot({path:O+'l2.png'});await q.click('#back');A.equal((await q.innerText('#loc')).trim(),'Se localiser');await x.close();
[x,q]=await go([],()=>{navigator.geolocation.getCurrentPosition=(a,n,o)=>o.enableHighAccuracy?n({code:3}):a({coords:{latitude:43.23,longitude:2.95}})});await q.click('#me');await q.waitForSelector('.card');await x.close();
[x,q]=await go([],()=>{navigator.geolocation.getCurrentPosition=(a,n)=>n({code:2})});await q.click('#loc');await q.waitForSelector('text=Position introuvable');await x.close()}
A.match(await p.innerText('.day'),/Heures légales/);A(await p.locator('.bdg').count()>0);A.deepEqual(errs,[]);console.log('OK');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
