const {chromium}=require('playwright'),A=require('assert');
const F=[['Sus scrofa Linnaeus, 1758',32],['Capreolus capreolus (Linnaeus, 1758)',5],['Alectoris rufa (Linnaeus, 1758)',555],['Columba palumbus Linnaeus, 1758',798],['Lepus europaeus Pallas, 1778',66],['Sander lucioperca (Linnaeus, 1758)',17],['Silurus glanis Linnaeus, 1758',12],['Anguilla anguilla (Linnaeus, 1758)',440],['Salmo trutta fario Linnaeus, 1758',2],['Lutra lutra (Linnaeus, 1758)',7]].map(([name,count])=>({name,count}));
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'}),p=await b.newPage({viewport:{width:390,height:800}});
let sea=false,down=false,errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/^https?:/,r=>{const u=new URL(r.request().url()),j=o=>r.fulfill({json:o,headers:{'access-control-allow-origin':'*'}});
if(u.host==='api.gbif.org'){if(down)return r.abort();A.equal(u.searchParams.get('license'),'CC_BY_4_0');return j({facets:[{counts:u.searchParams.get('facet')==='year'?[{name:'2019',count:9},{name:'2021',count:2}]:F}]})}
if(u.host==='geo.api.gouv.fr')return j(u.searchParams.has('nom')?[{nom:'Moussan',centre:{coordinates:[2.9497,43.2304]},departement:{nom:'Aude'}}]:sea?[]:[{nom:'Moussan',departement:{nom:'Aude'}}]);
return r.abort()});
await p.goto('file://'+process.cwd()+'/chasse-et-peche-france.html');await p.screenshot({path:'1.png'});
await p.fill('#q','mouss');await p.click('#hits button');await p.waitForSelector('.sp');await p.waitForTimeout(500);
let t=await p.innerText('#out');A(t.includes('Sanglier')&&t.includes('Truite fario')&&t.includes('Sandre')&&!t.includes('Cerf')&&!/loutre/i.test(t));
await p.click('.sp:has-text("Sanglier")');await p.waitForSelector('text=Dernier signalement en 2021');await p.screenshot({path:'2.png'});
await p.click('[data-m=fish]');t=await p.innerText('#out');A(!t.includes('Sanglier')&&t.includes('Silure'));await p.locator('#out').scrollIntoViewIfNeeded();await p.screenshot({path:'3.png'});
A(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
await p.click('[data-m=all]');sea=true;await p.click('#map',{position:{x:80,y:80}});await p.waitForSelector('text=En mer ou hors commune');A(!(await p.innerText('#out')).includes('Sanglier'));
down=true;await p.click('#map',{position:{x:90,y:90}});await p.waitForSelector('text=Les données ne répondent pas');down=false;sea=false;await p.click('text=Réessayer');await p.waitForSelector('text=Sanglier');
A.deepEqual(errs,[]);console.log('OK');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
