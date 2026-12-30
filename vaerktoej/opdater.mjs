// Henter nye tal fra Brawl Stars' officielle API og lægger dem i data/live/.
// Køres automatisk af .github/workflows/tal.yml. Uden nøglen BRAWL_API_KEY gør scriptet ingenting.
//
//   klub.json      klubben, placering i Danmark og løbet om Ugens abe
//   rotation.json  de baner, der er åbne nu og bagefter
//   meta.json      vores egne win rates fra Ranked-kampe i Legendary og op
//   maps.json      de bedste brawlers og combos på hvert map, både fra Ranked og trofækampe
//   spillere/      én fil pr. medlem: trofæer, brawlers, de seneste kampe og trofæer dag for dag (til Min profil)
//   historik.json  klubbens trofæer over tid: dag for dag, og hver tredje time de sidste ni dage (til dueller og kurver)
//   aktiv.json     hvornår medlemmerne sidst spillede, og hvor meget
//   maphist.json   hvilke maps der har været åbne hvornår
//   status.json    om nøglen virker
//
// Kampene selv gemmes i .tilstand/ (GitHubs cache), ikke i repoet.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

const HER=path.dirname(fileURLToPath(import.meta.url));
const LIVE=process.env.LIVE_MAPPE||path.join(HER,'../data/live');
const TILSTAND=process.env.TILSTAND_FIL||path.join(HER,'../.tilstand/kampe.json');
const BASE=process.env.BRAWL_API_BASE||'https://bsproxy.royaleapi.dev/v1';
const NOEGLE=(process.env.BRAWL_API_KEY||'').trim();
const KLUB='#2QVYJ8QRC',LAND='DK';

export const REGLER={
  minRank:16,        // 16 er Legendary I i API'et. Alle seks spillere skal være her eller højere
  dage:10,           // så langt tilbage tæller kampe med
  prKoersel:1000,    // spillere fra Ranked, vi kigger på hver gang
  pulje:4000,        // spillere, vi husker
  klarVed:1500,      // så mange kampe skal hver gamemode have, før siden bruger vores egne tal
  klarSd:2500,       // det samme for Solo Showdown
  minKampe:80,       // færre kampe end det: "for lidt data"
  traek:200,         // hvor hårdt små tal trækkes mod midten
  mapDage:21,        // tal om et map gemmes længere, for det kan gå længe, før det kommer igen
  mapTrofaeer:500,   // trofækampe tæller kun, når alles brawlers har mindst så mange trofæer
  mapKampe:40,       // så mange kampe skal et map have, før det kommer med
  mapMin:12,         // så mange kampe skal en brawler have på mappet
  duoMin:10,         // og så mange skal to brawlers have sammen
  pause:+(process.env.PAUSE_MS??95), // ms mellem hver forespørgsel
};
const MODES=['gemGrab','brawlBall','heist','bounty','hotZone','knockout'];
const sov=ms=>new Promise(r=>setTimeout(r,ms));
const laes=async f=>{try{return JSON.parse(await fs.readFile(f,'utf8'))}catch{return null}};
const skriv=async(f,d)=>{await fs.mkdir(path.dirname(f),{recursive:true});await fs.writeFile(f,JSON.stringify(d))};
export const iso=s=>s?.replace(/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d).*$/,'$1-$2-$3T$4:$5:$6Z');

/* ---------- API ---------- */
class NoegleFejl extends Error{}
let naeste=0,kald=0;
async function api(sti,forsoeg=4){
  for(let i=1;;i++){
    const vent=Math.max(0,naeste-Date.now());naeste=Math.max(Date.now(),naeste)+REGLER.pause;if(vent)await sov(vent);
    let r;
    try{r=await fetch(BASE+sti,{headers:{Authorization:'Bearer '+NOEGLE,Accept:'application/json'},signal:AbortSignal.timeout(20000)})}
    catch(e){if(i<forsoeg){await sov(600*2**i);continue}throw Error(`${sti.split('/')[1]}: intet svar (${e.name})`)}
    kald++;
    if(r.ok)return r.json();
    const svar=await r.json().catch(()=>({}));
    if(r.status===404)return null;
    if(r.status===403)throw new NoegleFejl(/ip/i.test(svar.reason||'')?'Nøglen er lavet til en forkert IP-adresse. Den skal have 45.79.218.79.':'Brawl Stars siger nej til nøglen. Er hele nøglen kopieret med?');
    if(r.status===503&&/maint/i.test(svar.reason||''))throw Error('Brawl Stars er i maintenance');
    if((r.status===429||r.status>=500)&&i<forsoeg){await sov(Math.min(30,+r.headers.get('retry-after')||0)*1000||800*2**i);continue}
    throw Error(`${sti.split('/')[1]}: fejl ${r.status}`);
  }
}
const kode=t=>encodeURIComponent(t[0]==='#'?t:'#'+t);

/* ---------- klub ---------- */
// Mandagen i denne uge efter dansk tid
export function mandag(nu=new Date()){
  const d=new Date(new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Copenhagen',year:'numeric',month:'2-digit',day:'2-digit'}).format(nu)+'T00:00:00Z');
  d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);return d.toISOString().slice(0,10);
}
// gammel er den forrige klub.json, grund er den, siden blev født med
export function lavKlub(k,rang,gammel,nu=new Date(),grund=null){
  if(!Array.isArray(k?.members)||!k.members.length)throw Error('klubben kom tom tilbage');
  const medlemmer=k.members.map(m=>({n:m.name,r:m.role,t:m.trophies,g:m.tag.replace('#',''),i:m.icon?.id})).sort((a,b)=>b.t-a.t);
  // Ugens abe: alles trofæer ved ugens første måling. Den samme måling slutter ugen før, så ingen trofæer falder imellem.
  const tag=L=>Object.fromEntries(L.map(m=>[m.g,m.t])),start=mandag(nu);
  let uge=gammel?.uge,vindere=gammel?.vindere||grund?.vindere||[];
  if(!uge&&gammel?.opdateret&&mandag(new Date(gammel.opdateret))===start)uge={start,fra:gammel.opdateret,t:tag(gammel.medlemmer)};
  if(uge?.start!==start){
    const v=uge&&medlemmer.map(m=>({start:uge.start,n:m.n,g:m.g,d:m.t-uge.t[m.g]})).filter(m=>m.d>0).sort((a,b)=>b.d-a.d)[0];
    if(v)vindere=[v,...vindere]; // medaljen for Ugens abe
    uge={start,fra:nu.toISOString(),t:tag(medlemmer)};
  }
  // Månedens abe virker på samme måde, bare med den første dag i måneden
  const mstart=dagDK(nu).slice(0,7);let maaned=gammel?.maaned,mvindere=gammel?.mvindere||[];
  if(maaned?.start!==mstart){
    const v=maaned&&medlemmer.map(m=>({start:maaned.start,n:m.n,g:m.g,d:m.t-(maaned.t[m.g]??m.t)})).filter(m=>m.d>0).sort((a,b)=>b.d-a.d)[0];
    if(v&&maaned.hel)mvindere=[v,...mvindere]; // kun hele måneder giver en krone
    maaned={start:mstart,hel:!!maaned,fra:nu.toISOString(),t:tag(medlemmer)};
  }
  maaned={...maaned,t:{...tag(medlemmer),...maaned.t}};
  uge={...uge,t:{...tag(medlemmer),...uge.t}}; // nye medlemmer starter fra det, de kom med
  const i=rang?.items?.findIndex(x=>x.tag===k.tag)??-1;
  return {opdateret:nu.toISOString(),navn:k.name,tag:k.tag.replace('#',''),trofaeer:k.trophies,krav:k.requiredTrophies,type:k.type,plads:i>=0?rang.items[i].rank:null,medlemmer,uge,vindere,maaned,mvindere};
}

/* ---------- historik ---------- */
export function lavHistorik(k,g,nu=new Date()){
  const dag=dagDK(nu),t=Object.fromEntries(k.medlemmer.map(m=>[m.g,m.t])),n={...(g?.n||{}),...Object.fromEntries(k.medlemmer.map(m=>[m.g,m.n]))};
  const dage={...(g?.dage||{})};dage[dag]={s:k.trofaeer,p:k.plads,t};
  for(const d of Object.keys(dage).sort().slice(0,-180))delete dage[d];
  const tim=[...(g?.tim||[]),[nu.toISOString(),t]].filter(x=>nu-Date.parse(x[0])<9*864e5);
  return {opdateret:nu.toISOString(),n,dage,tim};
}
export function lavMaphist(rot,g){
  const M=g?.maps||{};
  for(const b of rot.baner){const x=M[b.id]??={n:b.kort,m:b.mode,s:[]};if(!x.s.some(y=>y[0]===b.start))x.s=[...x.s,[b.start,b.slut]].slice(-40)}
  return {fra:g?.fra||rot.opdateret,maps:M};
}

/* ---------- hvert medlem, til Min profil ---------- */
// Dagens dato i Danmark
const dagDK=nu=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Copenhagen',year:'numeric',month:'2-digit',day:'2-digit'}).format(nu);
export function lavSpiller(p,log,gammel,nu=new Date()){
  if(!p?.tag||!Array.isArray(p.brawlers))throw Error('spilleren kom tom tilbage');
  const g=p.tag.replace('#',''),dag=dagDK(nu),L=x=>x?.length||0;
  // [brawler, power, trofæer, højeste, gadgets, star powers, gears, hypercharge]
  const b=p.brawlers.map(x=>[x.id,x.power,x.trophies,x.highestTrophies,L(x.gadgets),L(x.starPowers),L(x.gears),L(x.hyperCharges)]).sort((a,c)=>c[2]-a[2]);
  // [tid, gamemode, map, brawler, resultat (1 vundet, 0 uafgjort, -1 tabt), placering, trofæer op eller ned]
  const k=(log?.items||[]).map(x=>{
    const c=x.battle,mig=[...(c?.teams||[]).flat(),...(c?.players||[])].find(s=>s?.tag===p.tag);
    const br=mig?.brawler?.id||mig?.brawlers?.[0]?.id;if(!c||!br)return null;
    const hold=c.teams?.length||0,r=c.result?{victory:1,draw:0,defeat:-1}[c.result]??0:c.rank?(c.rank<=(hold?Math.ceil(hold/2):4)?1:-1):0;
    return [iso(x.battleTime),x.event?.mode||c.mode||'',x.event?.id||0,br,r,c.rank||0,/anked$/.test(c.type||'')&&c.type!=='ranked'?null:c.trophyChange??null];
  }).filter(Boolean);
  // Vi lægger hver ny kamp til, så tallene vokser dag for dag: [kampe, gode resultater, trofæer]
  const S=structuredClone(gammel?.s||{fra:nu.toISOString(),sidst:'',a:[0,0,0],stjerne:0,sek:0,raekke:0,bedst:0,m:{},b:{}});
  for(const x of [...(log?.items||[])].reverse()){
    const tid=iso(x.battleTime);if(!tid||tid<=S.sidst)continue;const y=k.find(z=>z[0]===tid);S.sidst=tid;if(!y)continue;
    for(const r of[S.a,S.m[y[1]]??=[0,0,0],S.b[y[3]]??=[0,0,0]]){r[0]++;if(y[4]>0)r[1]++;r[2]+=y[6]||0}
    const dd=dagDK(new Date(tid)),tt=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Copenhagen',hour:'2-digit',hourCycle:'h23'}).format(new Date(tid));
    for(const r of[(S.dg??={})[dd]??=[0,0,0],(S.t??={})[+tt]??=[0,0,0]]){r[0]++;if(y[4]>0)r[1]++;r[2]+=y[6]||0}
    if(x.battle?.starPlayer?.tag===p.tag)S.stjerne++;S.sek+=x.battle?.duration||0;
    S.raekke=y[4]>0?S.raekke+1:0;S.bedst=Math.max(S.bedst,S.raekke);
  }
  // pr. dag og pr. time på døgnet, begge efter dansk tid
  S.fra=[S.fra,k.at(-1)?.[0]].filter(Boolean).sort()[0]; // den første dag, vi har en kamp fra
  const h=[...(gammel?.h||[]).filter(x=>x[0]!==dag),[dag,p.trophies]].slice(-120);
  return {opdateret:nu.toISOString(),g,n:p.name,i:p.icon?.id,t:p.trophies,top:p.highestTrophies,lv:p.expLevel,v3:p['3vs3Victories'],vs:p.soloVictories,vd:p.duoVictories,b,k,h,s:S};
}

/* ---------- baner lige nu ---------- */
export const lavRotation=(R,nu=new Date())=>({opdateret:nu.toISOString(),baner:(Array.isArray(R)?R:[]).filter(x=>x.event?.map&&x.endTime).map(x=>({start:iso(x.startTime),slut:iso(x.endTime),mode:x.event.mode,kort:x.event.map,id:x.event.id}))});

/* ---------- kampe ---------- */
// kort nøgle til en kamp, så den kun tæller én gang, selv om flere spillere har den i loggen
export function kampId(tid,tags){let a=0x811c9dc5,b=0x01000193;for(const c of tid+[...tags].sort().join('')){const k=c.charCodeAt(0);a=Math.imul(a^k,0x01000193);b=Math.imul(b^k,0x5bd1e995)^(b>>>13)}return (a>>>0).toString(36)+(b>>>0).toString(36)}
const RANKS={}; // kun til loggen
export const tomTilstand=()=>({v:1,pulje:{},set:{},dage:{},kort:{}});

// Tæller en kamp med på dens map. hold: [{b:[brawler-id],s:vandt 0/1,e:er det den spillers hold, vi spurgte om}]
function taelKort(T,dag,mode,e,type,hold){
  if(!e?.id||!e.map)return;
  const K=((T.kort??={})[dag]??={})[`${mode}|${e.id}|${e.map}|${type}`]??={k:0,e:[0,0],b:{},p:{}};K.k++;
  for(const h of hold){
    if(h.e){K.e[0]++;K.e[1]+=h.s}
    const L=[...new Set(h.b)].map(i=>i-16000000).sort((a,b)=>a-b),ind=(M,n)=>{const x=M[n]??=[0,0,0];x[0]++;x[1]+=h.s;x[2]+=h.e?1:0};
    L.forEach((a,i)=>{ind(K.b,a);if(mode!=='soloShowdown')L.slice(i+1).forEach(c=>ind(K.p,a+'-'+c))});
  }
}

// Lægger én spillers battle log ind i tilstanden. Returnerer antal nye Ranked-kampe.
export function laegInd(T,tag,log,nu=Date.now()){
  let nye=0;const graense=nu-36*36e5; // ældre kampe springes over, for deres nøgler er glemt igen
  for(const k of log?.items||[]){
    const b=k.battle,tid=Date.parse(iso(k.battleTime)||''),mode=k.event?.mode||b?.mode;
    if(!b||!(tid>graense))continue;
    const dag=new Date(tid).toISOString().slice(0,10);
    if((b.type==='soloRanked'||b.type==='teamRanked')&&MODES.includes(mode)&&b.teams?.length===2){
      const hold=b.teams,alle=hold.flat();
      if(alle.length!==6||alle.some(s=>!s?.brawler?.id))continue;
      for(const s of alle)RANKS[s.brawler.trophies]=(RANKS[s.brawler.trophies]||0)+1;
      for(const s of alle)if((s.brawler.trophies||0)>=REGLER.minRank)T.pulje[s.tag]=[Math.max(tid,T.pulje[s.tag]?.[0]||0),T.pulje[s.tag]?.[1]||0];
      if(alle.some(s=>(s.brawler.trophies||0)<REGLER.minRank)||!['victory','defeat'].includes(b.result))continue;
      const id=kampId(k.battleTime,alle.map(s=>s.tag));if(T.set[id])continue;T.set[id]=tid;
      const mit=hold[0].some(s=>s.tag===tag)?0:hold[1].some(s=>s.tag===tag)?1:-1;if(mit<0)continue;
      const vinder=b.result==='victory'?mit:1-mit;
      taelKort(T,dag,mode,k.event,'r',hold.map((h,i)=>({b:h.map(s=>s.brawler.id),s:+(i===vinder),e:i===mit})));
      if(T.gl?.[id])continue; // talt med, før siden kendte til maps
      const D=((T.dage[dag]??={})[`${mode}|${k.event?.id||0}|${k.event?.map||''}`]??={k:0,b:{}});D.k++;nye++;
      hold.forEach((h,i)=>h.forEach(s=>{const x=D.b[s.brawler.id]??=[0,0];x[0]++;if(i===vinder)x[1]++}));
    }else if(mode==='soloShowdown'&&b.type==='ranked'&&b.rank&&b.players?.length>=8){
      const id=kampId(k.battleTime,b.players.map(s=>s.tag));if(T.set[id])continue;T.set[id]=tid;
      const jeg=b.players.findIndex(s=>s.tag===tag);
      if(b.players[jeg]?.brawler?.id)taelKort(T,dag,mode,k.event,'t',[{b:[b.players[jeg].brawler.id],s:+(b.rank<=4),e:true}]);
      if(T.gl?.[id])continue;
      const D=((T.dage[dag]??={}).soloShowdown??={k:0,b:{}});
      T.sd??=[0,0];T.sd[0]++;if(jeg+1===b.rank)T.sd[1]++;
      D.k++;
      // Listen står normalt i placeringsorden. Passer det ikke, tæller vi kun spilleren selv.
      const orden=T.sd[1]/T.sd[0]>=.98;
      b.players.forEach((s,i)=>{const p=i===jeg?b.rank:orden?i+1:0;if(!p||!s.brawler?.id)return;const x=D.b[s.brawler.id]??=[0,0];x[0]++;if(p<=4)x[1]++});
    }else if(b.type==='ranked'&&b.teams?.length>=2){
      // trofækampe: to hold mod hinanden, eller Showdown i hold, hvor vi kun ser på spillerens eget
      const alle=b.teams.flat(),mit=b.teams.findIndex(h=>h.some(s=>s.tag===tag));
      if(mit<0||alle.some(s=>!s?.brawler?.id||(s.brawler.trophies||0)<REGLER.mapTrofaeer))continue;
      const to=b.teams.length===2;if(to?!['victory','defeat'].includes(b.result):!b.rank)continue;
      const id=kampId(k.battleTime,alle.map(s=>s.tag));if(T.set[id])continue;T.set[id]=tid;
      const vinder=b.result==='victory'?mit:1-mit;
      taelKort(T,dag,mode,k.event,'t',to?b.teams.map((h,i)=>({b:h.map(s=>s.brawler.id),s:+(i===vinder),e:i===mit})):[{b:b.teams[mit].map(s=>s.brawler.id),s:+(b.rank<=2),e:true}]);
    }
  }
  return nye;
}
export function ryd(T,nu=Date.now()){
  for(const S of[T.set,T.gl||{}])for(const[k,t]of Object.entries(S))if(t<nu-40*36e5)delete S[k];
  const foerste=new Date(nu-(REGLER.dage-1)*864e5).toISOString().slice(0,10);
  for(const d of Object.keys(T.dage))if(d<foerste)delete T.dage[d];
  const mapFra=new Date(nu-(REGLER.mapDage-1)*864e5).toISOString().slice(0,10);
  for(const d of Object.keys(T.kort||{}))if(d<mapFra)delete T.kort[d];
  const P=Object.entries(T.pulje).sort((a,b)=>b[1][0]-a[1][0]);if(P.length>REGLER.pulje)T.pulje=Object.fromEntries(P.slice(0,REGLER.pulje));
}
const TRIN={r:[['S',52.4],['A',50.4],['B',48.6],['C',46.4]],sd:[['S',6.6],['A',3.1],['B',.1],['C',-3.4]]};
const rund=x=>Math.round(x*10)/10;
export function lavMeta(T,nu=new Date()){
  const sum={},kort={};let kampe=0,sdK=0;const sd={};
  for(const D of Object.values(T.dage))for(const[n,x]of Object.entries(D)){
    if(n==='soloShowdown'){sdK+=x.k;for(const[i,[g,v]]of Object.entries(x.b)){const s=sd[i]??=[0,0];s[0]+=g;s[1]+=v}continue}
    const[mode,id,navn]=n.split('|');kampe+=x.k;(sum[mode]??={k:0,b:{}}).k+=x.k;const K=((kort[mode]??={})[id]??={navn,k:0,b:{}});K.k+=x.k;
    for(const[i,[g,v]]of Object.entries(x.b))for(const M of[sum[mode].b,K.b]){const s=M[i]??=[0,0];s[0]+=g;s[1]+=v}
  }
  const juster=(g,v,midt,p)=>(100*v+midt*p)/(g+p),modes={},maps={};
  for(const m of MODES){
    const S=sum[m];if(!S)continue;
    modes[m]=Object.entries(S.b).filter(([,x])=>x[0]>=REGLER.minKampe).map(([i,[g,v]])=>{const w=rund(juster(g,v,50,REGLER.traek));return{i:+i,w,g,t:(TRIN.r.find(x=>w>=x[1])||['D'])[0]}}).sort((a,b)=>b.w-a.w||b.g-a.g);
    maps[m]=Object.entries(kort[m]).filter(([id,K])=>+id&&K.k>=REGLER.klarVed/8).sort((a,b)=>b[1].k-a[1].k).slice(0,8).map(([id,K])=>{const L=Object.entries(K.b),b=L.filter(([,x])=>x[0]>=REGLER.minKampe/2).map(([i,[g,v]])=>[+i,rund(juster(g,v,50,REGLER.traek/2))]).sort((a,b)=>b[1]-a[1])[0],p=L.sort((a,b)=>b[1][0]-a[1][0])[0];return b&&{n:K.navn,id:+id,b:b[0],w:b[1],p:+p[0],k:K.k}}).filter(Boolean);
  }
  const klar=MODES.every(m=>(sum[m]?.k||0)>=REGLER.klarVed),ud={opdateret:nu.toISOString(),fra:Object.keys(T.dage).sort()[0]||null,kampe,klar,pr:Object.fromEntries(MODES.map(m=>[m,sum[m]?.k||0])),modes:klar?modes:{},maps:klar?maps:{}};
  const alle=Object.values(sd).reduce((a,x)=>[a[0]+x[0],a[1]+x[1]],[0,0]),midt=alle[0]?100*alle[1]/alle[0]:40;
  if(sdK>=REGLER.klarSd)ud.showdown={kampe:sdK,snit:rund(midt),liste:Object.entries(sd).filter(([,x])=>x[0]>=REGLER.minKampe).map(([i,[g,v]])=>{const w=rund(juster(g,v,midt,REGLER.traek));return{i:+i,w,g,t:(TRIN.sd.find(x=>w-midt>=x[1])||['D'])[0]}}).sort((a,b)=>b.w-a.w||b.g-a.g)};
  return ud;
}
// De bedste brawlers og combos på hvert map og i hver gamemode
export function lavMaps(T,nu=new Date()){
  const kort={},modes={},egne={};
  // De spillere, vi spørger, er blandt de bedste og vinder oftere end halvdelen. Det trækker vi fra, så deres brawlers ikke ser bedre ud, end de er.
  for(const D of Object.values(T.kort||{}))for(const[n,K]of Object.entries(D)){const[m,,,type]=n.split('|'),e=egne[m+type]??=[0,0];e[0]+=K.e[0];e[1]+=K.e[1]}
  const saml=(M,L,f)=>{for(const[n,[g,v,q]]of Object.entries(L)){const x=M[n]??=[0,0];x[0]+=g;x[1]+=v-(2*q-g)*f}};
  for(const D of Object.values(T.kort||{}))for(const[n,K]of Object.entries(D)){
    const[m,id,navn,type]=n.split('|'),e=egne[m+type],f=/Showdown/.test(m)||e[0]<200?0:e[1]/e[0]-.5;
    for(const x of[kort[id]??={n:navn,m,k:0,r:0,b:{},p:{}},modes[m]??={k:0,r:0,b:{},p:{}}]){x.k+=K.k;if(type==='r')x.r+=K.k;saml(x.b,K.b,f);saml(x.p,K.p,f)}
  }
  const ud={opdateret:nu.toISOString(),fra:Object.keys(T.kort||{}).sort()[0]||null,maps:{},modes:{}};
  for(const[id,x]of Object.entries(kort))if(x.k>=REGLER.mapKampe)ud.maps[id]={n:x.n,m:x.m,...regn(x,REGLER.mapMin,REGLER.duoMin,60)};
  for(const[m,x]of Object.entries(modes))if(x.k>=REGLER.mapKampe)ud.modes[m]=regn({...x,m},REGLER.mapMin*2,REGLER.duoMin*2,100);
  return ud;
}
// Fra optalte kampe til lister. x: {m,k,r,b:{id:[kampe,vundet]},p:{'id-id':[kampe,vundet]}}
function regn(x,min,duoMin,traek,duoTraek=50,fast){
    const sum=Object.values(x.b).reduce((a,b)=>[a[0]+b[0],a[1]+b[1]],[0,0]),midt=!fast&&/Showdown/.test(x.m)?100*sum[1]/sum[0]:50,w={};
    for(const[i,[g,v]]of Object.entries(x.b))w[i]=(100*v+midt*traek)/(g+traek);
    const l=Object.entries(x.b).filter(([,b])=>b[0]>=min).map(([i,[g]])=>[+i,rund(w[i]),g]).sort((a,b)=>b[1]-a[1]||b[2]-a[2]);
    // to brawlers sammen måles mod det, man ville vente af dem hver for sig, så få kampe ikke giver vilde tal
    const D=Object.entries(x.p).filter(([,b])=>b[0]>=duoMin).map(([n,[g,v]])=>{const[a,b]=n.split('-').map(Number),vent=w[a]+w[b]-midt;return[a,b,(100*v+vent*duoTraek)/(g+duoTraek),g]}).sort((a,b)=>b[2]-a[2]);
    // et helt hold: tre, hvor alle tre par har spillet sammen, og parrene i snit vinder mest
    const par=new Map(D.map(([a,b,z])=>[a+'-'+b,z])),h=[],T=D.slice(0,400),nabo={};
    for(const[a,b]of T){(nabo[a]??=new Set).add(b);(nabo[b]??=new Set).add(a)}
    if(!/^(solo|duo)Showdown$/.test(x.m))for(const[a,b,z]of T)for(const c of nabo[a])if(c>b&&nabo[b].has(c))h.push([a,b,c,(z+par.get(a+'-'+c)+par.get(b+'-'+c))/3]);
    const brugt={},hold=h.sort((a,b)=>b[3]-a[3]).filter(y=>y.slice(0,3).every(i=>(brugt[i]||0)<2)&&(y.slice(0,3).forEach(i=>brugt[i]=(brugt[i]||0)+1),true)).filter(y=>y[3]>midt+1).slice(0,6).map(y=>[y[0],y[1],y[2],rund(y[3])]);
    return{k:x.k,r:x.r,s:rund(midt),l,d:D.filter(y=>y[2]>midt+1).slice(0,12).map(y=>[y[0],y[1],rund(y[2]),y[3]]),h:hold};
}

/* ---------- Brawl Time Ninja: mange flere kampe pr. map ---------- */
// Laver deres rækker om til optalte kampe pr. map. Deres spillere vinder oftere end halvdelen, så hvert map bliver rettet ind, så midten er 50.
export function lavNinja(svar,kendte={}){
  const K={};
  for(const{type,brawlers,allies,u}of svar){
    const M={};
    for(const x of brawlers)if(x.map&&x.brawler_id&&x.win_rate!=null&&x.picks)((M[x.mode+'|'+x.map]??={id:0,L:[],P:{}}).L.push(x),x.map_id&&(M[x.mode+'|'+x.map].id=x.map_id));
    for(const x of allies){
      const y=M[x.mode+'|'+x.map];if(!y||!x.brawler_id||!x.ally_id||x.win_rate==null||x.brawler_id===x.ally_id)continue;
      const n=[x.brawler_id,x.ally_id].map(i=>i-16000000).sort((a,b)=>a-b).join('-');(y.P[n]??=[]).push([x.picks,x.win_rate]);
    }
    for(const[n,y]of Object.entries(M)){
      const[m,navn]=n.split('|'),id=y.id||kendte[n];if(!id)continue;
      const g=y.L.reduce((a,x)=>a+x.picks,0),f=y.L.reduce((a,x)=>a+x.picks*x.win_rate,0)/g-.5,hold=/^solo/.test(m)?1:/^duo/.test(m)?2:/5V5$/i.test(m)?5:3;
      const x=K[id]??={n:navn,m,u,k:0,r:0,b:{},p:{}},k=Math.round(g/hold);x.k+=k;if(type==='r')x.r+=k;
      for(const z of y.L){const q=x.b[z.brawler_id-16000000]??=[0,0];q[0]+=z.picks;q[1]+=z.picks*(z.win_rate-f)}
      // det samme par kan stå begge veje rundt: brug snittet, men tæl kampene én gang
      for(const[p,L]of Object.entries(y.P)){const a=Math.max(...L.map(z=>z[0])),s=L.reduce((c,z)=>c+z[0],0),w=L.reduce((c,z)=>c+z[0]*z[1],0)/s,q=x.p[p]??=[0,0];q[0]+=a;q[1]+=a*(w-f)}
    }
  }
  const maps={},modes={},sum={};
  for(const[id,x]of Object.entries(K)){
    if(x.k>=300)maps[id]={n:x.n,m:x.m,a:1,u:x.u,...regn(x,60,30,150,100,true)};
    const S=sum[x.m]??={m:x.m,u:x.u,k:0,r:0,b:{},p:{}};S.k+=x.k;S.r+=x.r;
    for(const f of['b','p'])for(const[n,[g,v]]of Object.entries(x[f])){const q=S[f][n]??=[0,0];q[0]+=g;q[1]+=v}
  }
  for(const[m,x]of Object.entries(sum))if(x.k>=1000)modes[m]={a:1,u:x.u,...regn(x,200,100,300,150,true)};
  return{maps,modes};
}
async function ninja(M,log){
  const noegle=(process.env.NINJA_API_KEY||'').trim();if(!noegle)return;
  const spoerg=async(sti,q)=>{
    for(let i=1;;i++){
      await sov(250);
      const r=await fetch(`https://api.brawltime.ninja/v1/stats/${sti}?${new URLSearchParams(q)}`,{headers:{Authorization:'Bearer '+noegle,Accept:'application/json','User-Agent':'MonkeyMind/1.0 (+https://vanjzz.github.io/Monkey-Mind-website/)'},signal:AbortSignal.timeout(60000)}).catch(e=>({status:e.name}));
      if(r.ok)return r.json();
      const raa=await r.text?.().catch(()=>'')||'';let f=null;try{f=JSON.parse(raa)}catch{}
      if(i<3&&(r.status===503||r.status==='TimeoutError'||f?.code==='too_many_requests')){await sov(5000*i);continue}
      throw Object.assign(Error(`${sti} ${q.map(x=>x[1]).slice(-2).join(' ')}: ${f?.detail||`${r.status} ${raa.replace(/<(style|script)[\s\S]*?<\/\1>/g,' ').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim().slice(0,160)}`}`),{stop:[401,403,429].includes(r.status)});
    }
  };
  const rot=(await laes(path.join(LIVE,'rotation.json')))?.baner||[],kendte=Object.fromEntries([...Object.entries(M.maps).map(([id,x])=>[x.m+'|'+x.n,+id]),...rot.map(x=>[x.mode+'|'+x.kort,x.id])]);
  const fra=new Date(Date.now()-14*864e5).toISOString().slice(0,10),svar=[];let link=null,fejl=[];
  ud:for(const m of new Set([...MODES,'soloShowdown','duoShowdown','trioShowdown',...rot.map(x=>x.mode)]))for(const[type,filter]of[['r',['rank_min','13']],['t',['trophies_min','700']]]){
    if(type==='r'&&!MODES.includes(m))continue;
    const q=(g,min)=>[...g.map(x=>['group_by',x]),['metric','picks'],['metric','win_rate'],['since',fra],['picks_min',min],['mode',m],filter];
    try{
      const b=await spoerg('brawlers',q(['map','brawler'],'5'));link??=b.attribution;
      const a=m==='soloShowdown'?{data:[]}:await spoerg('allies',q(['map','brawler','ally'],'10'));
      const mm=L=>L.map(x=>({...x,mode:x.mode||m}));svar.push({type,u:b.attribution?.url,brawlers:mm(b.data),allies:mm(a.data)});
      if(b.truncated||a.truncated)fejl.push(`${m}: ikke alle rækker kom med`);
    }catch(e){fejl.push(e.message);if(e.stop)break ud}
  }
  const N=lavNinja(svar,kendte);let brugt=0;
  for(const f of['maps','modes'])for(const[n,x]of Object.entries(N[f]))if(x.k>=(M[f][n]?.k||0)&&x.l.length>=5){M[f][n]=x;if(f==='maps')brugt++}
  if(link)M.link=link;if(brugt)M.ninjaFra=fra;
  log.push(`Brawl Time Ninja: ${brugt} maps${fejl.length?`. Problemer: ${fejl.slice(0,5).join('; ')}`:''}`);
}
async function kampe(log){
  let T=await laes(TILSTAND);if(T?.v!==1)T=tomTilstand();
  if(!T.kort){T.kort={};T.gl=T.set;T.set={}} // første gang med maps: kig de samme kampe igennem igen
  const top=[];for(const s of[`/rankings/global/players?limit=200`,`/rankings/${LAND}/players?limit=200`]){try{top.push(...((await api(s))?.items||[]).map(x=>x.tag))}catch(e){if(e instanceof NoegleFejl)throw e;log.push(e.message)}}
  const nu=Date.now(),kendte=Object.entries(T.pulje).filter(([t,x])=>nu-x[1]>2*36e5).sort((a,b)=>(b[1][0]-b[1][1])-(a[1][0]-a[1][1])).slice(0,REGLER.prKoersel).map(x=>x[0]);
  let liste=[...new Set([...kendte,...top])],nye=0,set=0,fejl=0;
  const runde=async L=>{const koe=[...L];await Promise.all(Array.from({length:8},async()=>{for(let t;(t=koe.pop());){try{const l=await api(`/players/${kode(t)}/battlelog`,3);nye+=laegInd(T,t,l,nu);set++;if(T.pulje[t])T.pulje[t][1]=nu}catch(e){if(e instanceof NoegleFejl)throw e;fejl++}}}))};
  await runde(liste);
  // første gang kender vi ingen fra Ranked, så vi fortsætter med dem, vi lige har mødt
  if(kendte.length<REGLER.prKoersel){const mere=Object.entries(T.pulje).filter(([t,x])=>!x[1]&&!liste.includes(t)).sort((a,b)=>b[1][0]-a[1][0]).slice(0,REGLER.prKoersel-kendte.length).map(x=>x[0]);await runde(mere)}
  ryd(T,nu);await skriv(TILSTAND,T);
  log.push(`${set} spillere tjekket, ${nye} nye Ranked-kampe${fejl?`, ${fejl} fejl`:''}`);
  log.push('Set af hvert rank: '+(Object.entries(RANKS).map(([k,v])=>`${k}: ${v}`).join(', ')||'ingen'));
  const M=lavMaps(T),gM=await laes(path.join(LIVE,'maps.json'));
  // Ninja har en grænse pr. dag, så de bliver spurgt højst hver femte time
  const nyTid=!gM?.opdateret||process.env.GITHUB_EVENT_NAME==='push'||Date.now()-Date.parse(gM.opdateret)>5*36e5;
  if(nyTid)await ninja(M,log).catch(e=>log.push('Brawl Time Ninja svarede ikke: '+e.message));
  return[lavMeta(T),nyTid?M:null];
}

/* ---------- kør ---------- */
async function main(){
  const log=[],sig=async t=>{console.log(t);if(process.env.GITHUB_STEP_SUMMARY)await fs.appendFile(process.env.GITHUB_STEP_SUMMARY,t+'\n\n')};
  const status=d=>skriv(path.join(LIVE,'status.json'),d); // uden tidspunkt, så den kun ændrer sig, når nøglen gør
  if(!NOEGLE){await status({noegle:false});await sig('Der er ingen nøgle endnu. Læg den ind som BRAWL_API_KEY under Settings, Secrets and variables, Actions.');return}
  const proev=async(navn,f)=>{try{await f();log.push(navn+' er hentet')}catch(e){if(e instanceof NoegleFejl)throw e;log.push(`${navn} blev ikke hentet: ${e.message}`)}};
  try{
    await proev('Klubben',async()=>{const f=path.join(LIVE,'klub.json'),g=await laes(f),k=await api('/clubs/'+kode(KLUB)),r=await api(`/rankings/${LAND}/clubs?limit=200`).catch(()=>null);const K=lavKlub(k,r,g,new Date(),await laes(path.join(HER,'../data/klub.json')));await skriv(f,K);const h=path.join(LIVE,'historik.json');await skriv(h,lavHistorik(K,await laes(h)))});
    await proev('Banerne',async()=>{const r=lavRotation(await api('/events/rotation'));if(!r.baner.length)throw Error('ingen baner i svaret');await skriv(path.join(LIVE,'rotation.json'),r);const h=path.join(LIVE,'maphist.json');await skriv(h,lavMaphist(r,await laes(h)))});
    await proev('Medlemmernes profiler',async()=>{
      const mappe=path.join(LIVE,'spillere'),M=(await laes(path.join(LIVE,'klub.json')))?.medlemmer||[];let ok=0;
      const akt={};for(const m of M)try{
        const f=path.join(mappe,m.g+'.json'),p=await api('/players/'+kode(m.g)),l=await api(`/players/${kode(m.g)}/battlelog`).catch(()=>null);
        if(p){const x=lavSpiller(p,l,await laes(f));await skriv(f,x);ok++;const uge=Date.now()-7*864e5;akt[m.g]=[x.k[0]?.[0]||null,Object.entries(x.s.dg||{}).filter(([d])=>Date.parse(d)>uge).reduce((a,[,r])=>a+r[0],0),x.s.bedst,x.s.stjerne,x.s.a[0],x.s.a[1]]}
      }catch(e){if(e instanceof NoegleFejl)throw e;log.push(`${m.n}: ${e.message}`)}
      // den, der har forladt klubben, får ikke længere sin fil gemt her
      const med=new Set(M.map(m=>m.g+'.json'));if(ok)for(const x of await fs.readdir(mappe).catch(()=>[]))if(!med.has(x))await fs.unlink(path.join(mappe,x));
      if(ok)await skriv(path.join(LIVE,'aktiv.json'),akt);
      log.push(`Profiler: ${ok} af ${M.length}`);
    });
    await proev('Kampene',async()=>{
      const f=path.join(LIVE,'meta.json'),g=await laes(f),[m,M]=await kampe(log);
      const nK=Object.values(M?.maps||{});if(nK.length)log.push(`Maps med tal: ${nK.length}, og ${nK.filter(x=>x.d.length).length} af dem har combos`);
      if(nK.length)await skriv(path.join(LIVE,'maps.json'),M);
      log.push('Kampe pr. gamemode: '+Object.entries(m.pr).map(([k,v])=>`${k} ${v}`).join(', ')+(m.klar?'. Siden bruger nu vores egne tal.':`. Der skal ${REGLER.klarVed} til i hver.`));
      // højst to gange i døgnet, medmindre tallene lige er blevet klar
      if(!g?.opdateret||g.klar!==m.klar||Date.now()-Date.parse(g.opdateret)>11*36e5)await skriv(f,m);
    });
    const kendte=new Set((await laes(path.join(HER,'../data/brawlers.json'))||[]).map(b=>b.id)),B=await api('/brawlers').catch(()=>null);
    const ny=(B?.items||[]).filter(b=>!kendte.has(b.id)).map(b=>b.name);if(ny.length)log.push(`Nye brawlers, som siden mangler tekst til: ${ny.join(', ')}`);
  }catch(e){
    await status({noegle:false,fejl:e.message});await sig(e.message);console.log('::warning::'+e.message);
    if(process.env.GITHUB_EVENT_NAME==='workflow_dispatch')process.exitCode=1; // rødt kryds, når man selv trykker, men ingen mails hver tredje time
    return;
  }
  await status({noegle:true});await sig(log.join('\n')+`\n${kald} opslag i alt.`);
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href)await main();
