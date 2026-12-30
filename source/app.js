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
const ign=(l,f)=>L.tileLayer('https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER='+l+'&STYLE=normal&FORMAT='+f+'&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}',{maxZoom:18});
const plan=ign('GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2','image/png').addTo(map),air=ign('ORTHOIMAGERY.ORTHOPHOTOS','image/jpeg');
$('view').onclick=()=>{const p=map.hasLayer(plan);map.removeLayer(p?plan:air).addLayer(p?air:plan);$('view').textContent=p?'Vue plan':'Vue avion'};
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
  snap(1);$('list').scrollTop=0;show();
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
  if(sea&&hunt)out.append(el('p','note','Ce point est en mer ou hors de France. Appuyez sur Pêche, ou touchez la terre.'));
  if(rows.length&&dep())out.append(rules());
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
  const box=el('div','in'),h=el('h2','','Sources et photos');h.id='dt';box.append(h,el('p','','Carte : IGN. Communes : geo.api.gouv.fr. Signalements : GBIF, seulement ceux sous licence CC BY 4.0. Fond de carte affiché avec Leaflet.'));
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
snap(1);draw();
try{const l=JSON.parse(localStorage.getItem('cp-last'));if(l)pick(l)}catch{}
}
