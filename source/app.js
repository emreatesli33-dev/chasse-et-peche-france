{
// [groupe, nom, noms scientifiques, remarque]
const HUNT=[
['Grand gibier','Sanglier',['Sus scrofa']],['Grand gibier','Chevreuil',['Capreolus capreolus']],['Grand gibier','Cerf',['Cervus elaphus']],['Grand gibier','Daim',['Dama dama']],['Grand gibier','Chamois',['Rupicapra rupicapra']],['Grand gibier','Isard',['Rupicapra pyrenaica']],['Grand gibier','Mouflon',['Ovis gmelini','Ovis orientalis','Ovis aries musimon']],
['Petit gibier','Lièvre',['Lepus europaeus']],['Petit gibier','Lapin de garenne',['Oryctolagus cuniculus']],['Petit gibier','Perdrix rouge',['Alectoris rufa']],['Petit gibier','Perdrix grise',['Perdix perdix']],['Petit gibier','Faisan',['Phasianus colchicus']],['Petit gibier','Renard',['Vulpes vulpes']],['Petit gibier','Ragondin',['Myocastor coypus']],
['Oiseaux de passage','Pigeon ramier (palombe)',['Columba palumbus']],['Oiseaux de passage','Bécasse des bois',['Scolopax rusticola'],'Nombre de prises limité'],['Oiseaux de passage','Caille des blés',['Coturnix coturnix']],['Oiseaux de passage','Grive musicienne',['Turdus philomelos']],['Oiseaux de passage','Grive draine',['Turdus viscivorus']],['Oiseaux de passage','Grive litorne',['Turdus pilaris']],['Oiseaux de passage','Grive mauvis',['Turdus iliacus']],['Oiseaux de passage','Merle noir',['Turdus merula']],['Oiseaux de passage','Tourterelle turque',['Streptopelia decaocto']],
["Gibier d'eau",'Canard colvert',['Anas platyrhynchos']],["Gibier d'eau","Sarcelle d'hiver",['Anas crecca']],["Gibier d'eau",'Canard siffleur',['Mareca penelope','Anas penelope']],["Gibier d'eau",'Canard souchet',['Spatula clypeata','Anas clypeata']],["Gibier d'eau",'Bécassine des marais',['Gallinago gallinago']],["Gibier d'eau",'Foulque macroule',['Fulica atra']],["Gibier d'eau","Poule d'eau",['Gallinula chloropus']]];
const FISH=[
['Carnassiers','Brochet',['Esox lucius']],['Carnassiers','Sandre',['Sander lucioperca']],['Carnassiers','Perche',['Perca fluviatilis']],['Carnassiers','Silure',['Silurus glanis']],['Carnassiers','Black-bass',['Micropterus']],
['Truites et saumons','Truite fario',['Salmo trutta']],['Truites et saumons','Truite arc-en-ciel',['Oncorhynchus mykiss']],['Truites et saumons','Ombre commun',['Thymallus thymallus']],['Truites et saumons','Omble de fontaine',['Salvelinus fontinalis']],['Truites et saumons','Saumon atlantique',['Salmo salar'],'Règles très strictes'],
['Carpes et poissons blancs','Carpe',['Cyprinus carpio']],['Carpes et poissons blancs','Tanche',['Tinca tinca']],['Carpes et poissons blancs','Brème commune',['Abramis brama']],['Carpes et poissons blancs','Gardon',['Rutilus rutilus']],['Carpes et poissons blancs','Rotengle',['Scardinius erythrophthalmus']],['Carpes et poissons blancs','Chevaine',['Squalius cephalus']],['Carpes et poissons blancs','Barbeau',['Barbus barbus']],['Carpes et poissons blancs','Ablette',['Alburnus alburnus']],['Carpes et poissons blancs','Goujon',['Gobio']],['Carpes et poissons blancs','Carassin',['Carassius']],
['Autres','Anguille',['Anguilla anguilla'],'Règles très strictes'],['Autres','Poisson-chat',['Ameiurus melas'],'Ne pas remettre à l\'eau'],['Autres','Perche soleil',['Lepomis gibbosus'],'Ne pas remettre à l\'eau'],
['En mer et estuaire','Bar (loup)',['Dicentrarchus labrax']],['En mer et estuaire','Dorade royale',['Sparus aurata']],['En mer et estuaire','Sar commun',['Diplodus sargus']],['En mer et estuaire','Mulet',['Chelon','Liza','Mugil cephalus']],['En mer et estuaire','Maquereau',['Scomber scombrus']],['En mer et estuaire','Lieu jaune',['Pollachius pollachius']]];
const PHOTO=/*PHOTOS*/{};
const $=i=>document.getElementById(i), GB='https://api.gbif.org/v1/occurrence/search', YEAR=new Date().getFullYear();
let mode='hunt',pt=null,km=8,found=null,commune=null,run=0,ring,pin;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e};
const link=(t,h,c)=>{const a=el('a',c,t);a.href=h;a.target='_blank';a.rel='noopener';return a};
const get=async u=>{const r=await fetch(u,{signal:AbortSignal.timeout(25000)});if(!r.ok)throw Error(r.status);return r.json()};

// --- carte
const map=L.map('map',{zoomControl:false,minZoom:5,attributionControl:false}).setView([46.2,2.4],5);
const ign=(l,f,o={})=>L.tileLayer('https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER='+l+'&STYLE='+encodeURIComponent(o.style||'normal')+'&FORMAT='+f+'&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}',{maxZoom:18,...o});
const plan=ign('GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2','image/png').addTo(map),air=ign('ORTHOIMAGERY.ORTHOPHOTOS','image/jpeg'),
  cad=ign('CADASTRALPARCELS.PARCELLAIRE_EXPRESS','image/png',{style:'PCI vecteur',minZoom:13,zIndex:3}),wood=ign('FORETS.PUBLIQUES','image/png',{style:'FORETS PUBLIQUES ONF',maxNativeZoom:16,minZoom:6,zIndex:2,opacity:.6});
const TIP={cad:'Limites de terrain (cadastre). Elles ne disent pas qui a le droit de chasse : demandez à la mairie ou à la société de chasse.',wood:'En couleur : les forêts publiques. Il faut quand même un droit de chasse pour y chasser.'};
function tip(){const c=map.hasLayer(cad),w=map.hasLayer(wood),t=$('tip');t.hidden=!c&&!w;
  t.firstChild.textContent=(c&&w?TIP.cad+' En couleur : les forêts publiques.':c?TIP.cad:TIP.wood)+(c&&map.getZoom()<13?' Zoomez pour les voir.':'')}
map.on('zoomend',tip);$('tip').lastChild.onclick=()=>{cad.remove();wood.remove();tip()};
$('view').onclick=()=>{
  const box=el('div','in'),h=el('h2','','Choisir la carte');h.id='dt';
  const row=(t,on,act,c='opt')=>{const b=el('button',c);b.append(el('i'),el('span','',t));b.setAttribute('aria-pressed',on());b.onclick=()=>{act();history.back()};return b};
  const sw=l=>{map.hasLayer(l)?l.remove():l.addTo(map);tip()};
  box.append(h,el('h3','','Le fond'),row('Plan',()=>map.hasLayer(plan),()=>{air.remove();plan.addTo(map)}),row('Photo vue du ciel',()=>map.hasLayer(air),()=>{plan.remove();air.addTo(map)}),
    el('h3','','À ajouter dessus'),row('Limites de terrain',()=>map.hasLayer(cad),()=>{sw(cad);if(map.hasLayer(cad)&&map.getZoom()<15){snap(2);map.setView(pt||map.getCenter(),16)}},'opt sq'),row('Forêts publiques',()=>map.hasLayer(wood),()=>{sw(wood);if(map.hasLayer(wood))snap(2)},'opt sq'),
    el('p','note','Les limites viennent du cadastre. Elles ne disent pas qui a le droit de chasse.'));
  open(box)};
$('plus').onclick=()=>map.zoomIn();$('less').onclick=()=>map.zoomOut();

// --- panneau qui glisse : 0 = grand, 1 = moitié, 2 = petit
const sheet=$('sheet'),stops=()=>{const h=sheet.offsetHeight;return [0,h-Math.max(330,innerHeight*.52),h-$('grip').offsetHeight-10]};
let at=1,y=0;
const snap=n=>{at=n;y=Math.max(0,stops()[n]);sheet.style.setProperty('--y',y+'px');$('list').style.setProperty('--pad',y+'px')};
let d=null;const grip=$('grip');
grip.onpointerdown=e=>{d={y0:e.clientY,s:y,t:e.timeStamp,on:false,id:e.pointerId}};
grip.onpointermove=e=>{if(!d)return;const m=e.clientY-d.y0;if(!d.on&&Math.abs(m)<8)return;
  if(!d.on){d.on=true;grip.setPointerCapture(d.id);sheet.classList.add('drag')}
  y=Math.min(stops()[2],Math.max(0,d.s+m));sheet.style.setProperty('--y',y+'px')};
grip.onpointerup=grip.onpointercancel=e=>{if(!d)return;const g=d;d=null;if(!g.on)return;sheet.classList.remove('drag');
  const v=(e.clientY-g.y0)/(e.timeStamp-g.t||1),s=stops(),aim=y+v*220;
  snap(s.reduce((b,p,i)=>Math.abs(p-aim)<Math.abs(s[b]-aim)?i:b,0));
  // un glissé ne doit pas aussi compter comme un appui sur un bouton
  addEventListener('click',c=>{c.stopPropagation();c.preventDefault()},{capture:true,once:true});setTimeout(()=>dispatchEvent(new Event('click')),0)};
$('bar').onclick=()=>snap(at===1?0:1);
addEventListener('resize',()=>snap(at));

// --- données
const params=o=>{const p=new URLSearchParams({geoDistance:pt.lat.toFixed(4)+','+pt.lng.toFixed(4)+','+km+'km',country:'FR',license:'CC_BY_4_0',year:'2015,'+YEAR});for(const k in o)p.set(k,o[k]);return p};
// « Sus scrofa » doit trouver « Sus scrofa Linnaeus » mais pas « Sus scrofaX »
const count=(facets,names)=>facets.reduce((n,c)=>n+(names.some(s=>c.name===s||c.name.startsWith(s+' '))?c.count:0),0);
function show(){ // cadre la zone dans la partie visible, au-dessus du panneau
  const wide=innerWidth>=900;map.flyToBounds(ring.getBounds(),{duration:.7,paddingTopLeft:[wide?470:20,90],paddingBottomRight:[20,wide?20:sheet.offsetHeight-stops()[1]+16]})}
async function pick(ll,r=8){
  pt=L.latLng(ll);km=r;const me=++run;found=null;commune=null;$('hits').replaceChildren();navigator.vibrate?.(12);
  ring?.remove();pin?.remove();
  ring=L.circle(pt,{radius:km*1000,color:'#fff',weight:5,fillColor:'#f5b700',fillOpacity:.2,interactive:false}).addTo(map);
  pin=L.marker(pt,{icon:L.divIcon({className:'pin'}),interactive:false}).addTo(map);
  $('place').textContent='On regarde…';$('sub').textContent='Quelques secondes.';$('me').hidden=true;$('me').style.display='none';
  const w=el('div','grid');w.style.marginTop='14px';for(let i=0;i<4;i++)w.append(el('div','wait'));$('out').replaceChildren(w);
  snap(1);$('list').scrollTop=0;show();weather(me);$('mine').hidden=true;
  try{
    const [g,c]=await Promise.all([get(GB+'?'+params({phylumKey:44,limit:0,facet:'scientificName',facetLimit:1000})),
      get('https://geo.api.gouv.fr/communes?lat='+pt.lat+'&lon='+pt.lng+'&fields=nom,code,departement').catch(()=>undefined)]);
    if(me!==run)return;
    found=g.facets?.[0]?.counts||[];commune=c===undefined?undefined:c[0]||null;draw();
    try{localStorage.setItem('cp-last',JSON.stringify([pt.lat,pt.lng]))}catch{}
  }catch{
    if(me!==run)return;
    $('place').textContent='Pas de réponse';$('sub').textContent='Vérifiez votre connexion internet.';
    const b=el('button','go','Réessayer');b.onclick=()=>pick(pt,km);$('out').replaceChildren(b)}
}
const dep=()=>commune?.departement?.nom;
const rules=()=>{const s=new Date().getMonth()>=5?YEAR:YEAR-1,h=mode==='hunt';
  return link((h?'Dates de chasse : ':'Règles de pêche : ')+dep(),'https://www.google.com/search?q='+encodeURIComponent(h?'arrêté préfectoral ouverture chasse '+s+'-'+(s+1)+' '+dep():'fédération de pêche réglementation '+YEAR+' '+dep()),'go')};
function draw(){
  document.body.classList.toggle('fish',mode==='fish');
  for(const b of $('modes').children)b.setAttribute('aria-pressed',b.dataset.m===mode);
  if(!found)return;const out=$('out'),sea=commune===null,hunt=mode==='hunt';out.replaceChildren();
  $('place').textContent=commune?commune.nom:sea?'En mer':'Votre zone';
  const rows=(hunt?(sea?[]:HUNT):FISH).map(([g,n,s,r])=>({g,n,s,r,c:count(found,s)})).filter(x=>x.c);
  $('sub').textContent=(rows.length?rows.length+(hunt?' gibiers':' poissons')+' à moins de ':'Rien de signalé à moins de ')+km+' km';
  if(rows.length===1)$('sub').textContent='1 '+(hunt?'gibier':'poisson')+' à moins de '+km+' km';
  const w=el('button');w.id='wx';w.onclick=weatherPage;out.append(w);wxBox();
  if(sea&&hunt)out.append(el('p','note','Ce point est en mer ou hors de France. Appuyez sur Pêche, ou touchez la terre.'));
  if(rows.length&&dep())out.append(rules());
  const m=el('button','go alt','Mes coins');m.onclick=coinsPage;out.append(m);
  for(const g of new Set(rows.map(x=>x.g))){
    out.append(el('h3','',g));const box=el('div','grid');
    for(const x of rows.filter(x=>x.g===g).sort((a,b)=>b.c-a.c)){
      const b=el('button',['Perdrix grise','Sandre'].includes(x.n)?'card top':'card'),p=PHOTO[x.s[0]];
      if(p){const i=el('img');i.alt='';i.loading='lazy';i.decoding='async';i.onload=()=>i.classList.add('ok');i.onerror=()=>i.remove();i.src=p.u;b.append(i)}
      b.append(el('b','',x.n));b.onclick=()=>detail(x);box.append(b)}
    out.append(box)}
  if(rows.length<6&&km<20&&!(sea&&hunt)){const b=el('button','go','Chercher plus loin (20 km)');b.onclick=()=>pick(pt,20);out.append(b)}
}
$('modes').onclick=e=>{const m=e.target.dataset.m;if(!m)return;mode=m;$('list').scrollTop=0;draw();if(at===2)snap(1)};

// --- météo : MET Norway (CC BY 4.0, usage commercial permis). Le navigateur respecte la durée de cache du serveur.
const TZ={971:'America/Guadeloupe',972:'America/Martinique',973:'America/Cayenne',974:'Indian/Reunion',976:'Indian/Mayotte'};
const zone=()=>TZ[commune?.departement?.code]||'Europe/Paris';
const hm=d=>d?d.toLocaleTimeString('fr-FR',{timeZone:zone(),hour:'2-digit',minute:'2-digit'}).replace(':',' h '):'—';
const dayKey=d=>d.toLocaleDateString('sv-SE',{timeZone:zone()});
// lever et coucher : formule de l'almanach, soleil à 0,833° sous l'horizon
function sun(day,la,lo){const r=Math.PI/180,n=Math.round(Date.parse(day+'T12:00Z')/864e5-10957.5),j=n-lo/360,M=(357.5291+.98560028*j)%360,C=1.9148*Math.sin(M*r)+.02*Math.sin(2*M*r)+.0003*Math.sin(3*M*r),l=(M+C+282.9372)%360,
  t=j+.0053*Math.sin(M*r)-.0069*Math.sin(2*l*r),sd=Math.sin(l*r)*Math.sin(23.44*r),w=(Math.sin(-.833*r)-Math.sin(la*r)*sd)/(Math.cos(la*r)*Math.cos(Math.asin(sd)));
  if(Math.abs(w)>1)return [];const H=Math.acos(w)/r/360,ms=x=>new Date((x+10957.5)*864e5);return [ms(t-H),ms(t+H)]}
const kmh=v=>Math.round(v*3.6/5)*5,force=v=>v<1.6?'Presque pas de vent':v<5.5?'Vent léger':v<10.8?'Vent moyen':v<17.2?'Vent fort':'Vent très fort';
const SIDE=['du nord','du nord-est',"de l'est",'du sud-est','du sud','du sud-ouest',"de l'ouest",'du nord-ouest'];
const wind=o=>o.wind_speed<1.6?force(o.wind_speed):force(o.wind_speed)+', '+kmh(o.wind_speed)+' km/h, vient '+SIDE[Math.round(o.wind_from_direction/45)%8];
const sky=c=>!c?'':/thunder/.test(c)?'Orages':/snow/.test(c)?'Neige':/sleet/.test(c)?'Pluie et neige':/heavyrain/.test(c)?'Forte pluie':/lightrain/.test(c)?'Petite pluie':/rain/.test(c)?'Pluie':/fog/.test(c)?'Brouillard':/^cloudy/.test(c)?'Ciel couvert':/partly/.test(c)?'Soleil et nuages':'Beau temps';
let wx=null;
async function weather(me){wx=null;
  try{const r=await get('https://api.met.no/weatherapi/locationforecast/2.0/compact?lat='+pt.lat.toFixed(3)+'&lon='+pt.lng.toFixed(3));if(me!==run)return;wx=r.properties.timeseries.map(x=>({t:new Date(x.time),...x.data}))}
  catch{if(me!==run)return;wx=false}
  wxBox()}
const now=()=>wx.filter(x=>x.t<=Date.now()+18e5).at(-1)||wx[0];
function wxBox(){const b=$('wx');if(!b)return;b.replaceChildren();
  if(wx===null)return b.append(el('b','','Météo'),'On cherche…');
  if(!wx||!wx.length)return b.append(el('b','','Météo indisponible'),'Touchez pour réessayer.');
  const n=now(),o=n.instant.details;b.append(el('b','',Math.round(o.air_temperature)+' °C, '+sky((n.next_1_hours||n.next_6_hours)?.summary.symbol_code).toLowerCase()),wind(o)+'. Voir la météo')}
function rain(a){let s=0,end=0;for(const x of a){if(x.t<end)continue;const k=x.next_1_hours?1:6,p=x['next_'+k+'_hours'];if(p){s+=p.details.precipitation_amount;end=+x.t+k*36e5}}return s}
const wet=v=>v<.2?'Pas de pluie':v<2?'Un peu de pluie':v<10?'Pluie ('+Math.round(v)+' mm)':'Beaucoup de pluie ('+Math.round(v)+' mm)';
function weatherPage(){
  if(!wx){if(wx===false){wx=null;wxBox();weather(run)}return}
  const box=el('div','in'),h=el('h2','','Météo');h.id='dt';const n=now(),o=n.instant.details,today=dayKey(new Date()),[up,dn]=sun(today,pt.lat,pt.lng);
  const line=(t,...x)=>{const r=el('div','row');r.append(el('b','',t),...x.filter(Boolean).map(s=>el('span','',s)));return r};
  const part=a=>{const w=a.reduce((m,x)=>x.instant.details.wind_speed>m.wind_speed?x.instant.details:m,a[0].instant.details),T=a.map(x=>x.instant.details.air_temperature),lo=Math.round(Math.min(...T)),hi=Math.round(Math.max(...T));return [lo===hi?lo+' °C':'De '+lo+' à '+hi+' °C',wet(rain(a)),wind(w)]};
  const sb=el('div','sun');for(const [a,d] of [['Lever du soleil',up],['Coucher du soleil',dn]]){const p=el('p','',a);p.append(el('b','',hm(d)));sb.append(p)}
  box.append(h,el('p','',$('place').textContent),el('p','big',Math.round(o.air_temperature)+' °C, '+sky((n.next_1_hours||n.next_6_hours)?.summary.symbol_code).toLowerCase()),el('p','',wind(o)+'.'),sb);
  if(o.wind_speed>=10.8)box.append(el('p','note',"Vent fort : attention aux arbres et aux branches, et au bord de l'eau."));
  const hour=x=>+x.t.toLocaleTimeString('en-GB',{timeZone:zone(),hour:'2-digit'}).slice(0,2),days=new Map;for(const x of wx){const k=dayKey(x.t);days.has(k)||days.set(k,[]);days.get(k).push(x)}
  let i=0;for(const [k,a] of days){if(k<today||i>6)continue;const nm=new Date(k+'T12:00Z').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}),t=(k===today?"Aujourd'hui, ":i===1?'Demain, ':'')+nm;
    if(i<2){box.append(el('h3','',t[0].toUpperCase()+t.slice(1)));for(const [p,f,g] of [['Nuit',0,6],['Matin',6,12],['Après-midi',12,18],['Soir',18,24]]){const q=a.filter(x=>hour(x)>=f&&hour(x)<g);if(q.length>1||q.length&&k!==today)box.append(line(p,...part(q)))}
      if(k!==today){const [u,v]=sun(k,pt.lat,pt.lng);box.append(line('Soleil','De '+hm(u)+' à '+hm(v)))}}
    else if(a.length>2){if(i===2)box.append(el('h3','','Les jours suivants'));const [u,v]=sun(k,pt.lat,pt.lng);box.append(line(t[0].toUpperCase()+t.slice(1),...part(a),'Soleil de '+hm(u)+' à '+hm(v)))}
    i++}
  const c=el('p','small','Prévisions : ');c.append(link('MET Norway','https://api.met.no/'),', ',link('CC BY 4.0','https://creativecommons.org/licenses/by/4.0/deed.fr'),', résumées par cette appli. Heures du soleil calculées sur le téléphone. En mer ou en cas de danger, regardez ',link('Météo-France','https://meteofrance.com/'),'.');
  box.append(c);open(box)}

// --- mes coins : gardés sur ce téléphone seulement
const coins=()=>{try{const a=JSON.parse(localStorage.getItem('cp-coins'));return Array.isArray(a)?a:[]}catch{return []}};
const keep=a=>{try{localStorage.setItem('cp-coins',JSON.stringify(a));return true}catch{return false}};
let marks=L.layerGroup().addTo(map);
function showCoins(){marks.clearLayers();for(const c of coins())L.marker([c.a,c.o],{icon:L.divIcon({className:'coin'}),title:c.n,alt:c.n}).on('click',()=>pick([c.a,c.o])).addTo(marks);$('mine').hidden=!!pt||!coins().length}
function coinsPage(){
  const box=el('div','in'),h=el('h2','','Mes coins');h.id='dt';box.append(h);const said=el('p','note','');said.hidden=true;said.setAttribute('role','status');
  if(pt){const i=el('input');i.id='nm';i.maxLength=40;i.value=$('place').textContent==='Pas de réponse'?'':$('place').textContent;i.setAttribute('aria-label','Nom du coin');const b=el('button','go',"Garder l'endroit affiché");
    b.onclick=()=>{const ok=keep([...coins(),{n:i.value.trim()||'Mon coin',a:+pt.lat.toFixed(5),o:+pt.lng.toFixed(5)}]);said.hidden=false;said.textContent=ok?'C\'est enregistré.':'Impossible : ce téléphone refuse de garder les données.';if(ok){b.remove();i.remove();lab.remove();list()}};
    const lab=el('p','','Donnez-lui un nom :');box.append(lab,i,b)}
  const l=el('div');box.append(said,l,el('p','note','Vos coins restent sur ce téléphone. Personne d\'autre ne les voit. Si vous changez de téléphone ou effacez les données du navigateur, ils sont perdus.'));
  function list(){const a=coins();l.replaceChildren(el('h3','',a.length?'Mes endroits':'Aucun endroit gardé pour le moment'));
    a.forEach((c,k)=>{const r=el('div','two'),g=el('button','go',c.n),x=el('button','go del','Effacer');g.onclick=()=>{history.back();pick([c.a,c.o])};
      x.onclick=()=>{if(x.dataset.sure){keep(coins().filter((_,j)=>j!==k));list()}else{x.dataset.sure=1;x.textContent='Vraiment ?'}};r.append(g,x);l.append(r)});showCoins()}
  list();open(box)}
$('mine').onclick=coinsPage;

// --- fiche : le bouton retour du téléphone la ferme aussi
const dlg=$('dlg');
const open=(...n)=>{$('body').replaceChildren(...n);dlg.showModal();dlg.scrollTop=0;$('back').focus({preventScroll:true});history.pushState({f:1},'')};
$('back').onclick=()=>history.back();dlg.oncancel=e=>{e.preventDefault();history.back()};
addEventListener('popstate',()=>dlg.open&&dlg.close());
async function detail(x){
  const ph=el('div');ph.id='photo';const p=PHOTO[x.s[0]],box=el('div','in'),h=el('h2','',x.n);h.id='dt';
  if(p){const i=el('img');i.alt=x.n;i.onerror=()=>{i.onerror=null;i.src=p.u};i.src=p.u.replace('/330px-','/960px-');ph.append(i)}
  const when=el('p','big','On cherche la date…');
  box.append(h,when,el('p','',x.c+(x.c>1?' signalements':' signalement')+' depuis 2015, à moins de '+km+' km.'));
  if(x.r)box.append(el('p','note',x.r));
  if(dep())box.append(rules());
  box.append(el('p','note',"Voir un animal ici ne donne pas le droit de le "+(mode==='hunt'?'chasser.':'pêcher.')));
  if(p){const c=el('p','small','Photo : ');c.append(link(p.a,p.p),', '+p.l);box.append(c)}
  open(ph,box);
  try{const all=await Promise.all(x.s.map(n=>get(GB+'?'+params({scientificName:n,limit:0,facet:'year',facetLimit:20}))));
    const ys=all.flatMap(r=>r.facets?.[0]?.counts||[]).map(c=>+c.name);
    when.textContent=ys.length?'Vu ici en '+Math.max(...ys):'Date inconnue'}catch{when.textContent='Date indisponible'}
}
$('info').onclick=()=>{
  const box=el('div','in'),h=el('h2','','Sources et photos');h.id='dt';box.append(h,el('p','','Carte, photos du ciel et limites de terrain (cadastre) : IGN et DGFiP, Géoplateforme. Forêts publiques : ONF. Licence Ouverte 2.0. Météo : MET Norway, CC BY 4.0. Communes : geo.api.gouv.fr. Signalements : GBIF, seulement ceux sous licence CC BY 4.0. Fond de carte affiché avec Leaflet.'));
  if(pt){const b=el('button','go','Qui a fourni les données ici ?');b.onclick=async()=>{b.disabled=true;b.textContent='Quelques secondes…';
    try{const k=(await get(GB+'?'+params({phylumKey:44,limit:0,facet:'datasetKey',facetLimit:60}))).facets?.[0]?.counts||[];
      const n=await Promise.all(k.map(c=>get('https://api.gbif.org/v1/dataset/'+c.name).then(r=>[r.title,'https://doi.org/'+r.doi]).catch(()=>[c.name,'https://www.gbif.org/dataset/'+c.name])));
      const u=el('ul','small');u.append(...n.map(([t,l])=>{const li=el('li');li.append(link(t,l));return li}));b.replaceWith(u)
    }catch{b.disabled=false;b.textContent='Pas de réponse, réessayer'}};box.append(b)}
  box.append(el('h3','','Auteurs des photos'),el('p','small','Photos de Wikimedia Commons, recadrées à l\'affichage.'));
  const u=el('ul','small');for(const [g,n,s] of [...HUNT,...FISH]){const p=PHOTO[s[0]];if(p){const li=el('li','',n+' : ');li.append(link(p.a,p.p),', '+p.l);u.append(li)}}
  box.append(u);open(box)};

// --- position et recherche
map.on('click',e=>pick(e.latlng));
$('me').onclick=()=>{const b=$('me'),no=()=>{b.textContent='Autour de moi';$('sub').textContent='Position bloquée. Tapez le nom de votre commune en haut.'};
  b.textContent='On vous cherche…';
  navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>pick([p.coords.latitude,p.coords.longitude]),no,{timeout:12000,maximumAge:60000}):no()};
const loc=el('button','','Moi');loc.setAttribute('aria-label','Autour de moi');loc.onclick=()=>$('me').click();$('tools').prepend(loc);
let t,sn=0;
async function search(){const q=$('q').value.trim(),me=++sn;if(q.length<2)return $('hits').replaceChildren();
  try{const r=await get('https://geo.api.gouv.fr/communes?nom='+encodeURIComponent(q)+'&fields=nom,centre,departement&boost=population&limit=5');if(me!==sn)return;
    $('hits').replaceChildren(...(r.length?r.filter(c=>c.centre).map(c=>{const b=el('button','',c.nom+(c.departement?' ('+c.departement.nom+')':''));b.type='button';b.onclick=()=>{$('q').value='';$('q').blur();pick([c.centre.coordinates[1],c.centre.coordinates[0]])};return b}):[el('p','','Aucune commune trouvée.')]))
  }catch{if(me===sn)$('hits').replaceChildren(el('p','','Pas de réponse. Touchez la carte.'))}}
$('q').oninput=()=>{clearTimeout(t);t=setTimeout(search,250)};
$('top').onsubmit=e=>{e.preventDefault();clearTimeout(t);search()};
snap(1);draw();showCoins();
try{const l=JSON.parse(localStorage.getItem('cp-last'));if(l)pick(l)}catch{}
}
