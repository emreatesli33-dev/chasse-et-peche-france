// node alertes.js : prépare les alertes de la future version Android, à partir des seules règles vérifiées de regles.json.
// Rien n'est envoyé. Le fichier ../alertes.json est à brancher plus tard.
const f=require('fs'),R=JSON.parse(f.readFileSync('regles.json','utf8')),N=JSON.parse(f.readFileSync('nom.json','utf8'));
const move=(d,n)=>new Date(Date.parse(d+'T12:00Z')+n*864e5).toISOString().slice(0,10),day=s=>new Date(s+'T12:00Z').toLocaleDateString('fr-FR',{day:'numeric',month:'long',timeZone:'UTC'}).replace(/^1 /,'1er ');
const A=[],add=(dep,mode,jour,quand,titre,texte,src,extra)=>A.push({jour,heure:'18:00',dep,mode,titre,texte,source:src?.[1]||'',...extra&&{note:extra}});
// périodes qui se touchent ou se chevauchent : une seule ouverture, une seule fermeture
const merge=P=>P.filter(p=>p[0]).map(p=>[p[0],p[1]]).sort((a,b)=>a[0]<b[0]?-1:1).reduce((o,p)=>{const e=o[o.length-1];if(e&&p[0]<=move(e[1],1))e[1]=p[1]>e[1]?p[1]:e[1];else o.push([...p]);return o},[]);
function both(dep,nom,mode,quoi,P,src,suite){for(const [a,z] of merge(P)){
  add(dep,mode,move(a,-1),a,quoi+' : ça ouvre demain','Dans ce département ('+nom+'), la période commence le '+day(a)+'. Regardez les conditions avant de partir.'+suite,src);
  add(dep,mode,move(z,-7),z,quoi+' : plus qu\'une semaine','Dans ce département ('+nom+'), le dernier jour est le '+day(z)+'.'+suite,src)}}
for(const [c,D] of Object.entries(R.chasse.dep)){const E={};for(const l of D.lignes)for(const e of l[0].split(', '))(E[e]||=[]).push([l[1],l[2]]);for(const e in E)both(c,D.nom,'chasse',e,E[e],D.sources[0],'')}
for(const [c,D0] of Object.entries(R.peche.dep))for(const D of [D0,D0.suite].filter(Boolean)){if(D.projet)continue; // jamais d'alerte sur un projet pas signé
  for(const l of D.lignes)if(l.e!=='*')for(const e of l.e.split(', '))for(const [k,t] of [['c1','1re catégorie'],['c2','2e catégorie']])if(Array.isArray(l[k])){const P=merge(l[k]).filter(p=>!(p[0].endsWith('-01-01')&&p[1].endsWith('-12-31')));
    both(c,D.nom,'pêche',e+', '+t,P,D.sources[0],'')}}
const from=process.argv[2]||new Date().toISOString().slice(0,10),L=A.filter(x=>x.jour>=from&&!/-12-31$/.test(move(x.jour,7)+(x.titre.includes('semaine')?'':'x'))&&!(x.titre.includes('demain')&&move(x.jour,1).endsWith('-01-01'))).sort((a,b)=>a.jour<b.jour?-1:a.jour>b.jour?1:a.dep<b.dep?-1:1);
const VAL='https://www.justice.fr/fiche/validation-annuelle-permis-chasser',BEC='https://aida.ineris.fr/reglementation/arrete-310511-relatif-prelevement-maximal-autorise-becasse-bois';
const out={application:N.nom+' : '+N.suite,etat:'Préparé, pas branché',prepare:new Date().toISOString().slice(0,10),
 choix:'La personne choisit ses départements, ses poissons et ses gibiers. Une seule alerte par jour : s\'il y en a plusieurs, on les réunit.',
 chaque_annee:[{jour:'06-15',mode:'chasse',titre:'Votre validation finit bientôt',texte:'La validation du permis de chasser finit le 30 juin.',source:VAL},{jour:'06-15',mode:'chasse',titre:'Bécasse : rendez votre carnet',texte:'Le carnet de prélèvement se rend avant le 30 juin, même sans aucune prise.',source:BEC}],
 selon_le_coin:[{quand:'La rivière la plus proche a pris 30 cm ou plus en 24 heures',titre:'La rivière monte vite',texte:'Près de {coin} : + {cm} cm en 24 heures. Restez loin du bord.',source:'https://hubeau.eaufrance.fr/page/api-hydrometrie'},{quand:'Orage prévu demain pendant les heures légales',titre:'Orage prévu demain',texte:'Orage prévu à {coin}. Reportez votre sortie.',source:'https://api.met.no/'},{quand:'La veille au soir, si le côté des animaux est choisi et qu\'une bonne heure existe',titre:'Demain, bon vent au poste',texte:'À {coin}, vers {heure}, votre odeur devrait partir vers {direction}.',source:'https://api.met.no/'}],
 dates:L};
f.writeFileSync('../alertes.json',JSON.stringify(out,null,1));console.log(L.length+' alertes datées, du '+L[0]?.jour+' au '+L[L.length-1]?.jour+', '+new Set(L.map(x=>x.dep)).size+' départements');
