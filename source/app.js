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
const $=i=>document.getElementById(i), GB='https://api.gbif.org/v1/occurrence/search';
const YEAR=new Date().getFullYear();
let mode='all',pt=null,found=null,commune=null,run=0;
const map=L.map('map',{zoomControl:false,minZoom:5}).setView([46.6,2.4],5);
L.control.zoom({position:'topright',zoomInTitle:'Zoomer',zoomOutTitle:'Dézoomer'}).addTo(map);
const ign=(l,f)=>L.tileLayer('https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER='+l+'&STYLE=normal&FORMAT='+f+'&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}',{maxZoom:18,attribution:'© IGN'});
const plan=ign('GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2','image/png').addTo(map);
L.control.layers({'Plan':plan,'Photo aérienne':ign('ORTHOIMAGERY.ORTHOPHOTOS','image/jpeg')},null,{position:'topright'}).addTo(map);
let ring;
const params=o=>{const p=new URLSearchParams({geoDistance:pt.lat.toFixed(4)+','+pt.lng.toFixed(4)+','+$('km').value+'km',country:'FR',license:'CC_BY_4_0',year:'2015,'+YEAR});for(const k in o)p.set(k,o[k]);return p};
const get=async u=>{const r=await fetch(u,{signal:AbortSignal.timeout(25000)});if(!r.ok)throw Error(r.status);return r.json()};
// « Sus scrofa » doit trouver « Sus scrofa Linnaeus » mais pas « Sus scrofaX »
const count=(facets,names)=>facets.reduce((n,c)=>n+(names.some(s=>c.name===s||c.name.startsWith(s+' '))?c.count:0),0);
const word=n=>n>=20?'Souvent signalé':n>=4?'Signalé plusieurs fois':'Rarement signalé';
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e};
const link=(t,h)=>{const a=el('a','',t);a.href=h;a.target='_blank';a.rel='noopener';return a};

async function pick(ll,zoom){
  pt=L.latLng(ll);const me=++run;found=null;commune=null;$('hits').replaceChildren();
  if(ring)ring.remove();
  ring=L.circle(pt,{radius:$('km').value*1000,color:'#c8430a',weight:3,fillOpacity:.1}).addTo(map);
  if(zoom)map.fitBounds(ring.getBounds());
  $('place').textContent='Recherche en cours';$('sub').textContent='Quelques secondes.';$('out').replaceChildren();$('src').replaceChildren();
  try{
    const [g,c]=await Promise.all([
      get(GB+'?'+params({phylumKey:44,limit:0,facet:'scientificName',facetLimit:1000})),
      get('https://geo.api.gouv.fr/communes?lat='+pt.lat+'&lon='+pt.lng+'&fields=nom,code,departement').catch(()=>undefined)]);
    if(me!==run)return;
    found=g.facets?.[0]?.counts||[];commune=c===undefined?undefined:c[0]||null;draw();
    $('src').append('Données : ',link('observations GBIF sous licence CC BY',"https://www.gbif.org/fr/occurrence/search?"+params({phylum_key:44}).toString().replace('geoDistance','geo_distance')),'. Carte : IGN.');
    try{localStorage.setItem('cp-last',JSON.stringify([pt.lat,pt.lng]))}catch{}
  }catch(e){
    if(me!==run)return;
    $('place').textContent='Les données ne répondent pas';$('sub').textContent='Vérifie ta connexion internet, puis réessaie.';
    const b=el('button','sp','Réessayer');b.onclick=()=>pick(pt);$('out').append(b);
  }
}
function draw(){
  if(!found)return;const sea=commune===null,out=$('out');out.replaceChildren();
  $('place').textContent=commune?commune.nom:sea?'En mer ou hors commune':'Zone choisie';
  $('sub').textContent=(commune?commune.departement.nom+', ':'')+'signalements à moins de '+$('km').value+' km'+(sea?'. Seuls les poissons sont affichés.':'');
  for(const [k,list] of [['hunt',sea?[]:HUNT],['fish',FISH]]){
    if(mode!=='all'&&mode!==k)continue;
    const rows=list.map(([g,n,s,r])=>({g,n,s,r,c:count(found,s)})).filter(x=>x.c);
    for(const g of new Set(rows.map(x=>x.g))){
      const sec=el('section','group '+k);sec.append(el('h3','',g));
      for(const x of rows.filter(x=>x.g===g).sort((a,b)=>b.c-a.c)){
        const b=el('button','sp');b.append(el('b','',x.n),el('span','',word(x.c)),el('small','',x.r||''));
        b.onclick=()=>detail(b,x);sec.append(b)}
      out.append(sec)}
    if(!rows.length&&!(sea&&k==='hunt'))out.append(el('p','box',(k==='hunt'?'Aucun gibier signalé ici. ':'Aucun poisson signalé ici. ')+'Personne n\'a peut-être rien noté : essaie 15 km ou un point voisin.'));
    if(commune&&rows.length){const y=new Date().getMonth()>=5?YEAR:YEAR-1,p=el('p','box');
      p.append(link(k==='hunt'?'Voir les dates de chasse : '+commune.departement.nom:'Voir les règles de pêche : '+commune.departement.nom,'https://www.google.com/search?q='+encodeURIComponent(k==='hunt'?'arrêté préfectoral ouverture chasse '+y+'-'+(y+1)+' '+commune.departement.nom:'fédération de pêche réglementation '+YEAR+' '+commune.departement.nom)));out.append(p)}
  }
}
async function detail(b,x){
  const s=b.querySelector('small');s.textContent='Recherche de la date…';
  try{
    const all=await Promise.all(x.s.map(n=>get(GB+'?'+params({scientificName:n,limit:0,facet:'year',facetLimit:20}))));
    const ys=all.flatMap(r=>r.facets?.[0]?.counts||[]).map(c=>+c.name);
    s.textContent=(ys.length?'Dernier signalement en '+Math.max(...ys)+'. ':'Date inconnue. ')+x.c+' au total depuis 2015.'+(x.r?' '+x.r+'.':'');
  }catch{s.textContent=x.c+' signalements depuis 2015. La date ne répond pas.'}
}
map.on('click',e=>pick(e.latlng));
$('km').onchange=()=>pt&&pick(pt,true);
$('tabs').onclick=e=>{const m=e.target.dataset.m;if(!m)return;mode=m;for(const b of $('tabs').children)b.setAttribute('aria-pressed',b.dataset.m===m);draw()};
$('me').onclick=()=>{const no=()=>{$('hits').replaceChildren(el('p','box','Position indisponible. Cherche ta commune ou touche la carte.'))};
  navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>pick([p.coords.latitude,p.coords.longitude],true),no,{timeout:10000}):no()};
let t,sn=0;
async function search(){const q=$('q').value.trim(),me=++sn;if(q.length<2)return $('hits').replaceChildren();
  try{const r=await get('https://geo.api.gouv.fr/communes?nom='+encodeURIComponent(q)+'&fields=nom,centre,departement&boost=population&limit=6');if(me!==sn)return;
    $('hits').replaceChildren(...(r.length?r.filter(c=>c.centre).map(c=>{const b=el('button','',c.nom+(c.departement?' ('+c.departement.nom+')':''));b.onclick=()=>{$('q').value=c.nom;$('q').blur();pick([c.centre.coordinates[1],c.centre.coordinates[0]],true)};return b}):[el('p','box','Aucune commune trouvée.')]))
  }catch{if(me===sn)$('hits').replaceChildren(el('p','box','La recherche ne répond pas. Touche la carte.'))}}
$('q').oninput=()=>{clearTimeout(t);t=setTimeout(search,300)};
$('f').onsubmit=e=>{e.preventDefault();clearTimeout(t);search()};
try{const l=JSON.parse(localStorage.getItem('cp-last'));if(l)pick(l,true)}catch{}
}
