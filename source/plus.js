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
  r.stop=r.storm?'orage prévu':w>=17.2?'vent très fort':'';
  r.pts=(r.off==null?0:r.off/45)-turn/45-(mm>.2?.7:0)+(r.calm?-2:w<5.5?1:w<10.8?.3:-2);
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
function placePoste(){const c=poste.c,wide=innerWidth>=900;map.fitBounds(L.latLngBounds(reach(c,225,420),reach(c,45,420)),{animate:false,paddingTopLeft:[wide?470:10,90],paddingBottomRight:[10,wide?10:Math.min(innerHeight*.62,$('poste').offsetHeight||innerHeight*.5)]})}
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
    P.append(now,row,bh);say()}
  const sl=el('select','txt');sl.id='wside';sl.append(new Option('Je ne sais pas',''));VERS.forEach((v,k)=>sl.append(new Option(v[0].toUpperCase()+v.slice(1),k*45)));sl.value=side==null?'':Math.round(side/45)%8*45;sl.onchange=()=>setSide(sl.value===''?null:+sl.value);
  const lb=el('label','fld','De quel côté passent les animaux ? Choisissez, ou touchez la carte.');lb.append(sl);
  const n=el('p','note','Le dessin montre la direction, pas la distance. Le vent change vite près des arbres et du relief : vérifiez sur place avec de l\'herbe ou une poudre.');
  const n2=el('p','note','Sur une pente au soleil, l\'air monte le jour et redescend la nuit. C\'est plus rare en hiver.');
  const src=el('p','small','Prévisions : ');src.append(link('MET Norway','https://api.met.no/'),(poste.old?', gardées le '+when(poste.old):'')+'. Le gibier sent de loin : ',link('Decathlon','https://conseilsport.decathlon.fr/5-astuces-pour-augmenter-vos-chances-dapprocher'),'. Pentes : ',link('Météo-France, 5 août 2026','https://meteofrance.com/meteo-a-z/la-brise'),'. Vérifiez que la chasse est ouverte ce jour-là, et ne tirez jamais vers une route, une maison ou un voisin.');
  P.append(lb,n,n2,full(),src,shut());P.scrollTop=jump?0:top;placePoste()}

// --- raccourcis de l'écran principal
const TOOLS=()=>mode==='hunt'?[['wind','Le vent au poste',()=>{const c=coins().find(x=>pt.distanceTo([x.a,x.o])<300);openPoste(c||{n:$('place').textContent,a:pt.lat,o:pt.lng})}]]:[];
const tiles=()=>{const b=el('div','tiles');for(const [i,t,f] of TOOLS()){const k=el('button');k.innerHTML=icon(i,32);k.append(el('span','',t));k.onclick=f;b.append(k)}return b};
