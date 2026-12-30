const {chromium}=require('playwright'),A=require('assert'),O='/tmp/';
const F=[['Sus scrofa Linnaeus, 1758',32],['Capreolus capreolus (Linnaeus, 1758)',5],['Alectoris rufa (Linnaeus, 1758)',555],['Columba palumbus Linnaeus, 1758',798],['Lepus europaeus Pallas, 1778',66],['Phasianus colchicus Linnaeus',4],['Sander lucioperca (Linnaeus, 1758)',17],['Silurus glanis Linnaeus, 1758',12],['Salmo trutta fario Linnaeus, 1758',2],['Lutra lutra (Linnaeus, 1758)',7]].map(([name,count])=>({name,count}));
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
for(const [s,n] of [[192,'192'],[512,'512']]){const q=await b.newPage({viewport:{width:s,height:s}});await q.goto('file://'+process.cwd()+'/icon.html');await q.evaluate(s=>{const v=document.querySelector('svg');v.setAttribute('width',s);v.setAttribute('height',s)},s);await q.screenshot({path:'../icone-'+n+'.png'});await q.close()}
const c=await b.newContext({viewport:{width:390,height:780},hasTouch:true,isMobile:true}),p=await c.newPage();let sea=false,down=false,errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/^https?:/,r=>{const u=new URL(r.request().url()),j=o=>r.fulfill({json:o,headers:{'access-control-allow-origin':'*'}});
if(u.host==='api.gbif.org'){if(down)return r.abort();if(u.pathname.includes('/dataset/'))return j({title:'Jeu test',doi:'10.1/x'});A.equal(u.searchParams.get('license'),'CC_BY_4_0');const f=u.searchParams.get('facet');return j({facets:[{counts:f==='year'?[{name:'2019',count:9},{name:'2021',count:2}]:f==='datasetKey'?[{name:'k',count:1}]:F}]})}
if(u.host==='geo.api.gouv.fr')return j(u.searchParams.has('nom')?[{nom:'Moussan',centre:{coordinates:[2.9583,43.2303]},departement:{nom:'Aude'}}]:sea?[]:[{nom:'Moussan',departement:{nom:'Aude'}}]);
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
await p.click('[data-m=hunt]');await p.click('.card:has-text("Sanglier")');await p.waitForSelector('text=Vu ici en 2021');await p.waitForTimeout(500);await p.screenshot({path:O+'d.png'});
await p.goBack();A(!(await p.locator('#dlg').evaluate(d=>d.open)),'retour ferme');
await p.locator('#info').click();await p.click('text=Qui a fourni');await p.waitForSelector('text=Jeu test');await p.click('#back');await p.waitForTimeout(200);A(!(await p.locator('#dlg').evaluate(d=>d.open)));
A(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
sea=true;await p.touchscreen.tap(120,200);await p.waitForSelector('text=En mer');
down=true;await p.touchscreen.tap(150,220);await p.waitForSelector('text=Pas de réponse');down=false;sea=false;await p.click('text=Réessayer');await p.waitForSelector('text=Sanglier');
A.deepEqual(errs,[]);console.log('OK');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
