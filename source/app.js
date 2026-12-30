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
// dates et règles : tout est dans regles.json, à refaire chaque année
const R=/*REGLES*/{};
// reconnaître l'animal, où, traces : [[titre, texte]…], [[source, lien]…]
const FICHE=/*FICHES*/{};
// conseils, dangers et dessins : conseils.js
const {ART,KNOT,TIPS,box:fig}=/*CONSEILS*/{};
const $=i=>document.getElementById(i), GB='https://api.gbif.org/v1/occurrence/search', YEAR=new Date().getFullYear();
let mode='hunt',pt=null,km=8,found=null,commune=null,run=0,ring,pin;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e};
const link=(t,h,c)=>{const a=el('a',c,t);a.href=h;a.target='_blank';a.rel='noopener';return a};
const get=async u=>{const r=await fetch(u,{signal:AbortSignal.timeout(25000)});if(!r.ok)throw Error(r.status);return r.json()};

// --- carte
const map=L.map('map',{zoomControl:false,minZoom:5,attributionControl:false}).setView([46.2,2.4],5);
const ign=(l,f,o={})=>L.tileLayer('https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER='+l+'&STYLE='+encodeURIComponent(o.style||'normal')+'&FORMAT='+f+'&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}',{maxZoom:18,...o});
const plan=ign('GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2','image/png',{className:'plan'}).addTo(map),air=ign('ORTHOIMAGERY.ORTHOPHOTOS','image/jpeg'),
  cad=ign('CADASTRALPARCELS.PARCELLAIRE_EXPRESS','image/png',{className:'cad',style:'PCI vecteur',minZoom:13,zIndex:3}),wood=ign('FORETS.PUBLIQUES','image/png',{style:'FORETS PUBLIQUES ONF',maxNativeZoom:16,minZoom:6,zIndex:2,opacity:.6});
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
const sheet=$('sheet'),stops=()=>{const h=sheet.offsetHeight,n=$('nav').offsetHeight;sheet.style.setProperty('--nav',n+'px');return [0,h-Math.max(400,innerHeight*.64),h-$('grip').getBoundingClientRect().height-n]};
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
  const wide=innerWidth>=900;map.flyToBounds(ring.getBounds(),{duration:.7,paddingTopLeft:[wide?470:20,152],paddingBottomRight:[20,wide?20:sheet.offsetHeight-stops()[1]+6]})}
async function pick(ll,r=8){
  pt=L.latLng(ll);pt=L.latLng(+pt.lat.toFixed(5),+pt.lng.toFixed(5));km=r;const me=++run;found=null;commune=null;$('hits').replaceChildren();navigator.vibrate?.(12);
  ring?.remove();pin?.remove();
  ring=L.circle(pt,{radius:km*1000,color:'#fff',weight:5,fillColor:'#f5b700',fillOpacity:.2,interactive:false}).addTo(map);
  pin=L.marker(pt,{icon:L.divIcon({className:'pin'}),interactive:false}).addTo(map);
  $('place').textContent='On regarde…';$('sub').textContent='Quelques secondes.';$('hello').hidden=true;
  const w=el('div','grid');w.style.marginTop='14px';for(let i=0;i<4;i++)w.append(el('div','wait'));$('out').replaceChildren(w);
  snap(1);$('list').scrollTop=0;show();weather(me);
  try{
    const [g,c]=await Promise.all([get(GB+'?'+params({phylumKey:44,limit:0,facet:'scientificName',facetLimit:1000})),
      get('https://geo.api.gouv.fr/communes?lat='+pt.lat+'&lon='+pt.lng+'&fields=nom,code,departement').catch(()=>undefined)]);
    if(me!==run)return;
    found=g.facets?.[0]?.counts||[];commune=c===undefined?undefined:c[0]||null;draw();
    try{localStorage.setItem('cp-last',JSON.stringify([pt.lat,pt.lng]));localStorage.setItem('cp-vus',JSON.stringify([{n:$('place').textContent,a:pt.lat,o:pt.lng},...seen().filter(c=>c.n!==$('place').textContent)].slice(0,6)))}catch{}
  }catch{
    if(me!==run)return;
    $('place').textContent='Pas de réponse';$('sub').textContent=navigator.onLine?'Vérifiez votre connexion internet.':"Pas de réseau, et cet endroit n'a pas été gardé.";
    const b=el('button','go','Réessayer');b.onclick=()=>pick(pt,km);$('out').replaceChildren(b)}
}
const dep=()=>commune?.departement?.nom;
const depCode=()=>commune?.departement?.code;
const rules=()=>{const b=el('button','go',(mode==='hunt'?'Dates de chasse : ':'Règles de pêche : ')+dep());b.onclick=()=>mode==='hunt'?huntPage():fishPage();return b};
// site de l'État dans le département
const pref=()=>{const n=dep(),k={'Territoire de Belfort':'territoire-belfort','La Réunion':'reunion'}[n]||n.normalize('NFD').replace(/[\u0300-\u036f'’]/g,'').replace(/ /g,'-').toLowerCase();return n==='Paris'?'https://www.service-public.gouv.fr/':'https://www.'+k+'.gouv.fr/'};
let asOf=null; // jour étudié par « Où aller samedi ? », sinon aujourd'hui
const today=()=>asOf||dayKey(new Date());
const day=(s,y)=>new Date(s+'T12:00Z').toLocaleDateString('fr-FR',{day:'numeric',month:'long',...(y?{year:'numeric'}:{}),timeZone:'UTC'}).replace(/^1 /,'1er ');
const span=(a,b)=>'Du '+day(a,a.slice(0,4)!==b.slice(0,4))+' au '+day(b,1);
// état du jour à partir des périodes [début, fin, remarque]
function state(ps,cond){const t=today(),on=ps.find(p=>(!p[0]||p[0]<=t)&&t<=p[1]),nx=ps.filter(p=>p[0]>t).sort((a,b)=>a[0]<b[0]?-1:1)[0];
  return on?[on[2]||cond?'Période ouverte, sous conditions':'Période ouverte',1]:nx?['Fermé, ouvre le '+day(nx[0],1),0]:['Fermé, dernier jour : '+day(ps.map(p=>p[1]).sort().pop(),1),0]}
const flag=([t,on])=>el('span','flag'+(on?' on':''),t);
// lignes du département d'abord, dates nationales pour les oiseaux que l'arrêté ne cite pas
function huntRows(n){const has=(l,x)=>x[0].split(', ').includes(n),c=R.chasse,D=c.dep[depCode()],own=D?D.lignes.filter(x=>has(0,x)):[],l=own.length?own:c.national.lignes.filter(x=>has(0,x)).map(x=>[x[0],x[1]||D?.general[0]||'',x[2],x[3]]);
  return {ps:l.map(x=>x.slice(1)),nat:!own.length}}
const oldHunt=()=>today()>R.chasse.fin;
const far=()=>/^97/.test(depCode()||'');
function farPage(t){const box=el('div','in'),h=el('h2','',t);h.id='dt';box.append(h,el('p','big',dep()),el('p','note',"L'outre-mer a ses propres règles. Nous ne les avons pas encore vérifiées. Regardez le site officiel."),link('Site officiel : '+dep(),pref(),'go'));open(box)}
function huntRow(n,title){if(far())return null;const {ps,nat}=huntRows(n);if(!ps.length)return null;const r=el('div','row'),t=today(),live=ps.filter(p=>p[1]>=t);r.append(el('b','',title||n));
  if(oldHunt()){r.append(el('span','','Dates de la saison '+R.chasse.saison+', dépassées.'));return r}
  const D=R.chasse.dep[depCode()];r.append(flag(state(ps,!D||D.regles.length)));
  for(const p of live){r.append(el('span','',p[0]===p[1]?'Le '+day(p[0],1):p[0]?span(p[0],p[1]):"De l'ouverture générale au "+day(p[1],1)));if(p[2])r.append(el('span','small',p[2]))}
  if(!live.length&&ps[ps.length-1][2])r.append(el('span','small',ps[ps.length-1][2]));
  return r}
function sources(box,l,v){box.append(el('h3','','Source officielle'));for(const [t,u] of l)box.append(link(t,u,'go alt'));box.append(el('p','small','Vérifié le '+day(v,1)+'. Le texte officiel compte plus que ce résumé.'))}
function huntPage(){
  if(far())return farPage('Dates de chasse');
  const c=R.chasse,D=c.dep[depCode()],box=el('div','in'),h=el('h2','','Dates de chasse');h.id='dt';box.append(h,el('p','big',dep()+', saison '+c.saison));
  if(oldHunt())box.append(el('p','note',"Attention : cette saison est finie. Ces dates ne sont plus à jour. Regardez le site officiel."));
  if(['57','67','68'].includes(depCode()))box.append(el('p','note',"Alsace et Moselle : le droit de chasse est local. Les dates nationales des oiseaux peuvent ne pas s'appliquer ici."));
  if(D){box.append(el('p','','Chasse à tir : '+span(D.general[0],D.general[1]).toLowerCase()+(D.general[2]?', '+D.general[2]:'')+'. Chaque gibier a ses propres dates.'));
    if(D.regles.length){const u=el('ul','note rule');u.append(...D.regles.map(x=>el('li','',x)));box.append(u)}}
  else{box.append(el('p','note',"Nous n'avons pas encore vérifié les dates de ce département pour le sanglier, le chevreuil, le lièvre et les autres gibiers qui ne voyagent pas. Regardez le site officiel."),link('Site officiel : '+dep(),pref(),'go'))}
  let nat=false;for(const g of new Set(HUNT.map(x=>x[0]))){const rs=HUNT.filter(x=>x[0]===g).map(x=>{const r=huntRow(x[1]);if(r&&huntRows(x[1]).nat)nat=true;return r}).filter(Boolean);if(rs.length)box.append(el('h3','',g),...rs)}
  box.append(el('p','note',"Un gibier n'est pas dans la liste ? Regardez le texte officiel. Votre société de chasse peut être plus stricte. Les réserves et certaines communes ont d'autres règles."+(nat?" Oiseaux de passage et gibier d'eau : dates nationales, sauf si l'arrêté du département est plus strict.":'')));
  sources(box,[...(D?D.sources:[]),...(nat?c.national.sources:[])],D?D.verifie:c.national.verifie);open(box)}
// --- pêche : dates nationales calculées pour chaque année, remplacées par l'arrêté du département quand il est vérifié
const nth=(y,m,w,n)=>{const d=new Date(Date.UTC(y,m-1,1,12)),k=(w-d.getUTCDay()+7)%7+1+(n-1)*7;return y+'-'+String(m).padStart(2,'0')+'-'+String(k).padStart(2,'0')}; // n-ième jour w (0 = dimanche) du mois
const last=(y,m,w)=>{const a=nth(y,m,w,5);return +a.slice(8)<=new Date(Date.UTC(y,m,0)).getUTCDate()?a:nth(y,m,w,4)};
const SEA='En mer et estuaire',BAN=['Anguille'];
function natFish(n){const y=+today().slice(0,4),c1=[],c2=[];for(const k of [y,y+1]){const a=nth(k,3,6,2),z=nth(k,9,0,3),o=nth(k,5,6,3),b=last(k,4,6),e=k+'-12-31';
    c1.push([n==='Ombre commun'?o:n==='Brochet'?b:a,z]);
    if(n==='Brochet')c2.push([k+'-01-01',last(k,1,0)],[b,e]);else if(n==='Ombre commun')c2.push([o,e]);else if(['Truite fario','Omble de fontaine'].includes(n))c2.push([a,z]);else c2.push([k+'-01-01',e])}
  return {c1,c2}}
const depFish=()=>{const D=R.peche.dep[depCode()];return D&&{...D,old:today()>D.annee+'-12-31'}};
function fishRow(n,title){
  if(far())return null;
  const f=FISH.find(x=>x[1]===n);if(!f)return null;const r=el('div','row');r.append(el('b','',title||n));
  if(f[0]===SEA){r.append(el('span','','En mer, les tailles et le nombre de poissons changent selon la zone. Regardez le site officiel.'),link('Pêche de loisir en mer : règles officielles','https://www.mer.gouv.fr/peche-de-loisir-en-mer','go alt'));return r}
  if(BAN.includes(n)){r.append(flag(['Pêche interdite',0]),el('span','',"Pêche de loisir à la ligne interdite en eau douce. Remettez-la à l'eau tout de suite."));return r}
  if(n==='Saumon atlantique'){r.append(el('span','','Règles spéciales par rivière, souvent interdit. Demandez à la fédération de pêche.'));return r}
  const D=depFish(),L=D&&(D.lignes.find(x=>x.e.split(', ').includes(n))||D.lignes.find(x=>x.e==='*')),N=natFish(n),u=L&&!D.old?L:{...N,c1n:n==='Brochet'?"Avant cette date : remettre tout brochet à l'eau.":''},t=today();
  for(const [k,lab] of [['c1','1re catégorie'],['c2','2e catégorie']]){const p=u[k];if(typeof p==='string'){r.append(el('span','',lab+' : '+p));continue}if(!p)continue;
    const live=p.filter(x=>x[1]>=t).sort((a,b)=>a[0]<b[0]?-1:1),all=live.length&&live[0][0].slice(5)==='01-01'&&live[0][1].slice(5)==='12-31';
    r.append(flag([lab+' : '+(all?'ouvert toute l\'année':live.length?live[0][0]<=t?'ouvert':'fermé, ouvre le '+day(live[0][0],1):'fermé'),live.length&&live[0][0]<=t]));
    if(!all)for(const x of live.slice(0,2))r.append(el('span','',span(x[0],x[1])));if(u[k+'n'])r.append(el('span','small',u[k+'n']))}
  if(L?.t)r.append(el('span','','Taille minimale : '+L.t+(D.old?' (règle '+D.annee+', à vérifier)':'')));
  if(L?.n)r.append(el('span','','Nombre : '+L.n+(D.old?' (règle '+D.annee+', à vérifier)':'')));
  return r}
function fishPage(){
  if(far())return farPage('Règles de pêche');
  const D=depFish(),c=R.peche.national,box=el('div','in'),h=el('h2','','Règles de pêche');h.id='dt';box.append(h,el('p','big',dep()+(D&&!D.old?', année '+D.annee:'')));
  if(!D)box.append(el('p','note',"Voici les règles nationales. Nous n'avons pas encore vérifié l'arrêté de ce département : il peut changer des dates et fixe les tailles et le nombre de poissons."),link('Site officiel : '+dep(),pref(),'go'));
  else if(D.old)box.append(el('p','note',"Attention : l'arrêté "+D.annee+" de ce département est fini. Les dates ci-dessous sont les dates nationales. Vérifiez le nouvel arrêté."));
  else if(D.annee+''===today().slice(0,4)&&today()>D.annee+'-12-01')box.append(el('p','note',"Ces règles s'arrêtent le 31 décembre "+D.annee+". Nous n'avons pas trouvé l'arrêté "+(D.annee+1)+"."));
  box.append(el('p','',"1re catégorie : surtout les rivières à truites. 2e catégorie : les autres rivières, les canaux et beaucoup d'étangs. Demandez à votre association de pêche si vous ne savez pas."));
  const u=el('ul','note rule');u.append(...[...(D?.regles||[]),...c.regles].map(x=>el('li','',x)));box.append(u);
  for(const g of new Set(FISH.map(x=>x[0])))if(g!==SEA)box.append(el('h3','',g),...FISH.filter(x=>x[0]===g).map(x=>fishRow(x[1])));
  box.append(el('h3','',SEA),fishRow('Bar (loup)','Pêche en mer'));
  box.append(el('p','note',"Des rivières ont leurs propres règles : réserves, parcours sans tuer, tailles différentes. Regardez les panneaux et le texte officiel."));
  sources(box,[...(D?D.sources:[]),...c.sources],D?D.verifie:c.verifie);open(box)}
function draw(){
  document.body.classList.toggle('fish',mode==='fish');
  for(const b of $('modes').children)b.setAttribute('aria-pressed',b.dataset.m===mode);
  if(!found)return;const out=$('out'),sea=commune===null,hunt=mode==='hunt';out.replaceChildren();
  $('place').textContent=commune?commune.nom:sea?'En mer':'Votre zone';
  const rows=(hunt?(sea?[]:HUNT):FISH).map(([g,n,s,r])=>({g,n,s,r,c:count(found,s)})).filter(x=>x.c).map(x=>({...x,o:dep()?badge(x):null}));
  const no=rows.filter(x=>x.o?.[1]).length;
  const nn=rows.length,what=(hunt?'gibier':'poisson')+(nn>1?'s':''),seenTxt=nn?nn+' '+what+' vu'+(nn>1?'s':'')+' à moins de '+km+' km':'Rien de signalé à moins de '+km+' km';
  $('sub').replaceChildren(...(nn&&rows.some(x=>x.o)?[el('b','',no?no+(no>1?' ouverts':' ouvert')+' aujourd\'hui':'Tout est fermé aujourd\'hui')]:[]),seenTxt);
  if(!navigator.onLine)out.append(el('p','note','Pas de réseau. Voici ce que le téléphone a gardé de votre dernière visite ici.'));
  const duo=el('div','duo'),w=el('button'),H=el('button','day'),[hr,left]=legal();w.id='wx';w.onclick=weatherPage;
  H.append(el('span','','Heures légales'),el('b','',hr),el('span','lf',left));H.onclick=()=>{const b=el('div','in'),h=el('h2','','Heures légales');h.id='dt';b.append(h,el('p','',$('place').textContent),dayPanel());open(b)};if(hr)duo.append(H);duo.append(w);out.append(duo);wxBox();
  if(sea&&hunt)out.append(el('p','note','Ce point est en mer ou hors de France. Appuyez sur Pêche, ou touchez la terre.'));
  const keys=()=>{if(rows.length&&dep())out.append(rules());if(!hunt){const w=el('button','go alt','Niveau des rivières');w.onclick=waterPage;out.append(w)}const t=el('button','tipc');t.id='day1';t.onclick=()=>tipPage(dayTip()[0]);out.append(t);tipBox()};let first=1;if(!rows.length)keys();
  for(const g of new Set(rows.map(x=>x.g))){
    out.append(el('h3','',g));const box=el('div','grid');let k=0;
    for(const x of rows.filter(x=>x.g===g).sort((a,b)=>(b.o?.[1]||0)-(a.o?.[1]||0)||b.c-a.c)){
      // la première photo de chaque groupe est en grand
      const big=!k++,b=el('button','card'+(big?' wide':'')+(['Perdrix grise','Sandre'].includes(x.n)?' top':'')),p=PHOTO[x.s[0]];
      if(p){const i=el('img');i.alt='';i.loading='lazy';i.decoding='async';i.onload=()=>i.classList.add('ok');i.onerror=()=>{i.onerror=()=>i.remove();i.src=p.u};i.src=big?p.u.replace('/330px-','/960px-'):p.u;b.append(i)}
      if(x.o)b.append(el('span','bdg'+(x.o[1]?' on':''),x.o[0]));const nm=el('b','',x.n);if(x.o?.[2])nm.append(el('span','nx',x.o[2]));b.append(nm);b.onclick=()=>zoomTo(b.querySelector('img.ok'),x);box.append(b)}
    out.append(box);if(first){keys();first=0}}
  if(rows.length<6&&km<20&&!(sea&&hunt)){const b=el('button','go','Chercher plus loin (20 km)');b.onclick=()=>pick(pt,20);out.append(b)}
}
$('modes').onclick=e=>{const m=e.target.dataset.m;if(!m)return;mode=m;$('list').scrollTop=0;draw();$('out').classList.remove('in2');void $('out').offsetWidth;$('out').classList.add('in2');if(at===2)snap(1)};

// étiquette courte sur la photo : ouvert ou fermé aujourd'hui
function badge(x){
  if(far())return null;const t=today();
  if(mode==='hunt'){if(oldHunt())return null;const {ps}=huntRows(x.n);if(!ps.length)return null;const D=R.chasse.dep[depCode()],[a,on]=state(ps,!D||D.regles.length);return [on?/conditions/.test(a)?'Ouvert, conditions':'Ouvert':'Fermé',on,until(ps,t)]}
  if(x.g===SEA||x.n==='Saumon atlantique')return null;if(BAN.includes(x.n))return ['Interdit',0];
  const D=depFish(),L=D&&!D.old&&(D.lignes.find(l=>l.e.split(', ').includes(x.n))||D.lignes.find(l=>l.e==='*')),u=L||natFish(x.n);
  if(typeof u.c1==='string'||typeof u.c2==='string')return null;const on=p=>!!p?.some(q=>q[0]<=t&&t<=q[1]),a=on(u.c1),b=on(u.c2);
  if(a||b)return a&&b?['Ouvert',1]:b?['Ouvert en 2e cat.',1]:['Ouvert en 1re cat.',1];
  const nx=p=>p?.map(q=>q[0]).filter(q=>q>t).sort()[0]||'9',p1=nx(u.c1),p2=nx(u.c2),m=p1<p2?p1:p2;return ['Fermé',0,m==='9'?'':'Ouvre le '+day(m)+(p1===p2?'':m===p1?' en 1re cat.':' en 2e cat.')]}
// « Jusqu'au… » si c'est ouvert (périodes qui se suivent réunies), « Ouvre le… » sinon
const next1=d=>new Date(Date.parse(d+'T12:00Z')+864e5).toISOString().slice(0,10);
function until(ps,t){let e=ps.filter(p=>(!p[0]||p[0]<=t)&&t<=p[1]).map(p=>p[1]).sort().pop();
  if(!e){const n=ps.map(p=>p[0]).filter(p=>p>t).sort()[0];return n?'Ouvre le '+day(n):''}
  for(let m;(m=ps.filter(p=>p[0]<=next1(e)&&p[1]>e).map(p=>p[1]).sort().pop());)e=m;return 'Jusqu\'au '+day(e)}
const ICON={sat:'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4',tip:'M9 18h6M10 21h4M8.500 14.500a6 6 0 1 1 7 0c-.7.600-1 1.300-1 2.500h-5c0-1.200-.3-1.900-1-2.500',eye:'M12 3v2M12 19v2M4.200 4.200l1.500 1.500M18.300 18.300l1.500 1.500M3 12h2M19 12h2M4.200 19.800l1.500-1.500M18.300 5.700l1.500-1.500M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8',yes:'M4 12.500l5 5L20 6.500',no:'M6 6l12 12M18 6L6 18',book:'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11M9 8h6',star:'M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21zM12 7.500v4M10 9.500h4'};
const icon=(i,z=30,w=2.200)=>'<svg viewBox="0 0 24 24" width="'+z+'" height="'+z+'" fill="none" stroke="currentColor" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+ICON[i]+'"/></svg>';
$('nav').append(...[['tip','Conseils',()=>tipsPage()],['star','Mes coins',()=>coinsPage()],['sat','Où aller ?',()=>satPage()],['book','Carnet',()=>bookPage()]].map(([i,t,f])=>{const b=el('button');b.innerHTML=icon(i);b.append(el('span','',t));b.onclick=f;return b}));
// la journée : course du soleil, et heures où la loi permet de chasser (1 h avant et après) ou de pêcher (30 min)
const inn=m=>m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+String(m%60).padStart(2,'0'):'');
const mn=d=>{const [h,m]=d.toLocaleTimeString('en-GB',{timeZone:zone(),hour:'2-digit',minute:'2-digit'}).split(':');return h*60+ +m};
function legal(){const n=new Date,[u,v]=sun(dayKey(n),pt.lat,pt.lng);if(!u)return [];
  const off=(mode==='hunt'?60:30)*6e4,a=new Date(+u-off),z=new Date(+v+off),A=mn(a),Z=mn(z),N=mn(n);
  return [hm(a)+' à '+hm(z),N<A?'Commence dans '+inn(A-N):N<=Z?'Encore '+inn(Z-N):'Fini pour aujourd\'hui',A,Z,N,u,v]}
function dayPanel(){
  const box=el('div','day'),n=new Date,[hr,t,A,Z,N,u,v]=legal();if(!hr)return box;
  const mid=(mn(u)+mn(v))/2,X=m=>(m/1440*340).toFixed(1),Y=m=>(52-34*Math.cos((m-mid)/720*Math.PI)).toFixed(1),path=(p,q)=>{let d='';for(let m=p;m<=q;m+=10)d+=(d?'L':'M')+X(m)+' '+Y(m);return d+'L'+X(q)+' '+Y(q)};
  const s=el('p','hrs');s.append(el('b','',hr),el('span','',t));
  const g=el('div');g.innerHTML='<svg viewBox="0 0 340 92" aria-hidden="true"><path class="nx" d="'+path(0,1440)+'"/><path class="lx" d="'+path(A,Z)+'"/><path class="hz" d="M0 '+Y(mn(u))+'H340"/><circle cx="'+X(N)+'" cy="'+Y(N)+'" r="8" class="'+(N>=mn(u)&&N<=mn(v)?'su':'mo')+'"/></svg>';
  const mo=moon(n);
  box.append(el('p','ttl',mode==='hunt'?'Heures légales de chasse':'Heures légales de pêche'),s,g.firstChild,el('p','sml','Soleil de '+hm(u)+' à '+hm(v)+'. '+mo+'. '+(mode==='hunt'?'Règle nationale : votre arrêté peut être plus strict.':'Règle nationale en rivière : des exceptions existent.')));
  return box}
// phase de la lune : âge depuis la nouvelle lune du 6 janvier 2000
const moon=d=>{const x=((d/864e5-10962.76)%29.530588+29.530588)%29.530588;return ['Nouvelle lune','Premier croissant','Premier quartier','Lune presque pleine','Pleine lune','Lune qui diminue','Dernier quartier','Dernier croissant'][Math.round(x/29.530588*8)%8]};

// --- niveau des rivières : mesures officielles (Hub'Eau, Vigicrues), l'heure et la tendance sur 24 h
async function waterPage(){
  const box=el('div','in'),h=el('h2','','Niveau d\'eau');h.id='dt';const st=el('p','','On regarde les rivières autour…');box.append(h,el('p','',$('place').textContent),st);open(box);
  const H='https://hubeau.eaufrance.fr/api/v2/hydrometrie/';
  try{const S=(await get(H+'referentiel/stations?latitude='+pt.lat.toFixed(3)+'&longitude='+pt.lng.toFixed(3)+'&distance=20&en_service=true&format=json&size=100&fields=code_station,libelle_station,libelle_cours_eau,longitude_station,latitude_station')).data
      .map(s=>({...s,m:pt.distanceTo([s.latitude_station,s.longitude_station])})).sort((a,b)=>a.m-b.m).slice(0,8);
    if(!S.length){st.textContent='Aucune mesure officielle à moins de 20 km.';return}
    const from=new Date(Math.floor(Date.now()/36e5)*36e5-864e5).toISOString().slice(0,19)+'Z';
    const O=(await Promise.all(S.map(s=>get(H+'observations_tr?code_entite='+s.code_station+'&grandeur_hydro=H&timestep=60&date_debut_obs='+from+'&size=100&fields=code_station,date_obs,resultat_obs').then(r=>r.data,()=>[])))).flat();
    const L=S.map(s=>({...s,o:O.filter(o=>o.code_station===s.code_station&&o.resultat_obs!=null).sort((a,b)=>a.date_obs<b.date_obs?-1:1)})).filter(s=>s.o.length>1).slice(0,6);
    if(!L.length){st.textContent='Les stations autour n\'ont pas envoyé de mesure depuis 24 heures.';return}
    st.remove();
    for(const s of L){const v=s.o.map(o=>o.resultat_obs/10),e=v[v.length-1],d=Math.round(e-v[0]),r=el('div','row wat'),lo=Math.min(...v),hi=Math.max(...v),am=Math.max(hi-lo,10),md=(hi+lo)/2;
      const g=el('div');g.innerHTML='<svg viewBox="0 0 120 44" aria-hidden="true"><polyline points="'+v.map((y,i)=>(4+i/(v.length-1)*112).toFixed(1)+','+(22-(y-md)/am*34).toFixed(1)).join(' ')+'"/></svg>';
      const x=el('div');x.append(el('b','',s.libelle_cours_eau||s.libelle_station),el('span','',s.libelle_station.replace(/^.*? à /,'')+', à '+Math.max(1,Math.round(s.m/1000))+' km'),el('span','trd'+(d>=3?' up':d<=-3?' dn':''),d>=3?'Ça monte : + '+d+' cm en 24 h':d<=-3?'Ça baisse : '+Math.abs(d)+' cm en 24 h':'Stable depuis 24 h'));
      const at=new Date(s.o[s.o.length-1].date_obs);x.append(el('span','small','Mesure de '+hm(at)+(dayKey(at)!==today()?', hier':'')));r.append(x,g.firstChild);box.append(r)}
    const c=el('p','small','Mesures officielles : ');c.append(link('Hub\'Eau, Vigicrues','https://hubeau.eaufrance.fr/page/api-hydrometrie'),', non validées.');
    box.append(el('p','note','Une rivière peut monter très vite, surtout sous un barrage ou après l\'orage. Avant d\'entrer dans l\'eau, regardez Vigicrues.'),link('Voir Vigicrues','https://www.vigicrues.gouv.fr/','go alt'),c)
  }catch{st.textContent='Pas de réponse. Réessayez dans un moment.'}}

// --- carnet : sorties et prises, gardées sur ce téléphone seulement
const book=()=>{try{const a=JSON.parse(localStorage.getItem('cp-carnet'));return Array.isArray(a)?a:[]}catch{return []}};
const putBook=a=>{try{localStorage.setItem('cp-carnet',JSON.stringify(a));return true}catch{return false}};
function bookPage(first){
  const hunt=mode==='hunt',box=el('div','in'),h=el('h2','','Mon carnet');h.id='dt';let n=1;
  const lab=(t,x)=>{const l=el('label','fld',t);l.append(x);return l},inp=(id,ty,at={})=>{const i=el('input','txt');i.id=id;i.type=ty;for(const k in at)i.setAttribute(k,at[k]);return i};
  const sp=el('select','txt');sp.id='bk-e';const L=hunt?HUNT:FISH,near=found?L.filter(x=>count(found,x[2])):[],opt=(p,a)=>a.forEach(x=>p.append(new Option(x[1],x[1])));
  sp.append(new Option('Rien, juste une sortie',''));if(near.length){const a=el('optgroup');a.label='Vus près d\'ici';opt(a,near);const b=el('optgroup');b.label='Les autres';opt(b,L.filter(x=>!near.includes(x)));sp.append(a,b)}else opt(sp,L);if(first)sp.value=first;
  const da=inp('bk-d','date',{max:today()});da.value=today();
  const nb=el('div','stp'),v=el('b','','1'),mi=el('button','','−'),pl=el('button','','+');mi.setAttribute('aria-label','Un de moins');pl.setAttribute('aria-label','Un de plus');mi.onclick=()=>{n=Math.max(1,n-1);v.textContent=n};pl.onclick=()=>{n++;v.textContent=n};nb.append(mi,v,pl);
  const ta=inp('bk-t','number',{inputmode:'numeric',min:1,max:300,placeholder:'cm'}),no=inp('bk-x','text',{maxlength:120,placeholder:hunt?'Poste, chien, temps…':'Appât, montage, coin…'});
  const nl=lab('Combien ?',nb),tl=lab('Taille du plus grand, en cm',ta),sv=el('button','go','Enregistrer'),said=el('p','note','');said.hidden=true;said.setAttribute('role','status');
  const sync=()=>{nl.hidden=!sp.value;tl.hidden=!sp.value||hunt};sp.onchange=sync;sync();
  sv.onclick=()=>{const e={d:da.value||today(),m:mode,e:sp.value,n:sp.value?n:0,t:!hunt&&+ta.value||0,l:pt?$('place').textContent:'',w:da.value===today()&&wx?.length?$('wx')?.querySelector('b')?.textContent||'':'',x:no.value.trim()};
    said.hidden=false;if(putBook([e,...book()])){said.textContent='C\'est noté.';n=1;v.textContent=1;ta.value=no.value='';list();said.scrollIntoView({block:'center',behavior:'smooth'})}else said.textContent='Impossible : ce téléphone refuse de garder les données.'};
  const l=el('div');box.append(h,lab('Date',da),lab(hunt?'Gibier':'Poisson',sp),nl,tl,lab('Note',no),sv,said,l);
  if(hunt)box.append(el('p','note','Ce carnet est pour vous. Il ne remplace pas le carnet officiel ni ChassAdapt, obligatoires pour la bécasse et d\'autres espèces.'));
  box.append(el('p','note','Votre carnet reste sur ce téléphone. Envoyez-le-vous de temps en temps pour ne pas le perdre.'));
  function list(){const a=book().map((x,k)=>({...x,k})).filter(x=>x.m===mode).sort((p,q)=>p.d<q.d?1:-1);l.replaceChildren(el('h3','',a.length?'Mes sorties':'Rien de noté pour le moment'));if(!a.length)return;
    const y=today().slice(0,4),Y=a.filter(x=>x.d.startsWith(y)),days=new Set(Y.map(x=>x.d)).size,tot=Y.reduce((s,x)=>s+x.n,0),big=Math.max(0,...a.map(x=>x.t)),s=el('div','sun');
    for(const [t,b] of [['Jours dehors en '+y,days],[hunt?'Prises en '+y:big?'Plus grand poisson':'Poissons en '+y,!hunt&&big?big+' cm':tot]]){const p=el('p','',t);p.append(el('b','',b+''));s.append(p)}l.append(s);
    for(const x of a){const r=el('div','row lg'),c=el('div'),b=el('button','','Effacer');c.append(el('b','',x.e?(x.n>1?x.n+' × ':'')+x.e+(x.t?', '+x.t+' cm':''):'Sortie sans prise'),el('span','',day(x.d,1)+(x.l?', '+x.l:'')));if(x.w)c.append(el('span','small',x.w));if(x.x)c.append(el('span','',x.x));
      b.onclick=()=>{if(b.dataset.sure){putBook(book().filter((_,j)=>j!==x.k));list()}else{b.dataset.sure=1;b.textContent='Vraiment ?'}};r.append(c,b);l.append(r)}
    const sh=el('button','go alt','Envoyer mon carnet');sh.onclick=async()=>{const t='Mon carnet de '+(hunt?'chasse':'pêche')+'\n'+a.map(x=>day(x.d,1)+' : '+(x.e?x.n+' '+x.e+(x.t?' ('+x.t+' cm)':''):'sortie')+(x.l?', '+x.l:'')+(x.x?', '+x.x:'')).join('\n');
      if(navigator.share)try{return await navigator.share({text:t})}catch(e){if(e.name==='AbortError')return}
      try{await navigator.clipboard.writeText(t);sh.textContent='Copié, collez-le où vous voulez'}catch{sh.textContent='Impossible ici'}};l.append(sh)}
  list();open(box)}

// --- météo : MET Norway (CC BY 4.0, usage commercial permis). Le navigateur respecte la durée de cache du serveur.
const TZ={971:'America/Guadeloupe',972:'America/Martinique',973:'America/Cayenne',974:'Indian/Reunion',976:'Indian/Mayotte'};
const zone=()=>TZ[commune?.departement?.code]||'Europe/Paris';
const hm=d=>d?d.toLocaleTimeString('fr-FR',{timeZone:zone(),hour:'2-digit',minute:'2-digit'}).replace(':',' h ').replace(/^0/,''):'—';
const dayKey=d=>d.toLocaleDateString('sv-SE',{timeZone:zone()});
// lever et coucher : formule de l'almanach, soleil à 0,833° sous l'horizon
function sun(day,la,lo){const r=Math.PI/180,n=Math.round(Date.parse(day+'T12:00Z')/864e5-10957.5),j=n-lo/360,M=(357.5291+.98560028*j)%360,C=1.9148*Math.sin(M*r)+.02*Math.sin(2*M*r)+.0003*Math.sin(3*M*r),l=(M+C+282.9372)%360,
  t=j+.0053*Math.sin(M*r)-.0069*Math.sin(2*l*r),sd=Math.sin(l*r)*Math.sin(23.44*r),w=(Math.sin(-.833*r)-Math.sin(la*r)*sd)/(Math.cos(la*r)*Math.cos(Math.asin(sd)));
  if(Math.abs(w)>1)return [];const H=Math.acos(w)/r/360,ms=x=>new Date((x+10957.5)*864e5);return [ms(t-H),ms(t+H)]}
const kmh=v=>Math.round(v*3.6/5)*5,force=v=>v<1.6?'Presque pas de vent':v<5.5?'Vent léger':v<10.8?'Vent moyen':v<17.2?'Vent fort':'Vent très fort';
const SIDE=['du nord','du nord-est',"de l'est",'du sud-est','du sud','du sud-ouest',"de l'ouest",'du nord-ouest'];
const wind=o=>o.wind_speed<1.6?force(o.wind_speed):force(o.wind_speed)+', '+kmh(o.wind_speed)+' km/h, vient '+SIDE[Math.round(o.wind_from_direction/45)%8];
const sky=c=>!c?'':/thunder/.test(c)?'Orages':/snow/.test(c)?'Neige':/sleet/.test(c)?'Pluie et neige':/heavyrain/.test(c)?'Forte pluie':/lightrain/.test(c)?'Petite pluie':/rain/.test(c)?'Pluie':/fog/.test(c)?'Brouillard':/^cloudy/.test(c)?'Ciel couvert':/partly/.test(c)?/night/.test(c)?'Quelques nuages':'Soleil et nuages':/night/.test(c)?'Ciel dégagé':'Beau temps';
let wx=null;
async function weather(me){wx=null;
  try{const r=await get('https://api.met.no/weatherapi/locationforecast/2.0/compact?lat='+pt.lat.toFixed(3)+'&lon='+pt.lng.toFixed(3));if(me!==run)return;wx=r.properties.timeseries.map(x=>({t:new Date(x.time),...x.data}));wx.at=new Date(r.properties.meta?.updated_at||wx[0].t);if(wx.length&&+wx[wx.length-1].t<Date.now()-216e5)wx=false}
  catch{if(me!==run)return;wx=false}
  wxBox()}
const now=()=>wx.filter(x=>x.t<=Date.now()+18e5).pop()||wx[0];
function wxBox(){tipBox();const b=$('wx');if(!b)return;b.replaceChildren();
  if(wx===null)return b.append(el('b','','Météo'),'On cherche…');
  if(!wx||!wx.length)return b.append(el('b','','Météo indisponible'),'Touchez pour réessayer.');
  const n=now(),o=n.instant.details;b.append(el('b','',Math.round(o.air_temperature)+' °C, '+sky((n.next_1_hours||n.next_6_hours)?.summary.symbol_code).toLowerCase()),o.wind_speed<1.6?force(0):force(o.wind_speed)+', '+SIDE[Math.round(o.wind_from_direction/45)%8])}
function rain(a){let s=0,end=0;for(const x of a){if(x.t<end)continue;const k=x.next_1_hours?1:6,p=x['next_'+k+'_hours'];if(p){s+=p.details.precipitation_amount;end=+x.t+k*36e5}}return s}
const wet=v=>v<.2?'Pas de pluie':v<2?'Un peu de pluie':v<10?'Pluie ('+Math.round(v)+' mm)':'Beaucoup de pluie ('+Math.round(v)+' mm)';
function weatherPage(){
  if(!wx){if(wx===false){wx=null;wxBox();weather(run)}return}
  const box=el('div','in'),h=el('h2','','Météo');h.id='dt';const n=now(),o=n.instant.details,today=dayKey(new Date()),[up,dn]=sun(today,pt.lat,pt.lng);
  const line=(t,...x)=>{const r=el('div','row');r.append(el('b','',t),...x.filter(Boolean).map(s=>el('span','',s)));return r};
  const part=a=>{const w=a.reduce((m,x)=>x.instant.details.wind_speed>m.wind_speed?x.instant.details:m,a[0].instant.details),T=a.map(x=>x.instant.details.air_temperature),lo=Math.round(Math.min(...T)),hi=Math.round(Math.max(...T));return [lo===hi?lo+' °C':'De '+lo+' à '+hi+' °C',wet(rain(a)),wind(w)]};
  const sb=el('div','sun');for(const [a,d] of [['Lever du soleil',up],['Coucher du soleil',dn]]){const p=el('p','',a);p.append(el('b','',hm(d)));sb.append(p)}
  box.append(h,el('p','',$('place').textContent),el('p','big',Math.round(o.air_temperature)+' °C, '+sky((n.next_1_hours||n.next_6_hours)?.summary.symbol_code).toLowerCase()),el('p','',wind(o)+'.'),sb);
  if(Date.now()-wx.at>864e5)box.append(el('p','note','Prévision ancienne, du '+wx.at.toLocaleDateString('fr-FR',{day:'numeric',month:'long'})+'. Elle peut être fausse.'));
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
const seen=()=>{try{const a=JSON.parse(localStorage.getItem('cp-vus'));return Array.isArray(a)?a:[]}catch{return []}};
let marks=L.layerGroup().addTo(map);
function showCoins(){marks.clearLayers();for(const c of coins())L.marker([c.a,c.o],{icon:L.divIcon({className:'coin'}),title:c.n,alt:c.n}).on('click',()=>pick([c.a,c.o])).addTo(marks);$('mine').hidden=!(coins().length||seen().length)}
function coinsPage(){
  const box=el('div','in'),h=el('h2','','Mes coins');h.id='dt';box.append(h);const said=el('p','note','');said.hidden=true;said.setAttribute('role','status');
  if(pt){const i=el('input');i.id='nm';i.maxLength=40;i.value=$('place').textContent==='Pas de réponse'?'':$('place').textContent;i.setAttribute('aria-label','Nom du coin');const b=el('button','go',"Garder l'endroit affiché");
    b.onclick=()=>{const ok=keep([...coins(),{n:i.value.trim()||'Mon coin',a:+pt.lat.toFixed(5),o:+pt.lng.toFixed(5)}]);said.hidden=false;said.textContent=ok?'C\'est enregistré.':'Impossible : ce téléphone refuse de garder les données.';if(ok){b.remove();i.remove();lab.remove();list()}};
    const lab=el('p','','Donnez-lui un nom :');box.append(lab,i,b)}
  const l=el('div');box.append(said,l,el('p','note','Vos coins restent sur ce téléphone. Personne d\'autre ne les voit. Si vous changez de téléphone ou effacez les données du navigateur, ils sont perdus.'));
  function list(){const a=coins();l.replaceChildren(el('h3','',a.length?'Mes endroits':'Aucun endroit gardé pour le moment'));
    a.forEach((c,k)=>{const r=el('div','two'),g=el('button','go',c.n),x=el('button','go del','Effacer');g.onclick=()=>{history.back();pick([c.a,c.o])};
      x.onclick=()=>{if(x.dataset.sure){keep(coins().filter((_,j)=>j!==k));list()}else{x.dataset.sure=1;x.textContent='Vraiment ?'}};r.append(g,x);l.append(r)});showCoins()}
  list();const v=seen();if(v.length){box.append(el('h3','','Derniers endroits vus'),el('p','',"Vous pouvez les revoir même sans réseau."));for(const c of v){const b=el('button','go alt',c.n);b.onclick=()=>{history.back();pick([c.a,c.o])};box.append(b)}}
  open(box)}
$('mine').onclick=coinsPage;

// --- fiche : le bouton retour du téléphone la ferme aussi
const dlg=$('dlg');
const stack=[];let from=null; // from : la photo touchée, pour y revenir
const open=(...n)=>{if(dlg.open)stack.push([[...$('body').childNodes],dlg.scrollTop]);$('body').replaceChildren(...n);if(!dlg.open)dlg.showModal();dlg.scrollTop=0;$('back').focus({preventScroll:true});history.pushState({f:1},'')};
$('back').onclick=()=>history.back();dlg.oncancel=e=>{e.preventDefault();history.back()};
const morph=(a,f,b)=>{if(!a||!document.startViewTransition||matchMedia('(prefers-reduced-motion:reduce)').matches)return f();
  dlg.classList.add('vt');a.style.viewTransitionName='ph';let z;const v=document.startViewTransition(()=>{a.style.viewTransitionName='';f();z=b();if(z)z.style.viewTransitionName='ph'});
  v.ready.catch(()=>{});v.finished.catch(()=>{}).then(()=>{if(z)z.style.viewTransitionName='';dlg.classList.remove('vt')})};
const zoomTo=(i,x)=>{morph(i,()=>detail(x,i?.src),()=>document.querySelector('#photo img'));from=i};
addEventListener('popstate',()=>{if(!dlg.open)return;const s=stack.pop();if(s){$('body').replaceChildren(...s[0]);dlg.scrollTop=s[1];return}
  const i=from,v=document.querySelector('#photo img');from=null;if(i?.isConnected&&v&&dlg.scrollTop<200)morph(v,()=>dlg.close(),()=>i);else dlg.close()});
async function detail(x,src){
  const ph=el('div');ph.id='photo';const p=PHOTO[x.s[0]],box=el('div','in'),h=el('h2','',x.n);h.id='dt';
  // l'image déjà vue tout de suite, puis la grande
  if(p){const i=el('img'),g=new Image;i.alt=x.n;i.src=src||p.u;i.onerror=()=>i.remove();g.onload=()=>{i.src=g.src};g.src=p.u.replace('/330px-','/960px-');ph.append(i)}ph.append(h);
  const an=el('div','ans'+(x.o?.[1]?' on':''));if(x.o){an.innerHTML=icon(x.o[1]?'yes':'no',38,3);const w=el('div','',{'Ouvert':'Ouvert aujourd\'hui','Ouvert, conditions':'Ouvert aujourd\'hui, sous conditions','Fermé':'Fermé aujourd\'hui','Interdit':'Pêche interdite','Ouvert en 2e cat.':'Ouvert en 2e catégorie seulement','Ouvert en 1re cat.':'Ouvert en 1re catégorie seulement'}[x.o[0]]);if(x.o[2])w.append(el('small','',x.o[2].replace('cat.','catégorie')));an.append(w)}
  const when=el('p','','On cherche la date…');
  box.append(when,el('p','',x.c+(x.c>1?' signalements':' signalement')+' depuis 2015, à moins de '+km+' km.'));
  if(x.r)box.append(el('p','note',x.r));
  if(dep()){const r=(mode==='hunt'?huntRow:fishRow)(x.n,mode==='hunt'?'Période de chasse':'Règles de pêche');if(r){r.classList.add('note');const D=mode==='hunt'&&!oldHunt()&&R.chasse.dep[depCode()];const oth=x.g==='Grand gibier'?/^(Petit gibier|Bécasse|Faisan|Pigeons|Gibier sédentaire|Isard|Ragondin|En zone de montagne)/:x.n==='Bécasse des bois'?/^(Ragondin|Isard|Battue|Pigeons)/:/^(Bécasse|Ragondin|Isard|Battue|Pigeons) ?/;if(D)for(const t of D.regles)if(!oth.test(t))r.append(el('span','small',t));box.append(r)}box.append(rules())}
  const nb=el('button','go alt','Noter une prise');nb.onclick=()=>{history.back();setTimeout(()=>bookPage(x.n),80)};box.append(nb);
  const fi=FICHE[x.n];if(fi){for(const [t,p] of fi[0])box.append(el('h3','',t),el('p','',p));const c=el('p','small','D\'après : ');fi[1].forEach(([t,u],i)=>c.append(i?', ':'',link(t,u)));box.append(c)}
  box.append(el('p','note',"Voir un animal ici ne donne pas le droit de le "+(mode==='hunt'?'chasser.':'pêcher.')));
  if(p){const c=el('p','small','Photo : ');c.append(link(p.a,p.p),', '+p.l);box.append(c)}
  open(...(x.o?[ph,an,box]:[ph,box]));
  try{const all=await Promise.all(x.s.map(n=>get(GB+'?'+params({scientificName:n,limit:0,facet:'year',facetLimit:20}))));
    const ys=all.flatMap(r=>r.facets?.[0]?.counts||[]).map(c=>+c.name);
    when.textContent=ys.length?'Vu ici en '+Math.max(...ys):'Date inconnue'}catch{when.textContent='Date indisponible'}
}
$('info').onclick=()=>{
  const box=el('div','in'),h=el('h2','','Sources et photos');h.id='dt';box.append(h,el('p','','Carte, photos du ciel et limites de terrain (cadastre) : IGN et DGFiP, Géoplateforme. Forêts publiques : ONF. Licence Ouverte 2.0. Météo : MET Norway, CC BY 4.0. Niveau des rivières : Hub\'Eau et Vigicrues, Licence Ouverte 2.0. Communes : geo.api.gouv.fr. Signalements : GBIF, seulement ceux sous licence CC BY 4.0. Fond de carte affiché avec Leaflet.'));
  if(pt){const b=el('button','go','Qui a fourni les données ici ?');b.onclick=async()=>{b.disabled=true;b.textContent='Quelques secondes…';
    try{const k=(await get(GB+'?'+params({phylumKey:44,limit:0,facet:'datasetKey',facetLimit:60}))).facets?.[0]?.counts||[];
      const n=await Promise.all(k.map(c=>get('https://api.gbif.org/v1/dataset/'+c.name).then(r=>[r.title,'https://doi.org/'+r.doi]).catch(()=>[c.name,'https://www.gbif.org/dataset/'+c.name])));
      const u=el('ul','small');u.append(...n.map(([t,l])=>{const li=el('li');li.append(link(t,l));return li}));b.replaceWith(u)
    }catch{b.disabled=false;b.textContent='Pas de réponse, réessayer'}};box.append(b)}
  box.append(el('h3','','Auteurs des photos'),el('p','small','Photos de Wikimedia Commons, recadrées à l\'affichage.'));
  const u=el('ul','small');for(const [g,n,s] of [...HUNT,...FISH]){const p=PHOTO[s[0]];if(p){const li=el('li','',n+' : ');li.append(link(p.a,p.p),', '+p.l);u.append(li)}}
  box.append(u);open(box)};

// --- conseils et dangers
const norm=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/œ/g,'oe');
const forMode=x=>x.g==='Dangers'?!x.m||x.m===mode:(x.g==='Chasse')===(mode==='hunt');
// conseil du jour : la météo du coin d'abord, sinon la saison, un différent chaque jour
function dayTip(){const by=i=>TIPS.find(x=>x.i===i),k=Math.floor(Date.now()/864e5),m=+today().slice(5,7);
  if(pt&&wx?.length){const a=wx.filter(x=>x.t<Date.now()+432e5),c=a.map(x=>(x.next_1_hours||x.next_6_hours)?.summary.symbol_code||''),o=now().instant.details;
    if(c.some(x=>/thunder/.test(x)))return [by('orage'),'Orage prévu dans le coin'];
    if(mode==='hunt'&&/fog/.test(c[0]))return [by('brume'),'Brouillard dans le coin'];
    if(k%2&&mode==='hunt'&&o.wind_speed>=5.5)return [by('vent'),'Il y a du vent aujourd\'hui'];
    if(k%2&&mode==='fish'&&o.air_temperature<8)return [by('froid'),'Il fait froid aujourd\'hui']}
  const P=TIPS.filter(x=>forMode(x)&&x.i!=='tel'&&(!x.w||x.w.includes(m))),x=P[k%P.length];return [x,x.w?'C\'est la saison':'Bon à savoir']}
function tipBox(){const b=$('day1');if(!b)return;const [x,why]=dayTip();b.innerHTML=ART[x.i]();const d=el('span');d.append(el('i','','Le conseil du jour'),el('b','',x.t),x.s);b.append(d);b.title=why}
const sos=()=>{const a=el('a','sos');a.href='tel:112';a.append(el('b','','112'),el('span','','Urgence : touchez pour appeler les secours'));return a};
const tipRow=x=>{const b=el('button','tl');b.innerHTML=ART[x.i]();const d=el('span');d.append(el('b','',x.t),x.s);b.append(d);b.onclick=()=>tipPage(x);return b};
function tipsPage(){
  const box=el('div','in'),h=el('h2','','Conseils');h.id='dt';const i=el('input','txt');i.type='search';i.id='tq';i.placeholder='Chercher : nœud, tique, vent…';i.setAttribute('aria-label','Chercher un conseil');i.enterKeyHint='search';
  const [x,why]=dayTip(),d=el('button','tday');d.innerHTML=ART[x.i]();const p=el('span');p.append(el('i','','Le conseil du jour. '+why+'.'),el('b','',x.t),x.s);d.append(p);d.onclick=()=>tipPage(x);
  const l=el('div'),G=mode==='hunt'?['Chasse','Dangers','Nœuds','Pêche']:['Nœuds','Pêche','Dangers','Chasse'];
  const show=()=>{const w=norm(i.value.trim()).split(/\s+/).filter(Boolean);d.hidden=!!w.length;
    const R=TIPS.filter(t=>w.every(v=>norm([t.t,t.s,t.g,t.k,...(t.p||[]),...(t.fish||[]).flat()].join(' ')).includes(v)));
    l.replaceChildren(...G.flatMap(g=>{const a=R.filter(t=>t.g===g);return a.length?[el('h3','',g==='Dangers'?'Dangers, chasse et pêche':g==='Nœuds'?'Les 5 nœuds de base':g),...a.map(tipRow)]:[]}));
    if(!R.length)l.append(el('p','note','Rien trouvé. Essayez un seul mot, par exemple « appât ».'))};
  i.oninput=show;show();box.append(h,i,sos(),d,l,el('p','note','Ces conseils ne remplacent pas la loi, votre arrêté préfectoral, ni les consignes de votre société de chasse ou de votre association de pêche.'));open(box)}
function tipPage(x){
  const box=el('div','in'),h=el('h2','',x.t);h.id='dt';const s=el('p','lead',x.s),K=KNOT[x.i];box.append(h,s);
  if(K){for(let k=0;k<x.p.length;k++){const r=el('div','stepk');r.innerHTML=fig(K[k]());r.append(el('p','',k+1+'. '+x.p[k]));box.append(r)}}
  else{const f=el('div','bigfig');f.innerHTML=ART[x.i]();box.append(f);if(x.p){const o=el('ol','tips');o.append(...x.p.map(t=>el('li','',t)));box.append(o)}
    if(x.fish)for(const [n,a] of x.fish){const e=FISH.find(f=>f[1]===n),p=PHOTO[e[2][0]],r=el('div','bait'),i=el('img');i.alt='';i.loading='lazy';i.src=p.u;i.onerror=()=>i.remove();const d=el('span');d.append(el('b','',n),a);r.append(i,d);box.append(r)}
    if(x.n)box.append(el('p','note',x.n))}
  if(x.i==='appats'&&dep()&&mode==='fish')box.append(rules());
  if(x.g==='Dangers')box.append(sos());
  box.append(el('h3','',x.o?'Source officielle':'Sources'));for(const [t,u] of x.l)box.append(link(t,u,'go alt'));box.append(el('p','small','Lu le 30 décembre 2026. Dessins faits pour cette appli.'));open(box)}

// --- où aller samedi ? compare mes coins et en conseille un, avec la raison
const nextDay=w=>{const d=new Date(dayKey(new Date())+'T12:00Z');d.setUTCDate(d.getUTCDate()+(w-d.getUTCDay()+7)%7);return d.toISOString().slice(0,10)};
// emprunte un instant la commune et la date du coin pour relire les mêmes règles que l'écran principal
function asIf(c,date,f){const k=[pt,commune,found,asOf];try{pt=L.latLng(c.a,c.o);commune=c.com;found=c.F;asOf=date;return f()}finally{[pt,commune,found,asOf]=k}}
async function studyCoin(c,date){
  const la=(+c.a).toFixed(3),lo=(+c.o).toFixed(3),p=new URLSearchParams({geoDistance:(+c.a).toFixed(4)+','+(+c.o).toFixed(4)+',8km',country:'FR',license:'CC_BY_4_0',year:'2015,'+YEAR,phylumKey:44,limit:0,facet:'scientificName',facetLimit:1000}),H='https://hubeau.eaufrance.fr/api/v2/hydrometrie/';
  const water=async()=>{const S=(await get(H+'referentiel/stations?latitude='+la+'&longitude='+lo+'&distance=20&en_service=true&format=json&size=100&fields=code_station,libelle_station,libelle_cours_eau,longitude_station,latitude_station')).data.map(s=>({...s,m:L.latLng(c.a,c.o).distanceTo([s.latitude_station,s.longitude_station])})).sort((a,b)=>a.m-b.m).slice(0,3),from=new Date(Math.floor(Date.now()/36e5)*36e5-864e5).toISOString().slice(0,19)+'Z';
    for(const s of S){const v=(await get(H+'observations_tr?code_entite='+s.code_station+'&grandeur_hydro=H&timestep=60&date_debut_obs='+from+'&size=100&fields=code_station,date_obs,resultat_obs')).data.filter(o=>o.resultat_obs!=null).sort((a,b)=>a.date_obs<b.date_obs?-1:1);
      if(v.length>1)return {d:Math.round((v[v.length-1].resultat_obs-v[0].resultat_obs)/10),n:s.libelle_cours_eau||s.libelle_station,km:Math.max(1,Math.round(s.m/1000))}}return null};
  const [g,co,w,h]=await Promise.all([get(GB+'?'+p).catch(()=>0),get('https://geo.api.gouv.fr/communes?lat='+(+c.a).toFixed(5)+'&lon='+(+c.o).toFixed(5)+'&fields=nom,code,departement').catch(()=>0),get('https://api.met.no/weatherapi/locationforecast/2.0/compact?lat='+la+'&lon='+lo).catch(()=>0),mode==='fish'?water().catch(()=>null):null]);
  const r={...c,F:g?.facets?.[0]?.counts||[],com:co?.[0]||null,h,why:[],bad:[],pts:0};
  asIf(r,date,()=>{
    // ouvert ou fermé, ce jour-là
    const sp=(mode==='hunt'?HUNT:FISH).map(([g,n,s])=>({g,n,s,c:count(r.F,s)})).filter(x=>x.c),B=dep()?sp.map(badge).filter(Boolean):[];
    r.open=B.length?B.filter(b=>b[1]).length:null;
    r.checked=mode==='hunt'?!!R.chasse.dep[depCode()]&&!oldHunt():!!depFish()&&!depFish().old;
    // météo pendant les heures légales
    const [u,v]=sun(date,c.a,c.o),o=(mode==='hunt'?60:30)*6e4,A=(w?.properties?.timeseries||[]).map(x=>({t:new Date(x.time),...x.data})).filter(x=>u&&x.t>=+u-o-36e5&&x.t<=+v+o);
    if(A.length){const d=A.map(x=>x.instant.details),c=A.map(x=>(x.next_1_hours||x.next_6_hours)?.summary.symbol_code||'');r.wx={wind:Math.max(...d.map(x=>x.wind_speed)),mm:rain(A),lo:Math.round(Math.min(...d.map(x=>x.air_temperature))),hi:Math.round(Math.max(...d.map(x=>x.air_temperature))),storm:c.some(x=>/thunder/.test(x)),fog:c.some(x=>/fog/.test(x))}}
  });
  const W=r.wx,say=(p,t)=>{r.pts+=p;(p<0?r.bad:r.why).push(t)};
  if(r.open===0)r.stop='tout y est fermé ce jour-là';else if(W?.storm)r.stop='orage prévu';else if(W?.wind>=17.2)r.stop='vent très fort prévu';else if(h?.d>=30)r.stop='l\'eau monte vite';
  if(W){if(W.wind<5.5)say(2,'vent léger');else if(W.wind<10.8)say(0,'vent moyen');else say(-3,'vent fort');
    if(W.mm<.5)say(2,'pas de pluie');else if(W.mm<4)say(0,'un peu de pluie');else say(-2,'pluie');if(W.fog)say(-1,'brouillard possible')}
  if(h){if(h.d>=3)say(-2,'eau qui monte');else say(1,h.d<=-3?'eau qui baisse':'niveau d\'eau stable')}
  if(r.open)r.pts+=Math.min(1,r.open/20);
  return r}
function satPage(){
  const box=el('div','in'),h=el('h2','','Où aller ?');h.id='dt';let date=nextDay(6),turn=0;const hunt=mode==='hunt',C=coins().slice(0,8),out=el('div');out.setAttribute('aria-live','polite');
  box.append(h,el('p','',(hunt?'Pour la chasse.':'Pour la pêche.')+' L\'appli compare vos coins et en conseille un.'));
  if(!C.length){const b=el('button','go','Ouvrir Mes coins');b.onclick=()=>coinsPage();box.append(el('p','note','Il me faut au moins un coin gardé, et deux pour comparer. Cherchez une commune ou touchez la carte, puis « Mes coins » et « Garder l\'endroit affiché ».'),b);return open(box)}
  const T=el('div','pickd');for(const [n,w] of [['Samedi',6],['Dimanche',0]]){const b=el('button','',n),k=nextDay(w);b.append(el('span','',day(k)));b.setAttribute('aria-pressed',w===6);b.onclick=()=>{date=k;for(const o of T.children)o.setAttribute('aria-pressed',o===b);go()};T.append(b)}
  box.append(T,out);open(box);
  async function go(){const me=++turn;out.replaceChildren(el('p','note','Je regarde '+(C.length>1?'vos '+C.length+' coins':'votre coin')+'…'));
    const A=await Promise.all(C.map(c=>studyCoin(c,date).catch(()=>({...c,why:[],bad:[],pts:-9,fail:1}))));if(me!==turn)return;
    const known=r=>r.wx||r.open!=null,ok=A.filter(r=>!r.stop&&known(r)&&r.wx).sort((a,b)=>b.pts-a.pts),best=ok[0],cap=s=>s?s[0].toUpperCase()+s.slice(1):s;out.replaceChildren();
    if(A.every(r=>!known(r))){const b=el('button','go','Réessayer');b.onclick=go;out.append(el('p','note',navigator.onLine?'Pas de réponse. Réessayez dans un moment.':'Il faut du réseau pour comparer vos coins.'),b);return}
    const N=new Date(date+'T12:00Z').toLocaleDateString('fr-FR',{weekday:'long',timeZone:'UTC'}),d=el('div','best'+(best&&best.pts>=0?'':' none'));
    if(best&&best.pts>=0){const same=ok.length>1&&ok[1].pts===best.pts,vs=ok[1]&&!same?ok[1]:null;
      d.append(el('span','',cap(N)+', allez plutôt à'),el('b','',best.n),el('p','',cap(best.why.join(', '))+'.'));
      if(best.bad.length)d.append(el('p','','Mais attention : '+best.bad.join(', ')+'.'));
      if(vs)d.append(el('p','','À '+vs.n+', c\'est moins bien'+(vs.bad.length?' : '+vs.bad.join(', '):vs.why.length?' : '+vs.why.join(', '):'')+'.'));else if(same)d.append(el('p','',ok[1].n+' se vaut. Prenez le plus près.'));
      const b=el('button','go','Voir ce coin');b.onclick=()=>{history.back();setTimeout(()=>pick([best.a,best.o]),60)};d.append(b)}
    else d.append(el('span','',cap(N)),el('b','',best?'Rien de bon ce jour-là':'Aucun coin conseillé'),el('p','',best?'Le moins mauvais : '+best.n+'. '+cap(best.bad.join(', '))+'.':'Regardez pourquoi ci-dessous.'));
    out.append(d,el('h3','','Vos coins'));
    for(const r of A.sort((a,b)=>!!a.stop-!!b.stop||b.pts-a.pts)){const e=el('div','row');e.append(el('b','',r.n+(r.com&&r.com.nom!==r.n?' ('+r.com.nom+')':'')));
      if(r.stop)e.append(flag(['Non : '+r.stop,0]));
      e.append(el('span','',r.open==null?'Ouvert ou fermé : inconnu ici':r.open?r.open+(hunt?' gibier':' poisson')+(r.open>1?'s':'')+' en période ouverte':'Rien d\'ouvert parmi '+(hunt?'le gibier vu':'les poissons vus')+' ici'));
      if(r.open!=null&&!r.checked)e.append(el('span','small','Dates nationales : l\'arrêté du département n\'est pas vérifié pour ce jour.'));
      e.append(el('span','',r.wx?(r.wx.lo===r.wx.hi?r.wx.lo+' °C, ':'De '+r.wx.lo+' à '+r.wx.hi+' °C, ')+wet(r.wx.mm).toLowerCase()+', '+force(r.wx.wind).toLowerCase()+' ('+kmh(r.wx.wind)+' km/h)':'Pas de météo pour ce jour'));
      if(!hunt)e.append(el('span','',r.h?r.h.n+', à '+r.h.km+' km : '+(r.h.d>=3?'+ '+r.h.d+' cm en 24 h':r.h.d<=-3?r.h.d+' cm en 24 h':'niveau stable'):'Pas de mesure d\'eau à côté'));
      out.append(e)}
    if(C.length<2)out.append(el('p','note','Gardez un deuxième coin pour que l\'appli puisse comparer.'));
    out.append(el('p','note','Comment je choisis : j\'écarte ce qui est fermé, l\'orage et le vent très fort. Ensuite, le moins de vent et de pluie gagne.'+(hunt?'':' Une eau qui monte fait perdre des points. Le niveau d\'eau est celui d\'aujourd\'hui, il peut changer.')+' C\'est une aide, pas une garantie.'),el('p','small','Prévisions : MET Norway.'+(hunt?'':' Eau : Hub\'Eau, Vigicrues.')+' Les prévisions changent : regardez encore la veille.'))}
  go()}

// --- affichage : jour, nuit, plein soleil, taille du texte
let look={c:'auto',z:'1'};try{look={...look,...JSON.parse(localStorage.getItem('cp-look'))}}catch{}
const dark=matchMedia('(prefers-color-scheme:dark)');
function applyLook(){const n=look.c==='night'||look.c==='auto'&&dark.matches,b=document.body;b.classList.toggle('night',n);b.classList.toggle('bright',look.c==='bright');b.style.setProperty('--z',look.z);
  document.querySelector('[name=theme-color]').content=n?'#121d17':look.c==='bright'?'#000000':'#1f3a2a';snap(at)}
dark.addEventListener('change',applyLook);
function lookPage(){
  const box=el('div','in'),h=el('h2','','Affichage');h.id='dt';box.append(h);
  for(const [t,k,L] of [['Taille du texte','z',[['Normale','1'],['Grande','1.15'],['Très grande','1.3']]],['Couleurs','c',[['Automatique, comme le téléphone','auto'],['Jour','day'],['Nuit','night'],['Plein soleil, noir sur blanc','bright']]]]){
    const g=el('div');for(const [n,v] of L){const b=el('button','opt');b.append(el('i'),el('span','',n));b.setAttribute('aria-pressed',look[k]===v);b.onclick=()=>{look[k]=v;try{localStorage.setItem('cp-look',JSON.stringify(look))}catch{}applyLook();for(const o of g.children)o.setAttribute('aria-pressed',o===b)};g.append(b)}
    box.append(el('h3','',t),g)}
  const c=el('button','go alt','Sources et photos');c.onclick=()=>$('info').click();box.append(c);open(box)}
applyLook();$('look').onclick=()=>lookPage();$('look2').onclick=()=>lookPage();

// --- position et recherche
map.on('click',e=>pick(e.latlng));
const loc=el('button','');loc.id='loc';$('tools').prepend(loc);
const locSay=x=>{loc.innerHTML='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4"/></svg>';loc.append(x);$('me').textContent=x};
function locate(){
  const ok=p=>{locSay('Se localiser');pick([p.coords.latitude,p.coords.longitude])};
  const no=e=>{locSay('Se localiser');const off=e&&e.code!==1,box=el('div','in'),h=el('h2','',off?'Position introuvable':'Position bloquée');h.id='dt';const u=el('ul');
    u.append(...(off?['Allumez la localisation (GPS) dans les réglages du téléphone.','Si vous êtes à l\'intérieur, approchez-vous d\'une fenêtre.','Revenez ici et touchez «\u00a0Se\u00a0localiser\u00a0».']:['Ouvrez les réglages du téléphone, puis «\u00a0Localisation\u00a0», et vérifiez qu\'elle est allumée.','Dans les réglages, autorisez aussi la position pour votre navigateur (Chrome ou Safari).','Revenez ici, touchez «\u00a0Se\u00a0localiser\u00a0», puis «\u00a0Autoriser\u00a0».']).map(x=>el('li','',x)));
    box.append(h,u,el('p','note','Vous pouvez aussi taper le nom de votre commune, ou toucher la carte.'));if(!dlg.open)open(box)};
  if(!navigator.geolocation)return no();
  locSay('On vous cherche…');
  // GPS précis d'abord (Android propose alors d'allumer la localisation), sinon position approchée
  navigator.geolocation.getCurrentPosition(ok,e=>e.code===1?no(e):navigator.geolocation.getCurrentPosition(ok,no,{timeout:12000,maximumAge:600000}),{enableHighAccuracy:true,timeout:12000,maximumAge:30000})}
locSay('Se localiser');loc.onclick=$('me').onclick=locate;
let t,sn=0;
async function search(){const q=$('q').value.trim(),me=++sn;if(q.length<2)return $('hits').replaceChildren();
  try{const r=await get('https://geo.api.gouv.fr/communes?nom='+encodeURIComponent(q)+'&fields=nom,centre,departement&boost=population&limit=5');if(me!==sn)return;
    $('hits').replaceChildren(...(r.length?r.filter(c=>c.centre).map(c=>{const b=el('button','',c.nom+(c.departement?' ('+c.departement.nom+')':''));b.type='button';b.onclick=()=>{$('q').value='';$('q').blur();pick([c.centre.coordinates[1],c.centre.coordinates[0]])};return b}):[el('p','','Aucune commune trouvée.')]))
  }catch{if(me===sn)$('hits').replaceChildren(el('p','','Pas de réponse. Touchez la carte.'))}}
$('q').oninput=()=>{clearTimeout(t);t=setTimeout(search,250)};
$('top').onsubmit=e=>{e.preventDefault();clearTimeout(t);search()};
$('find').onclick=()=>{$('hello').hidden=true;$('q').focus()};
function hello(){const H=$('hello');H.hidden=false;for(const [n,at] of [['Perca fluviatilis','8% 50%'],['Cervus elaphus','36% 50%']]){const i=el('img');i.style.objectPosition=at;i.alt='';i.onload=()=>i.classList.add('ok');i.src=PHOTO[n].u.replace('/330px-','/960px-');H.prepend(i)}}
snap(1);draw();showCoins();
if(location.protocol==='https:'||location.hostname==='localhost')navigator.serviceWorker?.register('sw.js').catch(()=>{});
try{const l=JSON.parse(localStorage.getItem('cp-last'));if(l)pick(l);else hello()}catch{hello()}
}
