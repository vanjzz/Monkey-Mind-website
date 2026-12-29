// Henter nye tal fra Brawl Stars' officielle API og lægger dem i data/live/.
// Køres automatisk af .github/workflows/tal.yml. Uden nøglen BRAWL_API_KEY gør scriptet ingenting.
//
//   klub.json      klubben, placering i Danmark og løbet om Ugens abe
//   rotation.json  de baner, der er åbne nu og bagefter
//   meta.json      vores egne win rates fra Ranked-kampe i Legendary og op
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
  prKoersel:700,     // spillere fra Ranked, vi kigger på hver gang
  pulje:4000,        // spillere, vi husker
  klarVed:1500,      // så mange kampe skal hver gamemode have, før siden bruger vores egne tal
  klarSd:2500,       // det samme for Solo Showdown
  minKampe:80,       // færre kampe end det: "for lidt data"
  traek:200,         // hvor hårdt små tal trækkes mod midten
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
  uge={...uge,t:{...tag(medlemmer),...uge.t}}; // nye medlemmer starter fra det, de kom med
  const i=rang?.items?.findIndex(x=>x.tag===k.tag)??-1;
  return {opdateret:nu.toISOString(),navn:k.name,tag:k.tag.replace('#',''),trofaeer:k.trophies,krav:k.requiredTrophies,type:k.type,plads:i>=0?rang.items[i].rank:null,medlemmer,uge,vindere};
}

/* ---------- baner lige nu ---------- */
export const lavRotation=(R,nu=new Date())=>({opdateret:nu.toISOString(),baner:(Array.isArray(R)?R:[]).filter(x=>x.event?.map&&x.endTime).map(x=>({start:iso(x.startTime),slut:iso(x.endTime),mode:x.event.mode,kort:x.event.map,id:x.event.id}))});

/* ---------- kampe ---------- */
// kort nøgle til en kamp, så den kun tæller én gang, selv om flere spillere har den i loggen
export function kampId(tid,tags){let a=0x811c9dc5,b=0x01000193;for(const c of tid+[...tags].sort().join('')){const k=c.charCodeAt(0);a=Math.imul(a^k,0x01000193);b=Math.imul(b^k,0x5bd1e995)^(b>>>13)}return (a>>>0).toString(36)+(b>>>0).toString(36)}
const RANKS={}; // kun til loggen
export const tomTilstand=()=>({v:1,pulje:{},set:{},dage:{}});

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
      const D=((T.dage[dag]??={})[`${mode}|${k.event?.id||0}|${k.event?.map||''}`]??={k:0,b:{}});D.k++;nye++;
      hold.forEach((h,i)=>h.forEach(s=>{const x=D.b[s.brawler.id]??=[0,0];x[0]++;if(i===vinder)x[1]++}));
    }else if(mode==='soloShowdown'&&b.type==='ranked'&&b.rank&&b.players?.length>=8){
      const id=kampId(k.battleTime,b.players.map(s=>s.tag));if(T.set[id])continue;T.set[id]=tid;
      const D=((T.dage[dag]??={}).soloShowdown??={k:0,b:{}}),jeg=b.players.findIndex(s=>s.tag===tag);
      T.sd??=[0,0];T.sd[0]++;if(jeg+1===b.rank)T.sd[1]++;
      D.k++;
      // Listen står normalt i placeringsorden. Passer det ikke, tæller vi kun spilleren selv.
      const orden=T.sd[1]/T.sd[0]>=.98;
      b.players.forEach((s,i)=>{const p=i===jeg?b.rank:orden?i+1:0;if(!p||!s.brawler?.id)return;const x=D.b[s.brawler.id]??=[0,0];x[0]++;if(p<=4)x[1]++});
    }
  }
  return nye;
}
export function ryd(T,nu=Date.now()){
  for(const[k,t]of Object.entries(T.set))if(t<nu-40*36e5)delete T.set[k];
  const foerste=new Date(nu-(REGLER.dage-1)*864e5).toISOString().slice(0,10);
  for(const d of Object.keys(T.dage))if(d<foerste)delete T.dage[d];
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
async function kampe(log){
  let T=await laes(TILSTAND);if(T?.v!==1)T=tomTilstand();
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
  return lavMeta(T);
}

/* ---------- kør ---------- */
async function main(){
  const log=[],sig=async t=>{console.log(t);if(process.env.GITHUB_STEP_SUMMARY)await fs.appendFile(process.env.GITHUB_STEP_SUMMARY,t+'\n\n')};
  const status=d=>skriv(path.join(LIVE,'status.json'),d); // uden tidspunkt, så den kun ændrer sig, når nøglen gør
  if(!NOEGLE){await status({noegle:false});await sig('Der er ingen nøgle endnu. Læg den ind som BRAWL_API_KEY under Settings, Secrets and variables, Actions.');return}
  const proev=async(navn,f)=>{try{await f();log.push(navn+' er hentet')}catch(e){if(e instanceof NoegleFejl)throw e;log.push(`${navn} blev ikke hentet: ${e.message}`)}};
  try{
    await proev('Klubben',async()=>{const f=path.join(LIVE,'klub.json'),g=await laes(f),k=await api('/clubs/'+kode(KLUB)),r=await api(`/rankings/${LAND}/clubs?limit=200`).catch(()=>null);await skriv(f,lavKlub(k,r,g,new Date(),await laes(path.join(HER,'../data/klub.json'))))});
    await proev('Banerne',async()=>{const r=lavRotation(await api('/events/rotation'));if(!r.baner.length)throw Error('ingen baner i svaret');await skriv(path.join(LIVE,'rotation.json'),r)});
    await proev('Kampene',async()=>{
      const f=path.join(LIVE,'meta.json'),g=await laes(f),m=await kampe(log);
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
