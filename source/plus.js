// --- options de la version complète : tout est ouvert pendant les tests
const FULL='Version complète, gratuite pendant les tests',full=()=>el('p','vc',FULL);
const VERS=['le nord','le nord-est',"l'est",'le sud-est','le sud','le sud-ouest',"l'ouest",'le nord-ouest'];
function vers(d){return VERS[Math.round(((d%360)+360)%360/45)%8]}
function gap(a,b){const d=Math.abs(a-b)%360;return d>180?360-d:d}
const FROM_M='https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=';

// --- mon poste et le vent : où part l'odeur, heure par heure
let poste=null;
// une heure : vent, odeur, et note. side = côté des animaux en degrés, ou null
function windHour(x,prev,next,side){
  const o=x.instant.details,w=o.wind_speed,to=(o.wind_from_direction+180)%360,turn=Math.max(0,...[prev,next].filter(Boolean).map(p=>gap(p.instant.details.wind_from_direction,o.wind_from_direction))),mm=x.next_1_hours?.details.precipitation_amount||0,sym=(x.next_1_hours||x.next_6_hours)?.summary.symbol_code||'';
  const r={t:x.t,w,to,turn,mm,storm:/thunder/.test(sym),calm:w<1.6};
  r.off=side==null?null:gap(to,side);
  r.stop=r.storm?'orage prévu':gale(w)>3?'vent très fort':'';
  r.pts=(r.off==null?0:r.off/45)-turn/45-(mm>.2?.7:0)+(r.calm?-2:gale(w)<2?1:gale(w)<3?.3:-2);
  r.ok=!r.stop&&!r.calm&&(r.off==null||r.off>=90);return r}
function windDay(W,c,date,side){
  const [u,v]=sun(date,c.a,c.o);if(!u)return [];const a=+u-36e5,z=+v+36e5,H=W.filter(x=>x.next_1_hours);
  return H.map((x,i)=>x.t>=a-18e5&&x.t<=z&&x.t>=Date.now()-36e5?windHour(x,H[i-1],H[i+1],side):null).filter(Boolean)}
const bestHour=A=>A.filter(r=>r.ok).sort((p,q)=>q.pts-p.pts||p.t-q.t)[0];
const coneIcon=(to,calm)=>L.divIcon({className:'cone'+(calm?' calm':''),iconSize:[260,260],html:calm?'<svg viewBox="0 0 260 260"><circle cx="130" cy="130" r="74" class="cz"/><circle cx="130" cy="130" r="13" class="ch"/></svg>':'<svg viewBox="0 0 260 260"><g transform="rotate('+Math.round(to)+' 130 130)"><path d="M130 130L82 14Q130-8 178 14Z" class="cz"/><path d="M130 104V34M104 60l26-28 26 28" class="ca"/></g><circle cx="130" cy="130" r="13" class="ch"/></svg>'});
const sideIcon=()=>L.divIcon({className:'side',iconSize:[104,40],html:'<span>Animaux</span>'});
async function openPoste(c){
  const P=$('poste'),me={};if(poste)closePoste();poste={c,me,day:1,side:c.v??null,i:0,A:[],mk:L.layerGroup().addTo(map)};
  const w=location.hash;history.pushState({p:1},'',w||undefined);document.body.classList.add('post');P.hidden=false;P.replaceChildren(el('h2','','Mon poste et le vent'),el('p','','On regarde le vent…'));
  placePoste();
  let W=null;try{const r=await get(FROM_M+(+c.a).toFixed(3)+'&lon='+(+c.o).toFixed(3));W=r.properties.timeseries.map(x=>({t:new Date(x.time),...x.data}));poste&&(poste.old=AGE.get(r))}catch{}
  if(poste?.me!==me)return;poste.W=W;
  if(!W){const b=el('button','go','Réessayer');b.onclick=()=>{history.back();setTimeout(()=>openPoste(c),90)};P.replaceChildren(el('h2','','Mon poste et le vent'),el('p','note',navigator.onLine?'La météo ne répond pas. Réessayez dans un moment.':'Pas de réseau, et la météo de ce coin n\'a pas été gardée.'),b,shut());return}
  drawPoste(true)}
const shut=()=>{const b=el('button','go dk','Retour');b.onclick=()=>history.back();return b};
function closePoste(){if(!poste)return;poste.mk.remove();poste=null;document.body.classList.remove('post');$('poste').hidden=true;$('poste').replaceChildren();snap(at)}
const reach=(c,deg,m)=>{const r=deg*Math.PI/180;return [c.a+Math.cos(r)*m/111320,c.o+Math.sin(r)*m/(111320*Math.cos(c.a*Math.PI/180))]};
function placePoste(){const c=poste.c,wide=innerWidth>=900;map.fitBounds(L.latLngBounds(reach(c,225,420),reach(c,45,420)),{animate:false,paddingTopLeft:[wide?470:10,10],paddingBottomRight:[10,wide?10:Math.min(innerHeight*.62,$('poste').getBoundingClientRect().height||innerHeight*.5)]})}
function setSide(d){poste.side=d;const C=coins(),k=C.findIndex(x=>x.a===poste.c.a&&x.o===poste.c.o);if(k>=0){if(d==null)delete C[k].v;else C[k].v=d;keep(C)}drawPoste(true)}
function drawPoste(jump){
  const {c,W,side}=poste,P=$('poste'),d=new Date;d.setDate(d.getDate()+poste.day);const date=dayKey(d),A=poste.A=windDay(W,c,date,side),best=bestHour(A);
  if(jump)poste.i=Math.max(0,best?A.indexOf(best):0);poste.i=Math.min(poste.i,Math.max(0,A.length-1));
  const top=P.scrollTop,h=el('h2','',c.n),T=el('div','pickd');
  for(const [n,k] of [['Aujourd\'hui',0],['Demain',1]]){const b=el('button','',n);b.setAttribute('aria-pressed',poste.day===k);b.onclick=()=>{poste.day=k;drawPoste(true)};T.append(b)}
  P.replaceChildren(h,T);
  if(!A.length)P.append(el('p','note',poste.day?'Pas de prévision heure par heure pour demain.':'Les heures légales sont finies pour aujourd\'hui. Regardez demain.'));
  else{
    const now=el('div','wnow'),rg=el('input');rg.type='range';rg.min=0;rg.max=A.length-1;rg.value=poste.i;rg.id='wh';rg.setAttribute('aria-label','Heure');
    const bar=el('div','wbar');for(const r of A){const s=el('i',r.stop?'no':side==null?r.calm?'mid':'':r.ok?'ok':r.off>=45&&!r.calm?'mid':'no');bar.append(s)}
    const say=()=>{const r=A[poste.i];now.replaceChildren(el('b','',hm(r.t)),el('span','',r.calm?'Presque pas de vent : l\'odeur peut partir partout.':'L\'odeur part vers '+vers(r.to)+'.'),el('span','small',(r.calm?'':force(r.w)+', '+kmh(r.w)+' km/h, vient '+SIDE[Math.round(((r.to+180)%360)/45)%8]+'. ')+(r.mm>.2?'Pluie. ':'')+(r.stop?'Attention : '+r.stop+'.':'')));
      if(side!=null&&!r.calm)now.append(el('span','wv '+(r.ok?'ok':r.off>=45?'mid':'no'),r.off>=90?'Votre odeur s\'éloigne des animaux':r.off>=45?'Limite : votre odeur passe sur le côté':'Mauvais : votre odeur va vers les animaux'));
      rg.setAttribute('aria-valuetext',hm(r.t)+', vers '+vers(r.to));[...bar.children].forEach((x,k)=>x.classList.toggle('on',k===poste.i));
      poste.mk.clearLayers();L.marker([c.a,c.o],{icon:coneIcon(r.to,r.calm),interactive:false}).addTo(poste.mk);if(side!=null)L.marker(reach(c,side,330),{icon:sideIcon(),interactive:false}).addTo(poste.mk)};
    rg.oninput=()=>{poste.i=+rg.value;say()};
    const row=el('div','wrow'),mv=(t,n,a)=>{const b=el('button','',t);b.setAttribute('aria-label',a);b.onclick=()=>{poste.i=Math.max(0,Math.min(A.length-1,poste.i+n));rg.value=poste.i;say()};return b},mid=el('div');mid.append(bar,rg);row.append(mv('‹',-1,'Une heure avant'),mid,mv('›',1,'Une heure après'));
    const bh=el('button','whb');if(best){bh.append(el('span','',side==null?'L\'heure où le vent tourne le moins':'La meilleure heure pour ce poste'),el('b','',hm(best.t)+', odeur vers '+vers(best.to)));bh.onclick=()=>{poste.i=A.indexOf(best);rg.value=poste.i;say()}}
    else bh.append(el('span','',A.some(r=>r.stop)?'Orage ou vent très fort : ne sortez pas.':side==null?'Vent trop faible pour être sûr.':'Aucune bonne heure ce jour-là pour ce poste.'));
    P.append(now,row,bh,el('p','note','Avant de partir, regardez aussi les heures de votre département : pour le petit gibier et les battues, elles sont souvent plus courtes que la règle nationale.'));say()}
  const sl=el('select','txt');sl.id='wside';sl.append(new Option('Je ne sais pas',''));VERS.forEach((v,k)=>sl.append(new Option(v[0].toUpperCase()+v.slice(1),k*45)));sl.value=side==null?'':Math.round(side/45)%8*45;sl.onchange=()=>setSide(sl.value===''?null:+sl.value);
  const lb=el('label','fld','De quel côté passent les animaux ? Choisissez, ou touchez la carte.');lb.append(sl);
  const n=el('p','note','Le dessin montre la direction, pas la distance. Le vent change vite près des arbres et du relief : vérifiez sur place avec de l\'herbe ou une poudre.');
  const n2=el('p','note','Sur une pente au soleil, l\'air monte le jour et redescend la nuit. C\'est plus rare en hiver.');
  const src=el('p','small','Prévisions : ');src.append(link('MET Norway','https://api.met.no/'),(poste.old?', gardées le '+when(poste.old):'')+'. Le gibier sent de loin : ',link('Decathlon','https://conseilsport.decathlon.fr/5-astuces-pour-augmenter-vos-chances-dapprocher'),'. Pentes : ',link('Météo-France, 5 août 2026','https://meteofrance.com/meteo-a-z/la-brise'),'. Vérifiez que la chasse est ouverte ce jour-là, et ne tirez jamais vers une route, une maison ou un voisin.');
  P.append(lb,n,n2,full(),src,shut());P.scrollTop=jump?0:top;placePoste()}

// --- raccourcis de l'écran principal
const TOOLS=()=>mode==='hunt'?[['wind','Le vent au poste',()=>{const c=coins().find(x=>pt.distanceTo([x.a,x.o])<300);openPoste(c||{n:$('place').textContent,a:pt.lat,o:pt.lng})}],['bag','Mon sac',()=>bagPage()],['pot','À la table',()=>tablePage()]]:[['fish','Que pêcher ?',()=>monthPage()],['bag','Mon sac',()=>bagPage()],['pot','À la table',()=>tablePage()]];
const tiles=()=>{const b=el('div','tiles');for(const [i,t,f] of TOOLS()){const k=el('button');k.innerHTML=icon(i,32);k.append(el('span','',t));k.onclick=f;b.append(k)}return b};

// --- que pêcher ce mois-ci
const MN=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'],cap1=s=>s[0].toUpperCase()+s.slice(1);
// ouverture d'un poisson dans un mois : {t: texte, on, sure}
function monthOpen(n,y,m,k){const p=y+'-'+String(m).padStart(2,'0'),z=p+'-'+new Date(Date.UTC(y,m,0)).getUTCDate(),t0=today(),a=t0>p+'-01'&&t0<=z?t0:p+'-01',keep=asOf;
  try{asOf=a;const {u,sure,D}=fishSet(n);if(u.ban)return {t:'Interdit ici',on:0,sure};const l=u[k];if(typeof l==='string')return {t:l,on:0,sure,ask:1};
    // périodes qui se suivent réunies, puis coupées au mois
    const P=(l||[]).filter(q=>q[0]<=z&&q[1]>=a).map(q=>[q[0]<a?a:q[0],q[1]>z?z:q[1]]).sort((q,r)=>q[0]<r[0]?-1:1).reduce((o,q)=>{const e=o[o.length-1];if(e&&q[0]<=next1(e[1]))e[1]=q[1]>e[1]?q[1]:e[1];else o.push(q);return o},[]);
    if(!P.length)return {t:'Fermé',on:0,sure};
    if(P[0][0]===a&&P[0][1]===z)return {t:a===p+'-01'?'Ouvert tout le mois':'Ouvert jusqu\'à la fin du mois',on:1,sure,all:1,pr:D?.projet};
    return {t:'Ouvert '+P.map(q=>'du '+day(q[0])+' au '+day(q[1])).join(', puis '),on:1,sure,pr:D?.projet}}finally{asOf=keep}}
function monthPage(){
  const box=el('div','in'),h=el('h2','','Que pêcher\u00a0?');h.id='dt';const t=today();let y=+t.slice(0,4),m=+t.slice(5,7),e='r';try{e=localStorage.getItem('cp-eau')||'r'}catch{}if(!EAUX.some(x=>x[0]===e))e='r';
  const nav=el('div','mnav'),pv=el('button','','‹'),nx=el('button','','›'),nm=el('b');pv.setAttribute('aria-label','Mois précédent');nx.setAttribute('aria-label','Mois suivant');nm.setAttribute('aria-live','polite');nav.append(pv,nm,nx);const y0=y*12+m;
  const go=k=>{const v=y*12+m-1+k;if(v+1<y0||v+1>y0+11)return;y=Math.floor(v/12);m=v%12+1;show()};pv.onclick=()=>go(-1);nx.onclick=()=>go(1);
  const T=el('div','pickd three');for(const [k,n] of EAUX){const b=el('button','',n);b.dataset.k=k;b.onclick=()=>{e=k;try{localStorage.setItem('cp-eau',k)}catch{}show()};T.append(b)}
  const out=el('div');box.append(h,el('p','',$('place').textContent),nav,T,out);
  if(!dep()||far()){box.append(el('p','note',far()?'L\'outre-mer a ses propres poissons et ses propres règles. Nous ne les avons pas encore.':'Choisissez d\'abord une commune en France, pour connaître les dates.'));nav.hidden=T.hidden=true;return open(box)}
  function show(){nm.textContent=cap1(MN[m-1])+' '+y;pv.disabled=y*12+m<=y0;nx.disabled=y*12+m>=y0+11;for(const b of T.children)b.setAttribute('aria-pressed',b.dataset.k===e);
    const k=EAUX.find(x=>x[0]===e)[2],A=[],Z=[],src=new Map;let unsure=0;
    for(const [n,d] of Object.entries(MOIS)){if(!d.w.includes(e))continue;const f=FISH.find(x=>x[1]===n),o=monthOpen(n,y,m,k),r={n,d,o,f,seen:count(found,f[2])};if(!o.sure)unsure=1;(o.on?A:Z).push(r)}
    const B=k==='c2'?monthOpen('Brochet',y,m,k):null,noLure=B&&!B.on;
    A.sort((p,q)=>(noLure&&p.d.v?1:0)-(noLure&&q.d.v?1:0)||q.d.g.includes(m)-p.d.g.includes(m)||!!q.seen-!!p.seen);
    const [u,v]=sun(y+'-'+String(m).padStart(2,'0')+'-15',pt.lat,pt.lng);out.replaceChildren();
    if(unsure)out.append(el('p','note','Dates à vérifier : l\'arrêté signé de ce département n\'est pas encore dans l\'appli pour ce mois.'));
    if(B&&(!B.on||!B.all))out.append(el('p','note off',(B.on?'Quand le brochet est fermé':'Le brochet est fermé ce mois-ci')+' : en 2e catégorie, la loi interdit le vif, le poisson mort et les leurres qui peuvent prendre un brochet.'));
    if(u)out.append(el('p','','Vers le 15, la pêche est permise de '+hm(new Date(+u-18e5))+' à '+hm(new Date(+v+18e5))+'.'));
    if(!A.length)out.append(el('p','lead',k==='c1'?'Tout est fermé dans les rivières à truites ce mois-ci.':'Rien d\'ouvert dans notre liste ce mois-ci.'));
    for(const {n,d,o,f,seen} of A){const p=x=>x&&(x[m]||x[0]),r=el('div','row mois'),i=el('img'),c=el('div');i.alt='';i.loading='lazy';i.src=PHOTO[f[2][0]].u;i.onerror=()=>i.remove();
      const hd=el('div','mh');c.append(el('b','',n==='Chevaine'?'Chevesne':n),el('span','small',o.t+(o.pr?' (projet pas signé)':'')+(seen?'. Vu près d\'ici':'')+'.'));if(d.g.includes(m))c.append(el('span','flag on','Mois conseillé'));hd.append(i,c);r.append(hd);
      const li=(a,b)=>{const q=el('p','kv');q.append(el('b','',a),' '+b);r.append(q)};
      if(noLure&&d.v)r.append(el('p','note','Pas de leurre ce mois-ci : le brochet est fermé. Attendez l\'ouverture.'));
      else{li('Appât',noLure&&n==='Perche'?'Ver de terre. Pas de leurre ce mois-ci.':p(d.b));li('Où',p(d.o));if(p(d.h))li('Heure',p(d.h));
        if(d.f.includes(m))r.append(el('p','note','C\'est la période où il se reproduit. Laissez tranquilles les poissons qui pondent.'));
        const M=MONT[d.m],dt=el('details'),sm=el('summary','','Voir le montage : '+M[0].toLowerCase()),g=el('div','bigfig');dt.append(sm);dt.ontoggle=()=>{if(!g.firstChild)g.innerHTML=M[1]()};dt.append(g,el('p','',M[2]+(d.a?' '+d.a:'')));r.append(dt)}
      out.append(r);for(const s of d.s)src.set(s[1],s)}
    if(Z.length){out.append(el('h3','','Fermés ce mois-ci'));out.append(el('p','',Z.map(x=>(x.n==='Chevaine'?'Chevesne':x.n)+(x.o.ask?' ('+x.o.t+')':'')).join(', ')+'.'))}
    if(noLure||B&&!B.all)src.set(VIF[1],VIF);
    out.append(rules(),el('p','note',(e==='l'?'La plupart des étangs suivent les règles de la 2e catégorie, mais pas tous. ':'')+'Vérifiez la catégorie et les réserves de votre coin. Quand aucune heure n\'est écrite, nous n\'avons pas trouvé de source sûre. Ce sont des conseils, pas une promesse de prise.'),full());
    const s=el('details','srcs');s.append(el('summary','','Sources des conseils'));for(const [a,b] of src.values())s.append(link(a,b,'go alt'));s.append(el('p','small','Lues le 30 décembre 2026. « Mois conseillé » vient surtout de la fédération des Pyrénées-Orientales : plus au nord, le bon moment peut être décalé.'));out.append(s)}
  show();open(box)}

// --- mes coins : la rivière la plus proche monte ou baisse, et le poste
const coinTools=c=>{if(mode!=='hunt')return [];const b=el('button','go alt slim');b.innerHTML=icon('wind',24);b.append(' Le vent à ce poste');b.onclick=()=>{home();setTimeout(()=>openPoste(c),90)};return [b]};
async function rivers(l,a,from=0){await null;if(mode!=='fish'||!l.isConnected)return;
  // l'un après l'autre, pour ne pas surcharger le service public ; la suite sur demande
  const P=[...l.querySelectorAll('.riv')];for(let k=from;k<Math.min(a.length,from+10);k++){const p=P[k];p.hidden=false;p.textContent='On regarde la rivière…';
    try{const r=await river(a[k].a,a[k].o);if(!p.isConnected)return;if(!r){p.textContent='Pas de mesure officielle récente à moins de 20 km.';continue}
      p.replaceChildren(el('b','trd'+(r.d>=3?' up':r.d<=-3?' dn':''),flow(r.d)),el('span','',r.n+', mesurée à '+r.km+' km, '+(dayKey(r.t)===dayKey(new Date)?'':'le '+day(dayKey(r.t))+', ')+'à '+hm(r.t)+'.'))}
    catch{if(!p.isConnected)return;p.textContent=navigator.onLine?'La mesure de l\'eau ne répond pas.':'Pas de réseau : niveau d\'eau inconnu.'}}
  if(a.length>from+10){const b=el('button','go alt','Voir la rivière des coins suivants');b.onclick=()=>{b.remove();rivers(l,a,from+10)};l.append(b)}
  if(!from&&a.length){const s=el('p','small','Mesure officielle la plus proche, peut-être sur une autre rivière que la vôtre : ');s.append(link('Hub\'Eau, Vigicrues','https://hubeau.eaufrance.fr/page/api-hydrometrie'),'. L\'eau peut monter d\'un coup, surtout sous un barrage.');l.append(s)}}
const copyBtn=()=>{const b=el('button','go alt','Garder une copie, ou reprendre');b.onclick=()=>copyPage();return b};

// --- compteur de saison : du 1er juillet au 30 juin, avec les seules limites « par saison » lues dans les textes
const seasonOf=d=>{const y=+d.slice(0,4)-(d.slice(5)<'07-01'?1:0);return [y+'-07-01',y+1+'-06-30']};
function limits(){const o={'Bécasse des bois':[30,'toute la France']};if(far()||oldHunt())return o;const D=R.chasse.dep[depCode()];if(!D)return o;const S={};
  for(const l of D.lignes){const m=/(\d+) par saison/.exec(l[3]||'');for(const e of l[0].split(', '))(S[e]||=new Set).add(m?+m[1]:0)}
  // plusieurs limites selon la zone : on n'en choisit pas une au hasard
  for(const e in S){const v=[...S[e]];if(v.length===1&&v[0]&&e!=='Bécasse des bois')o[e]=[v[0],D.nom]}return o}
function counter(ref=dayKey(new Date)){const [a,z]=seasonOf(ref),N={},b=el('div','cpt');for(const x of book())if(x.m==='hunt'&&x.e&&x.d>=a&&x.d<=z)N[x.e]=(N[x.e]||0)+x.n;
  const M=limits(),cur=seasonOf(dayKey(new Date))[0]===a;b.append(el('h3','','Compteur de la saison '+a.slice(0,4)+'-'+z.slice(0,4)));
  for(const [e,[max,where]] of Object.entries(M)){if(!cur&&e!=='Bécasse des bois')continue;const n=N[e]||0;if(!n&&e!=='Bécasse des bois'&&!cur)continue;const r=el('div','bar'+(n>=max?' full':''));r.append(el('span','',e),el('b','',n+' sur '+max));r.style.setProperty('--w',Math.min(100,n/max*100)+'%');b.append(r);
    b.append(el('p','small',(n>=max?'Limite de la saison atteinte. ':'')+(where==='toute la France'?'Limite pour toute la France.':'Limite dans ce département ('+where+').')))}
  b.append(el('p','note','Ce compteur ne remplace pas la déclaration officielle : carnet de prélèvement ou ChassAdapt. Il compte seulement ce que vous avez noté ici, où que ce soit. Il y a aussi des limites par jour ou par semaine : regardez les dates de chasse.'));
  const s=el('p','small','Bécasse : ');s.append(link('arrêté du 31 mai 2011, modifié le 28 août 2019',BEC[1]),'.');b.append(s);return b}

// --- fichiers : enregistrer sur le téléphone
const save=(b,n)=>{const a=el('a');a.href=URL.createObjectURL(b);a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)};
const dataUrl=b=>new Promise((ok,no)=>{const r=new FileReader;r.onload=()=>ok(r.result);r.onerror=()=>no(r.error);r.readAsDataURL(b)});
const FILE=norm('{{COURT}}').replace(/[^a-z]+/g,'-');

// --- bilan de l'année, à garder ou imprimer
async function yearPage(y){
  const box=el('div','in'),pg=el('div','bil'),A=book().filter(x=>x.d.startsWith(y)).sort((p,q)=>p.d<q.d?-1:1),h=el('h2','','Mon année '+y);h.id='dt';pg.append(h,el('p','','{{NOM}}'));
  const S={},big={},days=new Set(A.map(x=>x.d)).size;for(const x of A)if(x.e){const s=S[x.m+x.e]||={e:x.e,m:x.m,n:0,t:0};s.n+=x.n;s.t=Math.max(s.t,x.t||0)}
  const s=el('div','sun');for(const [t,c] of [[days>1?'Jours dehors':'Jour dehors',days],['Prises',A.reduce((q,x)=>q+x.n,0)]]){const p=el('p','',t);p.append(el('b','',c+''));s.append(p)}pg.append(s);
  const tab=(H,L)=>{const t=el('table'),r=el('tr');for(const c of H)r.append(el('th','',c));t.append(r);for(const l of L){const q=el('tr');for(const c of l)q.append(el('td','',c+''));t.append(q)}return t};
  for(const [m,n,u] of [['hunt','Chasse','kg'],['fish','Pêche','cm']]){const L=Object.values(S).filter(x=>x.m===m).sort((p,q)=>q.n-p.n);if(L.length)pg.append(el('h3','',n),tab([m==='hunt'?'Gibier':'Poisson','Nombre',m==='hunt'?'Plus lourd':'Plus grand'],L.map(x=>[x.e,x.n,x.t?num(x.t)+' '+u:'non noté'])))}
  if(A.some(x=>x.m==='hunt'))pg.append(counter(y===dayKey(new Date).slice(0,4)?dayKey(new Date):y+'-12-31'));
  pg.append(el('h3','',A.length?'Mes sorties':'Rien de noté cette année'));if(A.length)pg.append(tab(['Date','Sortie','Lieu'],A.map(x=>[day(x.d),title(x)+(x.x?'. '+x.x:''),x.l||''])));
  const ph=el('div','phs');pg.append(ph);const bt=el('div','nop'),pr=el('button','go','Imprimer, ou faire un PDF'),sv=el('button','go alt','Garder le bilan en fichier'),st=el('p','note');st.hidden=true;
  pr.onclick=()=>window.print();
  sv.onclick=()=>{const c=pg.cloneNode(true);for(const a of c.querySelectorAll('.nop'))a.remove();const d='<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Mon année '+(+y)+'</title><style>body{font:18px/1.4 system-ui,sans-serif;max-width:700px;margin:auto;padding:16px;color:#14211a}table{width:100%;border-collapse:collapse}td,th{text-align:left;padding:6px;border-bottom:1px solid #aaa;vertical-align:top}.sun{display:flex;gap:40px}.sun b{display:block;font-size:36px}.phs{display:grid;grid-template-columns:1fr 1fr;gap:10px}.phs img{width:100%}.bar{display:flex;justify-content:space-between}</style>'+c.outerHTML+'</html>';
    save(new Blob([d],{type:'text/html'}),FILE+'-bilan-'+(+y)+'.html');st.hidden=false;st.textContent='Le fichier est dans vos téléchargements.'};
  bt.append(pr,sv,st,full());box.append(pg,bt);open(box);
  // au plus 12 photos, pour garder un fichier léger
  for(const x of A.filter(x=>x.p).slice(-12))try{const b=await pix('readonly',s=>s.get(x.p));if(b){const f=el('figure'),i=el('img');i.src=await dataUrl(b);i.alt='Photo : '+title(x);f.append(i,el('figcaption','small',day(x.d)+' : '+title(x)));ph.append(f)}}catch{}}

// --- copie de sauvegarde : tout dans un fichier, puis reprise. La reprise ajoute, elle n'efface jamais rien.
let redo=null;
async function backup(){const c=book(),ph={};let lost=0;for(const x of c)if(x.p){try{const b=await pix('readonly',s=>s.get(x.p));if(b)ph[x.p]=await dataUrl(b);else lost++}catch{lost++}}
  return [new Blob([JSON.stringify({appli:'chasse-et-peche-france',v:1,date:new Date().toISOString(),coins:coins(),carnet:c,photos:ph})],{type:'application/json'}),c.length,lost]}
async function restore(text){
  const d=JSON.parse(text);if(d?.appli!=='chasse-et-peche-france'||!Array.isArray(d.coins)||!Array.isArray(d.carnet))throw Error('fichier');
  const s=(v,n)=>typeof v==='string'?v.slice(0,n):'',nb=(v,max)=>Number.isFinite(+v)?Math.min(max,Math.max(0,+v)):0,out={c:0,s:0,same:0,lost:0};
  const C=coins(),has=new Set(C.map(c=>c.n+c.a+c.o));for(const c of d.coins){if(!Number.isFinite(c?.a)||!Number.isFinite(c.o)||Math.abs(c.a)>90||Math.abs(c.o)>180)continue;const k={n:s(c.n,60)||'Mon coin',a:c.a,o:c.o};if(Number.isFinite(c.v))k.v=((c.v%360)+360)%360;const id=k.n+k.a+k.o;if(has.has(id)){out.same++;continue}has.add(id);C.push(k);out.c++}
  const key=x=>JSON.stringify([x.d,x.m,x.e,x.n,x.t,x.l,x.w,x.x]),B=book(),old=new Map;for(const x of B){const k=key(x);old.set(k,[...(old.get(k)||[]),x])}
  const add=[],made=[],put=async(id,u)=>{const b=await (await fetch(u)).blob();await pix('readwrite',t=>t.put(b,id))},there=id=>pix('readonly',t=>t.get(id));let at=Date.now();
  for(const x of d.carnet){if(!/^\d{4}-\d\d-\d\d$/.test(x?.d)||Number.isNaN(Date.parse(x.d))||!['hunt','fish'].includes(x.m))continue;
    const e={d:x.d,m:x.m,e:s(x.e,60),n:Math.round(nb(x.n,9999)),t:nb(x.t,500),l:s(x.l,60),w:s(x.w,80),x:s(x.x,120)},u=d.photos?.[x.p],img=typeof u==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(u)?u:'',tw=old.get(key(e))?.shift();
    if(tw){out.same++;if(img&&tw.p)try{if(!await there(tw.p))await put(tw.p,img)}catch{}continue}
    if(img)try{let id=+x.p;if(!Number.isFinite(id)||await there(id))id=++at;await put(id,img);e.p=id;made.push(id)}catch{out.lost++}
    add.push(e);out.s++}
  if(!keep(C)||!putBook([...B,...add])){putBook(B);for(const id of made)pix('readwrite',t=>t.delete(id)).catch(()=>{});throw Error('place')}
  navigator.storage?.persist?.().catch(()=>{});return out}
function copyPage(){
  const box=el('div','in'),h=el('h2','','Ma copie');h.id='dt';const st=el('p','note');st.hidden=true;st.setAttribute('role','status');const say=(t,ok)=>{st.hidden=false;st.className='note'+(ok?' okk':'');st.textContent=t};
  const b=el('button','go','Garder une copie'),fi=el('input','hid'),lb=el('label','go alt pho');fi.type='file';fi.accept='.json,application/json';fi.id='cp-f';lb.append(fi,el('span','','Reprendre une copie'));
  b.onclick=async()=>{b.disabled=true;try{const [f,n,lost]=await backup();save(f,FILE+'-copie-'+dayKey(new Date)+'.json');say('Copie faite : '+coins().length+' coin'+(coins().length>1?'s':'')+' et '+n+' sortie'+(n>1?'s':'')+(lost?'. '+lost+' photo'+(lost>1?'s':'')+' manquante'+(lost>1?'s':''):'')+'. Le fichier est dans vos téléchargements. Envoyez-le sur l\'autre téléphone.',!lost)}catch{say('La copie n\'a pas marché. Il manque peut-être de place.')}b.disabled=false};
  fi.onchange=async()=>{const f=fi.files[0];if(!f)return;say('Un instant…');try{const r=await restore(await f.text());showCoins();redo?.();say('C\'est repris : '+r.c+' coin'+(r.c>1?'s':'')+' et '+r.s+' sortie'+(r.s>1?'s':'')+' ajoutés.'+(r.same?' '+r.same+' y étaient déjà.':'')+(r.lost?' '+r.lost+' photo'+(r.lost>1?'s':'')+' n\'ont pas pu être reprises.':''),1)}catch(e){say(e.message==='place'?'Il manque de place sur ce téléphone. Rien n\'a été changé.':'Ce fichier n\'est pas une copie de l\'appli. Rien n\'a été changé.')}fi.value=''};
  box.append(h,el('p','','Vos coins, votre carnet et vos photos dans un seul fichier.'),st,b,lb,el('p','note','Pour changer de téléphone : 1. Gardez une copie ici. 2. Envoyez-vous le fichier. 3. Ouvrez l\'appli sur l\'autre téléphone, puis « Reprendre une copie ». Rien n\'est effacé : les nouvelles sorties s\'ajoutent.'),el('p','note','Le fichier montre vos coins et vos photos. Ne le donnez pas à n\'importe qui.'));open(box)}

// --- le sac, à cocher
function bagPage(){
  const G=SAC[mode],box=el('div','in'),h=el('h2','','Mon sac');h.id='dt';let B={};try{B=JSON.parse(localStorage.getItem('cp-sac'))||{}}catch{}let k=0;const T=el('div','pickd'+(G.length>2?' three':'')),out=el('div');
  G.forEach(([n],i)=>{const b=el('button','',n);b.onclick=()=>{k=i;show()};T.append(b)});box.append(h,el('p','',mode==='hunt'?'Vous partez pour :':'Vous pêchez :'),T,out);
  const store=()=>{try{localStorage.setItem('cp-sac',JSON.stringify(B))}catch{}};
  function show(){[...T.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===k));const [n,must,nice,src]=G[k],on=new Set(B[n]||[]),all=[...must,...nice],left=el('p','lead');left.setAttribute('role','status');
    const say=()=>{const r=all.filter(x=>!on.has(x)).length;left.textContent=r?'Encore '+r+' à prendre':'Tout y est. Bonne sortie !'};say();
    const row=x=>{const l=el('label','chk'),i=el('input');i.type='checkbox';i.checked=on.has(x);i.onchange=()=>{i.checked?on.add(x):on.delete(x);B[n]=[...on];store();say()};l.append(i,el('span','',x));return l};
    const z=el('button','go alt','Tout décocher');z.onclick=()=>{B[n]=[];store();show()};const s=el('p','small','Obligatoire, d\'après : ');src.forEach(([a,b],i)=>s.append(i?', ':'',link(a,b)));
    out.replaceChildren(left,el('h3','','Obligatoire'),...must.map(row),el('h3','','Utile'),...nice.map(row),z,full(),s)}
  show();open(box)}

// --- à la table : l'hygiène d'abord, toujours gratuite ; les recettes ensuite
function tablePage(){
  const hunt=mode==='hunt',box=el('div','in'),h=el('h2','',hunt?'Le gibier à la table':'Le poisson à la table');h.id='dt';box.append(h);
  for(const [t,L,S] of HYG[mode]){const u=el('ul','note rule');u.append(...L.map(x=>el('li','',x)));const s=el('p','small','Source : ');S.forEach(([a,b],i)=>s.append(i?', ':'',link(a,b)));box.append(el('h3','',t),u,s)}
  box.append(el('h3','','Nos recettes simples'),el('p','','Pour 4 personnes. Écrites pour cette appli.'),full());
  for(const [n,t,g,P] of REC[mode]){const d=el('details','rec'),s=el('summary');s.append(el('b','',n),el('span','small',t));const o=el('ol','tips');o.append(...P.map(x=>el('li','',x)));d.append(s,el('p','',g+'.'),o);box.append(d)}
  box.append(el('p','note','Les temps changent avec la taille des morceaux et le four. Dans le doute, cuisez plus longtemps.'));open(box)}
